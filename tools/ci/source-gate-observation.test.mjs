import test from 'node:test';
import assert from 'node:assert/strict';
import {observeSourceGate,validSourceGate,CREDIT_EXCLUDED_PATHS} from './source-gate-observation.mjs';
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
 ...CREDIT_EXCLUDED_PATHS.map(path=>['changed '+path,f=>f.compare.files.push({filename:path})]),['renamed gate',f=>f.compare.files.push({filename:'x.yml',previous_filename:CREDIT_EXCLUDED_PATHS[0]})],
 ['incomplete job list',f=>f.jobs.total_count++],['failed shard',f=>f.jobs.jobs[3].conclusion='failure'],['skipped shard',f=>f.jobs.jobs[3].conclusion='skipped'],['missing shard',f=>{f.jobs.jobs.splice(3,1);f.jobs.total_count--;}],
 ['duplicate shard',f=>f.jobs.jobs[3].name=f.jobs.jobs[4].name],['foreign job',f=>f.jobs.jobs[3].run_id=1],['unread evidence',f=>f.head=undefined]
])test('no credit for '+name,async()=>{const f=fixture(),log=[];mutate(f);assert.equal(await observe(f,log),null);assert.match(log[0],/^MID_SOURCE_GATE_NOT_CREDITED [A-Z_]+: all regressions run$/);});
test('an API failure keeps every regression and leaks nothing',async()=>{
 const log=[];assert.equal(await observeSourceGate({identity:fixture().identity,now,report:m=>log.push(m),get:async()=>{throw Error('private')}}),null);
 assert.deepEqual(log,['MID_SOURCE_GATE_NOT_CREDITED UNAVAILABLE: all regressions run']);
});
