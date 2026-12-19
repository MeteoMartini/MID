import {mkdtemp,mkdir,readFile,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {regressionExecutionPlan,classifyRegression,proveFixtureOnlyEscape} from '../../scripts/regression-execution.mjs';
import {regressionShard} from '../../scripts/regression-shards.mjs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import {observeRegressionGate,compareGateParity,observeExecutionReport,observeExecutionArchive,inspectExecutionSnapshot,collectNativeExecutionEvidence,collectNativePinnedExecutionEvidence,collectExecutionEvidence,deriveExecutionExpectations,collectPinnedExecutionEvidence,parseGitBlobBatch,deriveMergePackageTreeLineage,collectPackagedSourceExecutionEvidence,collectNativePackagedSourceExecutionEvidence} from './gate-parity-observation.mjs';
const repo={id:1305110795,full_name:'MeteoMartini/MID'},sha=c=>c.repeat(40),hash=c=>c.repeat(64);
test('already-serial fixture text never causes external reads or parallel admission',async()=>{
 const root='/mid-plan-test',seen=[];
 const r=await classifyRegression(root,'test-fixture.mjs',{readModule:async file=>{seen.push(file);if(file!==root+'/scripts/test-fixture.mjs')throw Error('external read');return `import {writeFile} from 'node:fs/promises'; const fixture="import Panel from '../../outside'";`;}});
 assert.equal(r.parallelSafe,false);assert.ok(r.reasons.includes('filesystem-write'));assert.deepEqual(seen,[root+'/scripts/test-fixture.mjs']);
 const checked=[];
 const dependent=await classifyRegression(root,'test-safe.mjs',{readModule:async file=>{checked.push(file);return file.endsWith('test-safe.mjs')?`import './helper.mjs';`:`process.env.FOO='changed';`;}});
 assert.equal(dependent.parallelSafe,false);assert.ok(dependent.reasons.includes('process-global-mutation'));assert.ok(checked.includes(root+'/scripts/helper.mjs'));
});
const groups=[...Array.from({length:4},(_,i)=>[`core-${i+1}/4`,'',`core-shard-${i}`]),...['heavy-browser-state','heavy-native-map','heavy-mountain-visual',...Array(3).fill('heavy-unified-map')].map((s,i)=>[s,i<3?'':`${i-2}/3`,String(i)])];
const fields=['sourceInputsSha256','buildPayloadSha256','dependencySha256','environmentSha256','runtimeSha256','testConfigSha256'];
function phase(source){
 const run={id:source?11:22,run_attempt:source?1:2,head_sha:sha(source?'a':'b'),name:source?'MID-Agent-Quellstand prüfen':'MID-Release aus ZIP installieren und veröffentlichen',path:source?'.github/workflows/chatgpt-pr-gate.yml':'.github/workflows/install-mid.yml',event:source?'pull_request':'workflow_dispatch',status:'completed',conclusion:'success',repository:repo,head_repository:repo};
 const jobs=groups.map(([s,g],i)=>{const core=s.startsWith('core-');return {id:(source?100:200)+i,name:core?`${source?'Core-Regression':'Release-Core-Regression'} · ${s}`:`${source?'Heavy-Regression':'Release-Heavy'} · ${s} ·${g?' '+g:''}`,run_id:run.id,run_attempt:run.run_attempt,head_sha:run.head_sha,workflow_name:run.name,status:'completed',conclusion:'success',steps:[{name:core?(source?'Disjunkten Core-Regressionsteil vollständig ausführen':'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen'):(source?'Isolierten Heavy-Regression-Shard vollständig ausführen':'Vollständigen Heavy-Anteil des gleichen Releases prüfen'),status:'completed',conclusion:'success'}]}});
 const artifacts=source?[]:groups.map(([, ,name],i)=>({id:300+i,name:`mid-timings-${name}-${run.id}-${run.run_attempt}`,expired:false,size_in_bytes:100,digest:'sha256:'+hash('a'),workflow_run:{id:run.id,repository_id:repo.id,head_repository_id:repo.id,head_sha:run.head_sha}}));
 return {run,jobs:{total_count:jobs.length,jobs},artifacts:{total_count:artifacts.length,artifacts}};
}
function fixture(){
 const source=phase(true),installer=phase(false),contexts={source:{checkoutSha:sha('c'),workflowSha:sha('d')},installer:{checkoutSha:sha('b'),workflowSha:sha('e')}};
 const plan=groups.map(([shard,mapGroup],i)=>({shard,mapGroup,casePlanSha256:hash(String(i)),tests:[{name:shard==='heavy-unified-map'?'test-map.mjs':`test-${i}.mjs`,sha256:hash('f')}]}));
 const make=(phase,gate)=>plan.map((p,i)=>({schema:'mid.regression-execution-receipt.v1',phase,shard:p.shard,mapGroup:p.mapGroup,runId:gate.run.id,attempt:gate.run.run_attempt,jobId:gate.jobs.jobs[i].id,runHeadSha:gate.run.head_sha,...contexts[phase],casePlanSha256:p.casePlanSha256,results:p.tests.map(t=>({...t,exitCode:0})),...Object.fromEntries(fields.map(f=>[f,hash('a')]))}));
 const suite=[...new Map(plan.flatMap(p=>p.tests).map(t=>[t.name,t])).values()];
 return {source,installer,contexts,suite,plan,receipts:{source:make('source',source),installer:make('installer',installer)}};
}
const check=f=>compareGateParity(f);
const reject=(label,mutate)=>test(label,()=>{const f=fixture();mutate(f);assert.throws(()=>check(f),/Gate parity observation rejected/)});
test('historical success and timing metadata do not authorize reuse',()=>{const {source,installer}=fixture(),r=check({source,installer});assert.equal(r.source.slots.length,10);assert.equal(r.source.timingArtifacts,0);assert.equal(r.installer.timingArtifacts,10);assert.equal(r.status,'HOLD_MISSING_EXECUTION_EVIDENCE');assert.equal(r.reportedParity,false);assert.equal(r.reuseAuthorized,false)});
test('matching complete synthetic receipt claims remain diagnostic only',()=>{const r=check(fixture());assert.equal(r.status,'MATCHED_REPORTED_EVIDENCE_ONLY');assert.equal(r.reportedParity,true);for(const k of ['reuseAuthorized','releaseAuthorized','signatureVerified'])assert.equal(r[k],false)});
test('missing or expired timing data is not reported as zero duration or a verified execution',()=>{const f=fixture();f.installer.artifacts.artifacts[0].expired=true;f.installer.artifacts.artifacts[1].digest=null;const r=observeRegressionGate('installer',f.installer);assert.equal(r.timingArtifacts,8);assert.equal(r.slots[0].timingArtifactId,null);assert.equal(r.slots[1].timingArtifactId,null)});
for(const [label,mutate] of [
 ['foreign run',f=>f.source.run.head_repository={id:7,full_name:'other/repo'}],['wrong run path',f=>f.installer.run.path='other'],['nonterminal run',f=>f.source.run.status='in_progress'],['partial job page',f=>f.source.jobs.total_count++],['duplicate job id',f=>f.source.jobs.jobs[1].id=f.source.jobs.jobs[0].id],['wrong attempt job',f=>f.source.jobs.jobs[0].run_attempt++],['foreign head job',f=>f.installer.jobs.jobs[0].head_sha=sha('c')],['missing group job',f=>{f.source.jobs.jobs.pop();f.source.jobs.total_count--}],['unknown group job',f=>f.source.jobs.jobs.at(-1).name+='x'],['skipped regression step',f=>f.source.jobs.jobs[0].steps[0].conclusion='skipped'],['failed job',f=>f.installer.jobs.jobs[0].conclusion='failure'],['duplicate step',f=>f.source.jobs.jobs[0].steps.push({...f.source.jobs.jobs[0].steps[0]})],['partial artifact page',f=>f.installer.artifacts.total_count++],['foreign artifact',f=>f.installer.artifacts.artifacts[0].workflow_run.id=11],['duplicate artifact name',f=>f.installer.artifacts.artifacts[1].name=f.installer.artifacts.artifacts[0].name],['missing independent plan slot',f=>f.plan.pop()],['duplicate plan slot',f=>f.plan[9]=f.plan[8]],['missing checkout identity',f=>delete f.contexts.source.checkoutSha],['wrong checkout',f=>f.receipts.source[0].checkoutSha=sha('f')],['wrong workflow',f=>f.receipts.source[0].workflowSha=sha('f')],['wrong receipt attempt',f=>f.receipts.installer[0].attempt--],['wrong receipt job',f=>f.receipts.source[0].jobId++],['wrong run HEAD SHA',f=>f.receipts.source[0].runHeadSha=sha('b')],['wrong phase',f=>f.receipts.source[0].phase='installer'],['missing receipt group',f=>f.receipts.source.pop()],['duplicate receipt group',f=>f.receipts.source[9]=f.receipts.source[8]],['swapped map case plan',f=>f.receipts.source[8].casePlanSha256=f.receipts.source[9].casePlanSha256],['unknown receipt field',f=>f.receipts.source[0].reuseAuthorized=true],['missing result',f=>f.receipts.source[0].results=[]],['duplicate result',f=>f.receipts.source[0].results.push({...f.receipts.source[0].results[0]})],['wrong test name',f=>f.receipts.installer[0].results[0].name='test-other.mjs'],['wrong test bytes',f=>f.receipts.source[0].results[0].sha256=hash('b')],['failed test',f=>f.receipts.source[0].results[0].exitCode=1],['unknown input digest',f=>f.receipts.source[0].runtimeSha256='unknown']
])reject(label,mutate);
for(const field of fields)test('different '+field+' is held',()=>{const f=fixture();f.receipts.installer[9][field]=hash('b');const r=check(f);assert.equal(r.status,'HOLD_EXECUTION_INPUT_DRIFT');assert.equal(r.reportedParity,false);assert.deepEqual(r.differences,[{shard:'heavy-unified-map',mapGroup:'3/3',field}]);assert.equal(r.reuseAuthorized,false)});

reject('identical incomplete plans and receipts cannot cover canonical suite',f=>{f.suite.push({name:'test-missing.mjs',sha256:hash('c')})});
reject('different shards cannot claim the same canonical script',f=>{f.plan[1].tests=[...f.plan[0].tests]});
reject('map groups must describe distinct independently derived case plans',f=>{f.plan[8].casePlanSha256=f.plan[9].casePlanSha256});
reject('map groups must preserve the same scripts',f=>{f.plan[8].tests=[{name:'test-other.mjs',sha256:hash('f')}];f.suite.push(...f.plan[8].tests)});
test('unknown phase not accepted',()=>assert.throws(()=>observeRegressionGate('__proto__',phase(true)),/Gate parity observation rejected/));

function executionFixture(source=false,index=0){
 const gate=phase(source),run=gate.run,[shard,mapGroup,timing]=groups[index],core=shard.startsWith('core-');
 if(source){gate.artifacts.artifacts=[{id:400,name:`mid-timings-${timing}-${run.id}-${run.run_attempt}`,expired:false,size_in_bytes:100,digest:'sha256:'+hash('a'),workflow_run:{id:run.id,repository_id:repo.id,head_repository_id:repo.id,head_sha:run.head_sha}}];gate.artifacts.total_count=1;}
 const artifactId=source?400:300+index;
 const expected={shard,mapGroup,eventSha:source?sha('c'):run.head_sha,checkoutSha:sha('d'),workflowSha:sha('e'),executionPlanSha256:hash('b'),tests:[{name:'test-a.mjs',sha256:hash('a')},{name:'test-b.mjs',sha256:hash('b')}]};
 const {tests, ...ctx}=expected;
 const report={schema:1,eventSha:expected.eventSha,shard,mapGroup,tests:2,failures:0,elapsedMs:10,timings:[{name:'test-b.mjs',ms:6},{name:'test-a.mjs',ms:5}],executionObservation:{schema:'mid.regression-execution-observation.v1',state:'EXECUTION_OBSERVED',signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false,phase:source?'source':'installer',runId:run.id,attempt:run.run_attempt,jobKey:source?(core?'core_regressions':'heavy_regressions'):(core?'verify_core_shards':'verify_heavy'),...ctx,results:tests.map(t=>({...t,exitCode:0}))}};
 return {phase:source?'source':'installer',gate,evidence:{artifactId,expected,report}};
}
const inspectActual=x=>observeExecutionReport(x.phase,x.gate,x.evidence);
test('actual timings format can be matched without converting it into a receipt or authorizing reuse',()=>{
 for(const source of [true,false])for(let i=0;i<groups.length;i++){
  const x=executionFixture(source,i),r=inspectActual(x);assert.equal(r.status,'MATCHED_REPORTED_EXECUTION_ONLY');assert.equal(r.testCount,2);assert.equal(r.jobId,(source?100:200)+i);
  for(const k of ['archiveDigestVerified','casePlanVerified','inputParityVerified','reportedParity','signatureVerified','reuseAuthorized','releaseAuthorized'])assert.equal(r[k],false);
 }
});
for(const [label,mutate] of [
 ['artifact ID',x=>x.evidence.artifactId++],['missing artifact',x=>{x.gate.artifacts.artifacts=[];x.gate.artifacts.total_count=0}],['expired artifact',x=>x.gate.artifacts.artifacts[0].expired=true],
 ['wrong event',x=>x.evidence.report.eventSha=sha('f')],['wrong shard',x=>x.evidence.report.shard='core-2/4'],['wrong group',x=>x.evidence.report.mapGroup='1/3'],['wrong test count',x=>x.evidence.report.tests=1],['failed report',x=>x.evidence.report.failures=1],['negative elapsed',x=>x.evidence.report.elapsedMs=-1],
 ['duplicate timing',x=>x.evidence.report.timings[1]=x.evidence.report.timings[0]],['missing timing',x=>x.evidence.report.timings.pop()],['invalid timing',x=>x.evidence.report.timings[0].ms=Infinity],['timing outside elapsed',x=>x.evidence.report.timings[0].ms=11],
 ['missing observation',x=>delete x.evidence.report.executionObservation],['hold observation',x=>x.evidence.report.executionObservation.state='HOLD_INCOMPLETE_OR_CHANGED_EXECUTION'],['wrong phase',x=>x.evidence.report.executionObservation.phase='source'],['wrong run',x=>x.evidence.report.executionObservation.runId++],['wrong attempt',x=>x.evidence.report.executionObservation.attempt++],['wrong job',x=>x.evidence.report.executionObservation.jobKey='verify_heavy'],
 ['wrong event SHA',x=>x.evidence.report.executionObservation.eventSha=sha('f')],['wrong workflow SHA',x=>x.evidence.report.executionObservation.workflowSha=sha('f')],['wrong checkout SHA',x=>x.evidence.report.executionObservation.checkoutSha=sha('f')],['wrong plan digest',x=>x.evidence.report.executionObservation.executionPlanSha256=hash('f')],
 ['wrong file bytes',x=>x.evidence.report.executionObservation.results[0].sha256=hash('f')],['failed child',x=>x.evidence.report.executionObservation.results[0].exitCode=1],['missing child',x=>x.evidence.report.executionObservation.results.pop()],['fabricated job id',x=>x.evidence.report.executionObservation.jobId=200],['fabricated signature',x=>x.evidence.report.executionObservation.signatureVerified=true],['fabricated input digest',x=>x.evidence.report.executionObservation.sourceInputsSha256=hash('a')],
 ['mismatched Installer event and Run HEAD',x=>{x.evidence.expected.eventSha=x.evidence.report.eventSha=x.evidence.report.executionObservation.eventSha=sha('f')}],['coerced shard',x=>x.evidence.expected.shard=[x.evidence.expected.shard]]
])test('actual execution rejects '+label,()=>{const x=executionFixture();mutate(x);assert.throws(()=>inspectActual(x),/Gate parity observation rejected/)});

const zipTimingScript=[
 'import io,json,sys,zipfile,base64',
 'p=json.load(sys.stdin)',
 'out=io.BytesIO()',
 'with zipfile.ZipFile(out,"w",compression=zipfile.ZIP_DEFLATED) as z:',
 ' for item in p:',
 '  i=zipfile.ZipInfo(item["name"]); i.compress_type=zipfile.ZIP_DEFLATED; i.create_system=3; i.external_attr=item["mode"]<<16',
 '  z.writestr(i,base64.b64decode(item["data"]))',
 'sys.stdout.buffer.write(out.getvalue())'
].join('\n');
const zipTiming=entries=>execFileSync('python3',['-I','-S','-c',zipTimingScript],{input:JSON.stringify(entries),timeout:3000,maxBuffer:3*1024*1024,stdio:['pipe','pipe','pipe']});
const timingPath='mid-regression-aB12Cd/timings.json';
const timingEntry=(name,data,mode=0o100600)=>({name,data:Buffer.from(data).toString('base64'),mode});
const timingBytes=x=>JSON.stringify(x.evidence.report,null,2)+'\n';
function bindArchive(x,archive){
 const m=x.gate.artifacts.artifacts.find(a=>a.id===x.evidence.artifactId);
 m.size_in_bytes=archive.length;m.digest='sha256:'+createHash('sha256').update(archive).digest('hex');
 return archive;
}
function inspectZip(x,archive){return observeExecutionArchive(x.phase,x.gate,{artifactId:x.evidence.artifactId,expected:x.evidence.expected,archive});}
test('real compressed timing ZIP binds exact bytes but not signatures, input parity or reuse',()=>{
 for(const source of [true,false]){
  const x=executionFixture(source,9),a=bindArchive(x,zipTiming([timingEntry(timingPath,timingBytes(x))])),r=inspectZip(x,a);
  assert.equal(r.status,'MATCHED_DIGEST_BOUND_EXECUTION_ONLY');assert.equal(r.archiveDigestVerified,true);
  assert.equal(r.artifactBytes,a.length);assert.equal(r.artifactDigest,'sha256:'+createHash('sha256').update(a).digest('hex'));
  for(const k of ['casePlanVerified','inputParityVerified','reportedParity','signatureVerified','reuseAuthorized','releaseAuthorized'])assert.equal(r[k],false);
 }
});
for(const [label,entries] of [
 ['foreign path',raw=>[timingEntry('timings.json',raw)]],['traversal',raw=>[timingEntry('../'+timingPath,raw)]],['foreign directory',raw=>[timingEntry('other/timings.json',raw)]],
 ['extra member',raw=>[timingEntry(timingPath,raw),timingEntry('other.json',raw)]],['duplicate member',raw=>[timingEntry(timingPath,raw),timingEntry(timingPath,raw)]],
 ['symlink',raw=>[timingEntry(timingPath,raw,0o120777)]],['oversized JSON',()=>[timingEntry(timingPath,' '.repeat(4194305))]],['invalid UTF8',()=>[timingEntry(timingPath,Buffer.from([255]))]],
 ['duplicate JSON key',()=>[timingEntry(timingPath,'{"schema":1,"schema":1}\n')]],['noncanonical JSON',raw=>[timingEntry(timingPath,raw.trim())]],['invalid JSON',()=>[timingEntry(timingPath,'{')]]
])test('timing ZIP rejects '+label,()=>{const x=executionFixture(),a=bindArchive(x,zipTiming(entries(timingBytes(x))));assert.throws(()=>inspectZip(x,a),/Gate parity observation rejected/)});
test('timing ZIP rejects digest, size, expiry, corrupt archive, invalid buffer and oversized ZIP',()=>{
 const x=executionFixture(),a=bindArchive(x,zipTiming([timingEntry(timingPath,timingBytes(x))])),m=x.gate.artifacts.artifacts[0],digest=m.digest;
 m.digest='sha256:'+hash('f');assert.throws(()=>inspectZip(x,a),/Gate parity observation rejected/);m.digest=digest;
 m.size_in_bytes++;assert.throws(()=>inspectZip(x,a),/Gate parity observation rejected/);m.size_in_bytes--;
 m.expired=true;assert.throws(()=>inspectZip(x,a),/Gate parity observation rejected/);m.expired=false;
 assert.throws(()=>inspectZip(x,new Uint8Array(a)),/Gate parity observation rejected/);
 assert.throws(()=>inspectZip(x,bindArchive(x,Buffer.from('bad ZIP'))),/Gate parity observation rejected/);
 assert.throws(()=>inspectZip(x,bindArchive(x,Buffer.alloc(2097153))),/Gate parity observation rejected/);
});
test('digest-bound ZIP cannot replace independently expected execution identity',()=>{
 const x=executionFixture();x.evidence.report.executionObservation.runId++;
 const a=bindArchive(x,zipTiming([timingEntry(timingPath,timingBytes(x))]));
 assert.throws(()=>inspectZip(x,a),/execution observation context mismatch/);
});

const T0='2026-11-30T18:00:00Z',T1='2026-11-30T18:00:01Z',T2='2026-11-30T18:00:02Z',T3='2026-11-30T18:00:03Z',T4='2026-11-30T18:00:04Z',T5='2026-11-30T18:00:05Z',T6='2026-11-30T18:00:06Z',T7='2026-11-30T18:00:07Z',EXP='2026-12-07T18:00:05Z';
const copy=x=>JSON.parse(JSON.stringify(x));
function snapshotFixture(source=false,withBytes=true){
 const gate=phase(source),run=gate.run,branch=source?'chatgpt/v0.9.85.540-qa':'main';
 Object.assign(run,{workflow_id:source?358449552:315863138,head_branch:branch,actor:{id:123},triggering_actor:{id:123},check_suite_id:456,created_at:T0,run_started_at:T1,updated_at:T7});
 const bytes=new Map(),expected=[];
 gate.artifacts={total_count:groups.length,artifacts:[]};
 for(let i=0;i<groups.length;i++){
  const x=executionFixture(source,i),j=gate.jobs.jobs[i],a=copy(x.gate.artifacts.artifacts.find(v=>v.id===x.evidence.artifactId));
  a.id=300+i;Object.assign(a,{created_at:T5,updated_at:T5,expires_at:EXP});a.workflow_run.head_branch=branch;
  j.started_at=T2;j.completed_at=T7;Object.assign(j.steps[0],{number:8,started_at:T2,completed_at:T3});j.steps.push({name:'Laufzeitbericht ohne Freigabewirkung speichern',status:'completed',conclusion:'success',number:9,started_at:T4,completed_at:T6});
  if(withBytes){const raw=zipTiming([timingEntry(timingPath,timingBytes(x))]);a.digest='sha256:'+createHash('sha256').update(raw).digest('hex');a.size_in_bytes=raw.length;bytes.set(a.id,raw);}
  gate.artifacts.artifacts.push(a);expected.push(x.evidence.expected);
 }
 return {gate,attemptRun:copy(run),pinned:{runId:run.id,attempt:run.run_attempt,headSha:run.head_sha},phase:source?'source':'installer',expected,bytes};
}
const snap=f=>inspectExecutionSnapshot(f.phase,{...f.gate,attempt:f.attemptRun},f.pinned);
test('complete run/attempt and upload chronology match all ten exact slots',()=>{
 for(const source of [true,false]){
  const f=snapshotFixture(source,false),r=snap(f);assert.equal(r.slots.length,10);assert.equal(r.reuseAuthorized,false);
  f.gate.jobs.jobs.reverse();f.gate.artifacts.artifacts.reverse();assert.deepEqual(snap(f),r);
 }
});
for(const [label,mutate] of [
 ['pinned run',f=>f.pinned.runId++],['pinned attempt',f=>f.pinned.attempt++],['pinned HEAD',f=>f.pinned.headSha=sha('f')],
 ['wrong workflow ID',f=>{f.gate.run.workflow_id=1;f.attemptRun.workflow_id=1}],['wrong branch',f=>{f.gate.run.head_branch='other';f.attemptRun.head_branch='other'}],
 ['different attempt endpoint',f=>f.attemptRun.run_attempt++],['different actor',f=>f.attemptRun.actor.id++],['different check suite',f=>f.attemptRun.check_suite_id++],
 ['invalid calendar date',f=>{f.gate.run.created_at='2026-02-30T18:00:00Z';f.attemptRun.created_at=f.gate.run.created_at}],
 ['artifact before upload',f=>f.gate.artifacts.artifacts[0].created_at=T3],['artifact after upload',f=>f.gate.artifacts.artifacts[0].updated_at=T7],
 ['expired chronology',f=>f.gate.artifacts.artifacts[0].expires_at=T5],['foreign artifact branch',f=>f.gate.artifacts.artifacts[0].workflow_run.head_branch='other'],
 ['missing upload',f=>f.gate.jobs.jobs[0].steps.pop()],['duplicate upload',f=>f.gate.jobs.jobs[0].steps.push({...f.gate.jobs.jobs[0].steps[1]})],
 ['failed upload',f=>f.gate.jobs.jobs[0].steps[1].conclusion='failure'],['upload before regression',f=>f.gate.jobs.jobs[0].steps[1].number=7],
 ['missing artifact',f=>{f.gate.artifacts.artifacts.pop();f.gate.artifacts.total_count--}],['oversized archive',f=>f.gate.artifacts.artifacts[0].size_in_bytes=2097153]
])test('snapshot rejects '+label,()=>{const f=snapshotFixture(false,false);mutate(f);assert.throws(()=>snap(f),/Gate parity observation rejected/)});
async function collectFixture(f,mutateFinal=()=>{},mutateDownload=null){
 const root='actions/runs/'+f.pinned.runId,at=root+'/attempts/'+f.pinned.attempt,calls=[],downloads=[];let reads=0;
 const get=async p=>{
  calls.push(p);if(p===root&&++reads===2)mutateFinal(f);
  if(p===root)return copy(f.gate.run);if(p===at)return copy(f.attemptRun);if(p===at+'/jobs?per_page=100')return copy(f.gate.jobs);if(p===root+'/artifacts?per_page=100')return copy(f.gate.artifacts);throw Error('unexpected path');
 };
 const download=async id=>{downloads.push(id);return mutateDownload?mutateDownload(f,id):f.bytes.get(id)};
 const result=await collectExecutionEvidence({phase:f.phase,...f.pinned,expected:f.expected,get,download,...(f.gate.releaseIdentity?{releaseIdentity:f.gate.releaseIdentity}:{})});return {result,calls,downloads};
}
test('collector reads exact attempt twice and downloads ten digest-bound archives only',async()=>{
 for(const source of [true,false]){
  const f=snapshotFixture(source),{result,calls,downloads}=await collectFixture(f);
  assert.equal(result.status,'MATCHED_DIGEST_BOUND_RUN_ONLY');assert.equal(result.archiveDigestVerified,true);assert.equal(result.slots.length,10);assert.equal(new Set(downloads).size,10);assert.equal(calls.length,8);
  for(const k of ['producerAuthenticated','signatureVerified','casePlanVerified','inputParityVerified','reportedParity','reuseAuthorized','releaseAuthorized','writeAuthorized'])assert.equal(result[k],false);
 }
});
for(const [label,mutate] of [
 ['attempt changes',f=>f.gate.run.run_attempt++],['HEAD changes',f=>f.gate.run.head_sha=sha('f')],['artifact digest changes',f=>f.gate.artifacts.artifacts[0].digest='sha256:'+hash('f')],
 ['artifact ID changes',f=>f.gate.artifacts.artifacts[0].id++],['artifact expires',f=>f.gate.artifacts.artifacts[0].expired=true],['job changes',f=>f.gate.jobs.jobs[0].id+=500],
 ['job inventory grows',f=>{f.gate.jobs.jobs.push({...f.gate.jobs.jobs[0],id:999,name:'other'});f.gate.jobs.total_count++}]
])test('collector rejects final drift: '+label,async()=>{const {result,downloads}=await collectFixture(snapshotFixture(),mutate);assert.equal(downloads.length,10);assert.equal(result.reason,'FINAL_READBACK_DRIFT');assert.equal(result.slots,undefined);assert.equal(result.archiveDigestVerified,false)});
test('collector rejects absent evidence before downloads and stops on a bad archive without partial success',async()=>{
 const absent=snapshotFixture(false,false);absent.gate.artifacts.artifacts=[];absent.gate.artifacts.total_count=0;let r=await collectFixture(absent);assert.equal(r.downloads.length,0);assert.equal(r.result.reason,'INITIAL_METADATA_UNVERIFIED');
 const bad=snapshotFixture();r=await collectFixture(bad,()=>{},(f,id)=>id===302?Buffer.from('bad'):f.bytes.get(id));assert.equal(r.downloads.length,3);assert.equal(r.result.reason,'ARCHIVE_OR_REPORT_UNVERIFIED');assert.equal(r.result.slots,undefined);
 const plan=snapshotFixture(false,false);plan.expected[1].workflowSha=sha('f');r=await collectFixture(plan);assert.equal(r.calls.length,0);assert.equal(r.result.reason,'EXPECTATION_UNVERIFIED');
});

test('independent Git-object plan covers the canonical suite without executing candidate scripts',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'mid-pinned-plan-'));
 try{
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  git('init','-q','--object-format=sha1');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');git('config','commit.gpgsign','false');git('config','core.autocrlf','false');
  const put=async(name,data)=>{await mkdir(path.dirname(path.join(root,name)),{recursive:true});await writeFile(path.join(root,name),data);};
  const baseline=JSON.parse(await readFile(new URL('../../MID_BASELINE.json',import.meta.url),'utf8')),names=[...baseline.regressionTests].sort();
  for(const name of names)await put(name,'throw Error("must never execute");\n');
  await put('MID_BASELINE.json',JSON.stringify({regressionTests:names,requiredRegressionTests:names}));
  for(const name of ['scripts/regression-suite.mjs','scripts/regression-shards.mjs','scripts/regression-execution.mjs','scripts/run-regressions.mjs','scripts/lib/regression-execution-observation.mjs'])await put(name,await readFile(new URL('../../'+name,import.meta.url)));
  await put('.github/workflows/chatgpt-pr-gate.yml','name: Source\n');await put('.github/workflows/install-mid.yml','name: Installer\n');
  git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');git('commit','--allow-empty','-qm','head');const head=git('rev-parse','HEAD'),tree=git('rev-parse','HEAD^{tree}');
  const merge=git('commit-tree',tree,'-p',base,'-p',head,'-m','synthetic merge');
  const opts={root,phase:'source',headSha:head,baseSha:base,eventSha:merge,checkoutSha:merge,workflowSha:merge};
  const a=await deriveExecutionExpectations(opts);
  assert.equal(a.status,'PINNED_GIT_PLAN_DERIVED_ONLY');assert.equal(a.expected.length,10);assert.equal(a.suite.length,names.length);assert.equal(a.checkoutTreeSha,tree);
  assert.equal(new Set(a.expected.flatMap(x=>x.tests.map(t=>t.name))).size,names.length);
  assert.equal(new Set(a.expected.filter(x=>x.mapGroup).map(x=>x.executionPlanSha256)).size,3);
  assert.equal(a.suite[0].sha256,createHash('sha256').update('throw Error("must never execute");\n').digest('hex'));
  for(const k of ['snapshotProvenanceVerified','eventProvenanceVerified','casePlanVerified','inputParityVerified','signatureVerified','reuseAuthorized','releaseAuthorized'])assert.equal(a[k],false);
  for(const slot of a.expected){const members=await regressionShard(root,slot.shard),disk=await regressionExecutionPlan(root,members);assert.equal(slot.executionPlanSha256,createHash('sha256').update(JSON.stringify({shard:slot.shard,mapGroup:slot.mapGroup,parallel:disk.parallel,serial:disk.serial})).digest('hex'));}
  await put(names[0],'different uncommitted bytes');assert.deepEqual(await deriveExecutionExpectations(opts),a);
  const installer=await deriveExecutionExpectations({root,phase:'installer',headSha:head,eventSha:head,checkoutSha:head,workflowSha:head});assert.equal(installer.expected.length,10);
  // Full bridge: reports are checked against Git objects, never used to derive
  // their own expected file bytes. Both real collector phases are exercised.
  async function bridge(pins,plan,{tamper=false,drift=false,collect=collectPinnedExecutionEvidence}={}){
   const f=snapshotFixture(pins.phase==='source',false);f.gate.run.head_sha=pins.headSha;f.attemptRun.head_sha=pins.headSha;
   for(const j of f.gate.jobs.jobs)j.head_sha=pins.headSha;
   for(let i=0;i<plan.expected.length;i++){
    const expected=plan.expected[i],{tests,...context}=expected,core=expected.shard.startsWith('core-');
    const report={schema:1,eventSha:pins.eventSha,shard:expected.shard,mapGroup:expected.mapGroup,tests:tests.length,failures:0,elapsedMs:10,timings:tests.map(t=>({name:t.name,ms:1})),executionObservation:{schema:'mid.regression-execution-observation.v1',state:'EXECUTION_OBSERVED',signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false,phase:pins.phase,runId:f.pinned.runId,attempt:f.pinned.attempt,jobKey:pins.phase==='source'?(core?'core_regressions':'heavy_regressions'):(core?'verify_core_shards':'verify_heavy'),...context,results:tests.map(t=>({...t,exitCode:0}))}};
    if(tamper&&i===0)report.executionObservation.results[0].sha256=hash('f');
    const bytes=zipTiming([timingEntry(timingPath,JSON.stringify(report,null,2)+'\n')]),a=f.gate.artifacts.artifacts[i];
    a.workflow_run.head_sha=pins.headSha;a.digest='sha256:'+createHash('sha256').update(bytes).digest('hex');a.size_in_bytes=bytes.length;f.bytes.set(a.id,bytes);
   }
   const runPath='actions/runs/'+f.pinned.runId,attemptPath=runPath+'/attempts/'+f.pinned.attempt;let reads=0,downloads=0,calls=0;
   const get=async p=>{calls++;if(p===runPath){if(++reads===2&&drift)f.gate.jobs.jobs[0].id++;return copy(f.gate.run);}if(p===attemptPath)return copy(f.attemptRun);if(p===attemptPath+'/jobs?per_page=100')return copy(f.gate.jobs);if(p===runPath+'/artifacts?per_page=100')return copy(f.gate.artifacts);throw Error('unexpected path');};
   const download=async id=>{downloads++;return f.bytes.get(id);};
   const result=await collect({...pins,runId:f.pinned.runId,attempt:f.pinned.attempt,get,download,expected:[]});
   return {result,calls,downloads};
  }
  for(const [pins,plan] of [[opts,a],[{root,phase:'installer',headSha:head,eventSha:head,checkoutSha:head,workflowSha:head},installer]]){
   const {result,calls,downloads}=await bridge(pins,plan);
   assert.equal(result.status,'MATCHED_PINNED_PLAN_AND_DIGEST_BOUND_RUN_ONLY');assert.equal(calls,8);assert.equal(downloads,10);assert.equal(result.gitPlanDerived,true);assert.equal(result.testCount,names.length);assert.equal(result.checkoutTreeSha,tree);assert.equal(result.workflowSha,pins.workflowSha);
   for(const k of ['snapshotProvenanceVerified','eventProvenanceVerified','producerAuthenticated','signatureVerified','casePlanVerified','inputParityVerified','reportedParity','reuseAuthorized','releaseAuthorized','writeAuthorized'])assert.equal(result[k],false);
  }
  let joined=await bridge(opts,a,{tamper:true});assert.equal(joined.result.reason,'ARCHIVE_OR_REPORT_UNVERIFIED');assert.equal(joined.downloads,1);assert.equal(joined.result.slots,undefined);assert.equal(joined.result.gitPlanDerived,undefined);
  joined=await bridge(opts,a,{drift:true});assert.equal(joined.result.reason,'FINAL_READBACK_DRIFT');assert.equal(joined.downloads,10);assert.equal(joined.result.slots,undefined);
  joined=await bridge({...opts,baseSha:head},a);assert.equal(joined.result.reason,'PINNED_PLAN_UNVERIFIED');assert.equal(joined.calls,0);assert.equal(joined.downloads,0);
  assert.equal((await collectPinnedExecutionEvidence({...opts,runId:0,attempt:1})).reason,'BAD_INPUT');
  // The packaged-source collector joins actual Git objects to all ten archives.
  // Package bytes are intentionally not a ZIP: lineage must never claim ZIP QA.
  const gitInput=(input,...args)=>execFileSync('git',args,{cwd:root,input,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim();
  const mergeSha=git('commit-tree',tree,'-p',base,'-m','squash');
  const zipBlob=gitInput('fixture only','hash-object','-w','--stdin');
  const packageTree=gitInput(git('ls-tree',tree)+'\n100644 blob '+zipBlob+'\tMID-professional-replacement.zip\n','mktree');
  const packageSha=git('commit-tree',packageTree,'-p',mergeSha,'-m','package');
  const packaged={...opts,mergeSha,packageSha};
  joined=await bridge({...packaged,phase:'installer',expected:[]},a,{collect:collectPackagedSourceExecutionEvidence});
  // Supplying an installer phase cannot redirect a source-only entry point.
  assert.equal(joined.result.reason,'INITIAL_METADATA_UNVERIFIED');
  joined=await bridge(packaged,a,{collect:collectPackagedSourceExecutionEvidence});
  assert.equal(joined.result.status,'MATCHED_PACKAGED_SOURCE_EXECUTION_ONLY');assert.equal(joined.calls,8);assert.equal(joined.downloads,10);
  assert.equal(joined.result.phase,'source');assert.equal(joined.result.mergePackageLineage.mergeSha,mergeSha);
  assert.equal(joined.result.mergePackageLineage.packageSha,packageSha);assert.equal(joined.result.mergePackageLineage.checkoutTreeSha,joined.result.checkoutTreeSha);
  for(const record of [joined.result,joined.result.mergePackageLineage])for(const k of ['snapshotProvenanceVerified','eventProvenanceVerified','producerAuthenticated','signatureVerified','inputParityVerified','reuseAuthorized','releaseAuthorized','writeAuthorized'])assert.equal(record[k],false);
  assert.equal(joined.result.mergePackageLineage.zipBytesVerified,false);assert.equal(joined.result.mergePackageLineage.testedMergeTreeVerified,false);
  for(const patch of [{mergeSha:merge},{packageSha:head},{baseSha:head},{checkoutSha:head}]){
   joined=await bridge({...packaged,...patch},a,{collect:collectPackagedSourceExecutionEvidence});
   assert.equal(joined.result.reason,'MERGE_PACKAGE_LINEAGE_UNVERIFIED');assert.equal(joined.calls,0);assert.equal(joined.downloads,0);assert.equal(joined.result.mergePackageLineage,undefined);
  }
  joined=await bridge({...packaged,eventSha:head},a,{collect:collectPackagedSourceExecutionEvidence});assert.equal(joined.result.reason,'PINNED_PLAN_UNVERIFIED');assert.equal(joined.calls,0);
  for(const options of [{tamper:true},{drift:true}]){
   joined=await bridge(packaged,a,{...options,collect:collectPackagedSourceExecutionEvidence});
   assert.equal(joined.result.reason,options.tamper?'ARCHIVE_OR_REPORT_UNVERIFIED':'FINAL_READBACK_DRIFT');assert.equal(joined.result.mergePackageLineage,undefined);assert.equal(joined.result.slots,undefined);
  }
  assert.equal((await collectPackagedSourceExecutionEvidence({})).reason,'BAD_INPUT');
  await assert.rejects(()=>deriveExecutionExpectations({...opts,baseSha:head}),/Gate parity observation rejected/);
  await assert.rejects(()=>deriveExecutionExpectations({...opts,eventSha:head}),/Gate parity observation rejected/);
  await put('scripts/regression-execution.mjs','export {};\n');git('add','scripts/regression-execution.mjs');git('commit','-qm','planner drift');let changed=git('rev-parse','HEAD');
  await assert.rejects(()=>deriveExecutionExpectations({root,phase:'installer',headSha:changed,eventSha:changed,checkoutSha:changed,workflowSha:changed}),/planner or observer implementation drift/);
  git('checkout','-f','--detach',head);await put(names[0],'import "../../outside.mjs";\n');git('add',names[0]);git('commit','-qm','escape');changed=git('rev-parse','HEAD');
  await assert.rejects(()=>deriveExecutionExpectations({root,phase:'installer',headSha:changed,eventSha:changed,checkoutSha:changed,workflowSha:changed}),/Gate parity observation rejected/);
  git('checkout','-f','--detach',head);await rm(path.join(root,names[0]));await symlink('/etc/passwd',path.join(root,names[0]));git('add',names[0]);git('commit','-qm','symlink');changed=git('rev-parse','HEAD');
  await assert.rejects(()=>deriveExecutionExpectations({root,phase:'installer',headSha:changed,eventSha:changed,checkoutSha:changed,workflowSha:changed}),/missing or unsafe tracked input/);
 }finally{await rm(root,{recursive:true,force:true});}
});

