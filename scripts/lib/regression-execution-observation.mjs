// Diagnostic evidence only. A test process and its checkout are not a trusted attestation.
import {createHash} from 'node:crypto';
import {constants} from 'node:fs';
import {open,realpath} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
const SHA=/^[a-f0-9]{40}$/,HASH=/^[a-f0-9]{64}$/,NAME=/^test-[a-zA-Z0-9._-]+\.mjs$/;
const digest=value=>createHash('sha256').update(value).digest('hex');
const positive=value=>typeof value==='string'&&/^[1-9]\d*$/.test(value)&&Number.isSafeInteger(Number(value));
const exact=(xs,ys)=>xs.length===ys.length&&xs.every((x,i)=>x===ys[i]);
const base=state=>({schema:'mid.regression-execution-observation.v1',state,signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false});
function context(env,shard,mapGroup){
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!=='MeteoMartini/MID'||env.GITHUB_REPOSITORY_ID!=='1305110795'||!positive(env.GITHUB_RUN_ID)||!positive(env.GITHUB_RUN_ATTEMPT)||!SHA.test(env.GITHUB_SHA??'')||!SHA.test(env.GITHUB_WORKFLOW_SHA??''))return null;
 const source=env.GITHUB_EVENT_NAME==='pull_request'&&/^MeteoMartini\/MID\/\.github\/workflows\/chatgpt-pr-gate\.yml@refs\/(?:pull\/\d+\/merge|heads\/main)$/.test(env.GITHUB_WORKFLOW_REF??'');
 const installer=env.GITHUB_EVENT_NAME==='workflow_dispatch'&&env.GITHUB_WORKFLOW_REF==='MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main';
 const ab=['pull_request','workflow_dispatch'].includes(env.GITHUB_EVENT_NAME)&&/^MeteoMartini\/MID\/\.github\/workflows\/build-parity-qualification\.yml@refs\/(?:pull\/\d+\/merge|heads\/[A-Za-z0-9._/-]+)$/.test(env.GITHUB_WORKFLOW_REF??'')&&env.GITHUB_JOB==='ab_regression'&&['a','b'].includes(env.MID_AB_ARM);
 if(!source&&!installer&&!ab)return null;
 const core=/^core-[1-4]\/4$/.test(shard),unified=shard==='heavy-unified-map',heavy=unified||['heavy-browser-state','heavy-native-map','heavy-mountain-visual'].includes(shard);
 if(!(core||heavy)||(unified?!/^[1-3]\/3$/.test(mapGroup):mapGroup!==''))return null;
 const jobKey=ab?'ab_regression':core?(source?'core_regressions':'verify_core_shards'):(source?'heavy_regressions':'verify_heavy');
 if(env.GITHUB_JOB!==jobKey)return null;
 return {phase:ab?'ab-'+env.MID_AB_ARM:source?'source':'installer',runId:Number(env.GITHUB_RUN_ID),attempt:Number(env.GITHUB_RUN_ATTEMPT),eventSha:env.GITHUB_SHA,workflowSha:env.GITHUB_WORKFLOW_SHA,jobKey,shard,mapGroup};
}
async function testDigest(directory,name){
 if(!NAME.test(name)||await realpath(directory)!==directory)throw Error('Unsafe test path');
 const f=await open(path.join(directory,name),constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{
  const a=await f.stat({bigint:true}),max=2*1024*1024;
  if(!a.isFile()||a.size>BigInt(max))throw Error('Invalid test file');
  const buffer=Buffer.alloc(Number(a.size)+1);let length=0;
  while(length<buffer.length){const {bytesRead}=await f.read(buffer,length,buffer.length-length,length);if(!bytesRead)break;length+=bytesRead;}
  const b=await f.stat({bigint:true});
  if(BigInt(length)!==a.size||['size','mtimeNs','ctimeNs','ino','dev'].some(k=>a[k]!==b[k]))throw Error('Changed test file');
  return digest(buffer.subarray(0,length));
 }finally{await f.close();}
}
function checkout(root){return execFileSync('git',['rev-parse','--verify','HEAD'],{cwd:root,encoding:'utf8',timeout:2000,stdio:['ignore','pipe','ignore']}).trim();}
export function createExecutionObserver({root,tests,plan,shard,mapGroup='',env=process.env}){
 const ctx=context(env,shard,mapGroup);
 if(!ctx)return null;
 let initial;
 try{initial=checkout(root);}catch{return null;}
 if(!SHA.test(initial)||!Array.isArray(tests)||!tests.length||tests.length>3000||new Set(tests).size!==tests.length||tests.some(n=>!NAME.test(n))||!Array.isArray(plan?.parallel)||!Array.isArray(plan?.serial)||!exact([...plan.parallel,...plan.serial].sort(),[...tests].sort()))return null;
 const directory=path.join(root,'scripts'),planned=[...tests].sort(),rows=new Map();let invalid=false;
 const executionPlanSha256=digest(JSON.stringify({shard,mapGroup,parallel:plan.parallel,serial:plan.serial}));
 return {
  async run(name,execute){
   let before=null,after=null;
   try{before=await testDigest(directory,name);}catch{invalid=true;}
   const result=await execute(name); // exactly one real child execution; preserve its result
   try{after=await testDigest(directory,name);}catch{invalid=true;}
   if(!planned.includes(name)||rows.has(name)||!HASH.test(before??'')||before!==after||result?.name!==name||!Number.isSafeInteger(result.status)||result.status<0||result.status>255||result.signal||result.error)invalid=true;
   else rows.set(name,{name,sha256:before,exitCode:result.status});
   return result;
  },
  finish(){
   let final;try{final=checkout(root);}catch{invalid=true;}
   if(invalid||final!==initial||rows.size!==planned.length||planned.some(n=>!rows.has(n)))return base('HOLD_INCOMPLETE_OR_CHANGED_EXECUTION');
   return {...base('EXECUTION_OBSERVED'),...ctx,checkoutSha:initial,executionPlanSha256,results:planned.map(n=>rows.get(n))};
  }
 };
}
