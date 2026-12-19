// Diagnostic Q3b: typed subject and actual local artifact roundtrip.
// No signature claim, native Installer host authority, upload, activation or write adapter.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {validateReleaseIdentity,compareReleaseIdentity} from './release-identity-v2.mjs';
import {logicalDispatchSlot} from './dispatch-identity-shadow.mjs';
import {validateManifest} from '../build-parity.mjs';
import {compareInstallerConsumerInputs} from '../installer-build-reuse.mjs';

const sha=/^[a-f0-9]{40}$/, digest=/^[a-f0-9]{64}$/;
const positive=n=>Number.isSafeInteger(n)&&n>0;
const exact=(v,ks)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).sort().join(',')===ks.split(',').sort().join(',');
const hash=b=>createHash('sha256').update(b).digest('hex');
const canonical=o=>JSON.stringify(o,null,2)+'\n';
const hold=(state,extra={})=>Object.freeze({schema:'mid.build-evidence-shadow-result.v1',diagnosticOnly:true,state,...extra,
  releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,signatureVerified:false,testResultsReused:false});
const contextKeys='repository,repositoryId,workflow,job,pr,candidateHead,candidateBase,runId,attempt';
const contextValid=c=>exact(c,contextKeys)&&c.repository==='MeteoMartini/MID'&&c.repositoryId===1305110795&&
  c.workflow==='MID Unit Coverage'&&c.job==='draft-regression-preflight'&&positive(c.pr)&&positive(c.runId)&&positive(c.attempt)&&c.attempt<=20&&
  sha.test(c.candidateHead??'')&&sha.test(c.candidateBase??'')&&c.candidateHead!==c.candidateBase;
const archiveValid=a=>exact(a,'sha256,bytes')&&digest.test(a.sha256??'')&&positive(a.bytes)&&a.bytes<=41943040;
const inventoryValid=i=>exact(i,'sourceInventorySha256,sourceInventoryFiles')&&digest.test(i.sourceInventorySha256??'')&&
  positive(i.sourceInventoryFiles)&&i.sourceInventoryFiles<=30000;
const sourceInventory=p=>({sourceInventorySha256:p.sourceInventorySha256,sourceInventoryFiles:p.sourceInventoryFiles});

export function expectedBuildSubject({releaseIdentity,execution,eventTreeSha,manifest,prepared,payloadArchive}){
  validateReleaseIdentity(releaseIdentity);assert.ok(contextValid(execution));
  assert.match(eventTreeSha,sha);
  if(releaseIdentity.transport.kind==='git-tree-v2')assert.equal(eventTreeSha,releaseIdentity.mergeTreeSha);
  else assert.notEqual(eventTreeSha,releaseIdentity.mergeTreeSha);
  validateManifest(manifest);
  assert.equal(manifest.inputs.sourceSha,releaseIdentity.transport.eventSha);
  assert.equal(manifest.inputs.treeSha,eventTreeSha);
  assert.equal(manifest.identity.sourceGitSha,releaseIdentity.transport.eventSha);
  assert.equal(manifest.identity.version,releaseIdentity.version);
  assert.equal(manifest.inputs.preparedVersion,releaseIdentity.version);
  assert.equal(prepared.version,releaseIdentity.version);
  assert.equal(manifest.inputs.preparedLockSha,prepared.lockSha);
  assert.equal(manifest.inputs.preparedTreeSha256,prepared.treeSha256);
  const inventory=sourceInventory(prepared);
  assert.ok(inventoryValid(inventory)&&archiveValid(payloadArchive));
  return {schema:'mid.installer-build-evidence.v2.shadow',diagnosticOnly:true,
    releaseIdentity,execution,eventTreeSha,logicalSlot:logicalDispatchSlot(releaseIdentity),
    manifest,sourceInventory:inventory,payloadArchive,
    releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,signatureVerified:false,testResultsReused:false};
}

