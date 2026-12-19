#!/usr/bin/env node
import {analyzePhaseCohort,renderPhaseMarkdown,timingStamp,timingKey} from './release-phase-observation.mjs';
// Read-only MID CI/CD timing auditor. No release actions or secret output.
import {readFile,appendFile} from 'node:fs/promises';

// Match stable workflow file identities, never the user-visible run-name.
const DEFAULT_WORKFLOWS = new Map([
  ['chatgpt-pr-gate.yml', 'pull_request'],
  ['agent-source-release.yml', 'workflow_run'],
  ['install-mid.yml', 'workflow_dispatch'],
]);
const workflowFile = path => {
  const match = /^\.github\/workflows\/([a-z0-9-]+\.yml)$/.exec(path || '');
  return match?.[1] ?? null;
};
const asMs = timingStamp;
const seconds = (start, end) => {
  const a = asMs(start), b = asMs(end);
  return a === null || b === null || b < a ? null : Math.round((b - a) / 1000);
};
const percentile = (values, p) => {
  const sorted = values.filter(Number.isFinite).sort((a,b) => a-b);
  return sorted.length ? sorted[Math.max(0, Math.ceil(p * sorted.length)-1)] : null;
};
const format = value => value === null ? 'n/a' : (value / 60).toFixed(1) + ' min';
const safe = value => String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');

