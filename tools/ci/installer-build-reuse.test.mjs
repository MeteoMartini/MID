import test from 'node:test';
import './installer-payload-stage.test.mjs';
import './installer-signature-envelope.test.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,readdir,rm,writeFile,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {INSTALLER_SNAPSHOT_MAX,parseInstallerSourceSnapshot,parseInstallerSnapshot} from './protected-installer-payload.mjs';
import {installerNativeContext} from './installer-reuse-native.mjs';
import {decodeInstallerJsonArchive,verifyInstallerPayloadArchive} from './installer-reuse-transport.mjs';
import {INSTALLER_BUILD_STEPS,inspectInstallerBuildProducer,installerSnapshotSourceInventory,verifyCapturedInstallerBuild,createInstallerBuildEvidence,validateInstallerBuildEvidence,verifyInstallerReuseSignature,installerReuseVerificationArgs,compareInstallerConsumerInputs,collectInstallerBuildEvidence} from './installer-build-reuse.mjs';
const h=b=>createHash('sha256').update(b).digest('hex'),canonical=x=>JSON.stringify(x,null,2)+'\n';
const SHA='a'.repeat(40),HASH='b'.repeat(64),version='0.9.85.573';
const ctx={repo:'MeteoMartini/MID',repoId:1305110795,runId:700,attempt:1,packageSha:SHA};
const t=n=>new Date(Date.parse('2026-12-05T10:00:00Z')+n*1000).toISOString();
const clone=x=>structuredClone(x);
function fixture(){
 const steps=INSTALLER_BUILD_STEPS.map((name,i)=>({name,number:i+1,status:'completed',conclusion:'success',started_at:t(i*2),completed_at:t(i*2+1)}));
 const job={id:701,name:'Release-Core, Build, Audit und iOS prüfen',run_id:700,run_attempt:1,head_sha:SHA,status:'completed',conclusion:'success',started_at:t(0),completed_at:t(30),steps};
 const run={id:700,run_attempt:1,head_sha:SHA,event:'workflow_dispatch',head_branch:'main',path:'.github/workflows/install-mid.yml',repository:{id:1305110795,full_name:'MeteoMartini/MID'},head_repository:{id:1305110795,full_name:'MeteoMartini/MID'},workflow_id:999,status:'in_progress',conclusion:null};
 const names={inputs:['mid-installer-inputs',6],build:['mid-installer-build',9],payload:['mid-installer-payload',10],snapshot:['mid-built',13]};
 const artifacts=Object.entries(names).map(([k,[prefix,i]],n)=>({id:801+n,name:prefix+'-700-1',digest:'sha256:'+h(k),size_in_bytes:100+n,expired:false,created_at:t(i*2),expires_at:t(86400),workflow_run:{id:700,repository_id:1305110795,head_repository_id:1305110795,head_branch:'main',head_sha:SHA}}));
 const native={run,attempt:clone(run),jobs:{total_count:1,jobs:[job]},artifacts:{total_count:4,artifacts}};
 const o=inspectInstallerBuildProducer(native,ctx);
 const original={sourceSha:SHA,treeSha:'c'.repeat(40),lockSha:HASH,environmentSha:HASH,node:'v22.23.5',npm:'10.9.9',platform:'linux',arch:'x64',image:'20261201.1'};
 const input={...original,preparedVersion:version,preparedLockSha:HASH,preparedTreeSha256:HASH};
 const bytes={'index.html':'<p>MID</p>','version.json':canonical({version})};
 const files=Object.entries(bytes).map(([path,b])=>({path,bytes:Buffer.byteLength(b),sha256:h(b)}));
 const assetHash=createHash('sha256');for(const f of files.sort((a,b)=>a.path<b.path?-1:1))assetHash.update(f.path+'\0'+f.sha256+'\n');
 const identity={schema:'mid.web-build-identity.v1',sourceGitSha:SHA,version,builtAtUtc:t(14.5),assetCount:2,assetsSha256:assetHash.digest('hex')};
 const identityRaw=canonical(identity);files.push({path:'mid-build-identity.json',bytes:Buffer.byteLength(identityRaw),sha256:h(identityRaw)});
 const manifest={schema:'mid.build-parity.v1',releaseAuthorized:false,inputs:input,files,identity};
 const iosRaw=canonical({releaseVersion:version,updatedAt:t(10),other:1});
 const sources=[{path:'package.json',bytes:2,sha256:h('{}'),executable:false},{path:'MID_IOS_STATUS.json',bytes:Buffer.byteLength(iosRaw),sha256:h(iosRaw),executable:false}];
 const parsed={sources,iosRaw,files:[...files].reverse(),identityRaw};
 const fp=installerSnapshotSourceInventory(parsed,version);
 const capture={schema:'mid.installer-build-inputs.v1',context:clone(ctx),capturedAt:t(10.5),record:{original,preparation:{version,exactSha256:HASH,treeSha256:HASH,lockSha:HASH,...fp}},releaseAuthorized:false,reuseAuthorized:false};
 const args={capture,manifest,parsed,observation:o,context:ctx,issuedAt:t(60),notAfter:t(3660)};
 return {native,o,capture,manifest,parsed,args,fp,inputs:input};
}
function verified(bytes){
 const workflow='https://github.com/MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',invocation='https://github.com/MeteoMartini/MID/actions/runs/700/attempts/1';
 return [{verificationResult:{signature:{certificate:{sourceRepositoryURI:'https://github.com/MeteoMartini/MID',sourceRepositoryIdentifier:'1305110795',sourceRepositoryDigest:SHA,sourceRepositoryRef:'refs/heads/main',issuer:'https://token.actions.githubusercontent.com',runnerEnvironment:'github-hosted',buildSignerURI:workflow,buildSignerDigest:SHA,buildConfigURI:workflow,buildConfigDigest:SHA,buildTrigger:'workflow_dispatch',runInvocationURI:invocation}},verifiedTimestamps:[{type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:t(60)}],statement:{_type:'https://in-toto.io/Statement/v1',predicateType:'https://slsa.dev/provenance/v1',subject:[{name:'subject.json',digest:{sha256:h(bytes)}}],predicate:{runDetails:{metadata:{invocationId:invocation}}}}}}];
}
test('complete same-run native producer, captured source, bytes and online verified signature bind consumer inputs',()=>{
 const f=fixture(),proof=verifyCapturedInstallerBuild(f.capture,f.manifest,f.parsed,f.o,ctx);assert.deepEqual(proof.sourceInventory,f.fp);
 const r=createInstallerBuildEvidence(f.args),bytes=Buffer.from(canonical(r));
 assert.deepEqual(verifyInstallerReuseSignature(bytes,verified(bytes),ctx,Date.parse(t(61))),r);
 assert.equal(compareInstallerConsumerInputs(r,f.inputs,f.fp).state,'AUTHENTICATED_INPUTS_MATCH');
 const args=installerReuseVerificationArgs('/private/subject.json',ctx);
 assert.ok(args.includes('--deny-self-hosted-runners'));assert.ok(!args.includes('--bundle'));assert.equal(args.filter(x=>x===SHA).length,2);
 assert.equal(r.releaseAuthorized,false);assert.equal(r.testResultsReused,false);
});
for(const [name,mutate] of [
 ['cross run',f=>f.native.run.id++],['mixed attempt',f=>f.native.attempt.run_attempt++],['fork',f=>f.native.run.head_repository.id++],
 ['non-main',f=>f.native.run.head_branch='other'],['non-dispatch',f=>f.native.run.event='push'],['foreign workflow',f=>f.native.run.path='.github/workflows/other.yml'],
 ['unproven run completion',f=>{f.native.run.status='completed';f.native.run.conclusion='failure';}],['workflow identity drift',f=>f.native.attempt.workflow_id++],
 ['incomplete jobs',f=>f.native.jobs.total_count++],['duplicate jobs',f=>{f.native.jobs.jobs.push(clone(f.native.jobs.jobs[0]));f.native.jobs.total_count++;}],
 ['foreign core',f=>f.native.jobs.jobs[0].head_sha='d'.repeat(40)],['failed core',f=>f.native.jobs.jobs[0].conclusion='failure'],
 ['missing step',f=>f.native.jobs.jobs[0].steps.splice(7,1)],['skipped build',f=>f.native.jobs.jobs[0].steps[7].conclusion='skipped'],
 ['reordered steps',f=>f.native.jobs.jobs[0].steps[7].number=1],['overlapping capture',f=>f.native.jobs.jobs[0].steps[6].completed_at=t(20)],
 ['incomplete artifacts',f=>f.native.artifacts.total_count++],['expired payload',f=>f.native.artifacts.artifacts[2].expired=true],
 ['wrong digest type',f=>f.native.artifacts.artifacts[2].digest=[f.native.artifacts.artifacts[2].digest]],['wrong artifact sha',f=>f.native.artifacts.artifacts[0].workflow_run.head_sha='d'.repeat(40)],
 ['late replaced capture',f=>f.native.artifacts.artifacts[0].created_at=t(24)],['oversized snapshot',f=>f.native.artifacts.artifacts[3].size_in_bytes=INSTALLER_SNAPSHOT_MAX+1],
 ['oversized web payload',f=>f.native.artifacts.artifacts[2].size_in_bytes=41943041],
 ['oversized capture',f=>f.native.artifacts.artifacts[0].size_in_bytes=262145],
 ['oversized build',f=>f.native.artifacts.artifacts[1].size_in_bytes=2097153],
 ['duplicate names',f=>f.native.artifacts.artifacts[1].name=f.native.artifacts.artifacts[0].name]
])test('native producer refuses '+name,()=>{const f=fixture();mutate(f);assert.throws(()=>inspectInstallerBuildProducer(f.native,ctx));});
test('snapshot metadata and signed evidence share a separate resource envelope',()=>{
 for(const size of [41953332,INSTALLER_SNAPSHOT_MAX]){
  const f=fixture();f.native.artifacts.artifacts[3].size_in_bytes=size;
  assert.equal(inspectInstallerBuildProducer(f.native,ctx).artifacts.snapshot.size,size);
  const r=createInstallerBuildEvidence(f.args);r.observation.artifacts.snapshot.size=size;
  assert.equal(validateInstallerBuildEvidence(r,Date.parse(t(61))),r);
  for(const [kind,bad] of [['inputs',262145],['build',2097153],['payload',41943041],['snapshot',INSTALLER_SNAPSHOT_MAX+1]]){
   const b=clone(r);b.observation.artifacts[kind].size=bad;
   assert.throws(()=>validateInstallerBuildEvidence(b,Date.parse(t(61))),/EVIDENCE_ARTIFACT/);
  }
 }
});
test('actual archive above former 40 MiB ceiling passes both independent snapshot readers',()=>{
 const raw=execFileSync('python3',['-I','-S','-c',String.raw`
import gzip,hashlib,io,json,sys,tarfile,zipfile
tar=io.BytesIO();inventory={}
with tarfile.open(fileobj=tar,mode='w') as t:
 for name,data in [('large.bin',bytes(41*1024*1024)),('dist/mid-build-identity.json',b'{}'),('MID_IOS_STATUS.json',b'{}')]:
  info=tarfile.TarInfo(name);info.size=len(data);t.addfile(info,io.BytesIO(data));inventory[name]=hashlib.sha256(data).hexdigest()
archive=gzip.compress(tar.getvalue(),compresslevel=0,mtime=0)
with zipfile.ZipFile(sys.stdout.buffer,'w',zipfile.ZIP_STORED) as z:
 z.writestr('release.tar.gz',archive)
 z.writestr('manifest.json',json.dumps({'schema':1,'event':sys.argv[1],'archiveSha256':hashlib.sha256(archive).hexdigest(),'files':inventory}))
`,SHA],{timeout:15000,maxBuffer:44*1024*1024,stdio:['ignore','pipe','pipe']});
 assert.ok(raw.length>41943040);
 const meta={size:raw.length,digest:'sha256:'+h(raw),packageSha:SHA};
 const web=parseInstallerSnapshot(raw,meta),source=parseInstallerSourceSnapshot(raw,meta);
 assert.equal(web.snapshotFiles,3);assert.equal(source.snapshotFiles,3);
 assert.deepEqual(web.files,source.files);assert.equal(web.snapshotArchiveSha256,source.snapshotArchiveSha256);
});
test('both snapshot readers reject an oversized archive before inspecting its digest or content',()=>{
 const raw=Buffer.alloc(INSTALLER_SNAPSHOT_MAX+1);
 for(const parse of [parseInstallerSnapshot,parseInstallerSourceSnapshot])assert.throws(()=>parse(raw,{size:raw.length,digest:'sha256:'+'0'.repeat(64),packageSha:SHA},()=>assert.fail('parsed')),/ARCHIVE_DIGEST/);
});
for(const [name,mutate] of [
 ['capture authority',f=>f.capture.reuseAuthorized=true],['capture context',f=>f.capture.context.attempt++],['late capture',f=>f.capture.capturedAt=t(20)],
 ['unknown capture field',f=>f.capture.extra=true],['missing capture source',f=>delete f.capture.record.preparation.sourceInventoryFiles],
 ['capture version array',f=>f.capture.record.preparation.version=[version]],['changed source fingerprint',f=>f.capture.record.preparation.sourceInventorySha256='0'.repeat(64)],
 ['altered input environment',f=>f.capture.record.original.environmentSha='0'.repeat(64)],['altered source modes',f=>f.parsed.sources[0].executable=true],
 ['altered iOS field',f=>f.parsed.iosRaw=canonical({releaseVersion:version,updatedAt:t(10),other:2})],['late build identity',f=>f.manifest.identity.builtAtUtc=t(30)],
 ['wrong payload bytes',f=>f.parsed.files[0].sha256='0'.repeat(64)],['extra payload file',f=>f.parsed.files.push({path:'unlisted',bytes:0,sha256:h('')})]
])test('captured build refuses '+name,()=>{const f=fixture();mutate(f);assert.throws(()=>verifyCapturedInstallerBuild(f.capture,f.manifest,f.parsed,f.o,ctx));});
for(const [name,mutate] of [
 ['symlink-like mode',p=>p.sources[0].executable='false'],['traversal',p=>p.sources[0].path='../package.json'],['root path',p=>p.sources[0].path='/package.json'],
 ['hidden git',p=>p.sources[0].path='src/.git/config'],['nested node_modules',p=>p.sources[0].path='src/node_modules/x'],['transport',p=>p.sources[0].path='MID-professional-replacement.zip'],
 ['unconsumed target',p=>p.sources[0].path='MID_RELEASE_TARGET.json'],['output',p=>p.sources[0].path='dist/x'],['missing package',p=>p.sources[0].path='other'],
 ['duplicate path',p=>p.sources.push(clone(p.sources[0]))],['oversized input',p=>p.sources[0].bytes=100000001],['string bytes',p=>p.sources[0].bytes='2'],
 ['unknown metadata',p=>p.sources[0].unknown=true],['invalid timestamp',p=>p.iosRaw=canonical({releaseVersion:version,updatedAt:'2026-02-31T00:00:00.000Z'})]
])test('independent source inventory refuses '+name,()=>{const f=fixture();mutate(f.parsed);assert.throws(()=>installerSnapshotSourceInventory(f.parsed,version));});
for(const [name,mutate] of [
 ['grant release',r=>r.releaseAuthorized=true],['test results reused',r=>r.testResultsReused=true],['unbound Source gate',r=>{r.sourceGate={runId:1};r.testResultsReused=true;}],['cross-attempt scope',r=>r.scope='all-runs'],
 ['expired',r=>r.notAfter=t(60)],['future',r=>r.issuedAt=t(200)],['long life',r=>r.notAfter=t(10000)],['invalid time',r=>r.issuedAt='2026-02-31T00:00:00.000Z'],
 ['unknown field',r=>r.unknown=true],['missing byte inventory',r=>r.manifest.files=[]],['foreign source',r=>r.context.packageSha='d'.repeat(40)],
 ['expired native artifact',r=>r.observation.artifacts.payload.expiresAt=t(60)],['duplicate native id',r=>r.observation.artifacts.payload.id=r.observation.artifacts.build.id],
 ['unknown observation',r=>r.observation.extra=true],['wrong artifact name',r=>r.observation.artifacts.payload.name='other'],['late producer',r=>r.observation.buildCompletedAt=t(100)]
])test('strict signed evidence refuses '+name,()=>{const f=fixture(),r=createInstallerBuildEvidence(f.args);mutate(r);assert.throws(()=>validateInstallerBuildEvidence(r,Date.parse(t(61))));});
for(const [name,mutate] of [
 ['missing verifier',v=>v.length=0],['ambiguous verifier',v=>v.push(clone(v[0]))],['foreign repository',v=>v[0].verificationResult.signature.certificate.sourceRepositoryIdentifier='1'],
 ['wrong signer sha',v=>v[0].verificationResult.signature.certificate.sourceRepositoryDigest='d'.repeat(40)],['unprotected ref',v=>v[0].verificationResult.signature.certificate.sourceRepositoryRef='refs/heads/other'],
 ['missing timestamp',v=>v[0].verificationResult.verifiedTimestamps=[]],['wrong digest',v=>v[0].verificationResult.statement.subject[0].digest.sha256='0'.repeat(64)],
 ['wrong predicate',v=>v[0].verificationResult.statement.predicateType='other']
])test('consumer refuses '+name+' from verified signature output',()=>{const f=fixture(),b=Buffer.from(canonical(createInstallerBuildEvidence(f.args))),v=verified(b);mutate(v);assert.throws(()=>verifyInstallerReuseSignature(b,v,ctx,Date.parse(t(61))));});
for(const field of ['sourceSha','treeSha','lockSha','preparedVersion','preparedLockSha','preparedTreeSha256'])test('consumer never cold-falls-back on '+field+' provenance drift',()=>{
 const f=fixture(),r=createInstallerBuildEvidence(f.args);assert.throws(()=>compareInstallerConsumerInputs(r,{...f.inputs,[field]:'different'},f.fp));
});
for(const field of ['node','npm','platform','arch','image','environmentSha'])test('authenticated '+field+' compatibility difference requires original full build',()=>{
 const f=fixture(),r=createInstallerBuildEvidence(f.args),v=compareInstallerConsumerInputs(r,{...f.inputs,[field]:'different'},f.fp);assert.equal(v.state,'AUTHENTICATED_INPUTS_REQUIRE_FULL_BUILD');assert.deepEqual(v.differences,[field]);
});
test('consumer refuses source inventory drift and added input fields',()=>{const f=fixture(),r=createInstallerBuildEvidence(f.args);assert.throws(()=>compareInstallerConsumerInputs(r,f.inputs,{...f.fp,sourceInventoryFiles:3}));assert.throws(()=>compareInstallerConsumerInputs(r,{...f.inputs,extra:true},f.fp));});
test('collector rejects a still-running producer before any artifact download',async()=>{
 const f=fixture();f.native.jobs.jobs[0].status='in_progress';let downloads=0;
 await assert.rejects(collectInstallerBuildEvidence({context:ctx,get:async p=>p.endsWith('/jobs?per_page=100')?f.native.jobs:p.endsWith('/artifacts?per_page=100')?f.native.artifacts:p.includes('/attempts/')?f.native.attempt:f.native.run,download:async()=>{downloads++;return Buffer.from('not read');}}));assert.equal(downloads,0);
});
function nativeEnv(job='verify_core'){
 return {GITHUB_JOB:job,GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_REPOSITORY_ID:'1305110795',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',GITHUB_SHA:SHA,GITHUB_WORKFLOW_SHA:SHA,GITHUB_RUN_ID:'700',GITHUB_RUN_ATTEMPT:'1'};
}
test('native roles are disjoint, exact-checkout and protected workflow only',()=>{
 for(const [mode,job] of [['capture','verify_core'],['seal','verify_core'],['attest','attest_installer_build'],['consume','verify_heavy'],['consume','verify_core_shards']])assert.deepEqual(installerNativeContext(nativeEnv(job),mode,SHA),ctx);
 for(const mode of ['capture','seal','attest','consume'])assert.throws(()=>installerNativeContext(nativeEnv('foreign'),mode,SHA));
 assert.throws(()=>installerNativeContext(nativeEnv(),'capture','d'.repeat(40)));
});
for(const [field,value] of [['GITHUB_ACTIONS','false'],['GITHUB_REPOSITORY','fork/MID'],['GITHUB_REPOSITORY_ID','1'],['GITHUB_EVENT_NAME','pull_request'],['GITHUB_REF','refs/heads/other'],['GITHUB_REF_PROTECTED','false'],['GITHUB_WORKFLOW_REF','MeteoMartini/MID/.github/workflows/other.yml@refs/heads/main'],['GITHUB_WORKFLOW_SHA','d'.repeat(40)],['GITHUB_SHA',[SHA]],['GITHUB_RUN_ID','0'],['GITHUB_RUN_ID','1;echo unsafe'],['GITHUB_RUN_ATTEMPT','21']])test('native host denies '+field+' mismatch',()=>assert.throws(()=>installerNativeContext({...nativeEnv(),[field]:value},'capture',SHA)));
function zip(entries){
 const code=String.raw`import base64,io,json,stat,sys,zipfile
rows=json.load(sys.stdin);out=io.BytesIO()
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
 for r in rows:
  i=zipfile.ZipInfo(r['path']);i.create_system=3;i.external_attr=r.get('mode',stat.S_IFREG|0o644)<<16;i.compress_type=zipfile.ZIP_DEFLATED
  z.writestr(i,base64.b64decode(r['bytes']))
sys.stdout.buffer.write(out.getvalue())`;
 return execFileSync('python3',['-I','-S','-c',code],{input:JSON.stringify(entries.map(x=>({...x,bytes:Buffer.from(x.bytes).toString('base64')}))),maxBuffer:41943041,stdio:['pipe','pipe','pipe']});
}
function payloadEntries(f){return f.manifest.files.map(r=>({path:r.path,bytes:r.path==='index.html'?'<p>MID</p>':r.path==='version.json'?canonical({version}):f.parsed.identityRaw}));}
test('JSON artifact parser accepts only one exact canonical fixed-name regular member',()=>{
 const v={value:1},raw=zip([{path:'inputs.json',bytes:canonical(v)}]);assert.deepEqual(decodeInstallerJsonArchive(raw,'inputs.json',262144),v);
 for(const entries of [[{path:'../inputs.json',bytes:canonical(v)}],[{path:'inputs.json',bytes:'{"value":1}'}],[{path:'inputs.json',bytes:'{"value":1,"value":1}\n'}],[{path:'inputs.json',bytes:canonical(v),mode:0o120777}],[{path:'inputs.json',bytes:canonical(v)},{path:'other.json',bytes:canonical(v)}]])assert.throws(()=>decodeInstallerJsonArchive(zip(entries),'inputs.json',262144));
 assert.throws(()=>decodeInstallerJsonArchive(raw,'inputs.json',1));
});
test('actual ZIP bytes are completely verified before activation-stage writes',async()=>{
 const f=fixture(),raw=zip(payloadEntries(f)),dir=await mkdtemp(path.join(tmpdir(),'mid-installer-payload-'));
 try{
  const proof=await verifyInstallerPayloadArchive(raw,f.manifest,{staging:dir});assert.equal(proof.files,3);
  assert.equal(await readFile(path.join(dir,'index.html'),'utf8'),'<p>MID</p>');
  await assert.rejects(verifyInstallerPayloadArchive(raw,f.manifest,{staging:dir}));
 }finally{await rm(dir,{recursive:true,force:true});}
});
for(const [name,mutate] of [
 ['bytes',a=>a[0].bytes='changed'],['missing member',a=>a.pop()],['extra member',a=>a.push({path:'extra',bytes:'x'})],
 ['duplicate member',a=>a.push({...a[0]})],['traversal',a=>a[0].path='../index.html'],['absolute path',a=>a[0].path='/index.html'],
 ['backslash',a=>a[0].path='assets\\x'],['symlink',a=>a[0].mode=0o120777],['directory',a=>a[0].mode=0o040755],['control path',a=>a[0].path='index\n.html']
])test('actual archive parser denies '+name+' before writing any file',async()=>{
 const f=fixture(),a=payloadEntries(f),dir=await mkdtemp(path.join(tmpdir(),'mid-installer-invalid-'));
 try{mutate(a);await assert.rejects(verifyInstallerPayloadArchive(zip(a),f.manifest,{staging:dir}));assert.deepEqual(await readdir(dir),[]);}
 finally{await rm(dir,{recursive:true,force:true});}
});
test('artifact staging refuses a symlink root',async()=>{
 const f=fixture(),dir=await mkdtemp(path.join(tmpdir(),'mid-installer-stage-'));
 try{await symlink(dir,path.join(dir,'link'));await assert.rejects(verifyInstallerPayloadArchive(zip(payloadEntries(f)),f.manifest,{staging:path.join(dir,'link')}));}
 finally{await rm(dir,{recursive:true,force:true});}
});
for(const [name,mutate] of [
 ['foreign certificate run',v=>v[0].verificationResult.signature.certificate.runInvocationURI='https://github.com/MeteoMartini/MID/actions/runs/701/attempts/1'],
 ['foreign certificate attempt',v=>v[0].verificationResult.signature.certificate.runInvocationURI='https://github.com/MeteoMartini/MID/actions/runs/700/attempts/2'],
 ['missing certificate invocation',v=>delete v[0].verificationResult.signature.certificate.runInvocationURI],
 ['predicate-only invocation substitution',v=>v[0].verificationResult.statement.predicate.runDetails.metadata.invocationId='https://github.com/MeteoMartini/MID/actions/runs/999/attempts/1'],
 ['missing predicate invocation',v=>delete v[0].verificationResult.statement.predicate],
 ['foreign issuer',v=>v[0].verificationResult.signature.certificate.issuer='https://untrusted.invalid'],
 ['self hosted signer',v=>v[0].verificationResult.signature.certificate.runnerEnvironment='self-hosted'],
 ['foreign signer workflow',v=>v[0].verificationResult.signature.certificate.buildSignerURI='https://github.com/MeteoMartini/MID/.github/workflows/other.yml@refs/heads/main'],
 ['foreign signer digest',v=>v[0].verificationResult.signature.certificate.buildSignerDigest='d'.repeat(40)],
 ['foreign config workflow',v=>v[0].verificationResult.signature.certificate.buildConfigURI='https://github.com/MeteoMartini/MID/.github/workflows/other.yml@refs/heads/main'],
 ['foreign config digest',v=>v[0].verificationResult.signature.certificate.buildConfigDigest='d'.repeat(40)],
 ['foreign trigger',v=>v[0].verificationResult.signature.certificate.buildTrigger='pull_request'],
 ['coercible repository ID',v=>v[0].verificationResult.signature.certificate.sourceRepositoryIdentifier=['1305110795']],
 ['empty timestamp object',v=>v[0].verificationResult.verifiedTimestamps=[{}]],
 ['null timestamp',v=>v[0].verificationResult.verifiedTimestamps=[null]],
 ['invalid timestamp',v=>v[0].verificationResult.verifiedTimestamps[0].timestamp='2026-02-31T00:00:00Z'],
 ['timestamp before subject',v=>v[0].verificationResult.verifiedTimestamps[0].timestamp=t(58)],
 ['timestamp after expiry',v=>v[0].verificationResult.verifiedTimestamps[0].timestamp=t(3660)],
 ['timestamp in future',v=>v[0].verificationResult.verifiedTimestamps[0].timestamp=t(122)],
 ['insecure timestamp authority',v=>v[0].verificationResult.verifiedTimestamps[0].uri='http://rekor.sigstore.dev'],
 ['timestamp URI credentials',v=>v[0].verificationResult.verifiedTimestamps[0].uri='https://user:pass@rekor.sigstore.dev'],
 ['empty timestamp type',v=>v[0].verificationResult.verifiedTimestamps[0].type=''],
 ['excess timestamp inventory',v=>{const t=v[0].verificationResult.verifiedTimestamps[0];v[0].verificationResult.verifiedTimestamps=Array.from({length:17},()=>clone(t));}]
])test('strict issuer/log binding refuses '+name,()=>{
 const f=fixture(),b=Buffer.from(canonical(createInstallerBuildEvidence(f.args))),v=verified(b);mutate(v);assert.throws(()=>verifyInstallerReuseSignature(b,v,ctx,Date.parse(t(61))));
});
test('second precision verified timestamp may cover the issued millisecond',()=>{
 const f=fixture();f.args.issuedAt=t(60.5);const b=Buffer.from(canonical(createInstallerBuildEvidence(f.args))),v=verified(b);v[0].verificationResult.verifiedTimestamps[0].timestamp='2026-12-05T10:01:00Z';assert.ok(verifyInstallerReuseSignature(b,v,ctx,Date.parse(t(61))));
});
function originalFixtureArchives(f){
 const dist=payloadEntries(f),snapshotFiles=[{path:'package.json',bytes:'{}'},{path:'MID_IOS_STATUS.json',bytes:f.parsed.iosRaw},...dist.map(r=>({path:'dist/'+r.path,bytes:r.bytes}))];
 const code=String.raw`import base64,gzip,hashlib,io,json,sys,tarfile,zipfile
v=json.load(sys.stdin);out=io.BytesIO();inventory={}
with tarfile.open(fileobj=out,mode='w:gz') as t:
 for r in v['files']:
  b=base64.b64decode(r['bytes']);i=tarfile.TarInfo(r['path']);i.mode=0o644;i.size=len(b);t.addfile(i,io.BytesIO(b));inventory[r['path']]=hashlib.sha256(b).hexdigest()
archive=out.getvalue();manifest={'schema':1,'event':v['event'],'archiveSha256':hashlib.sha256(archive).hexdigest(),'files':inventory};zout=io.BytesIO()
with zipfile.ZipFile(zout,'w',zipfile.ZIP_DEFLATED) as z:
 z.writestr('manifest.json',json.dumps(manifest,separators=(',',':'))+'\n');z.writestr('release.tar.gz',archive)
sys.stdout.buffer.write(zout.getvalue())`;
 const raw={inputs:zip([{path:'inputs.json',bytes:canonical(f.capture)}]),build:zip([{path:'build.json',bytes:canonical(f.manifest)}]),payload:zip(dist),snapshot:execFileSync('python3',['-I','-S','-c',code],{input:JSON.stringify({event:SHA,files:snapshotFiles.map(r=>({...r,bytes:Buffer.from(r.bytes).toString('base64')}))}),maxBuffer:41943041,stdio:['pipe','pipe','pipe']})};
 const table=new Map();
 for(const [i,k] of ['inputs','build','payload','snapshot'].entries()){
  const a=f.native.artifacts.artifacts[i];a.size_in_bytes=raw[k].length;a.digest='sha256:'+h(raw[k]);table.set(a.id,raw[k]);
 }
 return table;
}
test('real original-format capture, manifest, payload ZIP and full TAR stream pass independent collector with fresh native reread',async()=>{
 const f=fixture(),table=originalFixtureArchives(f);let gets=0,downloads=0,snapshotDownloads=0;
 const get=async p=>{gets++;const v=p.endsWith('/jobs?per_page=100')?f.native.jobs:p.endsWith('/artifacts?per_page=100')?f.native.artifacts:p.includes('/attempts/')?f.native.attempt:f.native.run;return clone(v);};
 const r=await collectInstallerBuildEvidence({context:ctx,get,download:async id=>{downloads++;assert.notEqual(id,804);return table.get(id);},downloadSnapshot:async(id,size)=>{snapshotDownloads++;assert.equal(id,804);assert.equal(size,table.get(id).length);return table.get(id);},decodeJsonArchive:decodeInstallerJsonArchive,verifyPayload:verifyInstallerPayloadArchive,now:Date.parse(t(60))});
 assert.equal(gets,8);assert.equal(downloads,3);assert.equal(snapshotDownloads,1);assert.deepEqual(r.sourceInventory,f.fp);assert.equal(r.releaseAuthorized,false);assert.equal(r.testResultsReused,false);
});
for(const bad of ['input ZIP bytes','payload ZIP bytes','snapshot ZIP bytes','final native digest','final native step'])test('collector refuses '+bad+' without signing or activating anything',async()=>{
 const f=fixture(),table=originalFixtureArchives(f);let gets=0;
 if(bad.includes('ZIP bytes')){const i=bad.startsWith('input')?0:bad.startsWith('payload')?2:3,b=Buffer.from(table.get(801+i));b[Math.floor(b.length/2)]^=1;table.set(801+i,b);}
 const get=async p=>{
  gets++;const v=clone(p.endsWith('/jobs?per_page=100')?f.native.jobs:p.endsWith('/artifacts?per_page=100')?f.native.artifacts:p.includes('/attempts/')?f.native.attempt:f.native.run);
  if(gets>4&&bad==='final native digest'&&v.artifacts)v.artifacts[2].digest='sha256:'+'0'.repeat(64);
  if(gets>4&&bad==='final native step'&&v.jobs)v.jobs[0].steps[7].conclusion='failure';
  return v;
 };
 await assert.rejects(collectInstallerBuildEvidence({context:ctx,get,download:async id=>table.get(id),decodeJsonArchive:decodeInstallerJsonArchive,verifyPayload:verifyInstallerPayloadArchive,now:Date.parse(t(60))}));
});

import {canonicalInstallerApiTime,installerBuildTimeWithinStep} from './protected-installer-payload.mjs';
import {verifiedSubjectMeta} from './installer-reuse-native.mjs';

const installerOffset=(s,minutes)=>{
 const t=new Date(Date.parse(s)+minutes*60000).toISOString();
 const sign=minutes<0?'-':'+',z=Math.abs(minutes);
 return (s.includes('.')?t.slice(0,-1):t.slice(0,19))+sign+String(Math.floor(z/60)).padStart(2,'0')+':'+String(z%60).padStart(2,'0');
};
test('REST time canonicalization preserves instant and precision, not authority',()=>{
 for(const [a,b] of [
  ['2026-12-08T16:08:05Z','2026-12-08T16:08:05Z'],
  ['2026-12-08T08:08:05.000-08:00','2026-12-08T16:08:05.000Z'],
  ['2026-12-08T21:38:05.321+05:30','2026-12-08T16:08:05.321Z'],
  ['2026-12-09T01:08:05+09:00','2026-12-08T16:08:05Z'],
  ['2024-02-29T23:59:59-01:00','2024-03-01T00:59:59Z']
 ])assert.equal(canonicalInstallerApiTime(a),b,a);
 for(const a of [null,undefined,1234,[],'','2026-02-29T00:00:00Z','2026-02-31T00:00:00-08:00','2026-12-08T24:00:00Z','2026-12-08T16:08:60Z','2026-12-08T16:08:05-00:00','2026-12-08T16:08:05+24:00','2026-12-08T16:08:05+01:60','2026-12-08T16:08:05.1234Z','2026-12-08T16:08:05.1Z','2026-12-08T16:08:05','2026-12-08 16:08:05Z','0000-01-01T00:00:00Z','0001-01-01T00:00:00+01:00','9999-12-31T23:59:59-01:00','2026-12-08T16:08:05Z\n'])assert.equal(canonicalInstallerApiTime(a),null,String(a));
 const second=canonicalInstallerApiTime('2026-12-08T08:08:05-08:00'),exact=canonicalInstallerApiTime('2026-12-08T08:08:05.000-08:00');
 assert.equal(installerBuildTimeWithinStep('2026-12-08T16:08:05.999Z',second,second),true);
 assert.equal(installerBuildTimeWithinStep('2026-12-08T16:08:05.001Z',exact,exact),false);
});
test('native producer accepts equivalent REST offsets without changing the observation',()=>{
 for(const seconds of [false,true])for(const minutes of [-480,330,540,0]){
  const f=fixture(),j=f.native.jobs.jobs[0];
  const simplify=s=>seconds?s.replace(/\.000Z$/,'Z'):s;
  for(const x of [j,...j.steps])for(const k of ['started_at','completed_at'])x[k]=simplify(x[k]);
  for(const x of f.native.artifacts.artifacts)for(const k of ['created_at','expires_at'])x[k]=simplify(x[k]);
  const expected=inspectInstallerBuildProducer(f.native,ctx);
  for(const x of [j,...j.steps])for(const k of ['started_at','completed_at'])x[k]=installerOffset(x[k],minutes);
  for(const x of f.native.artifacts.artifacts)for(const k of ['created_at','expires_at'])x[k]=installerOffset(x[k],minutes);
  assert.deepEqual(inspectInstallerBuildProducer(f.native,ctx),expected);
 }
});
test('signed evidence remains strict UTC and native errors remain fail-closed',()=>{
 const f=fixture(),r=createInstallerBuildEvidence(f.args);
 r.observation.captureStartedAt=installerOffset(r.observation.captureStartedAt,-480);
 assert.throws(()=>validateInstallerBuildEvidence(r,Date.parse(t(61))));
 for(const [mutate,code] of [
  [j=>j.steps.shift(),/CORE_STEP_MISSING_01/],
  [j=>j.steps.push({...j.steps[0],number:99}),/CORE_STEP_DUPLICATE_01/],
  [j=>j.steps[0].number=0,/CORE_STEP_NUMBER_01/],
  [j=>j.steps[0].conclusion='failure',/CORE_STEP_STATUS_01/],
  [j=>j.steps[0].started_at='2026-02-31T00:00:00-08:00',/CORE_STEP_TIME_01/],
  [j=>j.steps[0].started_at=installerOffset(t(5),-480),/CORE_STEP_ORDER_01/]
 ]){
  const g=fixture();mutate(g.native.jobs.jobs[0]);assert.throws(()=>inspectInstallerBuildProducer(g.native,ctx),code);
 }
});
test('signer native metadata uses the same canonical time contract',()=>{
 const names=['Installer-Originaldaten unabhängig prüfen','Nur verifizierten Installer-Build signieren','Signierten Installer-Buildbeleg übertragen'];
 const input={jobs:{total_count:1,jobs:[{id:701,name:'Installer-Build unabhängig prüfen und signieren',run_id:ctx.runId,run_attempt:ctx.attempt,head_sha:ctx.packageSha,status:'completed',conclusion:'success',steps:names.map((name,i)=>({name,number:i+1,status:'completed',conclusion:'success',started_at:t(i*2),completed_at:t(i*2+1)}))}]},artifacts:{total_count:1,artifacts:[{id:901,name:'mid-installer-signed-'+ctx.runId+'-'+ctx.attempt,expired:false,size_in_bytes:100,digest:'sha256:'+'a'.repeat(64),created_at:t(5),workflow_run:{id:ctx.runId,repository_id:ctx.repoId,head_repository_id:ctx.repoId,head_branch:'main',head_sha:ctx.packageSha}}]}};
 const expected=verifiedSubjectMeta(input,ctx);
 for(const x of input.jobs.jobs[0].steps)for(const k of ['started_at','completed_at'])x[k]=installerOffset(x[k],-480);
 input.artifacts.artifacts[0].created_at=installerOffset(input.artifacts.artifacts[0].created_at,-480);
 assert.deepEqual(verifiedSubjectMeta(input,ctx),expected);
 input.artifacts.artifacts[0].created_at='2026-02-31T00:00:00-08:00';
 assert.throws(()=>verifiedSubjectMeta(input,ctx),/SIGNER_ARTIFACT/);
});

function gitContext(){
 return {repo:ctx.repo,repoId:ctx.repoId,runId:ctx.runId,attempt:ctx.attempt,eventSha:SHA,releaseIdentity:{schema:'mid.release-identity.v2',repository:ctx.repo,repositoryId:ctx.repoId,version,pr:100,baseSha:'1'.repeat(40),headSha:'2'.repeat(40),mergeSha:SHA,mergeTreeSha:'c'.repeat(40),workflowSha:'3'.repeat(40),sourceRunId:600,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:SHA,projection:'mid.prebuild-source.v1',sourceInventorySha256:HASH,sourcePaths:2}}};
}
test('Git-tree consumer authenticates full typed identity with original producer, capture, signature and inputs',()=>{
 const f=fixture(),context=gitContext();f.capture.context=clone(context);f.args.context=context;
 const r=createInstallerBuildEvidence(f.args),bytes=Buffer.from(canonical(r));
 assert.deepEqual(verifyInstallerReuseSignature(bytes,verified(bytes),context,Date.parse(t(61))),r);
 assert.equal(Object.hasOwn(r.context,'packageSha'),false);
 assert.equal(compareInstallerConsumerInputs(r,f.inputs,f.fp).state,'AUTHENTICATED_INPUTS_MATCH');
 assert.equal(installerReuseVerificationArgs('/private/subject.json',context).filter(x=>x===SHA).length,2);
 for(const mutate of [c=>c.packageSha=SHA,c=>c.eventSha='4'.repeat(40),c=>c.releaseIdentity.transport.kind='legacy-zip-v1',c=>c.releaseIdentity.transport.sourceInventorySha256='invalid']){
  const bad=clone(context);mutate(bad);assert.throws(()=>inspectInstallerBuildProducer(f.native,bad));
 }
 const badTree=clone(context);badTree.releaseIdentity.mergeTreeSha='4'.repeat(40);f.capture.context=clone(badTree);
 assert.throws(()=>createInstallerBuildEvidence({...f.args,context:badTree}),/CAPTURE_NATIVE_IDENTITY/);
 const drift=clone(context);drift.releaseIdentity.transport.sourceInventorySha256='4'.repeat(64);
 assert.throws(()=>verifyInstallerReuseSignature(bytes,verified(bytes),drift,Date.parse(t(61))),/SIGNATURE_CONTEXT/);
});

