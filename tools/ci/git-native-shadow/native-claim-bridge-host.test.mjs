import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {claimIdentity} from '../cd-atomic-claim.mjs';
import {createHistoricalBridgeBootstrapGet,createHistoricalBridgeGet,createHistoricalBridgePolicyGet} from '../mid-installer-dispatch.mjs';
import {historical601} from './native-claim-bridge-fixture.mjs';
import {observeCurrentClaimBridge} from './native-claim-bridge-host.mjs';
function fixture(){
 const f=historical601(),{legacyScope,sourceRunId,publisherRunId,publisherAttempt}=f.args;
 const bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
 const ok=f.ok,root='https://api.github.com/repos/MeteoMartini/MID/';
 const pr=f.responses['pulls/1153'].data;
 // Additional bootstrap envelopes are explicitly synthetic, not new original REST evidence.
 pr.merged_at='2026-12-11T05:16:00Z';
 Object.assign(f.responses['actions/runs/'+publisherRunId].data,{run_started_at:'2026-12-11T05:15:00Z',updated_at:'2026-12-11T05:17:00Z'});
 f.responses['git/commits/'+f.P]=ok({sha:f.P,parents:[{sha:f.M}]});
 const hash=(k,b)=>createHash(k).update(b).digest('hex');
 const blob=bytes=>({sha:hash('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes])),encoding:'base64',size:bytes.length,content:bytes.toString('base64')});
 const addClaim=(identity,owner,commit,parent,date)=>{
  const bytes=Buffer.from(JSON.stringify({schema:'mid.atomic-claim-record.v2',repository:'MeteoMartini/MID',...identity,owner,actionAuthorized:false,releaseAuthorized:false},null,2)+'\n');
  const b=blob(bytes);
  f.responses['git/ref/'+identity.ref.slice(5)]=ok({ref:identity.ref,object:{type:'commit',sha:commit}});
  f.responses['commits/'+commit]=ok({sha:commit,author:bot,parents:[{sha:parent}],commit:{author:{date},verification:{verified:true,reason:'valid'},message:'MID CD claim '+hash('sha256',bytes)},files:[{filename:'.mid/cd-claim.json',status:'added',sha:b.sha}]});
  f.responses['git/blobs/'+b.sha]=ok(b);
 };
 addClaim(claimIdentity(legacyScope),'installer-dispatch:'+publisherRunId+':'+publisherAttempt+':'+sourceRunId,f.C,f.M,'2026-12-11T05:16:20Z');
 const scope={...legacyScope,kind:'source-merge',baseSha:f.E,headSha:f.H};
 const sourceClaim='a'.repeat(40);
 addClaim(claimIdentity(scope),'source-bot:'+publisherRunId+':'+publisherAttempt,sourceClaim,f.E,'2026-12-11T05:15:20Z');
 f.responses['contents/package.json?ref='+f.E]=ok({...blob(Buffer.from(JSON.stringify({version:'0.9.85.600'}))),path:'package.json',type:'file'});
 for(const rule of f.rules)f.responses['rulesets/'+rule.id]=ok(rule);
 const calls={bootstrap:[],bridge:[],policy:[]},counts=new Map();
 let hook=null;
 const fetchFor=which=>async(url,options)=>{
  assert.equal(options.method,'GET');assert.equal(options.redirect,'error');assert.equal(options.body,undefined);
  assert.ok(url.startsWith(root));const path=url.slice(root.length);
  calls[which].push(path);const key=which+':'+path;
  counts.set(key,(counts.get(key)??0)+1);
  assert.ok(Object.hasOwn(f.responses,path),path);
  let r=structuredClone(f.responses[path]);if(hook)r=hook(which,path,r,counts.get(key));
  const response=new Response(JSON.stringify(r.data),{status:r.status,headers:{'content-type':'application/json'}});
  Object.defineProperty(response,'url',{value:url});return response;
 };
 const env={GH_TOKEN:'synthetic-noncredential'};
 f.responses['actions/runs/'+sourceRunId].data.run_attempt=1;
 const request={runId:sourceRunId,prNumber:1153,trigger:null};
 return {f,calls,request,sourceClaim,setHook:x=>hook=x,run:()=>observeCurrentClaimBridge({stableSha:f.S,releaseVersion:'0.9.85.601',request,getBootstrap:createHistoricalBridgeBootstrapGet(env,fetchFor('bootstrap')),getBridge:createHistoricalBridgeGet(env,fetchFor('bridge')),getPolicy:createHistoricalBridgePolicyGet(env,fetchFor('policy'))})};
}
test('Q3g host binds original signed claim validators, bounded exact GETs and repeated catalogue/PR readback',async()=>{
 const x=fixture(),r=await x.run();
 assert.equal(r.state,'HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS',JSON.stringify(x.calls));
 assert.equal(r.sourceClaimSha,x.sourceClaim);assert.equal(r.installerRunId,x.f.run.id);
 assert.equal(r.bootstrapReadbackVerified,true);assert.equal(r.diagnosticOnly,true);
 for(const k of ['releaseAuthorized','writeAuthorized','replayAuthorized','claimAuthorized','reuseAuthorized','signatureVerified','productionChainVerified','originalReceiptDownloaded','legacyReceiptMatched'])assert.equal(r[k],false,k);
 assert.ok(x.calls.bootstrap.length<=42);assert.ok(x.calls.bridge.length<=42);
 assert.equal(x.calls.bootstrap.filter(p=>p==='pulls/1153').length,2);
 assert.equal(x.calls.bridge.filter(p=>p===x.f.newPath).length,2);
 assert.equal(x.calls.bootstrap.filter(p=>p==='rulesets/28565059').length,4);
 assert.equal(x.calls.bridge.filter(p=>p.startsWith('rulesets/')).length,0);
 assert.equal(x.calls.policy.filter(p=>p==='rulesets/28565059').length,4);
 assert.equal(x.calls.policy.length,8);
});
test('Q3g host refuses wrong source, forged claim signature, policy/PR drift and denied native namespace',async()=>{
 for(const mode of ['source','signature','policy','pr','403']){
  const x=fixture();if(mode==='source')x.request.runId++;
  x.setHook((which,p,r,n)=>{
   if(mode==='signature'&&which==='bootstrap'&&p==='commits/'+x.f.C)r.data.commit.verification.verified=false;
   if(mode==='policy'&&which==='policy'&&p==='rulesets/28565059')r.data.updated_at='2026-12-02T13:27:22.672+01:00';
   if(mode==='pr'&&which==='bootstrap'&&p==='pulls/1153'&&n===2)r.data.merged_at='2026-12-11T05:16:01Z';
   if(mode==='403'&&which==='bridge'&&p===x.f.newPath)r.status=403;
   return r;
  });
  const r=await x.run();assert.notEqual(r.state,'HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS',mode);assert.equal(r.releaseAuthorized,false);assert.equal(r.diagnosticOnly,true);
 }
});
test('Q3g host binds actual promotion trigger and never reports receipt acquisition',async()=>{
 const x=fixture();Object.assign(x.request,{sourceSha:x.f.H,originalBaseSha:x.f.E,mergeSha:x.f.M,trigger:{stableSha:x.f.S,packageSha:x.f.P,installerRunId:x.f.run.id,installerAttempt:1,sourceAttempt:1},sourceAttempt:1});
 assert.equal((await x.run()).state,'HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS');
 const y=fixture();Object.assign(y.request,x.request,{trigger:{...x.request.trigger,installerRunId:x.f.run.id+1}});
 assert.equal((await y.run()).state,'HOLD_BRIDGE_IDENTITY');
});
test('Q3g bootstrap adapter exposes only GET allowlist, not ref mutation',async()=>{
 const env={GH_TOKEN:'synthetic-noncredential'};let calls=0;
 const get=createHistoricalBridgeBootstrapGet(env,async(url,o)=>{calls++;assert.equal(o.method,'GET');const r=new Response('{}',{status:200,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;});
 for(const p of ['git/refs','git/blobs','pulls/1/merge','actions/workflows/315863138/dispatches','rulesets/1','contents/package.json?ref=main','git/ref/tags/mid-cd-claims/v0.9.85.600/../x'])await assert.rejects(get(p));
 assert.equal(calls,0);
 await get('git/blobs/'+'a'.repeat(40));assert.equal(calls,1);
});

test('Q3g policy adapter permits exactly eight bounded ruleset GETs and no other endpoint',async()=>{
 const env={GH_TOKEN:'synthetic-noncredential'};let calls=0;
 const get=createHistoricalBridgePolicyGet(env,async(url,o)=>{calls++;assert.equal(o.method,'GET');const r=new Response('{}',{status:200,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;});
 for(const p of ['rulesets/1','branches/main','git/refs','rulesets/28565059?x=1'])await assert.rejects(get(p));
 assert.equal(calls,0);
 for(let i=0;i<4;i++){await get('rulesets/28565059');await get('rulesets/28564924');}
 await assert.rejects(get('rulesets/28565059'),/BRIDGE_POLICY_REQUEST_LIMIT/);assert.equal(calls,8);
});

test('Q3g Source attempt mismatch and rerun drift are terminal',async()=>{
 for(const mode of ['mismatch','drift']){const x=fixture();x.request.sourceAttempt=1;x.setHook((which,p,r,n)=>{if(which==='bootstrap'&&p==='actions/runs/'+x.request.runId&&(mode==='mismatch'||n===2))r.data.run_attempt=2;return r;});assert.notEqual((await x.run()).state,'HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS');}
});

test('unsafe version components stop before any GET',async()=>{
 let calls=0;const get=async()=>{calls++;throw Error('unexpected GET');};
 const r=await observeCurrentClaimBridge({stableSha:'a'.repeat(40),releaseVersion:'0.9.85.9007199254740992',request:{runId:1,prNumber:1,trigger:null},getBootstrap:get,getBridge:get,getPolicy:get});
 assert.equal(r.state,'HOLD_INVALID_INPUT');assert.equal(calls,0);
 const api=createHistoricalBridgeGet({GH_TOKEN:'synthetic-noncredential'},get);
 await assert.rejects(api('git/ref/tags/v0.9.85.9007199254740992'),/BRIDGE_GET_PATH/);assert.equal(calls,0);
});

test('historical bridge cannot process a native promotion trigger as a legacy package',async()=>{const x=fixture();x.request.trigger={schema:'mid.protected-promotion-trigger.v2',releaseIdentity:{}};const r=await x.run();assert.equal(r.state,'HOLD_HISTORICAL_LEGACY_ONLY');assert.equal(r.diagnosticOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(x.calls.bootstrap.length+x.calls.bridge.length+x.calls.policy.length,0);});