export function summarizeRun(run) {
  if (!run || !Number.isSafeInteger(run.id) || run.id<1 || !Array.isArray(run.jobs)) {
    throw new Error('Invalid run/jobs input');
  }
  const jobs = run.jobs.map(job => ({
    name: String(job.name ?? '(unnamed)'),
    conclusion: String(job.conclusion ?? 'unknown'),
    durationSeconds: seconds(job.started_at, job.completed_at),
    startedMs: asMs(job.started_at),
    completedMs: asMs(job.completed_at),
    steps: (Array.isArray(job.steps) ? job.steps : []).map(step => ({
      name: String(step.name ?? '(unnamed)'),
      seconds: seconds(step.started_at, step.completed_at),
    })),
  }));
  // Retries can retain prior successful jobs with synthetic attempt metadata.
  // Count an execution once by its actual name/start/end, never by cloned job ID.
  const executions=new Map();
  const executionKey=job=>JSON.stringify([job.name,timingKey(job.started_at),timingKey(job.completed_at)]);
  const latestKeys=new Set(run.jobs.filter(job=>job.conclusion!=='skipped').map(executionKey));
  for(const job of [...run.jobs,...(run.previousAttemptJobs??[])]){
    if(job.conclusion==='skipped')continue;
    const elapsed=seconds(job.started_at,job.completed_at);
    const key=executionKey(job);
    executions.set(key,{...job,elapsed});
  }
  const measured=[...executions.values()].filter(j=>j.elapsed!==null);
  const incomplete=[...executions.values()].filter(j=>j.elapsed===null).length;
  // Earlier-inventory-only work, not billable minutes or necessarily avoidable
  // rework. Retained jobs visible in latest are excluded; unknown history is n/a.
  const history=run.previousAttemptJobs;
  const historyKnown=(run.run_attempt===1&&(history===undefined||Array.isArray(history)&&history.length===0))||
    (Number.isSafeInteger(run.run_attempt)&&run.run_attempt>1&&Array.isArray(history)&&history.length>0);
  const priorOnlyRunnerSeconds=historyKnown&&!incomplete&&latestKeys.size>0
    ? [...executions.entries()].reduce((sum,[key,job])=>sum+(latestKeys.has(key)?0:job.elapsed),0)
    : null;
  const starts = measured.map(j => asMs(j.started_at));
  const ends = measured.map(j => asMs(j.completed_at));
  const start = starts.length ? Math.min(...starts) : null;
  const end = ends.length ? Math.max(...ends) : null;
  const durationSeconds = !incomplete && start !== null && end !== null && end >= start
    ? Math.round((end - start)/1000) : null;
  // Union of observed job intervals; gaps do not identify their cause.
  let largestNoJobGapSeconds=null, activeWallSeconds=null, totalNoJobGapSeconds=null;
  if(durationSeconds!==null){
    const ordered=measured.slice().sort((a,b)=>asMs(a.started_at)-asMs(b.started_at));
    let frontier=asMs(ordered[0].completed_at),largest=0,gap=0;
    for(const job of ordered.slice(1)){
      const s=asMs(job.started_at),e=asMs(job.completed_at);
      const uncovered=Math.max(0,s-frontier);
      largest=Math.max(largest,uncovered);
      gap+=uncovered;
      frontier=Math.max(frontier,e);
    }
    largestNoJobGapSeconds=Math.round(largest/1000);
    // Partition the observed span only with known attempt history. Round gaps
    // once, then use the complement so integer-second totals always reconcile.
    if(historyKnown){
      totalNoJobGapSeconds=Math.round(gap/1000);
      activeWallSeconds=durationSeconds-totalNoJobGapSeconds;
    }
  }
  const created = asMs(run.created_at);
  const queueStarts=[...executions.values()].map(j=>asMs(j.started_at));
  const firstStart=queueStarts.length&&queueStarts.every(v=>v!==null)?Math.min(...queueStarts):null;
  const queueSeconds=created!==null&&firstStart!==null&&firstStart>=created
    ? Math.round((firstStart-created)/1000):null;
  const critical = measured.slice().sort((a,b) => b.elapsed-a.elapsed)[0] ?? null;
  const expensiveSteps = measured.flatMap(job => (Array.isArray(job.steps)?job.steps:[]).filter(step => step.conclusion!=='skipped').map(step => ({
    job: String(job.name??'(unnamed)'), name: String(step.name??'(unnamed)'), seconds: seconds(step.started_at,step.completed_at),
  }))).filter(step => step.seconds !== null).sort((a,b) => b.seconds-a.seconds).slice(0,8);
  return {
    id: Number(run.id),
    workflow: workflowFile(run.path) ?? String(run.name ?? '(unknown)'),
    conclusion: String(run.conclusion ?? 'unknown'),
    headSha: typeof run.head_sha === 'string' ? run.head_sha : null,
    attemptCount:Number.isSafeInteger(run.run_attempt)&&run.run_attempt>0?run.run_attempt:null,
    runnerSeconds:incomplete||!measured.length?null:measured.reduce((n,j)=>n+j.elapsed,0),
    priorOnlyRunnerSeconds,
    executedJobs:executions.size,
    cancelledExecutions:measured.filter(j=>j.conclusion==='cancelled').length,
    jobCount: jobs.length,
    incompleteJobs: incomplete,
    durationSeconds, queueSeconds, largestNoJobGapSeconds, activeWallSeconds, totalNoJobGapSeconds,
    longestJob: critical ? {name:String(critical.name??'(unnamed)'), seconds:critical.elapsed} : null,
    expensiveSteps,
    // Reporting never interprets missing timestamps, runs or data as zero.
  };
}

