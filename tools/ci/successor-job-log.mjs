// Read-only transport for the exact controller log. Never print raw log bytes.
import {execFileSync} from 'node:child_process';
const REPO='MeteoMartini/MID',MAX_LOG_BYTES=4*1024*1024;
const fail=reason=>{throw Error('MID_SUCCESSOR_LOG_'+reason);};
export function readSuccessorJobLog(jobId,invoke=execFileSync){
 if(!Number.isSafeInteger(jobId)||jobId<1||typeof invoke!=='function')fail('INPUT');
 const options={encoding:null,timeout:20000,maxBuffer:MAX_LOG_BYTES,stdio:['ignore','pipe','pipe']};
 // gh >= 2.106 refuses ANSI-bearing text even with piped stdout. Enable
 // verbatim transport ONLY for this numeric job-log GET into a private buffer.
 // Older clients without the flag retain their original bounded GET behavior.
 let help;
 try{help=invoke('gh',['api','--help'],{...options,maxBuffer:131072});}catch{fail('CAPABILITY');}
 if(!Buffer.isBuffer(help)||help.length<1||help.length>131072)fail('CAPABILITY');
 const args=['api','--method','GET'];
 // pflag 1.1 spells bool declarations with [=true|false]; prose is not capability evidence.
 if(/^[ \t]*--allow-escape-sequences(?:\[=true\|false\])?(?:[ \t]|$)/m.test(help.toString('utf8')))args.push('--allow-escape-sequences');
 args.push('repos/'+REPO+'/actions/jobs/'+jobId+'/logs');
 let raw;
 try{raw=invoke('gh',args,options);}catch(e){
  if(e?.code==='ETIMEDOUT')fail('TIMEOUT');
  if(e?.code==='ENOBUFS')fail('SIZE');
  fail('TRANSPORT');
 }
 if(!Buffer.isBuffer(raw)||raw.length<1||raw.length>MAX_LOG_BYTES)fail('SIZE');
 try{return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(raw);}catch{fail('ENCODING');}
}