test('promotion trigger schemas cannot downconvert Git-tree evidence into package identity',async()=>{
 const {installerSnapshotEvent}=await import('./protected-installer-payload.mjs');const c=gitContext();
 assert.equal(installerSnapshotEvent({schema:'mid.protected-promotion-trigger.v2',eventSha:c.eventSha,releaseIdentity:c.releaseIdentity}),SHA);
 assert.equal(installerSnapshotEvent({schema:'mid.protected-promotion-trigger.v1',packageSha:SHA}),SHA);
 for(const meta of [{schema:'mid.protected-promotion-trigger.v1',eventSha:c.eventSha,releaseIdentity:c.releaseIdentity},{schema:'mid.protected-promotion-trigger.v2',packageSha:SHA},{schema:'mid.protected-promotion-trigger.v2',eventSha:c.eventSha,releaseIdentity:c.releaseIdentity,packageSha:SHA}])assert.throws(()=>installerSnapshotEvent(meta));
});

// Fixed rejection codes distinguish the original live-inventory failure class.
// The API retry policy, completeness and all downstream verification stay unchanged.
for(const field of ['jobs','artifacts'])for(const [reason,mutate] of [
 ['COUNT',v=>{v.total_count=0;}],
 ['ROWS',v=>{delete v[field];}],
 ['COUNT_MISMATCH',v=>{v.total_count++;}],
 ['DUPLICATE_ID',v=>{v[field].push(clone(v[field][0]));v.total_count++;}]
])test('strict inventory rejects '+field+'/'+reason+' with safe attributable code',()=>{
 const f=fixture();mutate(f.native[field]);
 assert.throws(()=>inspectInstallerBuildProducer(f.native,ctx),{message:'MID_INSTALLER_REUSE_INVENTORY_'+field.toUpperCase()+'_'+reason});
});
test('safe inventory diagnostics preserve complete producer observations and reject invalid counts',()=>{
 const expected=fixture().o,f=fixture();
 assert.deepEqual(inspectInstallerBuildProducer(f.native,ctx),expected);
 for(const field of ['jobs','artifacts'])for(const count of [-1,1.5,'1',100,Number.NaN,Number.POSITIVE_INFINITY]){
  const bad=fixture();bad.native[field].total_count=count;
  assert.throws(()=>inspectInstallerBuildProducer(bad.native,ctx),{message:'MID_INSTALLER_REUSE_INVENTORY_'+field.toUpperCase()+'_COUNT'});
 }
});