export function summarizeCohort(runs) {
  if (!Array.isArray(runs)) throw new Error('Expected runs array');
  const details = runs.map(summarizeRun);
  if(new Set(details.map(d=>d.id)).size!==details.length)throw Error('Duplicate timing run identity');
  const byWorkflow = {};
  for (const workflow of new Set(details.map(d => d.workflow))) {
    const sample = details.filter(d => d.workflow === workflow);
    const successful = sample.filter(d => d.conclusion === 'success');
    byWorkflow[workflow] = {
      count: sample.length, successful:successful.length,
      measuredSuccessCount:successful.filter(d=>d.durationSeconds!==null).length,
      p50Seconds:percentile(successful.map(d=>d.durationSeconds),0.5),
      p95Seconds:percentile(successful.map(d=>d.durationSeconds),0.95),
      queueP50Seconds:percentile(successful.map(d=>d.queueSeconds),0.5),
      partitionMeasuredSuccessCount:successful.filter(d=>d.activeWallSeconds!==null).length,
      activeWallP50Seconds:percentile(successful.map(d=>d.activeWallSeconds),0.5),
      activeWallP95Seconds:percentile(successful.map(d=>d.activeWallSeconds),0.95),
      noJobGapP50Seconds:percentile(successful.map(d=>d.totalNoJobGapSeconds),0.5),
      noJobGapP95Seconds:percentile(successful.map(d=>d.totalNoJobGapSeconds),0.95),
      failureCount:sample.filter(d => d.conclusion === 'failure').length,
      cancelledCount:sample.filter(d => d.conclusion === 'cancelled').length,
      timedOutCount:sample.filter(d => d.conclusion === 'timed_out').length,
      retriedRuns:sample.filter(d => d.attemptCount>1).length,
      runnerP50Seconds:percentile(successful.map(d=>d.runnerSeconds),0.5),
      unknownTimingCount:sample.filter(d => d.durationSeconds === null).length,
    };
  }
  return {schema:1,details,byWorkflow};
}

export function renderMarkdown(report) {
  let out = '## MID CI/CD – read-only timing audit\n\n';
  out += 'Times are derived from job timestamps; missing measurements remain **n/a**, never zero. ';
  out += 'This is not an end-to-end source-to-Stable measurement and has no release authorization effect.\n\n';
  out += '| Workflow | Sampled runs | Measured / success | Failure | P50 | P95 | Queue P50 |\n';
  out += '|---|---:|---:|---:|---:|---:|---:|\n';
  for (const [name, c] of Object.entries(report.byWorkflow)) {
    out += '| '+safe(name)+' | '+c.count+' | '+c.measuredSuccessCount+'/'+c.successful+' | '+c.failureCount+' | '+format(c.p50Seconds)+' | '+format(c.p95Seconds)+' | '+format(c.queueP50Seconds)+' |\n';
  }
  if(report.samplePolicy==='success-quota-capped-nonsuccess')out += '\nSuccess-quota sample with capped non-success diagnostics; outcome counts are not a failure rate.\n';
  out += '\nWith fewer than 20 measured successes, nearest-rank P95 is the sample maximum. Job-free gaps do not identify their cause.\n';
  out += '\n| Workflow | Partition measured / success | Active wall P50 | Active wall P95 | Job-free total P50 | Job-free total P95 |\n|---|---:|---:|---:|---:|---:|\n';
  for(const [name,c] of Object.entries(report.byWorkflow)){
    out += '| '+safe(name)+' | '+c.partitionMeasuredSuccessCount+'/'+c.successful+' | '+format(c.activeWallP50Seconds??null)+' | '+format(c.activeWallP95Seconds??null)+' | '+format(c.noJobGapP50Seconds??null)+' | '+format(c.noJobGapP95Seconds??null)+' |\n';
  }
  out += '\nActive wall is the union of observed executed-job intervals, not CPU time. Job-free total is its complement inside elapsed job span, excludes initial queue, and is not proven avoidable delay. Unknown attempt history or incomplete timing stays n/a. Percentiles of separate components are not additive.\n';
  out += '\nRunner time sums actual measured job executions (not billed minutes); retries and waiting gaps remain in elapsed time. Cancelled/skipped results never become successful samples.\n\n';
  out += 'Prior-only runner time is measured earlier-inventory work absent from the latest inventory, not necessarily avoidable rework or billed minutes; unknown attempt history is n/a.\n\n';
  out += '| Run | Status | Elapsed | Attempts | Runner time | Prior-only runner | Active wall | Job-free total | Largest no-job gap | Slowest job | Slowest duration | Incomplete timing |\n|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|\n';
  for (const r of report.details) {
    out += '| '+r.id+' | '+safe(r.conclusion)+' | '+format(r.durationSeconds)+' | '+(r.attemptCount??'n/a')+' | '+format(r.runnerSeconds)+' | '+format(r.priorOnlyRunnerSeconds??null)+' | '+format(r.activeWallSeconds??null)+' | '+format(r.totalNoJobGapSeconds??null)+' | '+format(r.largestNoJobGapSeconds??null)+' | '+
      safe(r.longestJob?.name ?? 'n/a')+' | '+format(r.longestJob?.seconds ?? null)+
      ' | '+r.incompleteJobs+' |\n';
  }
  return out;
}

