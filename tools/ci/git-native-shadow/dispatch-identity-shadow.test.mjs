import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {claimIdentity} from '../cd-atomic-claim.mjs';
import {logicalDispatchSlot,inspectLegacyDispatchHistory,inspectTransportTransition} from './dispatch-identity-shadow.mjs';
const sha=c=>c.repeat(40),hash=c=>c.repeat(64);
const legacy={schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version:'0.9.85.598',pr:1144,
  baseSha:sha('a'),headSha:sha('b'),mergeSha:sha('c'),mergeTreeSha:sha('d'),workflowSha:sha('a'),sourceRunId:48474812275,sourceAttempt:1,
  transport:{kind:'legacy-zip-v1',eventSha:sha('e'),packageSha:sha('e'),archiveSha256:hash('f')}};
const direct={...legacy,transport:{kind:'git-tree-v2',eventSha:legacy.mergeSha,projection:'mid.prebuild-source.v1',sourceInventorySha256:hash('1'),sourcePaths:4301}};
function fixture({fromVersion='0.9.85.597',publisherAttempt=1}={}){
  const publisherRunId=48476095814,runId=48476287390;
  const scope={kind:'installer-dispatch',pr:legacy.pr,version:fromVersion,epochSha:legacy.workflowSha,baseSha:legacy.mergeSha,headSha:legacy.transport.packageSha,round:0};
  const id=claimIdentity(scope),claim={schema:'mid.atomic-claim-record.v2',repository:legacy.repository,...id,
    owner:'installer-dispatch:'+publisherRunId+':'+publisherAttempt+':'+legacy.sourceRunId,actionAuthorized:false,releaseAuthorized:false};
  const bytes=JSON.stringify(claim,null,2)+'\n',commitSha=sha('2');
  const claimBlobSha=createHash('sha1').update('blob '+Buffer.byteLength(bytes)+'\0').update(bytes).digest('hex');
  const claimRef={ref:id.ref,object:{type:'commit',sha:commitSha}},claimCommit={sha:commitSha,parents:[{sha:legacy.mergeSha}],
    message:'MID CD claim '+createHash('sha256').update(bytes).digest('hex')};
  const receipt={schema:'mid.installer-dispatch-receipt.v1',state:'POST_RECEIPT_VALIDATED_READBACK_PENDING',runId,packageSha:legacy.transport.packageSha,
    claimRef:id.ref,claimCommitSha:commitSha,sourceRunId:legacy.sourceRunId,publisherRunId,publisherAttempt,releaseAuthorized:false};
  const repo={id:1305110795,full_name:'MeteoMartini/MID'},bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
  const run={id:runId,workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',
    head_sha:legacy.transport.packageSha,repository:repo,head_repository:repo,actor:bot,triggering_actor:bot,run_attempt:1,status:'completed',conclusion:'success'};
  return {identity:structuredClone(legacy),fromVersion,publisherRunId,publisherAttempt,claim,claimRef,claimCommit,claimBlobSha,receipt,
    runInventory:{total_count:1,workflow_runs:[structuredClone(run)]},run};
}
test('Q3a same logical release cannot gain a second slot by changing transport',()=>{
  assert.equal(logicalDispatchSlot(legacy),logicalDispatchSlot(direct));
  assert.equal(inspectTransportTransition(legacy,direct).state,'HOLD_UNQUALIFIED_CUTOVER');
  const x=inspectTransportTransition(legacy,direct,fixture());
  assert.equal(x.state,'HOLD_ALREADY_DISPATCHED');
  for(const key of ['releaseAuthorized','reuseAuthorized','writeAuthorized','replayAuthorized','signatureVerified'])assert.equal(x[key],false);
  assert.throws(()=>inspectTransportTransition(legacy,{...direct,version:'0.9.85.599'}));
});
test('Q3a legacy claim, receipt, run and independently observed identity fail closed',()=>{
  assert.equal(inspectLegacyDispatchHistory(legacy,fixture()).observedInstallerRunId,48476287390);
  for(const mutate of [x=>x.identity.headSha=sha('9'),x=>x.fromVersion=legacy.version,x=>x.fromVersion='0.9.85.599',x=>x.fromVersion='0.10.0.1',x=>x.publisherAttempt=4,x=>x.publisherAttempt=20,x=>x.fromVersion='0.9.85.9007199254740992',x=>x.claim.scope.version=legacy.version,
    x=>x.claimBlobSha=sha('8'),x=>x.claimRef.object.sha=sha('3'),x=>x.claimCommit.parents[0].sha=sha('8'),
    x=>x.receipt.claimCommitSha=sha('4'),x=>x.receipt.releaseAuthorized=true,x=>x.receipt.publisherAttempt=2,
    x=>x.runInventory.total_count=2,x=>x.runInventory.workflow_runs.push(structuredClone(x.run)),x=>x.run.head_sha=legacy.mergeSha,
    x=>x.run.run_attempt=2,x=>x.run.triggering_actor.id=1,x=>x.run.status='in_progress',x=>delete x.receipt]){
    const x=fixture();mutate(x);assert.throws(()=>inspectLegacyDispatchHistory(legacy,x));
  }
});

test('Q3a fully consistent history still rejects future versions and publisher attempts above three',()=>{
 assert.equal(inspectLegacyDispatchHistory(legacy,fixture({publisherAttempt:3})).state,'HOLD_ALREADY_DISPATCHED');
 for(const options of [{publisherAttempt:4},{publisherAttempt:20},{fromVersion:'0.9.85.599'},{fromVersion:'0.10.0.1'}])
  assert.throws(()=>inspectLegacyDispatchHistory(legacy,fixture(options)),/VERSION_OR_PUBLISHER/);
});
