import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeRun,summarizeCohort,renderMarkdown,githubRuns} from '../tools/ci/release-timing.mjs';

const sample = (id, name, conclusion='success') => ({
  id,name,conclusion,head_sha:'a'.repeat(40),created_at:'2026-10-30T08:58:00Z',
  jobs:[
    {name:'Core',conclusion:'success',started_at:'2026-10-30T09:00:00Z',completed_at:'2026-10-30T09:10:00Z',
     steps:[{name:'compile',started_at:'2026-10-30T09:01:00Z',completed_at:'2026-10-30T09:04:00Z'}]},
    {name:'Heavy',conclusion:'success',started_at:'2026-10-30T09:00:00Z',completed_at:'2026-10-30T09:07:00Z',
     steps:[{name:'browser',started_at:'2026-10-30T09:01:00Z',completed_at:'2026-10-30T09:06:00Z'}]},
    {name:'Skipped retry',conclusion:'skipped',started_at:null,completed_at:null},
  ],
});
const jobPage=jobs=>({total_count:jobs.length,jobs:jobs.map((j,i)=>({...j,id:i+1}))});
test('skipped synthetic timestamps cannot extend or shrink measured execution',()=>{
  const run=sample(30,'Retry');run.jobs[2]={name:'Skipped retry',conclusion:'skipped',started_at:'2020-01-01T00:00:00Z',completed_at:'2030-01-01T00:00:00Z'};
  assert.equal(summarizeRun(run).durationSeconds,600);
  assert.deepEqual(summarizeRun(run).longestJob,{name:'Core',seconds:600});
});
test('slowest execution and expensive steps include earlier attempts without skipped sentinels',()=>{
 const run=sample(33,'Retry');run.previousAttemptJobs=[{name:'Earlier failed setup',conclusion:'failure',started_at:'2026-10-30T08:00:00Z',completed_at:'2026-10-30T08:30:00Z',steps:[{name:'Earlier npm',started_at:'2026-10-30T08:00:00Z',completed_at:'2026-10-30T08:20:00Z'}]}];
 const report=summarizeRun(run);assert.deepEqual(report.longestJob,{name:'Earlier failed setup',seconds:1800});assert.equal(report.expensiveSteps[0].name,'Earlier npm');
});
test('retries include earlier cancelled work and gaps; retained success is counted once',()=>{
  const run=sample(31,'Retry');run.run_attempt=2;
  run.previousAttemptJobs=[{...run.jobs[0],id:123},{name:'Heavy',conclusion:'cancelled',started_at:'2026-10-30T08:00:00Z',completed_at:'2026-10-30T08:05:00Z'}];
  run.created_at='2026-10-30T07:59:00Z';
  const report=summarizeRun(run);
  assert.equal(report.attemptCount,2);assert.equal(report.durationSeconds,4200);
  assert.equal(report.runnerSeconds,600+420+300);assert.equal(report.executedJobs,3);assert.equal(report.cancelledExecutions,1);
});
test('a partial execution invalidates whole-run timing rather than creating a low P95',()=>{
  const run=sample(32,'Partial');run.jobs.push({name:'Unknown',conclusion:'success',started_at:null,completed_at:null});
  const report=summarizeRun(run);assert.equal(report.durationSeconds,null);assert.equal(report.runnerSeconds,null);
  assert.equal(report.incompleteJobs,1);
});
test('cancelled and timed-out runs remain explicit outcomes outside successful percentiles',()=>{
  const report=summarizeCohort([sample(1,'X'),sample(2,'X','cancelled'),sample(3,'X','timed_out')]).byWorkflow.X;
  assert.equal(report.successful,1);assert.equal(report.cancelledCount,1);assert.equal(report.timedOutCount,1);
});
test('attempt pagination and final identity recheck refuse a concurrent rerun',async()=>{
  const original=globalThis.fetch,run={...sample(40,'X'),run_attempt:2,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed'};
  let changed=false;const calls=[];
  try{
    globalThis.fetch=async url=>{const u=String(url);calls.push(u);let data;
      if(u.includes('/workflows/'))data={workflow_runs:[run]};
      else if(u.includes('/jobs?'))data=jobPage(run.jobs);
      else data={...run,run_attempt:changed?3:2};
      return {ok:true,json:async()=>data};
    };
    const map=new Map([['install-mid.yml','workflow_dispatch']]);
    const good=await githubRuns('MeteoMartini/MID',1,'',map);
    assert.equal(good[0].previousAttemptJobs.length,3);assert.ok(calls.some(u=>u.includes('/attempts/1/jobs?')));
    changed=true;await assert.rejects(githubRuns('MeteoMartini/MID',1,'',map),/Run changed/);
  }finally{globalThis.fetch=original}
});
test('parallel job durations are measured as wall time, never summed', () => {
  const r=summarizeRun(sample(12,'Install MID release and deploy'));
  assert.equal(r.durationSeconds,600);
  assert.equal(r.queueSeconds,120);
  assert.deepEqual(r.longestJob,{name:'Core',seconds:600});
  assert.equal(r.expensiveSteps[0].name,'browser');
  assert.equal(r.incompleteJobs,0);
  assert.equal(r.jobCount,3);
});
test('missing and malformed timings remain null, not zero', () => {
  const r=sample(13,'X');
  r.jobs=[{name:'Partial',conclusion:'failure',started_at:'bad timestamp',completed_at:null}];
  const out=summarizeRun(r);
  assert.equal(out.durationSeconds,null);
  assert.equal(out.queueSeconds,null);
  assert.equal(out.incompleteJobs,1);
  assert.equal(out.longestJob,null);
});
test('backwards clocks or impossible values cannot create negative times', () => {
  const r=sample(14,'X');
  r.jobs=[{name:'bad',conclusion:'success',started_at:'2026-10-30T10:00:00Z',completed_at:'2026-10-30T09:00:00Z'}];
  assert.equal(summarizeRun(r).durationSeconds,null);
  assert.equal(summarizeRun(r).incompleteJobs,1);
});
test('zero-second real timed job is distinct from missing data', () => {
  const r=sample(15,'X');
  r.jobs=[{name:'instant',conclusion:'success',started_at:'2026-10-30T09:00:00Z',completed_at:'2026-10-30T09:00:00Z'}];
  assert.equal(summarizeRun(r).durationSeconds,0);
});
test('p50/p95 include only successful measurable runs', () => {
  const s=sample(10,'X'),a=sample(11,'X'),bad=sample(12,'X','failure');
  a.jobs[0].completed_at='2026-10-30T09:20:00Z';
  bad.jobs[0].completed_at='2026-10-30T10:00:00Z';
  const report=summarizeCohort([s,a,bad]);
  assert.equal(report.byWorkflow.X.count,3);
  assert.equal(report.byWorkflow.X.successful,2);
  assert.equal(report.byWorkflow.X.failureCount,1);
  assert.equal(report.byWorkflow.X.p50Seconds,600);
  assert.equal(report.byWorkflow.X.p95Seconds,1200);
});
test('Markdown safely escapes names; explicit warning is always present', () => {
  const x=sample(22,'Workflow | risky');
  const md=renderMarkdown(summarizeCohort([x]));
  assert.match(md,/Workflow \\[|] risky/);
  assert.match(md,/never zero/);
  assert.match(md,/no release authorization effect/);
});
test('corrupt input fails closed', () => {
  assert.throws(()=>summarizeRun({id:'bad',jobs:[]}),/Invalid/);
  assert.throws(()=>summarizeCohort({}),/Expected/);
});
test('GitHub API client rejects unsafe repository and sample size before network requests',async()=>{
  await assert.rejects(githubRuns('../evil',2,''),/Invalid repository/);
  await assert.rejects(githubRuns('MeteoMartini/MID',31,''),/Count/);
});

test('GitHub API samples workflow file identities rather than display run-names and excludes skips',async()=>{
  const original=globalThis.fetch;
  const paths=[];
  const selected={...sample(103,'MID-Release aus ZIP installieren und veröffentlichen'),run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed'};
  try{
    globalThis.fetch=async(url)=>{
      paths.push(String(url));
      if(String(url).includes('/actions/workflows/install-mid.yml/runs?')){
        return {ok:true,json:async()=>({workflow_runs:[
          {...sample(101,'MID-Release aus ZIP installieren und veröffentlichen'),path:'.github/workflows/install-mid.yml',event:'push',status:'completed'},
          {...sample(102,'MID-Release aus ZIP installieren und veröffentlichen','skipped'),path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed'},
          selected,
        ]})};
      }
      if(String(url).includes('/actions/runs/103/jobs?')){
        return {ok:true,json:async()=>(jobPage(sample(103,'any').jobs))};
      }
      if(String(url).endsWith('/actions/runs/103'))return {ok:true,json:async()=>({...selected})};
      throw Error('Unexpected path '+url);
    };
    const runs=await githubRuns('MeteoMartini/MID',1,'',new Map([['install-mid.yml','workflow_dispatch']]));
    assert.equal(runs.length,1);
    assert.equal(runs[0].id,103);
    assert.equal(summarizeRun(runs[0]).workflow,'install-mid.yml');
    assert.equal(paths.length,3);
  }finally{globalThis.fetch=original}
});
test('pagination traverses skipped runs before a real successful source gate',async()=>{
  const original=globalThis.fetch;
  let pages=0;
  const selected={...sample(1001,'MID-Agent-Quellstand prüfen'),run_attempt:1,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',status:'completed'};
  try{
    globalThis.fetch=async(url)=>{
      if(String(url).includes('/actions/workflows/chatgpt-pr-gate.yml/runs?')){
        pages++;
        const isFirst=String(url).endsWith('&page=1');
        const batch=isFirst?Array.from({length:100},(_,i)=>({
          ...sample(i+1,'MID-Agent-Quellstand prüfen','skipped'),
          path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',status:'completed'
        })):
          [selected];
        return {ok:true,json:async()=>({workflow_runs:batch})};
      }
      if(String(url).includes('/actions/runs/1001/jobs?')){
        return {ok:true,json:async()=>(jobPage(sample(1001,'any').jobs))};
      }
      if(String(url).endsWith('/actions/runs/1001'))return {ok:true,json:async()=>({...selected})};
      throw Error('Unexpected path '+url);
    };
    const runs=await githubRuns('MeteoMartini/MID',1,'',new Map([['chatgpt-pr-gate.yml','pull_request']]));
    assert.equal(runs.length,1);
    assert.equal(runs[0].id,1001);
    assert.equal(pages,2);
  }finally{globalThis.fetch=original}
});
test('invalid workflow identities and absence of real completed runs fail closed',async()=>{
  const original=globalThis.fetch;
  try{
    globalThis.fetch=async()=>({ok:true,json:async()=>({workflow_runs:[]})});
    await assert.rejects(githubRuns('MeteoMartini/MID',1,'',new Map([['../unsafe.yml','pull_request']])),/Unexpected workflow/);
    await assert.rejects(githubRuns('MeteoMartini/MID',1,'',new Map([['install-mid.yml','workflow_dispatch']])),/Incomplete workflow sample/);
  }finally{globalThis.fetch=original}
});

test('A failed run never consumes the quota of successful runs for P50/P95',async()=>{
 const original=globalThis.fetch;
 const selected=[
  {...sample(201,'Installer','failure'),run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed'},
  {...sample(202,'Installer','success'),run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed'},
 ];
 try{
  globalThis.fetch=async(url)=>{
   if(String(url).includes('/actions/workflows/install-mid.yml/runs?'))
    return {ok:true,json:async()=>({workflow_runs:selected})};
   if(String(url).includes('/actions/runs/201/jobs?')||String(url).includes('/actions/runs/202/jobs?'))
    return {ok:true,json:async()=>(jobPage(sample(201,'any').jobs))};
   const run=selected.find(row=>String(url).endsWith('/actions/runs/'+row.id));
   if(run)return {ok:true,json:async()=>({...run})};
   throw Error('Unexpected path '+url);
  };
  const runs=await githubRuns('MeteoMartini/MID',1,'',new Map([['install-mid.yml','workflow_dispatch']]));
  assert.equal(runs.length,2);
  const summary=summarizeCohort(runs).byWorkflow['install-mid.yml'];
  assert.equal(summary.successful,1);
  assert.equal(summary.failureCount,1);
  assert.equal(summary.p50Seconds,600);
 }finally{globalThis.fetch=original}
});
test('an incomplete success sample is an explicit error, not an invented green P95',async()=>{
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async()=>({ok:true,json:async()=>({workflow_runs:[
   {...sample(301,'Installer','failure'),run_attempt:1,path:'.github/workflows/install-mid.yml',
    event:'workflow_dispatch',status:'completed'}
  ]})});
  await assert.rejects(githubRuns('MeteoMartini/MID',1,'',new Map([['install-mid.yml','workflow_dispatch']])),/Incomplete workflow sample/);
 }finally{globalThis.fetch=original}
});

// Read-only stage timing, parallel wall-time and missing-data regression.
await import('../tools/ci/release-phase-observation.test.mjs');
// Verify the complete read-only Source/Bot/ZIP/Installer/Stable lineage as one gate-safe observation.
await import('../tools/ci/release-chain-integrity.test.mjs');

test('temporary GitHub 502/503/504 metadata errors have bounded GET-only recovery', async () => {
  const original=globalThis.fetch, calls=[];
  const map=new Map([['install-mid.yml','workflow_dispatch']]);
  const run={...sample(901,'MID installer'),run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed'};
  try{
    globalThis.fetch=async url=>{
      const path=String(url); calls.push(path);
      if(path.includes('/actions/workflows/install-mid.yml/runs?')){
        const hits=calls.filter(x=>x.includes('/actions/workflows/install-mid.yml/runs?')).length;
        if(hits<3) return {ok:false,status:hits===1?502:504};
        return {ok:true,json:async()=>({workflow_runs:[run]})};
      }
      if(path.includes('/actions/runs/901/jobs?')) return {ok:true,json:async()=>(jobPage(run.jobs))};
      if(path.endsWith('/actions/runs/901'))return {ok:true,json:async()=>({...run})};
      throw Error('Unexpected request '+path);
    };
    const runs=await githubRuns('MeteoMartini/MID',1,'',map);
    assert.equal(runs.length,1);
    assert.equal(runs[0].id,901);
    assert.equal(calls.filter(x=>x.includes('/actions/workflows/install-mid.yml/runs?')).length,3);
  }finally{globalThis.fetch=original}
});

test('persistent 502 and authorization/rate-limit failures cannot become green timing samples', async () => {
  const original=globalThis.fetch;
  const map=new Map([['install-mid.yml','workflow_dispatch']]);
  try{
    for(const [status,maxCalls] of [[502,3],[503,3],[504,3],[401,1],[403,1],[404,1],[429,1]]){
      let calls=0;
      globalThis.fetch=async()=>{calls++;return {ok:false,status}};
      await assert.rejects(githubRuns('MeteoMartini/MID',1,'',map),new RegExp('HTTP '+status));
      assert.equal(calls,maxCalls,'status '+status+' has a strict call limit');
    }
  }finally{globalThis.fetch=original}
});

test('sample denominator, duplicate identities and earliest known start are truthful',()=>{
  const a=sample(100,'X'),b=sample(101,'X');
  b.jobs[0].completed_at=null;
  b.jobs[0].started_at='2026-10-30T08:59:00Z';
  const x=summarizeRun(b);
  assert.equal(x.queueSeconds,60);
  assert.equal(x.durationSeconds,null);
  assert.equal(x.largestNoJobGapSeconds,null);
  b.jobs[0].started_at=null;
  assert.equal(summarizeRun(b).queueSeconds,null);
  const report=summarizeCohort([a,b]);
  assert.equal(report.byWorkflow.X.measuredSuccessCount,1);
  assert.equal(report.byWorkflow.X.successful,2);
  assert.throws(()=>summarizeCohort([a,a]),/Duplicate timing run identity/);
  assert.throws(()=>summarizeRun({...a,id:'100'}),/Invalid/);
  report.samplePolicy='success-quota-capped-nonsuccess';
  const md=renderMarkdown(report);
  assert.match(md,/Measured \/ success/);
  assert.match(md,/not a failure rate/);
  assert.match(md,/sample maximum/);
});
test('largest job-free gap is interval union across retries, never a queue diagnosis',()=>{
  const run=sample(102,'X');run.run_attempt=2;
  run.previousAttemptJobs=[{...run.jobs[0],started_at:'2026-10-30T08:00:00Z',completed_at:'2026-10-30T08:10:00Z'},{...run.jobs[1],started_at:'2026-10-30T08:01:00Z',completed_at:'2026-10-30T08:02:00Z'}];
  assert.equal(summarizeRun(run).largestNoJobGapSeconds,3000);
  assert.equal(summarizeRun(sample(103,'X')).largestNoJobGapSeconds,0);
});
test('job inventory refuses truncation, duplicate IDs and changing pagination in every attempt',async()=>{
  const original=globalThis.fetch;
  const map=new Map([['install-mid.yml','workflow_dispatch']]);
  const run={...sample(9001,'X'),run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed'};
  const j=i=>({id:i,...run.jobs[0]});
  const hundred=Array.from({length:100},(_,i)=>j(i+1));
  const scenarios=[
    {pages:[{total_count:1,jobs:[j(1)]}],n:1},
    {pages:[{total_count:2,jobs:[j(1)]}],error:/Incomplete job inventory/},
    {pages:[{jobs:[j(1)]}],error:/Invalid run job inventory/},
    {pages:[{total_count:'1',jobs:[j(1)]}],error:/Invalid run job inventory/},
    {pages:[{total_count:0,jobs:[]}],n:0},
    {pages:[{total_count:0,jobs:[j(1)]}],error:/exceeds total_count/},
    {pages:[{total_count:1,jobs:[{...j(1),id:null}]}],error:/job ID/},
    {pages:[{total_count:2,jobs:[j(1),j(1)]}],error:/job ID/},
    {pages:[{total_count:100,jobs:hundred}],n:100},
    {pages:[{total_count:101,jobs:hundred},{total_count:101,jobs:[j(101)]}],n:101},
    {pages:[{total_count:101,jobs:hundred},{total_count:101,jobs:[j(1)]}],error:/job ID/},
    {pages:[{total_count:101,jobs:hundred},{total_count:100,jobs:[]}],error:/changed during pagination/},
    {pages:[{total_count:101,jobs:hundred},{total_count:101,jobs:[]}],error:/Incomplete job inventory/},
    {pages:[{total_count:1001,jobs:hundred}],error:/Invalid run job inventory/},
    {pages:[{total_count:101,jobs:[...hundred,j(101)]}],error:/Invalid run job inventory/},
  ];
  try{
    for(const scenario of scenarios){
      let calls=0;
      globalThis.fetch=async url=>({ok:true,json:async()=>String(url).includes('/workflows/')?{workflow_runs:[run]}:String(url).includes('/jobs?')?scenario.pages[calls++]:run});
      if(scenario.error)await assert.rejects(githubRuns('MeteoMartini/MID',1,'',map),scenario.error);
      else {
        const [result]=await githubRuns('MeteoMartini/MID',1,'',map);
        assert.equal(result.jobs.length,scenario.n);
        assert.equal(calls,scenario.pages.length);
      }
    }
    const retried={...run,run_attempt:2};
    globalThis.fetch=async url=>({ok:true,json:async()=>String(url).includes('/workflows/')?{workflow_runs:[retried]}:String(url).includes('/attempts/')?{total_count:2,jobs:[j(1)]}:String(url).includes('/jobs?')?{total_count:1,jobs:[j(1)]}:retried});
    await assert.rejects(githubRuns('MeteoMartini/MID',1,'',map),/Incomplete job inventory/);
    let listCalls=0,jobCalls=0;
    globalThis.fetch=async url=>({ok:true,json:async()=>{
      if(String(url).includes('/workflows/')){listCalls++;return {workflow_runs:[run,run]};}
      jobCalls++;return jobPage(run.jobs);
    }});
    await assert.rejects(githubRuns('MeteoMartini/MID',2,'',map),/duplicate timing run identity/);
    assert.equal(listCalls,1);assert.equal(jobCalls,0);
  }finally{globalThis.fetch=original}
});

test('skipped steps cannot displace measured work in expensiveSteps',()=>{
  const r=sample(9201,'Step timings');
  const step=(name,start,end,conclusion='success')=>({name,conclusion,
    started_at:start,completed_at:end});
  const t='2026-10-30T09:00:00Z',u='2026-10-30T09:01:00Z';
  r.jobs[0].steps=[
    step('Skipped synthetic',t,'2026-10-30T09:09:00Z','skipped'),
    step('Actual',t,u),step('Measured zero',u,u),
    step('Missing',u,null),step('Backwards',u,t),
    step('Cancelled executed',t,u,'cancelled')
  ];
  r.jobs[1].steps=[];
  const observed=summarizeRun(r).expensiveSteps;
  assert.equal(observed.length,3);
  assert.deepEqual(observed.map(x=>x.name),['Actual','Cancelled executed','Measured zero']);
  assert.deepEqual(observed.map(x=>x.seconds),[60,60,0]);
});

test('timing audit rejects impossible and zone-less timestamps without losing explicit offsets',()=>{
 const r=sample(9202,'Time');
 r.jobs=[{name:'Core',conclusion:'success',started_at:'2026-02-30T00:00:00Z',completed_at:'2026-03-02T00:01:00Z'}];
 assert.equal(summarizeRun(r).durationSeconds,null);
 assert.equal(summarizeRun(r).incompleteJobs,1);
 r.jobs[0].started_at='2026-03-02T00:00:00';
 assert.equal(summarizeRun(r).durationSeconds,null);
 r.jobs[0].started_at='2026-03-01T16:00:00-08:00';
 r.created_at='2026-03-01T15:59:00-08:00';
 assert.equal(summarizeRun(r).durationSeconds,60);
 assert.equal(summarizeRun(r).queueSeconds,60);
});
test('prior-only work excludes retained offset-equivalent clones, preserves failed/cancelled work and missing history',()=>{
 const r=sample(9203,'Retry');
 r.run_attempt=2;
 r.previousAttemptJobs=[{...r.jobs[0],id:99,started_at:'2026-10-30T01:00:00-08:00',completed_at:'2026-10-30T01:10:00-08:00'},
  {name:'Core',conclusion:'failure',started_at:'2026-10-30T08:00:00Z',completed_at:'2026-10-30T08:02:00Z'},
  {name:'Old',conclusion:'cancelled',started_at:'2026-10-30T08:02:00Z',completed_at:'2026-10-30T08:03:00Z'},
  {name:'Skipped',conclusion:'skipped',started_at:null,completed_at:null}];
 const s=summarizeRun(r);
 assert.equal(s.executedJobs,4);
 assert.equal(s.runnerSeconds,1200);
 assert.equal(s.priorOnlyRunnerSeconds,180);
 assert.match(renderMarkdown(summarizeCohort([r])),/Prior-only runner/);
 r.previousAttemptJobs[1].completed_at=null;
 assert.equal(summarizeRun(r).priorOnlyRunnerSeconds,null);
 delete r.previousAttemptJobs;
 assert.equal(summarizeRun(r).priorOnlyRunnerSeconds,null);
 r.previousAttemptJobs=[];
 assert.equal(summarizeRun(r).priorOnlyRunnerSeconds,null);
 r.run_attempt=1;
 assert.equal(summarizeRun(r).priorOnlyRunnerSeconds,0);
 delete r.run_attempt;
 assert.equal(summarizeRun(r).priorOnlyRunnerSeconds,null);
});

test('partition separates active union and every job-free interval, never initial queue or runner sum',()=>{
 const r=sample(9301,'Partition');r.run_attempt=2;
 r.previousAttemptJobs=[
  {...r.jobs[0],id:99,started_at:'2026-10-30T01:00:00-08:00',completed_at:'2026-10-30T01:10:00-08:00'},
  {name:'Early',conclusion:'failure',started_at:'2026-10-30T08:00:00Z',completed_at:'2026-10-30T08:05:00Z'},
  {name:'Nested',conclusion:'cancelled',started_at:'2026-10-30T08:01:00Z',completed_at:'2026-10-30T08:03:00Z'},
  {name:'Middle',conclusion:'success',started_at:'2026-10-30T08:30:00Z',completed_at:'2026-10-30T08:35:00Z'},
  {name:'Skipped',conclusion:'skipped',started_at:'2020-01-01T00:00:00Z',completed_at:'2030-01-01T00:00:00Z'}];
 r.created_at='2026-10-30T07:59:00Z';
 const s=summarizeRun(r);
 assert.equal(s.activeWallSeconds,1200);assert.equal(s.totalNoJobGapSeconds,3000);
 assert.equal(s.largestNoJobGapSeconds,1500);assert.equal(s.durationSeconds,4200);
 assert.equal(s.runnerSeconds,1740);assert.equal(s.queueSeconds,60);
 assert.equal(s.activeWallSeconds+s.totalNoJobGapSeconds,s.durationSeconds);
});
test('partition preserves genuine zero, fractional rounding and unknown history',()=>{
 const r=sample(9302,'Partition');r.run_attempt=1;
 assert.equal(summarizeRun(r).totalNoJobGapSeconds,0);
 r.jobs=[{name:'a',conclusion:'success',started_at:'2026-10-30T09:00:00.100Z',completed_at:'2026-10-30T09:00:00.200Z'},
 {name:'b',conclusion:'success',started_at:'2026-10-30T09:00:00.800Z',completed_at:'2026-10-30T09:00:01.100Z'}];
 let s=summarizeRun(r);assert.equal(s.durationSeconds,1);assert.equal(s.totalNoJobGapSeconds,1);assert.equal(s.activeWallSeconds,0);
 r.jobs=[{...r.jobs[0],completed_at:r.jobs[0].started_at}];s=summarizeRun(r);
 assert.equal(s.activeWallSeconds,0);assert.equal(s.totalNoJobGapSeconds,0);
 r.run_attempt=2;assert.equal(summarizeRun(r).activeWallSeconds,null);
 r.previousAttemptJobs=[];assert.equal(summarizeRun(r).totalNoJobGapSeconds,null);
 delete r.run_attempt;assert.equal(summarizeRun(r).activeWallSeconds,null);
 r.run_attempt=1;r.previousAttemptJobs=[];r.jobs[0].completed_at=null;
 assert.equal(summarizeRun(r).activeWallSeconds,null);assert.equal(summarizeRun(r).totalNoJobGapSeconds,null);
});
test('partition cohort reports explicit denominator, excludes failures and avoids additive percentile claims',()=>{
 const r=sample(9303,'Partition');r.run_attempt=1;
 const missing=sample(9304,'Partition');missing.run_attempt=2;
 const bad=sample(9305,'Partition','failure');bad.run_attempt=1;bad.jobs[0].completed_at='2026-10-30T12:00:00Z';
 const c=summarizeCohort([r,missing,bad]);const x=c.byWorkflow.Partition;
 assert.equal(x.partitionMeasuredSuccessCount,1);assert.equal(x.successful,2);
 assert.equal(x.activeWallP50Seconds,600);assert.equal(x.activeWallP95Seconds,600);
 assert.equal(x.noJobGapP50Seconds,0);assert.equal(x.noJobGapP95Seconds,0);
 const md=renderMarkdown(c);assert.match(md,/Partition measured \/ success/);assert.match(md,/Percentiles of separate components are not additive/);
 const n=summarizeCohort([missing]).byWorkflow.Partition;
 assert.equal(n.activeWallP95Seconds,null);assert.equal(n.noJobGapP95Seconds,null);
});

test('live timing selection rejects incomplete attempt or source identity before fetching jobs',async t=>{
 const original=globalThis.fetch;
 const makeRun=()=>({...sample(9401,'Installer'),run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed'});
 const malformed=[
  ['missing attempt',{run_attempt:undefined}],['null attempt',{run_attempt:null}],
  ['zero attempt',{run_attempt:0}],['negative attempt',{run_attempt:-1}],
  ['fractional attempt',{run_attempt:1.5}],['text attempt',{run_attempt:'1'}],
  ['true attempt',{run_attempt:true}],['false attempt',{run_attempt:false}],
  ['excessive attempt',{run_attempt:21}],['missing head',{head_sha:undefined}],
  ['null head',{head_sha:null}],['empty head',{head_sha:''}],
  ['short head',{head_sha:'a'.repeat(39)}],['uppercase head',{head_sha:'A'.repeat(40)}],
  ['nonhex head',{head_sha:'g'.repeat(40)}],
 ];
 try{
  for(const [name,change] of malformed)await t.test(name,async()=>{
   const run={...makeRun(),...change},calls=[];
   globalThis.fetch=async url=>{
    calls.push(String(url));
    if(String(url).includes('/workflows/'))return {ok:true,json:async()=>({workflow_runs:[run]})};
    if(String(url).includes('/jobs?'))return {ok:true,json:async()=>jobPage(run.jobs)};
    return {ok:true,json:async()=>({...run})};
   };
   await assert.rejects(githubRuns('MeteoMartini/MID',1,'',new Map([['install-mid.yml','workflow_dispatch']])),/Invalid|attempt/);
   assert.equal(calls.length,1,'bad selected metadata must stop before any job or final-run fetch');
  });
  await t.test('failure diagnostics require the same complete identity',async()=>{
   const bad={...makeRun(),conclusion:'failure'};delete bad.run_attempt;
   const good={...makeRun(),id:9402},calls=[];
   globalThis.fetch=async url=>{
    calls.push(String(url));
    if(String(url).includes('/workflows/'))return {ok:true,json:async()=>({workflow_runs:[bad,good]})};
    if(String(url).includes('/jobs?'))return {ok:true,json:async()=>jobPage(good.jobs)};
    return {ok:true,json:async()=>String(url).endsWith('/9401')?bad:good};
   };
   await assert.rejects(githubRuns('MeteoMartini/MID',1,'',new Map([['install-mid.yml','workflow_dispatch']])),/Invalid|attempt/);
   assert.equal(calls.length,1);
  });
 }finally{globalThis.fetch=original}
});

test('final timing readback binds the selected run identity and chronology',async t=>{
 const original=globalThis.fetch;
 const run={...sample(9501,'Installer'),run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed'};
 const changes=[
  ['another run',{id:9502}],
  ['another workflow',{path:'.github/workflows/agent-source-release.yml'}],
  ['another event',{event:'push'}],
  ['changed creation time',{created_at:'2026-10-30T08:59:00Z'}],
  ['another attempt',{run_attempt:2}],
  ['active run',{status:'in_progress'}],
  ['changed conclusion',{conclusion:'failure'}],
  ['another source',{head_sha:'b'.repeat(40)}],
 ];
 try{
  for(const [name,change] of [['unchanged original',null],...changes])await t.test(name,async()=>{
   const calls=[];
   globalThis.fetch=async url=>{
    const path=new URL(url).pathname;calls.push(path);
    if(path.endsWith('/workflows/install-mid.yml/runs'))return {ok:true,json:async()=>({workflow_runs:[run]})};
    if(path.endsWith('/runs/9501/jobs'))return {ok:true,json:async()=>jobPage(run.jobs)};
    if(path.endsWith('/runs/9501'))return {ok:true,json:async()=>({...run,...change})};
    throw Error('Unexpected request '+url);
   };
   const collect=()=>githubRuns('MeteoMartini/MID',1,'',new Map([['install-mid.yml','workflow_dispatch']]));
   if(change)await assert.rejects(collect(),/Run changed/);
   else {
    const observed=await collect();
    assert.equal(observed[0].id,9501);
    assert.equal(observed[0].run_attempt,1);
    assert.equal(summarizeRun(observed[0]).queueSeconds,120);
   }
   assert.equal(calls.filter(path=>path.endsWith('/runs/9501/jobs')).length,1);
   assert.equal(calls.filter(path=>path.endsWith('/runs/9501')).length,1,'each valid first attempt receives one final original readback');
   assert.equal(calls.length,3,'identity validation adds no requests to a complete native run');
  });
 }finally{globalThis.fetch=original}
});

test('server filters reduce paging while preserving the ordered success and failure sample',async()=>{
 const original=globalThis.fetch;
 const makeRun=(id,change={})=>({...sample(id,'Installer'),run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',status:'completed',
  pull_requests:[{id:1234,number:52,url:'https://api.github.com/repos/MeteoMartini/MID/pulls/52',head:{sha:'c'.repeat(40)},base:{sha:'d'.repeat(40)}}],...change});
 // Newer unrelated events and active executions precede the same terminal
 // cohort. A server may ignore query filters; client admission must still hold.
 const corpus=[...Array.from({length:200},(_,i)=>makeRun(10000+i,i%2?{status:'in_progress',conclusion:null}:{event:'push'})),
  makeRun(12001,{conclusion:'failure'}),makeRun(12002),
  makeRun(12003,{conclusion:'cancelled'}),makeRun(12004,{conclusion:'timed_out'}),
  makeRun(12005,{conclusion:'skipped'}),makeRun(12006),makeRun(12007)];
 async function collect(honorFilters){
  const counts={listPages:0,jobs:0,readbacks:0},returned=[];
  globalThis.fetch=async url=>{
   const u=new URL(url);let data;
   if(u.pathname.endsWith('/workflows/install-mid.yml/runs')){
    counts.listPages++;
    let rows=corpus;
    if(honorFilters&&u.searchParams.has('event'))rows=rows.filter(run=>run.event===u.searchParams.get('event'));
    if(honorFilters&&u.searchParams.has('status'))rows=rows.filter(run=>run.status===u.searchParams.get('status'));
    const page=Number(u.searchParams.get('page')),size=Number(u.searchParams.get('per_page'));
    let batch=rows.slice((page-1)*size,page*size);
    if(honorFilters&&u.searchParams.get('exclude_pull_requests')==='true')batch=batch.map(run=>({...run,pull_requests:[]}));
    returned.push(...batch);data={total_count:rows.length,workflow_runs:batch};
   }else{
    const match=/\/runs\/(\d+)(\/jobs)?$/.exec(u.pathname);
    const run=match&&corpus.find(row=>row.id===Number(match[1]));
    assert.ok(run,'only an original corpus run may be read');
    if(match[2]){counts.jobs++;data=jobPage(run.jobs)}
    else {counts.readbacks++;data={...run}}
   }
   return {ok:true,json:async()=>data};
  };
  const runs=await githubRuns('MeteoMartini/MID',2,'',new Map([['install-mid.yml','workflow_dispatch']]));
  return {runs,counts,returned};
 }
 try{
  const baseline=await collect(false),filtered=await collect(true);
  const expected=[12001,12002,12003,12006];
  assert.deepEqual(baseline.runs.map(run=>run.id),expected);
  assert.deepEqual(filtered.runs.map(run=>run.id),expected);
  assert.deepEqual(summarizeCohort(filtered.runs),summarizeCohort(baseline.runs));
  assert.deepEqual(filtered.runs.map(run=>run.conclusion),['failure','success','cancelled','success']);
  assert.equal(baseline.counts.listPages,3);assert.equal(filtered.counts.listPages,1);
  assert.equal(filtered.returned.length,7);assert.equal(baseline.returned.length,207);
  assert.ok(filtered.returned.every(run=>Array.isArray(run.pull_requests)&&run.pull_requests.length===0),'unused embedded PR expansions are empty without dropping associated runs');
  assert.equal(baseline.counts.jobs,4);assert.equal(filtered.counts.jobs,4);
  assert.equal(baseline.counts.readbacks,4);assert.equal(filtered.counts.readbacks,4);
 }finally{globalThis.fetch=original}
});

test('excluding embedded PR expansions preserves pull-request-triggered Source observations',async()=>{
 const original=globalThis.fetch;
 const run={...sample(13001,'Source'),run_attempt:1,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',status:'completed',pull_requests:[]};
 try{
  globalThis.fetch=async url=>{
   const u=new URL(url);
   if(u.pathname.endsWith('/workflows/chatgpt-pr-gate.yml/runs')){
    assert.equal(u.searchParams.get('event'),'pull_request');
    assert.equal(u.searchParams.get('status'),'completed');
    assert.equal(u.searchParams.get('exclude_pull_requests'),'true');
    return {ok:true,json:async()=>({workflow_runs:[run]})};
   }
   if(u.pathname.endsWith('/runs/13001/jobs'))return {ok:true,json:async()=>jobPage(run.jobs)};
   if(u.pathname.endsWith('/runs/13001'))return {ok:true,json:async()=>({...run})};
   throw Error('Unexpected request '+url);
  };
  const [observed]=await githubRuns('MeteoMartini/MID',1,'',new Map([['chatgpt-pr-gate.yml','pull_request']]));
  assert.equal(observed.id,13001);assert.equal(observed.event,'pull_request');
  assert.equal(summarizeRun(observed).durationSeconds,600);
 }finally{globalThis.fetch=original}
});
