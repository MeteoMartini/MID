import test from 'node:test';
import assert from 'node:assert/strict';
import {observeSourceGate,observeSlotExecution,validSourceGate,CREDIT_EXCLUDED} from './source-gate-observation.mjs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {REGRESSION_HEAVY_SHARDS,regressionShard} from '../../scripts/regression-shards.mjs';
import {regressionExecutionPlan} from '../../scripts/regression-execution.mjs';
import {SOURCE_JOBS} from './attested-reuse-policy.mjs';
const sha=c=>c.repeat(40),now=Date.parse('2026-12-25T14:06:00Z'),repo={id:1305110795,full_name:'MeteoMartini/MID'};
function fixture(){
 const identity={baseSha:sha('a'),headSha:sha('b'),mergeSha:sha('c'),mergeTreeSha:sha('d'),sourceRunId:700,sourceAttempt:1,transport:{kind:'git-tree-v2'}};
 const run={id:700,run_attempt:1,head_sha:identity.headSha,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',repository:{...repo},head_repository:{...repo},status:'completed',conclusion:'success',updated_at:'2026-12-25T13:55:27Z'};
 const names=[...SOURCE_JOBS,'Agent-Quellstand vollständig prüfen','RUC +27h Kern, EPS und Gesamtpaket'];
 const jobs={total_count:names.length,jobs:names.map((name,i)=>({id:900+i,name,run_id:700,run_attempt:1,head_sha:identity.headSha,status:'completed',conclusion:i===names.length-1?'skipped':'success'}))};
 return {identity,run,jobs,head:{sha:identity.headSha,tree:{sha:identity.mergeTreeSha}},compare:{status:'ahead',behind_by:0,base_commit:{sha:identity.baseSha},merge_base_commit:{sha:identity.baseSha},files:[{filename:'src/App.tsx',status:'modified'}]}};
}
const observe=(f,log=[])=>observeSourceGate({identity:f.identity,now,report:m=>log.push(m),get:async p=>p.startsWith('compare/')?f.compare:p.startsWith('git/')?f.head:p.includes('/jobs')?f.jobs:f.run});
test('the complete green gate of the identical tree is confirmed and survives its signed shape',async()=>{
 const f=fixture(),gate=await observe(f);
 assert.equal(gate.runId,700);assert.equal(gate.jobIds.length,SOURCE_JOBS.length+1);
 assert.equal(validSourceGate(JSON.parse(JSON.stringify(gate)),f.identity),true);
 for(const change of [{runId:701},{attempt:2},{treeSha:sha('e')},{headSha:sha('e')},{jobIds:gate.jobIds.slice(1)},{extra:1}])assert.equal(validSourceGate({...gate,...change},f.identity),false);
 assert.equal(validSourceGate(gate,undefined),false);
});
for(const [name,mutate] of [
 ['legacy transport',f=>f.identity.transport.kind='legacy-zip-v1'],['recovery release',f=>f.identity.transport.recovery={}],
 ['another run',f=>f.run.id=701],['another attempt',f=>f.run.run_attempt=2],['another head',f=>f.run.head_sha=sha('e')],['another workflow',f=>f.run.path='.github/workflows/other.yml'],['forked head',f=>f.run.head_repository.id=1],
 ['failed run',f=>f.run.conclusion='failure'],['unfinished run',f=>f.run.status='in_progress'],['stale run',f=>f.run.updated_at='2026-12-24T14:05:00Z'],['invalid time',f=>f.run.updated_at='x'],
 ['different tested tree',f=>f.head.tree.sha=sha('e')],['head without release base',f=>{f.compare.status='diverged';f.compare.behind_by=1;}],['foreign merge base',f=>f.compare.merge_base_commit.sha=sha('e')],
 ['truncated file list',f=>f.compare.files=Array.from({length:300},(_,i)=>({filename:'f'+i}))],['missing file list',f=>delete f.compare.files],
 ...['.github/workflows/chatgpt-pr-gate.yml','ci/github/workflows/install-mid.yml','ci/github/staged/native-install-mid.yml','tools/ci/gate-parity-observation.mjs','contracts/index.json','MID_CHATGPT_GITHUB_CONTRACT.md','scripts/run-regressions.mjs','scripts/regression-shards.mjs','scripts/regression-suite.mjs','scripts/regression-execution.mjs','scripts/verify-installer-browser-image.mjs','scripts/lib/regression-execution-observation.mjs'].map(path=>['changed '+path,f=>f.compare.files.push({filename:path})]),['renamed gate',f=>f.compare.files.push({filename:'x.yml',previous_filename:'.github/workflows/install-mid.yml'})],
 ['incomplete job list',f=>f.jobs.total_count++],['failed shard',f=>f.jobs.jobs[3].conclusion='failure'],['skipped shard',f=>f.jobs.jobs[3].conclusion='skipped'],['missing shard',f=>{f.jobs.jobs.splice(3,1);f.jobs.total_count--;}],
 ['duplicate shard',f=>f.jobs.jobs[3].name=f.jobs.jobs[4].name],['foreign job',f=>f.jobs.jobs[3].run_id=1],['unread evidence',f=>f.head=undefined]
])test('no credit for '+name,async()=>{const f=fixture(),log=[];mutate(f);assert.equal(await observe(f,log),null);assert.match(log[0],/^MID_SOURCE_GATE_NOT_CREDITED [A-Z_]+: all regressions run$/);});
test('an API failure keeps every regression and leaks nothing',async()=>{
 const log=[];assert.equal(await observeSourceGate({identity:fixture().identity,now,report:m=>log.push(m),get:async()=>{throw Error('private')}}),null);
 assert.deepEqual(log,['MID_SOURCE_GATE_NOT_CREDITED UNAVAILABLE: all regressions run']);
});

test('ordinary app, Worker and test changes stay creditable',()=>{for(const p of ['src/App.tsx','worker/metar-proxy.js','scripts/test-popover-regression.mjs','package.json','MID_BASELINE.json'])assert.equal(CREDIT_EXCLUDED.test(p),false,p);});

const digest=b=>createHash('sha256').update(b).digest('hex'),slot={shard:'heavy-native-map',mapGroup:''};
async function execution(t){
 const root=mkdtempSync(path.join(tmpdir(),'mid-slot-'));t.after(()=>rmSync(root,{recursive:true,force:true}));mkdirSync(path.join(root,'scripts'));
 const all=Object.values(REGRESSION_HEAVY_SHARDS).flat(),listed=all.map(name=>'scripts/'+name);
 for(const name of all)writeFileSync(path.join(root,'scripts',name),'// '+name+'\n');
 writeFileSync(path.join(root,'MID_BASELINE.json'),JSON.stringify({requiredRegressionTests:listed,regressionTests:listed}));
 const f=fixture(),merge=sha('9'),names=await regressionShard(root,slot.shard),plan=await regressionExecutionPlan(root,names);
 f.run.name='MID-Agent-Quellstand prüfen';
 for(const j of f.jobs.jobs)Object.assign(j,{workflow_name:f.run.name,runner_group_name:'GitHub Actions',labels:['ubuntu-24.04'],steps:[{name:j.name.startsWith('Core-')?'Disjunkten Core-Regressionsteil vollständig ausführen':'Isolierten Heavy-Regression-Shard vollständig ausführen',status:'completed',conclusion:'success'}]});
 f.merge={sha:merge,tree:{sha:f.identity.mergeTreeSha},parents:[{sha:sha('a')},{sha:f.identity.headSha}]};
 f.report={schema:1,eventSha:merge,shard:slot.shard,mapGroup:'',tests:names.length,failures:0,elapsedMs:10,timings:names.map(name=>({name,ms:5})),executionObservation:{schema:'mid.regression-execution-observation.v1',state:'EXECUTION_OBSERVED',signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false,phase:'source',runId:700,attempt:1,eventSha:merge,workflowSha:merge,jobKey:'heavy_regressions',shard:slot.shard,mapGroup:'',checkoutSha:merge,executionPlanSha256:digest(JSON.stringify({...slot,parallel:plan.parallel,serial:plan.serial})),results:names.map(name=>({name,sha256:digest(readFileSync(path.join(root,'scripts',name))),exitCode:0}))}};
 return Object.assign(f,{root,hosted:'ubuntu24'});
}
async function credit(f,log=[]){
 const gate=await observe(f);assert.ok(gate);
 const archive=execFileSync('python3',['-c','import io,sys,zipfile\no=io.BytesIO()\nwith zipfile.ZipFile(o,"w",zipfile.ZIP_DEFLATED) as z:z.writestr("mid-regression-abc123/timings.json",sys.stdin.buffer.read())\nsys.stdout.buffer.write(o.getvalue())'],{input:JSON.stringify(f.report,null,2)+'\n'});
 const artifact={id:50,name:'mid-timings-1-700-1',expired:false,size_in_bytes:archive.length,digest:'sha256:'+digest(archive),workflow_run:{id:700,repository_id:1305110795,head_repository_id:1305110795,head_sha:f.identity.headSha}};f.artifact?.(artifact);
 return observeSlotExecution({identity:f.identity,gate,slot,root:f.root,hosted:f.hosted,report:m=>log.push(m),download:async()=>archive,get:async p=>p.startsWith('git/')?f.merge:p.includes('/artifacts')?{total_count:f.missing?0:1,artifacts:f.missing?[]:[artifact]}:p.includes('/jobs')?f.jobs:f.run});
}
test('a slot is credited only for the exact tests, bytes, plan and tree that the gate executed',async t=>{
 const r=await credit(await execution(t));assert.equal(r.testCount,1);assert.equal(r.checkoutSha,sha('9'));assert.equal(r.jobId,906);
});
for(const [name,mutate] of [
 ['a changed test file',f=>writeFileSync(path.join(f.root,'scripts',f.report.timings[0].name),'// other\n')],['a test that did not run',f=>{f.report.executionObservation.results=[];}],['a failed test',f=>f.report.executionObservation.results[0].exitCode=1],
 ['another execution plan',f=>f.report.executionObservation.executionPlanSha256='0'.repeat(64)],['another slot',f=>f.report.executionObservation.shard='heavy-mountain-visual'],['an incomplete observation',f=>f.report.executionObservation.state='HOLD_INCOMPLETE_OR_CHANGED_EXECUTION'],['a record without observation',f=>delete f.report.executionObservation],
 ['a checkout of another tree',f=>f.merge.tree.sha=sha('e')],['a checkout of another head',f=>f.merge.parents[1].sha=sha('e')],['a missing record',f=>f.missing=true],['an expired record',f=>f.artifact=a=>a.expired=true],['changed record bytes',f=>f.artifact=a=>a.digest='sha256:'+'0'.repeat(64)],
 ['another runner image family',f=>f.hosted='ubuntu26'],['a self-hosted runner',f=>f.jobs.jobs[6].runner_group_name='Default'],['another gate runner',f=>f.jobs.jobs[6].labels=['ubuntu-latest']]
])test('no slot credit for '+name,async t=>{const f=await execution(t),log=[];mutate(f);assert.equal(await credit(f,log),null);assert.match(log[0],/^MID_SOURCE_EXECUTION_NOT_CREDITED heavy-native-map [A-Z_]+: all regressions run$/);});
