import {verifyNativeRecoveryAuthority,recoveryStableSha} from './native-recovery-authority.mjs';
// Explicit native recovery observation. GET-only; never refunds a reservation,
// dispatches, reruns, merges, promotes, or infers release authority from a receipt.
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,isAbsolute} from 'node:path';
import {isDeepStrictEqual as same} from 'node:util';
import {pathToFileURL} from 'node:url';
import {claimIdentity,claimPolicyMatchesSnapshot} from './cd-atomic-claim.mjs';
import {collectPublisherBoundSource} from './protected-source-attestation.mjs';
import {collectStableReleaseIdentity} from './release-reservation-observation.mjs';
import {validateReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';
import {materializeNativeInstallerSource} from './native-installer-source.mjs';
import {createInstallerApi,verifyMergedInstallerPR,installerRunIdentityFailures,isRegisteredNativeInstallerWorkflowBlob,packageVersion} from './mid-installer-dispatch.mjs';
const REPO='MeteoMartini/MID',RID=1305110795,SHA=/^[a-f0-9]{40}$/;
const pos=n=>Number.isSafeInteger(n)&&n>0,own=r=>r?.id===RID&&r.full_name===REPO;
const bot=r=>r?.id===333327823&&r.login==='mid-release-bot-meteomartini[bot]'&&r.type==='Bot';
const fail=s=>{throw Error('MID_NATIVE_OBSERVATION_'+s)};
const keys=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===ks.split(',').sort().join(',');
const deny={releaseAuthorized:false,replayAuthorized:false,writeAuthorized:false,claimAuthorized:false,reuseAuthorized:false,signatureVerified:false,productionChainVerified:false};
// Use the original bounded raw Git materializer, including blob hash, mode and
// complete projection checks. This writes only a new private scratch directory.
function verifyProjection(identity,root){
 if(typeof root!=='string'||!isAbsolute(root))fail('SOURCE_ROOT');
 const temp=mkdtempSync(join(tmpdir(),'mid-native-observation-'));
 try{return materializeNativeInstallerSource({identity,root,target:temp});}
 finally{rmSync(temp,{recursive:true,force:true});}
}
function receiptContext(receipt,identity){
 if(!keys(receipt,'schema,state,runId,eventSha,releaseIdentity,claimRef,claimCommitSha,sourceRunId,publisherRunId,publisherAttempt,releaseAuthorized')||receipt.schema!=='mid.installer-dispatch-receipt.v2'||receipt.state!=='POST_RECEIPT_VALIDATED_READBACK_PENDING'||!same(receipt.releaseIdentity,identity)||receipt.eventSha!==identity.mergeSha||receipt.sourceRunId!==identity.sourceRunId||![receipt.runId,receipt.publisherRunId,receipt.publisherAttempt].every(pos)||receipt.publisherAttempt>3||!SHA.test(receipt.claimCommitSha??'')||receipt.releaseAuthorized!==false)fail('RECEIPT');
 const ref=claimIdentity({kind:'installer-dispatch',pr:identity.pr,version:'0.0.0.0',epochSha:identity.workflowSha,baseSha:identity.baseSha,headSha:identity.mergeSha,round:0}).ref;
 if(receipt.claimRef!==ref)fail('RECEIPT_CLAIM');
 return ref;
}
function inventory(list,receipt,identity){
 const rows=list?.workflow_runs;
 if(!pos(list?.total_count)||list.total_count>=100||!Array.isArray(rows)||rows.length!==list.total_count||rows.length!==1||installerRunIdentityFailures(rows[0],receipt.runId,identity.mergeSha).length)fail('INVENTORY');
 return rows[0];
}
function jobInventory(list,run){
 const rows=list?.jobs;
 if(!pos(list?.total_count)||list.total_count>=100||!Array.isArray(rows)||rows.length!==list.total_count||new Set(rows.map(j=>j?.id)).size!==rows.length||new Set(rows.map(j=>j?.name)).size!==rows.length||rows.some(j=>!pos(j?.id)||typeof j.name!=='string'||!j.name||j.run_id!==run.id||j.run_attempt!==1||j.head_sha!==run.head_sha||!['queued','in_progress','completed'].includes(j.status)||(j.status==='completed'?!['success','failure','cancelled','skipped','timed_out','action_required','neutral','stale'].includes(j.conclusion):j.conclusion!==null)))fail('JOBS');
 return rows;
}
export async function observeNativeInstallerDispatch({identity,branch,receipt,get,sourceRoot}={}){
 validateReleaseIdentity(identity);
 if(identity.transport.kind!=='git-tree-v2'||identity.workflowSha!==identity.baseSha||!/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/.test(branch??'')||typeof get!=='function')fail('CONTEXT');
 const ref=receiptContext(receipt,identity);
 if(identity.transport.recovery)await verifyNativeRecoveryAuthority({identity,get:async p=>{const r=await get(p);if(r?.status!==200)fail('RECOVERY_READ');return r.data;}});
 const read=async p=>{const r=await get(p);if(r?.status!==200)fail('READ');return r.data};
 const projection=verifyProjection(identity,sourceRoot);
 const baseVersion=packageVersion(await get('contents/package.json?ref='+identity.baseSha));
 const policy=async()=>{if(!claimPolicyMatchesSnapshot(await read('rulesets/28565059'),await read('rulesets/28564924')))fail('POLICY')};
 const snapshot=async()=>{
  const pr=await read('pulls/'+identity.pr);
  verifyMergedInstallerPR(pr,{prNumber:identity.pr,merge:identity.mergeSha,sourceHead:identity.headSha,branch,workflow:identity.baseSha});
  const source=await read('actions/runs/'+identity.sourceRunId);
  if(source.id!==identity.sourceRunId||source.run_attempt!==identity.sourceAttempt||source.workflow_id!==358449552||source.path!=='.github/workflows/chatgpt-pr-gate.yml'||source.event!=='pull_request'||source.status!=='completed'||source.conclusion!=='success'||source.head_sha!==identity.headSha||source.head_branch!==branch||!own(source.repository)||!own(source.head_repository))fail('SOURCE');
  const merge=await read('git/commits/'+identity.mergeSha);
  if(merge.sha!==identity.mergeSha||merge.tree?.sha!==identity.mergeTreeSha||merge.parents?.length!==1||merge.parents[0].sha!==identity.baseSha||merge.message?.split('\n')[0]!=='MID Agent-Release PR #'+identity.pr)fail('MERGE');
  const profile=await read('contents/.github/workflows/install-mid.yml?ref='+identity.mergeSha);
  if(profile?.type!=='file'||profile.path!=='.github/workflows/install-mid.yml'||!isRegisteredNativeInstallerWorkflowBlob(profile.sha))fail('PROFILE');
  const main=await read('branches/main'),stable=await read('branches/mid-stable');
  if(main?.name!=='main'||stable?.name!=='mid-stable'||main.protected!==true||stable.protected!==true||!SHA.test(main.commit?.sha??'')||!SHA.test(stable.commit?.sha??''))fail('REFS');
  let stage='MERGE_OBSERVED';
  if(main.commit.sha===identity.mergeSha){if(stable.commit.sha!==recoveryStableSha(identity))fail('REFS');}
  else{
   if(![recoveryStableSha(identity),main.commit.sha].includes(stable.commit.sha))fail('REFS');
   const installed=await read('git/commits/'+main.commit.sha);
   const record=await collectStableReleaseIdentity(installed,read);
   if(!same(record,identity))fail('INSTALLED_IDENTITY');
   const original=await read('commits/'+main.commit.sha);
   if(original.sha!==main.commit.sha||!bot(original.author)||!bot(original.committer)||original.commit?.message?.split('\n')[0]!=='Install MID v'+identity.version||original.parents?.length!==1||original.parents[0].sha!==identity.mergeSha)fail('INSTALLED_PROVENANCE');
   stage=stable.commit.sha===main.commit.sha?'PROMOTED_REF_OBSERVED':'INSTALLED_REF_OBSERVED';
  }
  const list=await read('actions/workflows/315863138/runs?head_sha='+identity.mergeSha+'&per_page=100');
  const listed=inventory(list,receipt,identity),run=await read('actions/runs/'+receipt.runId);
  const runFacts=r=>[r.id,r.workflow_id,r.path,r.event,r.head_branch,r.head_sha,r.run_attempt,r.repository?.id,r.head_repository?.id,r.actor?.id,r.triggering_actor?.id,r.status,r.conclusion,r.created_at,r.updated_at,r.run_started_at,r.check_suite_id];
  if(installerRunIdentityFailures(run,receipt.runId,identity.mergeSha).length||!same(runFacts(listed),runFacts(run))||!['queued','in_progress','completed'].includes(run.status)||(run.status==='completed'?!['success','failure','cancelled','skipped','timed_out','action_required','neutral','stale'].includes(run.conclusion):run.conclusion!==null))fail('RUN');
  const jobs=await read('actions/runs/'+receipt.runId+'/attempts/1/jobs?per_page=100');
  jobInventory(jobs,run);
  return {pr,source,merge,profile,main,stable,stage,list,run,jobs};
 };
 const before=await snapshot();
 // The original helper independently authenticates both signed immutable claim
 // records, policy, canonical bytes, publisher owner/attempt and chronology.
 const bound=await collectPublisherBoundSource({pr:before.pr,eventSha:identity.mergeSha,releaseIdentity:identity,get:read});
 if(bound.sourceRunId!==identity.sourceRunId||bound.publisherRunId!==receipt.publisherRunId||bound.publisherAttempt!==receipt.publisherAttempt||bound.dispatchClaimSha!==receipt.claimCommitSha)fail('PUBLISHER_BINDING');
 const sourceClaimRef=claimIdentity({kind:'source-merge',pr:identity.pr,version:baseVersion,epochSha:identity.workflowSha,baseSha:identity.baseSha,headSha:identity.headSha,round:0}).ref;
 const claimReadback=async()=>{
  for(const [name,commit] of [[ref,bound.dispatchClaimSha],[sourceClaimRef,bound.sourceClaimSha]]){
   const value=await read('git/ref/'+name.slice(5));if(value.ref!==name||value.object?.type!=='commit'||value.object.sha!==commit)fail('CLAIM_DRIFT');
  }
 };
 const after=await snapshot();
 if(!same(before,after)||!same(projection,verifyProjection(identity,sourceRoot)))fail('READBACK_DRIFT');
 await policy();
 await claimReadback();
 // PROMOTED_REF_OBSERVED is only a ref/typed-identity observation: it does not
 // assert Worker/Pages gates, catalogue closure, Installer signature or release.
 // Installed commits retain their original bot attribution contract; do not
 // invent a GPG-signature requirement for the existing unsigned git commit lane.
 // Historical evidence, exact receipt matching and a stable read snapshot never
 // grant permission to retry a POST, refund a claim, promote or skip any gate.
 return {schema:'mid.native-installer-observation.v1',state:'OBSERVED_NATIVE_INSTALLER_TRACK_ONLY',deliveryStage:before.stage,runId:receipt.runId,installerAttempt:1,eventSha:identity.mergeSha,releaseIdentity:identity,claimRef:ref,claimCommitSha:bound.dispatchClaimSha,sourceClaimSha:bound.sourceClaimSha,jobCount:before.jobs.total_count,runStatus:before.run.status,runConclusion:before.run.conclusion,receiptMatched:true,receiptOriginalVerified:false,sourceProjectionVerified:true,...deny};
}
// Deliberately narrow wrapper: no arbitrary method/host and no POST adapter.
// Normal observations retain 42 GETs; typed incident recovery needs exactly
// 24 additional authority GETs (two independent six-resource readbacks twice).
export function nativeObservationGet(env,fetchImpl=globalThis.fetch,identity=null){
 if(typeof env?.GH_TOKEN!=='string'||env.GH_TOKEN.length<12)fail('TOKEN');
 const recovery=Boolean(identity?.transport?.recovery);
 if(recovery)validateReleaseIdentity(identity);
 const api=createInstallerApi(env,fetchImpl,{nativeRecoveryReadOnly:recovery});
 return p=>{
  const authority=recovery&&[
   'branches/chatgpt/v0.9.85.562-protected-recovery','rulesets/28641040',
   'actions/runs/'+identity.transport.recovery.rootRunId+'/approvals'
  ].includes(p);
  if(typeof p!=='string'||(!authority&&!/^(?:branches\/(?:main|mid-stable)|pulls\/[1-9]\d*|rulesets\/(?:28565059|28564924)|(?:git\/commits|commits|git\/blobs)\/[a-f0-9]{40}|git\/trees\/[a-f0-9]{40}\?recursive=1|git\/ref\/tags\/mid-cd-claims\/(?:installer-dispatch\/[a-f0-9]{64}|v(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}\/[a-f0-9]{64})|contents\/(?:package\.json|\.github\/workflows\/install-mid\.yml)\?ref=[a-f0-9]{40}|actions\/runs\/[1-9]\d*(?:\/attempts\/1\/jobs\?per_page=100)?|actions\/workflows\/315863138\/runs\?head_sha=[a-f0-9]{40}&per_page=100)$/.test(p)))fail('GET_PATH');
  return api('GET',p);
 };
}
export async function runNativeInstallerObservation(input,env=process.env,fetchImpl=globalThis.fetch){
 if(!keys(input,'identity,branch,receipt,sourceRoot'))fail('INPUT');
 return observeNativeInstallerDispatch({...input,get:nativeObservationGet(env,fetchImpl,input.identity)});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{if(process.argv.length!==2)fail('MODE');console.log(JSON.stringify(await runNativeInstallerObservation(JSON.parse(process.env.MID_NATIVE_INSTALLER_OBSERVATION??''))));}
 catch(e){console.error(/^MID_(?:NATIVE_OBSERVATION|NATIVE_INSTALLER_SOURCE|RELEASE_IDENTITY_V2)_[A-Z_]+$/.test(e?.message??'')?e.message:'MID_NATIVE_OBSERVATION_UNVERIFIED');process.exitCode=1;}
}
