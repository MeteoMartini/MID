import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inspectOriginal616 } from './predeploy-616-observe.mjs';
function setup() {
  const f=JSON.parse(readFileSync(new URL('./predeploy-616-original.fixture.json',import.meta.url)));
  return {f,adapter:{get:async p=>structuredClone(f.api[p]),getClaim:async sha=>f.claims[sha],getLog:async id=>f.logs[id],getReceipt:async()=>Buffer.from(f.receiptBase64,'base64')}};
}
test('real original evidence proves only predeploy HOLD; never authorizes release or retry',async()=>{
  const {adapter}=setup();
  const r=await inspectOriginal616(adapter);
  assert.equal(r.state,'ORIGINAL_616_HOLD_CONFIRMED');
  assert.equal(r.qualificationOnly,true);
  for(const name of ['mergeAuthorized','retryAuthorized','writeAuthorized','releaseAuthorized']) assert.equal(r[name],false);
});
const installer='actions/runs/49515866348/attempts/1/jobs?per_page=100';
const run='actions/runs/49515866348';
const source='actions/runs/49512646703/attempts/1/jobs?per_page=100';
const selfheal='actions/runs/49518515437/attempts/1/jobs?per_page=100';
const mutations=[
  ['main drift',f=>f.api['branches/main'].commit.sha='f'.repeat(40)],
  ['stable drift',f=>f.api['branches/mid-stable'].commit.sha='f'.repeat(40)],
  ['root moved',f=>f.api['branches/chatgpt/v0.9.85.562-protected-recovery'].commit.sha='f'.repeat(40)],
  ['root bypass actor',f=>f.api['rulesets/28641040'].bypass_actors.push({actor_id:999,actor_type:'Integration',bypass_mode:'always'})],
  ['root rules disabled',f=>f.api['rulesets/28641040'].enforcement='disabled'],
  ['foreign PR',f=>f.api['pulls/1205'].head.repo.id=5],
  ['wrong original merge',f=>f.api['pulls/1205'].merge_commit_sha='f'.repeat(40)],
  ['different source gate',f=>f.api[source].jobs[0].conclusion='failure'],
  ['rerun installer',f=>f.api[run].run_attempt=2],
  ['missing installer job',f=>f.api[installer].jobs.pop()],
  ['duplicate installer job',f=>f.api[installer].jobs[1]=f.api[installer].jobs[0]],
  ['different failed step',f=>f.api[installer].jobs.find(j=>j.id===152443315436).steps.find(s=>s.number===9).conclusion='success'],
  ['consumer actually ran',f=>f.api[installer].jobs.find(j=>j.id===152443315436).steps.find(s=>s.number===11).conclusion='success'],
  ['downstream actually ran',f=>f.api[installer].jobs.find(j=>j.id===152451411376).conclusion='success'],
  ['self-heal retried',f=>f.api[selfheal].jobs[0].steps.find(s=>s.number===6).conclusion='success'],
  ['claim ref moved',f=>f.api[Object.keys(f.api).find(p=>p.startsWith('git/ref/tags/mid-cd-claims/installer-dispatch/'))].object.sha='f'.repeat(40)],
  ['claim modified',f=>f.claims[Object.keys(f.claims)[0]]+=' '],
  ['receipt digest changed',f=>f.api['actions/runs/49515484158/artifacts?per_page=100'].artifacts[0].digest='sha256:'+'f'.repeat(64)],
  ['receipt ZIP wrong bytes',f=>f.receiptBase64=Buffer.alloc(826).toString('base64')],
  ['original failure log wrong',f=>f.logs[152443315436]=f.logs[152443315436].replace('124','1')],
  ['original classifier changed',f=>f.logs[152451459233]=f.logs[152451459233].replace('unknown','temporary')],
  ['API missing evidence',f=>delete f.api[run]],
];
for(const [name,mutate] of mutations)test('fails closed: '+name,async()=>{
  const {f,adapter}=setup(); mutate(f);
  await assert.rejects(inspectOriginal616(adapter),/MID_616_OBSERVATION_/);
});
test('second observation is mandatory and detects branch movement',async()=>{
  const {adapter}=setup(); const get=adapter.get; let n=0;
  adapter.get=async p=>{const v=await get(p);if(p==='branches/main'&&++n===2)v.commit.sha='a'.repeat(40);return v;};
  await assert.rejects(inspectOriginal616(adapter),/MID_616_OBSERVATION_PIN_BRANCHES_MAIN/);
});
test('accepts API job ordering changes, not job result changes',async()=>{
  const {f,adapter}=setup(); f.api[installer].jobs.reverse();
  assert.equal((await inspectOriginal616(adapter)).state,'ORIGINAL_616_HOLD_CONFIRMED');
});
