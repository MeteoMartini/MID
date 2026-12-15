// Fixed reusable signer policy. All requests are to the public GitHub API using
// the existing job-scoped read token. A protected branch alone is NOT approval.
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const REPO='MeteoMartini/MID-Data', ID=1495237160, OWNER=75040651, APP=15368;
const sha40=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const sha64=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const positive=v=>Number.isSafeInteger(v)&&v>0;
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const absent=()=>{throw Error('Publisher authority not independently approved')};
export function publisherRootProfile(tree){
 if(tree?.truncated!==false||!sha40(tree.sha)||!Array.isArray(tree.tree)||tree.tree.length<1||tree.tree.length>128)absent();
 const seen=new Set(),rows=[];
 for(const item of tree.tree){
  const name=item?.path,mode=item?.mode==='040000'?'40000':item?.mode,oid=item?.sha;
  if(typeof name!=='string'||!/^[A-Za-z0-9._-]{1,128}$/.test(name)||['.','..'].includes(name)||seen.has(name)||
    !['40000','100644','100755','120000','160000'].includes(mode)||!sha40(oid)||/^0+$/.test(oid)||
    item.type!==({'40000':'tree','160000':'commit'}[mode]||'blob'))absent();
  seen.add(name);
  if(name==='observer'){if(mode!=='40000')absent();continue}
  if(name==='README.md'){if(mode!=='100644')absent();continue}
  rows.push([mode,name,oid]);
 }
 for(const name of ['.github','tools'])if(!rows.some(r=>r[0]==='40000'&&r[1]===name))absent();
 rows.sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0);
 return hash(['mid.data.publisher-profile.v1',rows]);
}
export const authorityAudience=receipt=>'mid-data-publisher-authority:v1:'+hash([
 receipt.publisherSha,receipt.treeSha,receipt.profileSha256,receipt.pr,receipt.headSha,receipt.ownerCommentId,
 receipt.ciRunId,receipt.ciRunAttempt,receipt.runId,receipt.runAttempt]);
async function approvedComment({get,pr,sha,treeSha,profileSha256,mergedAt}){
 const suffix=[sha,treeSha,profileSha256].join(' ');
 const comments=await get('/repos/'+REPO+'/issues/'+pr+'/comments?per_page=100');
 if(!Array.isArray(comments)||comments.length===100||!Number.isFinite(Date.parse(mergedAt)))absent();
 const owner=c=>c?.user?.id===OWNER&&c.user.type==='User'&&c.author_association==='OWNER'&&positive(c.id);
 if(comments.some(c=>owner(c)&&c.body==='MID_DATA_PUBLISHER_AUTHORITY_REVOKE_V1 '+suffix))absent();
 const found=comments.filter(c=>owner(c)&&c.body==='MID_DATA_PUBLISHER_AUTHORITY_V1 '+suffix&&
   c.created_at===c.updated_at&&Date.parse(c.created_at)>=Date.parse(mergedAt));
 if(found.length!==1)absent();
 return found[0].id;
}
export async function inspectPublisherAuthority({get,sha,runId,runAttempt}){
 if(!sha40(sha)||!positive(runId)||!positive(runAttempt))absent();
 const root='/repos/'+REPO;
 const branch=async()=>{const b=await get(root+'/branches/main');if(b.name!=='main'||b.protected!==true||b.commit?.sha!==sha)absent()};
 await branch();
 const commit=await get(root+'/git/commits/'+sha);
 const treeSha=commit?.tree?.sha;
 if(commit?.sha!==sha||!sha40(treeSha))absent();
 const tree=await get(root+'/git/trees/'+treeSha);
 if(tree.sha!==treeSha)absent();
 const profileSha256=publisherRootProfile(tree);
 const prs=await get(root+'/commits/'+sha+'/pulls?per_page=100');
 if(!Array.isArray(prs)||prs.length===100)absent();
 const candidates=prs.filter(p=>p?.merged_at&&p.merge_commit_sha===sha&&p.base?.ref==='main'&&p.base?.repo?.id===ID&&p.head?.repo?.id===ID&&positive(p.number));
 if(candidates.length!==1)absent();
 const pr=candidates[0].number,p=await get(root+'/pulls/'+pr);
 if(p?.number!==pr||p.merged!==true||p.state!=='closed'||p.merge_commit_sha!==sha||p.base?.ref!=='main'||p.base?.repo?.id!==ID||p.head?.repo?.id!==ID||!sha40(p.head?.sha))absent();
 const headSha=p.head.sha,head=await get(root+'/git/commits/'+headSha);
 // Strict required checks must cover the exact merged tree, not an earlier
 // PR version with a different tree or a synthetic test name on another ref.
 if(head.sha!==headSha||head.tree?.sha!==treeSha)absent();
 const ownerCommentId=await approvedComment({get,pr,sha,treeSha,profileSha256,mergedAt:p.merged_at});
 const runs=await get(root+'/actions/runs?event=pull_request&head_sha='+headSha+'&per_page=100');
 if(!Array.isArray(runs?.workflow_runs)||runs.total_count>100)absent();
 const passed=runs.workflow_runs.filter(r=>r?.path==='.github/workflows/publish.yml'&&r.event==='pull_request'&&r.head_sha===headSha&&r.head_repository?.id===ID&&r.conclusion==='success'&&r.status==='completed'&&positive(r.id)&&positive(r.run_attempt))
  .sort((a,b)=>b.id-a.id||b.run_attempt-a.run_attempt);
 if(!passed.length)absent();
 const r=passed[0];
 const jobs=await get(root+'/actions/runs/'+r.id+'/attempts/'+r.run_attempt+'/jobs?per_page=100');
 if(!Array.isArray(jobs?.jobs)||jobs.total_count>100)absent();
 const tests=jobs.jobs.filter(j=>j.name==='tests'&&j.head_sha===headSha&&j.run_id===r.id&&j.run_attempt===r.run_attempt&&j.conclusion==='success'&&j.status==='completed'&&Array.isArray(j.steps)&&j.steps.some(s=>s.conclusion==='success'&&s.name==='Native read-only observer qualification'));
 if(tests.length!==1)absent();
 // Require original successful GitHub Actions required check attached to the
 // same exact head. Do not equate any third-party status named "tests".
 const checks=await get(root+'/commits/'+headSha+'/check-runs?check_name=tests&per_page=100');
 if(!Array.isArray(checks?.check_runs)||checks.total_count>100||!checks.check_runs.some(c=>c.name==='tests'&&c.head_sha===headSha&&c.app?.id===APP&&c.status==='completed'&&c.conclusion==='success'&&c.details_url==='https://github.com/'+REPO+'/actions/runs/'+r.id+'/job/'+tests[0].id))absent();
 await branch();
 return {schema:'mid.data.publisher-authority.v1',publisherSha:sha,treeSha,profileSha256,pr,headSha,ownerCommentId,ciRunId:r.id,ciRunAttempt:r.run_attempt,runId,runAttempt};
}

