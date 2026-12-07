// Read-only single-run conflict evidence. Never a replacement for the global Idle gate.
const repo='MeteoMartini/MID',repoId=1305110795;
const observerBlob='de9b83b0e95da7e992ddb5370bf68a39030426f1',rucBlob='1e9a99cdfa0179819b0643e3f938219aa5dd396f',rucTree='0442ae34497d7845c389ff1fc99d584bf39c34b7';
const observerPath='.github/workflows/mid-ruc-availability-observer.yml';
const rucPath='.github/workflows/mid-ruc-preprocess.yml';
const active=new Set(['queued','pending','waiting','requested','startup','in_progress']);
const terminal=new Set(['success','failure','cancelled','skipped','timed_out','action_required','neutral','stale','startup_failure']);
const rucJobs=new Set(['calculate','prepare','Live-Refs vor Vollstand prüfen','MID + RUC kostenfrei auf GitHub Pages veröffentlichen','diagnostics','Native Fast Lane unabhängig von EPS qualifizieren','Aktuelle Stable-Site und geprüfte Fast Lane für Pages vorbereiten','Live-Refs vor Fast Lane prüfen','Unabhängige Fast Lane geschützt auf Pages veröffentlichen']);
const publishJobs=new Set(['MID + RUC kostenfrei auf GitHub Pages veröffentlichen','Unabhängige Fast Lane geschützt auf Pages veröffentlichen']);
const id=x=>Number.isSafeInteger(x)&&x>0;
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const stamp=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(Date.parse(x)).toISOString()===x.slice(0,-1)+'.000Z';
const sameRepo=x=>x?.id===repoId&&x.full_name===repo;
const status=x=>active.has(x?.status)?x.conclusion===null:x?.status==='completed'&&terminal.has(x.conclusion);
const runOk=r=>id(r?.id)&&id(r.workflow_id)&&id(r.run_attempt)&&sha(r.head_sha)&&stamp(r.updated_at)&&sameRepo(r.repository)&&sameRepo(r.head_repository)&&r.head_branch==='main'&&typeof r.path==='string'&&typeof r.event==='string'&&status(r);
const fingerprint=r=>JSON.stringify([r.id,r.workflow_id,r.path,r.event,r.head_branch,r.head_sha,r.run_attempt,r.updated_at,r.status,r.conclusion]);
const refsOk=r=>r?.main?.name==='main'&&r.stable?.name==='mid-stable'&&r.main.protected===true&&r.stable.protected===true&&sha(r.main.commit?.sha)&&r.stable.commit?.sha===r.main.commit.sha;
const result=(state,extra={})=>({schema:'mid.release-resource-observation.v1',state,...extra,holdsCurrentIdleGate:true,readyAuthorized:false,writeAuthorized:false,releaseAuthorized:false});
// Source metadata must be independently read at the exact head; matching blob/tree is static evidence only.
export function observeReleaseResource(input){
 const {before,after,refsBefore,refsAfter,inventory,source}=input??{};
 if(!refsOk(refsBefore)||!refsOk(refsAfter)||refsBefore.main.commit.sha!==refsAfter.main.commit.sha)return result('HOLD_PROFILE_OR_REF_DRIFT');
 if(!runOk(before)||!runOk(after)||fingerprint(before)!==fingerprint(after))return result('HOLD_RUN_IDENTITY_OR_DRIFT');
 if(before.head_sha!==refsBefore.main.commit.sha)return result('HOLD_PROFILE_OR_REF_DRIFT');
 const jobs=inventory?.jobs;
 if(!Array.isArray(jobs)||!Number.isSafeInteger(inventory.total_count)||inventory.total_count<0||inventory.total_count>=100||jobs.length!==inventory.total_count||!jobs.length)return result('HOLD_JOB_INVENTORY');
 if(jobs.some(j=>!id(j?.id)||j.run_id!==before.id||j.run_attempt!==before.run_attempt||j.head_sha!==before.head_sha||typeof j.name!=='string'||!status(j)||!Array.isArray(j.steps))||new Set(jobs.map(j=>j.id)).size!==jobs.length||new Set(jobs.map(j=>j.name)).size!==jobs.length)return result('HOLD_JOB_IDENTITY');
 const info={runId:before.id,attempt:before.run_attempt,head:before.head_sha,jobCount:jobs.length};
 const pinned=blob=>source?.head===before.head_sha&&source.workflowPath===before.path&&source.workflowBlob===blob&&source.rucTree===rucTree;
 if(before.workflow_id===403017707&&before.path===observerPath&&['schedule','workflow_run','workflow_dispatch'].includes(before.event)){
  if(!pinned(observerBlob))return result('HOLD_SOURCE_PROFILE_CHANGED',info);
  if(jobs.length!==1||jobs[0].name!=='observe')return result('HOLD_UNKNOWN_TOPOLOGY',info);
  if(before.status==='completed'&&jobs[0].status!=='completed')return result('HOLD_JOB_IDENTITY',info);
  return result('OBSERVER_STATIC_PROFILE_RUNTIME_UNPROVEN',{...info,runStatus:before.status,declaredProductionWrites:[],artifactWritePossible:true,mutableCheckout:true});
 }
 if(before.workflow_id===345121594&&before.path===rucPath&&['schedule','workflow_dispatch'].includes(before.event)){
  if(!pinned(rucBlob))return result('HOLD_SOURCE_PROFILE_CHANGED',info);
  if(jobs.some(j=>!rucJobs.has(j.name)))return result('HOLD_UNKNOWN_TOPOLOGY',info);
  if(before.status==='completed')return result('HOLD_TERMINAL_NOT_ADMISSION_EVIDENCE',info);
  const publishing=jobs.some(j=>publishJobs.has(j.name)&&active.has(j.status));
  return result(publishing?'HOLD_PAGES_WRITE_ACTIVE':'HOLD_PAGES_FUTURE_WRITE',{...info,resources:['mid-pages'],publishing});
 }
 return result('HOLD_UNKNOWN_WORKFLOW',info);
}
