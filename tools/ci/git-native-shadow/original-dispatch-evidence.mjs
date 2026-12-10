// Diagnostic Q3a extension: fetch an actual historical immutable Git claim and
// exercise the already integrated transport-neutral shadow verifier on its bytes.
// Receipt and normalized API metadata are pinned from the independent historical
// original download/GET audit, NOT fresh native API/attestation verification.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {inspectLegacyDispatchHistory,inspectTransportTransition} from './dispatch-identity-shadow.mjs';

const H=Object.freeze({
  base:'10deb7424ede743188a94da975a5f6cfde393f41',
  head:'04ee0615da7f38dddb1174023fd27df2c3451455',
  merge:'1d00e967a4d53e562fbcacde9698a34e8d6c0d2a',
  tree:'360833c880f89a6aca9a379092076feeb0d325c0',
  package:'29cc01b4b5f0267d4f629c48b62aa5dd7e19b0ec',
  claimCommit:'f481c820a4344f5759bfb5ce020e4951b7992422',
  claimTree:'d35cc29e093082c510fcd28d3c1b1fb56ae702dd',
  claimBlob:'fa02e3b0c13bf814fe133556a67c2b12826a07a0',
  claimDigest:'459ea9ebf00e2a6f31aab2e2c8a6b4ef1daa2c0c8729e64de52ff10a8917990f',
  claimRef:'refs/tags/mid-cd-claims/installer-dispatch/c8c02973ba082255485e181ad931aae7043297b6f455f5cdda56eacfb89488ab',
  receiptDigest:'163c8fe1798205ff801c760d37e3437a6b8a11d9928260fe465895d143c7c3c2',
  sourceRunId:48474812275,publisherRunId:48476095814,installerRunId:48476287390,
});
const hash=b=>createHash('sha256').update(b).digest('hex');

function historicalReceipt(){
  const receipt={schema:'mid.installer-dispatch-receipt.v1',state:'POST_RECEIPT_VALIDATED_READBACK_PENDING',
    runId:H.installerRunId,packageSha:H.package,claimRef:H.claimRef,claimCommitSha:H.claimCommit,
    sourceRunId:H.sourceRunId,publisherRunId:H.publisherRunId,publisherAttempt:1,releaseAuthorized:false};
  // Original downloaded receipt is exactly compact JSON plus LF.
  assert.equal(hash(JSON.stringify(receipt)+'\n'),H.receiptDigest);
  return receipt;
}

export function inspectOriginalDispatchClaim({raw,git,report}){
  assert.equal(typeof raw,'string');assert.equal(Buffer.byteLength(raw),609);
  assert.equal(createHash('sha1').update('blob '+Buffer.byteLength(raw)+'\0').update(raw).digest('hex'),H.claimBlob);
  assert.equal(hash(raw),H.claimDigest);
  assert.deepEqual(git,{commit:H.claimCommit,tree:H.claimTree,parent:H.merge,message:'MID CD claim '+H.claimDigest,blob:H.claimBlob,ref:H.claimRef});
  assert.equal(report.sourceIdentity.sourceCommitSha,H.merge);
  assert.equal(report.sourceIdentity.sourceTreeSha,H.tree);
  assert.equal(report.legacyPackageSha,H.package);
  const identity={schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version:'0.9.85.598',
    pr:1144,baseSha:H.base,headSha:H.head,mergeSha:H.merge,mergeTreeSha:H.tree,workflowSha:H.base,sourceRunId:H.sourceRunId,sourceAttempt:1};
  const legacy={...identity,transport:{kind:'legacy-zip-v1',eventSha:H.package,packageSha:H.package,archiveSha256:report.legacyArchive.archiveSha256}};
  const direct={...identity,transport:{kind:'git-tree-v2',eventSha:H.merge,projection:'mid.prebuild-source.v1',
    sourceInventorySha256:report.sourceIdentity.sourceInventorySha256,sourcePaths:report.sourceIdentity.sourcePaths}};
  const repo={id:1305110795,full_name:'MeteoMartini/MID'},bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
  // Pinned projection of independently GET-observed historical completed run
  // and inventory. No fresh native REST query is implied.
  const observedRun={id:H.installerRunId,workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',
    head_branch:'main',head_sha:H.package,repository:repo,head_repository:repo,actor:bot,triggering_actor:bot,
    run_attempt:1,status:'completed',conclusion:'success'};
  const obs={identity:structuredClone(legacy),fromVersion:'0.9.85.597',publisherRunId:H.publisherRunId,publisherAttempt:1,
    claim:JSON.parse(raw),claimRef:{ref:git.ref,object:{type:'commit',sha:git.commit}},
    claimCommit:{sha:git.commit,parents:[{sha:git.parent}],message:git.message},claimBlobSha:git.blob,
    receipt:historicalReceipt(),runInventory:{total_count:1,workflow_runs:[structuredClone(observedRun)]},run:observedRun};
  const a=inspectLegacyDispatchHistory(legacy,obs),b=inspectTransportTransition(legacy,direct,obs);
  assert.equal(a.state,'HOLD_ALREADY_DISPATCHED');assert.deepEqual(a,b);
  for(const key of ['releaseAuthorized','reuseAuthorized','writeAuthorized','replayAuthorized','signatureVerified'])assert.equal(b[key],false);
  return {...b,schema:'mid.original-dispatch-evidence.v1',legacyClaimGitVerified:true,claimCommit:git.commit,
    claimTree:git.tree,claimBlob:git.blob,receiptSha256:H.receiptDigest,
    nativeRunInventoryVerified:false,nativeReceiptDownloadVerified:false,
    limitations:['Native Git tag/commit/tree/parent/blob readback; receipt digest and run inventory from independent historical connector audit.',
      'No protected-host direct dispatch, signature, canonical reservation creation, recovery or release authority.']};
}

export function runOriginalDispatchEvidence({repoDir,report,run}){
  const url='https://github.com/MeteoMartini/MID.git';
  const git=(...args)=>run('git',args,repoDir,120000);
  assert.equal(git('-c','credential.helper=','ls-remote','--exit-code','--refs',url,H.claimRef).trim(),H.claimCommit+'\t'+H.claimRef);
  git('-c','credential.helper=','fetch','--no-tags','--no-recurse-submodules','--depth=1',url,H.claimRef);
  const commit=git('rev-parse','FETCH_HEAD').trim();
  assert.equal(commit,H.claimCommit);
  const header=git('cat-file','-p',commit).split('\n\n')[0].split('\n');
  const parents=header.filter(l=>l.startsWith('parent '));
  assert.equal(parents.length,1);
  return inspectOriginalDispatchClaim({raw:git('show',commit+':.mid/cd-claim.json'),git:{
    commit,tree:git('rev-parse',commit+'^{tree}').trim(),parent:parents[0].slice(7),
    message:git('show','-s','--format=%B',commit).trim(),blob:git('rev-parse',commit+':.mid/cd-claim.json').trim(),ref:H.claimRef},report});
}
