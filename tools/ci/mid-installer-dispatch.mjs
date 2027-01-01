#!/usr/bin/env node
// Trusted publisher checkout only. One POST per immutable package reservation.
// A receipt is execution identity, never Installer success or release authority.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {open} from 'node:fs/promises';
import {join} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {acquireAtomicClaim,githubClaimTransport,claimIdentity} from './cd-atomic-claim.mjs';
const REPO='MeteoMartini/MID',RID=1305110795,WID=315863138,BOT='mid-release-bot-meteomartini[bot]',BID=333327823;
const ROOT='https://api.github.com/repos/'+REPO+'/',HTML='https://github.com/'+REPO+'/actions/runs/';
const SHA=/^[a-f0-9]{40}$/,positive=x=>Number.isSafeInteger(x)&&x>0,valid=x=>typeof x==='string'&&SHA.test(x);
const sameRepo=x=>x?.id===RID&&x.full_name===REPO;
const bot=x=>x?.id===BID&&x.login===BOT&&x.type==='Bot';
const fail=reason=>{throw Error('MID_INSTALL_DISPATCH_'+reason)};
export async function persistInstallerReceipt(env,receipt){
 if(typeof env.RUNNER_TEMP!=='string'||!env.RUNNER_TEMP.startsWith('/')||![env.GITHUB_RUN_ID,env.GITHUB_RUN_ATTEMPT].every(x=>/^[1-9][0-9]{0,14}$/.test(x??'')))fail('RECEIPT_PATH');
 const path=join(env.RUNNER_TEMP,`mid-installer-receipt-${env.GITHUB_RUN_ID}-${env.GITHUB_RUN_ATTEMPT}.json`);
 const file=await open(path,'wx',0o600);
 try{await file.writeFile(JSON.stringify(receipt)+'\n');await file.sync()}finally{await file.close()}
 // Persist the directory entry too before allowing the first Run readback.
 const directory=await open(env.RUNNER_TEMP,'r');
 try{await directory.sync()}finally{await directory.close()}
}
// Diagnostic only. Neither a phase file nor its absence proves non-execution.
const PHASES=Object.freeze(["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","RECEIPT_PERSISTED","RUN_OBSERVED","HALT"]);
export async function persistInstallerPhase(env,receipt){
 if(typeof env.RUNNER_TEMP!=='string'||!env.RUNNER_TEMP.startsWith('/')||![env.GITHUB_RUN_ID,env.GITHUB_RUN_ATTEMPT].every(x=>/^[1-9][0-9]{0,14}$/.test(x??''))||!PHASES.includes(receipt?.phase)||receipt.publisherRunId!==Number(env.GITHUB_RUN_ID)||receipt.publisherAttempt!==Number(env.GITHUB_RUN_ATTEMPT)||receipt.releaseAuthorized!==false||receipt.replayAuthorized!==false||receipt.writeAuthorized!==false)fail('PHASE_PATH');
 const path=join(env.RUNNER_TEMP,`mid-installer-phase-${env.GITHUB_RUN_ID}-${env.GITHUB_RUN_ATTEMPT}-${receipt.phase}.json`);
 const file=await open(path,'wx',0o600);
 try{await file.writeFile(JSON.stringify(receipt)+'\n');await file.sync()}finally{await file.close()}
 const directory=await open(env.RUNNER_TEMP,'r');
 try{await directory.sync()}finally{await directory.close()}
}
const SKIP_WORKFLOW_BLOB='e679cb19a517e74ccca7ba57e0008e71b46ba74d';
const SKIP_JOBS=Object.freeze(['Release-ZIP prüfen und immutable Snapshot vorbereiten','Vollständig geprüften Release sammeln und committen','Geprüften MID-Worker sicher automatisch veröffentlichen','GitHub-Pages-Artefakt parallel vorbereiten','MID auf GitHub Pages veröffentlichen · Versuch 1','Pages-Retry abkühlen · 1','MID auf GitHub Pages veröffentlichen · Versuch 2','Pages-Retry abkühlen · 2','MID auf GitHub Pages veröffentlichen · Versuch 3','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren','Release-Core, Build, Audit und iOS prüfen','Release-Heavy · ${{ matrix.shard }} · ${{ matrix.map_group }}','Release-Core-Regression · ${{ matrix.shard }}']);
const SIGNED_SKIP_WORKFLOW_BLOB='93ec7e7157a9ad98f0505f54ba2bd56f07267461';
// #1111: exact setup-node 7.2.0 pin-only successor; identical signed job graph.
const SIGNED_NODE_720_SKIP_WORKFLOW_BLOB='dc4cb28eda0c2bd579f5562b44d387c9f7e518f2';
// .594: bounded finalizer status-lag retry only; identical signed job graph.
const SIGNED_PROMOTION_RETRY_WORKFLOW_BLOB='f19bca35799d1b7402153fccde7c0e74f6fbb18f';
// Merge-reviewed native workflow staged for the next protected source release.
// Registration verifies inert bot pushes only; it grants no native activation.
const SIGNED_NATIVE_INSTALLER_WORKFLOW_BLOB='be39a205c29eef23481544b38c9b2534be924955';
// #1111 native successor: only six exact setup-node 7.1.0 -> 7.2.0 pins.
// Preregister before changing workflow bytes; preserve historical observation.
const SIGNED_NATIVE_NODE_720_INSTALLER_WORKFLOW_BLOB='276f70cdf8e02c58b58a34c70200ca8b162cfeaf';
// A+C+D: exact reviewed mode-gated data omission and old-client proxy acceptance.
// Same complete signed job graph; registration is not data-plane activation.
const SIGNED_NATIVE_INDEPENDENT_DATA_WORKFLOW_BLOB='579a89bc1d9c3ef133d59033ca62c35a8fef5655';
// Exactly six already-qualified setup-node 7.2.0 substitutions, no other delta.
const SIGNED_NATIVE_INDEPENDENT_DATA_NODE_720_BLOB='82a850599d9645d89a7b622220000626d54f96a0';
// Exact cutover ordering/independent rollback profile; staged before activation.
const SIGNED_NATIVE_DATA_CUTOVER_WORKFLOW_BLOB='a62623978b539c9ae1caf5cbb686459a0a1ce698';
const SIGNED_NATIVE_WORKER_VISIBILITY_BLOB='a241273f6ec08b3d69c0efcc4c74813ed4f87379';
const SIGNED_NATIVE_BROWSER_ISOLATION_BLOB='af9cd95a2f5129c87533405a05ff2f97777abeb6';
// #1065: only the six Node 22.23.5 -> 24.24.0 pins; inert until that exact file is promoted.
const SIGNED_NATIVE_NODE_24_BLOB='6f77e77abc21cdae52cba4e5836bb6e524c80a02';
// #1513: exact predecessor-only finalizer readback; signed job graph unchanged.
const SIGNED_NATIVE_FINALIZER_READBACK_BLOB='7850a4e01dbdaf71fb20a779fa582e068285763b';
// #1561: exact read-only previous-version binding before zero-percent Worker staging; signed job graph unchanged.
const SIGNED_NATIVE_WORKER_EDGE_PROPAGATION_BLOB='5becf12e420556d2713c3d922cdbf2caedebe5a8';
export const isRegisteredNativeInstallerWorkflowBlob=blob=>blob===SIGNED_NATIVE_WORKER_EDGE_PROPAGATION_BLOB||blob===SIGNED_NATIVE_FINALIZER_READBACK_BLOB||blob===SIGNED_NATIVE_NODE_24_BLOB||blob===SIGNED_NATIVE_BROWSER_ISOLATION_BLOB||blob===SIGNED_NATIVE_WORKER_VISIBILITY_BLOB||blob===SIGNED_NATIVE_DATA_CUTOVER_WORKFLOW_BLOB||blob===SIGNED_NATIVE_INSTALLER_WORKFLOW_BLOB||blob===SIGNED_NATIVE_NODE_720_INSTALLER_WORKFLOW_BLOB||blob===SIGNED_NATIVE_INDEPENDENT_DATA_WORKFLOW_BLOB||blob===SIGNED_NATIVE_INDEPENDENT_DATA_NODE_720_BLOB;
const SIGNED_SKIP_JOBS=Object.freeze([...SKIP_JOBS,'Installer-Build unabhängig prüfen und signieren']);
// Exact immutable workflow identity selects one complete profile, not a union.
export function installerInertJobNames(blob){
 if(blob===SKIP_WORKFLOW_BLOB)return SKIP_JOBS;
 if(blob===SIGNED_SKIP_WORKFLOW_BLOB||blob===SIGNED_NODE_720_SKIP_WORKFLOW_BLOB||blob===SIGNED_PROMOTION_RETRY_WORKFLOW_BLOB||isRegisteredNativeInstallerWorkflowBlob(blob))return SIGNED_SKIP_JOBS;
 return null;
}
function exactBotPushIdentity(r,zip){return positive(r?.id)&&r.workflow_id===WID&&r.path==='.github/workflows/install-mid.yml'&&r.event==='push'&&r.head_branch==='main'&&r.head_sha===zip&&sameRepo(r.repository)&&sameRepo(r.head_repository)&&bot(r.actor)&&bot(r.triggering_actor)&&r.run_attempt===1}
function exactBotPushSkip(r,zip){return exactBotPushIdentity(r,zip)&&r.status==='completed'&&r.conclusion==='skipped'}
function pendingBotPush(r,zip){return exactBotPushIdentity(r,zip)&&['queued','in_progress','requested','waiting','pending'].includes(r.status)&&r.conclusion===null}
export async function requireEmptyOrInertInventory(inventory,zip,read,{allowPending=false}={}){
 if(!Array.isArray(inventory?.workflow_runs)||inventory.total_count!==inventory.workflow_runs.length||inventory.total_count>1)fail('EXISTING_OR_UNKNOWN_RUN');
 if(inventory.total_count===0)return true;
 const r=inventory.workflow_runs[0];if(!exactBotPushSkip(r,zip)&&!(allowPending&&pendingBotPush(r,zip)))fail('EXISTING_OR_UNKNOWN_RUN');
 const file=await read('contents/.github/workflows/install-mid.yml?ref='+zip);
 const skipJobs=installerInertJobNames(file?.sha);
 if(file?.type!=='file'||file.path!=='.github/workflows/install-mid.yml'||!skipJobs)fail('EXISTING_OR_UNKNOWN_RUN');
 const actual=await read('actions/runs/'+r.id);if(actual?.id!==r.id||(!exactBotPushSkip(actual,zip)&&!(allowPending&&pendingBotPush(actual,zip))))fail('EXISTING_OR_UNKNOWN_RUN');
 const jobs=await read('actions/runs/'+r.id+'/attempts/1/jobs?per_page=100');
 if(!Array.isArray(jobs?.jobs)||jobs.total_count!==jobs.jobs.length||jobs.jobs.length>skipJobs.length||(!allowPending&&jobs.jobs.length!==skipJobs.length))fail('EXISTING_OR_UNKNOWN_RUN');
 const names=new Set(),ids=new Set();for(const j of jobs.jobs){if(!positive(j.id)||ids.has(j.id)||names.has(j.name)||!skipJobs.includes(j.name)||j.run_id!==r.id||j.run_attempt!==1||!((j.status==='completed'&&j.conclusion==='skipped')||(allowPending&&['queued','in_progress','requested','waiting','pending'].includes(j.status)&&j.conclusion===null))||!Array.isArray(j.steps)||j.steps.length!==0)fail('EXISTING_OR_UNKNOWN_RUN');ids.add(j.id);names.add(j.name)}
 return exactBotPushSkip(r,zip)&&exactBotPushSkip(actual,zip)&&jobs.jobs.length===skipJobs.length&&jobs.jobs.every(j=>j.status==='completed'&&j.conclusion==='skipped');
}
// Verify the GitHub Contents envelope and Git object, not just its encoded length.
export function packageVersion(response){
 const d=response?.data;
 if(response?.status!==200||d?.type!=='file'||d.path!=='package.json'||d.encoding!=='base64'||!valid(d.sha)||!positive(d.size)||d.size>131072||typeof d.content!=='string'||d.content.length>196608)fail('VERSION');
 const encoded=d.content.replace(/\r?\n/g,'');
 if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)||encoded.length!==4*Math.ceil(d.size/3))fail('VERSION');
 const bytes=Buffer.from(encoded,'base64');
 if(bytes.length!==d.size||bytes.toString('base64')!==encoded||createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')!==d.sha)fail('VERSION');
 let version;try{version=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)).version}catch{fail('VERSION')}
 if(typeof version!=='string'||! /^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){3}$/.test(version)||version.split('.').some(x=>!Number.isSafeInteger(Number(x))))fail('VERSION');
 return version;
}
export function dispatchReceiptId(response){
 const d=response?.data,id=d?.workflow_run_id;
 if(response?.status!==200||!positive(id)||d.run_url!==ROOT+'actions/runs/'+id||d.html_url!==HTML+id)fail('RECEIPT_UNVERIFIED');
 return id;
}
export function installerRunIdentityFailures(r,id,packageSha){
 const checks={ID:r?.id===id,WORKFLOW:r?.workflow_id===WID,PATH:r?.path==='.github/workflows/install-mid.yml',EVENT:r?.event==='workflow_dispatch',BRANCH:r?.head_branch==='main',SHA:r?.head_sha===packageSha,REPO:sameRepo(r?.repository),HEAD_REPO:sameRepo(r?.head_repository),ACTOR:bot(r?.actor),TRIGGERING_ACTOR:bot(r?.triggering_actor),ATTEMPT:r?.run_attempt===1};
 return Object.keys(checks).filter(key=>!checks[key]);
}
export function exactInstallerRun(r,id,packageSha){return installerRunIdentityFailures(r,id,packageSha).length===0}
// Only incomplete auxiliary metadata may settle after a receipt-bound POST.
// Complete foreign values, changed SHA/attempt or missing core identity halt
// immediately. Acceptance still requires the unchanged FULL exact predicate.
export function installerRunMetadataPending(r,id,packageSha){
 const partial=(value,expected)=>value==null||(typeof value==='object'&&!Array.isArray(value)&&Object.entries(expected).every(([key,want])=>value[key]==null||value[key]===want));
 return r?.id===id&&r.workflow_id===WID&&r.path==='.github/workflows/install-mid.yml'&&r.event==='workflow_dispatch'&&r.head_branch==='main'&&r.head_sha===packageSha&&sameRepo(r.repository)&&
  partial(r.head_repository,{id:RID,full_name:REPO})&&partial(r.actor,{id:BID,login:BOT,type:'Bot'})&&partial(r.triggering_actor,{id:BID,login:BOT,type:'Bot'})&&(r.run_attempt==null||r.run_attempt===1);
}
export function verifyMergedInstallerPR(pr,{prNumber,merge,sourceHead,branch,workflow}){
 const checks={NUMBER:pr?.number===prNumber,STATE:pr?.state==='closed',MERGED:pr?.merged===true,DRAFT:pr?.draft===false,BOT:bot(pr?.merged_by),MERGE_SHA:pr?.merge_commit_sha===merge,HEAD_SHA:pr?.head?.sha===sourceHead,HEAD_BRANCH:pr?.head?.ref===branch,HEAD_REPO:sameRepo(pr?.head?.repo),BASE_SHA:pr?.base?.sha===workflow,BASE_BRANCH:pr?.base?.ref==='main',BASE_REPO:sameRepo(pr?.base?.repo)};
 const failed=Object.keys(checks).filter(key=>!checks[key]);
 // Only predicate names leave this boundary, never response bodies or tokens.
 if(failed.length)fail('PR_'+failed.join('_'));
}
export async function readMergedInstallerPR({read,prNumber,merge,sourceHead,branch,workflow,pause=async()=>{},budget={remaining:2}}){
 if(!Number.isSafeInteger(budget?.remaining)||budget.remaining<0||budget.remaining>2)fail('PR_VISIBILITY_BUDGET');
 for(let attempt=0;attempt<3;attempt++){
  const pr=await read('pulls/'+prNumber);
  try{verifyMergedInstallerPR(pr,{prNumber,merge,sourceHead,branch,workflow});return pr}
  catch(error){
   const identity=pr?.number===prNumber&&pr?.draft===false&&pr?.head?.sha===sourceHead&&pr?.head?.ref===branch&&sameRepo(pr?.head?.repo)&&pr?.base?.sha===workflow&&pr?.base?.ref==='main'&&sameRepo(pr?.base?.repo);
   const transitional=(pr?.state==='open'||pr?.state==='closed')&&(pr?.merged===false||pr?.merged===null)&&pr?.merged_by===null;
   if(!identity||!transitional||attempt===2||budget.remaining===0)throw error;
   budget.remaining--;
   await pause(attempt+1);
  }
 }
}
async function verifyInstallerLineage({scope,sourceRunId,publisherRunId,publisherAttempt,sourceHead,branch,read,observing=false,pause=async()=>{},budget={remaining:2}}){
 const zip=scope.headSha,merge=scope.baseSha,workflow=scope.epochSha;
  await readMergedInstallerPR({read,prNumber:scope.pr,merge,sourceHead,branch,workflow,pause,budget});
  const source=await read('actions/runs/'+sourceRunId);
  if(source.id!==sourceRunId||source.workflow_id!==358449552||source.path!=='.github/workflows/chatgpt-pr-gate.yml'||source.event!=='pull_request'||source.status!=='completed'||source.conclusion!=='success'||source.head_sha!==sourceHead||source.head_branch!==branch||!sameRepo(source.repository)||!sameRepo(source.head_repository))fail('SOURCE');
  const run=await read('actions/runs/'+publisherRunId);
  if(run.id!==publisherRunId||run.workflow_id!==358777143||run.path!=='.github/workflows/agent-source-release.yml'||run.event!=='workflow_run'||run.head_branch!=='main'||run.head_sha!==workflow||run.run_attempt!==publisherAttempt||(observing?!['queued','in_progress','completed','waiting','requested','pending'].includes(run.status):run.status!=='in_progress')||!sameRepo(run.repository)||!sameRepo(run.head_repository))fail('PUBLISHER');
  const p=await read('commits/'+zip);
  if(p.sha!==zip||p.parents?.length!==1||p.parents[0].sha!==merge||!bot(p.author)||!bot(p.committer)||p.commit?.message!=='Prepare MID agent release from PR #'+scope.pr||p.files?.length!==1||p.files[0].filename!=='MID-professional-replacement.zip'||!['added','modified'].includes(p.files[0].status))fail('PACKAGE');
  const c=await read('git/commits/'+merge);
  if(c.sha!==merge||c.parents?.length!==1||c.parents[0].sha!==workflow||c.message?.split('\n')[0]!=='MID Agent-Release PR #'+scope.pr)fail('MERGE');
  const w=await read('actions/workflows/'+WID);
  if(w.id!==WID||w.path!=='.github/workflows/install-mid.yml'||w.state!=='active')fail('WORKFLOW');
}
// Observation never acquires/refunds a claim and has no mutation dependency.
export async function observeInstallerDispatch({scope,sourceRunId,publisherRunId,publisherAttempt,sourceHead,branch,get,verifyPolicy,claimCommitSha,originalReceipt=null}){
 const identity=claimIdentity(scope);
 if(scope.kind!=='installer-dispatch'||![sourceRunId,publisherRunId,publisherAttempt].every(positive)||publisherAttempt>3||!valid(sourceHead)||!valid(claimCommitSha)||!/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/.test(branch??'')||[get,verifyPolicy].some(f=>typeof f!=='function'))fail('OBSERVATION_SCOPE');
 const read=async path=>{const r=await get(path);if(r?.status!==200)fail('OBSERVATION_READ');return r.data};
 await verifyPolicy();
 const refPath='git/ref/'+identity.ref.slice(5);
 const verifyRef=async()=>{const r=await read(refPath);if(r.ref!==identity.ref||r.object?.type!=='commit'||r.object.sha!==claimCommitSha)fail('OBSERVATION_CLAIM')};
 await verifyRef();
 const commit=await read('git/commits/'+claimCommitSha);
 if(commit.sha!==claimCommitSha||commit.parents?.length!==1||commit.parents[0].sha!==scope.baseSha)fail('OBSERVATION_CLAIM');
 const file=await read('contents/.mid/cd-claim.json?ref='+claimCommitSha);
 if(file.type!=='file'||file.path!=='.mid/cd-claim.json'||file.encoding!=='base64'||!positive(file.size)||file.size>8192||!valid(file.sha)||typeof file.content!=='string'||file.content.length>12288)fail('OBSERVATION_CLAIM');
 const clean=file.content.replace(/\r?\n/g,''),bytes=Buffer.from(clean,'base64');
 if(bytes.length!==file.size||bytes.toString('base64')!==clean||createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')!==file.sha||commit.message!=='MID CD claim '+createHash('sha256').update(bytes).digest('hex'))fail('OBSERVATION_CLAIM');
 const expected={schema:'mid.atomic-claim-record.v2',repository:REPO,...identity,owner:'installer-dispatch:'+publisherRunId+':'+publisherAttempt+':'+sourceRunId,actionAuthorized:false,releaseAuthorized:false};
 if(new TextDecoder('utf-8',{fatal:true}).decode(bytes)!==JSON.stringify(expected,null,2)+'\n')fail('OBSERVATION_CLAIM');
 await verifyInstallerLineage({scope,sourceRunId,publisherRunId,publisherAttempt,sourceHead,branch,read,observing:true});
 const list=await read('actions/workflows/'+WID+'/runs?head_sha='+scope.headSha+'&event=workflow_dispatch&per_page=100');
 if(list.total_count!==1||!Array.isArray(list.workflow_runs)||list.workflow_runs.length!==1)fail('OBSERVATION_INVENTORY');
 const run=list.workflow_runs[0];if(!positive(run?.id)||!exactInstallerRun(run,run.id,scope.headSha))fail('OBSERVATION_IDENTITY');
 const detail=await read('actions/runs/'+run.id);if(!exactInstallerRun(detail,run.id,scope.headSha)||detail.status!==run.status||detail.conclusion!==run.conclusion)fail('OBSERVATION_IDENTITY');
 if(originalReceipt!==null){const want={schema:'mid.installer-dispatch-receipt.v1',state:'POST_RECEIPT_VALIDATED_READBACK_PENDING',runId:run.id,packageSha:scope.headSha,claimRef:identity.ref,claimCommitSha,sourceRunId,publisherRunId,publisherAttempt,releaseAuthorized:false};if(!isDeepStrictEqual(originalReceipt,want))fail('OBSERVATION_RECEIPT_CONFLICT')}
 await verifyPolicy();await verifyRef();
 return {schema:'mid.installer-dispatch-observation.v1',state:'OBSERVED_INSTALLER_RUN_ONLY',runId:run.id,packageSha:scope.headSha,claimRef:identity.ref,claimCommitSha,receiptOriginalVerified:false,receiptMatched:originalReceipt!==null,releaseAuthorized:false,replayAuthorized:false};
}
export async function dispatchInstallerOnce({scope,sourceRunId,publisherRunId,publisherAttempt,sourceHead,branch,get,acquire,verifyClaim,post,recordReceipt,recordPhase=async()=>{},pause=async()=>{}}){
 const identity=claimIdentity(scope);
 if(scope.kind!=='installer-dispatch'||![sourceRunId,publisherRunId,publisherAttempt].every(positive)||publisherAttempt>3||!valid(sourceHead)||!/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/.test(branch??'')||[get,acquire,verifyClaim,post,recordReceipt,recordPhase,pause].some(f=>typeof f!=='function'))fail('SCOPE');
 const zip=scope.headSha,merge=scope.baseSha,workflow=scope.epochSha;
 const budget={remaining:2},inventoryBudget={remaining:4},immutableWorkflowPath='contents/.github/workflows/install-mid.yml?ref='+zip;
 let verifiedWorkflowFile;
 const read=async path=>{
  if(path===immutableWorkflowPath&&verifiedWorkflowFile)return structuredClone(verifiedWorkflowFile);
  const r=await get(path);if(r?.status!==200)fail('READBACK');
  if(path===immutableWorkflowPath&&r.data?.type==='file'&&r.data.path==='.github/workflows/install-mid.yml'&&installerInertJobNames(r.data.sha)!==null)verifiedWorkflowFile=structuredClone(r.data);
  return r.data;
 };
 const fence=async()=>{
  await verifyInstallerLineage({scope,sourceRunId,publisherRunId,publisherAttempt,sourceHead,branch,read,pause,budget});
  // Only GET visibility settling. A known pending push never grants dispatch.
  // The shared four-pause budget covers BOTH fences; no POST/claim retry.
  for(;;){
   const inventory=await read('actions/workflows/'+WID+'/runs?head_sha='+zip+'&per_page=100');
   if(await requireEmptyOrInertInventory(inventory,zip,read,{allowPending:true}))break;
   if(inventoryBudget.remaining===0)fail('INERT_VISIBILITY_EXHAUSTED');
   await pause(5-inventoryBudget.remaining--);
  }
  const main=await read('branches/main'),stable=await read('branches/mid-stable');
  if(main?.protected!==true||stable?.protected!==true||main.commit?.sha!==zip||stable.commit?.sha!==workflow)fail('REF_DRIFT');
 };
 let lastAcknowledgedPhase=null,claimCommitSha=null,installerRunId=null;
 const checkpoint=async(phase,reason=null)=>{
  await recordPhase({schema:'mid.installer-dispatch-phase.v1',repository:REPO,repositoryId:RID,pr:scope.pr,version:scope.version,workflowSha:workflow,mergeSha:merge,packageSha:zip,sourceHead,sourceRunId,publisherRunId,publisherAttempt,claimRef:identity.ref,claimCommitSha,installerRunId,phase,lastAcknowledgedPhase,reason,writeAuthorized:false,replayAuthorized:false,releaseAuthorized:false});
  lastAcknowledgedPhase=phase;
 };
 try{
 await checkpoint('STARTED');
 await fence();
 await checkpoint('CLAIM_INTENT');
 const claim=await acquire(scope,'installer-dispatch:'+publisherRunId+':'+publisherAttempt+':'+sourceRunId);
 if(!claim?.acquired||claim.ref!==claimIdentity(scope).ref||!valid(claim.commitSha))fail('CLAIM_HOLD');
 await verifyClaim(claim);
 claimCommitSha=claim.commitSha;
 await checkpoint('CLAIM_VERIFIED');
 // Record intent BEFORE the final fence: never insert disk I/O between fence and POST.
 await checkpoint('FINAL_FENCE_AND_POST_INTENT');
 await fence();
 // No retry after any POST outcome. Even absent inventory cannot refund a claim.
 let result;try{result=await post('actions/workflows/'+WID+'/dispatches',{ref:'main',inputs:{expected_package_sha:zip}})}catch{fail('POST_UNKNOWN')}
 const id=dispatchReceiptId(result);
 installerRunId=id;
 await recordReceipt({schema:'mid.installer-dispatch-receipt.v1',state:'POST_RECEIPT_VALIDATED_READBACK_PENDING',runId:id,packageSha:zip,claimRef:claim.ref,claimCommitSha:claim.commitSha,sourceRunId,publisherRunId,publisherAttempt,releaseAuthorized:false});
 await checkpoint('RECEIPT_PERSISTED');
 for(let attempt=1;attempt<=3;attempt++){
  const r=await get('actions/runs/'+id);
  if(r?.status===200){
   if(exactInstallerRun(r.data,id,zip)){await checkpoint('RUN_OBSERVED');return {runId:id,packageSha:zip,claimRef:claim.ref,releaseAuthorized:false}}
   if(attempt===3||!installerRunMetadataPending(r.data,id,zip))fail('RUN_IDENTITY_'+installerRunIdentityFailures(r.data,id,zip).join('_'));
  }else if(r?.status!==404)fail('RUN_READBACK');
  if(attempt<3)await pause(attempt);
 }
 fail('RUN_VISIBILITY_UNKNOWN');
 }catch(error){
  // Never log arbitrary errors, credentials, or raw provider bodies.
  const reason=typeof error?.message==='string'&&/^MID_INSTALL_DISPATCH_[A-Z_]{1,160}$/.test(error.message)?error.message:'MID_INSTALL_DISPATCH_UNVERIFIED';
  try{await checkpoint('HALT',reason)}catch{/* Preserve the original halt; absence is not evidence. */}
  throw error;
 }
}
function nativeScope(env){
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_JOB!=='merge_package_dispatch'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/agent-source-release.yml@refs/heads/main'||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA||env.RELEASE_BOT_SLUG!=='mid-release-bot-meteomartini'||!valid(env.GITHUB_WORKFLOW_SHA)||![env.PR_NUMBER,env.SOURCE_RUN_ID,env.GITHUB_RUN_ID,env.GITHUB_RUN_ATTEMPT].every(x=>/^[1-9][0-9]{0,14}$/.test(x??''))||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12)fail('HOST');
 if(execFileSync('git',['rev-parse','--verify','HEAD'],{encoding:'utf8',timeout:2000,stdio:['ignore','pipe','ignore']}).trim()!==env.GITHUB_WORKFLOW_SHA)fail('CHECKOUT');
}
export function createInstallerApi(env,fetchImpl=globalThis.fetch,{preserveClaim404=false,nativeRecoveryReadOnly=false}={}){
 let count=0;
 const api=async(method,path,body)=>{
  if(nativeRecoveryReadOnly&&method!=='GET')fail('RECOVERY_READ_ONLY');
  if(++count>(nativeRecoveryReadOnly?66:42))fail('REQUEST_LIMIT');
  // 2026-03-10 removes merge_commit_sha from PR responses but supplies the
  // original run identity for dispatch POSTs. Pin only exact PR detail GETs
  // to the supported previous contract; never infer or omit the merge SHA.
  const version=method==='GET'&&/^pulls\/[1-9][0-9]*$/.test(path)?'2022-11-28':'2026-03-10';
  const response=await fetchImpl(ROOT+path,{method,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':version,Authorization:'Bearer '+env.GH_TOKEN,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
  if(response.redirected||response.url!==ROOT+path)fail('RESPONSE_HOST');
  if(response.status===404&&method==='GET'&&!(preserveClaim404&&/^git\/ref\/tags\/mid-cd-claims\/installer-dispatch\/[a-f0-9]{64}$/.test(path)))return {status:404};
  if(!/^application\/(?:json|vnd\.github\+json)(?:\s*;|$)/i.test(response.headers.get('content-type')??''))fail('RESPONSE_TYPE');
  const reader=response.body?.getReader();if(!reader)fail('RESPONSE_BODY');let length=0,text='';const decoder=new TextDecoder('utf-8',{fatal:true});
  try{while(true){const {done,value}=await reader.read();if(done)break;if(!(value instanceof Uint8Array)||(length+=value.length)>4*1024*1024)fail('RESPONSE_LIMIT');text+=decoder.decode(value,{stream:true})}text+=decoder.decode()}finally{try{await reader.cancel()}catch{}reader.releaseLock()}
  return {status:response.status,data:JSON.parse(text)};
 };
 return api;
}
// Q3g preparation only: bounded read-only view over the existing exact-host API.
// Production dispatch and recovery keep the historical status-only GET 404.
const BRIDGE_READ_PATHS=Object.freeze([
 /^branches\/(?:main|mid-stable)$/,
 /^releases\/latest$/,
 /^git\/ref\/tags\/v(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}$/,
 /^git\/ref\/tags\/mid-cd-claims\/installer-dispatch\/[a-f0-9]{64}$/,
 /^git\/commits\/[a-f0-9]{40}$/,
 /^git\/trees\/[a-f0-9]{40}\?recursive=1$/,
 /^git\/blobs\/[a-f0-9]{40}$/,
 /^actions\/runs\?head_sha=[a-f0-9]{40}&per_page=100$/,
 /^actions\/runs\/[1-9]\d*(?:\/attempts\/[1-9]\d*(?:\/jobs\?per_page=100)?)?$/,
 /^actions\/workflows\/315863138(?:\/runs\?head_sha=[a-f0-9]{40}&event=workflow_dispatch&per_page=100)?$/,
 /^contents\/\.mid\/cd-claim\.json\?ref=[a-f0-9]{40}$/,
 /^pulls\/[1-9]\d*$/,
 /^commits\/[a-f0-9]{40}$/
]);
const BRIDGE_POLICY_PATHS=Object.freeze([/^rulesets\/(?:28565059|28564924)$/]);
const BRIDGE_BOOTSTRAP_PATHS=Object.freeze([
 ...BRIDGE_READ_PATHS,...BRIDGE_POLICY_PATHS,
 /^git\/ref\/tags\/mid-cd-claims\/v(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}\/[a-f0-9]{64}$/,
 /^git\/blobs\/[a-f0-9]{40}$/,
 /^contents\/package\.json\?ref=[a-f0-9]{40}$/
]);
function historicalBridgeGet(env,fetchImpl,paths){
 if(typeof env?.GH_TOKEN!=='string'||env.GH_TOKEN.length<12||env.GH_TOKEN.length>4096||/\s/.test(env.GH_TOKEN)||typeof fetchImpl!=='function')fail('BRIDGE_GET_CREDENTIAL');
 const api=createInstallerApi(env,fetchImpl,{preserveClaim404:true});
 return async path=>{
  if(typeof path!=='string'||!paths.some(re=>re.test(path)))fail('BRIDGE_GET_PATH');
  const versionPath=/^git\/ref\/tags\/(?:v((?:0|20[0-9]{2})(?:\.[0-9]+){3})$|mid-cd-claims\/v((?:0|20[0-9]{2})(?:\.[0-9]+){3})\/)/.exec(path);
  if(versionPath&&!(versionPath[1]??versionPath[2]).split('.').every(p=>Number.isSafeInteger(Number(p))))fail('BRIDGE_GET_PATH');
  return api('GET',path);
 };
}
export function createHistoricalBridgeGet(env,fetchImpl=globalThis.fetch){
 return historicalBridgeGet(env,fetchImpl,BRIDGE_READ_PATHS);
}
export function createHistoricalBridgeBootstrapGet(env,fetchImpl=globalThis.fetch){
 return historicalBridgeGet(env,fetchImpl,BRIDGE_BOOTSTRAP_PATHS);
}
export function createHistoricalBridgePolicyGet(env,fetchImpl=globalThis.fetch){
 const get=historicalBridgeGet(env,fetchImpl,BRIDGE_POLICY_PATHS);
 let reads=0;
 return async path=>{
  if(typeof path!=='string'||!BRIDGE_POLICY_PATHS.some(re=>re.test(path)))fail('BRIDGE_GET_PATH');
  if(++reads>8)fail('BRIDGE_POLICY_REQUEST_LIMIT');
  return get(path);
 };
}
export async function runInstallerDispatch(env=process.env,fetchImpl=globalThis.fetch){
 nativeScope(env);
 if(!valid(env.EXPECTED_PACKAGE_SHA)||!valid(env.EXPECTED_MERGE_SHA)||!valid(env.EXPECTED_HEAD_SHA))fail('SCOPE');
 const api=createInstallerApi(env,fetchImpl);
 const get=path=>api('GET',path);
 const pkg=await get('contents/package.json?ref='+env.EXPECTED_PACKAGE_SHA);
 const version=packageVersion(pkg);
 const scope={kind:'installer-dispatch',pr:Number(env.PR_NUMBER),version,epochSha:env.GITHUB_WORKFLOW_SHA,baseSha:env.EXPECTED_MERGE_SHA,headSha:env.EXPECTED_PACKAGE_SHA,round:0};
 const transport=()=>githubClaimTransport({token:env.GH_TOKEN,baseSha:scope.baseSha,fetchImpl});
 return dispatchInstallerOnce({scope,sourceRunId:Number(env.SOURCE_RUN_ID),publisherRunId:Number(env.GITHUB_RUN_ID),publisherAttempt:Number(env.GITHUB_RUN_ATTEMPT),sourceHead:env.EXPECTED_HEAD_SHA,branch:env.EXPECTED_BRANCH,get,
  acquire:(s,owner)=>acquireAtomicClaim({scope:s,owner,...transport()}),
  verifyClaim:async c=>{const t=transport();await t.verifyPolicy();const r=await t.readRef(c.ref);if(r.ref!==c.ref||r.object?.type!=='commit'||r.object.sha!==c.commitSha)fail('CLAIM_READBACK')},
  post:(path,body)=>api('POST',path,body),recordPhase:phase=>persistInstallerPhase(env,phase),recordReceipt:async receipt=>{await persistInstallerReceipt(env,receipt);await new Promise((resolve,reject)=>process.stderr.write(JSON.stringify(receipt)+'\n',error=>error?reject(error):resolve()))},pause:n=>new Promise(r=>setTimeout(r,n*1000))});
}
// Explicit on-demand recovery; this entry point only exposes GET operations.
export async function runInstallerObservation(input,env=process.env,fetchImpl=globalThis.fetch){
 if(!input||typeof input!=='object'||Array.isArray(input)||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12)fail('OBSERVATION_SCOPE');
 claimIdentity(input.scope);
 const api=createInstallerApi(env,fetchImpl);
 const policy=()=>githubClaimTransport({token:env.GH_TOKEN,baseSha:input.scope.baseSha,fetchImpl}).verifyPolicy();
 return observeInstallerDispatch({...input,get:path=>api('GET',path),verifyPolicy:policy});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{if(process.argv.length>3||(process.argv[2]&&process.argv[2]!=='--observe'))fail('MODE');console.log(JSON.stringify(process.argv[2]==='--observe'?await runInstallerObservation(JSON.parse(process.env.MID_INSTALLER_OBSERVATION??'')):await runInstallerDispatch()))}
 catch(error){console.error('::error::'+(/^MID_INSTALL_DISPATCH_[A-Z_]+$/.test(error?.message??'')?error.message:'MID_INSTALL_DISPATCH_UNVERIFIED')+'; no further POST authorized.');process.exitCode=1}
}
