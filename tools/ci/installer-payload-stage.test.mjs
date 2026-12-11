import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {chmod,lstat,mkdir,mkdtemp,readFile,readdir,rm,symlink,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {withVerifiedInstallerPayload} from './installer-payload-stage.mjs';
import {activateVerifiedPayload} from './build-once-ab.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex'),canonical=x=>JSON.stringify(x,null,2)+'\n';
function fixture(){
 const sourceSha='a'.repeat(40),version='0.9.85.601',h='b'.repeat(64);
 const entries=[{path:'index.html',data:'<p>MID</p>'},{path:'version.json',data:canonical({version})},{path:'assets/a.js',data:'console.log(1)'}];
 const files=entries.map(e=>({path:e.path,bytes:Buffer.byteLength(e.data),sha256:hash(e.data)}));
 const d=createHash('sha256');for(const f of [...files].sort((a,b)=>a.path<b.path?-1:1))d.update(f.path+'\0'+f.sha256+'\n');
 const identity={schema:'mid.web-build-identity.v1',sourceGitSha:sourceSha,version,builtAtUtc:'2026-12-11T05:17:00.000Z',assetCount:files.length,assetsSha256:d.digest('hex')};
 const data=canonical(identity);entries.push({path:'mid-build-identity.json',data});files.push({path:'mid-build-identity.json',bytes:Buffer.byteLength(data),sha256:hash(data)});
 return {entries,manifest:{schema:'mid.build-parity.v1',releaseAuthorized:false,inputs:{sourceSha,treeSha:'c'.repeat(40),lockSha:h,environmentSha:h,node:'v22.23.5',npm:'10.9.9',platform:'linux',arch:'x64',image:'20261211.1',preparedVersion:version,preparedLockSha:h,preparedTreeSha256:h},files,identity}};
}
function zip(entries){
 const code=String.raw`import io,json,stat,sys,zipfile
out=io.BytesIO()
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
 for r in json.load(sys.stdin):
  i=zipfile.ZipInfo(r['path']);i.create_system=3;i.external_attr=r.get('mode',stat.S_IFREG|0o644)<<16;i.compress_type=zipfile.ZIP_DEFLATED
  z.writestr(i,r['data'].encode())
sys.stdout.buffer.write(out.getvalue())`;
 return execFileSync('python3',['-I','-S','-c',code],{input:JSON.stringify(entries),maxBuffer:41943041,stdio:['pipe','pipe','pipe']});
}
async function isolated(fn){const root=await mkdtemp(path.join(tmpdir(),'mid-payload-stage-test-'));try{await fn(root);}finally{await rm(root,{recursive:true,force:true});}}
test('original bytes staged once in a private directory before the continuation, cleaned after success',()=>isolated(async root=>{
 const f=fixture();let stage,calls=0;
 const result=await withVerifiedInstallerPayload(zip(f.entries),f.manifest,root,async p=>{calls++;stage=p;assert.equal(path.dirname(p),root);assert.equal((await lstat(p)).mode&0o077,0);for(const row of f.entries)assert.equal(await readFile(path.join(p,row.path),'utf8'),row.data);return 'compatible';});
 assert.equal(calls,1);assert.equal(result,'compatible');await assert.rejects(lstat(stage),{code:'ENOENT'});assert.deepEqual(await readdir(root),[]);
}));
test('full-build fallback still validates all bytes and discards private stage without activation',()=>isolated(async root=>{
 const f=fixture();await writeFile(path.join(root,'subject.json'),'sentinel');
 const result=await withVerifiedInstallerPayload(zip(f.entries),f.manifest,root,async p=>{assert.equal(await readFile(path.join(p,'index.html'),'utf8'),f.entries[0].data);return 'full-build';});
 assert.equal(result,'full-build');assert.deepEqual(await readdir(root),['subject.json']);assert.equal(await readFile(path.join(root,'subject.json'),'utf8'),'sentinel');
}));
test('a rejected continuation cannot leave staged bytes behind',()=>isolated(async root=>{
 const f=fixture(),failure=Error('input or readback drift');let stage;
 await assert.rejects(withVerifiedInstallerPayload(zip(f.entries),f.manifest,root,async p=>{stage=p;throw failure;}),e=>e===failure);await assert.rejects(lstat(stage),{code:'ENOENT'});assert.deepEqual(await readdir(root),[]);
}));
for(const [name,mutate] of [['modified bytes',a=>a[0].data+='x'],['missing member',a=>a.pop()],['traversal',a=>a[0].path='../index.html'],['symlink member',a=>a[0].mode=0o120777]])test('reject '+name+' before any continuation and clean stage',()=>isolated(async root=>{
 const f=fixture();mutate(f.entries);let called=false;await assert.rejects(withVerifiedInstallerPayload(zip(f.entries),f.manifest,root,()=>{called=true;}),/MID_INSTALLER_REUSE_PAYLOAD_ARCHIVE_CONTENT/);assert.equal(called,false);assert.deepEqual(await readdir(root),[]);
}));
test('reject nonprivate, symlink and noncanonical stage roots',()=>isolated(async root=>{
 const f=fixture(),raw=zip(f.entries),never=()=>assert.fail('continuation must not run');await chmod(root,0o755);await assert.rejects(withVerifiedInstallerPayload(raw,f.manifest,root,never),/MID_INSTALLER_REUSE_PAYLOAD_STAGE/);await chmod(root,0o700);const link=path.join(root,'link');await symlink(root,link);await assert.rejects(withVerifiedInstallerPayload(raw,f.manifest,link,never),/MID_INSTALLER_REUSE_PAYLOAD_STAGE/);await assert.rejects(withVerifiedInstallerPayload(raw,f.manifest,root+'/../'+path.basename(root),never),/MID_INSTALLER_REUSE_PAYLOAD_STAGE/);assert.deepEqual(await readdir(root),['link']);
}));