async function api(path, token) {
  // Read-only GET: bounded retry for transient GitHub upstream responses only.
  // Auth, rate-limit, client, malformed JSON and provenance failures stay fatal.
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch('https://api.github.com/'+path, {
      headers: {
        Accept:'application/vnd.github+json',
        'X-GitHub-Api-Version':'2022-11-28',
        'User-Agent':'MID-readonly-release-timing',
        ...(token ? {Authorization:'Bearer '+token} : {}),
      },
      signal:AbortSignal.timeout(20000),
    });
    if (response.ok) return response.json();
    if (![502,503,504].includes(response.status) || attempt === 2) {
      throw new Error('GitHub read failed: HTTP '+response.status+' for action metadata');
    }
    await new Promise(resolve => setTimeout(resolve, 250 * (2 ** attempt)));
  }
}
async function collectJobs(path,token) {
  const jobs=[],ids=new Set();
  let total=null;
  for(let page=1;page<=10;page++){
    const data=await api(path+'?per_page=100&page='+page,token);
    if(!Array.isArray(data.jobs)||!Number.isSafeInteger(data.total_count)||data.total_count<0||data.total_count>1000||data.jobs.length>100)throw Error('Invalid run job inventory');
    if(total!==null&&total!==data.total_count)throw Error('Job inventory changed during pagination');
    total=data.total_count;
    for(const job of data.jobs){
      if(!Number.isSafeInteger(job?.id)||job.id<=0||ids.has(job.id))throw Error('Invalid or duplicate job ID');
      ids.add(job.id);jobs.push(job);
    }
    if(jobs.length>total)throw Error('Job inventory exceeds total_count');
    if(jobs.length===total)return jobs;
    if(data.jobs.length<100)throw Error('Incomplete job inventory');
  }
  throw Error('Incomplete job pagination');
}
export async function githubRuns(repository, count, token, workflowNames=DEFAULT_WORKFLOWS) {
  if (!/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(repository) || repository.split('/').some(p => p==='.' || p==='..')) throw new Error('Invalid repository');
  if (!Number.isInteger(count) || count < 1 || count > 30) throw new Error('Count must be 1–30');
  if (!(workflowNames instanceof Map) || workflowNames.size === 0) {
    throw new Error('Explicit workflow filename/event map required');
  }
  const selected = [], selectedIds=new Set();
  for (const [filename, expectedEvent] of workflowNames) {
    if (!/^[a-z0-9-]+\.yml$/.test(filename) || !['pull_request','workflow_run','workflow_dispatch'].includes(expectedEvent)) {
      throw new Error('Unexpected workflow identity or event');
    }
    let successful = 0, otherResults = 0;
    // Sample exactly count successful runs for reproducible P50/P95; retain
    // up to count non-successful results for diagnostic context, never as green.
    // Per-workflow REST pagination prevents skipped Draft PRs displacing actual releases.
    for (let page=1;page<=10 && successful<count;page++) {
      // Apply the same event/status scope before pagination. Irrelevant push or
      // running events must not exhaust the bounded search for completed work.
      // Omit unused PR expansions; retain every local identity/outcome check.
      const latest = await api('repos/'+repository+'/actions/workflows/'+filename+'/runs?event='+expectedEvent+'&status=completed&exclude_pull_requests=true&per_page=100&page='+page,token);
      if (!Array.isArray(latest.workflow_runs)) throw new Error('Missing GitHub workflow_runs list');
      const batch = latest.workflow_runs;
      for (const run of batch) {
        if (workflowFile(run.path)!==filename || run.event!==expectedEvent ||
            run.status!=='completed' || run.conclusion==='skipped') continue;
        if(run.conclusion!=='success'&&otherResults>=count)continue;
        if(!Number.isSafeInteger(run.id)||run.id<1||selectedIds.has(run.id))throw Error('Invalid or duplicate timing run identity');
        if(!Number.isSafeInteger(run.run_attempt)||run.run_attempt<1||run.run_attempt>20)throw Error('Invalid or excessive run attempts');
        if(typeof run.head_sha!=='string'||!/^[a-f0-9]{40}$/.test(run.head_sha))throw Error('Invalid timing run head SHA');
        selectedIds.add(run.id);
        if (run.conclusion==='success') {
          selected.push(run);
          successful++;
        } else if (otherResults<count) {
          selected.push(run);
          otherResults++;
        }
        if (successful===count) break;
      }
      if (batch.length<100) break;
    }
    if (successful<count) throw new Error('Incomplete workflow sample: '+filename+' contains only '+successful+'/'+count+' successful runs in bounded search');
  }
  const runs = [];
  for (const run of selected) {
    const jobs=await collectJobs('repos/'+repository+'/actions/runs/'+run.id+'/jobs',token);
    const previousAttemptJobs=[];
    for(let attempt=1;attempt<run.run_attempt;attempt++){
      previousAttemptJobs.push(...await collectJobs('repos/'+repository+'/actions/runs/'+run.id+'/attempts/'+attempt+'/jobs',token));
    }
    // A rerun during collection would otherwise mix incompatible observations.
    const current=await api('repos/'+repository+'/actions/runs/'+run.id,token);
    if(['id','path','event','created_at','run_attempt','status','conclusion','head_sha'].some(key=>current?.[key]!==run[key]))throw Error('Run changed during timing collection');
    runs.push({...run, jobs,previousAttemptJobs});
  }
  return runs;
}

