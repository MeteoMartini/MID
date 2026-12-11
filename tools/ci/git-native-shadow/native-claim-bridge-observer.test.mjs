import test from 'node:test';
import assert from 'node:assert/strict';
import {readMergeSlot,observeHistoricalClaimBridge} from './native-claim-bridge-observer.mjs';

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