test('native parse-only escape proof distinguishes fixture text, real static and ambiguous dynamic imports',()=>{
 const root='/mid-plan-test',file=root+'/scripts/test-fixture.mjs';
 const cases=[
  ['template',"const fixture=`import X from '../../outside.mjs'`;",true],
  ['single quote',`const fixture='import X from "../../outside.mjs"';`,true],
  ['comment',"// import '../../outside.mjs'\nimport './safe.mjs';",true],
  ['block comment',"/* import '../../outside.mjs' */ export const ok=1;",true],
  ['regex',String.raw`const fixture=/import '..\/..\/outside.mjs'/;`,true],
  ['syntax not executed',"throw Error('must never execute'); const fixture=`import '../../outside.mjs'`;",true],
  ['actual import',"import '../../outside.mjs';",false],
  ['actual export',"export * from '../../outside.mjs';",false],
  ['encoded static escape',String.raw`export * from '\x2e\x2e/\x2e\x2e/outside.mjs';`,false],
  ['template dynamic',"const x=`${import('../../outside.mjs')}`;",false],
  ['comment-separated dynamic',"import /* comment */ ('../../outside.mjs');",false],
  ['line comment dynamic',"import // comment\u2028 ('../../outside.mjs');",false],
  ['dynamic ambiguous',"const x=`import('../../outside.mjs')`;",false],
  ['percent path',"import './%2e%2e/outside.mjs';",false],
  ['TS syntax',"const fixture: string = `import '../../outside.mjs'`;",false],
  ['invalid syntax',"const fixture = `import '../../outside.mjs'",false],
  ['oversize','x'.repeat(2*1024*1024+1),false],
  ['ambiguous volume','// import\n'.repeat(4097),false],
 ];
 for(const [label,s,want] of cases)assert.equal(proveFixtureOnlyEscape(root,file,s),want,label);
});
test('recognized escaping fixture remains serial; genuine and uncertain escapes never reach either reader',async()=>{
 const root='/mid-plan-test',file=root+'/scripts/test-fixture.mjs',cases=[
  ["const fixture=`import X from '../../outside.mjs'`;",true],
  ["import '../../outside.mjs';",false],
  ["export * from '../../outside.mjs';",false],
  ["import('../../outside.mjs');",false],
  ["const fixture: string = `import '../../outside.mjs'`;",false],
 ];
 for(const [source,fixture] of cases){
  const seen=[],readModule=async p=>{seen.push(p);if(p!==file)throw Error('unexpected external read');return source;};
  const run=()=>classifyRegression(root,'test-fixture.mjs',{readModule});
  if(fixture){const result=await run();assert.equal(result.parallelSafe,false);assert.ok(result.reasons.includes('unresolved-local-module'));}
  else await assert.rejects(run,/module escape unverified/);
  assert.deepEqual(seen,[file]);
 }
});

