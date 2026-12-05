// Read-only evidence for the existing MID broker; no lease acquisition or mutation.
// A GET snapshot is not a CAS. Full Source/Installer/Review gates remain mandatory.
import {inspectRunAttemptClock} from './run-attempt-clock.mjs';
const repo='MeteoMartini/MID',repoId=1305110795;
const root='https://api.github.com/repos/'+repo;
const groupName='mid-agent-source-release';
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const id=x=>Number.isSafeInteger(x)&&x>0;
const version=x=>typeof x==='string'&&/^0(?:\.(?:0|[1-9]\d*)){3}$/.test(x)&&x.split('.').map(Number).every(Number.isSafeInteger);
const time=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(Date.parse(x)).toISOString()===x.slice(0,-1)+'.000Z';
const sameRepo=x=>x?.id===repoId&&x.full_name===repo;
const identity=(r,workflow,path,event,head)=>id(r?.id)&&id(r.run_attempt)&&r.workflow_id===workflow&&r.path===path&&r.event===event&&r.head_branch==='main'&&r.head_sha===head&&sameRepo(r.repository)&&sameRepo(r.head_repository)&&time(r.created_at)&&time(r.updated_at)&&r.created_at<=r.updated_at;
const commonRunFields=r=>[r.id,r.workflow_id,r.path,r.event,r.head_branch,r.head_sha,r.run_attempt,r.repository.id,r.head_repository.id,r.status,r.conclusion,r.run_started_at,r.check_suite_id,r.actor?.id,r.triggering_actor?.id];
const runFp=r=>JSON.stringify([...commonRunFields(r),r.created_at,r.updated_at]);
const refs=(r,head)=>r?.main?.name==='main'&&r.stable?.name==='mid-stable'&&r.main.protected===true&&r.stable.protected===true&&r.main.commit?.sha===head&&r.stable.commit?.sha===head;
const output=(state,extra={})=>Object.freeze({schema:'mid.release-reservation-observation.v1',state,...extra,holdsCurrentIdleGate:true,leaseAcquired:false,readyAuthorized:false,mergeAuthorized:false,retryAuthorized:false,writeAuthorized:false,releaseAuthorized:false});
const catalogName='SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren';
const finalizerName='Erfolgreichen Pages-/Worker-Release finalisieren';
// One catalogue identity contract across all read-only observations and the premerge guard.
export const publishedCatalogue=(r,t,head,v)=>id(r?.id)&&time(r.published_at)&&r.tag_name==='v'+v&&r.target_commitish===head&&r.draft===false&&r.prerelease===false&&t?.ref==='refs/tags/v'+v&&t.object?.type==='commit'&&t.object.sha===head;
export function samePublishedCatalogue(before,after,head,v){
 const fingerprint=r=>JSON.stringify([r.id,r.tag_name,r.target_commitish,r.draft,r.prerelease,r.published_at]);
 return publishedCatalogue(before?.release,before?.tag,head,v)&&publishedCatalogue(after?.release,after?.tag,head,v)&&fingerprint(before.release)===fingerprint(after.release);
}
// Deliberately narrow: only predecessor closure observations, not the full gate profile.
// Use existing release-chain-integrity for the complete independently verified chain.
export function observePredecessorClosure(e){
 if(!sha(e?.baseSha)||!version(e.version))return output('HOLD_INVALID_INPUT');
 const h=e.baseSha,v=e.version,b=e.before,a=e.after;
 if(!refs(b?.refs,h)||!refs(a?.refs,h))return output('HOLD_RELEASE_REF_DRIFT');
 if(!samePublishedCatalogue(b,a,h,v))return output('HOLD_CATALOG_NOT_CONFIRMED');
 const c=e.stableCommit;
 if(c?.sha!==h||!Array.isArray(c.parents)||c.parents.length!==1||!sha(c.parents[0]?.sha)||c.parents[0].sha===h)return output('HOLD_PACKAGE_LINEAGE');
 const packageSha=c.parents[0].sha;
 if(!sameCompletedInstallerRun(b.installer,a.installer,packageSha)||!sameCompletedInstallerAttempt(b.installer,e.installerAttempt,packageSha))return output('HOLD_INSTALLER_ATTEMPT');
 const r=b.installer,inv=e.installerJobs,j=inv?.jobs;
 if(!Array.isArray(j)||!id(inv.total_count)||inv.total_count>=100||j.length!==inv.total_count||j.some(x=>!id(x?.id)||x.run_id!==r.id||x.run_attempt!==r.run_attempt||x.head_sha!==packageSha||x.status!=='completed'||typeof x.name!=='string')||new Set(j.map(x=>x.id)).size!==j.length||new Set(j.map(x=>x.name)).size!==j.length)return output('HOLD_INSTALLER_INVENTORY');
 if([catalogName,finalizerName].some(name=>j.find(x=>x.name===name)?.conclusion!=='success'))return output('HOLD_CATALOG_OR_FINALIZER_JOB');
 return output('PREDECESSOR_CATALOG_CLOSURE_OBSERVED',{baseSha:h,version:v,packageSha,installerRunId:r.id,installerAttempt:r.run_attempt,jobCount:j.length});
}
function membership(g,self){
 if(g?.group_name!==groupName||g.group_url!==root+'/actions/concurrency_groups/'+groupName||!Array.isArray(g.group_members)||!id(g.total_count)||g.total_count>101||g.group_members.length!==g.total_count)return null;
 const seen=new Set(),entries=[];
 for(const m of g.group_members){
  if(!id(m?.run_id)||seen.has(m.run_id)||m.run_url!==root+'/actions/runs/'+m.run_id||!['in_progress','pending'].includes(m.status)||(m.job_id!=null&&(!id(m.job_id)||m.job_url!==root+'/actions/jobs/'+m.job_id)))return null;
  seen.add(m.run_id);entries.push([m.run_id,m.job_id??null,m.status]);
 }
 const running=entries.filter(x=>x[2]==='in_progress');
 if(running.length!==1||running[0][0]!==self||running[0][1]!==null)return null;
 return JSON.stringify(entries.sort((a,b)=>a[0]-b[0]));
}
export function observeBrokerReservation(e){
 const closure=observePredecessorClosure(e);
 if(closure.state!=='PREDECESSOR_CATALOG_CLOSURE_OBSERVED')return closure;
 const b=e.before,a=e.after,head=e.baseSha;
 const brokerOk=r=>identity(r,358777143,'.github/workflows/agent-source-release.yml','workflow_run',head)&&r.run_attempt===1&&r.status==='in_progress'&&r.conclusion===null&&r.id===e.brokerRunId;
 if(!id(e.brokerRunId)||!brokerOk(b.broker)||!brokerOk(a.broker)||runFp(b.broker)!==runFp(a.broker)||e.brokerRunId===closure.installerRunId)return output('HOLD_BROKER_IDENTITY',{predecessor:closure});
 const first=membership(b.group,e.brokerRunId),last=membership(a.group,e.brokerRunId);
 if(first===null||last===null)return output('HOLD_NATIVE_LOCK_UNVERIFIED',{predecessor:closure});
 if(first!==last)return output('HOLD_NATIVE_LOCK_DRIFT',{predecessor:closure});
 return output('BROKER_LOCK_AND_CATALOG_OBSERVED_NO_ADMISSION',{predecessor:closure,brokerRunId:e.brokerRunId});
}

