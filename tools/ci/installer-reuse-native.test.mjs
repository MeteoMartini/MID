// Execute the actual four-mode native adapter in private Git/NPM fixtures.
// gh is a deliberately GET-only local mock, including synthetic Sigstore output.
// These are adapter tests, never a real GitHub/Sigstore/release acceptance.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,mkdir,readFile,writeFile,rm,chmod,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {INSTALLER_BUILD_STEPS} from './installer-build-reuse.mjs';
import {SOURCE_JOBS} from './attested-reuse-policy.mjs';
import {REGRESSION_HEAVY_SHARDS} from '../../scripts/regression-shards.mjs';
import {verifyInstallerSigningChronology,installerReadApi,installerReadFailure,installerPhase,incompleteInstallerInventory} from './installer-reuse-native.mjs';
const tool=fileURLToPath(new URL('./installer-reuse-native.mjs',import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex'),canonical=v=>JSON.stringify(v,null,2)+'\n';
const seconds=s=>new Date(Math.floor(Date.parse(s)/1000)*1000).toISOString().replace('.000Z','Z');
const ghMock=String.raw`#!/usr/bin/env node
const fs=require('node:fs'),path=require('node:path'),args=process.argv.slice(2);
fs.appendFileSync(process.env.MID_TEST_GH_LOG,JSON.stringify(args)+'\n');
if(args[0]==='api'&&args[1]==='--hostname'&&args[2]==='github.com'&&args[3]==='-X'&&args[4]==='GET'&&args.length===6){
 const p=args[5].replace(/^repos\/MeteoMartini\/MID\//,''),api=JSON.parse(fs.readFileSync(process.env.MID_TEST_API));
 if(process.env.MID_TEST_READ_FAIL_PATH===p){
  const count=fs.readFileSync(process.env.MID_TEST_GH_LOG,'utf8').trim().split('\n').map(JSON.parse).filter(a=>a[5]===args[5]).length;
  if(count<=Number(process.env.MID_TEST_READ_FAIL_COUNT)){process.stderr.write('SECRET token and private URL (HTTP '+process.env.MID_TEST_READ_FAIL_STATUS+')');process.exit(1);}
 }
 if(process.env.MID_TEST_JSON_INVALID_PATH===p){process.stdout.write('SECRET invalid JSON');process.exit(0);}
 if(process.env.MID_TEST_INVENTORY_DEFICIT_PATH===p&&Object.hasOwn(api,p)){
  const count=fs.readFileSync(process.env.MID_TEST_GH_LOG,'utf8').trim().split('\n').map(JSON.parse).filter(a=>a[5]===args[5]).length;
  if(count<=Number(process.env.MID_TEST_INVENTORY_DEFICIT_COUNT)){
   process.stdout.write(JSON.stringify({...api[p],total_count:api[p].total_count+1}));process.exit(0);
  }
 }
 if(Object.hasOwn(api,p)){process.stdout.write(JSON.stringify(api[p]));process.exit(0);}
 const m=p.match(/^actions\/artifacts\/([1-9]\d*)\/zip$/);if(m){process.stdout.write(fs.readFileSync(path.join(process.env.MID_TEST_ARTIFACTS,m[1]+'.zip')));process.exit(0);}
}
if(args[0]==='attestation'&&args[1]==='verify'&&!args.includes('--bundle')&&args.includes('--deny-self-hosted-runners')&&args.includes('--source-digest')&&args.includes('--signer-digest')&&args.includes('--source-ref')&&args.includes('--signer-workflow')){
 if(process.env.MID_TEST_VERIFY_FAIL==='true'){process.stderr.write('SECRET verifier rejected (HTTP 503)');process.exit(1);}
 process.stdout.write(fs.readFileSync(process.env.MID_TEST_VERIFIED));process.exit(0);
}
process.stderr.write('Unexpected or mutating gh operation rejected');process.exit(1);
`;
async function fixture(native=false,sourceApi=()=>({})){
 const dir=await mkdtemp(path.join(tmpdir(),'mid-installer-native-')),root=path.join(dir,'producer'),artifactDir=path.join(dir,'artifacts'),bin=path.join(dir,'bin');
 for(const p of [root,artifactDir,bin])await mkdir(p);
 const write=async(p,v)=>writeFile(path.join(root,p),typeof v==='string'?v:canonical(v));
 const from='0.9.85.572',version='0.9.85.573';
 await write('package.json',{version:from,scripts:{prebuild:'node prebuild.mjs'}});await write('package-lock.json',{version:from,packages:{'':{version:from}}});
 await write('MID_RELEASE_TARGET.json',{fromVersion:from,toVersion:version,requireSourceOfTruth:true});
 await write('MID_IOS_STATUS.json',{releaseVersion:from,updatedAt:'2026-12-05T00:00:00.000Z',other:1});
 await write('source.js','source');await write('.gitignore','node_modules/\n');if(!native)await write('MID-professional-replacement.zip','opaque fixture transport');
 await write('prebuild.mjs',`import {existsSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
if(!existsSync('MID_RELEASE_TARGET.json'))process.exit(0);
const t=JSON.parse(readFileSync('MID_RELEASE_TARGET.json'));
for(const name of ['package.json','package-lock.json','MID_IOS_STATUS.json']){const p=JSON.parse(readFileSync(name));if(name==='MID_IOS_STATUS.json'){p.releaseVersion=t.toVersion;p.updatedAt='2026-12-05T00:01:00.000Z';}else{p.version=t.toVersion;if(p.packages)p.packages[''].version=t.toVersion;}writeFileSync(name,JSON.stringify(p,null,2)+'\\n');}unlinkSync('MID_RELEASE_TARGET.json');`);
 // Supply the production projection's mandatory inventory, only in the Git-tree fixture.
 if(native){
  const names=Object.values(REGRESSION_HEAVY_SHARDS).flat(),listed=names.map(name=>'scripts/'+name);
  await mkdir(path.join(root,'scripts'));for(const name of names)await write('scripts/'+name,'// '+name+'\n');
  await write('MID_BASELINE.json',{releaseVersion:from,requiredRegressionTests:listed,regressionTests:listed});
  await write('MID_SOURCE_OF_TRUTH.md','# Synthetic MID source fixture\n');
  for(const name of ['src','worker','public','ios']){await mkdir(path.join(root,name));await write(name+'/fixture.txt',name+' fixture\n');}
 }
 const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
 git('init','-q','--template=');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');git('add','.');git('-c','commit.gpgsign=false','commit','-qm','fixture package');const sha=git('rev-parse','HEAD').trim();
 const projection=native?JSON.parse(execFileSync('python3',['-I','-B','-c',
  'import json,sys;sys.path.insert(0,sys.argv[1]);from git_tree_source import source_identity;print(json.dumps(source_identity(sys.argv[2],sys.argv[3])))',
  fileURLToPath(new URL('./git-native-shadow/',import.meta.url)),root,sha],{encoding:'utf8',timeout:30000,maxBuffer:1048576,stdio:['ignore','pipe','pipe']})):null;
 if(native){
  assert.equal(projection.schema,'mid.release-source-identity.v2');assert.equal(projection.transport,'git-tree-v2');
  assert.equal(projection.sourceCommitSha,sha);assert.equal(projection.sourceTreeSha,git('rev-parse','HEAD^{tree}').trim());
  assert.equal(projection.projection,'mid.prebuild-source.v1');assert.equal(projection.releaseAuthorized,false);
  assert.match(projection.sourceInventorySha256,/^[a-f0-9]{64}$/);assert.ok(Number.isSafeInteger(projection.sourcePaths)&&projection.sourcePaths>0);
 }
 const releaseIdentity=native?{schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version,pr:100,baseSha:'1'.repeat(40),headSha:'2'.repeat(40),mergeSha:sha,mergeTreeSha:projection.sourceTreeSha,workflowSha:'3'.repeat(40),sourceRunId:600,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:sha,projection:projection.projection,sourceInventorySha256:projection.sourceInventorySha256,sourcePaths:projection.sourcePaths}}:null;
 if(!native)await rm(path.join(root,'MID-professional-replacement.zip'));await writeFile(path.join(bin,'gh'),ghMock);await chmod(path.join(bin,'gh'),0o755);
 const apiFile=path.join(dir,'api.json'),verifiedFile=path.join(dir,'verified.json'),log=path.join(dir,'gh.log');await writeFile(log,'');
 const environment=(job,temp)=>({...process.env,PATH:bin+path.delimiter+process.env.PATH,
  // This is a simulated hosted Installer, including when its tests themselves
  // run inside the separate qualified A/B container. No real credentials enter.
  MID_BUILD_CONTAINER_IMAGE:'',GH_TOKEN:'',GITHUB_TOKEN:'',ACTIONS_ID_TOKEN_REQUEST_TOKEN:'',ACTIONS_ID_TOKEN_REQUEST_URL:'',ACTIONS_RUNTIME_TOKEN:'',
  ...(native?{MID_RELEASE_TRANSPORT:'git-tree-v2',MID_RELEASE_IDENTITY_JSON:canonical(releaseIdentity)}:{MID_RELEASE_TRANSPORT:'legacy-zip-v1',MID_RELEASE_IDENTITY_JSON:''}),
  GITHUB_JOB:job,GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_REPOSITORY_ID:'1305110795',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',GITHUB_SHA:sha,GITHUB_WORKFLOW_SHA:sha,GITHUB_RUN_ID:'700',GITHUB_RUN_ATTEMPT:'1',ImageVersion:'fixture-image',RUNNER_TEMP:temp,MID_TEST_API:apiFile,MID_TEST_VERIFIED:verifiedFile,MID_TEST_GH_LOG:log,MID_TEST_ARTIFACTS:artifactDir});
 const temp=path.join(dir,'producer-temp');await mkdir(temp);const env=environment('verify_core',temp);
 const run=(mode,cwd=root,e=env)=>execFileSync(process.execPath,[tool,mode],{cwd,env:e,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:60000,maxBuffer:1048576});
 run('capture');const capture=JSON.parse(await readFile(path.join(temp,'mid-installer-build-700-1/inputs.json')));
 // Stand-in fixture output, not an actual MID build or test result.
 await mkdir(path.join(root,'dist'));await write('dist/index.html','<p>MID native fixture</p>');await write('dist/version.json',{version});
 const assets=['index.html','version.json'],digest=createHash('sha256');
 for(const p of assets)digest.update(p+'\0'+hash(await readFile(path.join(root,'dist',p)))+'\n');
 const identity={schema:'mid.web-build-identity.v1',sourceGitSha:sha,version,builtAtUtc:new Date().toISOString(),assetCount:2,assetsSha256:digest.digest('hex')};await write('dist/mid-build-identity.json',identity);
 run('seal');const manifest=JSON.parse(await readFile(path.join(temp,'mid-installer-build-700-1/build.json')));
 const makeZip=async(id,entries)=>{
  const code="import base64,io,json,sys,zipfile\nv=json.load(sys.stdin);o=io.BytesIO()\nwith zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:\n for x in v:z.writestr(x['path'],base64.b64decode(x['bytes']))\nsys.stdout.buffer.write(o.getvalue())";
  const b=execFileSync('python3',['-I','-S','-c',code],{input:JSON.stringify(entries.map(x=>({...x,bytes:Buffer.from(x.bytes).toString('base64')}))),maxBuffer:41943041});await writeFile(path.join(artifactDir,id+'.zip'),b);return b;
 };
 const captureTime=seconds(capture.capturedAt),buildTime=seconds(identity.builtAtUtc);
 const steps=INSTALLER_BUILD_STEPS.map((name,i)=>({name,number:i+1,status:'completed',conclusion:'success',started_at:i<7?captureTime:buildTime,completed_at:i<7?captureTime:buildTime}));
 const core={id:701,name:'Release-Core, Build, Audit und iOS prüfen',run_id:700,run_attempt:1,head_sha:sha,status:'completed',conclusion:'success',started_at:captureTime,completed_at:new Date().toISOString(),steps};
 const r={id:700,run_attempt:1,head_sha:sha,event:'workflow_dispatch',head_branch:'main',path:'.github/workflows/install-mid.yml',repository:{id:1305110795,full_name:'MeteoMartini/MID'},head_repository:{id:1305110795,full_name:'MeteoMartini/MID'},workflow_id:999,status:'in_progress',conclusion:null};
 const inventory=[];const add=(id,name,b,createdAt)=>inventory.push({id,name:name+'-700-1',digest:'sha256:'+hash(b),size_in_bytes:b.length,expired:false,created_at:createdAt,expires_at:new Date(Date.now()+86400000).toISOString(),workflow_run:{id:700,repository_id:1305110795,head_repository_id:1305110795,head_branch:'main',head_sha:sha}});
 add(801,'mid-installer-inputs',await makeZip(801,[{path:'inputs.json',bytes:canonical(capture)}]),captureTime);
 add(802,'mid-installer-build',await makeZip(802,[{path:'build.json',bytes:canonical(manifest)}]),buildTime);
 const distFiles=await Promise.all(manifest.files.map(async f=>({path:f.path,bytes:await readFile(path.join(root,'dist',f.path))})));
 add(803,'mid-installer-payload',await makeZip(803,distFiles),buildTime);
 const snapshot=execFileSync('python3',['-I','-S','-c',String.raw`import hashlib,io,json,os,sys,tarfile,zipfile
root=sys.argv[1];files={};out=io.BytesIO()
with tarfile.open(fileobj=out,mode='w:gz') as t:
 for d,dirs,names in os.walk(root):
  dirs[:]=sorted(n for n in dirs if n not in ('.git','node_modules'))
  for n in sorted(names):
   if n=='MID-professional-replacement.zip':continue
   p=os.path.join(d,n);rel=os.path.relpath(p,root);b=open(p,'rb').read();files[rel]=hashlib.sha256(b).hexdigest();t.add(p,arcname=rel,recursive=False)
archive=out.getvalue();m={'schema':1,'event':sys.argv[2],'archiveSha256':hashlib.sha256(archive).hexdigest(),'files':files};o=io.BytesIO()
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:z.writestr('manifest.json',json.dumps(m)+'\n');z.writestr('release.tar.gz',archive)
sys.stdout.buffer.write(o.getvalue())`,root,sha],{maxBuffer:41943041});
 await writeFile(path.join(artifactDir,'804.zip'),snapshot);add(804,'mid-built',snapshot,buildTime);
 const jobs=[core],api=native?sourceApi(releaseIdentity):{};const persist=async()=>{api['actions/runs/700']=r;api['actions/runs/700/attempts/1']=r;api['actions/runs/700/attempts/1/jobs?per_page=100']={total_count:jobs.length,jobs};api['actions/runs/700/artifacts?per_page=100']={total_count:inventory.length,artifacts:inventory};await writeFile(apiFile,canonical(api));};await persist();
 const signerTemp=path.join(dir,'signer-temp');await mkdir(signerTemp);run('attest',root,environment('attest_installer_build',signerTemp));
 const subject=JSON.parse(await readFile(path.join(signerTemp,'mid-installer-signer-700-1/subject.json'))),now=seconds(new Date().toISOString());
 add(805,'mid-installer-signed',await makeZip(805,[{path:'subject.json',bytes:canonical(subject)}]),now);
 const signingSteps=['Installer-Originaldaten unabhängig prüfen','Nur verifizierten Installer-Build signieren','Signierten Installer-Buildbeleg übertragen'].map((name,i)=>({name,number:i+1,status:'completed',conclusion:'success',started_at:now,completed_at:now}));
 jobs.push({...core,id:702,name:'Installer-Build unabhängig prüfen und signieren',steps:signingSteps});await persist();
 const workflow='https://github.com/MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',invocation='https://github.com/MeteoMartini/MID/actions/runs/700/attempts/1';
 const verified=[{verificationResult:{signature:{certificate:{sourceRepositoryURI:'https://github.com/MeteoMartini/MID',sourceRepositoryIdentifier:'1305110795',sourceRepositoryDigest:sha,sourceRepositoryRef:'refs/heads/main',issuer:'https://token.actions.githubusercontent.com',runnerEnvironment:'github-hosted',buildSignerURI:workflow,buildSignerDigest:sha,buildConfigURI:workflow,buildConfigDigest:sha,buildTrigger:'workflow_dispatch',runInvocationURI:invocation}},verifiedTimestamps:[{type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:now}],statement:{_type:'https://in-toto.io/Statement/v1',predicateType:'https://slsa.dev/provenance/v1',subject:[{name:'subject.json',digest:{sha256:hash(canonical(subject))}}],predicate:{runDetails:{metadata:{invocationId:invocation}}}}}}];await writeFile(verifiedFile,canonical(verified));
 let index=0;
 const consumer=async(extra={})=>{
  const cwd=path.join(dir,'consumer-'+(++index));execFileSync('git',['clone','-q','--shared',root,cwd],{stdio:['ignore','pipe','pipe']});if(!native)await rm(path.join(cwd,'MID-professional-replacement.zip'));
  const temp=path.join(dir,'consumer-temp-'+index);await mkdir(temp);const output=path.join(temp,'output');
  const e={...environment('verify_core_shards',temp),GITHUB_OUTPUT:output,MID_REGRESSION_SHARD:'core-1/4',...extra};
  return {cwd,temp,output,env:e,run:()=>run('consume',cwd,e)};
 };
 return {dir,root,sha,capture,manifest,subject,verified,verifiedFile,artifactDir,api,apiFile,log,consumer,cleanup:()=>rm(dir,{recursive:true,force:true})};
}
test('actual native capture/seal/attest/consume CLI verifies original fixtures and installs exact payload; only GET and online verify invoked',async()=>{
 const f=await fixture();try{
  const c=await f.consumer();c.run();assert.equal(await readFile(c.output,'utf8'),'reuse=true\n');assert.equal(await readFile(path.join(c.cwd,'dist/index.html'),'utf8'),'<p>MID native fixture</p>');
  const receipt=JSON.parse(await readFile(path.join(c.temp,'mid-installer-consumer-core-1-700-1/receipt.json')));assert.equal(receipt.state,'VERIFIED_SAME_RUN_BUILD_INSTALLED');assert.equal(receipt.testResultsReused,false);assert.equal(receipt.releaseAuthorized,false);
  const calls=(await readFile(f.log,'utf8')).trim().split('\n').map(JSON.parse);assert.equal(calls.filter(a=>a[0]==='attestation').length,1);assert.ok(calls.every(a=>a[0]==='attestation'||a.slice(0,5).join(' ')==='api --hostname github.com -X GET'));
 }finally{await f.cleanup();}
});
test('actual consumer authenticates incompatible image then requests full build without installing payload',async()=>{
 const f=await fixture();try{const c=await f.consumer({ImageVersion:'different-image'});c.run();assert.equal(await readFile(c.output,'utf8'),'reuse=false\n');await assert.rejects(readFile(path.join(c.cwd,'dist/index.html')));}
 finally{await f.cleanup();}
});
for(const bad of ['online signature rejection','foreign certificate invocation','corrupt payload','native signer failure','foreign source bytes'])test('actual adapter halts on '+bad+' before payload activation or success output',async()=>{
 const f=await fixture();try{
  const c=await f.consumer(bad==='online signature rejection'?{MID_TEST_VERIFY_FAIL:'true'}:{});
  if(bad==='foreign certificate invocation'){f.verified[0].verificationResult.signature.certificate.runInvocationURI='https://github.com/MeteoMartini/MID/actions/runs/999/attempts/2';await writeFile(f.verifiedFile,canonical(f.verified));}
  if(bad==='corrupt payload'){const p=path.join(f.artifactDir,'803.zip'),b=await readFile(p);b[Math.floor(b.length/2)]^=1;await writeFile(p,b);}
  if(bad==='native signer failure'){f.api['actions/runs/700/attempts/1/jobs?per_page=100'].jobs[1].conclusion='failure';await writeFile(f.apiFile,canonical(f.api));}
  if(bad==='foreign source bytes')await writeFile(path.join(c.cwd,'source.js'),'changed');
  assert.throws(c.run);await assert.rejects(readFile(c.output));await assert.rejects(readFile(path.join(c.cwd,'dist/index.html')));
 }finally{await f.cleanup();}
});
test('retry does not admit a different source or corrupted downloaded artifact',async()=>{
 for(const bad of ['source','payload']){
  const f=await fixture();try{
   await writeFile(f.log,'');
   const target=bad==='source'?'actions/runs/700':'actions/artifacts/803/zip';
   if(bad==='source'){f.api['actions/runs/700'].head_sha='f'.repeat(40);await writeFile(f.apiFile,canonical(f.api));}
   else {const file=path.join(f.artifactDir,'803.zip'),b=await readFile(file);b[0]^=1;await writeFile(file,b);}
   const c=await f.consumer({MID_TEST_READ_FAIL_PATH:target,MID_TEST_READ_FAIL_COUNT:'1',MID_TEST_READ_FAIL_STATUS:'503'});
   assert.throws(c.run,e=>{assert.match(e.stderr.toString(),bad==='source'?/MID_INSTALLER_REUSE_RUN/:/MID_INSTALLER_REUSE_PAYLOAD_ARCHIVE_DIGEST/);return true;});
   const calls=(await readFile(f.log,'utf8')).trim().split('\n').map(JSON.parse);assert.equal(calls.filter(a=>a[5]==='repos/MeteoMartini/MID/'+target).length,2);
   await assert.rejects(readFile(c.output));await assert.rejects(readFile(path.join(c.cwd,'dist/index.html')));
  }finally{await f.cleanup();}
 }
});
test('verified signing time must overlap the native signing action and precede subject upload',()=>{
 const v=[{verificationResult:{verifiedTimestamps:[{timestamp:'2026-12-05T10:00:01Z'}]}}],m={signingStartedAt:'2026-12-05T10:00:00Z',signingCompletedAt:'2026-12-05T10:00:02Z',subjectUploadedAt:'2026-12-05T10:00:03Z'};
 assert.equal(verifyInstallerSigningChronology(v,m),true);for(const timestamp of ['2026-12-05T09:59:59Z','2026-12-05T10:00:03Z'])assert.throws(()=>verifyInstallerSigningChronology([{verificationResult:{verifiedTimestamps:[{timestamp}]}}],m));
});


for(const target of ['actions/runs/700','actions/artifacts/805/zip'])test('actual consumer recovers one transient GET failure at '+target+' without weakening verification',async()=>{
 const f=await fixture();try{
  await writeFile(f.log,'');
  const c=await f.consumer({MID_TEST_READ_FAIL_PATH:target,MID_TEST_READ_FAIL_COUNT:'1',MID_TEST_READ_FAIL_STATUS:'503'});c.run();
  assert.equal(await readFile(c.output,'utf8'),'reuse=true\n');
  const calls=(await readFile(f.log,'utf8')).trim().split('\n').map(JSON.parse);assert.equal(calls.filter(a=>a[5]==='repos/MeteoMartini/MID/'+target).length,target==='actions/runs/700'?3:2);assert.equal(calls.filter(a=>a[0]==='attestation').length,1);
 }finally{await f.cleanup();}
});
for(const bad of ['HTTP 404','malformed API JSON','signature verifier HTTP 503'])test('actual consumer blocks '+bad+' once with safe diagnostics and no success output',async()=>{
 const f=await fixture();try{
  await writeFile(f.log,'');
  const extra=bad==='HTTP 404'?{MID_TEST_READ_FAIL_PATH:'actions/runs/700',MID_TEST_READ_FAIL_COUNT:'9',MID_TEST_READ_FAIL_STATUS:'404'}:bad==='malformed API JSON'?{MID_TEST_JSON_INVALID_PATH:'actions/runs/700'}:{MID_TEST_VERIFY_FAIL:'true'};
  const c=await f.consumer(extra);let error;try{c.run();}catch(e){error=e;}assert.ok(error);
  const stderr=error.stderr.toString();assert.ok(!stderr.includes('SECRET'));assert.match(stderr,new RegExp(bad==='HTTP 404'?'MID_INSTALLER_REUSE_API_HTTP_404':bad==='malformed API JSON'?'MID_INSTALLER_REUSE_API_JSON_UNVERIFIED':'MID_INSTALLER_REUSE_SIGNATURE_VERIFY_UNVERIFIED'));
  const calls=(await readFile(f.log,'utf8')).trim().split('\n').map(JSON.parse);assert.equal(calls.filter(a=>bad==='signature verifier HTTP 503'?a[0]==='attestation':a[5]==='repos/MeteoMartini/MID/actions/runs/700').length,1);
  await assert.rejects(readFile(c.output));await assert.rejects(readFile(path.join(c.cwd,'dist/index.html')));
 }finally{await f.cleanup();}
});

// The existing mandatory parity runner imports this file, including read recovery.
const failure=(stderr,code)=>Object.assign(Error('command contains SECRET'),{stderr:Buffer.from(stderr),code,stdout:Buffer.from('SECRET')});
for(const status of [400,401,403,404,409,422,429,500,502,503,504])test('only known transient GET HTTP statuses retry: '+status,async()=>{
 const calls=[],waits=[],reports=[];let n=0;
 const api=installerReadApi({exec:(...args)=>{calls.push(args);if(n++===0)throw failure('private URL SECRET (HTTP '+status+')');return Buffer.from('{"ok":true}');},wait:async ms=>waits.push(ms),report:s=>reports.push(s)});
 if([502,503,504].includes(status)){assert.deepEqual(await api.get('actions/runs/700'),{ok:true});assert.equal(calls.length,2);assert.deepEqual(waits,[1000]);}
 else {await assert.rejects(api.get('actions/runs/700'),new RegExp('MID_INSTALLER_REUSE_API_HTTP_'+status+'$'));assert.equal(calls.length,1);assert.deepEqual(waits,[]);}
 assert.ok(reports.every(s=>!s.includes('SECRET')));assert.ok(calls.every(([cmd,args])=>cmd==='gh'&&args.slice(0,5).join(' ')==='api --hostname github.com -X GET'));
});
test('exhaustion has exactly three GET attempts and bounded delays, no raw subprocess output',async()=>{
 let count=0;const waits=[];
 const api=installerReadApi({exec:()=>{count++;throw failure('SECRET (HTTP 503)');},wait:async ms=>waits.push(ms),report:()=>{}});
 await assert.rejects(api.download(801),{message:'MID_INSTALLER_REUSE_ARTIFACT_HTTP_503_EXHAUSTED'});assert.equal(count,3);assert.deepEqual(waits,[1000,3000]);
});
test('transport classification is narrow; conflicting status, unknown, buffer and malformed JSON do not retry',async()=>{
 for(const [e,retry] of [[failure('ECONNRESET'),true],[failure(''),false],[failure('', 'ETIMEDOUT'),true],[failure('HTTP 503 HTTP 403'),false],[failure('authentication denied'),false],[failure('x'.repeat(8193)),false]])assert.equal(installerReadFailure(e).retry,retry);
 let count=0;const api=installerReadApi({exec:()=>{count++;return Buffer.from('SECRET invalid JSON');},wait:async()=>assert.fail('retry')});
 await assert.rejects(api.get('actions/runs/700'),{message:'MID_INSTALLER_REUSE_API_JSON_UNVERIFIED'});assert.equal(count,1);
});
test('retry helper rejects all mutation, arbitrary host/path and invalid artifact requests before execution',async()=>{
 const api=installerReadApi({exec:()=>assert.fail('executed')});
 for(const p of ['https://evil.invalid','actions/runs/700/cancel','git/refs/heads/main','actions/runs/700 -X POST','actions/runs/700?per_page=100','actions/artifacts/1/zip/../delete'])await assert.rejects(api.get(p),/READ_ENDPOINT/);
 for(const id of [0,-1,'1',NaN,Number.MAX_SAFE_INTEGER+1])await assert.rejects(api.download(id),/ARTIFACT_ID/);
});
test('phase diagnostics preserve integrity failure and never expose subprocess or local error details',async()=>{
 await assert.rejects(installerPhase('SIGNATURE_VERIFY',()=>{throw failure('SECRET HTTP 503');}),{message:'MID_INSTALLER_REUSE_SIGNATURE_VERIFY_UNVERIFIED'});
 await assert.rejects(installerPhase('INPUT_PREPARATION',()=>{throw Error('SECRET private file');}),{message:'MID_INSTALLER_REUSE_INPUT_PREPARATION_UNVERIFIED'});
 await assert.rejects(installerPhase('PAYLOAD_ACTIVATION',()=>{throw Error('MID_INSTALLER_REUSE_PAYLOAD_ARCHIVE_DIGEST');}),{message:'MID_INSTALLER_REUSE_PAYLOAD_ARCHIVE_DIGEST'});
});

 test('signed Source-gate evidence is credited only with the same build input, gate and executed tests',async()=>{
 const repo={id:1305110795,full_name:'MeteoMartini/MID'},at=new Date().toISOString(),names=[...SOURCE_JOBS,'Agent-Quellstand vollständig prüfen'],merge='9'.repeat(40),test='test-mountain-visual-acceptance-18213.mjs',shard='heavy-mountain-visual';
 assert.deepEqual(REGRESSION_HEAVY_SHARDS[shard],[test]);
 const attempt='actions/runs/600/attempts/1',workflow='MID-Agent-Quellstand prüfen',step=name=>name.startsWith('Core-')?'Disjunkten Core-Regressionsteil vollständig ausführen':'Isolierten Heavy-Regression-Shard vollständig ausführen';
 let identity;
 const f=await fixture(true,id=>{identity=id;return {
  [attempt]:{id:600,run_attempt:1,name:workflow,head_sha:id.headSha,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',repository:repo,head_repository:repo,status:'completed',conclusion:'success',updated_at:at},
  [attempt+'/jobs?per_page=100']:{total_count:names.length,jobs:names.map((name,i)=>({id:900+i,name,run_id:600,run_attempt:1,head_sha:id.headSha,workflow_name:workflow,runner_group_name:'GitHub Actions',labels:['ubuntu-24.04'],status:'completed',conclusion:'success',steps:[{name:step(name),status:'completed',conclusion:'success'}]}))},
  ['git/commits/'+id.headSha]:{sha:id.headSha,tree:{sha:id.mergeTreeSha}},
  ['git/commits/'+merge]:{sha:merge,tree:{sha:id.mergeTreeSha},parents:[{sha:id.baseSha},{sha:id.headSha}]},
  ['compare/'+id.baseSha+'...'+id.headSha]:{status:'ahead',behind_by:0,base_commit:{sha:id.baseSha},merge_base_commit:{sha:id.baseSha},files:[{filename:'src/App.tsx',status:'modified'}]}};});
 try{
  const record=async exitCode=>{
   const report={schema:1,eventSha:merge,shard,mapGroup:'',tests:1,failures:0,elapsedMs:2,timings:[{name:test,ms:1}],executionObservation:{schema:'mid.regression-execution-observation.v1',state:'EXECUTION_OBSERVED',signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false,phase:'source',runId:600,attempt:1,eventSha:merge,workflowSha:merge,jobKey:'heavy_regressions',shard,mapGroup:'',checkoutSha:merge,executionPlanSha256:hash(JSON.stringify({shard,mapGroup:'',parallel:[test],serial:[]})),results:[{name:test,sha256:hash('// '+test+'\n'),exitCode}]}};
   const zip=execFileSync('python3',['-c','import io,sys,zipfile\no=io.BytesIO()\nwith zipfile.ZipFile(o,"w") as z:z.writestr("mid-regression-abc123/timings.json",sys.stdin.buffer.read())\nsys.stdout.buffer.write(o.getvalue())'],{input:canonical(report)});
   await writeFile(path.join(f.artifactDir,'990.zip'),zip);
   f.api['actions/runs/600/artifacts?per_page=100']={total_count:1,artifacts:[{id:990,name:'mid-timings-2-600-1',expired:false,size_in_bytes:zip.length,digest:'sha256:'+hash(zip),workflow_run:{id:600,repository_id:repo.id,head_repository_id:repo.id,head_sha:identity.headSha}}]};
   await writeFile(f.apiFile,canonical(f.api));
  };
  await record(0);assert.equal(f.subject.testResultsReused,true);assert.equal(f.subject.sourceGate.runId,600);
  const consume=async(extra={})=>{
   const c=await f.consumer({GITHUB_JOB:'verify_heavy',MID_REGRESSION_SHARD:shard,ImageOS:'ubuntu24',...extra}),env=path.join(c.temp,'env');c.env.GITHUB_ENV=env;c.run();
   return {receipt:JSON.parse(await readFile(path.join(c.temp,'mid-installer-consumer-mountain-visual-700-1/receipt.json'))),credit:await readFile(env,'utf8').catch(()=>null)};
  };
  const ok=await consume();assert.equal(ok.credit,'MID_SOURCE_GATE_CREDIT=600/1\n');assert.equal(ok.receipt.testResultsReused,true);assert.equal(ok.receipt.sourceExecution.testCount,1);
  const refused=async(why,extra)=>{const r=await consume(extra);assert.equal(r.credit,null,why);assert.equal(r.receipt.testResultsReused,false,why);assert.equal(Object.hasOwn(r.receipt,'sourceExecution'),false,why);return r;};
  // A different build input keeps the complete build AND every regression.
  assert.equal((await refused('input difference',{ImageVersion:'different-image'})).receipt.state,'VERIFIED_INPUT_DIFFERENCE_REQUIRES_FULL_BUILD');
  await record(1);await refused('failed execution');
  delete f.api['actions/runs/600/artifacts?per_page=100'];await writeFile(f.apiFile,canonical(f.api));await refused('missing execution record');
  await record(0);f.api[attempt+'/jobs?per_page=100'].jobs[2].conclusion='failure';await writeFile(f.apiFile,canonical(f.api));await refused('changed gate');
 }finally{await f.cleanup();}
 });

 test('actual Git-tree typed signer and consumer execute all four modes without any package identity alias',async()=>{
 const f=await fixture(true);try{
  assert.equal(f.subject.context.eventSha,f.sha);assert.equal(Object.hasOwn(f.subject.context,'packageSha'),false);
  const c=await f.consumer();c.run();assert.equal(await readFile(c.output,'utf8'),'reuse=true\n');
  const receipt=JSON.parse(await readFile(path.join(c.temp,'mid-installer-consumer-core-1-700-1/receipt.json')));assert.deepEqual(receipt.context,f.subject.context);
  const mismatch=await f.consumer({MID_RELEASE_IDENTITY_JSON:JSON.stringify({...f.subject.context.releaseIdentity,sourceRunId:601})});assert.throws(()=>mismatch.run());await assert.rejects(readFile(path.join(mismatch.cwd,'dist/index.html')));
  const signed=f.subject.context.releaseIdentity,t=signed.transport;
  for(const transport of [
   {...t,sourceInventorySha256:(t.sourceInventorySha256[0]==='0'?'1':'0')+t.sourceInventorySha256.slice(1)},
   {...t,sourcePaths:t.sourcePaths+1}
  ]){
   const mismatch=await f.consumer({MID_RELEASE_IDENTITY_JSON:JSON.stringify({...signed,transport})});
   assert.throws(()=>mismatch.run());
   await assert.rejects(readFile(mismatch.output));
   await assert.rejects(readFile(path.join(mismatch.cwd,'dist/index.html')));
  }
 }finally{await f.cleanup();}
 });

test('native snapshot GET is exact metadata-sized, ordinary downloads remain web-bounded',async()=>{
 const calls=[];const bytes=Buffer.from('abc');
 const api=installerReadApi({exec:(cmd,args,opts)=>{calls.push(opts.maxBuffer);return bytes;}});
 assert.equal(await api.downloadSnapshot(801,bytes.length),bytes);
 assert.deepEqual(calls,[bytes.length+1]);
 await assert.rejects(api.downloadSnapshot(801,4),/SNAPSHOT_ARTIFACT_SIZE/);
 await assert.rejects(api.downloadSnapshot(801,2),/SNAPSHOT_ARTIFACT_SIZE/);
 for(const size of [0,-1,'3',NaN,128*1024*1024+1])await assert.rejects(api.downloadSnapshot(801,size),/SNAPSHOT_SIZE/);
 await assert.rejects(api.downloadSnapshot(0,3),/ARTIFACT_ID/);
 assert.equal(calls.length,3);
 assert.equal(await api.download(801),bytes);
 assert.equal(calls.at(-1),41943041);
});

test('only typed count deficits on exact native inventory endpoints receive bounded re-reads',async()=>{
 for(const [p,field]of [['actions/runs/700/attempts/1/jobs?per_page=100','jobs'],['actions/runs/700/artifacts?per_page=100','artifacts']]){
  const calls=[],waits=[],reports=[],partial={total_count:2,[field]:[{id:1}]},full={total_count:2,[field]:[{id:1},{id:2}]};
  const api=installerReadApi({exec:(cmd,args)=>{calls.push(args);return Buffer.from(JSON.stringify(calls.length<3?partial:full));},wait:async ms=>waits.push(ms),report:line=>reports.push(line)});
  assert.deepEqual(await api.get(p),full);assert.equal(calls.length,3);assert.deepEqual(waits,[1000,3000]);
  assert.ok(calls.every(a=>a.slice(0,5).join(' ')==='api --hostname github.com -X GET'&&a[5]==='repos/MeteoMartini/MID/'+p));
  assert.equal(reports.length,2);assert.ok(reports.every(l=>/^MID_INSTALLER_REUSE_READ_RETRY_INVENTORY_(JOBS|ARTIFACTS) count=2 rows=1 sample=[12]$/.test(l)));
 }
});
test('persistent count deficit never fabricates completeness and exhausts after exactly three reads',async()=>{
 const p='actions/runs/700/artifacts?per_page=100',partial={total_count:2,artifacts:[{id:1}]};let calls=0;const waits=[];
 const api=installerReadApi({exec:()=>{calls++;return Buffer.from(JSON.stringify(partial));},wait:async ms=>waits.push(ms),report:()=>{}});
 assert.deepEqual(await api.get(p),partial);assert.equal(calls,3);assert.deepEqual(waits,[1000,3000]);assert.ok(incompleteInstallerInventory(p,partial));
});
test('duplicates, bad counts, malformed IDs, wrong arrays and non-inventory paths do not acquire a retry',async()=>{
 for(const value of [
  {total_count:3,artifacts:[{id:1},{id:1}]},{total_count:100,artifacts:[{id:1}]},{total_count:-1,artifacts:[]},
  {total_count:2,artifacts:[{id:0}]},{total_count:2,artifacts:[{id:'1'}]},{total_count:2,artifacts:[{}]},
  {total_count:2,jobs:[{id:1}]},{total_count:0,artifacts:[]},
  {total_count:1,artifacts:[{id:1},{id:1}]},{total_count:99,artifacts:Array.from({length:100},(_,id)=>({id:id+1}))}
 ]){
  assert.equal(incompleteInstallerInventory('actions/runs/700/artifacts?per_page=100',value),null);
  let count=0;const api=installerReadApi({exec:()=>{count++;return Buffer.from(JSON.stringify(value));},wait:async()=>assert.fail('retry'),report:()=>assert.fail('report')});
  assert.deepEqual(await api.get('actions/runs/700/artifacts?per_page=100'),value);assert.equal(count,1);
 }
 for(const p of ['actions/runs/700','actions/runs/700/attempts/1','actions/artifacts/801/zip'])assert.equal(incompleteInstallerInventory(p,{total_count:2,artifacts:[{id:1}]}),null);
});
test('actual native consumer authenticates original build after two count-deficit reads without skipping gates',async()=>{
 const f=await fixture(true);try{
  const c=await f.consumer({MID_TEST_INVENTORY_DEFICIT_PATH:'actions/runs/700/attempts/1/jobs?per_page=100',MID_TEST_INVENTORY_DEFICIT_COUNT:'2'});c.run();
  const receipt=JSON.parse(await readFile(path.join(c.temp,'mid-installer-consumer-core-1-700-1/receipt.json')));
  for(const field of ['signatureVerified','producerReobserved','payloadBytesVerified','sourceInputsVerified'])assert.equal(receipt[field],true);
  assert.equal(receipt.testResultsReused,false);assert.equal(receipt.releaseAuthorized,false);assert.equal(receipt.state,'VERIFIED_SAME_RUN_BUILD_INSTALLED');
  const held=await f.consumer({MID_TEST_INVENTORY_DEFICIT_PATH:'actions/runs/700/artifacts?per_page=100',MID_TEST_INVENTORY_DEFICIT_COUNT:'99'});
  assert.throws(()=>held.run());await assert.rejects(readFile(held.output));await assert.rejects(readFile(path.join(held.cwd,'dist/index.html')));
 }finally{await f.cleanup();}
});

test('bounded native inventories re-read excess rows without normalizing either response',async()=>{
 for(const [p,field]of [['actions/runs/700/attempts/1/jobs?per_page=100','jobs'],['actions/runs/700/artifacts?per_page=100','artifacts']]){
  const excess={total_count:1,[field]:[{id:1},{id:2}]},full={total_count:2,[field]:[{id:1},{id:2}]},original=structuredClone(excess),calls=[],waits=[],reports=[];
  const api=installerReadApi({exec:(cmd,args)=>{calls.push(args);return Buffer.from(JSON.stringify(calls.length<3?excess:full));},wait:async ms=>waits.push(ms),report:line=>reports.push(line)});
  assert.deepEqual(await api.get(p),full);assert.deepEqual(excess,original);assert.equal(calls.length,3);assert.deepEqual(waits,[1000,3000]);
  assert.ok(calls.every(a=>a.slice(0,5).join(' ')==='api --hostname github.com -X GET'&&a[5]==='repos/MeteoMartini/MID/'+p));
  assert.equal(reports.length,2);assert.ok(reports.every(l=>/^MID_INSTALLER_REUSE_READ_RETRY_INVENTORY_(JOBS|ARTIFACTS) count=1 rows=2 sample=[12]$/.test(l)));
 }
});
test('persistent excess and deficit keep the rejected original page and report only bounded counts',async()=>{
 for(const [count,rows]of [[1,2],[2,1]]){
  const value={total_count:count,artifacts:Array.from({length:rows},(_,n)=>({id:n+1}))},original=structuredClone(value),reports=[],waits=[];let calls=0;
  const api=installerReadApi({exec:()=>{calls++;return Buffer.from(JSON.stringify(value));},wait:async ms=>waits.push(ms),report:line=>reports.push(line)});
  assert.deepEqual(await api.get('actions/runs/700/artifacts?per_page=100'),original);assert.deepEqual(value,original);assert.equal(calls,3);assert.deepEqual(waits,[1000,3000]);
  assert.equal(reports.length,3);assert.equal(reports.at(-1),'MID_INSTALLER_REUSE_READ_EXHAUSTED_INVENTORY_ARTIFACTS count='+count+' rows='+rows+' sample=3');
 }
});