test('native static requests close commented, escaped and nonrelative specifier gaps without external reads',async()=>{
 const root='/mid-plan-test',file=root+'/scripts/test-fixture.mjs',helper=root+'/scripts/helper.mjs';
 const cases=[
  ['regular',"import './helper.mjs';",'serial'],
  ['commented',"import/* comment */ './helper.mjs';",'serial'],
  ['commented reexport',"export * from/* comment */ './helper.mjs';",'serial'],
  ['masked relative',String.raw`import '\x2e/helper.mjs';`,'serial'],
  ['masked escape',String.raw`import '\x2e\x2e/\x2e\x2e/outside.mjs';`,'hold'],
  ['absolute',"import '/outside.mjs';",'hold'],
  ['file URL',"import 'file:///outside.mjs';",'hold'],
  ['fixture',"const fixture=`import X from '../../outside.mjs'`;",'serial'],
  ['fixture plus absolute',"const fixture=`import X from '../../outside.mjs'`;import '/outside.mjs';",'hold'],
  ['actual escape',"import '../../outside.mjs';",'hold'],
  ['pure no import','const x=1;','parallel'],
  ['pure safe builtin',"import assert from 'node:assert/strict';",'parallel'],
  ['bare unknown',"import x from 'unknown-module';",'serial'],
  ['bare child process',"import 'child_process';",'serial'],
  ['masked child process',String.raw`import 'node:child_\x70rocess';`,'serial'],
  ['dynamic comment',"import/*comment*/('./helper.mjs');",'serial'],
  ['dynamic safe literal',"import('./helper.mjs');",'serial'],
  ['dynamic escape',"import('../../outside.mjs');",'hold'],
  ['dynamic escaped comment',"import/*comment*/('../../outside.mjs');",'serial'],
  ['unrecognized URL',"import 'https://example.com/a.js';",'hold'],
  ['percent path',"import './%2e%2e/outside.mjs';",'hold'],
  ['invalid syntax','const fixture = `import ../../outside.mjs','serial'],
  ['CJS require',"const x=require('./helper.mjs');",'serial'],
  ['already risky',"import {writeFile} from 'node:fs/promises'; const fixture=\"import Panel from '../../outside'\";",'serial'],
  ['fixture inside path',"const fixture=`import './helper.mjs'`;",'serial'],
  ['parse failure with recognized escape',"const fixture: string = `import '../../outside.mjs'`;",'hold'],
  ['read-only relative',"import './pure.mjs';",'parallel'],
  ['alias',"import '#internal';",'hold']
 ];
 for(const [label,source,want] of cases){
  const readModule=async p=>{
   assert.ok(p.startsWith(root+'/'),label);
   if(p===file)return source;
   if(p===helper)return "process.env.FOO='changed';";
   if(p===root+'/scripts/pure.mjs')return 'export const x=1;';
   const e=Error('absent');e.code='ENOENT';throw e;
  };
  const run=()=>classifyRegression(root,'test-fixture.mjs',{readModule});
  if(want==='hold')await assert.rejects(run,/module escape unverified/,label);
  else assert.equal((await run()).parallelSafe,want==='parallel',label);
 }
 assert.equal(proveFixtureOnlyEscape(root,file,"const fixture=`import '../../outside.mjs'`;import '/outside.mjs';"),false);
 const names=['test-a.mjs','test-b.mjs','test-c.mjs'];
 const plan=await regressionExecutionPlan(root,names,{readModule:async p=>p.endsWith('test-a.mjs')?'const x=1':p.endsWith('test-b.mjs')?"import 'node:worker_threads'":"const fixture=\"import '../../outside.mjs'\";"});
 assert.deepEqual(plan.parallel,['test-a.mjs']);assert.deepEqual(plan.serial,['test-b.mjs','test-c.mjs']);
 await assert.rejects(regressionExecutionPlan(root,['test-a.mjs','test-a.mjs'],{readModule:async()=>''}),/lossless/);
});

