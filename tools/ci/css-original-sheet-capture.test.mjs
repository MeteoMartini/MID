import test from 'node:test';
import assert from 'node:assert/strict';
import {startCssRuleUsageTracking,checkpointCssRuleUsageBeforeReload,collectCssRuleUsage,assertCssRuleUsageComplete} from '../../scripts/lib/cssRuleUsageDiagnostic.mjs';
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
