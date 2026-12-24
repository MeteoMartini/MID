import test from 'node:test';
import assert from 'node:assert/strict';
import {startCssRuleUsageTracking,checkpointCssRuleUsageBeforeReload,reloadWithCssCheckpoint,collectCssRuleUsage,assertCssRuleUsageComplete} from '../../scripts/lib/cssRuleUsageDiagnostic.mjs';
async function fixture({changed=false,owner=true,nodeType='style',missing=false,reused=false,connected=false,hasSheet=false}={}){
 const events=new Map(),calls=[],text='a{color:red}';let rebound=false;
 const cdp={on:(name,fn)=>events.set(name,fn),send:async(name,args)=>{
  calls.push({name,args});
  if(name==='CSS.enable')events.get('CSS.styleSheetAdded')({header:{styleSheetId:'original',...(owner?{ownerNode:42}:{}),sourceURL:'fixture.css'}});
  if(name==='CSS.getStyleSheetText'){
   events.get('CSS.styleSheetRemoved')?.({styleSheetId:'original'});
   if(changed)events.get('CSS.styleSheetChanged')?.({styleSheetId:'original'});
   throw Error('original sheet detached');
  }
  if(name==='DOM.resolveNode'){if(reused&&!rebound){rebound=true;events.get('CSS.styleSheetAdded')({header:{styleSheetId:'replacement',ownerNode:42,sourceURL:'replacement.css'}});}assert.deepEqual(args,{backendNodeId:42});if(missing)throw Error('node unavailable');return {object:{objectId:'original-owner'}}}
  if(name==='Runtime.callFunctionOn'){
   assert.equal(args.objectId,'original-owner');assert.equal(args.returnByValue,true);
   assert.equal(args.functionDeclaration,"function(){return this.nodeType===1&&this.localName==='style'&&!this.isConnected&&this.sheet===null?this.textContent:null}");
   return {result:{value:nodeType==='style'&&!connected&&!hasSheet?text:null}};
  }
  if(name==='CSS.stopRuleUsageTracking')return {ruleUsage:[{styleSheetId:'original',startOffset:0,endOffset:text.length,used:true}]};
  if(name==='Performance.getMetrics')return {metrics:[]};return {};
 }};
 const session=await startCssRuleUsageTracking({newCDPSession:async()=>cdp},{});
 return{session,calls,text};
}
test('original detached STYLE owner text preserves exact rule offsets without substituting a source URL',async()=>{
 const f=await fixture();await checkpointCssRuleUsageBeforeReload(f.session);
 assert.equal(f.session.textSnapshots.get('original'),f.text);
 const result=assertCssRuleUsageComplete(await collectCssRuleUsage(f.session,{}));
 assert.equal(result.integrity.cachedRemovedStyleSheetCount,1);assert.equal(result.integrity.cssRemovalAuthorized,false);
 assert.equal(result.sheets[0].rawBytes,Buffer.byteLength(f.text));
 assert.equal(result.sheets[0].usedBytes,Buffer.byteLength(f.text));
 assert.ok(f.calls.some(c=>c.name==='Runtime.releaseObject'));
 assert.ok(f.calls.every(c=>!c.name.includes('getResourceContent')));
});
for(const [name,opts] of [['changed original',{changed:true}],['unknown owner',{owner:false}],['non-STYLE owner',{nodeType:'link'}],['lost owner',{missing:true}],['live replacement owner',{connected:true}],['replacement sheet',{hasSheet:true}],['rebound backend owner',{reused:true}]])test('no original text substitution for '+name,async()=>{
 const f=await fixture(opts);await assert.rejects(checkpointCssRuleUsageBeforeReload(f.session),/checkpoint incomplete/);
 const result=await collectCssRuleUsage(f.session,{});
 assert.equal(result.integrity.status,'INCOMPLETE_EVIDENCE');
 assert.throws(()=>assertCssRuleUsageComplete(result),/incomplete/);
});
// .666 (51540096024): the outgoing document could still insert a stylesheet between the
// checkpoint and the navigation; its original text vanished together with that document.
function outgoingDocument({protocolFailure=false,navigationFailure=false,updateFailure=false}={}){
 const events=new Map(),order=[],texts=new Map(),url='http://127.0.0.1/app?theme=light#section';let running=true,next=0,unannounced=[];
 const insert=()=>{if(!running)return;const id='sheet-'+ ++next;texts.set(id,'.a'+next+'{color:red}');unannounced.push(id)};
 // Chromium announces inserted sheets only with the next style update.
 const styleUpdate=()=>{for(const id of unannounced.splice(0))events.get('CSS.styleSheetAdded')({header:{styleSheetId:id}})};
 const discard=()=>{styleUpdate();for(const id of [...texts.keys()]){texts.delete(id);events.get('CSS.styleSheetRemoved')({styleSheetId:id})}};
 const cdp={on:(name,fn)=>events.set(name,fn),send:async(name,args)=>{
  if(name==='Emulation.setScriptExecutionDisabled'){order.push(args.value?'scripts-off':'scripts-on');if(protocolFailure&&args.value)throw Error('emulation unavailable');insert();running=!args.value}
  if(name==='CSS.enable'){insert();styleUpdate()}
  if(name==='Runtime.evaluate'){order.push('style-update');if(updateFailure)return{result:{}};styleUpdate();return{result:{value:'block'}}}
  if(name==='CSS.getStyleSheetText'){await Promise.resolve();if(!texts.has(args.styleSheetId))throw Error('sheet gone');return{text:texts.get(args.styleSheetId)}}
  if(name==='Performance.getMetrics'){order.push('flush');return{metrics:[]}}
  if(name==='CSS.stopRuleUsageTracking')return{ruleUsage:[]};
  return{};
 }};
 const page={url:()=>url,reload:async()=>{insert();discard()},goto:async target=>{order.push(target===url?'same-url':target);if(navigationFailure)throw Error('navigation failed');if(target==='about:blank'){insert();discard()}}};
 return{order,page,start:()=>startCssRuleUsageTracking({newCDPSession:async()=>cdp},page)};
}
test('a stylesheet inserted by the outgoing document after a bare checkpoint is still rejected as missing evidence',async()=>{
 const f=outgoingDocument(),session=await f.start();await checkpointCssRuleUsageBeforeReload(session);await f.page.reload();
 const result=await collectCssRuleUsage(session,{});assert.equal(result.integrity.status,'INCOMPLETE_EVIDENCE');assert.throws(()=>assertCssRuleUsageComplete(result),/incomplete/);
});
test('scripts stop before the checkpoint and run again only after the outgoing document is gone',async()=>{
 const f=outgoingDocument(),session=await f.start();await reloadWithCssCheckpoint(session,f.page);
 assert.deepEqual(f.order,['scripts-off','style-update','flush','flush','about:blank','scripts-on','same-url']);
 const result=await collectCssRuleUsage(session,{});assert.equal(result.integrity.status,'TRACKED_SHEETS_RECORDED_NO_REMOVAL_APPROVAL');
 assert.equal(result.integrity.cachedRemovedStyleSheetCount,2);
});
test('unavailable script control or an incomplete checkpoint never navigates, and scripts are always restored',async()=>{
 const a=outgoingDocument({protocolFailure:true});await assert.rejects(reloadWithCssCheckpoint(await a.start(),a.page),/emulation unavailable/);assert.deepEqual(a.order,['scripts-off','scripts-on']);
 const b=outgoingDocument(),session=await b.start();session.changedIds.add('sheet-1');await assert.rejects(reloadWithCssCheckpoint(session,b.page),/checkpoint incomplete/);
 assert.equal(b.order.includes('about:blank'),false);assert.equal(b.order.at(-1),'scripts-on');
 const d=outgoingDocument({updateFailure:true});await assert.rejects(reloadWithCssCheckpoint(await d.start(),d.page),/style update/);assert.deepEqual(d.order,['scripts-off','style-update','scripts-on']);
 const c=outgoingDocument({navigationFailure:true});await assert.rejects(reloadWithCssCheckpoint(await c.start(),c.page),/navigation failed/);assert.equal(c.order.at(-1),'scripts-on');
});
