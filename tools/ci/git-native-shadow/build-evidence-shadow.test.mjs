import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {expectedBuildSubject,inspectBuildSubject,inspectConsumerCompatibility,historicalReleaseIdentities} from './build-evidence-shadow.mjs';
const sha=c=>c.repeat(40),digest=c=>c.repeat(64),hash=b=>createHash('sha256').update(b).digest('hex');
const report={sourceIdentity:{sourceCommitSha:'1d00e967a4d53e562fbcacde9698a34e8d6c0d2a',sourceTreeSha:'360833c880f89a6aca9a379092076feeb0d325c0',sourceInventorySha256:digest('a'),sourcePaths:4301},
  legacyPackageSha:'29cc01b4b5f0267d4f629c48b62aa5dd7e19b0ec',legacyArchive:{archiveSha256:digest('b')}};
const ids=historicalReleaseIdentities(report),execution={repository:'MeteoMartini/MID',repositoryId:1305110795,workflow:'MID Unit Coverage',job:'draft-regression-preflight',
  pr:1149,candidateHead:sha('c'),candidateBase:sha('d'),runId:123,attempt:1};
function subject(mode){
  const id=ids[mode],tree=mode==='legacy'?sha('e'):id.mergeTreeSha;
  const files=['assets/index.js','index.html','version.json'].map(path=>({path,bytes:3,sha256:digest('f')}));
  const assetsSha256=hash(files.map(x=>x.path+'\0'+x.sha256+'\n').join(''));
  const identity={schema:'mid.web-build-identity.v1',version:id.version,sourceGitSha:id.transport.eventSha,builtAtUtc:'2026-12-10T00:00:00.000Z',assetsSha256,assetCount:3};
  const raw=JSON.stringify(identity,null,2)+'\n';files.push({path:'mid-build-identity.json',bytes:Buffer.byteLength(raw),sha256:hash(raw)});
  const inputs={sourceSha:id.transport.eventSha,treeSha:tree,lockSha:digest('1'),environmentSha:digest('2'),node:'v22.23.5',npm:'10.9.9',platform:'linux',arch:'x64',image:'20261129.29.1',preparedVersion:id.version,preparedLockSha:digest('3'),preparedTreeSha256:digest('4')};
  return expectedBuildSubject({releaseIdentity:id,execution,eventTreeSha:tree,manifest:{schema:'mid.build-parity.v1',releaseAuthorized:false,inputs,identity,files},
    prepared:{version:id.version,lockSha:digest('3'),treeSha256:digest('4'),sourceInventorySha256:digest('5'),sourceInventoryFiles:4300},payloadArchive:{sha256:digest(mode==='legacy'?'6':'7'),bytes:123}});
}
const encode=x=>Buffer.from(JSON.stringify(x,null,2)+'\n');
test('Q3b subject binds transport, event/tree, manifest, archive and exact Draft execution',()=>{
  const a=subject('legacy'),b=subject('direct'),raw=encode(a);
  assert.equal(a.logicalSlot,b.logicalSlot);
  assert.equal(inspectBuildSubject(raw,a,hash(raw)).state,'DIAGNOSTIC_SUBJECT_MATCH');
  assert.throws(()=>inspectBuildSubject(raw,b,hash(raw)));
  assert.throws(()=>inspectBuildSubject(raw,a,digest('0')));
  assert.throws(()=>inspectBuildSubject(Buffer.from(JSON.stringify(a)),a,hash(Buffer.from(JSON.stringify(a)))));
  for(const mutate of [x=>x.execution.attempt++,x=>x.execution.runId++,x=>x.execution.candidateHead=sha('9'),
    x=>x.releaseIdentity.transport.eventSha=ids.direct.mergeSha,x=>x.eventTreeSha=ids.direct.mergeTreeSha,
    x=>x.manifest.identity.sourceGitSha=ids.direct.mergeSha,x=>x.manifest.inputs.preparedLockSha=digest('9'),
    x=>x.sourceInventory.sourceInventoryFiles++,x=>x.payloadArchive.sha256=digest('9'),
    x=>x.signatureVerified=true,x=>x.reuseAuthorized=true,x=>x.releaseAuthorized=true,x=>x.writeAuthorized=true,x=>x.testResultsReused=true,x=>x.extra=true]){
    const bad=structuredClone(a);mutate(bad);const bytes=encode(bad);assert.throws(()=>inspectBuildSubject(bytes,a,hash(bytes)));
  }
});
test('Q3b original consumer compatibility: foreign source is fatal, environment drift requires full build',()=>{
  const a=subject('legacy'),b=subject('direct');
  const match=inspectConsumerCompatibility(a,a.manifest.inputs,a.sourceInventory);
  assert.equal(match.state,'DIAGNOSTIC_INPUTS_MATCH');
  assert.equal(match.reuseAuthorized,false);
  assert.throws(()=>inspectConsumerCompatibility(a,b.manifest.inputs,b.sourceInventory));
  assert.throws(()=>inspectConsumerCompatibility(a,{...a.manifest.inputs,preparedTreeSha256:digest('9')},a.sourceInventory));
  assert.throws(()=>inspectConsumerCompatibility(a,a.manifest.inputs,{...a.sourceInventory,sourceInventoryFiles:1}));
  const drift=inspectConsumerCompatibility(a,{...a.manifest.inputs,environmentSha:digest('9')},a.sourceInventory);
  assert.equal(drift.state,'DIAGNOSTIC_FULL_BUILD_REQUIRED');assert.deepEqual(drift.differences,['environmentSha']);
  assert.equal(drift.releaseAuthorized,false);assert.equal(drift.reuseAuthorized,false);
});