async function main(){
 const e=process.env,sha=e.GITHUB_SHA;
 if(e.GITHUB_REPOSITORY!==REPO||e.GITHUB_REF!=='refs/heads/main'||e.GITHUB_REF_PROTECTED!=='true'||e.GITHUB_EVENT_NAME!=='workflow_dispatch'||
    e.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/publish.yml@refs/heads/main'||e.GITHUB_WORKFLOW_SHA!==sha||e.EXPECTED_PUBLISHER_SHA!==sha)absent();
 const get=async path=>{
  const url=new URL(path,'https://api.github.com');if(url.origin!=='https://api.github.com'||!url.pathname.startsWith('/repos/'+REPO+'/'))absent();
  const response=await fetch(url,{headers:{Authorization:'Bearer '+e.GH_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'MID-data-authority-v1'},redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Publisher authority API HTTP '+response.status);
  return response.json();
 };
 const receipt=await inspectPublisherAuthority({get,sha,runId:Number(e.GITHUB_RUN_ID),runAttempt:Number(e.GITHUB_RUN_ATTEMPT)});
 const target=new URL(e.ACTIONS_ID_TOKEN_REQUEST_URL);
 if(target.protocol!=='https:'||!target.hostname.endsWith('.actions.githubusercontent.com')||target.username||target.password)absent();
 target.searchParams.set('audience',authorityAudience(receipt));
 const response=await fetch(target,{headers:{Authorization:'Bearer '+e.ACTIONS_ID_TOKEN_REQUEST_TOKEN},redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Publisher authority original issuer HTTP '+response.status);
 const token=(await response.json()).value;
 if(typeof token!=='string'||token.length>8000||token.split('.').length!==3)absent();
 // Recheck the protected branch after issuance before sealing the receipt.
 const b=await get('/repos/'+REPO+'/branches/main');
 if(b.protected!==true||b.commit?.sha!==sha)absent();
 const p=await get('/repos/'+REPO+'/pulls/'+receipt.pr);
 if(p.merge_commit_sha!==sha||p.merged!==true||await approvedComment({get,pr:receipt.pr,sha,treeSha:receipt.treeSha,profileSha256:receipt.profileSha256,mergedAt:p.merged_at})!==receipt.ownerCommentId)absent();
 await writeFile('publisher-authority.json',JSON.stringify({...receipt,oidcToken:token})+'\n',{flag:'wx',mode:0o600});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();
