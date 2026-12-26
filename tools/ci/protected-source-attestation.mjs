#!/usr/bin/env node
import {verifyNativeRecoveryAuthority,isConsumedSourceRecovery} from './native-recovery-authority.mjs';
// Protected-main ONLY: sign independent read-only Source-PR gate
// observations. NO build/test reuse or release authority is implied.
import {execFileSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {validateReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';
import {collectClosedPredecessor,stableReleaseIdentityEntry,decodeStableReleaseIdentity} from './release-reservation-observation.mjs';
import {inspectInstallerJobObservation} from './release-chain-integrity.mjs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {SOURCE_JOBS} from './attested-reuse-policy.mjs';
import {createHash} from 'node:crypto';
import {claimIdentity,claimPolicyMatchesSnapshot} from './cd-atomic-claim.mjs';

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


// The established Source gate admitted this pre-versioned owner before the
// versioned naming rule existed. Bind that one released exception to immutable
// PR/head/base/merge identities; similarly named or changed branches still fail.
export function isTrustedAttestedBranch(branch,pr){
 if(/^(chatgpt|codex|claude)\/v[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+-[a-zA-Z0-9._-]+$/.test(branch??''))return true;
 return branch==='chatgpt/qa-review-mitigation-shadow-20261126'&&pr?.number===1024&&
  pr.head?.ref===branch&&pr.head?.sha==='7176ab6b079bfba155dce5033d53effd9af10311'&&
  pr.base?.sha==='d004e16e994612f730328ef4c8106bab4dcb32e3'&&
  pr.merge_commit_sha==='917dedcf2193c188b9fd3456378f775e58a63777'&&
  pr.head?.repo?.id===REPO_ID&&pr.head.repo.full_name===REPO&&
  pr.base?.repo?.id===REPO_ID&&pr.base.repo.full_name===REPO;
}

export function inspectProtectedSource({run,pr,jobs,sourceCommit,main,stable},{runId,prNumber,signerSha,now}){
 if(!number(runId)||!number(prNumber)||!sha(signerSha)||!Number.isFinite(now))fail('invalid inputs');
 if(main?.object?.sha!==signerSha||stable?.object?.sha!==signerSha)
  fail('signer SHA not promoted Stable');
 if(!object(run)||run.id!==runId||!number(run.run_attempt)||
    run.event!=='pull_request'||run.path!==SOURCE_WORKFLOW||
    run.status!=='completed'||run.conclusion!=='success'||!sha(run.head_sha)||
    run.head_sha===signerSha||
    !isTrustedAttestedBranch(run.head_branch,pr)||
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
export function inspectPromotedSourceLineage({run,attemptRun,pr,sourceCommit,mergedCommit,packageCommit,stableCommit,releaseIdentity},signerSha){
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
 if(releaseIdentity){
  validateReleaseIdentity(releaseIdentity);
  if(packageCommit!==undefined||releaseIdentity.transport.kind!=='git-tree-v2'||releaseIdentity.pr!==pr.number||releaseIdentity.baseSha!==pr.base.sha||releaseIdentity.headSha!==run.head_sha||releaseIdentity.mergeSha!==pr.merge_commit_sha||releaseIdentity.mergeTreeSha!==mergedCommit?.tree?.sha||releaseIdentity.sourceRunId!==run.id||releaseIdentity.sourceAttempt!==run.run_attempt||!exactParent(mergedCommit,pr.merge_commit_sha,pr.base.sha)||!exactParent(stableCommit,signerSha,mergedCommit.sha)||new Set([pr.base.sha,run.head_sha,pr.merge_commit_sha,signerSha]).size!==4)fail('current promoted Git-native ancestry');
  return Object.freeze({schema:'mid.promoted-source-lineage.v2',releaseIdentity,sourceWorkflowId,sourceCheckSuiteId:run.check_suite_id,sourceActorId:run.actor.id,sourceTriggeringActorId:run.triggering_actor.id,sourceRunStartedAt:run.run_started_at,sourceRunCompletedAt:completionBound,mergedAt:pr.merged_at,mergedSourceSha:mergedCommit.sha,mergedSourceTreeSha:mergedCommit.tree.sha,eventSha:releaseIdentity.transport.eventSha,promotedTreeSha:stableCommit.tree.sha,sourceHeadMatchesMergedTree:sourceCommit.tree.sha===mergedCommit.tree.sha,testedMergeTreeVerified:false,installerEvidenceVerified:false,reuseAuthorized:false,releaseAuthorized:false});
 }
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
  const releaseIdentity=readStableReleaseIdentity(stableCommit,api);
  const eventSha=stableCommit?.parents?.[0]?.sha;if(!sha(eventSha))fail('missing installer event parent');
  const transport=releaseIdentity?{releaseIdentity}:{packageCommit:api('git/commits/'+eventSha)};
  const main=api('git/ref/heads/main'),stable=api('git/ref/heads/mid-stable');
  const report=inspectProtectedSource({run,pr,jobs,sourceCommit,main,stable},{runId,prNumber,signerSha,now});
  const lineage=inspectPromotedSourceLineage({run,attemptRun,pr,sourceCommit,mergedCommit,stableCommit,...transport},signerSha);
  const identity=jobs.jobs.map(j=>[j.id,j.name,j.run_id,j.run_attempt,j.head_sha,j.workflow_name,j.status,j.conclusion,j.started_at,j.completed_at]).sort((a,b)=>a[0]-b[0]);
  return {report:Object.freeze({...report,schema:'mid.protected-source-observation.v3',lineage}),identity,runIdentity:runFingerprint(run),attemptIdentity:runFingerprint(attemptRun)};
 }
 const first=snapshot(),last=snapshot();
 if(!identical(first,last))fail('run, PR, jobs or protected Stable changed while observing');
 return first.report;
}

function readStableReleaseIdentity(stableCommit,get){
 if(!sha(stableCommit?.tree?.sha))fail('stable tree identity');
 const entry=stableReleaseIdentityEntry(stableCommit,get('git/trees/'+stableCommit.tree.sha+'?recursive=1'));
 return entry?decodeStableReleaseIdentity(stableCommit,entry,get('git/blobs/'+entry.sha)):null;
}
// Disambiguate repeated successful Source runs only through the actual protected
// publisher's signed, immutable dispatch AND merge claims. Never pick latest green.
export async function collectPublisherBoundSource({pr,packageSha,eventSha,releaseIdentity,get}){
 const bot=u=>u?.id===333327823&&u.login==='mid-release-bot-meteomartini[bot]'&&u.type==='Bot';
 const digest=(kind,b)=>createHash(kind).update(b).digest('hex');
 if(releaseIdentity){validateReleaseIdentity(releaseIdentity);if(releaseIdentity.transport.kind!=='git-tree-v2'||eventSha!==releaseIdentity.mergeSha||packageSha!==undefined)fail('publisher native identity');}
 const scope={kind:'installer-dispatch',pr:pr.number,version:'0.0.0.0',epochSha:pr.base.sha,baseSha:releaseIdentity?pr.base.sha:pr.merge_commit_sha,headSha:releaseIdentity?eventSha:packageSha,round:0};
 const readClaim=async(ref,parent)=>{
  const r=await get('git/ref/'+ref.slice(5));
  if(r?.ref!==ref||r.object?.type!=='commit'||!sha(r.object.sha))fail('publisher claim ref');
  const c=await get('commits/'+r.object.sha),v=c?.commit?.verification;
  if(c?.sha!==r.object.sha||!bot(c.author)||v?.verified!==true||v.reason!=='valid'||c.parents?.length!==1||c.parents[0].sha!==parent||c.files?.length!==1||c.files[0].filename!=='.mid/cd-claim.json'||!['added','modified'].includes(c.files[0].status)||!sha(c.files[0].sha)||!canonicalUtc(c.commit.author?.date))fail('publisher claim provenance');
  const f=await get('git/blobs/'+c.files[0].sha);
  if(f?.sha!==c.files[0].sha||f.encoding!=='base64'||!number(f.size)||f.size>8192||typeof f.content!=='string'||f.content.length>12288)fail('publisher claim blob');
  const encoded=f.content.replace(/\r?\n/g,''),bytes=Buffer.from(encoded,'base64');
  if(bytes.length!==f.size||bytes.toString('base64')!==encoded||digest('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes]))!==f.sha||c.commit.message!=='MID CD claim '+digest('sha256',bytes))fail('publisher claim digest');
  let record;try{record=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{fail('publisher claim encoding')}
  const identity=claimIdentity(record.scope);
  const expected={schema:'mid.atomic-claim-record.v2',repository:REPO,...identity,owner:record.owner,actionAuthorized:false,releaseAuthorized:false};
  if(identity.ref!==ref||JSON.stringify(expected,null,2)+'\n'!==bytes.toString('utf8'))fail('publisher claim record');
  return {record,sha:c.sha,time:c.commit.author.date};
 };
 // Exact active policy pins protect both create-only provenance and immutability.
 const policy=async()=>{if(!claimPolicyMatchesSnapshot(await get('rulesets/28565059'),await get('rulesets/28564924')))fail('publisher claim policy')};
 await policy();
 const dispatch=await readClaim(claimIdentity(scope).ref,pr.merge_commit_sha),s=dispatch.record.scope;
 if(s.kind!==scope.kind||s.pr!==scope.pr||s.epochSha!==scope.epochSha||s.baseSha!==scope.baseSha||s.headSha!==scope.headSha||s.round!==0)fail('publisher dispatch scope');
 const recovering=Boolean(releaseIdentity?.transport?.recovery);
 const owner=(recovering?/^native-recovery-dispatch:([1-9][0-9]{0,14}):([1]):([1-9][0-9]{0,14})$/:/^installer-dispatch:([1-9][0-9]{0,14}):([1-3]):([1-9][0-9]{0,14})$/).exec(dispatch.record.owner??'');
 if(!owner||!owner.slice(1).every(x=>number(Number(x))))fail('publisher dispatch owner');
 const [,pubId,pubAttempt,sourceId]=owner.map((x,i)=>i?Number(x):x),publisher=await get('actions/runs/'+pubId);
 const own=r=>r?.id===REPO_ID&&r.full_name===REPO;
 let authority=null;
 if(recovering){
  authority=await verifyNativeRecoveryAuthority({identity:releaseIdentity,get});
  if(pubId!==authority.rootRunId||pubAttempt!==1||sourceId!==releaseIdentity.sourceRunId||publisher.status!=='completed'||publisher.conclusion!=='success')fail('recovery publisher identity');
 }else if(publisher?.id!==pubId||publisher.run_attempt!==pubAttempt||publisher.workflow_id!==358777143||publisher.path!=='.github/workflows/agent-source-release.yml'||publisher.event!=='workflow_run'||publisher.head_branch!=='main'||publisher.head_sha!==pr.base.sha||publisher.status!=='completed'||!['success','failure'].includes(publisher.conclusion)||!own(publisher.repository)||!own(publisher.head_repository)||!canonicalUtc(publisher.run_started_at)||!canonicalUtc(publisher.updated_at))fail('publisher run identity');
 if(!canonicalUtc(publisher.run_started_at)||!canonicalUtc(publisher.updated_at))fail('publisher run time');
 const mergeScope={kind:'source-merge',pr:s.pr,version:s.version,epochSha:s.epochSha,baseSha:pr.base.sha,headSha:pr.head.sha,round:0};
 const merge=await readClaim(claimIdentity(mergeScope).ref,pr.base.sha);
 const consumed=recovering&&isConsumedSourceRecovery(releaseIdentity);
 const expectedMergeOwner=consumed?'source-bot:'+authority.sourcePublisherId+':'+authority.sourcePublisherAttempt:(recovering?'native-recovery-source:':'source-bot:')+pubId+':'+pubAttempt;
 if(JSON.stringify(merge.record.scope)!==JSON.stringify(claimIdentity(mergeScope).scope)||merge.record.owner!==expectedMergeOwner)fail('publisher merge scope');
 // A consumed claim remains owned by its original failed Source attempt.
 // The personally approved root is a distinct, later merge/dispatch actor.
 const times=consumed?[authority.sourcePublisherStartedAt,merge.time,authority.sourcePublisherUpdatedAt,authority.rootStartedAt,pr.merged_at,dispatch.time,authority.rootUpdatedAt]:[publisher.run_started_at,merge.time,pr.merged_at,dispatch.time,publisher.updated_at];
 if(!times.every(canonicalUtc)||times.some((t,i)=>i>0&&Date.parse(t)<Date.parse(times[i-1])))fail('publisher claim chronology');
 await policy();
 return {sourceRunId:sourceId,publisherRunId:pubId,publisherAttempt:pubAttempt,sourceClaimSha:merge.sha,dispatchClaimSha:dispatch.sha,sourceClaimedAt:merge.time};
}

export async function resolvePromotionSource({event,signerSha,version,get,closePredecessor,inspectInstaller}){
 const own=v=>v?.id===REPO_ID&&v?.full_name===REPO;
 const run=event?.workflow_run;
 if(!own(event?.repository)||!own(run?.repository)||!own(run?.head_repository)||!number(run?.id)||!number(run?.run_attempt)||run.workflow_id!==315863138||run.path!=='.github/workflows/install-mid.yml'||run.event!=='workflow_dispatch'||run.head_branch!=='main'||run.status!=='completed'||run.conclusion!=='success'||!sha(run.head_sha)||!sha(signerSha)||run.head_sha===signerSha||typeof version!=='string'||!/^(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}$/.test(version))fail('foreign or unsuccessful promotion event');
 const closure=async()=>{
  const result=await closePredecessor({baseSha:signerSha,version,get,inspectInstaller});
  if(result?.state!=='PREDECESSOR_CATALOG_CLOSURE_OBSERVED'||result.baseSha!==signerSha||result.version!==version||(result.eventSha??result.packageSha)!==run.head_sha||result.installerRunId!==run.id||result.installerAttempt!==run.run_attempt||result.releaseAuthorized!==false||result.writeAuthorized!==false)fail('current installer/catalogue not independently confirmed');
  return result;
 };
 const before=await closure();
 const getSource=async()=>{
  const pkg=await get('git/commits/'+run.head_sha);
  if(pkg?.sha!==run.head_sha||!sha(pkg.tree?.sha)||!Array.isArray(pkg.parents)||pkg.parents.length!==1||!sha(pkg.parents[0]?.sha))fail('package parent identity');
  const native=before.releaseIdentity;
  if(native&&(native.transport.kind!=='git-tree-v2'||native.mergeSha!==run.head_sha||native.mergeTreeSha!==pkg.tree.sha))fail('native merge identity');
  const mergeSha=native?run.head_sha:pkg.parents[0].sha,associated=await get('commits/'+mergeSha+'/pulls?per_page=100&page=1');
  if(!Array.isArray(associated)||associated.length!==1||!number(associated[0]?.number))fail('ambiguous merged PR association');
  const pr=await get('pulls/'+associated[0].number),a=associated[0];
  if(pr?.number!==a.number||a.merge_commit_sha!==mergeSha||a.head?.sha!==pr.head?.sha||a.base?.sha!==pr.base?.sha||pr.merge_commit_sha!==mergeSha||pr.state!=='closed'||pr.merged!==true||pr.draft!==false||!sha(pr.head?.sha)||!sha(pr.base?.sha)||!own(pr.head?.repo)||!own(pr.base?.repo)||pr.base?.ref!=='main'||!isTrustedAttestedBranch(pr.head?.ref,pr)||!canonicalUtc(pr.merged_at))fail('untrusted merged PR');
  const list=await get('actions/runs?head_sha='+pr.head.sha+'&per_page=100');
  if(!number(list?.total_count)||list.total_count>=100||!Array.isArray(list.workflow_runs)||list.workflow_runs.length!==list.total_count||list.workflow_runs.some(v=>!number(v?.id)||v.head_sha!==pr.head.sha)||new Set(list.workflow_runs.map(v=>v.id)).size!==list.total_count)fail('incomplete Source run inventory');
  const candidates=list.workflow_runs.filter(v=>v.workflow_id===358449552||v.path===SOURCE_WORKFLOW);
  if(candidates.some(v=>v.workflow_id!==358449552||v.path!==SOURCE_WORKFLOW||v.event!=='pull_request'||v.head_branch!==pr.head.ref||!own(v.repository)||!own(v.head_repository)||!number(v.run_attempt)))fail('foreign Source run');
  const success=candidates.filter(v=>v.status==='completed'&&v.conclusion==='success');
  if(!success.length||success.some(v=>!canonicalUtc(v.updated_at)||Date.parse(v.updated_at)>Date.parse(pr.merged_at)))fail('missing, ambiguous or late Source success');
  let selected=success[0],sourceSelection;
  if(success.length>1||native){
   sourceSelection=await collectPublisherBoundSource({pr,...(native?{eventSha:run.head_sha,releaseIdentity:native}:{packageSha:run.head_sha}),get});
   const exact=success.filter(v=>v.id===sourceSelection.sourceRunId);
   if(exact.length!==1||(native&&(exact[0].id!==native.sourceRunId||exact[0].run_attempt!==native.sourceAttempt))||Date.parse(exact[0].updated_at)>Date.parse(sourceSelection.sourceClaimedAt))fail('publisher Source association');
   selected=exact[0];
  }
  return {runId:selected.id,sourceAttempt:selected.run_attempt,prNumber:pr.number,sourceSha:pr.head.sha,originalBaseSha:pr.base.sha,mergeSha,...(native?{releaseIdentity:native,eventTree:pkg.tree.sha}:{packageTree:pkg.tree.sha}),mergedAt:pr.merged_at,...(sourceSelection?{sourceSelection}:{})};
 };
 const first=await getSource(),second=await getSource(),after=await closure();
 if(!identical(first,second)||!identical(before,after))fail('promotion/source readback changed');
 return Object.freeze({...first,trigger:Object.freeze({schema:first.releaseIdentity?'mid.protected-promotion-trigger.v2':'mid.protected-promotion-trigger.v1',installerRunId:run.id,installerAttempt:run.run_attempt,...(first.releaseIdentity?{eventSha:run.head_sha,releaseIdentity:first.releaseIdentity}:{packageSha:run.head_sha}),stableSha:signerSha,sourceAttempt:first.sourceAttempt})});
}

export async function resolveProtectedSourceRequest(e=process.env,invoke=execFileSync,load=readFileSync){
 if(e.GITHUB_ACTIONS!=='true'||e.GITHUB_REPOSITORY!==REPO||e.GITHUB_REF!=='refs/heads/main'||e.GITHUB_REF_PROTECTED!=='true'||!sha(e.GITHUB_SHA)||!['workflow_dispatch','workflow_run'].includes(e.GITHUB_EVENT_NAME))fail('not on protected main via authorized trigger');
 if(e.GITHUB_EVENT_NAME==='workflow_dispatch'){
  if(!/^[1-9][0-9]{0,14}$/.test(e.MID_SOURCE_RUN_ID||'')||!/^[1-9][0-9]{0,6}$/.test(e.MID_SOURCE_PR_NUMBER||''))fail('unsafe dispatch input');
  return Object.freeze({runId:Number(e.MID_SOURCE_RUN_ID),prNumber:Number(e.MID_SOURCE_PR_NUMBER),trigger:null});
 }
 if(e.MID_SOURCE_RUN_ID||e.MID_SOURCE_PR_NUMBER||!path.isAbsolute(e.GITHUB_EVENT_PATH||'')||e.GITHUB_WORKFLOW_SHA!==e.GITHUB_SHA||invoke('git',['rev-parse','HEAD'],{encoding:'utf8',timeout:10000}).trim()!==e.GITHUB_SHA)fail('unsafe promotion host input');
 const eventBytes=load(e.GITHUB_EVENT_PATH,'utf8');
 if(typeof eventBytes!=='string'||eventBytes.length>4194304)fail('invalid event size');
 const [pkg,baseline,contracts]=['package.json','MID_BASELINE.json','contracts/index.json'].map(f=>JSON.parse(load(f,'utf8')));
 const version=pkg.version;
 if(version!==baseline.version||version!==baseline.releaseVersion||version!==contracts.releaseVersion||!load('MID_SOURCE_OF_TRUTH.md','utf8').startsWith('# MID v'+version+' '))fail('version mirror drift');
 const get=async endpoint=>JSON.parse(invoke('gh',['api','-X','GET','repos/'+REPO+'/'+endpoint],{encoding:'utf8',timeout:20000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}));
 return resolvePromotionSource({event:JSON.parse(eventBytes),signerSha:e.GITHUB_SHA,version,get,closePredecessor:collectClosedPredecessor,inspectInstaller:inspectInstallerJobObservation});
}
export function bindPromotionObservation(report,request){
 if(request.trigger===null)return report;
 if(report.sourceRunId!==request.runId||report.sourcePrNumber!==request.prNumber||report.runAttempt!==request.sourceAttempt||report.sourceSha!==request.sourceSha||report.originalBaseSha!==request.originalBaseSha||report.signerSourceSha!==request.trigger.stableSha||report.lineage?.mergedSourceSha!==request.mergeSha||(request.trigger.schema==='mid.protected-promotion-trigger.v2'?(!identical(report.lineage?.releaseIdentity,request.trigger.releaseIdentity)||report.lineage?.eventSha!==request.trigger.eventSha||report.lineage?.mergedSourceTreeSha!==request.eventTree):(report.lineage?.packageCommitSha!==request.trigger.packageSha||report.lineage?.packageTreeSha!==request.packageTree)))fail('promotion and Source observation mismatch');
 return Object.freeze({...report,schema:'mid.protected-source-observation.v4',promotionTrigger:request.trigger});
}

async function main(){
 const e=process.env;
 if(!path.isAbsolute(e.MID_OBSERVATION_OUTPUT||''))fail('unsafe output path');
 const request=await resolveProtectedSourceRequest(e);
 const report=bindPromotionObservation(observeProtectedSource({runId:request.runId,prNumber:request.prNumber,signerSha:e.GITHUB_SHA}),request);
 if(request.trigger!==null&&!identical(request,await resolveProtectedSourceRequest(e)))fail('promotion changed before signing');
 await writeFile(e.MID_OBSERVATION_OUTPUT,JSON.stringify(report,null,2)+'\n',
  {flag:'wx',mode:0o600});
 console.log('Source PR '+report.sourcePrNumber+', '+report.mandatoryJobs.length+
  ' verified jobs; releaseAuthorized=false; reuseAuthorized=false');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))
 main().catch(e=>{console.error(e?.message||'Protected observation failed');process.exitCode=1});
