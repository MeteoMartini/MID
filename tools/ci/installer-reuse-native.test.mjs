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
import {verifyInstallerSigningChronology} from './installer-reuse-native.mjs';
const tool=fileURLToPath(new URL('./installer-reuse-native.mjs',import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex'),canonical=v=>JSON.stringify(v,null,2)+'\n';
const seconds=s=>new Date(Math.floor(Date.parse(s)/1000)*1000).toISOString().replace('.000Z','Z');
const ghMock=String.raw`#!/usr/bin/env node
const fs=require('node:fs'),path=require('node:path'),args=process.argv.slice(2);
fs.appendFileSync(process.env.MID_TEST_GH_LOG,JSON.stringify(args)+'\n');
if(args[0]==='api'&&args[1]==='--hostname'&&args[2]==='github.com'&&args[3]==='-X'&&args[4]==='GET'&&args.length===6){
 const p=args[5].replace(/^repos\/MeteoMartini\/MID\//,''),api=JSON.parse(fs.readFileSync(process.env.MID_TEST_API));
 if(Object.hasOwn(api,p)){process.stdout.write(JSON.stringify(api[p]));process.exit(0);}
 const m=p.match(/^actions\/artifacts\/([1-9]\d*)\/zip$/);if(m){process.stdout.write(fs.readFileSync(path.join(process.env.MID_TEST_ARTIFACTS,m[1]+'.zip')));process.exit(0);}
}
if(args[0]==='attestation'&&args[1]==='verify'&&!args.includes('--bundle')&&args.includes('--deny-self-hosted-runners')&&args.includes('--source-digest')&&args.includes('--signer-digest')&&args.includes('--source-ref')&&args.includes('--signer-workflow')){
 if(process.env.MID_TEST_VERIFY_FAIL==='true')process.exit(1);
 process.stdout.write(fs.readFileSync(process.env.MID_TEST_VERIFIED));process.exit(0);
}
process.stderr.write('Unexpected or mutating gh operation rejected');process.exit(1);
`;
async function fixture(){
 const dir=await mkdtemp(path.join(tmpdir(),'mid-installer-native-')),root=path.join(dir,'producer'),artifactDir=path.join(dir,'artifacts'),bin=path.join(dir,'bin');
 for(const p of [root,artifactDir,bin])await mkdir(p);
 const write=async(p,v)=>writeFile(path.join(root,p),typeof v==='string'?v:canonical(v));
 const from='0.9.85.572',version='0.9.85.573';
 await write('package.json',{version:from,scripts:{prebuild:'node prebuild.mjs'}});await write('package-lock.json',{version:from,packages:{'':{version:from}}});
 await write('MID_RELEASE_TARGET.json',{fromVersion:from,toVersion:version,requireSourceOfTruth:true});
 await write('MID_IOS_STATUS.json',{releaseVersion:from,updatedAt:'2026-12-05T00:00:00.000Z',other:1});
 await write('source.js','source');await write('.gitignore','node_modules/\n');await write('MID-professional-replacement.zip','opaque fixture transport');
 await write('prebuild.mjs',`import {existsSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
if(!existsSync('MID_RELEASE_TARGET.json'))process.exit(0);
const t=JSON.parse(readFileSync('MID_RELEASE_TARGET.json'));
for(const name of ['package.json','package-lock.json','MID_IOS_STATUS.json']){const p=JSON.parse(readFileSync(name));if(name==='MID_IOS_STATUS.json'){p.releaseVersion=t.toVersion;p.updatedAt='2026-12-05T00:01:00.000Z';}else{p.version=t.toVersion;if(p.packages)p.packages[''].version=t.toVersion;}writeFileSync(name,JSON.stringify(p,null,2)+'\\n');}unlinkSync('MID_RELEASE_TARGET.json');`);
 const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
 git('init','-q','--template=');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');git('add','.');git('-c','commit.gpgsign=false','commit','-qm','fixture package');const sha=git('rev-parse','HEAD').trim();
 await rm(path.join(root,'MID-professional-replacement.zip'));await writeFile(path.join(bin,'gh'),ghMock);await chmod(path.join(bin,'gh'),0o755);
 const apiFile=path.join(dir,'api.json'),verifiedFile=path.join(dir,'verified.json'),log=path.join(dir,'gh.log');await writeFile(log,'');
 const environment=(job,temp)=>({...process.env,PATH:bin+path.delimiter+process.env.PATH,
  // This is a simulated hosted Installer, including when its tests themselves
  // run inside the separate qualified A/B container. No real credentials enter.
  MID_BUILD_CONTAINER_IMAGE:'',GH_TOKEN:'',GITHUB_TOKEN:'',ACTIONS_ID_TOKEN_REQUEST_TOKEN:'',ACTIONS_ID_TOKEN_REQUEST_URL:'',ACTIONS_RUNTIME_TOKEN:'',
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
 const jobs=[core],api={};const persist=async()=>{api['actions/runs/700']=r;api['actions/runs/700/attempts/1']=r;api['actions/runs/700/attempts/1/jobs?per_page=100']={total_count:jobs.length,jobs};api['actions/runs/700/artifacts?per_page=100']={total_count:inventory.length,artifacts:inventory};await writeFile(apiFile,canonical(api));};await persist();
 const signerTemp=path.join(dir,'signer-temp');await mkdir(signerTemp);run('attest',root,environment('attest_installer_build',signerTemp));
 const subject=JSON.parse(await readFile(path.join(signerTemp,'mid-installer-signer-700-1/subject.json'))),now=seconds(new Date().toISOString());
 add(805,'mid-installer-signed',await makeZip(805,[{path:'subject.json',bytes:canonical(subject)}]),now);
 const signingSteps=['Installer-Originaldaten unabhängig prüfen','Nur verifizierten Installer-Build signieren','Signierten Installer-Buildbeleg übertragen'].map((name,i)=>({name,number:i+1,status:'completed',conclusion:'success',started_at:now,completed_at:now}));
 jobs.push({...core,id:702,name:'Installer-Build unabhängig prüfen und signieren',steps:signingSteps});await persist();
 const workflow='https://github.com/MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',invocation='https://github.com/MeteoMartini/MID/actions/runs/700/attempts/1';
 const verified=[{verificationResult:{signature:{certificate:{sourceRepositoryURI:'https://github.com/MeteoMartini/MID',sourceRepositoryIdentifier:'1305110795',sourceRepositoryDigest:sha,sourceRepositoryRef:'refs/heads/main',issuer:'https://token.actions.githubusercontent.com',runnerEnvironment:'github-hosted',buildSignerURI:workflow,buildSignerDigest:sha,buildConfigURI:workflow,buildConfigDigest:sha,buildTrigger:'workflow_dispatch',runInvocationURI:invocation}},verifiedTimestamps:[{type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:now}],statement:{_type:'https://in-toto.io/Statement/v1',predicateType:'https://slsa.dev/provenance/v1',subject:[{name:'subject.json',digest:{sha256:hash(canonical(subject))}}],predicate:{runDetails:{metadata:{invocationId:invocation}}}}}}];await writeFile(verifiedFile,canonical(verified));
 let index=0;
 const consumer=async(extra={})=>{
  const cwd=path.join(dir,'consumer-'+(++index));execFileSync('git',['clone','-q','--shared',root,cwd],{stdio:['ignore','pipe','pipe']});await rm(path.join(cwd,'MID-professional-replacement.zip'));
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
test('verified signing time must overlap the native signing action and precede subject upload',()=>{
 const v=[{verificationResult:{verifiedTimestamps:[{timestamp:'2026-12-05T10:00:01Z'}]}}],m={signingStartedAt:'2026-12-05T10:00:00Z',signingCompletedAt:'2026-12-05T10:00:02Z',subjectUploadedAt:'2026-12-05T10:00:03Z'};
 assert.equal(verifyInstallerSigningChronology(v,m),true);for(const timestamp of ['2026-12-05T09:59:59Z','2026-12-05T10:00:03Z'])assert.throws(()=>verifyInstallerSigningChronology([{verificationResult:{verifiedTimestamps:[{timestamp}]}}],m));
});