// One bounded real-checkout diagnostic in the existing Unit Coverage job.
// This does not replace any mandatory regression or establish release authority.
const livePlanQualification=process.env.GITHUB_ACTIONS==='true'&&
 process.env.GITHUB_REPOSITORY==='MeteoMartini/MID'&&
 process.env.GITHUB_WORKFLOW==='MID Unit Coverage'&&
 process.env.GITHUB_EVENT_NAME==='pull_request'&&
 process.env.GITHUB_HEAD_REF==='codex/v0.9.85.544-pinned-plan-serial-qa';
test('real MID checkout and pinned Git plans match every canonical test and timing slot (diagnostic only)',{skip:!livePlanQualification,timeout:310000},async t=>{
 const event=JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH,'utf8')),pr=event.pull_request,root=process.cwd();
 assert.equal(event.number,1069);assert.equal(pr.head.ref,process.env.GITHUB_HEAD_REF);
 assert.equal(pr.head.repo.full_name,'MeteoMartini/MID');assert.equal(pr.base.repo.full_name,'MeteoMartini/MID');
 assert.equal(pr.base.ref,'main');assert.equal(process.env.GITHUB_REF,'refs/pull/1069/merge');
 for(const pin of [pr.head.sha,pr.base.sha,process.env.GITHUB_SHA])assert.match(pin,/^[a-f0-9]{40}$/);
 const report=JSON.parse(execFileSync(process.execPath,[path.join(root,'tools/ci/pinned-plan-live-qualification.mjs'),root,pr.head.sha,pr.base.sha,process.env.GITHUB_SHA],{
  cwd:root,env:{PATH:process.env.PATH??'/usr/bin:/bin'},encoding:'utf8',timeout:300000,killSignal:'SIGKILL',maxBuffer:256*1024,stdio:['ignore','pipe','pipe']
 }));
 t.diagnostic('MID_REAL_PINNED_PLAN '+JSON.stringify(report));
 assert.equal(report.status,'MATCHED_CHECKOUT_AND_GIT_PLAN_ONLY');
 assert.equal(report.headSha,pr.head.sha);assert.equal(report.baseSha,pr.base.sha);assert.equal(report.checkoutSha,process.env.GITHUB_SHA);
 const baseline=JSON.parse(await readFile(path.join(root,'MID_BASELINE.json'),'utf8'));
 assert.equal(report.testCount,baseline.requiredRegressionTests.length);assert.equal(report.holdCount,0);
 assert.equal(report.parallelCount+report.serialCount,report.testCount);assert.equal(report.slotCount,10);
 assert.match(report.partitionSha256,/^[a-f0-9]{64}$/);
 for(const k of ['snapshotProvenanceVerified','eventProvenanceVerified','signatureVerified','casePlanVerified','inputParityVerified','reuseAuthorized','releaseAuthorized','writeAuthorized'])assert.equal(report[k],false);
});

