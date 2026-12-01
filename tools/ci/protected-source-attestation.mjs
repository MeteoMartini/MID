#!/usr/bin/env node
// Protected-main ONLY, manual pilot: sign independent read-only Source-PR gate
// observations. NO build/test reuse or release authority is implied.
import {execFileSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {SOURCE_JOBS} from './attested-reuse-policy.mjs';

const REPO='MeteoMartini/MID',REPO_ID=1305110795;
const SOURCE_WORKFLOW='.github/workflows/chatgpt-pr-gate.yml';
const PRODUCER='MeteoMartini/MID/.github/workflows/attested-source-qualification.yml';
const AGGREGATOR='Agent-Quellstand vollständig prüfen';
const NATIVE_DETECTION='Determine whether complete original RUC admission is required';
export const PROTECTED_SOURCE_REQUIRED_JOBS=Object.freeze([...SOURCE_JOBS,AGGREGATOR,NATIVE_DETECTION]);
const OPTIONAL=new Map([
 ['RUC +27h Kern, EPS und Gesamtpaket',new Set(['success','skipped'])],
 ['Extremwetterpolygone · echte Browserpixel',new Set(['success','skipped'])],
 ['Admit three genuine DWD 27h original runs, codec and contour (read-only)',new Set(['success','skipped'])]
]);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const number=x=>Number.isSafeInteger(x)&&x>0;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const fail=s=>{throw Error('Protected Source observation rejected: '+s)};

export function inspectProtectedSource({run,pr,jobs,sourceCommit,main,stable},{runId,prNumber,signerSha,now}){
 if(!number(runId)||!number(prNumber)||!sha(signerSha)||!Number.isFinite(now))fail('invalid inputs');
 if(main?.object?.sha!==signerSha||stable?.object?.sha!==signerSha)
  fail('signer SHA not promoted Stable');
 if(!object(run)||run.id!==runId||!number(run.run_attempt)||
    run.event!=='pull_request'||run.path!==SOURCE_WORKFLOW||
    run.status!=='completed'||run.conclusion!=='success'||!sha(run.head_sha)||
    run.head_sha===signerSha||
    !/^(chatgpt|codex)\/v[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+-[a-zA-Z0-9._-]+$/.test(run.head_branch||'')||
    run.repository?.full_name!==REPO||run.repository?.id!==REPO_ID||
    run.head_repository?.full_name!==REPO||run.head_repository?.id!==REPO_ID)
  fail('Source run identity/attempt/success');
 if(!object(pr)||pr.number!==prNumber||pr.state!=='closed'||pr.merged!==true||
    pr.draft!==false||pr.head?.sha!==run.head_sha||pr.head?.ref!==run.head_branch||
    pr.base?.ref!=='main'||!sha(pr.base?.sha)||
    pr.head?.repo?.id!==REPO_ID||pr.head?.repo?.full_name!==REPO||
    pr.base?.repo?.id!==REPO_ID||pr.base?.repo?.full_name!==REPO)
  fail('PR is not the exact merged trusted branch');
 if(!object(sourceCommit)||sourceCommit.sha!==run.head_sha||!sha(sourceCommit.tree?.sha))
  fail('independent git tree mismatch');
 if(!object(jobs)||!number(jobs.total_count)||!Array.isArray(jobs.jobs)||
    jobs.jobs.length!==jobs.total_count||jobs.jobs.length!==PROTECTED_SOURCE_REQUIRED_JOBS.length+OPTIONAL.size)
  fail('partial job page or unknown inventory');
 const required=PROTECTED_SOURCE_REQUIRED_JOBS;
 const allowed=new Set([...required,...OPTIONAL.keys()]);
 const indexed=new Map(),ids=new Set();
 for(const job of jobs.jobs){
  if(!object(job)||!allowed.has(job.name)||!number(job.id)||ids.has(job.id)||
     indexed.has(job.name)||job.run_id!==runId||job.run_attempt!==run.run_attempt||
     job.head_sha!==run.head_sha||job.workflow_name!=='MID-Agent-Quellstand prüfen'||
     job.status!=='completed')fail('foreign, duplicate or stale Source job');
  if(OPTIONAL.has(job.name)){
   if(!OPTIONAL.get(job.name).has(job.conclusion))fail('failed optional gate');
  }else if(job.conclusion!=='success')fail('failed mandatory gate');
  indexed.set(job.name,job);ids.add(job.id);
 }
 for(const name of required)if(!indexed.has(name))fail('missing mandatory '+name);
 // A skipped conditional gate is a distinct outcome, not a PASS. The exact
 // Source aggregator must also be green; it enforces path-dependent admission.
 for(const name of OPTIONAL.keys())if(!indexed.has(name))fail('missing conditional '+name);
 if(!Number.isFinite(Date.parse(run.created_at))||
    Date.parse(run.created_at)>now||
    !Number.isFinite(Date.parse(run.updated_at))||
    Date.parse(run.updated_at)>now+60000)fail('untrustworthy run chronology');
 return Object.freeze({
  schema:'mid.protected-source-observation.v2',producerWorkflow:PRODUCER,
  repo:REPO,repoId:REPO_ID,signerSourceSha:signerSha,
  sourceSha:run.head_sha,sourceTreeSha:sourceCommit.tree.sha,
  originalBaseSha:pr.base.sha,sourceRunId:runId,runAttempt:run.run_attempt,
  sourcePrNumber:prNumber,issuedAt:new Date(now).toISOString(),
  expiresAt:new Date(now+86400000).toISOString(),
  releaseAuthorized:false,reuseAuthorized:false,
  mandatoryJobs:required.map(name=>({name,id:indexed.get(name).id,conclusion:'success'})),
  optionalJobs:[...OPTIONAL.keys()].filter(name=>indexed.has(name))
   .map(name=>({name,id:indexed.get(name).id,conclusion:indexed.get(name).conclusion}))
 });
}
const sourceWorkflowId=358449552;
const canonicalUtc=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.000)?Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v.replace(/(?<!\.000)Z$/,'.000Z');
const runIdentity=r=>[r?.id,r?.run_attempt,r?.workflow_id,r?.check_suite_id,r?.head_sha,r?.head_branch,r?.name,r?.status,r?.conclusion,r?.event,r?.path,r?.repository?.id,r?.repository?.full_name,r?.head_repository?.id,r?.head_repository?.full_name,r?.actor?.id,r?.triggering_actor?.id,r?.run_started_at];
// The run and attempt endpoints describe different creation/update events on reruns.
// Compare common identity across endpoints, but require each full fingerprint to
// remain independently unchanged between the two authenticated observations.
const runFingerprint=r=>[...runIdentity(r),r?.created_at,r?.updated_at];
const identical=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const exactParent=(commit,id,parent)=>object(commit)&&commit.sha===id&&sha(commit.tree?.sha)&&Array.isArray(commit.parents)&&commit.parents.length===1&&commit.parents[0]?.sha===parent;
// Current promoted train only. A Squash merge is NOT the synthetic PR checkout;
// a signed observation of GitHub metadata must never claim execution-tree equality.
export function inspectPromotedSourceLineage({run,attemptRun,pr,sourceCommit,mergedCommit,packageCommit,stableCommit},signerSha){
 if(!object(run)||!object(attemptRun)||!sha(signerSha)||!sha(run.head_sha)||!number(run.id)||!number(run.run_attempt)||run.workflow_id!==sourceWorkflowId||run.name!=='MID-Agent-Quellstand prüfen'||run.event!=='pull_request'||run.path!==SOURCE_WORKFLOW||run.status!=='completed'||run.conclusion!=='success'||run.repository?.id!==REPO_ID||run.repository?.full_name!==REPO||run.head_repository?.id!==REPO_ID||run.head_repository?.full_name!==REPO||!number(run.check_suite_id)||!number(run.actor?.id)||!number(run.triggering_actor?.id)||!identical(runIdentity(run),runIdentity(attemptRun)))fail('exact Source workflow/attempt identity');
 if(!object(pr)||pr.state!=='closed'||pr.merged!==true||pr.draft!==false||pr.head?.sha!==run.head_sha||pr.head?.ref!==run.head_branch||pr.base?.ref!=='main'||pr.head?.repo?.id!==REPO_ID||pr.base?.repo?.id!==REPO_ID||!sha(pr.base?.sha)||!sha(pr.merge_commit_sha)||!object(sourceCommit)||sourceCommit.sha!==run.head_sha||!sha(sourceCommit.tree?.sha))fail('merged Source identity');
 const times=[run.created_at,run.run_started_at,run.updated_at,attemptRun.created_at,attemptRun.updated_at,pr.merged_at];
 if(!times.every(canonicalUtc))fail('Source/merge chronology');
 const [created,started,updated,attemptCreated,attemptUpdated,merged]=times.map(Date.parse);
 // An attempt record can be created after execution starts (observed on a
 // genuine rerun). No arbitrary clock tolerance or timestamp equality across
 // endpoints: both endpoint updates must precede the controlled merge.
 if(created>started||started>updated||created>attemptCreated||attemptCreated>attemptUpdated||started>attemptUpdated||updated>merged||attemptUpdated>merged)
  fail('Source/merge chronology');
 const completionBound=attemptUpdated>updated?attemptRun.updated_at:run.updated_at;
 if(!sha(packageCommit?.sha)||new Set([pr.base.sha,run.head_sha,pr.merge_commit_sha,packageCommit.sha,signerSha]).size!==5||
    !exactParent(mergedCommit,pr.merge_commit_sha,pr.base.sha)||!exactParent(packageCommit,packageCommit.sha,mergedCommit.sha)||!exactParent(stableCommit,signerSha,packageCommit.sha))
  fail('current promoted Squash/package/Stable ancestry');
 return Object.freeze({schema:'mid.promoted-source-lineage.v1',sourceWorkflowId,sourceCheckSuiteId:run.check_suite_id,sourceActorId:run.actor.id,sourceTriggeringActorId:run.triggering_actor.id,sourceRunStartedAt:run.run_started_at,sourceRunCompletedAt:completionBound,mergedAt:pr.merged_at,
  mergedSourceSha:mergedCommit.sha,mergedSourceTreeSha:mergedCommit.tree.sha,packageCommitSha:packageCommit.sha,packageTreeSha:packageCommit.tree.sha,promotedTreeSha:stableCommit.tree.sha,
  sourceHeadMatchesMergedTree:sourceCommit.tree.sha===mergedCommit.tree.sha,testedMergeTreeVerified:false,installerEvidenceVerified:false,reuseAuthorized:false,releaseAuthorized:false});
}
export function observeProtectedSource({runId,prNumber,signerSha,now=Date.now(),invoke=execFileSync}){
 if(!number(runId)||!number(prNumber)||!sha(signerSha))fail('invalid dispatch input');
 const api=endpoint=>{
  const raw=invoke('gh',['api','-X','GET','repos/'+REPO+'/'+endpoint],{
   encoding:'utf8',timeout:20000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']
  });
  if(typeof raw!=='string'||raw.length>4194304)fail('invalid GitHub response');
  return JSON.parse(raw);
 };
 const root='actions/runs/'+runId,prPath='pulls/'+prNumber;
 function snapshot(){
  const run=api(root),pr=api(prPath);
  if(!sha(run?.head_sha)||!number(run?.run_attempt)||!sha(pr?.merge_commit_sha))fail('invalid Source-run or merged identity');
  const attemptPath=root+'/attempts/'+run.run_attempt,attemptRun=api(attemptPath),jobs=api(attemptPath+'/jobs?per_page=100');
  const sourceCommit=api('git/commits/'+run.head_sha),mergedCommit=api('git/commits/'+pr.merge_commit_sha),stableCommit=api('git/commits/'+signerSha);
  const packageSha=stableCommit?.parents?.[0]?.sha;if(!sha(packageSha))fail('missing package parent');
  const packageCommit=api('git/commits/'+packageSha),main=api('git/ref/heads/main'),stable=api('git/ref/heads/mid-stable');
  const report=inspectProtectedSource({run,pr,jobs,sourceCommit,main,stable},{runId,prNumber,signerSha,now});
  const lineage=inspectPromotedSourceLineage({run,attemptRun,pr,sourceCommit,mergedCommit,packageCommit,stableCommit},signerSha);
  const identity=jobs.jobs.map(j=>[j.id,j.name,j.run_id,j.run_attempt,j.head_sha,j.workflow_name,j.status,j.conclusion,j.started_at,j.completed_at]).sort((a,b)=>a[0]-b[0]);
  return {report:Object.freeze({...report,schema:'mid.protected-source-observation.v3',lineage}),identity,runIdentity:runFingerprint(run),attemptIdentity:runFingerprint(attemptRun)};
 }
 const first=snapshot(),last=snapshot();
 if(!identical(first,last))fail('run, PR, jobs or protected Stable changed while observing');
 return first.report;
}
async function main(){
 const e=process.env;
 if(e.GITHUB_ACTIONS!=='true'||e.GITHUB_REPOSITORY!==REPO||
    e.GITHUB_EVENT_NAME!=='workflow_dispatch'||e.GITHUB_REF!=='refs/heads/main'||
    e.GITHUB_REF_PROTECTED!=='true'||!sha(e.GITHUB_SHA))
   fail('not on protected main via manual dispatch');
 if(!/^[1-9][0-9]{0,14}$/.test(e.MID_SOURCE_RUN_ID||'')||
    !/^[1-9][0-9]{0,6}$/.test(e.MID_SOURCE_PR_NUMBER||'')||
    !path.isAbsolute(e.MID_OBSERVATION_OUTPUT||''))
   fail('unsafe dispatch or output path');
 const report=observeProtectedSource({runId:Number(e.MID_SOURCE_RUN_ID),
  prNumber:Number(e.MID_SOURCE_PR_NUMBER),signerSha:e.GITHUB_SHA});
 await writeFile(e.MID_OBSERVATION_OUTPUT,JSON.stringify(report,null,2)+'\n',
  {flag:'wx',mode:0o600});
 console.log('Source PR '+report.sourcePrNumber+', '+report.mandatoryJobs.length+
  ' verified jobs; releaseAuthorized=false; reuseAuthorized=false');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))
 main().catch(e=>{console.error(e?.message||'Protected observation failed');process.exitCode=1});
