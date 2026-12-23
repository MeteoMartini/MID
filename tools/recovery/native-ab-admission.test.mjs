import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validateRecoveryABRunPR,ownerABFailureCodes} from './native-ab-admission.mjs';
import {inspectABRun} from '../ci/protected-build-ab.mjs';
import {nativeRecoveryDiagnostic} from './native-context.mjs';
const frozen=readFileSync(new URL('../../tests/fixtures/github/native-counterrelease-ab-attempt2-20261212.json',import.meta.url));
const data=JSON.parse(frozen),path='actions/runs/48998706908',run=data[path],attempt=data[path+'/attempts/2'];
const snapshot={scope:{number:1170,headSha:run.head_sha,baseSha:'92304ec4639aeeb4c1ac5c98d786df2d330cc9de',branch:run.head_branch}};
const now=Date.parse('2026-12-12T18:00:00Z');
const check=(global,native)=>{validateRecoveryABRunPR(global,snapshot,now);validateRecoveryABRunPR(native,snapshot,now,global);};
test('unaltered original native attempt 2 keeps its later record creation and exact global identity',()=>{
 assert.equal(run.created_at,'2026-12-12T16:37:48Z');
 assert.equal(attempt.created_at,'2026-12-12T17:01:22Z');
 assert.equal(attempt.run_started_at,'2026-12-12T17:01:21Z');
 assert.equal(createHash('sha1').update('blob '+frozen.length+'\0').update(frozen).digest('hex'),'cefc837e75b5df20777ff89bbc6de6bdeecebb4d');
 assert.throws(()=>validateRecoveryABRunPR(attempt,snapshot,now),{name:'Error',message:'MID_RECOVERY_NATIVE_AB_RUN_TIME'});
 check(run,attempt);
 assert.deepEqual(Buffer.from(JSON.stringify(data)),Buffer.from(JSON.stringify(JSON.parse(frozen))));
});
test('both frozen records preserve all 25 required jobs and exactly 22 selected artifacts',()=>{
 const jobs=data[path+'/attempts/2/jobs?per_page=100'],artifacts=data[path+'/artifacts?per_page=100'];
 assert.equal(jobs.total_count,25);assert.equal(jobs.jobs.length,25);assert.equal(artifacts.total_count,25);assert.equal(artifacts.artifacts.length,25);
 for(const r of [run,attempt])assert.equal(inspectABRun(r,jobs,artifacts,{headSha:run.head_sha,prNumber:1170,workflowId:401926482}).length,22);
});
for(const key of ['id','run_number','run_attempt','workflow_id','path','event','name','status','conclusion','head_sha','head_branch'])test('attempt cannot substitute '+key,()=>{
 const a=structuredClone(attempt);a[key]=typeof a[key]==='number'?a[key]+1:'substituted';assert.throws(()=>check(run,a),{name:'Error',message:'MID_RECOVERY_NATIVE_AB_'+(key==='head_branch'?'RUN_PR':'ATTEMPT_DRIFT')});
});
for(const key of ['repository','head_repository'])for(const field of ['id','full_name'])test('attempt binds '+key+'.'+field,()=>{
 const a=structuredClone(attempt);a[key][field]=field==='id'?1:'foreign/MID';assert.throws(()=>check(run,a),{name:'Error',message:'MID_RECOVERY_NATIVE_AB_RUN_PR'});
});
for(const [name,code,mutate] of [
 ['before original run','ATTEMPT_TIME',a=>a.created_at='2026-12-12T16:37:47Z'],
 ['after completed attempt','ATTEMPT_TIME',a=>a.created_at='2026-12-12T17:25:05Z'],
 ['different start','ATTEMPT_TIME',a=>a.run_started_at='2026-12-12T17:01:22Z'],
 ['attempt update before start','ATTEMPT_TIME',a=>a.updated_at='2026-12-12T17:01:20Z'],
 ['attempt future update','ATTEMPT_TIME',a=>a.updated_at='2026-12-12T18:00:01Z'],
 ['noncanonical creation','RUN_TIME',a=>a.created_at='2026-12-12 17:01:22Z'],
 ['missing creation','RUN_TIME',a=>delete a.created_at],
 ['foreign PR','RUN_PR',a=>a.pull_requests[0].number=1],
 ['wrong PR head','RUN_PR',a=>a.pull_requests[0].head.sha='a'.repeat(40)],
 ['wrong PR base','RUN_PR',a=>a.pull_requests[0].base.sha='a'.repeat(40)],
 ['missing association','RUN_PR',a=>a.pull_requests=[]],
])test('native attempt rejects '+name,()=>{const a=structuredClone(attempt);mutate(a);assert.throws(()=>check(run,a),{name:'Error',message:'MID_RECOVERY_NATIVE_AB_'+code});});
for(const [name,mutate] of [
 ['start before event creation',r=>r.run_started_at='2026-12-12T16:37:47Z'],
 ['completion before start',r=>r.updated_at='2026-12-12T17:01:20Z'],
 ['future completion',r=>r.updated_at='2026-12-12T18:00:01Z'],
 ['invalid timestamp',r=>r.created_at='invalid'],
])test('event run retains strict chronology: '+name,()=>{const r=structuredClone(run);mutate(r);assert.throws(()=>check(r,attempt),{name:'Error',message:'MID_RECOVERY_NATIVE_AB_RUN_TIME'});});
test('all collection, inventory, byte verifier and double-read gates remain mechanically identical to reviewed Source',()=>{
 const original=readFileSync(new URL('./fixtures/premerge-ab-admission-f7.mjs.txt',import.meta.url),'utf8');
 const owner=readFileSync(new URL('./native-ab-admission.mjs',import.meta.url),'utf8');
 assert.equal(createHash('sha1').update('blob '+Buffer.byteLength(original)+'\0').update(original).digest('hex'),'607facdc8fd7d9aa23b6378f5aaa21d4205430a6');
 const oldAlgorithm=original.slice(original.indexOf('export async function collectPremergeABAdmission('),original.indexOf('export async function runPremergeABAdmission')).trim();
 const ownerAlgorithm=owner.slice(owner.indexOf('export async function collectOwnerPremergeABAdmission('),owner.indexOf('export const ownerABFailureCodes')).trim()
  .replace('collectOwnerPremergeABAdmission','collectPremergeABAdmission')
  .replace('nativeRecovery=false,dependencies','nativeRecovery=false')
  .replace(' const {qualifyNativeRepair,inspectABTriggerFiles,selectABRun,inspectABRun,inspectSupersededABJobs,collectVerifiedABPayload}=dependencies;\n','')
  .replaceAll('validateRecoveryABRunPR','validateRunPR')
  .replace('validateRunPR(r,snapshot,now,r===nativeAttempt?run:null)','validateRunPR(r,snapshot,now)');
 assert.equal(ownerAlgorithm,oldAlgorithm);
 const prefix=s=>s.slice(s.indexOf('const REPO='),s.indexOf('function validateRunPR(')).replaceAll('MID_RECOVERY_NATIVE_AB_','MID_PREMERGE_AB_').trim();
 // The one reviewed prefix difference: the operational claude/* zone, already admitted by promoted Main since .660.
 const zone='/^(codex|chatgpt|claude)\\/';assert.equal(owner.split(zone).length,2);
 assert.equal(prefix(owner.replace(zone,'/^(codex|chatgpt)\\/').replace('export function validateRecoveryABRunPR(','function validateRunPR(')),prefix(original));
});
test('owner diagnostic emits only fixed validator codes; unknown suffixes remain redacted',()=>{
 assert.equal(nativeRecoveryDiagnostic('full_ab_evidence',new Error('MID_RECOVERY_NATIVE_AB')).reason,'MID_RECOVERY_NATIVE_AB');
 for(const code of ownerABFailureCodes)assert.equal(nativeRecoveryDiagnostic('full_ab_evidence',new Error(code)).reason,code);
 for(const code of ['MID_RECOVERY_NATIVE_AB_UNKNOWN_SECRET','MID_PREMERGE_AB_RUN_TIME_SECRET https://secret.invalid/?token=value']){
  const diagnostic=nativeRecoveryDiagnostic('full_ab_evidence',new Error(code));
  if(code.startsWith('MID_RECOVERY_NATIVE_AB_'))assert.equal(diagnostic.reason,null);
  const report=JSON.stringify(diagnostic);
  assert.ok(!report.includes('SECRET'));assert.ok(!report.includes('https://'));assert.ok(!report.includes('token=value'));
 }
});