test('collector accepts endpoint-local rerun clocks and retains zero authority',async()=>{
 for(const source of [true,false]){
  const f=snapshotFixture(source);f.attemptRun.created_at=T2;f.attemptRun.updated_at='2026-11-30T18:00:08Z';
  const {result}=await collectFixture(f);assert.equal(result.status,'MATCHED_DIGEST_BOUND_RUN_ONLY');assert.equal(result.reuseAuthorized,false);assert.equal(result.producerAuthenticated,false);
 }
});
test('collector detects attempt-only clock drift despite unchanged public slot metadata',async()=>{
 const {result}=await collectFixture(snapshotFixture(),f=>{f.attemptRun.created_at=T2});
 assert.equal(result.reason,'FINAL_READBACK_DRIFT');assert.equal(result.archiveDigestVerified,false);
});
test('collector rejects impossible attempt clocks and uploads after attempt completion',()=>{
 for(const mutate of [f=>f.attemptRun.created_at='2026-11-30T18:00:09Z',f=>f.attemptRun.run_started_at=T2,f=>f.attemptRun.updated_at=T6]){
  const f=snapshotFixture(false,false);mutate(f);assert.throws(()=>snap(f));
 }
});

test('native collector requires explicit protected-main evidence before admission',async()=>{
 const keys=['GITHUB_ACTIONS','GITHUB_REPOSITORY','GITHUB_REPOSITORY_ID','GITHUB_REF','GITHUB_REF_PROTECTED','GITHUB_WORKFLOW_SHA','GITHUB_SHA','GH_TOKEN'];
 const before=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
 try {
  const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  Object.assign(process.env,{GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_REPOSITORY_ID:'1305110795',GITHUB_REF:'refs/heads/main',GITHUB_WORKFLOW_SHA:head,GITHUB_SHA:head,GH_TOKEN:'synthetic-noncredential'});
  for(const flag of [undefined,'false','TRUE','1']){
   if(flag===undefined)delete process.env.GITHUB_REF_PROTECTED;else process.env.GITHUB_REF_PROTECTED=flag;
   for(const collect of [collectNativeExecutionEvidence,collectNativePinnedExecutionEvidence,collectNativePackagedSourceExecutionEvidence]){const r=await collect({});assert.equal(r.reason,'CONSUMER_HOST_UNVERIFIED');assert.equal(r.reuseAuthorized,false);assert.equal(r.writeAuthorized,false);}
  }
  process.env.GITHUB_REF_PROTECTED='true';
  // Valid host proceeds only to input validation: no GET/download without a plan.
  for(const collect of [collectNativeExecutionEvidence,collectNativePinnedExecutionEvidence,collectNativePackagedSourceExecutionEvidence])assert.equal((await collect({})).reason,'BAD_INPUT');
 } finally {for(const k of keys){if(before[k]===undefined)delete process.env[k];else process.env[k]=before[k];}}
});