export function inspectBuildSubject(bytes,expected,expectedSha256) {
  assert.ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=2097152);
  assert.match(expectedSha256,digest);assert.equal(hash(bytes),expectedSha256,'subject digest');
  const actual=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  assert.equal(canonical(actual),bytes.toString('utf8'),'subject canonical bytes');
  assert.ok(exact(actual,'schema,diagnosticOnly,releaseIdentity,execution,eventTreeSha,logicalSlot,manifest,sourceInventory,payloadArchive,releaseAuthorized,reuseAuthorized,writeAuthorized,signatureVerified,testResultsReused'));
  assert.equal(actual.schema,'mid.installer-build-evidence.v2.shadow');assert.equal(actual.diagnosticOnly,true);
  for(const k of ['releaseAuthorized','reuseAuthorized','writeAuthorized','signatureVerified','testResultsReused'])assert.equal(actual[k],false);
  compareReleaseIdentity(actual.releaseIdentity,expected.releaseIdentity);
  assert.ok(contextValid(actual.execution));assert.deepEqual(actual.execution,expected.execution);
  assert.equal(actual.eventTreeSha,expected.eventTreeSha);
  assert.equal(actual.logicalSlot,logicalDispatchSlot(actual.releaseIdentity));
  validateManifest(actual.manifest);
  assert.deepEqual(actual.manifest,expected.manifest);
  assert.equal(actual.manifest.inputs.sourceSha,actual.releaseIdentity.transport.eventSha);
  assert.equal(actual.manifest.inputs.treeSha,actual.eventTreeSha);
  assert.equal(actual.manifest.identity.version,actual.releaseIdentity.version);
  assert.ok(inventoryValid(actual.sourceInventory)&&archiveValid(actual.payloadArchive));
  assert.deepEqual(actual.sourceInventory,expected.sourceInventory);assert.deepEqual(actual.payloadArchive,expected.payloadArchive);
  assert.deepEqual(actual,expected);
  return hold('DIAGNOSTIC_SUBJECT_MATCH',{subjectSha256:expectedSha256,eventSha:actual.releaseIdentity.transport.eventSha,
    transport:actual.releaseIdentity.transport.kind,logicalSlot:actual.logicalSlot});
}

export function inspectConsumerCompatibility(subject,independentInputs,independentInventory){
  // The original comparator rejects source/lock/identity drift; only genuine
  // toolchain/public-environment differences request a full build. Still no reuse.
  const compatibility=compareInstallerConsumerInputs(subject,independentInputs,independentInventory);
  assert.equal(compatibility.releaseAuthorized,false);assert.equal(compatibility.testResultsReused,false);
  return hold(compatibility.differences.length?'DIAGNOSTIC_FULL_BUILD_REQUIRED':'DIAGNOSTIC_INPUTS_MATCH',
    {differences:compatibility.differences});
}

export function historicalReleaseIdentities(report){
  const merge='1d00e967a4d53e562fbcacde9698a34e8d6c0d2a',tree='360833c880f89a6aca9a379092076feeb0d325c0',
    pkg='29cc01b4b5f0267d4f629c48b62aa5dd7e19b0ec',base='10deb7424ede743188a94da975a5f6cfde393f41';
  assert.equal(report.sourceIdentity.sourceCommitSha,merge);assert.equal(report.sourceIdentity.sourceTreeSha,tree);
  assert.equal(report.legacyPackageSha,pkg);
  const common={schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version:'0.9.85.598',
    pr:1144,baseSha:base,headSha:'04ee0615da7f38dddb1174023fd27df2c3451455',mergeSha:merge,mergeTreeSha:tree,workflowSha:base,sourceRunId:48474812275,sourceAttempt:1};
  const legacy={...common,transport:{kind:'legacy-zip-v1',eventSha:pkg,packageSha:pkg,archiveSha256:report.legacyArchive.archiveSha256}};
  const direct={...common,transport:{kind:'git-tree-v2',eventSha:merge,projection:'mid.prebuild-source.v1',
    sourceInventorySha256:report.sourceIdentity.sourceInventorySha256,sourcePaths:report.sourceIdentity.sourcePaths}};
  validateReleaseIdentity(legacy);validateReleaseIdentity(direct);assert.equal(logicalDispatchSlot(legacy),logicalDispatchSlot(direct));
  return {legacy,direct};
}

const zipPayload=String.raw`
import json,os,stat,sys,zipfile
from pathlib import Path
root=Path(sys.argv[1]); manifest=json.loads(Path(sys.argv[2]).read_bytes()); out=sys.argv[3]
with zipfile.ZipFile(out,'x',compression=zipfile.ZIP_DEFLATED) as z:
 for row in sorted(manifest['files'],key=lambda x:x['path']):
  name=row['path']; path=root.joinpath(*name.split('/'))
  assert path.is_file() and not path.is_symlink() and path.stat().st_size==row['bytes']
  assert path.resolve().is_relative_to(root.resolve())
  z.write(path,name)
`;
const verifyLocal=String.raw`
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const [root,subjectZip,payloadZip,otherPayloadZip]=process.argv.slice(1);
const {decodeInstallerJsonArchive,verifyInstallerPayloadArchive}=await import(pathToFileURL(join(root,'tools/ci/installer-reuse-transport.mjs')));
const subject=decodeInstallerJsonArchive(readFileSync(subjectZip),'subject.json',2097152);
const verified=await verifyInstallerPayloadArchive(readFileSync(payloadZip),subject.manifest);
assert.equal(verified.releaseAuthorized,false);assert.equal(verified.testResultsReused,false);
assert.equal(verified.archiveSha256,subject.payloadArchive.sha256);
await assert.rejects(verifyInstallerPayloadArchive(readFileSync(otherPayloadZip),subject.manifest));
process.stdout.write(JSON.stringify({subject,verified,crossPayloadRejected:true}));
`;

