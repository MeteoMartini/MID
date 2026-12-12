import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {nativeCandidateRun,nativeGitError,nativeGitDiagnostic} from './native-git-transport.mjs';
import {nativeCandidateEnvironment,nativeRecoveryDiagnostic} from './native-context.mjs';
function fixture(){
 const root=mkdtempSync(join(tmpdir(),'mid-native-git-test-')),remote=join(root,'remote'),dir=join(root,'candidate');mkdirSync(remote);mkdirSync(dir);
 const env=nativeCandidateEnvironment(process.env,root),calls=[];
 const git=(cwd,...args)=>execFileSync('git',args,{cwd,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 git(remote,'init','-q','--template=');writeFileSync(join(remote,'evidence.txt'),'immutable original bytes\n');git(remote,'add','evidence.txt');
 git(remote,'-c','user.name=MID test','-c','user.email=mid-test@example.invalid','commit','-qm','original');
 const sha=git(remote,'rev-parse','HEAD');
 git(dir,'init','-q','--template=');git(dir,'remote','add','origin','file://'+remote);
 const invoke=(cmd,args,options)=>{calls.push({cmd,args:[...args],options});return execFileSync(cmd,args,options)};
 const run=nativeCandidateRun(dir,env,{invoke});
 return{root,dir,remote,env,sha,calls,invoke,run,args:['fetch','--no-tags','--depth=1','origin',sha],clean:()=>rmSync(root,{recursive:true,force:true})};
}
test('real immutable Git fetch is reused only after fresh commit-byte SHA verification on every call',()=>{
 const f=fixture();try{
  for(let i=0;i<3;i++){f.run('git',f.args,{cwd:f.dir,stdio:['ignore','pipe','pipe']});assert.equal(f.run('git',['show',f.sha+':evidence.txt'],{cwd:f.dir,encoding:'utf8'}),'immutable original bytes\n');}
  assert.equal(f.calls.filter(x=>x.args[0]==='fetch').length,1);
  assert.equal(f.calls.filter(x=>x.args.includes('cat-file')).length,3);
  assert.equal(f.calls.filter(x=>x.args[0]==='show').length,3);
  const deep=[...f.args];deep[2]='--depth=2';f.run('git',deep,{cwd:f.dir});f.run('git',deep,{cwd:f.dir});
  assert.equal(f.calls.filter(x=>x.args[0]==='fetch').length,2);
  const separate=nativeCandidateRun(f.dir,f.env,{invoke:f.invoke});separate('git',f.args,{cwd:f.dir});
  assert.equal(f.calls.filter(x=>x.args[0]==='fetch').length,3,'no reuse across candidate instances');
 }finally{f.clean()}
});
test('missing formerly fetched object fails closed without a replacement network fetch or retry',()=>{
 const f=fixture();try{
  f.run('git',f.args,{cwd:f.dir});rmSync(join(f.dir,'.git/objects'),{recursive:true});mkdirSync(join(f.dir,'.git/objects'));
  assert.throws(()=>f.run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_READ_OBJECT_OBJECT_MISSING'});
  const stopped=f.calls.length;assert.throws(()=>f.run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_READ_OBJECT_OBJECT_MISSING'});
  assert.equal(f.calls.length,stopped);assert.equal(f.calls.filter(x=>x.args[0]==='fetch').length,1);
 }finally{f.clean()}
});
test('wrong commit bytes never establish a successful cache entry',()=>{
 const f=fixture();try{
  const run=nativeCandidateRun(f.dir,f.env,{invoke:(cmd,args,options)=>args.includes('cat-file')?Buffer.from('different commit bytes'):f.invoke(cmd,args,options)});
  for(let i=0;i<2;i++)assert.throws(()=>run('git',f.args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_OBJECT_IDENTITY'});
  assert.equal(f.calls.filter(x=>x.args[0]==='fetch').length,1);
 }finally{f.clean()}
});
test('a real Git blob SHA cannot satisfy commit object validation or establish reuse',()=>{
 const f=fixture();try{
  const blob=execFileSync('git',['rev-parse','HEAD:evidence.txt'],{cwd:f.remote,env:f.env,encoding:'utf8'}).trim();
  const args=[...f.args];args[4]=blob;
  for(let i=0;i<2;i++)assert.throws(()=>f.run('git',args,{cwd:f.dir}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_READ_OBJECT_OBJECT_MISSING'});
  assert.equal(f.calls.filter(x=>x.args[0]==='fetch').length,1);
 }finally{f.clean()}
});
test('failed immutable fetch is never cached as success and never retried in that instance',()=>{
 let calls=0;const run=nativeCandidateRun('/isolated',{}, {invoke:()=>{calls++;throw Object.assign(Error('raw SECRET'),{status:128,stderr:'fatal: not our ref SECRET'})}});
 const args=['fetch','--no-tags','--depth=2','origin','a'.repeat(40)];
 for(let i=0;i<2;i++)assert.throws(()=>run('git',args,{cwd:'/isolated'}),{name:'Error',message:'MID_RECOVERY_NATIVE_GIT_FETCH_REMOTE_REF'});
 assert.equal(calls,1);
});
test('nonexact arguments, ref names, extra options, depth and cwd never enter immutable reuse',()=>{
 const sha='a'.repeat(40),exact=['fetch','--no-tags','--depth=1','origin',sha];
 for(const [args,cwd]of[[[...exact,'--upload-pack=other'],'/isolated'],[['fetch','--no-tags','--depth=0','origin',sha],'/isolated'],[['fetch','--no-tags','--depth=1','other',sha],'/isolated'],[['fetch','--no-tags','--depth=1','origin','main'],'/isolated'],[exact,'/foreign']]){
  let calls=0;const run=nativeCandidateRun('/isolated',{}, {invoke:()=>{calls++;return Buffer.alloc(0)}});
  run('git',args,{cwd});run('git',args,{cwd});assert.equal(calls,2);
 }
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
 ['OBJECT_CORRUPT','fatal: corrupt loose object SECRET'],['REMOTE_REF','fatal: not our ref SECRET'],['SHALLOW_STATE','fatal: shallow file has changed since we read it SECRET'],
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