test('native Git object lineage: exact synthetic merge tree, squash parent, ZIP-only package delta',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'mid-merge-package-'));
 try{
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  git('init','-q','--object-format=sha1');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');git('config','commit.gpgsign','false');
  await writeFile(path.join(root,'file.txt'),'base');git('add','.');git('commit','-qm','base');const baseSha=git('rev-parse','HEAD');
  await writeFile(path.join(root,'file.txt'),'changed');git('add','.');git('commit','-qm','head');const headSha=git('rev-parse','HEAD'),tree=git('rev-parse','HEAD^{tree}');
  const checkoutSha=git('commit-tree',tree,'-p',baseSha,'-p',headSha,'-m','synthetic merge'),mergeSha=git('commit-tree',tree,'-p',baseSha,'-m','squash');
  git('checkout','-q','--detach',mergeSha);await writeFile(path.join(root,'MID-professional-replacement.zip'),'fixture only, no ZIP content proof');git('add','.');git('commit','-qm','package');const packageSha=git('rev-parse','HEAD');
  const pins={root,baseSha,headSha,checkoutSha,mergeSha,packageSha},good=deriveMergePackageTreeLineage(pins);
  assert.equal(good.status,'PINNED_GIT_TREES_MATCH_ONLY');assert.equal(good.checkoutTreeSha,tree);assert.equal(good.zipBlobSha,git('rev-parse','HEAD:MID-professional-replacement.zip'));assert.equal(good.zipOnlyDelta,true);
  for(const k of ['testedMergeTreeVerified','eventProvenanceVerified','zipBytesVerified','producerAuthenticated','inputParityVerified','signatureVerified','reuseAuthorized','releaseAuthorized','writeAuthorized'])assert.equal(good[k],false);
  for(const patch of [{headSha:baseSha},{checkoutSha:headSha},{mergeSha:checkoutSha},{packageSha:headSha},{baseSha:'f'.repeat(40)}])assert.throws(()=>deriveMergePackageTreeLineage({...pins,...patch}));
  git('checkout','-q','--detach',mergeSha);await writeFile(path.join(root,'MID-professional-replacement.zip'),'fixture');await writeFile(path.join(root,'file.txt'),'unexpected');git('add','.');git('commit','-qm','bad content');assert.throws(()=>deriveMergePackageTreeLineage({...pins,packageSha:git('rev-parse','HEAD')}),/non-ZIP/);
  git('checkout','-q','--detach',mergeSha);await writeFile(path.join(root,'MID-professional-replacement.zip'),'fixture');await writeFile(path.join(root,'extra'),'unexpected');git('add','.');git('commit','-qm','bad inventory');assert.throws(()=>deriveMergePackageTreeLineage({...pins,packageSha:git('rev-parse','HEAD')}),/non-ZIP/);
  git('checkout','-q','--detach',mergeSha);await symlink('file.txt',path.join(root,'MID-professional-replacement.zip'));git('add','.');git('commit','-qm','unsafe ZIP');assert.throws(()=>deriveMergePackageTreeLineage({...pins,packageSha:git('rev-parse','HEAD')}),/unsafe/);
 }finally{await rm(root,{recursive:true,force:true});}
});


