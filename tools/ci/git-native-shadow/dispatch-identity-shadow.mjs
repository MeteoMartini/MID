// Diagnostic Q3a. No API adapter, claim creation, dispatch, retry or authorization.
// The proposed logical slot is deliberately transport neutral; its promotion
// requires independently proved old-publisher fencing and protected migration.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import {validateReleaseIdentity,compareReleaseIdentity,legacyPackageSha,validReleaseVersion} from './release-identity-v2.mjs';
import {claimIdentity} from '../cd-atomic-claim.mjs';
import {exactInstallerRun} from '../mid-installer-dispatch.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
const SHA=/^[a-f0-9]{40}$/,positive=n=>Number.isSafeInteger(n)&&n>0;
const older=(from,to)=>{const a=from.split('.').map(Number),b=to.split('.').map(Number);for(let i=0;i<4;i++)if(a[i]!==b[i])return a[i]<b[i];return false;};
const exact=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys.split(',').sort().join(',');
const require=(ok,code)=>{if(!ok)throw Error('MID_DISPATCH_SHADOW_'+code)};
const hold=(state,extra={})=>Object.freeze({schema:'mid.installer-dispatch-shadow.v1',diagnosticOnly:true,state,...extra,
  releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,replayAuthorized:false,signatureVerified:false});

export function logicalDispatchSlot(record){
  validateReleaseIdentity(record);
  const key=hash(JSON.stringify(['mid.installer-logical-slot.v2',record.repositoryId,315863138,record.mergeSha]));
  // A diagnostic key only, not a claim ref or an operational schema migration.
  return key;
}

export function inspectLegacyDispatchHistory(record,obs){
  compareReleaseIdentity(record,obs.identity);
  const pkg=legacyPackageSha(record);
  const {claim,claimRef,claimCommit,claimBlobSha,receipt,runInventory,run,fromVersion,publisherRunId,publisherAttempt}=obs;
  require(validReleaseVersion(fromVersion)&&older(fromVersion,record.version)&&positive(publisherRunId)&&positive(publisherAttempt)&&publisherAttempt<=3,'VERSION_OR_PUBLISHER');
  const scope={kind:'installer-dispatch',pr:record.pr,version:fromVersion,epochSha:record.workflowSha,baseSha:record.mergeSha,headSha:pkg,round:0};
  const identity=claimIdentity(scope);
  const expected={schema:'mid.atomic-claim-record.v2',repository:record.repository,...identity,
    owner:'installer-dispatch:'+publisherRunId+':'+publisherAttempt+':'+record.sourceRunId,actionAuthorized:false,releaseAuthorized:false};
  require(same(claim,expected),'CLAIM_RECORD');
  const bytes=JSON.stringify(expected,null,2)+'\n';
  const blob=createHash('sha1').update('blob '+Buffer.byteLength(bytes)+'\0').update(bytes).digest('hex');
  require(blob===claimBlobSha&&claimRef?.ref===identity.ref&&claimRef.object?.type==='commit'&&SHA.test(claimRef.object.sha??''),'CLAIM_REF');
  require(claimCommit?.sha===claimRef.object.sha&&same(claimCommit.parents?.map(p=>p.sha),[record.mergeSha])&&claimCommit.message==='MID CD claim '+hash(bytes),'CLAIM_COMMIT');
  require(exact(receipt,'schema,state,runId,packageSha,claimRef,claimCommitSha,sourceRunId,publisherRunId,publisherAttempt,releaseAuthorized')&&
    receipt.schema==='mid.installer-dispatch-receipt.v1'&&receipt.state==='POST_RECEIPT_VALIDATED_READBACK_PENDING'&&positive(receipt.runId)&&
    receipt.packageSha===pkg&&receipt.claimRef===identity.ref&&receipt.claimCommitSha===claimCommit.sha&&receipt.sourceRunId===record.sourceRunId&&
    receipt.publisherRunId===publisherRunId&&receipt.publisherAttempt===publisherAttempt&&receipt.releaseAuthorized===false,'RECEIPT');
  require(runInventory?.total_count===1&&Array.isArray(runInventory.workflow_runs)&&runInventory.workflow_runs.length===1&&
    exactInstallerRun(runInventory.workflow_runs[0],receipt.runId,pkg)&&exactInstallerRun(run,receipt.runId,pkg)&&
    run.status==='completed'&&run.conclusion==='success'&&runInventory.workflow_runs[0].status===run.status&&runInventory.workflow_runs[0].conclusion===run.conclusion,'RUN_INVENTORY');
  return hold('HOLD_ALREADY_DISPATCHED',{logicalSlot:logicalDispatchSlot(record),legacyClaimRef:identity.ref,
    observedInstallerRunId:receipt.runId,legacyPackageSha:pkg,mergeSha:record.mergeSha});
}

export function inspectTransportTransition(legacy,direct,history){
  validateReleaseIdentity(legacy);validateReleaseIdentity(direct);
  require(legacy.transport.kind==='legacy-zip-v1'&&direct.transport.kind==='git-tree-v2','MODE');
  const common=r=>Object.fromEntries(Object.entries(r).filter(([k])=>k!=='transport'));
  require(same(common(legacy),common(direct))&&logicalDispatchSlot(legacy)===logicalDispatchSlot(direct),'LOGICAL_RELEASE_MISMATCH');
  if(history===undefined)return hold('HOLD_UNQUALIFIED_CUTOVER',{logicalSlot:logicalDispatchSlot(direct)});
  const observed=inspectLegacyDispatchHistory(legacy,history);
  return hold('HOLD_ALREADY_DISPATCHED',{logicalSlot:observed.logicalSlot,legacyClaimRef:observed.legacyClaimRef,
    observedInstallerRunId:observed.observedInstallerRunId,legacyPackageSha:observed.legacyPackageSha,mergeSha:direct.mergeSha});
}
