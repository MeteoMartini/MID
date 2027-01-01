import {workerOverrideIncident,pagesWebProofIncident,pagesLogCaptureIncident,pagesFinalizerBaselineIncident,finalizerReadbackIncident} from './native-inventory-recovery.mjs';
import {claimName2Incident,pagesBaseline694Incident,cssCheckpoint666Incident,runStatus663Incident,dispatchHold662Incident,mapBudget656Incident,inventoryIncident,inventory634Incident,inventory649Incident,readInventoryRecoveryPin} from './native-inventory-recovery.mjs';
import {targetCaptureIncident,readTargetCapturePin} from './target-capture-recovery.mjs';
import {signerIncident,readSignerPin} from '../recovery/signer-616-observe.mjs';
import {browserIncident} from './browser-predeploy-recovery.mjs';
import {workerIncident,independentWorkerIncident,independentPagesIncident} from './worker-counterrelease-admission.mjs';
// Typed, incident-scoped binding for the existing owner-approved recovery root.
// A successful read never grants merge, claim, retry, dispatch or release authority.
import {createHash} from 'node:crypto';
import {claimPolicyInstant} from './cd-atomic-claim.mjs';
export const NATIVE_RECOVERY_ROOT='chatgpt/v0.9.85.562-protected-recovery';
export const NATIVE_RECOVERY_MAIN='9fb791352e7b11f89d243f644c3fce8c457f9cf9';
export const NATIVE_COUNTERRELEASE_MAIN='92304ec4639aeeb4c1ac5c98d786df2d330cc9de';
export const NATIVE_607_BASE='a00739ef38c4b976a2eab23265c60161b4d2a430';
export const isConsumedSourceRecovery=identity=>identity?.pr===1181&&identity.version==='0.9.85.607'&&identity.baseSha===NATIVE_607_BASE;
const isSignerCounterrelease=identity=>Number.isSafeInteger(identity?.pr)&&identity.pr>signerIncident.originalPr&&identity.version===signerIncident.version&&identity.baseSha===signerIncident.main;
function matchWorkerIncident(identity){
 if(identity?.pr===workerOverrideIncident.pr&&identity.version===workerOverrideIncident.version&&identity.baseSha===workerOverrideIncident.main)return {...workerOverrideIncident,merge:workerOverrideIncident.installerHead,publisherBranch:'main'};
 if(identity?.pr===pagesWebProofIncident.pr&&identity.version===pagesWebProofIncident.version&&identity.baseSha===pagesWebProofIncident.main)return {...pagesWebProofIncident,merge:pagesWebProofIncident.main};
 if(identity?.pr===pagesLogCaptureIncident.pr&&identity.version===pagesLogCaptureIncident.version&&identity.baseSha===pagesLogCaptureIncident.main)return {...pagesLogCaptureIncident,merge:pagesLogCaptureIncident.main};
 if(identity?.pr===pagesFinalizerBaselineIncident.pr&&identity.version===pagesFinalizerBaselineIncident.version&&identity.baseSha===pagesFinalizerBaselineIncident.main)return {...pagesFinalizerBaselineIncident,merge:pagesFinalizerBaselineIncident.main};
 if(identity?.pr===finalizerReadbackIncident.pr&&identity.version===finalizerReadbackIncident.version&&identity.baseSha===finalizerReadbackIncident.main)return {...finalizerReadbackIncident,merge:finalizerReadbackIncident.installerHead,publisherBranch:'main'};
 if(identity?.pr===claimName2Incident.pr&&identity.version===claimName2Incident.version&&identity.baseSha===claimName2Incident.main)return {...claimName2Incident,merge:claimName2Incident.main,publisherHead:claimName2Incident.stable,publisherBranch:'main'};
 if(identity?.pr===pagesBaseline694Incident.pr&&identity.version===pagesBaseline694Incident.version&&identity.baseSha===pagesBaseline694Incident.main)return {...pagesBaseline694Incident,merge:pagesBaseline694Incident.main,publisherHead:pagesBaseline694Incident.stable,publisherBranch:'main'};
 if(identity?.pr===cssCheckpoint666Incident.pr&&identity.version===cssCheckpoint666Incident.version&&identity.baseSha===cssCheckpoint666Incident.main)return {...cssCheckpoint666Incident,merge:cssCheckpoint666Incident.main,publisherHead:cssCheckpoint666Incident.stable,publisherBranch:'main'};
 if(identity?.pr===runStatus663Incident.pr&&identity.version===runStatus663Incident.version&&identity.baseSha===runStatus663Incident.main)return {...runStatus663Incident,merge:runStatus663Incident.main,publisherHead:runStatus663Incident.stable,publisherBranch:'main'};
 if(identity?.pr===dispatchHold662Incident.pr&&identity.version===dispatchHold662Incident.version&&identity.baseSha===dispatchHold662Incident.main)return {...dispatchHold662Incident,merge:dispatchHold662Incident.main,publisherHead:dispatchHold662Incident.stable,publisherBranch:'main'};
 if(identity?.pr===mapBudget656Incident.pr&&identity.version===mapBudget656Incident.version&&identity.baseSha===mapBudget656Incident.main)return {...mapBudget656Incident,merge:mapBudget656Incident.main,publisherHead:mapBudget656Incident.stable,publisherBranch:'main'};
 if(identity?.pr===inventory634Incident.pr&&identity.version===inventory634Incident.version&&identity.baseSha===inventory634Incident.main)return {...inventory634Incident,merge:inventory634Incident.main,publisherHead:inventory634Incident.stable,publisherBranch:"main"};
 if(identity?.pr===inventory649Incident.pr&&identity.version===inventory649Incident.version&&identity.baseSha===inventory649Incident.main)return {...inventory649Incident,merge:inventory649Incident.main,publisherHead:inventory649Incident.stable,publisherBranch:"main"};
 if(identity?.pr===inventoryIncident.pr&&identity.version===inventoryIncident.version&&identity.baseSha===inventoryIncident.main)return {...inventoryIncident,merge:inventoryIncident.main,publisherHead:inventoryIncident.stable,publisherBranch:'main'};
 if(identity?.pr===targetCaptureIncident.pr&&identity.version===targetCaptureIncident.version&&identity.baseSha===targetCaptureIncident.main)return {...targetCaptureIncident,merge:targetCaptureIncident.main,publisherHead:targetCaptureIncident.stable,publisherBranch:'main'};
 if(isSignerCounterrelease(identity))return {...signerIncident,merge:signerIncident.main,publisherHead:signerIncident.previousRoot,publisherBranch:signerIncident.rootBranch};
 if(identity?.pr===browserIncident.pr&&identity.version===browserIncident.version&&identity.baseSha===browserIncident.main)return browserIncident;
 if(identity?.pr===workerIncident.pr&&identity.version==='0.9.85.609'&&identity.baseSha===workerIncident.main)return workerIncident;
 if(identity?.pr===independentWorkerIncident.pr&&identity.version==='0.9.85.612'&&identity.baseSha===independentWorkerIncident.main)return independentWorkerIncident;
 if(identity?.pr===independentPagesIncident.pr&&identity.version===independentPagesIncident.version&&identity.baseSha===independentPagesIncident.main)return independentPagesIncident;
 return null;
}
export const isWorkerCounterrelease=identity=>matchWorkerIncident(identity)!==null;
export const NATIVE_RECOVERY_STABLE='b8d6fc27364fdc86dbec6d560ab727e1ff4394f0';
const own=r=>r?.id===1305110795&&r.full_name==='MeteoMartini/MID';
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x),pos=x=>Number.isSafeInteger(x)&&x>0;
const fail=s=>{throw Error('MID_NATIVE_RECOVERY_'+s)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function validateNativeRecoveryShape(identity){
 const r=identity?.transport?.recovery;
 const consumed=isConsumedSourceRecovery(identity);
 const worker=matchWorkerIncident(identity);
 const incident=worker?r?.stableSha===worker.stable&&r?.predecessorRunId===(worker.predecessor??worker.installer)&&r?.failedBotRunId===worker.publisher&&identity.sourceRunId!==worker.source:consumed?r?.stableSha===NATIVE_607_BASE&&r?.predecessorRunId===49206049075:((identity.pr===1165&&identity.baseSha===NATIVE_RECOVERY_MAIN)||(identity.pr===1170&&identity.baseSha===NATIVE_COUNTERRELEASE_MAIN))&&identity.version==='0.9.85.604'&&r?.stableSha===NATIVE_RECOVERY_STABLE&&r?.predecessorRunId===48964386335;
 if(!r||Object.keys(r).sort().join(',')!=='failedBotRunId,predecessorRunId,rootRunId,rootSha,stableSha'||!incident||identity.workflowSha!==identity.baseSha||identity.transport.kind!=='git-tree-v2'||!sha(r.rootSha)||!pos(r.rootRunId)||!pos(r.failedBotRunId)||r.rootRunId===r.failedBotRunId||r.rootRunId===r.predecessorRunId||r.failedBotRunId===r.predecessorRunId)fail('SHAPE');
 return r;
}
export function recoveryStableSha(identity){return identity.transport?.recovery?validateNativeRecoveryShape(identity).stableSha:identity.baseSha;}
export async function verifyNativeRecoveryAuthority({identity,get,requireRunning=false}){
 const r=validateNativeRecoveryShape(identity);
 if(typeof get!=='function')fail('GET');
 const manifest={operation:'recover',pr:identity.pr,headSha:identity.headSha,baseSha:identity.baseSha,sourceRunId:identity.sourceRunId,failedBotRunId:r.failedBotRunId};
 const challenge='MID-RECOVERY-V1 '+r.rootSha+' '+createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
 const paths=['actions/runs/'+r.rootRunId,'actions/runs/'+r.rootRunId+'/approvals','branches/'+NATIVE_RECOVERY_ROOT,'rulesets/28641040','actions/runs/'+r.predecessorRunId,'actions/runs/'+r.failedBotRunId];
 const observe=async()=>{
  const [run,approvals,root,rule,failed,publisher]=await Promise.all(paths.map(get));
  if(run?.id!==r.rootRunId||run.run_attempt!==1||run.path!=='.github/workflows/release-train-preflight.yml'||run.event!=='workflow_dispatch'||run.head_branch!==NATIVE_RECOVERY_ROOT||run.head_sha!==r.rootSha||!own(run.repository)||!own(run.head_repository)||(requireRunning?run.status!=='in_progress':!['in_progress','completed'].includes(run.status))||(run.status==='in_progress'&&run.conclusion!==null)||(run.status==='completed'&&!['success','failure'].includes(run.conclusion)))fail('ROOT_RUN');
  if(root?.name!==NATIVE_RECOVERY_ROOT||root.protected!==true||root.commit?.sha!==r.rootSha)fail('ROOT_REF');
  if(rule?.id!==28641040||rule.name!=='MID Protected Recovery Root'||rule.source!=='MeteoMartini/MID'||rule.source_type!=='Repository'||rule.target!=='branch'||rule.enforcement!=='active'||(Object.hasOwn(rule,'bypass_actors')&&!same(rule.bypass_actors,[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]))||claimPolicyInstant(rule.created_at)!==Date.parse('2026-12-03T08:36:14.553Z')||claimPolicyInstant(rule.updated_at)!==Date.parse('2026-12-03T08:36:14.597Z')||!same(rule.rules?.map(x=>x.type).sort(),['deletion','non_fast_forward','update'])||!same(rule.conditions?.ref_name,{exclude:[],include:['refs/heads/'+NATIVE_RECOVERY_ROOT]}))fail('ROOT_POLICY');
  if(!Array.isArray(approvals)||approvals.length!==1||approvals[0].state!=='approved'||approvals[0].user?.id!==75040651||approvals[0].comment!==challenge||approvals[0].environments?.length!==1||approvals[0].environments[0].name!=='mid-release-maintenance'||!pos(approvals[0].environments[0].id))fail('OWNER_APPROVAL');
  const consumed=isConsumedSourceRecovery(identity);
  const worker=matchWorkerIncident(identity);
  // .662 never started an Installer: its typed predecessor is the successful
  // original Source gate; Installer absence is proven by the double-read admission.
  if(worker?.predecessor){
   if(failed?.id!==r.predecessorRunId||failed.run_attempt!==1||failed.path!=='.github/workflows/chatgpt-pr-gate.yml'||failed.event!=='pull_request'||failed.head_sha!==worker.originalHead||failed.status!=='completed'||failed.conclusion!=='success'||!own(failed.repository)||!own(failed.head_repository))fail('PREDECESSOR');
  }else if(failed?.id!==r.predecessorRunId||failed.run_attempt!==(worker?.installerAttempt??1)||failed.path!==(consumed?'.github/workflows/agent-source-release.yml':'.github/workflows/install-mid.yml')||failed.event!==(consumed?'workflow_run':'workflow_dispatch')||failed.head_sha!==(worker?worker.merge:consumed?NATIVE_607_BASE:NATIVE_RECOVERY_MAIN)||failed.status!=='completed'||failed.conclusion!=='failure'||!own(failed.repository)||!own(failed.head_repository))fail('PREDECESSOR');
  // The .608 incident's original successful publisher is a fixed provenance
  // anchor. The current fan-in correctly holds Main!=Stable before token minting;
  // a new failed merge is neither expected nor manufactured for this incident.
  if(publisher?.id!==r.failedBotRunId||publisher.run_attempt!==1||publisher.path!==(worker?.publisherPath??'.github/workflows/agent-source-release.yml')||publisher.event!==(worker?.publisherEvent??'workflow_run')||publisher.head_sha!==(worker?(worker.publisherHead??worker.stable):identity.baseSha)||publisher.status!=='completed'||publisher.conclusion!==(worker?(worker.publisherConclusion??'success'):'failure')||!own(publisher.repository)||!own(publisher.head_repository))fail('FAILED_PUBLISHER');
  let signerPin,targetCapturePin,inventoryPin;
  if(identity.pr===workerOverrideIncident.pr||identity.pr===pagesWebProofIncident.pr||identity.pr===pagesLogCaptureIncident.pr||identity.pr===pagesFinalizerBaselineIncident.pr||identity.pr===finalizerReadbackIncident.pr||identity.pr===claimName2Incident.pr||identity.pr===pagesBaseline694Incident.pr||identity.pr===cssCheckpoint666Incident.pr||identity.pr===runStatus663Incident.pr||identity.pr===dispatchHold662Incident.pr||identity.pr===mapBudget656Incident.pr||identity.pr===inventoryIncident.pr||identity.pr===inventory634Incident.pr||identity.pr===inventory649Incident.pr){
   const inventory=identity.pr===workerOverrideIncident.pr?workerOverrideIncident:identity.pr===pagesWebProofIncident.pr?pagesWebProofIncident:identity.pr===pagesLogCaptureIncident.pr?pagesLogCaptureIncident:identity.pr===pagesFinalizerBaselineIncident.pr?pagesFinalizerBaselineIncident:identity.pr===finalizerReadbackIncident.pr?finalizerReadbackIncident:identity.pr===claimName2Incident.pr?claimName2Incident:identity.pr===pagesBaseline694Incident.pr?pagesBaseline694Incident:identity.pr===cssCheckpoint666Incident.pr?cssCheckpoint666Incident:identity.pr===runStatus663Incident.pr?runStatus663Incident:identity.pr===dispatchHold662Incident.pr?dispatchHold662Incident:identity.pr===mapBudget656Incident.pr?mapBudget656Incident:identity.pr===inventory649Incident.pr?inventory649Incident:identity.pr===inventoryIncident.pr?inventoryIncident:inventory634Incident;
   if(identity.pr===workerOverrideIncident.pr&&(failed.workflow_id!==315863138||failed.head_branch!=='main'||publisher.workflow_id!==358777143||publisher.head_branch!=='main'))fail('WORKER_ORIGINAL_WORKFLOW');
   if(r.rootSha===inventory.previousRoot||approvals[0].environments[0].id!==29405966480)fail('INVENTORY_ROOT');
   inventoryPin=readInventoryRecoveryPin(await get('contents/tools/recovery/worker-candidate-pins.json?ref='+r.rootSha),{pr:identity.pr,headSha:identity.headSha,treeSha:identity.mergeTreeSha});
  }
  if(identity.pr===targetCaptureIncident.pr){
   if(r.rootSha===targetCaptureIncident.previousRoot||approvals[0].environments[0].id!==29405966480)fail('TARGET_CAPTURE_ROOT');
   targetCapturePin=readTargetCapturePin(await get('contents/tools/recovery/worker-candidate-pins.json?ref='+r.rootSha),{pr:identity.pr,headSha:identity.headSha,treeSha:identity.mergeTreeSha});
  }
  if(isSignerCounterrelease(identity)){
   // The independently owner-protected pin binds the actual future PR,
   // HEAD and Tree. Shape matching alone never authorizes a new PR.
   if(r.rootSha===signerIncident.previousRoot||r.rootRunId===signerIncident.publisher||publisher.head_branch!==signerIncident.rootBranch||publisher.workflow_id!==401901750||failed.workflow_id!==315863138||failed.head_branch!=='main'||approvals[0].environments[0].id!==29405966480)fail('SIGNER_PREDECESSOR');
   signerPin=readSignerPin(await get('contents/tools/recovery/worker-candidate-pins.json?ref='+r.rootSha),{pr:identity.pr,headSha:identity.headSha,treeSha:identity.mergeTreeSha});
  }
  return {run,approvals,root,rule,failed,publisher,...(inventoryPin?{inventoryPin}:{}),...(signerPin?{signerPin}:{}),...(targetCapturePin?{targetCapturePin}:{})};
 };
 const before=await observe(),after=await observe();if(!same(before,after))fail('DRIFT');
 return {rootRunId:r.rootRunId,rootSha:r.rootSha,stableSha:r.stableSha,challenge,rootStartedAt:before.run.run_started_at,rootUpdatedAt:before.run.updated_at,...(isConsumedSourceRecovery(identity)?{sourcePublisherId:r.failedBotRunId,sourcePublisherAttempt:1,sourcePublisherStartedAt:before.publisher.run_started_at,sourcePublisherUpdatedAt:before.publisher.updated_at}:{}),releaseAuthorized:false,writeAuthorized:false};
}
