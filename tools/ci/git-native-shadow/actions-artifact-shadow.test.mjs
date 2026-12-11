import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './actions-artifact-shadow.fixture.mjs';
import {inspectDraftArtifact,inspectDraftArtifactMetadata,inspectDraftArtifactReadback} from './actions-artifact-shadow.mjs';
const A='a'.repeat(40),B='b'.repeat(40),C='c'.repeat(40);
test('Q3d exact diagnostic outer bytes for both modes and artifact kinds; all authorities false',()=>{
  const names=new Set();
  for(const mode of ['legacy-zip-v1','git-tree-v2'])for(const kind of ['payload','subject']){
    const v=inspectDraftArtifact(fixture(mode,kind));
    assert.equal(v.uploadStepNumber,mode==='legacy-zip-v1'?(kind==='subject'?10:11):(kind==='subject'?12:13));
    assert.equal(v.state,'DIAGNOSTIC_OUTER_ARCHIVE_MATCH');assert.equal(v.apiHead,A);assert.equal(v.candidateHead,A);names.add(v.name);
    for(const k of ['nativeArtifactTransfer','signatureVerified','releaseAuthorized','reuseAuthorized','writeAuthorized','replayAuthorized'])assert.equal(v[k],false);
  }
  assert.equal(names.size,4);
});
test('Q3d rejects missing, stale, foreign, crossed, expired, ambiguous or corrupted evidence',()=>{
  const cases=[
    ['stale attempt',x=>x.attempt.run_attempt=1],['foreign run',x=>x.run.id=16],['foreign repo',x=>x.run.head_repository={id:4,full_name:'foreign/repo'}],
    ['wrong workflow',x=>x.run.workflow_id=9],['wrong context head',x=>x.context.apiHead=C],['wrong PR head repository',x=>x.run.pull_requests[0].head.repo={id:1}],['wrong PR base ref',x=>x.attempt.pull_requests[0].base.ref='mid-stable'],['wrong PR head',x=>x.run.pull_requests[0].head.sha=B],['wrong base',x=>x.attempt.pull_requests[0].base.sha=A],
    ['wrong job head',x=>x.jobs.jobs[0].head_sha=C],['wrong job attempt',x=>x.jobs.jobs[0].run_attempt=1],['failed producer',x=>x.jobs.jobs[0].conclusion='failure'],
    ['missing step',x=>x.jobs.jobs[0].steps=[]],['wrong step',x=>x.jobs.jobs[0].steps[0].name='other'],['wrong upload number',x=>x.jobs.jobs[0].steps[0].number=12],['duplicate upload number',x=>x.jobs.jobs[0].steps.push({...x.jobs.jobs[0].steps[0],name:'unrelated step'})],['failed upload',x=>x.jobs.jobs[0].steps[0].conclusion='failure'],
    ['invalid timestamp',x=>x.jobs.jobs[0].steps[0].started_at='2026-02-31T00:00:00Z'],['old artifact',x=>x.artifacts.artifacts[0].created_at='2026-12-10T17:59:59Z'],
    ['late artifact',x=>x.artifacts.artifacts[0].created_at='2026-12-10T18:00:02Z'],['expired flag',x=>x.artifacts.artifacts[0].expired=true],['expired time',x=>x.artifacts.artifacts[0].expires_at='2026-12-10T18:00:02Z'],
    ['incomplete inventory',x=>x.artifacts.total_count=2],['pagination boundary',x=>x.artifacts.total_count=100],['ambiguous same name',x=>{x.artifacts.total_count=2;x.artifacts.artifacts.push({...x.artifacts.artifacts[0],id:20});}],
    ['foreign artifact',x=>x.artifacts.artifacts[0].workflow_run.id=16],['wrong artifact head',x=>x.artifacts.artifacts[0].workflow_run.head_sha=C],['wrong branch',x=>x.artifacts.artifacts[0].workflow_run.head_branch='main'],
    ['receipt drift',x=>x.receipt.id=20],['receipt digest drift',x=>x.receipt.digest='0'.repeat(64)],['missing digest',x=>x.artifacts.artifacts[0].digest=null],
    ['corrupt bytes',x=>x.archive[0]^=1],['wrong size',x=>x.artifacts.artifacts[0].size_in_bytes++],['cross mode',x=>x.mode='legacy-zip-v1'],['cross kind',x=>x.kind='subject'],
  ];
  for(const [name,mutate] of cases){const x=fixture();mutate(x);assert.throws(()=>inspectDraftArtifact(x),/MID_DRAFT_ARTIFACT_/,name);}
});
test('Q3d re-read rejects replacement and expiry; allows only immutable transport evidence',()=>{
  const a=fixture(),b=fixture();b.run.status='completed';b.run.conclusion='success';b.now++;
  assert.deepEqual(inspectDraftArtifactReadback(a,b),inspectDraftArtifact(a));
  const replacement=fixture();replacement.receipt.id=20;replacement.artifacts.artifacts[0].id=20;
  assert.throws(()=>inspectDraftArtifactReadback(a,replacement),/READBACK_DRIFT/);
  const changedStep=fixture();changedStep.jobs.jobs[0].steps[0].number=12;
  assert.throws(()=>inspectDraftArtifactReadback(a,changedStep),/UPLOAD_STEP/);
  const changedTime=fixture();changedTime.jobs.jobs[0].steps[0].started_at='2026-12-10T17:59:59Z';
  assert.throws(()=>inspectDraftArtifactReadback(a,changedTime),/READBACK_DRIFT/);
  const reversed=fixture();reversed.now--;
  assert.throws(()=>inspectDraftArtifactReadback(a,reversed),/READBACK_TIME/);
  const expired=fixture();expired.now=Date.parse('2026-12-11T18:00:01Z');
  assert.throws(()=>inspectDraftArtifactReadback(a,expired),/ARTIFACT_CHRONOLOGY/);
});

test('Q3d metadata is validated without archive bytes before any download',()=>{
  const a=fixture();delete a.archive;
  const meta=inspectDraftArtifactMetadata(a);
  assert.equal(meta.state,'DIAGNOSTIC_ARTIFACT_METADATA_MATCH');assert.equal(meta.nativeArtifactTransfer,false);
  a.receipt.id++;assert.throws(()=>inspectDraftArtifactMetadata(a),/ARTIFACT_IDENTITY/);
});

test('Q3d metadata rejects unrelated branches before examining run provenance',()=>{
 for(const branch of ['chatgpt/v0.9.85.599-other','chatgpt/vx-git-native-release-shadow','codex/v0.9.85-git-native-release-shadow','foreign/v0.9.85.599-git-native-release-shadow']){
  const f=fixture();f.context.headBranch=branch;assert.throws(()=>inspectDraftArtifactMetadata(f),/MID_DRAFT_ARTIFACT_CONTEXT/);
 }
});