// Shared strict inventory selection for predecessor, broker and promotion wakeup.
export function sameCompletedInstallerRun(a,b,packageSha){
 const valid=r=>identity(r,315863138,'.github/workflows/install-mid.yml','workflow_dispatch',packageSha)&&r.status==='completed'&&r.conclusion==='success';
 return valid(a)&&valid(b)&&runFp(a)===runFp(b);
}
// Compare cross-endpoint identity separately from per-record clocks.
export function sameCompletedInstallerAttempt(run,attempt,packageSha){
 const valid=r=>identity(r,315863138,'.github/workflows/install-mid.yml','workflow_dispatch',packageSha)&&r.status==='completed'&&r.conclusion==='success';
 return valid(run)&&valid(attempt)&&JSON.stringify(commonRunFields(run))===JSON.stringify(commonRunFields(attempt))&&inspectRunAttemptClock(run,attempt)!==null;
}
export function selectUniqueCompletedInstaller(inventory,packageSha){
 const runs=inventory?.workflow_runs;
 if(!Array.isArray(runs)||!id(inventory.total_count)||inventory.total_count>=100||runs.length!==inventory.total_count||runs.some(r=>!id(r?.id)||r.head_sha!==packageSha)||new Set(runs.map(r=>r.id)).size!==runs.length)return null;
 // Ignore unrelated runs, but never a second or mismatched Installer.
 const candidates=runs.filter(r=>r.workflow_id===315863138||r.path==='.github/workflows/install-mid.yml');
 if(candidates.some(r=>r.workflow_id!==315863138||r.path!=='.github/workflows/install-mid.yml'||(r.event!=='workflow_dispatch'&&!(r.event==='push'&&r.status==='completed'&&r.conclusion==='skipped'))))return null;
 const dispatches=candidates.filter(r=>r.event==='workflow_dispatch');
 if(dispatches.length!==1)return null;
 const r=dispatches[0];
 return identity(r,315863138,'.github/workflows/install-mid.yml','workflow_dispatch',packageSha)&&r.status==='completed'&&r.conclusion==='success'?r:null;
}

