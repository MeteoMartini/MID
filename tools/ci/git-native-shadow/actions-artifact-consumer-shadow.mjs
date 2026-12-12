// Read-only Q3d diagnostic consumer: no signing, activation, deploy or release.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {inspectDraftArtifactMetadata,inspectDraftArtifactReadback,draftArtifactName} from './actions-artifact-shadow.mjs';
import {historicalReleaseIdentities,expectedBuildSubject,inspectBuildSubject} from './build-evidence-shadow.mjs';
import {decodeInstallerJsonArchive,verifyInstallerPayloadArchive} from '../installer-reuse-transport.mjs';
import {installerReadApi} from '../installer-reuse-native.mjs';

const REPO='MeteoMartini/MID', RID=1305110795, WORKFLOW=370984997, max=41943040;
const sha=/^[a-f0-9]{40}$/, digest=/^[a-f0-9]{64}$/, num=/^[1-9]\d*$/;
const hash=b=>createHash('sha256').update(b).digest('hex');
const canonical=o=>Buffer.from(JSON.stringify(o,null,2)+'\n');
const pos=n=>Number.isSafeInteger(n)&&n>0;
const modes=['legacy-zip-v1','git-tree-v2'], kinds=['subject','payload'];
const fail=k=>{throw Error('MID_NATIVE_DRAFT_ARTIFACT_'+k)};
const check=(v,k)=>{if(!v)fail(k);};
const historical=historicalReleaseIdentities({
  sourceIdentity:{sourceCommitSha:'1d00e967a4d53e562fbcacde9698a34e8d6c0d2a',sourceTreeSha:'360833c880f89a6aca9a379092076feeb0d325c0',
    sourceInventorySha256:'1f51c6d163534222430c7368e67401360ff200e8b331f9c41c4c320b06d281a7',sourcePaths:4301},
  legacyPackageSha:'29cc01b4b5f0267d4f629c48b62aa5dd7e19b0ec',
  legacyArchive:{archiveSha256:'88f66faead4f9c84c6ba87005d6d933a2c25236d62c4581ae7d4b980e7e75c92'}
});

// No path extraction: decode exactly one bounded, regular, unencrypted member.
export function unwrapDiagnosticArchive(raw,kind){
  check(kinds.includes(kind)&&Buffer.isBuffer(raw)&&raw.length>0&&raw.length<=max,'OUTER_ARCHIVE');
  const limit=kind==='subject'?2097152:max;
  const code=String.raw`import io,stat,sys,zipfile
raw=sys.stdin.buffer.read(41943041)
assert 0<len(raw)<=41943040
with zipfile.ZipFile(io.BytesIO(raw)) as z:
 infos=z.infolist();assert len(infos)==1
 i=infos[0]
 assert i.filename==i.orig_filename==sys.argv[1] and not i.is_dir() and not(i.flag_bits&1)
 assert stat.S_IFMT(i.external_attr>>16) in (0,stat.S_IFREG) and i.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED)
 assert 0<i.file_size<=int(sys.argv[2])
 data=z.read(i);assert len(data)==i.file_size
 sys.stdout.buffer.write(data)`;
  try{return execFileSync('python3',['-I','-S','-c',code,kind+'.zip',String(limit)],{
    input:raw,timeout:15000,maxBuffer:limit+1,stdio:['pipe','pipe','pipe']});}
  catch{fail('OUTER_ARCHIVE_CONTENT');}
}