test('native blob batch binds exact binary framing, order, bytes and SHA-1',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'mid-blob-batch-'));
 try{
  const git=(args,input)=>execFileSync('git',args,{cwd:root,input,stdio:['pipe','pipe','pipe']});
  git(['init','-q','--object-format=sha1']);
  const blobs=[Buffer.from([0,10,255,1]),Buffer.alloc(0),Buffer.from('content\nwith framing')];
  const ids=blobs.map(b=>git(['hash-object','-w','--stdin'],b).toString().trim());
  const raw=git(['cat-file','--batch'],ids.join('\n')+'\n'),rows=parseGitBlobBatch(raw,ids);
  assert.deepEqual([...rows.values()],blobs);
  for(const candidate of [raw.subarray(0,-1),Buffer.concat([raw,Buffer.from('x')]),Buffer.from(raw.toString('latin1').replace(' blob ',' tree '),'latin1')])assert.throws(()=>parseGitBlobBatch(candidate,ids));
  const corrupt=Buffer.from(raw);corrupt[raw.indexOf(10)+1]^=1;assert.throws(()=>parseGitBlobBatch(corrupt,ids));
  assert.throws(()=>parseGitBlobBatch(raw,[...ids].reverse()));assert.throws(()=>parseGitBlobBatch(raw,[ids[0],ids[0]]));
  for(const size of ['-1','01','2097153','999999999999999999999'])assert.throws(()=>parseGitBlobBatch(Buffer.from(ids[0]+' blob '+size+'\n'),[ids[0]]));
  assert.throws(()=>parseGitBlobBatch(Buffer.from(ids[0]+' missing\n'),[ids[0]]));
 }finally{await rm(root,{recursive:true,force:true});}
});