export function runBuildEvidenceShadow({records,roots,work,report,execution,run,exportDirectory=null}){
  assert.ok(contextValid(execution));assert.equal(records.length,2);assert.equal(roots.length,2);
  const identities=historicalReleaseIdentities(report);
  const items=[];
  for(const [i,mode] of ['legacy','direct'].entries()){
    const root=roots[i],record=records[i],dir=join(work,'evidence-'+mode);mkdirSync(dir);
    // Exact original verifier is present in both immutable historical checkouts.
    assert.equal(run('git',['rev-parse','HEAD:tools/ci/installer-reuse-transport.mjs'],root).trim(),'7c8105f63ae4e8fb7472c7174e3032ca871056ef');
    validateManifest(record.manifest);
    const manifestFile=join(dir,'manifest.json'),payloadZip=join(dir,'payload.zip');
    writeFileSync(manifestFile,canonical(record.manifest),{flag:'wx'});
    run('python3',['-B','-c',zipPayload,join(root,'dist'),manifestFile,payloadZip],root,60000);
    const bytes=readFileSync(payloadZip),payloadArchive={sha256:hash(bytes),bytes:statSync(payloadZip).size};
    assert.equal(bytes.length,payloadArchive.bytes);
    const expected=expectedBuildSubject({releaseIdentity:identities[mode],execution,eventTreeSha:record.manifest.inputs.treeSha,
      manifest:record.manifest,prepared:record.prepared,payloadArchive});
    const subjectBytes=Buffer.from(canonical(expected)),subjectSha256=hash(subjectBytes);
    writeFileSync(join(dir,'subject.json'),subjectBytes,{flag:'wx'});
    const subjectZip=join(dir,'subject.zip');
    run('python3',['-B','-c','import sys,zipfile; z=zipfile.ZipFile(sys.argv[1],"x",compression=zipfile.ZIP_DEFLATED); z.write(sys.argv[2],"subject.json"); z.close()',subjectZip,join(dir,'subject.json')],root);
    items.push({root,expected,subjectBytes,subjectSha256,subjectZip,payloadZip});
  }
  const observations=[];
  for(const [i,item] of items.entries()){
    const other=items[1-i];
    const verified=JSON.parse(run('node',['--input-type=module','-e',verifyLocal,item.root,item.subjectZip,item.payloadZip,other.payloadZip],item.root,60000));
    assert.deepEqual(verified.subject,item.expected);
    const bytes=Buffer.from(canonical(verified.subject));
    const subject=inspectBuildSubject(bytes,item.expected,item.subjectSha256);
    assert.throws(()=>inspectBuildSubject(bytes,other.expected,item.subjectSha256));
    const compatible=inspectConsumerCompatibility(verified.subject,records[i].manifest.inputs,sourceInventory(records[i].prepared));
    assert.equal(compatible.state,'DIAGNOSTIC_INPUTS_MATCH');
    assert.throws(()=>inspectConsumerCompatibility(verified.subject,records[1-i].manifest.inputs,sourceInventory(records[1-i].prepared)));
    const drift=inspectConsumerCompatibility(verified.subject,{...records[i].manifest.inputs,environmentSha:'0'.repeat(64)},sourceInventory(records[i].prepared));
    assert.equal(drift.state,'DIAGNOSTIC_FULL_BUILD_REQUIRED');
    assert.deepEqual(drift.differences,['environmentSha']);
    observations.push({...subject,payloadArchive:verified.subject.payloadArchive,files:verified.verified.files,bytes:verified.verified.bytes,crossPayloadRejected:verified.crossPayloadRejected});
  }
  assert.notEqual(observations[0].subjectSha256,observations[1].subjectSha256);
  assert.notEqual(observations[0].payloadArchive.sha256,observations[1].payloadArchive.sha256);
  // Export only already verified diagnostic archives; do not rebuild or activate.
  if(exportDirectory!==null){
    mkdirSync(exportDirectory,{mode:0o700});
    for(const [i,item] of items.entries()){
      const mode=identities[i===0?'legacy':'direct'].transport.kind;
      const out=join(exportDirectory,mode);mkdirSync(out,{mode:0o700});
      for(const [name,bytes] of [['subject.zip',readFileSync(item.subjectZip)],['payload.zip',readFileSync(item.payloadZip)],['subject.json',item.subjectBytes]])
        writeFileSync(join(out,name),bytes,{flag:'wx',mode:0o600});
    }
  }
  return hold('DIAGNOSTIC_LOCAL_ARTIFACT_ROUNDTRIP_MATCH',{execution,observations,crossSubjectRejected:true,
    crossConsumerRejected:true,environmentDriftRequiresFullBuild:true,localArchiveVerification:true,nativeArtifactTransfer:false,
    limitations:['Actual historical diagnostic build bytes packed/decoded locally using original transport verifier.',
      'Draft execution identity, not a protected Installer run; no native upload/download, signature, activation or release.']});
}
