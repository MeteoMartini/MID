#!/usr/bin/env node
// Trusted publisher checkout only. One POST per immutable package reservation.
// A receipt is execution identity, never Installer success or release authority.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {acquireAtomicClaim,githubClaimTransport,claimIdentity} from './cd-atomic-claim.mjs';
const REPO='MeteoMartini/MID',RID=1305110795,WID=315863138,BOT='mid-release-bot-meteomartini[bot]',BID=333327823;
const ROOT='https://api.github.com/repos/'+REPO+'/',HTML='https://github.com/'+REPO+'/actions/runs/';
const SHA=/^[a-f0-9]{40}$/,positive=x=>Number.isSafeInteger(x)&&x>0,valid=x=>typeof x==='string'&&SHA.test(x);
const sameRepo=x=>x?.id===RID&&x.full_name===REPO;
const bot=x=>x?.id===BID&&x.login===BOT&&x.type==='Bot';
const fail=reason=>{throw Error('MID_INSTALL_DISPATCH_'+reason)};
export function dispatchReceiptId(response){
 const d=response?.data,id=d?.workflow_run_id;
 if(response?.status!==200||!positive(id)||d.run_url!==ROOT+'actions/runs/'+id||d.html_url!==HTML+id)fail('RECEIPT_UNVERIFIED');
 return id;
}
export function exactInstallerRun(r,id,packageSha){
 return r?.id===id&&r.workflow_id===WID&&r.path==='.github/workflows/install-mid.yml'&&r.event==='workflow_dispatch'&&r.head_branch==='main'&&r.head_sha===packageSha&&sameRepo(r.repository)&&sameRepo(r.head_repository)&&bot(r.actor)&&bot(r.triggering_actor)&&r.run_attempt===1;
}
export async function dispatchInstallerOnce({scope,sourceRunId,publisherRunId,publisherAttempt,sourceHead,branch,get,acquire,verifyClaim,post,pause=async()=>{}}){
 claimIdentity(scope);
 if(scope.kind!=='installer-dispatch'||![sourceRunId,publisherRunId,publisherAttempt].every(positive)||publisherAttempt>3||!valid(sourceHead)||!/^(chatgpt|codex)\/[^/]+(?:\/[^/]+)*$/.test(branch??'')||[get,acquire,verifyClaim,post,pause].some(f=>typeof f!=='function'))fail('SCOPE');
 const zip=scope.headSha,merge=scope.baseSha,workflow=scope.epochSha;
 const read=async path=>{const r=await get(path);if(r?.status!==200)fail('READBACK');return r.data};
 const fence=async()=>{
  const pr=await read('pulls/'+scope.pr);
  if(pr?.number!==scope.pr||pr.state!=='closed'||pr.merged!==true||pr.draft!==false||!bot(pr.merged_by)||pr.merge_commit_sha!==merge||pr.head?.sha!==sourceHead||pr.head.ref!==branch||!sameRepo(pr.head.repo)||pr.base?.sha!==workflow||pr.base.ref!=='main'||!sameRepo(pr.base.repo))fail('PR');
  const source=await read('actions/runs/'+sourceRunId);
  if(source.id!==sourceRunId||source.workflow_id!==358449552||source.path!=='.github/workflows/chatgpt-pr-gate.yml'||source.event!=='pull_request'||source.status!=='completed'||source.conclusion!=='success'||source.head_sha!==sourceHead||source.head_branch!==branch||!sameRepo(source.repository)||!sameRepo(source.head_repository))fail('SOURCE');
  const run=await read('actions/runs/'+publisherRunId);
  if(run.id!==publisherRunId||run.workflow_id!==358777143||run.path!=='.github/workflows/agent-source-release.yml'||run.event!=='workflow_run'||run.head_branch!=='main'||run.head_sha!==workflow||run.run_attempt!==publisherAttempt||run.status!=='in_progress'||!sameRepo(run.repository)||!sameRepo(run.head_repository))fail('PUBLISHER');
  const p=await read('commits/'+zip);
  if(p.sha!==zip||p.parents?.length!==1||p.parents[0].sha!==merge||!bot(p.author)||!bot(p.committer)||p.commit?.message!=='Prepare MID agent release from PR #'+scope.pr||p.files?.length!==1||p.files[0].filename!=='MID-professional-replacement.zip'||!['added','modified'].includes(p.files[0].status))fail('PACKAGE');
  const c=await read('git/commits/'+merge);
  if(c.sha!==merge||c.parents?.length!==1||c.parents[0].sha!==workflow||c.message?.split('\n')[0]!=='MID Agent-Release PR #'+scope.pr)fail('MERGE');
  const w=await read('actions/workflows/'+WID);
  if(w.id!==WID||w.path!=='.github/workflows/install-mid.yml'||w.state!=='active')fail('WORKFLOW');
  const inventory=await read('actions/workflows/'+WID+'/runs?head_sha='+zip+'&per_page=100');
  if(inventory.total_count!==0||!Array.isArray(inventory.workflow_runs)||inventory.workflow_runs.length!==0)fail('EXISTING_OR_UNKNOWN_RUN');
  const main=await read('branches/main'),stable=await read('branches/mid-stable');
  if(main?.protected!==true||stable?.protected!==true||main.commit?.sha!==zip||stable.commit?.sha!==workflow)fail('REF_DRIFT');
 };
 await fence();
 const claim=await acquire(scope,'installer-dispatch:'+publisherRunId+':'+publisherAttempt+':'+sourceRunId);
 if(!claim?.acquired||claim.ref!==claimIdentity(scope).ref||!valid(claim.commitSha))fail('CLAIM_HOLD');
 await verifyClaim(claim);
 await fence();
 // No retry after any POST outcome. Even absent inventory cannot refund a claim.
 let result;try{result=await post('actions/workflows/'+WID+'/dispatches',{ref:'main',inputs:{expected_package_sha:zip}})}catch{fail('POST_UNKNOWN')}
 const id=dispatchReceiptId(result);
 for(let attempt=1;attempt<=3;attempt++){
  const r=await get('actions/runs/'+id);
  if(r?.status===200){if(!exactInstallerRun(r.data,id,zip))fail('RUN_IDENTITY');return {runId:id,packageSha:zip,claimRef:claim.ref,releaseAuthorized:false}}
  if(r?.status!==404)fail('RUN_READBACK');
  if(attempt<3)await pause(attempt);
 }
 fail('RUN_VISIBILITY_UNKNOWN');
}
function nativeScope(env){
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_JOB!=='merge_package_dispatch'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/agent-source-release.yml@refs/heads/main'||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA||env.RELEASE_BOT_SLUG!=='mid-release-bot-meteomartini'||!valid(env.GITHUB_WORKFLOW_SHA)||![env.PR_NUMBER,env.SOURCE_RUN_ID,env.GITHUB_RUN_ID,env.GITHUB_RUN_ATTEMPT].every(x=>/^[1-9][0-9]{0,14}$/.test(x??''))||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12)fail('HOST');
 if(execFileSync('git',['rev-parse','--verify','HEAD'],{encoding:'utf8',timeout:2000,stdio:['ignore','pipe','ignore']}).trim()!==env.GITHUB_WORKFLOW_SHA)fail('CHECKOUT');
}
export async function runInstallerDispatch(env=process.env,fetchImpl=globalThis.fetch){
 nativeScope(env);
 if(!valid(env.EXPECTED_PACKAGE_SHA)||!valid(env.EXPECTED_MERGE_SHA)||!valid(env.EXPECTED_HEAD_SHA))fail('SCOPE');
 let count=0;
 const api=async(method,path,body)=>{
  if(++count>30)fail('REQUEST_LIMIT');
  const response=await fetchImpl(ROOT+path,{method,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10',Authorization:'Bearer '+env.GH_TOKEN,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
  if(response.redirected||response.url!==ROOT+path)fail('RESPONSE_HOST');
  if(response.status===404&&method==='GET')return {status:404};
  if(!/^application\/(?:json|vnd\.github\+json)(?:\s*;|$)/i.test(response.headers.get('content-type')??''))fail('RESPONSE_TYPE');
  const reader=response.body?.getReader();if(!reader)fail('RESPONSE_BODY');let length=0,text='';const decoder=new TextDecoder('utf-8',{fatal:true});
  try{while(true){const {done,value}=await reader.read();if(done)break;if(!(value instanceof Uint8Array)||(length+=value.length)>4*1024*1024)fail('RESPONSE_LIMIT');text+=decoder.decode(value,{stream:true})}text+=decoder.decode()}finally{try{await reader.cancel()}catch{}reader.releaseLock()}
  return {status:response.status,data:JSON.parse(text)};
 };
 const get=path=>api('GET',path);
 const pkg=await get('contents/package.json?ref='+env.EXPECTED_PACKAGE_SHA);
 if(pkg.status!==200||pkg.data?.encoding!=='base64'||typeof pkg.data.content!=='string'||pkg.data.content.length>65536)fail('VERSION');
 const version=JSON.parse(Buffer.from(pkg.data.content,'base64').toString('utf8')).version;
 const scope={kind:'installer-dispatch',pr:Number(env.PR_NUMBER),version,epochSha:env.GITHUB_WORKFLOW_SHA,baseSha:env.EXPECTED_MERGE_SHA,headSha:env.EXPECTED_PACKAGE_SHA,round:0};
 const transport=()=>githubClaimTransport({token:env.GH_TOKEN,baseSha:scope.baseSha,fetchImpl});
 return dispatchInstallerOnce({scope,sourceRunId:Number(env.SOURCE_RUN_ID),publisherRunId:Number(env.GITHUB_RUN_ID),publisherAttempt:Number(env.GITHUB_RUN_ATTEMPT),sourceHead:env.EXPECTED_HEAD_SHA,branch:env.EXPECTED_BRANCH,get,
  acquire:(s,owner)=>acquireAtomicClaim({scope:s,owner,...transport()}),
  verifyClaim:async c=>{const t=transport();await t.verifyPolicy();const r=await t.readRef(c.ref);if(r.ref!==c.ref||r.object?.type!=='commit'||r.object.sha!==c.commitSha)fail('CLAIM_READBACK')},
  post:(path,body)=>api('POST',path,body),pause:n=>new Promise(r=>setTimeout(r,n*1000))});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(JSON.stringify(await runInstallerDispatch()))}
 catch(error){console.error('::error::'+(/^MID_INSTALL_DISPATCH_[A-Z_]+$/.test(error?.message??'')?error.message:'MID_INSTALL_DISPATCH_UNVERIFIED')+'; no further POST authorized.');process.exitCode=1}
}