async function main() {
  const args = process.argv.slice(2);
  const arg = key => {
    const i = args.indexOf(key);
    if (i === -1) return null;
    if (i+1 >= args.length || args[i+1].startsWith('--')) throw new Error('Missing argument '+key);
    return args[i+1];
  };
  const input = arg('--input');
  const n = Number(arg('--count') ?? 5);
  let runs;
  if (input) {
    const payload = JSON.parse(await readFile(input,'utf8'));
    runs = Array.isArray(payload) ? payload : payload.runs;
  } else {
    runs = await githubRuns(arg('--repo') ?? process.env.GITHUB_REPOSITORY ?? '',
      n,process.env.GITHUB_TOKEN ?? '');
  }
  const result = summarizeCohort(runs);
  result.samplePolicy=input?'provided':'success-quota-capped-nonsuccess';
  if (!result.details.length) throw new Error('No runs in sample');
  const phaseDiagnostics={};
  const phaseGroups=new Map();
  runs.forEach((run,i)=>{
    const name=result.details[i].workflow;
    if(!phaseGroups.has(name))phaseGroups.set(name,[]);
    phaseGroups.get(name).push(run);
  });
  for(const [name,group] of phaseGroups)phaseDiagnostics[name]=analyzePhaseCohort(group);
  result.phaseDiagnostics=phaseDiagnostics;
  const md = renderMarkdown(result)+'\n'+renderPhaseMarkdown(phaseDiagnostics);
  process.stdout.write(md);
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) await appendFile(summaryPath,md,'utf8');
  if (args.includes('--json')) process.stdout.write('\n'+JSON.stringify(result,null,2)+'\n');
}
if (process.argv[1]?.endsWith('release-timing.mjs')) {
  main().catch(error => {console.error('Read-only timing audit failed: '+error.message);process.exitCode=1;});
}