export function nativeDiagnosticContext(event,env,actualHead,workflowBlob,eventBlob,checkoutBlob){
  const pr=event?.pull_request;
  check(env.GITHUB_ACTIONS==='true'&&env.GITHUB_EVENT_NAME==='pull_request'&&env.GITHUB_WORKFLOW==='MID Unit Coverage'&&
    env.GITHUB_JOB==='git-native-shadow-consumer'&&env.GITHUB_REPOSITORY===REPO&&env.GITHUB_REPOSITORY_ID===String(RID)&&
    event?.repository?.id===RID&&event.repository.full_name===REPO&&pr?.draft===true&&pr.head?.repo?.id===RID&&pr.base?.repo?.id===RID&&
    pr.head.repo.full_name===REPO&&pr.base.repo.full_name===REPO&&pr.base.ref==='main'&&
    /^(chatgpt|codex)\/v\d+\.\d+\.\d+\.\d+-git-native-release-shadow$/.test(pr.head.ref??'')&&
    env.GITHUB_HEAD_REF===pr.head.ref&&env.GITHUB_BASE_REF==='main'&&pos(pr.number),'HOST');
  check(sha.test(pr.head.sha??'')&&sha.test(pr.base.sha??'')&&pr.head.sha!==pr.base.sha&&actualHead===pr.head.sha&&
    sha.test(env.GITHUB_SHA??'')&&sha.test(env.GITHUB_WORKFLOW_SHA??'')&&
    env.GITHUB_SHA===env.PRODUCER_EVENT_SHA&&env.GITHUB_WORKFLOW_SHA===env.PRODUCER_WORKFLOW_SHA&&
    env.GITHUB_REF==='refs/pull/'+pr.number+'/merge'&&env.GITHUB_WORKFLOW_REF===REPO+'/.github/workflows/unit-coverage.yml@'+env.GITHUB_REF&&
    sha.test(workflowBlob??'')&&workflowBlob===checkoutBlob&&eventBlob===checkoutBlob,'WORKFLOW_IDENTITY');
  check(num.test(env.GITHUB_RUN_ID??'')&&num.test(env.GITHUB_RUN_ATTEMPT??'')&&pos(Number(env.GITHUB_RUN_ID))&&
    pos(Number(env.GITHUB_RUN_ATTEMPT))&&Number(env.GITHUB_RUN_ATTEMPT)<=20,'RUN_ID');
  return {repository:REPO,repositoryId:RID,workflowId:WORKFLOW,apiHead:pr.head.sha,candidateHead:pr.head.sha,candidateBase:pr.base.sha,
    headBranch:pr.head.ref,pr:pr.number,runId:Number(env.GITHUB_RUN_ID),attempt:Number(env.GITHUB_RUN_ATTEMPT)};
}

export async function inspectDiagnosticPair({context:c,mode,subjectZip,payloadZip,subjectDigest,subjectZipDigest,payloadZipDigest}){
  check(modes.includes(mode)&&[subjectDigest,subjectZipDigest,payloadZipDigest].every(d=>digest.test(d??'')),'INNER_DIGEST');
  check(Buffer.isBuffer(subjectZip)&&Buffer.isBuffer(payloadZip)&&hash(subjectZip)===subjectZipDigest&&hash(payloadZip)===payloadZipDigest,'INNER_BYTES');
  const subject=decodeInstallerJsonArchive(subjectZip,'subject.json',2097152), raw=canonical(subject);
  check(hash(raw)===subjectDigest,'SUBJECT_DIGEST');
  const id=historical[mode==='legacy-zip-v1'?'legacy':'direct'];
  const execution={repository:REPO,repositoryId:RID,workflow:'MID Unit Coverage',job:'draft-regression-preflight',
    pr:c.pr,candidateHead:c.candidateHead,candidateBase:c.candidateBase,runId:c.runId,attempt:c.attempt};
  const verified=await verifyInstallerPayloadArchive(payloadZip,subject.manifest);
  const inputs=subject.manifest.inputs;
  const expected=expectedBuildSubject({releaseIdentity:id,execution,eventTreeSha:mode==='legacy-zip-v1'?'cca5e9ed05ce4025f5ad540a69b5850c81fa1948':id.mergeTreeSha,
    manifest:subject.manifest,prepared:{version:id.version,lockSha:inputs.preparedLockSha,treeSha256:inputs.preparedTreeSha256,
      sourceInventorySha256:subject.sourceInventory.sourceInventorySha256,sourceInventoryFiles:subject.sourceInventory.sourceInventoryFiles},
    payloadArchive:{sha256:verified.archiveSha256,bytes:payloadZip.length}});
  const inner=inspectBuildSubject(raw,expected,subjectDigest);
  assert.equal(verified.releaseAuthorized,false);assert.equal(verified.testResultsReused,false);
  return {mode,eventSha:inner.eventSha,logicalSlot:inner.logicalSlot,subjectSha256:subjectDigest,
    subjectZipSha256:subjectZipDigest,payloadZipSha256:payloadZipDigest,files:verified.files,bytes:verified.bytes};
}

