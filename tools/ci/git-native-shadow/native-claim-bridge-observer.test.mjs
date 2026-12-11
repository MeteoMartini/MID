import test from 'node:test';
import assert from 'node:assert/strict';
import {readMergeSlot,observeHistoricalClaimBridge} from './native-claim-bridge-observer.mjs';
import {claimIdentity,claimPolicyMatchesSnapshot} from '../cd-atomic-claim.mjs';

// Exact .600 historical merge and derived alternate claim ref (11 Dec 2026).
const mergeSha='6fd03633b987413012cedab66814b3ce34ec6f19';
const canonicalRef='refs/tags/mid-cd-claims/installer-dispatch/ac9ea7c856aa1a4a02d2f8564d3ae185c6038c3854abf3a6d1d0010601324475';
const absent={status:404,data:{message:'Not Found',status:'404'}};
const empty={status:200,data:{total_count:0,workflow_runs:[]}};
const unrelated={id:123,head_sha:mergeSha,workflow_id:999,path:'.github/workflows/other.yml',event:'push',run_attempt:1,status:'completed',conclusion:'success'};
const inventory=(rows,count=rows.length)=>({status:200,data:{total_count:count,workflow_runs:rows}});
async function probe(ref=absent,runs=empty){
  const paths=[];
  const result=await readMergeSlot({mergeSha,canonicalRef,get:async path=>{paths.push(path);return path.startsWith('git/ref/')?ref:runs;}});
  assert.deepEqual(paths,['git/ref/'+canonicalRef.slice(5),'actions/runs?head_sha='+mergeSha+'&per_page=100']);
  for(const key of ['releaseAuthorized','writeAuthorized','replayAuthorized','claimAuthorized','reuseAuthorized','signatureVerified'])assert.equal(result[key],false,key);
  assert.equal(result.diagnosticOnly,true);
  return result;
}
test('genuine empty canonical namespace is observed, never authorized',async()=>{
  assert.equal((await probe()).state,'MERGE_SLOT_EMPTY_OBSERVED');
});
test('nonempty canonical claim halts',async()=>{
  assert.equal((await probe({status:200,data:{ref:canonicalRef,object:{type:'commit',sha:'a'.repeat(40)}}})).state,'HOLD_CANONICAL_SLOT_OCCUPIED');
});
test('only an explicit genuine 404 envelope establishes absence',async()=>{
  for(const ref of [{status:403,data:{}},{status:404,data:{}},{status:404,data:{message:'Not Found',status:'404',object:{}}},{status:200,data:{ref:'foreign',object:{type:'commit',sha:'a'.repeat(40)}}}])assert.equal((await probe(ref)).state,'HOLD_CANONICAL_REF_UNVERIFIED');
});
test('inventory rejects truncation, duplicate IDs, foreign SHA and malformed workflow identity',async()=>{
  for(const runs of [inventory([],1),inventory([],100),inventory([unrelated,unrelated]),inventory([{...unrelated,head_sha:'a'.repeat(40)}]),inventory([{...unrelated,path:null}]),{status:403,data:{}}])assert.equal((await probe(absent,runs)).state,'HOLD_MERGE_INVENTORY_UNVERIFIED');
});
test('any Installer ID or path blocks even if skipped, pending or mismatched',async()=>{
  for(const row of [{...unrelated,workflow_id:315863138},{...unrelated,path:'.github/workflows/install-mid.yml',status:'queued',conclusion:null},{...unrelated,workflow_id:315863138,path:'.github/workflows/install-mid.yml',conclusion:'skipped'}])assert.equal((await probe(absent,inventory([row]))).state,'HOLD_MERGE_INSTALLER_PRESENT');
});
test('other exact-SHA workflow runs remain in the deterministic readback fingerprint',async()=>{
  const r=await probe(absent,inventory([{...unrelated,id:124},unrelated]));assert.equal(r.state,'MERGE_SLOT_EMPTY_OBSERVED');assert.deepEqual(r.inventory.map(x=>x[0]),[123,124]);
});
test('read errors and invalid inputs remain fail-closed',async()=>{
  assert.equal((await readMergeSlot({mergeSha,canonicalRef,get:async()=>{throw Error('unknown');}})).state,'HOLD_READ_FAILED');
  assert.equal((await readMergeSlot({mergeSha,canonicalRef:'refs/tags/foreign',get:async()=>{throw Error('unexpected');}})).state,'HOLD_INVALID_INPUT');
  assert.equal((await observeHistoricalClaimBridge()).state,'HOLD_INVALID_INPUT');
});

test('canonical namespace is derived from the exact merge and inventory is immutable',async()=>{
  const foreign=canonicalRef.slice(0,-64)+'f'.repeat(64);let reads=0;
  assert.equal((await readMergeSlot({mergeSha,canonicalRef:foreign,get:async()=>{reads++;return absent;}})).state,'HOLD_INVALID_INPUT');
  assert.equal(reads,0);
  const result=await probe(absent,inventory([unrelated]));
  assert.ok(Object.isFrozen(result.inventory));assert.ok(Object.isFrozen(result.inventory[0]));
  assert.throws(()=>{result.inventory[0][0]=42;},TypeError);
});


import {historical601} from './native-claim-bridge-fixture.mjs';

