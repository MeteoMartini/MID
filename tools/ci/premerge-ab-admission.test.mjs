import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {collectPremergeABAdmission,runPremergeABAdmission,validateABRunPair} from './premerge-ab-admission.mjs';
import {admitAndReserveSourceMerge} from './mid-source-claim.mjs';
import {resolveABReleaseVersion,AB_TRIGGER_PATHS,inspectABTriggerFiles} from './protected-build-ab.mjs';
const sha=c=>c.repeat(40),own={id:1305110795,full_name:'MeteoMartini/MID'};
test('A/B release version comes from exact candidate package/target, not just self-consistent manifests',()=>{
 const pkg={version:'0.9.85.571'},target={fromVersion:'0.9.85.571',toVersion:'0.9.85.572',requireSourceOfTruth:true};
 assert.deepEqual(resolveABReleaseVersion(pkg,null),{version:'0.9.85.571',prepared:false});
 assert.deepEqual(resolveABReleaseVersion(pkg,target),{version:'0.9.85.572',prepared:true});
 for(const [p,t] of [[{version:['0.9.85.571']},null],[{},null],[{version:'bad'},null],[pkg,undefined],[pkg,{...target,fromVersion:['0.9.85.571']}],[pkg,{...target,toVersion:['0.9.85.572']}],[pkg,{...target,fromVersion:'0.9.85.570'}],[pkg,{...target,toVersion:'0.9.85.571'}],[pkg,{...target,requireSourceOfTruth:false}],[pkg,{...target,extra:true}]])assert.throws(()=>resolveABReleaseVersion(p,t));
});
function fixture(){
 const snapshot={schema:'mid.merge-outcome-snapshot.v1',scope:{schema:'mid.merge-outcome-scope.v1',number:42,headSha:sha('a'),baseSha:sha('b'),branch:'codex/v0.9.85.573-premerge',workflowSha:sha('b'),botLogin:'mid-bot[bot]',botRunId:123,botAttempt:1},syntheticSha:sha('c'),treeSha:sha('d'),stableSha:sha('b')};
 const pr={id:71,number:42,state:'open',merged:false,draft:false,head:{sha:sha('a'),ref:snapshot.scope.branch,repo:own},base:{sha:sha('b'),ref:'main',repo:own},merge_commit_sha:sha('c'),changed_files:1};
 const files=[{filename:'src/a.ts',status:'modified',sha:sha('e')}];
 const runs={total_count:1,workflow_runs:[{id:100,workflow_id:101,path:'.github/workflows/chatgpt-pr-gate.yml',head_sha:sha('a'),event:'pull_request',run_attempt:1,status:'completed',conclusion:'success'}]};
 const workflow={id:401926482,path:'.github/workflows/build-parity-qualification.yml',state:'active'};
 const data={'pulls/42':pr,'branches/main':{protected:true,commit:{sha:sha('b')}},'branches/mid-stable':{protected:true,commit:{sha:sha('b')}},['git/commits/'+sha('c')]:{sha:sha('c'),tree:{sha:sha('d')},parents:[{sha:sha('b')},{sha:sha('a')}]},'pulls/42/files?per_page=100&page=1':files,['actions/runs?head_sha='+sha('a')+'&per_page=100']:runs,'actions/workflows/build-parity-qualification.yml':workflow};
 const calls=[];
 const get=async p=>{calls.push(p);if(!(p in data))throw Error('UNEXPECTED_GET '+p);return structuredClone(data[p]);};
 return {snapshot,pr,files,runs,workflow,data,calls,get,root:process.cwd(),download:async()=>{throw Error('NO_DOWNLOAD_AUTHORIZED');},now:Date.parse('2026-12-05T14:00:00Z')};
}
test('non-trigger change requires two complete read-only native inventories and never grants authority',async()=>{
 const f=fixture(),r=await collectPremergeABAdmission(f);
 assert.equal(r.applicable,false);assert.equal(r.reuseAuthorized,false);assert.equal(r.releaseAuthorized,false);
 assert.deepEqual(r.observedRunIds,[100]);assert.equal(f.calls.length,14);
 assert.ok(f.calls.every(p=>!p.includes('/zip')));
});
test('pre-Ready observation is distinct from pre-merge admission',async()=>{
 const f=fixture();f.pr.draft=true;
 await assert.rejects(collectPremergeABAdmission(f),/PR_OR_REF/);
 const r=await collectPremergeABAdmission({...f,stage:'pre_ready'});assert.equal(r.stage,'pre_ready');
});
for(const [name,mutate] of [
 ['changed trigger',f=>f.files[0].filename='tools/ci/protected-build-ab.mjs'],
 ['renamed trigger',f=>Object.assign(f.files[0],{status:'renamed',previous_filename:'tools/ci/mid-source-claim.mjs'})],
 ['deleted trigger',f=>Object.assign(f.files[0],{status:'removed',filename:'.github/workflows/agent-source-release.yml'})],
 ['incomplete file page',f=>f.pr.changed_files=2],['too many files',f=>f.pr.changed_files=301],
 ['path traversal',f=>f.files[0].filename='../x'],['omitted rename source',f=>f.files[0].status='renamed'],
 ['wrong head',f=>f.pr.head.sha=sha('e')],['fork',f=>f.pr.head.repo={id:1,full_name:'other/MID'}],
 ['merged PR',f=>{f.pr.state='closed';f.pr.merged=true;}],['different synthetic',f=>f.pr.merge_commit_sha=sha('e')],
 ['unprotected Stable',f=>f.data['branches/mid-stable'].protected=false],
 ['parallel main advance',f=>f.data['branches/main'].commit.sha=sha('e')],
 ['Stable drift',f=>f.data['branches/mid-stable'].commit.sha=sha('e')],
 ['wrong ancestry',f=>f.data['git/commits/'+sha('c')].parents.reverse()],
 ['wrong synthetic tree',f=>f.data['git/commits/'+sha('c')].tree.sha=sha('e')],
 ['empty native inventory',f=>{f.runs.total_count=0;f.runs.workflow_runs=[];}],
 ['truncated native inventory',f=>f.runs.total_count++],['native list limit',f=>f.runs.total_count=100],
 ['duplicate native ID',f=>{f.runs.workflow_runs.push({...f.runs.workflow_runs[0]});f.runs.total_count++;}],
 ['foreign inventory head',f=>f.runs.workflow_runs[0].head_sha=sha('e')],
 ['workflow inactive',f=>f.workflow.state='disabled_manually'],['workflow ID substituted',f=>f.workflow.id=2],
 ['incomplete observed AB cannot be ignored on disjoint scope',f=>{f.runs.workflow_runs[0].path=f.workflow.path;f.runs.workflow_runs[0].workflow_id=f.workflow.id;}],
 ['malformed snapshot primitive',f=>f.snapshot.treeSha=[sha('d')]],['non-atomic main/Stable',f=>f.snapshot.stableSha=sha('e')]
])test('pre-merge denies '+name+' before artifact download or any claim',async()=>{
 const f=fixture();mutate(f);let downloads=0;
 await assert.rejects(collectPremergeABAdmission({...f,download:async()=>{downloads++;throw Error('download');}}));assert.equal(downloads,0);
});
for(const kind of ['files','native membership','PR identity','workflow state'])test('second observation blocks '+kind+' drift',async()=>{
 const f=fixture();let observations=0;
 const get=async p=>{
  if(p==='pulls/42'&&++observations===2){
   if(kind==='files')f.files[0].filename='tools/ci/protected-build-ab.mjs';
   if(kind==='native membership'){f.runs.workflow_runs.push({...f.runs.workflow_runs[0],id:101});f.runs.total_count++;}
   if(kind==='PR identity')f.pr.id++;
   if(kind==='workflow state')f.workflow.state='disabled_manually';
  }
  return f.get(p);
 };
 await assert.rejects(collectPremergeABAdmission({...f,get}),/FINAL_DRIFT|REQUIRED_RUN_MISSING/);
});
test('unrelated native completion is not an A/B or membership change',async()=>{
 const f=fixture();let n=0;f.runs.workflow_runs[0].status='in_progress';f.runs.workflow_runs[0].conclusion=null;
 const get=async p=>{if(p==='pulls/42'&&++n===2){f.runs.workflow_runs[0].status='completed';f.runs.workflow_runs[0].conclusion='success';}return f.get(p);};
 assert.equal((await collectPremergeABAdmission({...f,get})).applicable,false);
});
test('native adapter rejects untrusted host before invoking git or gh',async()=>{
 await assert.rejects(runPremergeABAdmission(fixture().snapshot,{}),/HOST/);
});
function observedAB(f){
 const r={id:102,run_number:1,run_attempt:1,workflow_id:f.workflow.id,path:f.workflow.path,event:'pull_request',status:'completed',conclusion:'success',head_sha:f.snapshot.scope.headSha,head_branch:f.snapshot.scope.branch,repository:own,head_repository:own,pull_requests:[{number:42,head:f.pr.head,base:f.pr.base}],created_at:'2026-12-05T13:00:00Z',run_started_at:'2026-12-05T13:01:00Z',updated_at:'2026-12-05T13:30:00Z'};
 f.runs.total_count++;f.runs.workflow_runs.push(r);return r;
}
function nativeAttemptFixture(attemptNumber=2){
 const f=fixture(),run=observedAB(f);
 Object.assign(run,{id:48998706908,run_attempt:attemptNumber,name:'Zwei unabhängige MID-Builds ohne Wiederverwendungsfreigabe vergleichen',created_at:'2026-12-12T16:37:48Z',run_started_at:'2026-12-12T17:01:21Z',updated_at:'2026-12-12T17:25:04Z'});
 const attempt=structuredClone(run);
 attempt.repository=structuredClone(own);attempt.head_repository=structuredClone(own);
 attempt.pull_requests[0].head.repo=structuredClone(own);attempt.pull_requests[0].base.repo=structuredClone(own);
 attempt.created_at=attemptNumber===2?'2026-12-12T17:01:22Z':run.created_at;
 return {...f,run,attempt,now:Date.parse('2026-12-12T17:26:00Z')};
}
test('native original attempt 2 record created one second after start remains globally bound',()=>{
 const f=nativeAttemptFixture();
 assert.doesNotThrow(()=>validateABRunPair(f.run,f.attempt,f.snapshot,f.now));
 assert.ok(Date.parse(f.attempt.created_at)>Date.parse(f.attempt.run_started_at));
});
test('attempt 1 retains the original strict global chronology',()=>{
 const f=nativeAttemptFixture(1);
 assert.doesNotThrow(()=>validateABRunPair(f.run,f.attempt,f.snapshot,f.now));
});
test('attempt creation bounds are inclusive without rewriting either native timestamp',()=>{
 const f=nativeAttemptFixture();
 for(const created of [f.run.created_at,f.run.updated_at]){
  f.attempt.created_at=created;
  assert.doesNotThrow(()=>validateABRunPair(f.run,f.attempt,f.snapshot,f.now));
  assert.equal(f.attempt.created_at,created);
 }
});
for(const updated of ['2026-12-12T17:25:03Z','2026-12-12T17:25:05Z','2026-12-12T17:25:04.000Z'])test('independent canonical attempt update metadata remains bound: '+updated,()=>{
 const f=nativeAttemptFixture(),before=JSON.stringify(f.run);f.attempt.updated_at=updated;
 assert.doesNotThrow(()=>validateABRunPair(f.run,f.attempt,f.snapshot,f.now));
 assert.equal(f.attempt.updated_at,updated);assert.equal(JSON.stringify(f.run),before);
});
test('attempt creation at global completion remains admitted with its own later update',()=>{
 const f=nativeAttemptFixture();f.attempt.created_at=f.run.updated_at;f.attempt.updated_at='2026-12-12T17:25:06Z';
 const before=JSON.stringify(f);assert.doesNotThrow(()=>validateABRunPair(f.run,f.attempt,f.snapshot,f.now));
 assert.equal(JSON.stringify(f),before);
});
test('original 49154806573 attempt-1 bookkeeping difference does not invent a second execution',async()=>{
 const observed=JSON.parse(await readFile(new URL('./fixtures/ab-attempt-time-49154806573.json',import.meta.url),'utf8'));
 assert.equal(observed.run.id,49154806573);assert.equal(observed.attempt.run_attempt,1);
 assert.notEqual(observed.run.updated_at,observed.attempt.updated_at);
 const before=JSON.stringify(observed);assert.doesNotThrow(()=>validateABRunPair(observed.run,observed.attempt,observed.snapshot,Date.parse(observed.observedAt)));
 assert.equal(JSON.stringify(observed),before);assert.equal(observed.releaseAuthorized,false);
 const path='tools/ci/fixtures/ab-attempt-time-49154806573.json';assert.ok(AB_TRIGGER_PATHS.includes(path));
 for(const status of ['added','modified','removed'])assert.deepEqual(inspectABTriggerFiles([{filename:path,status}],1),[path]);
 for(const workflow of ['.github/workflows/build-parity-qualification.yml','ci/github/workflows/build-parity-qualification.yml'])assert.ok((await readFile(new URL('../../'+workflow,import.meta.url),'utf8')).includes('      - '+path+'\n'));

});
test('pair chronology requires a trustworthy finite integer observation time',()=>{
 const f=nativeAttemptFixture();
 for(const now of [undefined,NaN,Infinity,0,-1,'2026-12-12T17:26:00Z',f.now+0.5])
  assert.throws(()=>validateABRunPair(f.run,f.attempt,f.snapshot,now),/MID_PREMERGE_AB_INPUT/);
});
for(const [name,mutate] of [
 ['global creation after start',f=>f.run.created_at='2026-12-12T17:01:22Z'],
 ['global start after completion',f=>f.run.run_started_at='2026-12-12T17:25:05Z'],
 ['global completion in future',f=>f.run.updated_at='2026-12-12T17:26:01Z'],
 ['attempt creation before global creation',f=>f.attempt.created_at='2026-12-12T16:37:47Z'],
 ['attempt creation after completion',f=>f.attempt.created_at='2026-12-12T17:25:05Z'],
 ['attempt creation after global completion with later own update',f=>{f.attempt.created_at='2026-12-12T17:25:05Z';f.attempt.updated_at='2026-12-12T17:25:06Z';}],
 ['attempt start differs',f=>f.attempt.run_started_at='2026-12-12T17:01:20Z'],
 ['attempt completed before its start',f=>f.attempt.updated_at='2026-12-12T17:01:20Z'],
 ['attempt completion in future',f=>f.attempt.updated_at='2026-12-12T17:26:01Z'],
 ['equivalent start representation differs',f=>f.attempt.run_started_at='2026-12-12T17:01:21.000Z'],
 ['noncanonical attempt completion',f=>f.attempt.updated_at='2026-12-12 17:25:04Z'],
 ['noncanonical global creation',f=>f.run.created_at='2026-12-12 16:37:48Z'],
 ['noncanonical attempt creation',f=>f.attempt.created_at='2026-12-12 17:01:22Z'],
 ['missing global start',f=>delete f.run.run_started_at],
 ['missing attempt completion',f=>delete f.attempt.updated_at],
 ['missing attempt creation',f=>delete f.attempt.created_at]
])test('native chronology rejects '+name,()=>{
 const f=nativeAttemptFixture();mutate(f);
 assert.throws(()=>validateABRunPair(f.run,f.attempt,f.snapshot,f.now),/MID_PREMERGE_AB_RUN_TIME/);
});
for(const [name,mutate] of [
 ['run ID',r=>r.id++],['run number',r=>r.run_number++],['attempt',r=>r.run_attempt++],
 ['workflow ID',r=>r.workflow_id++],['workflow path',r=>r.path='.github/workflows/other.yml'],
 ['workflow name',r=>r.name+=' changed'],['event',r=>r.event='workflow_dispatch'],
 ['status',r=>r.status='in_progress'],['conclusion',r=>r.conclusion='failure'],
 ['head',r=>r.head_sha=sha('e')],['branch',r=>r.head_branch+='-other'],
 ['repository ID',r=>r.repository.id++],['repository name',r=>r.repository.full_name='other/MID'],
 ['head repository ID',r=>r.head_repository.id++],['head repository name',r=>r.head_repository.full_name='other/MID'],
 ['PR number',r=>r.pull_requests[0].number++],['PR head',r=>r.pull_requests[0].head.sha=sha('e')],
 ['PR branch',r=>r.pull_requests[0].head.ref+='-other'],['PR head repository',r=>r.pull_requests[0].head.repo.id++],
 ['PR base',r=>r.pull_requests[0].base.sha=sha('e')],['PR base branch',r=>r.pull_requests[0].base.ref='other'],
 ['PR base repository',r=>r.pull_requests[0].base.repo.id++]
])test('native attempt cannot substitute '+name,()=>{
 const f=nativeAttemptFixture();mutate(f.attempt);
 assert.throws(()=>validateABRunPair(f.run,f.attempt,f.snapshot,f.now));
});
for(const validAttempt of [true,false])test('actual collector '+(validAttempt?'passes native one-second chronology to unchanged 25-job gate':'rejects unbound native time before the 25-job gate'),async()=>{
 const f=nativeAttemptFixture();
 f.attempt.updated_at='2026-12-12T17:25:05Z';
 if(!validAttempt)f.attempt.run_started_at='2026-12-12T17:01:20Z';
 Object.assign(f.data,{['actions/runs/'+f.run.id]:f.run,['actions/runs/'+f.run.id+'/attempts/2']:f.attempt,
  ['actions/runs/'+f.run.id+'/attempts/2/jobs?per_page=100']:{total_count:0,jobs:[]},
  ['actions/runs/'+f.run.id+'/artifacts?per_page=100']:{total_count:0,artifacts:[]}});
 let downloads=0;
 await assert.rejects(collectPremergeABAdmission({...f,download:async()=>{downloads++;throw Error('NO_ARCHIVE_AUTHORITY');}}),validAttempt?/MID_PROTECTED_AB_JOB_INVENTORY/:/MID_PREMERGE_AB_RUN_TIME/);
 assert.equal(downloads,0);
});
for(const [name,mutate] of [
 ['future completion',r=>r.updated_at='2026-12-05T14:01:00Z'],['started before creation',r=>r.run_started_at='2026-12-05T12:59:00Z'],
 ['noncanonical time',r=>r.created_at='2026-12-05 13:00:00Z'],['missing completion',r=>delete r.updated_at],
 ['wrong PR head',r=>r.pull_requests[0].head.sha=sha('e')],['wrong PR base',r=>r.pull_requests[0].base.sha=sha('e')],
 ['foreign PR',r=>r.pull_requests[0].number=99],['empty historical association',r=>r.pull_requests=[]],
 ['multiple PRs',r=>r.pull_requests.push({...r.pull_requests[0]})],['fork repository',r=>r.head_repository={id:1,full_name:'other/MID'}],
 ['failed run',r=>r.conclusion='failure'],['still running',r=>{r.status='in_progress';r.conclusion=null;}],
 ['wrong workflow',r=>r.workflow_id=1],['wrong event',r=>r.event='workflow_dispatch']
])test('observed A/B rejects '+name+' before any archive read',async()=>{
 const f=fixture(),r=observedAB(f);mutate(r);
 await assert.rejects(collectPremergeABAdmission(f));
 assert.equal(f.calls.some(p=>/artifacts\//.test(p)),false);
});
test('the native pre-merge adapter has only the fixed GET transport',async()=>{
 const adapter=await readFile(new URL('./premerge-ab-admission.mjs',import.meta.url),'utf8');
 assert.ok(adapter.includes("['api','-X','GET','repos/'+REPO+'/'+p]"));
 assert.doesNotMatch(adapter,/['"](?:POST|PUT|PATCH|DELETE)['"]|acquireAtomicClaim|createRef|rerunWorkflow/);
});
function reservationFixture(){
 const current=fixture().snapshot,calls=[],admission={schema:'mid.premerge-ab-admission.v1',releaseAuthorized:false,reuseAuthorized:false},claim={acquired:true,ref:'refs/tags/synthetic-test'};
 return {current,calls,admission,claim,admit:async s=>{assert.deepEqual(s,current);calls.push('admit');return admission;},prepare:async()=>{calls.push('fence');return structuredClone(current);},reserve:async()=>{calls.push('reserve');return claim;}};
}
test('actual Source reservation orchestration admits, fences, reserves once and fences again',async()=>{
 const f=reservationFixture();assert.deepEqual(await admitAndReserveSourceMerge(f),{claim:f.claim,admission:f.admission});assert.deepEqual(f.calls,['admit','fence','reserve','fence']);
});
for(const reason of ['MID_PROTECTED_AB_LATEST_RUN_NOT_SUCCESS','MID_PROTECTED_AB_ARCHIVE_DIGEST','MID_PROTECTED_AB_INCOMPLETE_OR_FAILED_TESTS','MID_PREMERGE_AB_FINAL_DRIFT'])test('actual Source claim remains unconsumed on '+reason,async()=>{
 const f=reservationFixture();f.admit=async()=>{f.calls.push('admit');throw Error(reason);};
 await assert.rejects(admitAndReserveSourceMerge(f),e=>e.message===reason);assert.deepEqual(f.calls,['admit']);
});
test('ref drift during full A/B inspection stops before reservation',async()=>{
 const f=reservationFixture();f.prepare=async()=>{f.calls.push('fence');return {...f.current,stableSha:sha('e')};};
 await assert.rejects(admitAndReserveSourceMerge(f),/MID_CLAIM_ADMISSION_REF_DRIFT/);assert.deepEqual(f.calls,['admit','fence']);
});
for(const failure of ['conflict','unknown transport'])test('Source reservation '+failure+' never retries or proceeds',async()=>{
 const f=reservationFixture();f.reserve=async()=>{f.calls.push('reserve');if(failure==='conflict')return {acquired:false,reason:'CONFLICT'};throw Error('OUTCOME_UNKNOWN');};
 await assert.rejects(admitAndReserveSourceMerge(f));assert.deepEqual(f.calls,['admit','fence','reserve']);
});
test('post-reservation ref drift halts without a second reservation or merge authority',async()=>{
 const f=reservationFixture();let n=0;f.prepare=async()=>{f.calls.push('fence');return ++n===1?structuredClone(f.current):{...f.current,treeSha:sha('e')};};
 await assert.rejects(admitAndReserveSourceMerge(f),/MID_CLAIM_FINAL_REF_DRIFT/);assert.deepEqual(f.calls,['admit','fence','reserve','fence']);
});

test('native recovery cannot be requested without fresh original incident evidence',async()=>{let writes=0;await assert.rejects(collectPremergeABAdmission({snapshot:null,nativeRecovery:true,get:async()=>{writes++;throw Error('missing original');},download:async()=>{throw Error('no download');}}));assert.equal(writes,0);});

// Fixed stage vocabulary only, including errors whose raw text must never be logged.
test('Source diagnostics preserve ordering and emit no untrusted error contents',async()=>{
 const f=reservationFixture(),stages=[];const trace=x=>stages.push(x);
 await admitAndReserveSourceMerge({...f,trace});
 assert.deepEqual(stages,['AB_ADMISSION_START','AB_ADMISSION_PASS','PRECLAIM_FENCE_START','PRECLAIM_FENCE_PASS','CLAIM_RESERVATION_START','CLAIM_RESERVATION_PASS','POSTCLAIM_FENCE_START','POSTCLAIM_FENCE_PASS']);
 for(const [key,expected] of [['admit',['AB_ADMISSION_START']],['prepare',['AB_ADMISSION_START','AB_ADMISSION_PASS','PRECLAIM_FENCE_START']],['reserve',['AB_ADMISSION_START','AB_ADMISSION_PASS','PRECLAIM_FENCE_START','PRECLAIM_FENCE_PASS','CLAIM_RESERVATION_START']]]){
  const g=reservationFixture(),err=Error('raw response with arbitrary private stderr');stages.length=0;g[key]=async()=>{throw err;};
  await assert.rejects(admitAndReserveSourceMerge({...g,trace}),e=>e===err);assert.deepEqual(stages,expected);
 }
});
test('A/B diagnostics distinguish initial and final inventory without altering read-only evidence',async()=>{
 const f=fixture(),stages=[],trace=x=>stages.push(x);
 const r=await collectPremergeABAdmission({...f,trace});assert.equal(r.applicable,false);assert.equal(r.releaseAuthorized,false);assert.equal(f.calls.length,14);
 assert.deepEqual(stages,['AB_INITIAL_INVENTORY_START','AB_INITIAL_INVENTORY_PASS','AB_FINAL_INVENTORY_START','AB_FINAL_INVENTORY_PASS']);
 const g=fixture();g.pr.head.sha=sha('e');stages.length=0;await assert.rejects(collectPremergeABAdmission({...g,trace}),/PR_OR_REF/);assert.deepEqual(stages,['AB_INITIAL_INVENTORY_START']);
});