test('a non-terminal run status during consumer fan-out is accepted only without a conclusion',()=>{
 // Observed 2026-12-23: GitHub reports the whole run as queued while the next job matrix waits for runners.
 for(const status of ['queued','pending','waiting','requested','in_progress'])for(const key of ['run','attempt']){
  const f=fixture();f.native[key].status=status;assert.deepEqual(inspectInstallerBuildProducer(f.native,ctx),f.o);
 }
 for(const [status,conclusion] of [['queued','success'],['queued','failure'],['in_progress','cancelled'],['completed','failure'],['completed',null],['unknown',null],[undefined,null]])for(const key of ['run','attempt']){
  const f=fixture();Object.assign(f.native[key],{status,conclusion});assert.throws(()=>inspectInstallerBuildProducer(f.native,ctx),/^Error: MID_INSTALLER_REUSE_RUN_STATUS$/);
 }
 const other=fixture();other.native.run.status='queued';other.native.jobs.jobs[0].status='in_progress';assert.throws(()=>inspectInstallerBuildProducer(other.native,ctx),/REUSE_CORE/);
 const foreign=fixture();foreign.native.run.status='queued';foreign.native.run.head_branch='other';assert.throws(()=>inspectInstallerBuildProducer(foreign.native,ctx),/^Error: MID_INSTALLER_REUSE_RUN$/);
});
