import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {unwrapDiagnosticArchive,nativeDiagnosticContext,consumeDiagnosticArchives} from './actions-artifact-consumer-shadow.mjs';
import {draftArtifactName} from './actions-artifact-shadow.mjs';
import {fixture as artifactFixture} from './actions-artifact-shadow.fixture.mjs';
const zip=(name,extra=false,symlink=false)=>execFileSync('python3',['-I','-S','-c',
  'import io,sys,zipfile,stat; b=io.BytesIO(); z=zipfile.ZipFile(b,"w"); i=zipfile.ZipInfo(sys.argv[1]); i.create_system=3; i.external_attr=((stat.S_IFLNK if sys.argv[3]=="1" else stat.S_IFREG)|0o600)<<16; z.writestr(i,b"inner bytes"); z.writestr("extra",b"x") if sys.argv[2]=="1" else None; z.close();sys.stdout.buffer.write(b.getvalue())',name,extra?'1':'0',symlink?'1':'0']);
test('Q3d native consumer unwraps fixed single outer member only',()=>{
  assert.equal(unwrapDiagnosticArchive(zip('subject.zip'),'subject').toString(),'inner bytes');
  assert.equal(unwrapDiagnosticArchive(zip('payload.zip'),'payload').toString(),'inner bytes');
  for(const raw of [zip('payload.zip'),zip('../subject.zip'),zip('subject.zip',true),zip('subject.zip',false,true),Buffer.from('bad')])
    assert.throws(()=>unwrapDiagnosticArchive(raw,'subject'),/OUTER_ARCHIVE/);
});
test('Q3d consumer independently binds workflow SHA, synthetic merge and actual checkout',()=>{
  const repo={id:1305110795,full_name:'MeteoMartini/MID'},head='a'.repeat(40),base='b'.repeat(40),merge='c'.repeat(40),blob='d'.repeat(40);
  const branch='chatgpt/v0.9.85.599-git-native-release-shadow';
  const event={repository:repo,pull_request:{number:1149,draft:true,head:{sha:head,ref:branch,repo},base:{sha:base,ref:'main',repo}}};
  const env={GITHUB_ACTIONS:'true',GITHUB_EVENT_NAME:'pull_request',GITHUB_WORKFLOW:'MID Unit Coverage',GITHUB_JOB:'git-native-shadow-consumer',
    GITHUB_REPOSITORY:repo.full_name,GITHUB_REPOSITORY_ID:String(repo.id),GITHUB_HEAD_REF:branch,GITHUB_BASE_REF:'main',GITHUB_SHA:merge,
    GITHUB_WORKFLOW_SHA:merge,PRODUCER_EVENT_SHA:merge,PRODUCER_WORKFLOW_SHA:merge,GITHUB_REF:'refs/pull/1149/merge',
    GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/unit-coverage.yml@refs/pull/1149/merge',GITHUB_RUN_ID:'15',GITHUB_RUN_ATTEMPT:'2'};
  assert.equal(nativeDiagnosticContext(event,env,head,blob,blob,blob).apiHead,head);
  for(const bad of [{...env,PRODUCER_WORKFLOW_SHA:head},{...env,PRODUCER_EVENT_SHA:head},{...env,GITHUB_JOB:'unit-coverage'},{...env,GITHUB_REF:'refs/heads/main'}])
    assert.throws(()=>nativeDiagnosticContext(event,bad,head,blob,blob,blob),/MID_NATIVE_DRAFT_ARTIFACT/);
  assert.throws(()=>nativeDiagnosticContext(event,env,head,head,blob,blob),/WORKFLOW_IDENTITY/);
  assert.throws(()=>nativeDiagnosticContext(event,env,merge,blob,blob,blob),/WORKFLOW_IDENTITY/);
});
test('Q3d native consumer fails closed on incomplete or duplicate receipts before API access',async()=>{
  let calls=0;const api={get:()=>{calls++;throw Error('unexpected');},download:()=>{calls++;throw Error('unexpected');}};
  for(const receipts of [[],[{id:1},{id:1},{id:2},{id:3}]])
    await assert.rejects(consumeDiagnosticArchives({context:{},receipts,api}),/RECEIPTS/);
  assert.equal(calls,0);
});

test('Q3d consumer rejects foreign metadata before downloading any artifact',async()=>{
 function native(){
  const f=artifactFixture(),all=['legacy-zip-v1','git-tree-v2'].flatMap(mode=>['subject','payload'].map(kind=>artifactFixture(mode,kind)));
  const receipts=all.map((x,i)=>({...x.receipt,id:i+1,innerDigest:'b'.repeat(64),subjectDigest:'c'.repeat(64)}));
  const snapshot={run:f.run,attempt:f.attempt,jobs:{total_count:1,jobs:[{...f.jobs.jobs[0],steps:all.map(x=>({...x.jobs.jobs[0].steps[0]}))}]},artifacts:{total_count:4,artifacts:all.map((x,i)=>({...x.artifacts.artifacts[0],id:i+1}))}};
  return {context:f.context,receipts,snapshot,now:()=>f.now};
 }
 const cases=[['RUN',f=>f.snapshot.run.head_repository.id=1],['RUN',f=>f.snapshot.attempt.head_sha='e'.repeat(40)],
  ['JOB_IDENTITY',f=>f.snapshot.jobs.jobs[0].head_sha='e'.repeat(40)],
  ['UPLOAD_STEP',f=>{const s=f.snapshot.jobs.jobs[0].steps;[s[0].number,s[1].number]=[s[1].number,s[0].number];}],
  ['UPLOAD_STEP',f=>{const s=f.snapshot.jobs.jobs[0].steps;s[1].number=s[0].number;}],
  ['UPLOAD_STEP',f=>{f.snapshot.jobs.jobs[0].steps.pop();}],['ARTIFACT_IDENTITY',f=>f.snapshot.artifacts.artifacts[2].workflow_run.id=16]];
 for(const [code,mutate] of [[null,()=>{}],...cases]){
  const f=native();mutate(f);let downloads=0;
  const api={get:async p=>p.endsWith('/jobs?per_page=100')?f.snapshot.jobs:p.endsWith('/artifacts?per_page=100')?f.snapshot.artifacts:p.includes('/attempts/')?f.snapshot.attempt:f.snapshot.run,
   download:async()=>{downloads++;throw Error('REACHED_DOWNLOAD');}};
  await assert.rejects(consumeDiagnosticArchives({...f,api}),code?new RegExp('MID_DRAFT_ARTIFACT_'+code):/REACHED_DOWNLOAD/);
  assert.equal(downloads,code?0:4);
 }
});