/** Check predecessor closure under the existing native release lock.
 * A successful observation is a necessary condition, not a merge permit.
 * Never wait under this lock for a queued catalogue job.
 */
export async function collectClosedPredecessor({baseSha,version:v,get,inspectInstaller}={}){
 if(!sha(baseSha)||!version(v)||typeof get!=='function'||typeof inspectInstaller!=='function')return output('HOLD_INVALID_INPUT');
 const tagPath='git/ref/tags/v'+v;
 const snapshot=async()=>{const [main,stable,release,tag]=await Promise.all(['branches/main','branches/mid-stable','releases/latest',tagPath].map(get));return {refs:{main,stable},release,tag};};
 try{
  const before=await snapshot();
  if(!refs(before.refs,baseSha))return output('HOLD_RELEASE_REF_DRIFT');
  if(!publishedCatalogue(before.release,before.tag,baseSha,v))return output('HOLD_CATALOG_NOT_CONFIRMED');
  const stableCommit=await get('git/commits/'+baseSha);
  if(stableCommit?.sha!==baseSha||!Array.isArray(stableCommit.parents)||stableCommit.parents.length!==1||!sha(stableCommit.parents[0]?.sha)||stableCommit.parents[0].sha===baseSha)return output('HOLD_PACKAGE_LINEAGE');
  const packageSha=stableCommit.parents[0].sha;
  const inventoryPath='actions/runs?head_sha='+packageSha+'&per_page=100';
  const first=selectUniqueCompletedInstaller(await get(inventoryPath),packageSha);
  if(!first)return output('HOLD_INSTALLER_INVENTORY');
  const runPath='actions/runs/'+first.id,attemptPath=runPath+'/attempts/'+first.run_attempt;
  const [installer,installerAttempt,installerJobs]=await Promise.all([runPath,attemptPath,attemptPath+'/jobs?per_page=100'].map(get));
  const closure=observePredecessorClosure({baseSha,version:v,before:{...before,installer:first},after:{...before,installer},stableCommit,installerAttempt,installerJobs});
  if(closure.state!=='PREDECESSOR_CATALOG_CLOSURE_OBSERVED')return closure;
  let gates;
  try{gates=inspectInstaller(installerAttempt,installerJobs,{version:v});}catch{return output('HOLD_INSTALLER_GATES_UNVERIFIED');}
  if(gates?.releaseAuthorized!==false||gates.jobCount!==installerJobs.total_count||![1,2,3].includes(gates.pagesAttempt))return output('HOLD_INSTALLER_GATES_UNVERIFIED');
  const [lastInventory,latest,after,lastAttempt]=await Promise.all([get(inventoryPath),get(runPath),snapshot(),get(attemptPath)]);
  if(!sameCompletedInstallerRun(installerAttempt,lastAttempt,packageSha))return output('HOLD_INSTALLER_ATTEMPT');
  const last=selectUniqueCompletedInstaller(lastInventory,packageSha);
  if(!sameCompletedInstallerRun(first,last,packageSha))return output('HOLD_INSTALLER_INVENTORY_DRIFT');
  const final=observePredecessorClosure({baseSha,version:v,before:{...before,installer},after:{...after,installer:latest},stableCommit,installerAttempt,installerJobs});
  return final.state==='PREDECESSOR_CATALOG_CLOSURE_OBSERVED'?output(final.state,{...final,pagesAttempt:gates.pagesAttempt}):final;
 }catch{return output('HOLD_READ_FAILED');}
}
