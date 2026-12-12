import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,readdirSync,lstatSync,existsSync,symlinkSync,renameSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {nativeCandidateRun,nativeGitError,nativeGitDiagnostic} from './native-git-transport.mjs';
import {nativeCandidateEnvironment,nativeRecoveryDiagnostic} from './native-context.mjs';
function fixture(){
 const root=mkdtempSync(join(tmpdir(),'mid-native-git-test-')),remote=join(root,'remote'),dir=join(root,'candidate');mkdirSync(remote);mkdirSync(dir,{mode:0o700});
 const env=nativeCandidateEnvironment(process.env,root),calls=[];
 const git=(cwd,...args)=>execFileSync('git',args,{cwd,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 git(remote,'init','-q','--template=');writeFileSync(join(remote,'evidence.txt'),'immutable original bytes\n');git(remote,'add','evidence.txt');
 git(remote,'-c','user.name=MID test','-c','user.email=mid-test@example.invalid','commit','-qm','original');
 const parent=git(remote,'rev-parse','HEAD');writeFileSync(join(remote,'lineage.txt'),'independent shallow frontier\n');git(remote,'add','lineage.txt');git(remote,'-c','user.name=MID test','-c','user.email=mid-test@example.invalid','commit','-qm','child');
 const sha=git(remote,'rev-parse','HEAD');
 git(dir,'init','-q','--template=');git(dir,'remote','add','origin','file://'+remote);
 const invoke=(cmd,args,options)=>{calls.push({cmd,args:[...args],options});return execFileSync(cmd,args,options)};
 const run=nativeCandidateRun(dir,env,{invoke,origin:'file://'+remote,storeParent:root});
 return{root,dir,remote,env,sha,parent,calls,invoke,run,args:['fetch','--no-tags','--depth=1','origin',sha],clean:()=>rmSync(root,{recursive:true,force:true})};
}
test('real immutable Git fetch is reused only after fresh commit-byte SHA verification on every call',()=>{
 const f=fixture();try{
  for(let i=0;i<3;i++){f.run('git',f.args,{cwd:f.dir,stdio:['ignore','pipe','pipe']});assert.equal(f.run('git',['show',f.sha+':evidence.txt'],{cwd:f.dir,encoding:'utf8'}),'immutable original bytes\n');}
  assert.equal(f.calls.filter(x=>x.args.includes('fetch')).length,1);
  assert.equal(f.calls.filter(x=>x.args.includes('cat-file')).length,4);
  assert.equal(f.calls.filter(x=>x.args[0]==='show').length,3);
  const deep=[...f.args];deep[2]='--depth=2';f.run('git',deep,{cwd:f.dir});f.run('git',deep,{cwd:f.dir});
  assert.equal(f.calls.filter(x=>x.args.includes('fetch')).length,1);
  assert.equal(existsSync(join(f.dir,'.git/shallow')),false);assert.equal(existsSync(join(f.dir,'.git/FETCH_HEAD')),false);
  const separate=nativeCandidateRun(f.dir,f.env,{invoke:f.invoke,origin:'file://'+f.remote,storeParent:f.root});assert.throws(()=>separate('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_STORE_SCOPE'});
  assert.equal(f.calls.filter(x=>x.args.includes('fetch')).length,1,'no implicit store adoption across instances');
 }finally{f.clean()}
});
test('missing formerly fetched object fails closed without a replacement network fetch or retry',()=>{
 const f=fixture();try{
  f.run('git',f.args,{cwd:f.dir});const objects=readFileSync(join(f.dir,'.git/objects/info/alternates'),'utf8').trim();for(const name of readdirSync(objects))rmSync(join(objects,name),{recursive:true,force:true});
  assert.throws(()=>f.run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_READ_OBJECT_OBJECT_MISSING'});
  const stopped=f.calls.length;assert.throws(()=>f.run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_READ_OBJECT_OBJECT_MISSING'});
  assert.equal(f.calls.length,stopped);assert.equal(f.calls.filter(x=>x.args.includes('fetch')).length,1);
 }finally{f.clean()}
});
test('wrong commit bytes never establish a successful cache entry',()=>{
 const f=fixture();try{
  const run=nativeCandidateRun(f.dir,f.env,{origin:'file://'+f.remote,storeParent:f.root,invoke:(cmd,args,options)=>args.includes('cat-file')?Buffer.from('different commit bytes'):f.invoke(cmd,args,options)});
  for(let i=0;i<2;i++)assert.throws(()=>run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_OBJECT_IDENTITY'});
  assert.equal(f.calls.filter(x=>x.args.includes('fetch')).length,1);
 }finally{f.clean()}
});
test('a real Git blob SHA cannot satisfy commit object validation or establish reuse',()=>{
 const f=fixture();try{
  const blob=execFileSync('git',['rev-parse','HEAD:evidence.txt'],{cwd:f.remote,env:f.env,encoding:'utf8'}).trim();
  const args=[...f.args];args[4]=blob;
  for(let i=0;i<2;i++)assert.throws(()=>f.run('git',args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_READ_OBJECT_OBJECT_MISSING'});
  assert.equal(f.calls.filter(x=>x.args.includes('fetch')).length,1);
 }finally{f.clean()}
});
test('failed immutable fetch is never cached as success and never retried in that instance',()=>{
 const f=fixture();try{
  let calls=0;const run=nativeCandidateRun(f.dir,f.env,{origin:'file://'+f.remote,storeParent:f.root,invoke:(cmd,args,options)=>{if(args.includes('fetch')){calls++;throw Object.assign(Error('raw SECRET'),{status:128,stderr:'fatal: not our ref SECRET'})}return f.invoke(cmd,args,options)}});
  for(let i=0;i<2;i++)assert.throws(()=>run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_FETCH_REMOTE_REF'});
  assert.equal(calls,1);assert.equal(existsSync(join(f.dir,'.git/objects/info/alternates')),false);
  assert.deepEqual(readdirSync(f.root).filter(n=>n.startsWith('mid-native-object-')),[]);
 }finally{f.clean()}
});
test('a later failed acquisition removes only its unattached store and preserves attached readers',()=>{
 const f=fixture();try{
  const run=nativeCandidateRun(f.dir,f.env,{origin:'file://'+f.remote,storeParent:f.root,invoke:(cmd,args,options)=>{
   if(args.includes('fetch')&&args.at(-1)===f.parent)throw Object.assign(Error('SECRET'),{status:128,stderr:'fatal: not our ref SECRET'});
   return f.invoke(cmd,args,options);
  }});
  run('git',f.args,{cwd:f.dir});const alt=join(f.dir,'.git/objects/info/alternates'),before=readFileSync(alt,'utf8');
  assert.throws(()=>run('git',[...f.args.slice(0,-1),f.parent],{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_FETCH_REMOTE_REF'});
  assert.equal(readFileSync(alt,'utf8'),before);assert.equal(readdirSync(f.root).filter(n=>n.startsWith('mid-native-object-')).length,1);
  assert.equal(run('git',['show',f.sha+':evidence.txt'],{cwd:f.dir,encoding:'utf8'}),'immutable original bytes\n');
 }finally{f.clean()}
});
for(const [errno,cause]of[['ENOSPC','SPACE'],['EDQUOT','SPACE'],['EACCES','ACCESS'],['EPERM','ACCESS'],['EIO','STORE'],['EFBIG','STORE'],['EINTR','STORE'],['UNRECOGNIZED_FS_ERRNO','STORE']])test('filesystem '+errno+' is fixed before caching and cleans owned temporary files',()=>{
 const f=fixture();try{
  const foreign=join(f.dir,'.git/objects/info/alternates.foreign');writeFileSync(foreign,'preserve foreign evidence');let attempts=0;
  const run=nativeCandidateRun(f.dir,f.env,{origin:'file://'+f.remote,storeParent:f.root,invoke:f.invoke,attachAlternates:()=>{attempts++;throw Object.assign(Error('SECRET /private/path https://private.invalid'),{code:errno,syscall:'rename',path:'/private/path',stderr:'SECRET'})}});
  const code='MID_RECOVERY_NATIVE_GIT_STORE'+(cause==='STORE'?'':'_'+cause);
  for(let i=0;i<2;i++)assert.throws(()=>run('git',f.args,{cwd:f.dir}),{name:'Error',message:code});
  assert.equal(attempts,1);assert.equal(f.calls.filter(c=>c.args.includes('fetch')).length,1);
  assert.deepEqual(readdirSync(f.root).filter(n=>n.startsWith('mid-native-object-')),[]);
  assert.deepEqual(readdirSync(join(f.dir,'.git/objects/info')),['alternates.foreign']);assert.equal(readFileSync(foreign,'utf8'),'preserve foreign evidence');
  const diagnostic=nativeRecoveryDiagnostic('full_ab_evidence',Error(code));assert.equal(diagnostic.gitCause,cause);
  for(const secret of ['SECRET','/private/path','private.invalid','stderr','message'])assert.equal(JSON.stringify(diagnostic).includes(secret),false);
 }finally{f.clean()}
});
test('real mkdtemp filesystem failure before acquisition is fixed and consumes the SHA',()=>{
 const f=fixture();try{
  const parent=join(f.root,'missing-SECRET'),run=nativeCandidateRun(f.dir,f.env,{origin:'file://'+f.remote,storeParent:parent,invoke:f.invoke});
  assert.throws(()=>run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_STORE'});
  mkdirSync(parent);assert.throws(()=>run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_STORE'});
  assert.equal(f.calls.filter(c=>c.args.includes('fetch')).length,0);assert.deepEqual(readdirSync(parent),[]);
 }finally{f.clean()}
});
test('a store already linked before final validation failure must never be removed',()=>{
 const f=fixture();try{
  const run=nativeCandidateRun(f.dir,f.env,{origin:'file://'+f.remote,storeParent:f.root,invoke:(cmd,args,options)=>args[0]==='--no-replace-objects'&&args.includes('cat-file')?Buffer.from('invalid commit bytes'):f.invoke(cmd,args,options)});
  assert.throws(()=>run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_OBJECT_IDENTITY'});
  const objects=readFileSync(join(f.dir,'.git/objects/info/alternates'),'utf8').trim();assert.equal(existsSync(objects),true);
  assert.equal(readdirSync(f.root).filter(n=>n.startsWith('mid-native-object-')).length,1);
  assert.equal(execFileSync('git',['show',f.sha+':evidence.txt'],{cwd:f.dir,env:f.env,encoding:'utf8'}),'immutable original bytes\n');
 }finally{f.clean()}
});
test('rename committed then EIO preserves the referenced store and consumes the failed SHA',()=>{
 const f=fixture();try{
  let attempts=0;const run=nativeCandidateRun(f.dir,f.env,{origin:'file://'+f.remote,storeParent:f.root,invoke:f.invoke,attachAlternates:(from,to)=>{attempts++;renameSync(from,to);throw Object.assign(Error('SECRET /private/path'),{code:'EIO',syscall:'rename'})}});
  for(let i=0;i<2;i++)assert.throws(()=>run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_STORE'});
  assert.equal(attempts,1);assert.equal(f.calls.filter(c=>c.args.includes('fetch')).length,1);
  const alt=join(f.dir,'.git/objects/info/alternates'),objects=readFileSync(alt,'utf8').trim();assert.equal(existsSync(objects),true);
  assert.deepEqual(readdirSync(join(f.dir,'.git/objects/info')),['alternates']);
  assert.equal(execFileSync('git',['show',f.sha+':evidence.txt'],{cwd:f.dir,env:f.env,encoding:'utf8'}),'immutable original bytes\n');
 }finally{f.clean()}
});
test('nonexact arguments, ref names, extra options, depth and cwd are rejected before any fetch',()=>{
 const sha='a'.repeat(40),exact=['fetch','--no-tags','--depth=1','origin',sha];
 for(const [args,cwd]of[[[...exact,'--upload-pack=other'],'/isolated'],[['fetch','--no-tags','--depth=0','origin',sha],'/isolated'],[['fetch','--no-tags','--depth=1','other',sha],'/isolated'],[['fetch','--no-tags','--depth=1','origin','main'],'/isolated'],[exact,'/foreign']]){
  let calls=0;const run=nativeCandidateRun('/isolated',{}, {invoke:()=>{calls++;return Buffer.alloc(0)}});
  for(let i=0;i<2;i++)assert.throws(()=>run('git',args,{cwd}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_FETCH_SCOPE'});assert.equal(calls,0);
 }
});
for(const kind of ['foreign alternates','symlink alternates','changed cached alternates','symlink store'])test('object store rejects '+kind+' without arbitrary object lookup',()=>{
 const f=fixture();try{
  const alt=join(f.dir,'.git/objects/info/alternates');
  if(kind.startsWith('changed')||kind==='symlink store')f.run('git',f.args,{cwd:f.dir});
  if(kind==='symlink alternates'){const target=join(f.root,'foreign');writeFileSync(target,'/foreign/objects\n');symlinkSync(target,alt);}
  else if(kind==='symlink store'){const objects=readFileSync(alt,'utf8').trim(),target=join(f.root,'foreign-objects');mkdirSync(target);rmSync(objects,{recursive:true});symlinkSync(target,objects);}
  else writeFileSync(alt,'/foreign/objects\n');
  const before=f.calls.length;assert.throws(()=>f.run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_STORE_SCOPE'});assert.equal(f.calls.length,before);
 }finally{f.clean()}
});
test('private stores are mode 0700 and candidate commit/tree/blob reads remain independent',()=>{
 const f=fixture();try{
  f.run('git',f.args,{cwd:f.dir});const objectPath=readFileSync(join(f.dir,'.git/objects/info/alternates'),'utf8').trim();
  assert.equal(lstatSync(join(objectPath,'..')).mode&0o777,0o700);assert.equal(lstatSync(objectPath).isSymbolicLink(),false);
  assert.equal(f.calls.filter(c=>c.args.includes('fetch')&&c.options.cwd===f.dir&&c.args[0]==='fetch').length,0);
  assert(f.calls.filter(c=>c.args.includes('fetch')).every(c=>c.args.includes('--depth=1')&&c.args.includes('--no-write-fetch-head')&&c.args.includes('--no-auto-maintenance')&&c.args[0].startsWith('--git-dir=')));
  f.run('git',['checkout','-q','--detach',f.sha],{cwd:f.dir});
  const tree=f.run('git',['rev-parse',f.sha+'^{tree}'],{cwd:f.dir,encoding:'utf8'}).trim();assert.match(tree,/^[a-f0-9]{40}$/);
  assert.equal(f.run('git',['show',f.sha+':evidence.txt'],{cwd:f.dir,encoding:'utf8'}),'immutable original bytes\n');
  assert.equal(existsSync(join(f.dir,'.git/shallow')),false);
  assert.throws(()=>f.run('git',['cat-file','commit',f.parent],{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_READ_OBJECT_OBJECT_MISSING'});
  assert.equal(f.calls.filter(c=>c.args.includes('fetch')).length,1,'no ancestor walk or fetch');
 }finally{f.clean()}
});
test('Git and Python retain sanitized environment while only gh retains the existing host token',()=>{
 const seen=[],safe={PATH:'/trusted'},host={GH_TOKEN:'SECRET'};
 const run=nativeCandidateRun('/isolated',safe,{hostEnv:host,invoke:(cmd,args,options)=>{seen.push([cmd,options.env]);return ''}});
 for(const cmd of ['git','python3','gh'])run(cmd,['version'],{});
 assert.deepEqual(seen,[['git',safe],['python3',safe],['gh',host]]);
});
for(const [cause,stderr,code]of[
 ['DNS','fatal: Could not resolve host: SECRET'],['TLS','SSL certificate problem SECRET'],['CONNECTION','Failed to connect SECRET'],
 ['OBJECT_MISSING','error: Could not read '+'a'.repeat(40)+'\nfatal: remote end hung up unexpectedly SECRET'],
 ['OBJECT_CORRUPT','fatal: corrupt loose object SECRET'],['REMOTE_REF','fatal: not our ref SECRET'],['SHALLOW_CHANGED','fatal: shallow file has changed since we read it SECRET'],['SHALLOW_LOCK','fatal: Unable to create SECRET/shallow.lock: File exists'],['SHALLOW_UPDATE','shallow update not allowed SECRET'],['SHALLOW_STATE','fatal: invalid shallow file SECRET'],
 ['LOCAL_LOCK','cannot lock ref SECRET'],['ACCESS','Authentication failed SECRET'],['OWNERSHIP','detected dubious ownership SECRET'],
 ['REPOSITORY','not a git repository SECRET'],['SPACE','No space left on device SECRET'],['REMOTE_TRANSFER','RPC failed; curl 56 SECRET'],
 ['TIMEOUT','SECRET','ETIMEDOUT'],['UNKNOWN','unrecognized SECRET https://private.invalid/?token=value'],
])test('Git failure uses fixed safe cause '+cause,()=>{
 const error=nativeGitError(Object.assign(Error('raw SECRET'),{status:128,stderr,...(code?{code}:{})}),'git',['fetch']);
 assert.equal(error.message,'MID_RECOVERY_NATIVE_GIT_FETCH_'+cause);
 assert.deepEqual(nativeGitDiagnostic(error),{operation:'FETCH',cause});
 const diagnostic=nativeRecoveryDiagnostic('full_ab_evidence',error),text=JSON.stringify(diagnostic);
 assert.equal(diagnostic.gitOperation,'FETCH');assert.equal(diagnostic.gitCause,cause);assert.equal(diagnostic.status,128);
 for(const secret of ['SECRET','private.invalid','token=value','stderr','message'])assert.equal(text.includes(secret),false);
});
test('direct original planner cat-file exception gets a fixed read-object diagnosis without code.run',()=>{
 const error=nativeGitError(Object.assign(Error('Command failed: git --no-replace-objects cat-file commit SECRET\nfatal: bad object SECRET'),{stderr:'fatal: bad object SECRET',status:128}));
 assert.equal(error.message,'MID_RECOVERY_NATIVE_GIT_READ_OBJECT_OBJECT_MISSING');
 assert.equal(nativeRecoveryDiagnostic('full_ab_evidence',error).gitCause,'OBJECT_MISSING');
 const unknown=Error('Command failed: github-secret SECRET');assert.equal(nativeGitError(unknown),unknown);
 assert.equal(nativeGitDiagnostic(Error('MID_RECOVERY_NATIVE_GIT_READ_OBJECT_UNKNOWN_SECRET')),null);
});