async function checkBridge(f,state){
 const r=await observeHistoricalClaimBridge(f.args);
 assert.equal(r.state,state);
 assert.equal(r.diagnosticOnly,true);
 for(const key of ['releaseAuthorized','writeAuthorized','replayAuthorized','claimAuthorized','reuseAuthorized','signatureVerified'])assert.equal(r[key],false,key);
 return r;
}
test('real .601-shaped historical bridge observes original dispatch, never authorizes another transport',async()=>{
 const f=historical601();
 const scope=f.args.legacyScope;
 assert.equal(claimIdentity(scope).ref,f.oldRef);
 assert.equal(claimIdentity({...scope,baseSha:f.E,headSha:f.M}).ref,f.newRef);
 assert.notEqual(f.oldRef,f.newRef);
 const r=await checkBridge(f,'HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS');
 assert.equal(r.legacyReceiptMatched,true);
 assert.equal(r.installerRunId,48719433334);
 assert.equal(r.installerAttempt,1);
 assert.equal(r.legacyPackageSha,f.P);
 assert.equal(r.mergeSha,f.M);
 assert.equal(r.legacyClaimRef,f.oldRef);
 assert.equal(r.canonicalClaimRef,f.newRef);
 assert.equal(f.trace[0],'policy');
 assert.ok(f.trace.indexOf(f.newPath)<f.trace.indexOf(f.jp));
 assert.ok(f.trace.indexOf(f.jp)<f.trace.indexOf(f.oldPath));
 assert.equal(f.counts.get(f.newPath),2);
 assert.equal(f.counts.get(f.mp),2);
 assert.equal(f.counts.get(f.oldPath),2);
 assert.equal(f.trace.filter(x=>x==='policy').length,4);
});
test('non-distinct historical scope is rejected before API reads, without simulating SHA256 collisions',async()=>{
 const f=historical601();f.args.legacyScope={...f.args.legacyScope,epochSha:f.S};
 await checkBridge(f,'HOLD_LEGACY_SCOPE');assert.deepEqual(f.trace,[]);
 const sameHead=historical601();sameHead.args.legacyScope={...sameHead.args.legacyScope,headSha:sameHead.M};
 await checkBridge(sameHead,'HOLD_LEGACY_BRIDGE_UNVERIFIED');assert.deepEqual(sameHead.trace,[]);
});
test('historical bridge cannot interpret status-only, forbidden or occupied canonical claims as absent',async()=>{
 for(const [response,state] of [[{status:404},'HOLD_CANONICAL_REF_UNVERIFIED'],[{status:403,data:{message:'Not Found',status:'404'}},'HOLD_CANONICAL_REF_UNVERIFIED'],[{status:200,data:{ref:historical601().newRef,object:{type:'commit',sha:'a'.repeat(40)}}},'HOLD_CANONICAL_SLOT_OCCUPIED']]){
  const f=historical601();f.responses[f.newPath]=response;
  await checkBridge(f,state);assert.equal(f.counts.has(f.oldPath),false);
 }
});
test('historical bridge fails before legacy reads on policy, catalogue or signed-consumer gate failure',async()=>{
 const policy=historical601();policy.rules[0].updated_at='2026-12-02T13:27:22.672+01:00';
 await checkBridge(policy,'HOLD_LEGACY_BRIDGE_UNVERIFIED');assert.deepEqual(policy.trace,['policy']);
 const catalog=historical601();catalog.responses['releases/latest'].data.draft=true;
 await checkBridge(catalog,'HOLD_LEGACY_BRIDGE_UNVERIFIED');assert.equal(catalog.counts.has(catalog.oldPath),false);
 const gate=historical601();gate.responses[gate.jp].data.jobs.find(j=>j.name.startsWith('Release-Core-Regression')).steps[0].conclusion='failure';
 await checkBridge(gate,'HOLD_LEGACY_CLOSURE_UNVERIFIED');assert.equal(gate.counts.has(gate.oldPath),false);
});
test('historical bridge rejects immutable claim-byte or original receipt substitution',async()=>{
 const claim=historical601();claim.responses[claim.claimPath].data.content=Buffer.alloc(609,120).toString('base64');
 await checkBridge(claim,'HOLD_LEGACY_BRIDGE_UNVERIFIED');
 assert.equal(claim.counts.get(claim.claimPath),1);assert.equal(claim.counts.has(claim.filtered),false);
 const receipt=historical601();receipt.args.originalReceipt={...receipt.args.originalReceipt,runId:receipt.run.id+1};
 await checkBridge(receipt,'HOLD_LEGACY_BRIDGE_UNVERIFIED');
});
test('historical bridge refuses contradictory full and workflow-filtered installer inventory',async()=>{
 const f=historical601(),foreign={...f.run,id:f.run.id+1};
 f.args.originalReceipt=null;
 f.responses[f.filtered]=f.ok({total_count:1,workflow_runs:[foreign]});
 f.responses['actions/runs/'+foreign.id]=f.ok(foreign);
 await checkBridge(f,'HOLD_LEGACY_DISPATCH_UNVERIFIED');
});
test('historical bridge rejects a newly occupied native claim, unrelated run drift and incomplete inventory at final fence',async()=>{
 for(const variant of ['occupied','unrelated','incomplete']){
  const f=historical601();
  f.hook=(path,r,count)=>{
   if(count===2&&path===f.newPath&&variant==='occupied')return f.ok({ref:f.newRef,object:{type:'commit',sha:'a'.repeat(40)}});
   if(count===2&&path===f.mp&&variant==='unrelated')return f.ok({total_count:1,workflow_runs:[{id:123,head_sha:f.M,workflow_id:999,path:'.github/workflows/other.yml',event:'push',run_attempt:1,status:'completed',conclusion:'success'}]});
   if(count===2&&path===f.mp&&variant==='incomplete')return f.ok({total_count:1,workflow_runs:[]});
   return r;
  };
  await checkBridge(f,'HOLD_BRIDGE_DRIFT');
 }
});