test('original .623 successful A/B attempt retains independent endpoint update timestamps',()=>{
 const bytes=readFileSync(new URL('../../tests/fixtures/github/native-counterrelease-ab-attempt2-20261217.json',import.meta.url));
 assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),'ff6856a0380b88c8c6b463635fcb98958003281d');
 const observed=JSON.parse(bytes),r=observed.global,a=observed.attempt;
 assert.equal(r.id,50099464719);assert.equal(r.run_attempt,2);
 assert.equal(r.updated_at,'2026-12-17T16:59:57Z');
 assert.equal(a.updated_at,'2026-12-17T16:59:58Z');
 const scope={scope:{number:1231,headSha:'69dcc2b2ec50c12cf276ba9547ebf9f8afaafb88',baseSha:'8d6421155ac2abccd4d91b953c5f69eede736a46',branch:'chatgpt/v0.9.85.623-inventory-recovery'}};
 const time=Date.parse('2026-12-17T17:01:22Z');
 validateRecoveryABRunPR(r,scope,time);
 validateRecoveryABRunPR(a,scope,time,r);
 for(const [key,value]of [['run_attempt',3],['id',50099464720],['head_sha','a'.repeat(40)],['status','in_progress'],['conclusion','failure']]){
  const altered=structuredClone(a);altered[key]=value;
  assert.throws(()=>validateRecoveryABRunPR(altered,scope,time,r),/MID_RECOVERY_NATIVE_AB_ATTEMPT_DRIFT|MID_RECOVERY_NATIVE_AB_RUN_PR/);
 }
 assert.equal(JSON.stringify(JSON.parse(bytes)),JSON.stringify(observed));
});
