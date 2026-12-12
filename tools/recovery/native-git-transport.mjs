import {execFileSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {mkdtempSync,chmodSync,lstatSync,readFileSync,writeFileSync,renameSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const SHA=/^[a-f0-9]{40}$/;
const operations=['FETCH','READ_OBJECT','READ_TREE','READ_FILE','READ_IDENTITY','SETUP','OTHER'];
const causes=['DNS','TLS','CONNECTION','OBJECT_MISSING','OBJECT_CORRUPT','REMOTE_REF','SHALLOW_LOCK','SHALLOW_CHANGED','SHALLOW_UPDATE','SHALLOW_STATE','LOCAL_LOCK','ACCESS','OWNERSHIP','REPOSITORY','SPACE','REMOTE_TRANSFER','TIMEOUT','UNKNOWN'];
const codes=new Map(operations.flatMap(operation=>causes.map(cause=>['MID_RECOVERY_NATIVE_GIT_'+operation+'_'+cause,{operation,cause}])));
codes.set('MID_RECOVERY_NATIVE_GIT_FETCH_SCOPE',{operation:'FETCH',cause:'SCOPE'});
for(const cause of ['STORE','SPACE','ACCESS'])codes.set('MID_RECOVERY_NATIVE_GIT_STORE'+(cause==='STORE'?'':'_'+cause),{operation:'SETUP',cause});
codes.set('MID_RECOVERY_NATIVE_GIT_STORE_SCOPE',{operation:'SETUP',cause:'STORE_SCOPE'});
codes.set('MID_RECOVERY_NATIVE_GIT_OBJECT_IDENTITY',{operation:'READ_OBJECT',cause:'OBJECT_IDENTITY'});
function operation(args){
 const words=Array.isArray(args)?args.filter(a=>typeof a!=='string'||(!a.startsWith('--git-dir=')&&a!=='--no-replace-objects')):[];
 return words[0]==='fetch'?'FETCH':words[0]==='cat-file'?'READ_OBJECT':words[0]==='ls-tree'?'READ_TREE':words[0]==='show'?'READ_FILE':words[0]==='rev-parse'?'READ_IDENTITY':['init','config','remote','checkout'].includes(words[0])?'SETUP':'OTHER';
}
function cause(error){
 const stderr=typeof error?.stderr==='string'?error.stderr:Buffer.isBuffer(error?.stderr)?error.stderr.toString('utf8'):'';
 if(error?.code==='ETIMEDOUT')return 'TIMEOUT';
 for(const [name,pattern]of[
  ['DNS',/Could not resolve host|Name or service not known/],
  ['TLS',/SSL certificate problem|certificate verify failed/],
  ['CONNECTION',/Failed to connect|Connection (?:timed out|reset|refused)/],
  ['OBJECT_MISSING',/Could not read [a-f0-9]{40}|git cat-file [a-f0-9]{40}: bad file|unable to parse commit|[Nn]ot a valid object|bad object|could not get object info|unable to read tree/],
  ['OBJECT_CORRUPT',/corrupt|inflate: data stream error|object file .* is empty/],
  ['REMOTE_REF',/not our ref|couldn't find remote ref|unadvertised object/],
  ['SHALLOW_LOCK',/shallow\.lock/],
  ['SHALLOW_CHANGED',/shallow file has changed since we read it/],
  ['SHALLOW_UPDATE',/shallow update not allowed|shallow roots are not allowed to be updated|cannot update shallow|refusing to update shallow/],
  ['SHALLOW_STATE',/shallow.*(?:update|file|lock)/],
  ['LOCAL_LOCK',/cannot lock ref|\.lock.*(?:File exists|Permission denied)/],
  ['ACCESS',/Authentication failed|could not read Username|terminal prompts disabled|HTTP (?:401|403)/],
  ['OWNERSHIP',/detected dubious ownership/],
  ['REPOSITORY',/not a git repository|cannot change to/],
  ['SPACE',/No space left on device/],
  ['REMOTE_TRANSFER',/RPC failed|unexpected disconnect|early EOF|remote end hung up|curl [0-9]+/],
 ])if(pattern.test(stderr))return name;
 return 'UNKNOWN';
}
// Only fixed operation/cause enums leave this module, never arguments or stderr.
export function nativeGitError(error,cmd=null,args=[]){
 if(codes.has(error?.message))return error;
 if(cmd!=='git'){
  const match=/^Command failed: git ((?:--no-replace-objects )?)(fetch|cat-file|ls-tree|show|rev-parse|init|config|remote|checkout)\b/.exec(error?.message??'');
  if(!match)return error;
  args=[...(match[1]?['--no-replace-objects']:[]),match[2]];
 }
 const typed=new Error('MID_RECOVERY_NATIVE_GIT_'+operation(args)+'_'+cause(error));
 if(Number.isInteger(error?.status)&&error.status>=0&&error.status<=255)typed.status=error.status;
 if(['ENOENT','EACCES','ENOBUFS','ETIMEDOUT'].includes(error?.code))typed.code=error.code;
 return typed;
}
export function nativeGitDiagnostic(error){return codes.get(error?.message)??null;}
function storeError(error){
 if(nativeGitDiagnostic(error))return error;
 return Error('MID_RECOVERY_NATIVE_GIT_STORE'+(['ENOSPC','EDQUOT'].includes(error?.code)?'_SPACE':['EACCES','EPERM'].includes(error?.code)?'_ACCESS':''));
}
// The common candidate never fetches or mutates a shallow frontier. Each exact
// immutable object is acquired once in its own private, depth-one bare store.
// This adapter promises commit/tree/blob objects, never ancestry traversal.
export function nativeCandidateRun(dir,env,{invoke=execFileSync,hostEnv=process.env,origin='https://github.com/MeteoMartini/MID.git',storeParent=tmpdir(),attachAlternates=renameSync}={}){
 const fetched=new Map(),failed=new Map(),attached=[];
 const objects=join(dir,'.git','objects'),info=join(objects,'info'),alternates=join(info,'alternates');
 const invokeGit=(args,options)=>{try{return invoke('git',args,{...options,env})}catch(error){throw nativeGitError(error,'git',args)}};
 const directory=p=>{const s=lstatSync(p);if(!s.isDirectory()||s.isSymbolicLink())throw Error('MID_RECOVERY_NATIVE_GIT_STORE_SCOPE');};
 const readAlternates=()=>{try{const s=lstatSync(alternates);if(!s.isFile()||s.isSymbolicLink())throw Error('MID_RECOVERY_NATIVE_GIT_STORE_SCOPE');return readFileSync(alternates,'utf8');}catch(error){if(error.code==='ENOENT')return null;throw error;}};
 const stores=()=>{
  try{
   for(const p of [dir,join(dir,'.git'),objects,info])directory(p);
   for(const objectPath of attached){directory(objectPath);const s=lstatSync(join(objectPath,'..'));if(!s.isDirectory()||s.isSymbolicLink()||(s.mode&0o777)!==0o700)throw Error('MID_RECOVERY_NATIVE_GIT_STORE_SCOPE');}
   const current=readAlternates();
   if(current!==(attached.length?attached.join('\n')+'\n':null))throw Error('MID_RECOVERY_NATIVE_GIT_STORE_SCOPE');
  }catch(error){throw storeError(error);}
 };
 const validate=(sha,store=null)=>{
  const raw=invokeGit([...(store?['--git-dir='+store]:[]),'--no-replace-objects','cat-file','commit',sha],{cwd:dir,timeout:10000,maxBuffer:2097152,stdio:['ignore','pipe','pipe']});
  const bytes=Buffer.isBuffer(raw)?raw:Buffer.from(raw);
  if(createHash('sha1').update('commit '+bytes.length+'\0').update(bytes).digest('hex')!==sha)throw Error('MID_RECOVERY_NATIVE_GIT_OBJECT_IDENTITY');
 };
 const result=(value,options)=>options.encoding?Buffer.from(value).toString(options.encoding):Buffer.from(value);
 return(cmd,args,options={})=>{
  const exact=cmd==='git'&&options.cwd===dir&&Array.isArray(args)&&args.length===5&&args[0]==='fetch'&&args[1]==='--no-tags'&&['--depth=1','--depth=2'].includes(args[2])&&args[3]==='origin'&&typeof args[4]==='string'&&SHA.test(args[4]);
  if(!exact){
   if(cmd==='git'&&Array.isArray(args)&&args.includes('fetch'))throw Error('MID_RECOVERY_NATIVE_GIT_FETCH_SCOPE');
   return cmd==='git'?invokeGit(args,options):invoke(cmd,args,{...options,env:cmd==='gh'?hostEnv:env});
  }
  const sha=args[4];if(failed.has(sha))throw failed.get(sha);
  let store=null,temp=null,linked=false;const previousAlternates=attached.length?attached.join('\n')+'\n':null;
  try{
   stores();
   if(fetched.has(sha)){validate(sha);return result(fetched.get(sha),options);}
   store=mkdtempSync(join(storeParent,'mid-native-object-'));chmodSync(store,0o700);
   const setup={cwd:dir,timeout:10000,maxBuffer:2097152,stdio:['ignore','pipe','pipe']};
   invokeGit(['init','--bare','-q','--template=',store],setup);
   invokeGit(['--git-dir='+store,'config','core.hooksPath','/dev/null'],setup);
   const value=invokeGit(['--git-dir='+store,'fetch','--no-tags','--depth=1','--no-write-fetch-head','--no-auto-maintenance',origin,sha],{...options,encoding:null});
   validate(sha,store);stores();
   const objectPath=join(store,'objects');temp=alternates+'.'+randomUUID();directory(objectPath);
   writeFileSync(temp,[...attached,objectPath].join('\n')+'\n',{flag:'wx',mode:0o600});attachAlternates(temp,alternates);temp=null;linked=true;attached.push(objectPath);
   validate(sha);fetched.set(sha,value);return result(value,options);
  }catch(error){
   let typed=storeError(error);
   let removeStore=store!==null&&!linked;
   // A rename may have committed even if its acknowledgement failed. Only an
   // unchanged, readable owner alternates file proves the new store unattached.
   if(removeStore)try{removeStore=readAlternates()===previousAlternates;}catch(reconcileError){removeStore=false;typed=storeError(reconcileError);}
   for(const [owned,recursive]of[[temp,false],[removeStore?store:null,true]])if(owned!==null)try{rmSync(owned,{force:true,...(recursive?{recursive:true}:{})});}catch(cleanupError){typed=storeError(cleanupError);}
   failed.set(sha,typed);throw typed;
  }
 };
}
