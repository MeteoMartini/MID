import {verifyNativeRecoveryAuthority,recoveryStableSha} from './native-recovery-authority.mjs';
// Protected publisher adapter. One immutable merge-scoped claim and one POST.
import {execFileSync} from 'node:child_process';
import {readFileSync,appendFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {validateReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';
import {claimIdentity,acquireAtomicClaim,githubClaimTransport} from './cd-atomic-claim.mjs';
import {createInstallerApi,readMergedInstallerPR,dispatchReceiptId,installerRunIdentityFailures,installerRunMetadataPending,persistInstallerReceipt,packageVersion,isRegisteredNativeInstallerWorkflowBlob} from './mid-installer-dispatch.mjs';
const REPO='MeteoMartini/MID',RID=1305110795,SHA=/^[a-f0-9]{40}$/;
const fail=s=>{throw Error('MID_NATIVE_DISPATCH_'+s)},sameRepo=r=>r?.id===RID&&r.full_name===REPO;
// Observe only the receipt-bound run; no POST, claim or fence replay.
export async function observeNativeInstallerRun({get,id,eventSha,pause=async()=>{}}){
 for(let attempt=1;attempt<=3;attempt++){
  const r=await get('actions/runs/'+id);
  if(r?.status===200){
   const failures=installerRunIdentityFailures(r.data,id,eventSha);
   if(!failures.length)return r.data;
   if(attempt===3||!installerRunMetadataPending(r.data,id,eventSha))fail('RUN_IDENTITY_'+failures.join('_'));
  }else if(r?.status!==404)fail('RUN_READBACK');
  if(attempt<3)await pause(attempt);
 }
 fail('RUN_VISIBILITY_UNKNOWN');
}
export async function dispatchNativeInstallerOnce({identity,branch,publisherRunId,publisherAttempt,get,post,acquire,verifyClaim,recordReceipt,pause=async()=>{}}){
 validateReleaseIdentity(identity);
 if(identity.transport.kind!=='git-tree-v2'||!Number.isSafeInteger(publisherRunId)||publisherRunId<1||!Number.isSafeInteger(publisherAttempt)||publisherAttempt<1||publisherAttempt>3||!/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/.test(branch??''))fail('CONTEXT');
 // Bind both immutable reservations to the actual predecessor version.
 const baseVersion=packageVersion(await get('contents/package.json?ref='+identity.baseSha));
 const scope={kind:'installer-dispatch',pr:identity.pr,version:baseVersion,epochSha:identity.workflowSha,baseSha:identity.baseSha,headSha:identity.mergeSha,round:0};
 const ref=claimIdentity(scope).ref,read=async p=>{const r=await get(p);if(r?.status!==200)fail('READBACK');return r.data};
 const fence=async()=>{
  await readMergedInstallerPR({read,prNumber:identity.pr,merge:identity.mergeSha,sourceHead:identity.headSha,branch,workflow:identity.baseSha});
  const s=await read('actions/runs/'+identity.sourceRunId);
  if(s.id!==identity.sourceRunId||s.run_attempt!==identity.sourceAttempt||s.workflow_id!==358449552||s.path!=='.github/workflows/chatgpt-pr-gate.yml'||s.event!=='pull_request'||s.status!=='completed'||s.conclusion!=='success'||s.head_sha!==identity.headSha||s.head_branch!==branch||!sameRepo(s.repository)||!sameRepo(s.head_repository))fail('SOURCE');
  const recovery=identity.transport.recovery;
  if(recovery){await verifyNativeRecoveryAuthority({identity,get:read,requireRunning:true});if(publisherRunId!==recovery.rootRunId||publisherAttempt!==1)fail('RECOVERY_OWNER');}
  const p=await read('actions/runs/'+publisherRunId);
  if(!recovery&&(p.id!==publisherRunId||p.run_attempt!==publisherAttempt||p.workflow_id!==358777143||p.path!=='.github/workflows/agent-source-release.yml'||p.event!=='workflow_run'||p.head_sha!==identity.workflowSha||p.head_branch!=='main'||p.status!=='in_progress'||!sameRepo(p.repository)||!sameRepo(p.head_repository)))fail('PUBLISHER');
  const c=await read('git/commits/'+identity.mergeSha);
  if(c.sha!==identity.mergeSha||c.tree?.sha!==identity.mergeTreeSha||c.parents?.length!==1||c.parents[0].sha!==identity.baseSha||c.message?.split('\n')[0]!=='MID Agent-Release PR #'+identity.pr)fail('MERGE');
  const w=await read('actions/workflows/315863138');if(w.id!==315863138||w.path!=='.github/workflows/install-mid.yml'||w.state!=='active')fail('WORKFLOW');
  const file=await read('contents/.github/workflows/install-mid.yml?ref='+identity.mergeSha);
  if(file?.type!=='file'||file.path!=='.github/workflows/install-mid.yml'||!isRegisteredNativeInstallerWorkflowBlob(file.sha))fail('WORKFLOW_PROFILE');
  const inventory=await read('actions/workflows/315863138/runs?head_sha='+identity.mergeSha+'&per_page=100');
  if(inventory.total_count!==0||!Array.isArray(inventory.workflow_runs)||inventory.workflow_runs.length!==0)fail('INSTALLER_INVENTORY');
  const main=await read('branches/main'),stable=await read('branches/mid-stable');
  if(main.protected!==true||stable.protected!==true||main.commit?.sha!==identity.mergeSha||stable.commit?.sha!==recoveryStableSha(identity))fail('REF_DRIFT');
 };
 await fence();
 const absent=await get('git/ref/'+ref.slice(5));
 if(absent?.status!==404||absent.data?.message!=='Not Found'||typeof absent.data?.documentation_url!=='string')fail('CLAIM_NOT_ABSENT');
 const claim=await acquire(scope,(identity.transport.recovery?'native-recovery-dispatch:':'installer-dispatch:')+publisherRunId+':'+publisherAttempt+':'+identity.sourceRunId);
 if(claim?.acquired!==true||claim.ref!==ref||!SHA.test(claim.commitSha??''))fail('CLAIM_HOLD');
 await verifyClaim(claim);
 await fence();
 // The immutable claim is never refunded. An unknown POST outcome requires observation.
 let result;try{result=await post('actions/workflows/315863138/dispatches',{ref:'main',inputs:{source_transport:'git-tree-v2',expected_event_sha:identity.mergeSha,release_identity:JSON.stringify(identity)}})}catch{fail('POST_UNKNOWN')}
 const runId=dispatchReceiptId(result);
 const receipt={schema:'mid.installer-dispatch-receipt.v2',state:'POST_RECEIPT_VALIDATED_READBACK_PENDING',runId,eventSha:identity.mergeSha,releaseIdentity:identity,claimRef:ref,claimCommitSha:claim.commitSha,sourceRunId:identity.sourceRunId,publisherRunId,publisherAttempt,releaseAuthorized:false};
 await recordReceipt(receipt);
 await observeNativeInstallerRun({get,id:runId,eventSha:identity.mergeSha,pause});
 return {runId,eventSha:identity.mergeSha,claimRef:ref,releaseAuthorized:false};
}
// Diagnosis only: one fixed reason code, never response or credential text.
export function reportClaimHold(claim,log=console.error){
 if(claim?.acquired!==true)log('MID_NATIVE_DISPATCH_CLAIM_REASON '+(/^[A-Z_]{1,64}$/.test(claim?.reason??'')?claim.reason:'UNKNOWN'));
 return claim;
}
export function selectReleaseTransport(env,root){
 const policy=JSON.parse(readFileSync(resolve(root,'tools/ci/release-transport-policy.json'),'utf8'));
 if(Object.keys(policy).sort().join(',')!=='schema,transport'||policy.schema!=='mid.release-transport-policy.v1'||!['legacy-zip-v1','git-tree-v2'].includes(policy.transport))fail('POLICY');
 if(policy.transport==='legacy-zip-v1')return {transport:policy.transport};
 const git=(...args)=>execFileSync('git',['--no-replace-objects','-C',root,...args],{encoding:'utf8',timeout:30000,maxBuffer:1048576}).trim();
 if(!SHA.test(env.EXPECTED_MERGE_SHA??'')||git('rev-parse','HEAD')!==env.EXPECTED_MERGE_SHA)fail('MERGED_CHECKOUT');
 const helper=resolve(dirname(fileURLToPath(import.meta.url)),'git-native-shadow');
 const source=JSON.parse(execFileSync('python3',['-I','-B','-c','import json,sys;sys.path.insert(0,sys.argv[1]);from git_tree_source import source_identity;print(json.dumps(source_identity(sys.argv[2],sys.argv[3])))',helper,root,env.EXPECTED_MERGE_SHA],{encoding:'utf8',timeout:120000,maxBuffer:1048576}));
 const target=JSON.parse(readFileSync(resolve(root,'MID_RELEASE_TARGET.json'),'utf8'));
 const identity={schema:'mid.release-identity.v2',repository:REPO,repositoryId:RID,version:target.toVersion,pr:Number(env.PR_NUMBER),baseSha:env.GITHUB_WORKFLOW_SHA,headSha:env.EXPECTED_HEAD_SHA,mergeSha:env.EXPECTED_MERGE_SHA,mergeTreeSha:source.sourceTreeSha,workflowSha:env.GITHUB_WORKFLOW_SHA,sourceRunId:Number(env.SOURCE_RUN_ID),sourceAttempt:Number(env.SOURCE_ATTEMPT),transport:{kind:'git-tree-v2',eventSha:env.EXPECTED_MERGE_SHA,projection:source.projection,sourceInventorySha256:source.sourceInventorySha256,sourcePaths:source.sourcePaths}};
 validateReleaseIdentity(identity);return {transport:policy.transport,identity};
}
export async function runNativeInstallerDispatch(env=process.env,fetchImpl=globalThis.fetch){
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_JOB!=='merge_package_dispatch'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/agent-source-release.yml@refs/heads/main'||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA||env.RELEASE_BOT_SLUG!=='mid-release-bot-meteomartini'||!SHA.test(env.GITHUB_WORKFLOW_SHA??'')||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()!==env.GITHUB_WORKFLOW_SHA)fail('HOST');
 const identity=JSON.parse(env.MID_RELEASE_IDENTITY_JSON),api=createInstallerApi(env,fetchImpl,{preserveClaim404:true});
 validateReleaseIdentity(identity);
 if(identity.workflowSha!==env.GITHUB_WORKFLOW_SHA||identity.headSha!==env.EXPECTED_HEAD_SHA||identity.mergeSha!==env.EXPECTED_MERGE_SHA||identity.pr!==Number(env.PR_NUMBER)||identity.sourceRunId!==Number(env.SOURCE_RUN_ID))fail('HOST_IDENTITY');
 const transport=()=>githubClaimTransport({token:env.GH_TOKEN,baseSha:identity.mergeSha,fetchImpl});
 return dispatchNativeInstallerOnce({identity,branch:env.EXPECTED_BRANCH,publisherRunId:Number(env.GITHUB_RUN_ID),publisherAttempt:Number(env.GITHUB_RUN_ATTEMPT),get:p=>api('GET',p),post:(p,b)=>api('POST',p,b),acquire:async(scope,owner)=>reportClaimHold(await acquireAtomicClaim({scope,owner,...transport()})),verifyClaim:async c=>{const t=transport();await t.verifyPolicy();const r=await t.readRef(c.ref);if(r.ref!==c.ref||r.object?.type!=='commit'||r.object.sha!==c.commitSha)fail('CLAIM_READBACK')},recordReceipt:r=>persistInstallerReceipt(env,r),pause:n=>new Promise(r=>setTimeout(r,n*1000))});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){try{if(process.argv[2]==='select'){const selected=selectReleaseTransport(process.env,resolve(process.argv[3]));appendFileSync(process.env.GITHUB_OUTPUT,'transport='+selected.transport+'\nidentity='+(selected.identity?JSON.stringify(selected.identity):'')+'\n');}else console.log(JSON.stringify(await runNativeInstallerDispatch()));}catch(error){console.error(/^MID_(NATIVE_DISPATCH|RELEASE_IDENTITY_V2|INSTALL_DISPATCH)_[A-Z_]+$/.test(error?.message??'')?error.message:'MID_NATIVE_DISPATCH_UNVERIFIED');process.exitCode=1;}}
