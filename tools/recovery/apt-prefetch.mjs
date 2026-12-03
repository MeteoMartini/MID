// Image provisioning only. APT still authenticates indexes, resolves packages and
// installs them; its own transport fetches four signed-index archives at a time.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const run=promisify(execFile);
const PREFIX='https://snapshot.ubuntu.com/ubuntu/20261203T040000Z/';
export function archivePlan(output){
 const records=[],names=new Set();let total=0;
 for(const line of output.split('\n').filter(l=>l.startsWith("'"))){
  const m=/^'([^']+)' ([A-Za-z0-9.+%~:_-]+\.deb) ([0-9]+) SHA256:([a-f0-9]{64})$/.exec(line);
  if(!m)throw Error('MID_APT_PLAN_FORMAT');
  const [,uri,name,bytes,digest]=m,u=new URL(uri),size=Number(bytes);
  if(!uri.startsWith(PREFIX+'pool/')||u.origin!=='https://snapshot.ubuntu.com'||u.search||u.hash||u.username||u.password||decodeURIComponent(u.pathname).split('/').some(s=>s==='.'||s==='..')||u.href!==uri||!Number.isSafeInteger(size)||size<=0||size>128*1024*1024||names.has(name))throw Error('MID_APT_PLAN_SCOPE');
  total+=size;if(total>1024*1024*1024||records.length>=512)throw Error('MID_APT_PLAN_BOUND');
  names.add(name);records.push({uri,name,size,digest});
 }
 return records;
}
export async function provision(args,io){
 if(args.length===1&&args[0]==='update')return io.apt(['-o','APT::Update::Error-Mode=any','update']);
 if(args[0]!=='install'||args[1]!=='-y'||args[2]!=='--no-install-recommends'||args.length<4||args.length>259||args.slice(3).some(s=>!/^[a-z0-9][a-z0-9.+-]*(?::amd64)?$/.test(s)))throw Error('MID_APT_COMMAND_SCOPE');
 const archives=archivePlan(await io.plan(['--print-uris',...args]));
 io.progress?.(0,archives.length);let cursor=0,completed=0;
 const workers=Array.from({length:Math.min(4,archives.length)},async()=>{
  for(;;){const i=cursor++;if(i>=archives.length)return;const a=archives[i];await io.fetch(a);const bytes=await io.bytes(a);if(bytes.length!==a.size||createHash('sha256').update(bytes).digest('hex')!==a.digest)throw Error('MID_APT_ARCHIVE_INTEGRITY');io.progress?.(++completed,archives.length);}
 });
 const results=await Promise.allSettled(workers);if(results.some(r=>r.status==='rejected'))throw Error('MID_APT_PREFETCH_FAILED');
 // No network fallback or repeated uncertain download during package install.
 return io.apt(['--no-download',...args]);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const archivePath=a=>'/var/cache/apt/archives/'+a.name;
 const io={
  plan:async args=>(await run('/usr/bin/apt-get',args,{encoding:'utf8',timeout:120000,maxBuffer:2*1024*1024,env:{...process.env,LC_ALL:'C',DEBIAN_FRONTEND:'noninteractive'}})).stdout,
  fetch:async a=>{await run('/usr/lib/apt/apt-helper',['download-file',a.uri,archivePath(a),'SHA256:'+a.digest],{timeout:180000,maxBuffer:1024*1024});},
  bytes:a=>readFile(archivePath(a)),
  apt:async args=>{const r=await run('/usr/bin/apt-get',args,{encoding:'utf8',timeout:600000,maxBuffer:8*1024*1024,env:{...process.env,LC_ALL:'C',DEBIAN_FRONTEND:'noninteractive'}});process.stdout.write(r.stdout);},
  progress:(n,total)=>{if(n===0||n%20===0||n===total)console.log('MID_APT_ARCHIVES '+n+'/'+total);}
 };
 provision(process.argv.slice(2),io).catch(()=>{console.error('MID_APT_PROVISION_FAILED');process.exitCode=1;});
}
