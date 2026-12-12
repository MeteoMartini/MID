import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const SHA=/^[a-f0-9]{40}$/;
const operations=['FETCH','READ_OBJECT','READ_TREE','READ_FILE','READ_IDENTITY','SETUP','OTHER'];
const causes=['DNS','TLS','CONNECTION','OBJECT_MISSING','OBJECT_CORRUPT','REMOTE_REF','SHALLOW_STATE','LOCAL_LOCK','ACCESS','OWNERSHIP','REPOSITORY','SPACE','REMOTE_TRANSFER','TIMEOUT','UNKNOWN'];
const codes=new Map(operations.flatMap(operation=>causes.map(cause=>['MID_RECOVERY_NATIVE_GIT_'+operation+'_'+cause,{operation,cause}])));
codes.set('MID_RECOVERY_NATIVE_GIT_OBJECT_IDENTITY',{operation:'READ_OBJECT',cause:'OBJECT_IDENTITY'});
function operation(args){
 const words=Array.isArray(args)?(args[0]==='--no-replace-objects'?args.slice(1):args):[];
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
  ['SHALLOW_STATE',/shallow\.lock|shallow.*(?:update|file|lock)/],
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
export function nativeCandidateRun(dir,env,{invoke=execFileSync,hostEnv=process.env}={}){
 const fetched=new Map(),failed=new Map();
 const invokeGit=(args,options)=>{try{return invoke('git',args,{...options,env})}catch(error){throw nativeGitError(error,'git',args)}};
 const validate=sha=>{
  const raw=invokeGit(['--no-replace-objects','cat-file','commit',sha],{cwd:dir,timeout:10000,maxBuffer:2097152,stdio:['ignore','pipe','pipe']});
  const bytes=Buffer.isBuffer(raw)?raw:Buffer.from(raw);
  if(createHash('sha1').update('commit '+bytes.length+'\0').update(bytes).digest('hex')!==sha)throw Error('MID_RECOVERY_NATIVE_GIT_OBJECT_IDENTITY');
 };
 return(cmd,args,options={})=>{
  // Cache only this exact successful immutable request in this one isolated repo.
  const exact=cmd==='git'&&options.cwd===dir&&Array.isArray(args)&&args.length===5&&args[0]==='fetch'&&args[1]==='--no-tags'&&['--depth=1','--depth=2'].includes(args[2])&&args[3]==='origin'&&typeof args[4]==='string'&&SHA.test(args[4]);
  if(!exact)return cmd==='git'?invokeGit(args,options):invoke(cmd,args,{...options,env:cmd==='gh'?hostEnv:env});
  const key=JSON.stringify(args);
  if(failed.has(key))throw failed.get(key);
  try{
   if(fetched.has(key)){validate(args[4]);const value=fetched.get(key);return Buffer.isBuffer(value)?Buffer.from(value):value;}
   const value=invokeGit(args,options);validate(args[4]);fetched.set(key,value);return value;
  }catch(error){failed.set(key,error);throw error;}
 };
}