export async function consumeDiagnosticArchives({context:c,receipts,api,now=()=>Date.now()}){
  const root='actions/runs/'+c.runId,attemptRoot=root+'/attempts/'+c.attempt;
  const snapshot=async()=>{const [run,attempt,jobs,artifacts]=await Promise.all([root,attemptRoot,attemptRoot+'/jobs?per_page=100',root+'/artifacts?per_page=100'].map(p=>api.get(p)));return {run,attempt,jobs,artifacts};};
  check(Array.isArray(receipts)&&receipts.length===4&&new Set(receipts.map(r=>r.id)).size===4,'RECEIPTS');
  for(const [i,mode] of modes.entries())for(const [j,kind] of kinds.entries()){
    const receipt=receipts[i*2+j];
    check(receipt?.name===draftArtifactName(c,mode,kind)&&pos(receipt.id)&&digest.test(receipt.digest??'')&&digest.test(receipt.innerDigest??''),'RECEIPT');
    if(kind==='subject')check(digest.test(receipt.subjectDigest??''),'RECEIPT_SUBJECT');
  }
  const started=performance.now();
  const before=await snapshot(), beforeNow=now();
  // Validate provenance, scope, expiry and expected IDs before requesting any bytes.
  for(const [i,mode] of modes.entries())for(const [j,kind] of kinds.entries())
    inspectDraftArtifactMetadata({context:c,mode,kind,receipt:receipts[i*2+j],...before,now:beforeNow});
  const downloadStarted=performance.now();
  const archives=await Promise.all(receipts.map(r=>api.download(r.id)));
  const downloadMs=Math.round(performance.now()-downloadStarted);
  const after=await snapshot(), afterNow=now();
  const observations=[], pairs=[], decodedPairs=[];
  for(const [i,mode] of modes.entries()){
    const decoded=[];
    for(const [j,kind] of kinds.entries()){
      const receipt=receipts[i*2+j],archive=archives[i*2+j];
      const common={context:c,mode,kind,receipt,archive};
      const obs=inspectDraftArtifactReadback({...common,...before,now:beforeNow},{...common,...after,now:afterNow});
      observations.push(obs);
      decoded.push(unwrapDiagnosticArchive(archive,kind));
    }
    decodedPairs.push(decoded);
    const subjectReceipt=receipts[i*2],payloadReceipt=receipts[i*2+1];
    pairs.push(await inspectDiagnosticPair({context:c,mode,subjectZip:decoded[0],payloadZip:decoded[1],subjectDigest:subjectReceipt.subjectDigest,
      subjectZipDigest:subjectReceipt.innerDigest,payloadZipDigest:payloadReceipt.innerDigest}));
  }
  check(pairs[0].logicalSlot===pairs[1].logicalSlot&&pairs[0].eventSha!==pairs[1].eventSha&&
    pairs[0].subjectSha256!==pairs[1].subjectSha256&&pairs[0].payloadZipSha256!==pairs[1].payloadZipSha256,'CROSS_IDENTITY');
  // A true native cross-transport challenge using the downloaded original bytes.
  for(const [i,decoded] of decodedPairs.entries()){
    const subject=decodeInstallerJsonArchive(decoded[0],'subject.json',2097152);
    await assert.rejects(verifyInstallerPayloadArchive(decodedPairs[1-i][1],subject.manifest));
  }
  return {schema:'mid.native-draft-artifact-transport.v1',state:'DIAGNOSTIC_NATIVE_ARCHIVE_ROUNDTRIP_MATCH',diagnosticOnly:true,
    nativeCrossPayloadRejected:true,downloadBytes:archives.reduce((n,b)=>n+b.length,0),downloadMs,totalConsumerMs:Math.round(performance.now()-started),
    context:c,observations,pairs,nativeArtifactTransfer:true,signatureVerified:false,releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,replayAuthorized:false};
}

async function main(){
  const env=process.env,event=JSON.parse(readFileSync(env.GITHUB_EVENT_PATH,'utf8'));
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8',timeout:15000,stdio:['ignore','pipe','pipe']}).trim();
  const file=':.github/workflows/unit-coverage.yml';
  const c=nativeDiagnosticContext(event,env,git('rev-parse','HEAD'),
    git('rev-parse',env.GITHUB_WORKFLOW_SHA+file),git('rev-parse',env.GITHUB_SHA+file),git('rev-parse','HEAD'+file));
  const receipts=[];
  for(const [i,mode] of modes.entries())for(const kind of kinds){
    const prefix=(i===0?'LEGACY':'DIRECT')+'_'+kind.toUpperCase();
    check(num.test(env[prefix+'_ID']??''),'RECEIPT_ID');
    receipts.push({name:draftArtifactName(c,mode,kind),id:Number(env[prefix+'_ID']),digest:env[prefix+'_DIGEST'],
      innerDigest:env[prefix+'_INNER'],...(kind==='subject'?{subjectDigest:env[prefix+'_JSON']}:{})});
  }
  const result=await consumeDiagnosticArchives({context:c,receipts,api:installerReadApi()});
  console.log('MID_GIT_NATIVE_ACTIONS_TRANSPORT '+JSON.stringify({...result,workflowSha:env.GITHUB_WORKFLOW_SHA,eventSha:env.GITHUB_SHA}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  main().catch(e=>{const message=String(e?.message??'');console.error(/^(?:MID_NATIVE_DRAFT_ARTIFACT_|MID_DRAFT_ARTIFACT_|MID_INSTALLER_REUSE_)[A-Z0-9_]{1,120}$/.test(message)?message:'MID_NATIVE_DRAFT_ARTIFACT_UNVERIFIED');process.exitCode=1;});
}
