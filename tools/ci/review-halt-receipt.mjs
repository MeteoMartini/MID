// Diagnostic receipt only. GitHub's immutable artifact is not a signature or a mitigation permit.
import {createHash} from 'node:crypto';
import {lstatSync,readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const repo='MeteoMartini/MID',repoId=1305110795,SHA=/^[a-f0-9]{40}$/,HASH=/^[a-f0-9]{64}$/;
const positive=x=>Number.isSafeInteger(x)&&x>0;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const decimal=x=>typeof x==='string'&&/^[1-9]\d*$/.test(x)&&positive(Number(x));
const sameRepo=x=>x?.id===repoId&&x.full_name===repo;
const branch=/^(chatgpt|codex)\/[^/]+(?:\/[^/]+)*$/;
export function reviewInventoryDigest(data){
 const threads=data.threads.map(t=>[t.id,t.isResolved,t.isOutdated]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 const reviews=data.reviews.map(r=>[r.id,r.state,r.author.login.toLowerCase(),r.submittedAt??null]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 return createHash('sha256').update(JSON.stringify({threads,reviews})).digest('hex');
}
export function buildReviewHaltReceipt({env,event,assessment:d}={}){
 if(env?.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==repo||env.GITHUB_REPOSITORY_ID!==String(repoId)||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_JOB!=='merge_package_dispatch'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_WORKFLOW_REF!==repo+'/.github/workflows/agent-source-release.yml@refs/heads/main'||!decimal(env.GITHUB_RUN_ID)||!decimal(env.GITHUB_RUN_ATTEMPT)||!decimal(env.PR_NUMBER)||!SHA.test(env.GITHUB_SHA??'')||env.GITHUB_WORKFLOW_SHA!==env.GITHUB_SHA||env.EXPECTED_WORKFLOW_SHA!==env.GITHUB_SHA||env.EXPECTED_SOURCE_BASE_SHA!==env.GITHUB_SHA||!SHA.test(env.EXPECTED_HEAD_SHA??'')||env.EXPECTED_HEAD_SHA===env.GITHUB_SHA||!branch.test(env.EXPECTED_BRANCH??''))return null;
 const x=event?.workflow_run,link=x?.pull_requests?.[0],head=env.EXPECTED_HEAD_SHA,base=env.EXPECTED_SOURCE_BASE_SHA,pr=Number(env.PR_NUMBER);
 if(event?.action!=='completed'||!sameRepo(event.repository)||!sameRepo(x?.repository)||!sameRepo(x?.head_repository)||x?.workflow_id!==358449552||x.path!=='.github/workflows/chatgpt-pr-gate.yml'||x.event!=='pull_request'||x.status!=='completed'||x.conclusion!=='success'||!positive(x.id)||!positive(x.run_attempt)||x.id===Number(env.GITHUB_RUN_ID)||x.head_sha!==head||x.head_branch!==env.EXPECTED_BRANCH||!Array.isArray(x.pull_requests)||x.pull_requests.length!==1||link?.number!==pr||link.head?.sha!==head||link.head?.ref!==env.EXPECTED_BRANCH||link.head?.repo?.id!==repoId||link.base?.sha!==base||link.base?.ref!=='main'||link.base?.repo?.id!==repoId)return null;
 if(d?.ok!==false||d.mergeAuthorized!==false||d.releaseAuthorized!==false||!['MID_REVIEW_OPEN_THREAD','MID_REVIEW_CHANGES_REQUESTED'].includes(d.reason)||!uint(d.openThreads)||!uint(d.resolvedThreads)||!uint(d.activeChangeRequests)||!HASH.test(d.reviewInventorySha256??'')||d.observedMainSha!==base||d.observedStableSha!==base)return null;
 if(d.reason==='MID_REVIEW_OPEN_THREAD'?d.openThreads===0:d.openThreads!==0||d.activeChangeRequests===0)return null;
 return {schema:'mid.review-halt-receipt.v1',repository:repo,repositoryId:repoId,pr,headSha:head,baseSha:base,branch:env.EXPECTED_BRANCH,sourceRunId:x.id,sourceAttempt:x.run_attempt,botRunId:Number(env.GITHUB_RUN_ID),botAttempt:Number(env.GITHUB_RUN_ATTEMPT),workflowSha:env.GITHUB_WORKFLOW_SHA,jobKey:env.GITHUB_JOB,reason:d.reason,openThreads:d.openThreads,resolvedThreads:d.resolvedThreads,activeChangeRequests:d.activeChangeRequests,reviewInventorySha256:d.reviewInventorySha256,signatureVerified:false,mitigationAuthorized:false,externalCallsAuthorized:false,writeAuthorized:false,mergeAuthorized:false,releaseAuthorized:false};
}
export function writeReviewHaltReceipt(assessment,env=process.env){
 const dir=env.MID_REVIEW_HALT_DIR,tmp=env.RUNNER_TEMP;
 if(typeof dir!=='string'||typeof tmp!=='string'||!path.isAbsolute(tmp)||path.dirname(dir)!==tmp||!/^mid-review-halt\.[A-Za-z0-9]{8}$/.test(path.basename(dir)))return false;
 const st=lstatSync(dir);
 if(!st.isDirectory()||st.isSymbolicLink()||(st.mode&0o077)!==0)return false;
 const receipt=buildReviewHaltReceipt({env,event:JSON.parse(readFileSync(env.GITHUB_EVENT_PATH,'utf8')),assessment});
 if(!receipt)return false;
 writeFileSync(path.join(dir,'receipt.json'),JSON.stringify(receipt)+'\n',{flag:'wx',mode:0o600});
 return true;
}
