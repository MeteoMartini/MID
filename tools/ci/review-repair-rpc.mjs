#!/usr/bin/env node
// Secret-free bridge between the existing ChatGPT tool orchestrator and the
// Node executor. Only structured GitHub calls / bounded artifact bytes cross
// stdin/stdout. Never execute review text, shell commands or supplied JS.
import {createInterface} from 'node:readline';
import {readFile} from 'node:fs/promises';
import {executeReviewRepair,githubConnectorRepairTransport} from './review-repair-executor.mjs';
import {assessMidPremerge} from './mid-review-premerge-guard.mjs';
import {reviewInventoryDigest} from './review-halt-receipt.mjs';
const REPO='MeteoMartini/MID',pending=new Map();let sequence=0,stopped=false;
const allowed=new Set(['github_get_user_login','github_get_repo_collaborator_permission','github_fetch','github_fetch_file','github_create_blob','github_create_tree','github_create_commit','github_update_ref','github_list_pull_request_review_threads'].map(n=>'mcp__codex_apps__'+n));
const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
function stop(){if(stopped)return;stopped=true;for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('RPC unavailable'));}pending.clear();}
lines.on('line',line=>{
 try{
  if(Buffer.byteLength(line)>8388608)throw Error('response limit');
  const r=JSON.parse(line),p=pending.get(r.id);if(!p)throw Error('unexpected response');
  pending.delete(r.id);clearTimeout(p.timer);if(r.error)p.reject(Error('RPC request failed'));else p.resolve(r.result);
 }catch{stop();}
});lines.on('close',stop);
function request(kind,params){
 if(stopped||sequence>=256)throw Error('RPC stopped or exhausted');
 const id=++sequence,record=JSON.stringify({protocol:'mid.review-repair.rpc.v1',id,kind,...params});
 if(Buffer.byteLength(record)>524288)throw Error('request limit');
 return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(Error('RPC timeout'));},90000);pending.set(id,{resolve,reject,timer});process.stdout.write(record+'\n');});
}
const tools=new Proxy({}, {get:(_,name)=>{
 if(!allowed.has(name))throw Error('RPC method not permitted');
 return args=>request('tool',{name,args});
}});
const unwrap=r=>{if(r?.isError||!r?.structuredContent)throw Error('connector response');return r.structuredContent;};
async function main(){
 const file=process.argv[2];if(process.argv.length!==3||!file)throw Error('task file required');
 const raw=await readFile(file);if(raw.length>524288)throw Error('task limit');
 const task=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
 if(task.schema!=='mid.review-repair-task.v1'||!Number.isSafeInteger(task.number)||task.number<1||![task.sourceRunId,task.botRunId].every(n=>Number.isSafeInteger(n)&&n>0))throw Error('task scope');
 const transport=githubConnectorRepairTransport(tools),get=transport.get;
 const readJSON=async(sha,path)=>{
  const f=unwrap(await tools.mcp__codex_apps__github_fetch_file({repository_full_name:REPO,path,ref:sha,encoding:'utf-8'}));
  if(typeof f.content!=='string'||Buffer.byteLength(f.content)>65536)throw Error('file limit');return JSON.parse(f.content);
 };
 const freshGuard=async m=>{
  const [before,main,stable,t]=await Promise.all([get('pulls/'+m.pr),get('branches/main'),get('branches/mid-stable'),tools.mcp__codex_apps__github_list_pull_request_review_threads({repo_full_name:REPO,pr_number:m.pr})]);
  const nativeThreads=unwrap(t).review_threads,reviews=[];
  if(!Array.isArray(nativeThreads)||nativeThreads.length>=100)throw Error('thread pagination unverified');
  const threads=nativeThreads.map(t=>({id:t.id,isResolved:t.isResolved,isOutdated:t.isOutdated}));
  // Cross-check the wrapper's thread inventory against a complete native REST
  // root-comment inventory. A short wrapper response alone is not pagination
  // evidence. Deleted roots / unsupported shapes conservatively require triage.
  const commentIds=new Set();let roots=0;
  for(let page=1;page<=10;page++){
   const comments=await get('pulls/'+m.pr+'/comments?per_page=100&page='+page);
   if(!Array.isArray(comments)||comments.length>100)throw Error('comment pagination unverified');
   for(const c of comments){if(!Number.isSafeInteger(c.id)||c.id<1||commentIds.has(c.id))throw Error('comment identity');commentIds.add(c.id);if(c.in_reply_to_id==null)roots++;}
   if(comments.length<100)break;if(page===10)throw Error('comment pagination incomplete');
  }
  if(roots!==threads.length)throw Error('thread inventory incomplete');
  for(let page=1;page<=10;page++){
   const rows=await get('pulls/'+m.pr+'/reviews?per_page=100&page='+page);if(!Array.isArray(rows)||rows.length>100)throw Error('review pagination unverified');
   for(const r of rows)reviews.push({id:r.node_id,state:r.state,author:{login:r.user?.login},submittedAt:r.submitted_at});
   if(rows.length<100)break;if(page===10)throw Error('review pagination incomplete');
  }
  const after=await get('pulls/'+m.pr);
  const data={truncated:false,threads,reviews,meta:{number:before.number,headRefOid:before.head?.sha,headRefName:before.head?.ref,baseRefName:before.base?.ref,state:before.state==='open'?'OPEN':before.state.toUpperCase(),isDraft:before.draft}};
  const assessed=assessMidPremerge({before,after,main,stable,data,number:m.pr,sha:m.headSha,branch:m.branch,sourceBaseSha:m.baseSha});
  return {...assessed,observedMainSha:main.commit?.sha,observedStableSha:stable.commit?.sha,reviewInventorySha256:reviewInventoryDigest(data)};
 };
 const evidenceInputs={number:task.number,sourceRunId:task.sourceRunId,botRunId:task.botRunId,get,freshGuard,
  readVersion:async sha=>{const [p,b,c]=await Promise.all(['package.json','MID_BASELINE.json','contracts/index.json'].map(path=>readJSON(sha,path)));if(p.version!==b.version||p.version!==b.releaseVersion||p.version!==c.releaseVersion)throw Error('version mirrors');return p.version;},
  readTarget:sha=>readJSON(sha,'MID_RELEASE_TARGET.json'),
  download:async artifactId=>{
   const r=await request('artifact',{repository:REPO,artifactId,maxBytes:65536});
   if(typeof r?.base64!=='string'||r.base64.length>87384)throw Error('archive limit');const bytes=Buffer.from(r.base64,'base64');if(bytes.length>65536||bytes.toString('base64')!==r.base64)throw Error('archive encoding');return bytes;
  }
 };
 return executeReviewRepair({evidenceInputs,patch:task.patch,approvedPaths:task.approvedPaths,transport});
}
try{const result=await main();process.stdout.write(JSON.stringify({protocol:'mid.review-repair.rpc.v1',kind:'result',result})+'\n');}
catch{process.stderr.write('MID_REPAIR_RPC_UNVERIFIED\n');process.exitCode=1;}
finally{stop();lines.close();}