test('validated staging is reverified at activation, including changes made after archive verification',()=>isolated(async root=>{
 const f=fixture(),checkout=path.join(root,'checkout'),privateRoot=path.join(root,'consumer');
 await mkdir(checkout,{mode:0o700});await mkdir(privateRoot,{mode:0o700});
 const target=path.join(checkout,'dist');await mkdir(target);
 const sentinel=path.join(target,'old-asset.js');await writeFile(sentinel,'old');
 const original=Buffer.from(f.entries[0].data);
 for(const mutation of ['changed bytes','symlink substitution']){
  let stage;
  await assert.rejects(withVerifiedInstallerPayload(zip(f.entries),f.manifest,privateRoot,async p=>{
   stage=p;
   const file=path.join(p,'index.html');
   assert.deepEqual(await readFile(file),original);
   if(mutation==='changed bytes')await writeFile(file,Buffer.alloc(original.length,0x78));
   else{await rm(file);await symlink(sentinel,file);}
   // This is the real activation path, not a mock of the final byte verifier.
   return activateVerifiedPayload(checkout,p,f.manifest);
  }),error=>/^Build transfer observation rejected: /.test(error?.message??''));
  assert.ok(stage,'archive verification must have completed before mutation');
  assert.equal(await readFile(sentinel,'utf8'),'old');
  assert.deepEqual(await readdir(target),['old-asset.js']);
  await assert.rejects(lstat(stage),{code:'ENOENT'});
  assert.deepEqual(await readdir(privateRoot),[]);
 }
 const activated=await withVerifiedInstallerPayload(zip(f.entries),f.manifest,privateRoot,p=>activateVerifiedPayload(checkout,p,f.manifest));
 assert.equal(activated.state,'VERIFIED_PAYLOAD_INSTALLED_FOR_REGRESSION');
 assert.equal(activated.releaseAuthorized,false);
 assert.deepEqual(await readFile(path.join(target,'index.html')),original);
 await assert.rejects(lstat(sentinel),{code:'ENOENT'});
 assert.deepEqual(await readdir(privateRoot),[]);
}));
