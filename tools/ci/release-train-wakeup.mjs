// Promotion events are wakeups, not authorization. No mutation or retry API.
import {pathToFileURL} from 'node:url';
import {inspectInstallerJobObservation} from './release-chain-integrity.mjs';
import {selectUniqueCompletedInstaller,publishedCatalogue,samePublishedCatalogue,sameCompletedInstallerAttempt,sameCompletedInstallerRun,collectStableReleaseIdentity,stableReleaseIdentityEntry} from './release-reservation-observation.mjs';
const repo='MeteoMartini/MID',repoId=1305110795,workflowId=315863138;
const id=x=>Number.isSafeInteger(x)&&x>0;
const sha=x=>typeof x==='string'&&x.length===40&&/^[a-f0-9]{40}$/.test(x);
const version=x=>typeof x==='string'&&/^(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}$/.test(x)&&x.split('.').map(Number).every(Number.isSafeInteger);
const stamp=x=>typeof x==='string'&&x.length===20&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(Date.parse(x)).toISOString()===x.slice(0,-1)+'.000Z';
const out=(state,extra={})=>({schema:'mid.release-wakeup.v1',state,...extra,readyAuthorized:false,writeAuthorized:false,releaseAuthorized:false});
const valid=e=>e&&id(e.runId)&&id(e.attempt)&&sha(e.packageSha)&&sha(e.checkoutSha);
const sameRepo=r=>r?.id===repoId&&r.full_name===repo;
const matches=(r,e)=>r?.id===e.runId&&r.workflow_id===workflowId&&r.path==='.github/workflows/install-mid.yml'&&r.event==='workflow_dispatch'&&r.head_branch==='main'&&r.head_sha===e.packageSha&&r.run_attempt===e.attempt&&r.status==='completed'&&r.conclusion==='success'&&sameRepo(r.repository)&&sameRepo(r.head_repository)&&stamp(r.created_at)&&stamp(r.updated_at)&&r.created_at<=r.updated_at;
const fp=r=>JSON.stringify([r.id,r.workflow_id,r.path,r.event,r.head_branch,r.head_sha,r.run_attempt,r.status,r.conclusion,r.repository.id,r.head_repository.id,r.created_at,r.updated_at,r.run_started_at,r.check_suite_id,r.actor?.id,r.triggering_actor?.id]);
const protectedRef=(r,name,head)=>r?.name===name&&r.protected===true&&r.commit?.sha===head;
// get and discover are observation inputs, never authentication or a release permit.
export async function observePromotionWakeup({event,stableVersion,get,discover}={}){
 if(!valid(event)||!version(stableVersion)||typeof get!=='function'||typeof discover!=='function')return out('HOLD_INVALID_INPUT');
 const e=event,v=stableVersion,run='actions/runs/'+e.runId,attempt=run+'/attempts/'+e.attempt,tag='git/ref/tags/v'+v;
 const inventoryPath='actions/runs?head_sha='+e.packageSha+'&per_page=100';
 const refs=()=>Promise.all([get('branches/main'),get('branches/mid-stable')]);
 const pinned=rs=>protectedRef(rs[0],'main',e.checkoutSha)&&protectedRef(rs[1],'mid-stable',e.checkoutSha);
 try{
  const [before,current]=await Promise.all([refs(),get(run)]);
  if(!pinned(before))return out('HOLD_REF_DRIFT');
  if(!matches(current,e))return out('HOLD_STALE_OR_FOREIGN_EVENT');
  const fingerprint=fp(current);
  const [original,inventory,commit,release,tagRef,dispatchInventory]=await Promise.all([get(attempt),get(attempt+'/jobs?per_page=100'),get('git/commits/'+e.checkoutSha),get('releases/latest'),get(tag),get(inventoryPath)]);
  if(!matches(original,e)||!sameCompletedInstallerAttempt(current,original,e.packageSha))return out('HOLD_ATTEMPT_MISMATCH');
  const selected=selectUniqueCompletedInstaller(dispatchInventory,e.packageSha);
  if(!matches(selected,e)||fp(selected)!==fingerprint)return out('HOLD_INSTALLER_INVENTORY');
  if(commit?.sha!==e.checkoutSha||!Array.isArray(commit.parents)||commit.parents.length!==1||commit.parents[0]?.sha!==e.packageSha)return out('HOLD_PROMOTION_LINEAGE');
  // Same immutable promoted identity reader as the existing predecessor observer.
  // Absence is historical; malformed/native-mismatched identity cannot fall back.
  let releaseIdentity;
  try{releaseIdentity=await collectStableReleaseIdentity(commit,get);}catch{return out('HOLD_NATIVE_IDENTITY_UNVERIFIED');}
  let installer;
  try{installer=inspectInstallerJobObservation(original,inventory,{version:v,...(releaseIdentity?{releaseIdentity}:{})});}catch{return out('HOLD_INSTALLER_GATES_UNVERIFIED');}
  if(!publishedCatalogue(release,tagRef,e.checkoutSha,v))return out('HOLD_RELEASE_CATALOG');
  const backlog=await discover();
  if(backlog?.schema!==1||backlog.repository!==repo||backlog.mainSha!==e.checkoutSha||backlog.stableSha!==e.checkoutSha||backlog.state!=='ADVISORY_STABLE_SNAPSHOT'||backlog.releaseAuthorized!==false||backlog.validForIntegrationReview!==false||!Array.isArray(backlog.blockers)||backlog.blockers.length!==0||!Array.isArray(backlog.backlog))return out('HOLD_BACKLOG_UNVERIFIED');
  const [after,latest,latestRelease,latestTag,latestInventory,latestAttempt]=await Promise.all([refs(),get(run),get('releases/latest'),get(tag),get(inventoryPath),get(attempt)]);
  if(!sameCompletedInstallerRun(original,latestAttempt,e.packageSha))return out('HOLD_OBSERVATION_DRIFT');
  const last=selectUniqueCompletedInstaller(latestInventory,e.packageSha);
  if(!pinned(after)||!matches(latest,e)||fp(latest)!==fingerprint||!samePublishedCatalogue({release,tag:tagRef},{release:latestRelease,tag:latestTag},e.checkoutSha,v)||!matches(last,e)||fp(last)!==fingerprint)return out('HOLD_OBSERVATION_DRIFT');
  return out('PROMOTION_OBSERVED_BACKLOG_REFRESHED',{runId:e.runId,attempt:e.attempt,stableSha:e.checkoutSha,version:v,jobCount:installer.jobCount,pagesAttempt:installer.pagesAttempt,backlog:backlog.backlog});
 }catch{return out('HOLD_READ_FAILED');}
}
// Fixed GitHub host, generated endpoint allowlist, shared bounded read phase.
export function promotionGet(event,v,token,fetchImpl=globalThis.fetch){
 if(!valid(event)||!version(v)||typeof token!=='string'||!token||token.length>4096||/\s/.test(token)||typeof fetchImpl!=='function')throw Error('Invalid read transport');
 const run='actions/runs/'+event.runId,attempt=run+'/attempts/'+event.attempt;
 const paths=new Set(['branches/main','branches/mid-stable',run,attempt,attempt+'/jobs?per_page=100','git/commits/'+event.checkoutSha,'releases/latest','git/ref/tags/v'+v,'actions/runs?head_sha='+event.packageSha+'&per_page=100']);
 const issuePrefix='issues?state=open&sort=created&direction=asc&per_page=100&page=';
 for(let page=1;page<=11;page++)paths.add(issuePrefix+page);
 paths.add('git/ref/heads/main');paths.add('git/ref/heads/mid-stable');
 const signal=AbortSignal.timeout(60000);
 const commitPath='git/commits/'+event.checkoutSha;
 let stableCommit,treePath,identityBlobPath,identityTreeObserved=false;
 return async path=>{
  if(!paths.has(path))throw Error('Unexpected read endpoint');
  const url='https://api.github.com/repos/'+repo+'/'+path;
  const r=await fetchImpl(url,{method:'GET',redirect:'error',cache:'no-store',signal,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});
  try{
   if(r.status!==200||r.url!==url||r.redirected||!/^(application\/json|application\/vnd\.github\+json)(\s*;|$)/i.test(r.headers.get('content-type')||''))throw Error('Unexpected response');
   const next=/rel\s*=\s*"?next\b/i.test(r.headers.get('link')||'');
   if(next&&!path.startsWith(issuePrefix))throw Error('Unexpected pagination');
   const max=4*1024*1024,length=r.headers.get('content-length');
   if(length!==null&&(!/^\d+$/.test(length)||Number(length)>max))throw Error('Response too large');
   if(!r.body)throw Error('Missing response body');
   const reader=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let bytes=0,text='';
   try{while(true){const {done,value}=await reader.read();if(done)break;if(!(value instanceof Uint8Array))throw Error('Invalid chunk');bytes+=value.byteLength;if(bytes>max)throw Error('Response too large');text+=decoder.decode(value,{stream:true});}const parsed=JSON.parse(text+decoder.decode());if(next&&(!Array.isArray(parsed)||parsed.length!==100))throw Error('Inconsistent pagination');
    // Admit only the exact tree of the already pinned promoted commit and its
    // single canonical identity blob, not a general tree/blob GET capability.
    if(path===commitPath){
     if(parsed?.sha!==event.checkoutSha||!sha(parsed.tree?.sha)||!Array.isArray(parsed.parents)||parsed.parents.length!==1||parsed.parents[0]?.sha!==event.packageSha||(stableCommit&&stableCommit.tree.sha!==parsed.tree.sha))throw Error('Unexpected promoted commit');
     stableCommit=parsed;treePath='git/trees/'+parsed.tree.sha+'?recursive=1';paths.add(treePath);
    }else if(path===treePath){
     const entry=stableReleaseIdentityEntry(stableCommit,parsed),blobPath=entry?'git/blobs/'+entry.sha:null;
     if(identityTreeObserved&&identityBlobPath!==blobPath)throw Error('Promoted identity tree drift');
     identityTreeObserved=true;identityBlobPath=blobPath;
     if(blobPath)paths.add(blobPath);
    }
    return parsed;}
   finally{try{await reader.cancel();}catch{}reader.releaseLock();}
  }finally{if(!r.bodyUsed)try{await r.body?.cancel();}catch{}}
 };
}
async function main(){
 const {readFile}=await import('node:fs/promises');
 const {discoverBacklog}=await import('./release-train-plan.mjs');
 const [run,attempt,packageSha,checkoutSha]=process.argv.slice(2);
 if(!/^[1-9]\d*$/.test(run||'')||!/^[1-9]\d*$/.test(attempt||''))throw Error('Invalid event identity');
 const event={runId:Number(run),attempt:Number(attempt),packageSha,checkoutSha};
 const [pkg,baseline,contracts]=await Promise.all(['package.json','MID_BASELINE.json','contracts/index.json'].map(async p=>JSON.parse(await readFile(p,'utf8'))));
 const v=pkg.version;
 const sot=await readFile('MID_SOURCE_OF_TRUTH.md','utf8');
 if(!version(v)||v!==baseline.version||v!==baseline.releaseVersion||v!==contracts.releaseVersion||!sot.startsWith('# MID v'+v+' '))throw Error('Stable version mirrors disagree');
 const token=process.env.GITHUB_TOKEN;
 // Both discovery and final readback share the fixed GET transport/deadline.
 const get=promotionGet(event,v,token);
 const result=await observePromotionWakeup({event,stableVersion:v,get,discover:()=>discoverBacklog(repo,token,get)});
 process.stdout.write(JSON.stringify(result)+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(()=>{process.stdout.write(JSON.stringify(out('HOLD_RUNTIME_ERROR'))+'\n');process.exitCode=1;});
