// Diagnostic receipt only. GitHub's immutable artifact is not a signature or a mitigation permit.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {lstatSync,readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const repo='MeteoMartini/MID',repoId=1305110795,SHA=/^[a-f0-9]{40}$/,HASH=/^[a-f0-9]{64}$/;
const positive=x=>Number.isSafeInteger(x)&&x>0;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const decimal=x=>typeof x==='string'&&/^[1-9]\d*$/.test(x)&&positive(Number(x));
const sameRepo=x=>x?.id===repoId&&x.full_name===repo;
const branch=/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/;
export function reviewInventoryDigest(data){
 const threads=data.threads.map(t=>[t.id,t.isResolved,t.isOutdated]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 const reviews=data.reviews.map(r=>[r.id,r.state,r.author.login.toLowerCase(),r.submittedAt??null]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 return createHash('sha256').update(JSON.stringify({threads,reviews})).digest('hex');
}
export function buildReviewHaltReceipt({env,event,assessment:d,sourceRun=null,sourceAttempt=null}={}){
 if(env?.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==repo||env.GITHUB_REPOSITORY_ID!==String(repoId)||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_JOB!=='merge_package_dispatch'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_WORKFLOW_REF!==repo+'/.github/workflows/agent-source-release.yml@refs/heads/main'||!decimal(env.GITHUB_RUN_ID)||!decimal(env.GITHUB_RUN_ATTEMPT)||!decimal(env.PR_NUMBER)||!SHA.test(env.GITHUB_SHA??'')||env.GITHUB_WORKFLOW_SHA!==env.GITHUB_SHA||env.EXPECTED_WORKFLOW_SHA!==env.GITHUB_SHA||env.EXPECTED_SOURCE_BASE_SHA!==env.GITHUB_SHA||!SHA.test(env.EXPECTED_HEAD_SHA??'')||env.EXPECTED_HEAD_SHA===env.GITHUB_SHA||!branch.test(env.EXPECTED_BRANCH??''))return null;
 const wake=event?.workflow_run;
 const abWake=wake?.workflow_id===401926482&&wake.path==='.github/workflows/build-parity-qualification.yml';
 const x=abWake?sourceRun:wake,link=x?.pull_requests?.[0],head=env.EXPECTED_HEAD_SHA,base=env.EXPECTED_SOURCE_BASE_SHA,pr=Number(env.PR_NUMBER);
 if(abWake){
  const p=wake.pull_requests?.[0],identity=r=>[r?.id,r?.run_attempt,r?.workflow_id,r?.path,r?.event,r?.status,r?.conclusion,r?.head_sha,r?.head_branch,r?.repository?.id,r?.repository?.full_name,r?.head_repository?.id,r?.head_repository?.full_name,r?.pull_requests];
  if(!sameRepo(wake.repository)||!sameRepo(wake.head_repository)||!positive(wake.id)||!positive(wake.run_attempt)||wake.id===Number(env.GITHUB_RUN_ID)||wake.id===x?.id||wake.event!=='pull_request'||wake.status!=='completed'||wake.conclusion!=='success'||wake.head_sha!==head||wake.head_branch!==env.EXPECTED_BRANCH||wake.pull_requests?.length!==1||p.number!==pr||p.head?.sha!==head||p.head?.ref!==env.EXPECTED_BRANCH||p.head?.repo?.id!==repoId||p.base?.sha!==base||p.base?.ref!=='main'||p.base?.repo?.id!==repoId||!decimal(env.SOURCE_RUN_ID)||!decimal(env.SOURCE_ATTEMPT)||String(x?.id)!==env.SOURCE_RUN_ID||String(x?.run_attempt)!==env.SOURCE_ATTEMPT||JSON.stringify(identity(x))!==JSON.stringify(identity(sourceAttempt)))return null;
 }
 if(event?.action!=='completed'||!sameRepo(event.repository)||!sameRepo(x?.repository)||!sameRepo(x?.head_repository)||x?.workflow_id!==358449552||x.path!=='.github/workflows/chatgpt-pr-gate.yml'||x.event!=='pull_request'||x.status!=='completed'||x.conclusion!=='success'||!positive(x.id)||!positive(x.run_attempt)||x.id===Number(env.GITHUB_RUN_ID)||x.head_sha!==head||x.head_branch!==env.EXPECTED_BRANCH||!Array.isArray(x.pull_requests)||x.pull_requests.length!==1||link?.number!==pr||link.head?.sha!==head||link.head?.ref!==env.EXPECTED_BRANCH||link.head?.repo?.id!==repoId||link.base?.sha!==base||link.base?.ref!=='main'||link.base?.repo?.id!==repoId)return null;
 if(d?.ok!==false||d.mergeAuthorized!==false||d.releaseAuthorized!==false||!['MID_REVIEW_OPEN_THREAD','MID_REVIEW_CHANGES_REQUESTED'].includes(d.reason)||!uint(d.openThreads)||!uint(d.resolvedThreads)||!uint(d.activeChangeRequests)||!HASH.test(d.reviewInventorySha256??'')||d.observedMainSha!==base||d.observedStableSha!==base)return null;
 if(d.reason==='MID_REVIEW_OPEN_THREAD'?d.openThreads===0:d.openThreads!==0||d.activeChangeRequests===0)return null;
 return {schema:'mid.review-halt-receipt.v1',repository:repo,repositoryId:repoId,pr,headSha:head,baseSha:base,branch:env.EXPECTED_BRANCH,sourceRunId:x.id,sourceAttempt:x.run_attempt,botRunId:Number(env.GITHUB_RUN_ID),botAttempt:Number(env.GITHUB_RUN_ATTEMPT),workflowSha:env.GITHUB_WORKFLOW_SHA,jobKey:env.GITHUB_JOB,reason:d.reason,openThreads:d.openThreads,resolvedThreads:d.resolvedThreads,activeChangeRequests:d.activeChangeRequests,reviewInventorySha256:d.reviewInventorySha256,signatureVerified:false,mitigationAuthorized:false,externalCallsAuthorized:false,writeAuthorized:false,mergeAuthorized:false,releaseAuthorized:false};
}
export function writeReviewHaltReceipt(assessment,env=process.env,{invoke=execFileSync,load=readFileSync}={}){
 const dir=env.MID_REVIEW_HALT_DIR,tmp=env.RUNNER_TEMP;
 if(typeof dir!=='string'||typeof tmp!=='string'||!path.isAbsolute(tmp)||path.dirname(dir)!==tmp||!/^mid-review-halt\.[A-Za-z0-9]{8}$/.test(path.basename(dir)))return false;
 const st=lstatSync(dir);
 if(!st.isDirectory()||st.isSymbolicLink()||(st.mode&0o077)!==0)return false;
 const event=JSON.parse(load(env.GITHUB_EVENT_PATH,'utf8'));
 let sourceRun=null,sourceAttempt=null;
 if(event?.workflow_run?.workflow_id===401926482&&event.workflow_run.path==='.github/workflows/build-parity-qualification.yml'){
  if(!decimal(env.SOURCE_RUN_ID)||!decimal(env.SOURCE_ATTEMPT)||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12)return false;
  // Keep the original A/B event intact. Only native GETs supply the distinct
  // selected Source identity for this unsigned diagnostic receipt.
  const get=p=>JSON.parse(invoke('gh',['api','--hostname','github.com','--method','GET','repos/'+repo+'/'+p],{encoding:'utf8',timeout:20000,maxBuffer:4194304,stdio:['ignore','pipe','pipe'],env}));
  sourceRun=get('actions/runs/'+env.SOURCE_RUN_ID);
  sourceAttempt=get('actions/runs/'+env.SOURCE_RUN_ID+'/attempts/'+env.SOURCE_ATTEMPT);
 }
 const receipt=buildReviewHaltReceipt({env,event,assessment,sourceRun,sourceAttempt});
 if(!receipt)return false;
 writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(receipt)+'\n',{flag:'wx',mode:0o600});
 return true;
}
