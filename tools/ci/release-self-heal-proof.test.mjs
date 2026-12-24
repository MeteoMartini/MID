import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {assessProvenSourceRerun,DEPLOYMENT_JOBS} from './release-self-heal-proof.mjs';

const sha=c=>c.repeat(40),main=sha('a'),stable=sha('b'),head=sha('c'),tree=sha('d'),repo={id:1305110795,full_name:'MeteoMartini/MID'};
function fixture(){
 const job=(id,name,conclusion,steps=[{name:'x',status:'completed',conclusion}])=>({id,name,run_id:42,run_attempt:1,head_sha:main,status:'completed',conclusion,steps});
 const jobs=[job(1,'Release-ZIP prüfen und immutable Snapshot vorbereiten','success'),job(2,'Release-Core-Regression · core-1/4','failure'),job(3,'Release-Core-Regression · core-2/4','success'),...DEPLOYMENT_JOBS.map((name,n)=>job(10+n,name,'skipped',[]))];
 return {runId:42,mainSha:main,stableSha:stable,
  run:{id:42,run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:main,status:'completed',conclusion:'failure',repository:repo,head_repository:repo},
  jobs:{total_count:jobs.length,jobs},
  mainCommit:{sha:main,tree:{sha:tree},parents:[{sha:stable}]},
  pulls:[{number:7,merged_at:'2026-12-24T07:53:22Z',merge_commit_sha:main,base:{ref:'main',repo},head:{sha:head,repo}}],
  headCommit:{sha:head,tree:{sha:tree}},
  gates:{total_count:2,workflow_runs:[
   {id:90,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',head_sha:head,status:'completed',conclusion:'success',repository:repo,head_repository:repo},
   {id:80,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',head_sha:head,status:'completed',conclusion:'skipped',repository:repo,head_repository:repo}]}};
}
const one=f=>f.jobs.jobs.find(j=>j.conclusion==='failure'),deploy=f=>f.jobs.jobs.find(j=>j.name===DEPLOYMENT_JOBS[0]);
test('an undeployed failure on the exact tree that passed its Source gate earns one complete rerun',()=>{
 assert.deepEqual(assessProvenSourceRerun(fixture()),{retry:true,reason:'proven-source-full-rerun',scope:'full'});
 const f=fixture();f.jobs.jobs[2].conclusion='failure';assert.equal(assessProvenSourceRerun(f).retry,true,'several shards may share one cause');
});
for(const [name,mutate] of [
 ['second attempt',f=>f.run.run_attempt=2],['foreign run',f=>f.run.id=43],['successful run',f=>f.run.conclusion='success'],['cancelled run',f=>f.run.conclusion='cancelled'],
 ['foreign repository',f=>f.run.head_repository={...repo,id:1}],['moved Main',f=>f.run.head_sha=head],['push event',f=>f.run.event='push'],
 ['truncated inventory',f=>f.jobs.total_count++],['duplicate job',f=>f.jobs.jobs[2].id=2],['stale job attempt',f=>f.jobs.jobs[2].run_attempt=2],
 ['cancelled job',f=>f.jobs.jobs[2].conclusion='cancelled'],['timed out job',f=>f.jobs.jobs[2].conclusion='timed_out'],['no failed job',f=>one(f).conclusion='success'],
 ['deployment succeeded',f=>deploy(f).conclusion='success'],['deployment failed',f=>deploy(f).conclusion='failure'],['deployment had started',f=>deploy(f).steps=[{name:'x'}]],
 ['missing deployment job',f=>{f.jobs.jobs=f.jobs.jobs.filter(j=>j!==deploy(f));f.jobs.total_count--;}],
 ['Main already Stable',f=>f.stableSha=main],['recovery merge on an unreleased Main',f=>f.mainCommit.parents=[{sha:sha('e')}]],['merge with two parents',f=>f.mainCommit.parents.push({sha:head})],
 ['no pull request',f=>f.pulls=[]],['ambiguous pull request',f=>f.pulls.push({...f.pulls[0],number:8})],['unmerged pull request',f=>f.pulls[0].merged_at=null],['fork',f=>f.pulls[0].head.repo={...repo,id:1}],
 ['different tree',f=>f.headCommit.tree.sha=sha('f')],['different head commit',f=>f.headCommit.sha=sha('f')],
 ['no Source gate',f=>f.gates={total_count:0,workflow_runs:[]}],['truncated gates',f=>f.gates.total_count=101],['only skipped gates',f=>f.gates.workflow_runs[0].conclusion='skipped'],
 ['later failed gate',f=>f.gates.workflow_runs.unshift({...f.gates.workflow_runs[0],id:95,conclusion:'failure'})],['later running gate',f=>f.gates.workflow_runs.unshift({...f.gates.workflow_runs[0],id:95,status:'in_progress',conclusion:null})],
 ['foreign workflow',f=>f.gates.workflow_runs[0].path='.github/workflows/other.yml'],['gate of another head',f=>f.gates.workflow_runs[0].head_sha=main],
 ['missing evidence',f=>delete f.jobs],['null',f=>{for(const k of Object.keys(f))f[k]=null;}]
])test('no rerun: '+name,()=>{const f=fixture();mutate(f);const r=assessProvenSourceRerun(f);assert.equal(r.retry,false);assert.equal(r.scope,undefined);assert.match(r.reason,/^[a-z-]+$/);});
test('the command line fails closed on unreadable evidence and never prints it',()=>{
 const r=spawnSync(process.execPath,[new URL('./release-self-heal-proof.mjs',import.meta.url).pathname,'/nonexistent'],{encoding:'utf8',env:{}});
 assert.equal(r.status,0);assert.equal(r.stdout,'retry=false\nreason=proof-evidence-unavailable\n');assert.equal(r.stderr,'');
});
test('the workflow evaluates the proof without a token, repeats everything and keeps a single POST',async()=>{
 const read=p=>readFile(new URL('../../'+p,import.meta.url),'utf8'),y=await read('.github/workflows/release-self-heal.yml');assert.equal(y,await read('ci/github/workflows/release-self-heal.yml'));
 assert.match(y,/env -u GH_TOKEN node tools\/ci\/release-self-heal-proof\.mjs "\$scratch"/);
 assert.ok(y.indexOf('release-self-heal-proof.mjs')<y.indexOf('MID_RETRY_LOG_CAPTURE_BEGIN'));
 assert.match(y,/if \[ "\$RETRY_SCOPE" = full \]; then rerun=rerun; fi/);
 assert.equal((y.match(/gh api --method POST /g)||[]).length,1);
 assert.ok(y.indexOf('MID_RETRY_POST_RECHECK_END')<y.indexOf('gh api --method POST '));
});
