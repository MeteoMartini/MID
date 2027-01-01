// Did the complete Source gate pass for exactly the Git tree of this native release?
// Read-only. Any missing, foreign, changed or stale fact yields null: the Installer
// then runs every regression. The signer records the result inside the signed build
// evidence; each consumer observes it again before its tests may be credited.
import {SOURCE_JOBS} from './attested-reuse-policy.mjs';
import {observeExecutionArchive,readTimingArchive} from './gate-parity-observation.mjs';
import {regressionShard} from '../../scripts/regression-shards.mjs';
import {regressionExecutionPlan} from '../../scripts/regression-execution.mjs';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const REPO='MeteoMartini/MID',REPO_ID=1305110795,GATE='.github/workflows/chatgpt-pr-gate.yml',GATE_ID=358449552;
const REQUIRED=[...SOURCE_JOBS,'Agent-Quellstand vollständig prüfen'],MAX_AGE_MS=24*60*60*1000;
// Releases that change how regressions are planned, run, recorded or credited are
// tested twice: workflows and their mirrors, all gate tooling, runner, planner,
// suite, browser image and the binding policy itself.
export const CREDIT_EXCLUDED=/^(?:\.github\/|ci\/|tools\/ci\/|contracts\/|MID_CHATGPT_GITHUB_CONTRACT\.md$|AGENTS\.md$|scripts\/(?:run-regressions|run-installer-browser-state|regression-[a-z-]+|verify-installer-browser-image)\.mjs$|scripts\/lib\/(?:source-gate-credit|regression-execution-observation|regular-file)\.mjs$)/;
const pos=n=>Number.isSafeInteger(n)&&n>0,own=r=>r?.id===REPO_ID&&r.full_name===REPO;
class Refused extends Error{}
const need=(ok,reason)=>{if(!ok)throw new Refused(reason)};
export function inspectSourceGate({run,jobs,head,compare},identity,now){
 need(identity?.transport?.kind==='git-tree-v2'&&!identity.transport.recovery,'TRANSPORT');
 need(run?.id===identity.sourceRunId&&run.run_attempt===identity.sourceAttempt&&run.head_sha===identity.headSha&&run.workflow_id===GATE_ID&&run.path===GATE&&run.event==='pull_request'&&own(run.repository)&&own(run.head_repository),'RUN');
 need(run.status==='completed'&&run.conclusion==='success','RUN_RESULT');
 const age=now-Date.parse(run.updated_at);need(age>=-60000&&age<=MAX_AGE_MS,'RUN_AGE');
 // Head contains the release base, so every earlier synthetic merge of this linear
 // main equals the head tree, and that tree is the one now being installed.
 need(head?.sha===identity.headSha&&head.tree?.sha===identity.mergeTreeSha,'TREE');
 need(compare?.merge_base_commit?.sha===identity.baseSha&&compare.base_commit?.sha===identity.baseSha&&compare.status==='ahead'&&compare.behind_by===0,'BASE');
 need(Array.isArray(compare.files)&&compare.files.length>0&&compare.files.length<300,'FILES');
 need(!compare.files.some(f=>[f.filename,f.previous_filename??''].some(p=>CREDIT_EXCLUDED.test(p))),'CREDIT_PATH_CHANGED');
 const rows=jobs?.jobs;need(Array.isArray(rows)&&rows.length===jobs.total_count&&rows.length<100&&new Set(rows.map(j=>j.id)).size===rows.length&&new Set(rows.map(j=>j.name)).size===rows.length,'JOBS');
 need(rows.every(j=>pos(j.id)&&j.run_id===run.id&&j.run_attempt===run.run_attempt&&j.head_sha===run.head_sha&&j.status==='completed'&&['success','skipped'].includes(j.conclusion)),'JOBS');
 const passed=REQUIRED.map(name=>rows.find(j=>j.name===name&&j.conclusion==='success')?.id);need(passed.every(pos),'REQUIRED_JOB');
 return {runId:run.id,attempt:run.run_attempt,headSha:run.head_sha,treeSha:identity.mergeTreeSha,completedAt:run.updated_at,jobIds:passed};
}
export async function observeSourceGate({identity,get,now=Date.now(),report=message=>console.log(message)}){
 try{
  need(identity,'TRANSPORT');
  const attempt='actions/runs/'+identity.sourceRunId+'/attempts/'+identity.sourceAttempt;
  const [run,jobs,head,compare]=await Promise.all([attempt,attempt+'/jobs?per_page=100','git/commits/'+identity.headSha,'compare/'+identity.baseSha+'...'+identity.headSha].map(get));
  const gate=inspectSourceGate({run,jobs,head,compare},identity,now);
  report('MID_SOURCE_GATE_CONFIRMED '+gate.runId+'/'+gate.attempt);return gate;
 }catch(error){report('MID_SOURCE_GATE_NOT_CREDITED '+(error instanceof Refused?error.message:'UNAVAILABLE')+': all regressions run');return null;}
}
const sha256=b=>createHash('sha256').update(b).digest('hex');
async function slotExpectation(root,{shard,mapGroup},checkoutSha){
 const plan=await regressionExecutionPlan(root,await regressionShard(root,shard)),names=[...plan.parallel,...plan.serial].sort();
 return {shard,mapGroup,eventSha:checkoutSha,checkoutSha,workflowSha:checkoutSha,executionPlanSha256:sha256(JSON.stringify({shard,mapGroup,parallel:plan.parallel,serial:plan.serial})),
  tests:await Promise.all(names.map(async name=>({name,sha256:sha256(await readFile(path.join(root,'scripts',name)))})))};
}
// A green job name does not prove what ran. Each consumer derives its own tests,
// test bytes and execution plan from the verified Installer checkout and demands the
// digest-bound record of exactly these executions, from a checkout of the same tree.
export async function observeSlotExecution({identity,gate,slot,root,get,download,hosted=process.env.ImageOS,report=message=>console.log(message)}){
 const label=slot.shard+(slot.mapGroup?' '+slot.mapGroup:'');
 try{
  need(hosted==='ubuntu24','RUNNER');
  const at='actions/runs/'+gate.runId;
  const [run,jobs,artifacts]=await Promise.all([at+'/attempts/'+gate.attempt,at+'/attempts/'+gate.attempt+'/jobs?per_page=100',at+'/artifacts?per_page=100'].map(get));
  const index=slot.shard.startsWith('core-')?'core-shard-'+(Number(slot.shard[5])-1):String(slot.mapGroup?2+Number(slot.mapGroup[0]):['heavy-browser-state','heavy-native-map','heavy-mountain-visual'].indexOf(slot.shard));
  const found=(artifacts?.artifacts??[]).filter(a=>a?.name==='mid-timings-'+index+'-'+gate.runId+'-'+gate.attempt);
  need(found.length===1&&pos(found[0].id),'EXECUTION_RECORD');
  const archive=await download(found[0].id),claimed=readTimingArchive(found[0],archive)?.executionObservation?.checkoutSha;
  need(/^[a-f0-9]{40}$/.test(claimed??''),'EXECUTION_RECORD');
  // The synthetic checkout is claimed by the record, so Git itself must confirm it.
  const merge=await get('git/commits/'+claimed);
  need(merge?.sha===claimed&&merge.tree?.sha===identity.mergeTreeSha&&merge.parents?.length===2&&merge.parents[1].sha===identity.headSha,'EXECUTION_CHECKOUT');
  const expected=await slotExpectation(root,slot,claimed);
  let seen;try{seen=observeExecutionArchive('source',{run,jobs,artifacts},{artifactId:found[0].id,archive,expected});}catch{need(false,'EXECUTION_MISMATCH');}
  const job=jobs.jobs.find(j=>j.id===seen.jobId);
  need(gate.jobIds.includes(seen.jobId)&&job.runner_group_name==='GitHub Actions'&&job.labels?.length===1&&job.labels[0]==='ubuntu-24.04','RUNNER');
  report('MID_SOURCE_EXECUTION_CONFIRMED '+label+': '+seen.testCount+' tests');
  return {jobId:seen.jobId,artifactId:seen.artifactId,artifactDigest:seen.artifactDigest,checkoutSha:claimed,executionPlanSha256:expected.executionPlanSha256,testCount:seen.testCount};
 }catch(error){report('MID_SOURCE_EXECUTION_NOT_CREDITED '+label+' '+(error instanceof Refused?error.message:'UNAVAILABLE')+': all regressions run');return null;}
}
export function validSourceGate(g,identity){
 return g!==null&&typeof g==='object'&&Object.keys(g).sort().join(',')==='attempt,completedAt,headSha,jobIds,runId,treeSha'&&Boolean(identity)&&!identity.transport.recovery&&
  g.runId===identity.sourceRunId&&g.attempt===identity.sourceAttempt&&g.headSha===identity.headSha&&g.treeSha===identity.mergeTreeSha&&
  Number.isFinite(Date.parse(g.completedAt))&&Array.isArray(g.jobIds)&&g.jobIds.length===REQUIRED.length&&g.jobIds.every(pos)&&new Set(g.jobIds).size===g.jobIds.length;
}