const actualNative604=JSON.parse(await readFile(new URL('../../tests/fixtures/github/installer-native-604-original-20261212.json',import.meta.url),'utf8'));
const actualNative604Identity=JSON.parse(await readFile(new URL('../../tests/fixtures/github/installer-native-604-identity-20261212.json',import.meta.url),'utf8'));
const actualNative604Artifacts=JSON.parse(await readFile(new URL('../../tests/fixtures/github/installer-native-604-artifacts-20261212.json',import.meta.url),'utf8'));
test('original native installer metadata preserves ten genuine regression slots under typed name profile',()=>{
 const gate={...copy(actualNative604),artifacts:copy(actualNative604Artifacts),releaseIdentity:copy(actualNative604Identity)},before=JSON.stringify(gate),r=observeRegressionGate('installer',gate);
 assert.equal(r.runId,49013593931);assert.equal(r.attempt,1);assert.equal(r.slots.length,10);assert.equal(r.timingArtifacts,10);assert.equal(r.allArtifacts,27);
 for(const k of ['signatureVerified','reuseAuthorized','releaseAuthorized'])assert.equal(r[k],false);assert.equal(JSON.stringify(gate),before);
 delete gate.releaseIdentity;assert.throws(()=>observeRegressionGate('installer',gate),/Gate parity observation rejected/);
});
function syntheticNativeGate(gate){
 // Synthetic transport context for existing diagnostic collector fixtures only.
 const merge=gate.run.head_sha,base=sha('1'),head=sha('2');
 gate.releaseIdentity={schema:'mid.release-identity.v2',repository:repo.full_name,repositoryId:repo.id,version:'0.9.85.605',pr:1200,baseSha:base,headSha:head,mergeSha:merge,mergeTreeSha:sha('3'),workflowSha:base,sourceRunId:77,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:merge,projection:'mid.prebuild-source.v1',sourceInventorySha256:hash('4'),sourcePaths:12}};
 Object.assign(gate.run,{name:'MID-Release installieren und veröffentlichen',workflow_id:315863138,head_branch:'main'});for(const j of gate.jobs.jobs)j.workflow_name=gate.run.name;
}
test('native transport identity survives parity comparison and exact snapshot/collector observations',async()=>{
 const f=fixture();syntheticNativeGate(f.installer);assert.equal(compareGateParity(f).status,'MATCHED_REPORTED_EVIDENCE_ONLY');
 const native=snapshotFixture(false);syntheticNativeGate(native.gate);native.attemptRun.name=native.gate.run.name;
 assert.equal(snap(native).slots.length,10);
 const {result,calls,downloads}=await collectFixture(native);assert.equal(result.status,'MATCHED_DIGEST_BOUND_RUN_ONLY');assert.equal(calls.length,8);assert.equal(downloads.length,10);assert.equal(result.releaseAuthorized,false);
});
for(const [name,mutate]of[
 ['missing transport',g=>delete g.releaseIdentity],['malformed transport',g=>g.releaseIdentity=null],['wrong transport event',g=>g.releaseIdentity.transport.eventSha=sha('f')],
 ['legacy name',g=>g.run.name='MID-Release aus ZIP installieren und veröffentlichen'],['wrong workflow ID',g=>g.run.workflow_id++],['foreign job workflow name',g=>g.jobs.jobs[0].workflow_name='other'],
])test('native regression profile rejects '+name,()=>{const g=copy(actualNative604);g.artifacts=copy(actualNative604Artifacts);g.releaseIdentity=copy(actualNative604Identity);mutate(g);assert.throws(()=>observeRegressionGate('installer',g),/Gate parity observation rejected/);});
