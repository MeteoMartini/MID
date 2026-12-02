// Read-only evidence collection. Optional exact-job log capture; no writes, retry or release authority.
import {inspectRetryEvidence} from './release-self-heal-evidence.mjs';
import {inspectRunAttemptClock,canonicalRunTime} from './run-attempt-clock.mjs';
const repo='MeteoMartini/MID',repoId=1305110795,installerWorkflowId=315863138;
const api='https://api.github.com/repos/'+repo+'/';
const maxBytes=4*1024*1024;
const id=x=>Number.isSafeInteger(x)&&x>0;
const sha=x=>typeof x==='string'&&x.length===40&&/^[a-f0-9]{40}$/.test(x);
const stamp=x=>typeof x==='string'&&x.length===20&&canonicalRunTime(x);
const valid=(runId,attempt)=>id(runId)&&id(attempt)&&attempt<=10;
const result=(reason,metadata={})=>Object.freeze({reason,...metadata,retryAuthorized:false,writeAuthorized:false,releaseAuthorized:false,logCompletenessVerified:false});
const hold=reason=>result(reason,{metadataQualified:false});
const refPaths=['branches/main','branches/mid-stable'];
const paths=(runId,attempt)=>{const run='actions/runs/'+runId,original=run+'/attempts/'+attempt;return {run,original,jobs:original+'/jobs?per_page=100'};};
const identity=(r,runId,endpoint='root')=>r?.id===runId&&r.workflow_id===installerWorkflowId&&id(r.run_number)&&r.repository?.id===repoId&&r.repository.full_name===repo&&r.head_repository?.id===repoId&&r.head_repository.full_name===repo&&r.path==='.github/workflows/install-mid.yml'&&r.event==='workflow_dispatch'&&r.head_branch==='main'&&sha(r.head_sha)&&id(r.actor?.id)&&id(r.triggering_actor?.id)&&valid(runId,r.run_attempt)&&stamp(r.created_at)&&stamp(r.run_started_at)&&stamp(r.updated_at)&&r.created_at<=r.updated_at&&r.run_started_at<=r.updated_at&&(endpoint==='attempt'||r.created_at<=r.run_started_at);
// Root creation and attempt creation are different records. Keep stable
// identity separate, but fingerprint each endpoint completely on readback.
const lineage=r=>JSON.stringify([r.id,r.workflow_id,r.run_number,r.repository.id,r.head_repository.id,r.path,r.event,r.head_branch,r.head_sha,r.actor.id,r.check_suite_id]);
const attemptIdentity=r=>JSON.stringify([lineage(r),r.run_attempt,r.triggering_actor.id,r.status,r.conclusion,r.run_started_at]);
const fingerprint=r=>JSON.stringify([attemptIdentity(r),r.created_at,r.updated_at]);
const sameCurrentAttempt=(root,attempt)=>attemptIdentity(root)===attemptIdentity(attempt)&&inspectRunAttemptClock(root,attempt)!==null;
const historicalClock=(root,attempt)=>root.created_at<=attempt.created_at&&root.run_attempt>attempt.run_attempt&&attempt.run_started_at<=attempt.updated_at&&attempt.updated_at<=root.run_started_at;
const terminal=new Set(['success','failure','cancelled','skipped','timed_out','action_required','neutral','stale','startup_failure']);
const latestState=r=>r.status==='completed'?terminal.has(r.conclusion):['queued','in_progress','waiting','pending','requested'].includes(r.status)&&r.conclusion===null;
const same=(a,b)=>a.main===b.main&&a.stable===b.stable;
// A second complete, attempt-bound inventory prevents stale/mixed API observations.
// Compare exposed evidence only; step metadata does not prove command or log bytes.
function jobInventory(inventory,runId,attempt,head){
 const jobs=inventory?.jobs;
 if(!Array.isArray(jobs)||!id(inventory.total_count)||inventory.total_count>=100||jobs.length!==inventory.total_count)return {error:'INCOMPLETE_INVENTORY'};
 const stepOk=s=>id(s?.number)&&typeof s.name==='string'&&s.name.length>0&&s.name.length<=512&&s.status==='completed'&&terminal.has(s.conclusion);
 if(jobs.some(j=>!id(j?.id)||typeof j.name!=='string'||!j.name||j.name.length>512||j.run_id!==runId||j.run_attempt!==attempt||j.head_sha!==head||j.head_branch!=='main'||j.status!=='completed'||!terminal.has(j.conclusion)||!Array.isArray(j.steps)||j.steps.length>200||!j.steps.every(stepOk)||new Set(j.steps.map(s=>s.number)).size!==j.steps.length)||new Set(jobs.map(j=>j.id)).size!==jobs.length||new Set(jobs.map(j=>j.name)).size!==jobs.length)return {error:'JOB_IDENTITY_MISMATCH'};
 const evidence=jobs.map(j=>[j.id,j.name,j.run_id,j.run_attempt,j.head_sha,j.head_branch,j.status,j.conclusion,j.started_at??null,j.completed_at??null,j.steps.map(s=>[s.number,s.name,s.status,s.conclusion,s.started_at??null,s.completed_at??null]).sort((a,b)=>a[0]-b[0])]).sort((a,b)=>a[0]-b[0]);
 return {jobs,fingerprint:JSON.stringify(evidence)};
}

// The injected GET is an evidence source, not a proof of authentication.
// A successful snapshot is observational, not atomic and never a permit.
export async function collectReleaseRetrySnapshot({runId,attempt,get,captureFailureLog}={}){
 if(!valid(runId,attempt)||typeof get!=='function'||(captureFailureLog!==undefined&&typeof captureFailureLog!=='function'))return hold('INVALID_INPUT');
 const p=paths(runId,attempt);
 const refs=async()=>{const [m,s]=await Promise.all(refPaths.map(get));if(m?.name!=='main'||s?.name!=='mid-stable'||m.protected!==true||s.protected!==true||!sha(m.commit?.sha)||!sha(s.commit?.sha))throw Error('REF_UNVERIFIED');return {main:m.commit.sha,stable:s.commit.sha};};
 try{
  const [before,latestBefore]=await Promise.all([refs(),get(p.run)]);
  if(!identity(latestBefore,runId)||!latestState(latestBefore)||latestBefore.run_attempt<attempt)return hold('UNEXPECTED_LATEST');
  const latestFingerprint=fingerprint(latestBefore),latestLineage=lineage(latestBefore);
  const [original,inventory]=await Promise.all([get(p.original),get(p.jobs)]);
  if(!identity(original,runId,'attempt')||original.run_attempt!==attempt||original.status!=='completed'||original.conclusion!=='failure'||lineage(original)!==latestLineage)return hold('UNEXPECTED_ORIGINAL_ATTEMPT');
  if(latestBefore.run_attempt>attempt&&!historicalClock(latestBefore,original))return hold('UNEXPECTED_ORIGINAL_ATTEMPT');
  const originalFingerprint=fingerprint(original);
  const first=jobInventory(inventory,runId,attempt,original.head_sha);
  if(first.error)return hold(first.error);
  const jobs=first.jobs;
  // Only an exact, current, single pre-deploy failed job can reach log capture.
  // The readback below surrounds capture; neither a successful CLI exit nor two GET snapshots are a CAS.
  const input={repository:repo,expectedRunId:runId,expectedAttempt:attempt,before:original,after:original,refsBefore:before,refsAfter:before,inventory};
  let captured=null,logCaptureState='NOT_REQUESTED';
  if(captureFailureLog){
   logCaptureState='NOT_CURRENT_OR_UNQUALIFIED';
   if(attempt===1&&sameCurrentAttempt(latestBefore,original)&&before.main===original.head_sha&&before.main!==before.stable&&inspectRetryEvidence(input).reason==='LOG_PROVENANCE_MISSING'){
    const failed=jobs.find(j=>j.conclusion==='failure');
    const binding=Object.freeze({runId,attempt,jobId:failed.id,headSha:original.head_sha});
    try{
     const c=await captureFailureLog(binding);
     if(c?.runId===runId&&c.attempt===attempt&&c.jobId===failed.id&&c.headSha===original.head_sha&&c.exitCode===0&&c.signal===null&&c.stderr===''&&c.retrievalSucceeded===true&&c.complete===true&&typeof c.text==='string'&&c.text.trim()&&c.text.length<=8000000&&!c.text.includes('UNKNOWN STEP')){
      captured={...binding,retrievalSucceeded:true,complete:true,text:c.text};logCaptureState='CAPTURE_REPORTED_COMPLETE';
     }else logCaptureState='CAPTURE_UNQUALIFIED';
    }catch{logCaptureState='CAPTURE_FAILED';}
   }
  }
  const [after,latestAfter,originalAfter,inventoryAfter]=await Promise.all([refs(),get(p.run),get(p.original),get(p.jobs)]);
  const last=jobInventory(inventoryAfter,runId,attempt,original.head_sha);
  if(last.error||first.fingerprint!==last.fingerprint)return hold('JOB_INVENTORY_DRIFT');
  if(!same(before,after))return hold('REF_DRIFT');
  if(!identity(latestAfter,runId)||!identity(originalAfter,runId,'attempt')||latestFingerprint!==fingerprint(latestAfter)||originalFingerprint!==fingerprint(originalAfter))return hold('RUN_DRIFT');
  const historical=latestAfter.run_attempt!==attempt||latestAfter.status!=='completed'||latestAfter.conclusion!=='failure'||after.main!==original.head_sha||after.main===after.stable;
  if(latestAfter.run_attempt===attempt&&!sameCurrentAttempt(latestAfter,originalAfter))return hold('LATEST_ATTEMPT_MISMATCH');
  if(latestAfter.run_attempt>attempt&&!historicalClock(latestAfter,originalAfter))return hold('UNEXPECTED_ORIGINAL_ATTEMPT');
  const decision=captureFailureLog&&!historical?inspectRetryEvidence({...input,after:originalAfter,refsAfter:after,inventory:inventoryAfter,log:captured}):null;
  // Never emit raw logs or claim authenticated log completeness, even on a reported complete capture.
  return result(historical?'HISTORICAL_ONLY':'CURRENT_METADATA_ONLY',{metadataQualified:true,originalAttempt:attempt,latestAttempt:latestAfter.run_attempt,latestStatus:latestAfter.status,latestConclusion:latestAfter.conclusion,head:original.head_sha,refs:after,totalJobs:jobs.length,failed:jobs.filter(j=>j.conclusion==='failure'||j.conclusion==='cancelled').map(j=>({id:j.id,name:j.name,conclusion:j.conclusion})),...(captureFailureLog?{logCaptureState,decisionReason:decision?.reason??null,classification:decision?.classification??null,eligibleForReview:decision?.eligibleForReview===true}: {})});
 }catch{return hold('READ_FAILED');}
}

// Qualification of the real GitHub CLI argv, but no automatic live invocation.
// The caller supplies exec transport; no shell, stderr concatenation, retry or POST.
export function exactRetryLogCapture(exec){
 if(typeof exec!=='function')throw Error('Missing log transport');
 return async binding=>{
  if(!id(binding?.runId)||binding.attempt!==1||!id(binding.jobId)||!sha(binding.headSha))throw Error('Invalid log binding');
  const args=['run','view',String(binding.runId),'--repo','github.com/'+repo,'--attempt',String(binding.attempt),'--job',String(binding.jobId),'--log'];
  const r=await exec('gh',args,{timeout:15000,maxBuffer:8000000,encoding:'utf8',shell:false});
  // Successful CLI transport is not proof GitHub retained every log line.
  const complete=r?.status===0&&r.signal===null&&r.error==null&&r.stderr===''&&typeof r.stdout==='string'&&r.stdout.trim().length>0&&r.stdout.length<=8000000&&!r.stdout.includes('UNKNOWN STEP')&&!r.stdout.includes('\ufffd');
  return {...binding,exitCode:r?.status??null,signal:r?.signal??null,stderr:complete?'':'UNQUALIFIED',retrievalSucceeded:complete,complete,text:complete?r.stdout:''};
 };
}

// Fixed GitHub host, exact generated GET endpoints, no redirects or retries.
// The production caller must separately establish token scope and identity.
export async function collectLiveReleaseRetrySnapshot({runId,attempt,token,fetchImpl=globalThis.fetch,captureFailureLog}={}){
 if(!valid(runId,attempt)||typeof token!=='string'||!token||token.length>4096||/\s/.test(token)||typeof fetchImpl!=='function')return hold('INVALID_INPUT');
 const p=paths(runId,attempt),allowed=new Set([...refPaths,p.run,p.original,p.jobs]);
 const signal=AbortSignal.timeout(20000);
 const get=async path=>{
  if(!allowed.has(path))throw Error('UNEXPECTED_ENDPOINT');
  const url=api+path;
  const response=await fetchImpl(url,{method:'GET',redirect:'error',cache:'no-store',signal,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'}});
  try{
   if(response.status!==200||response.url!==url||response.redirected||!/^(application\/json|application\/vnd\.github\+json)(\s*;|$)/i.test(response.headers.get('content-type')||'')||/rel\s*=\s*"?next\b/i.test(response.headers.get('link')||''))throw Error('UNEXPECTED_RESPONSE');
   const length=response.headers.get('content-length');
   if(length!==null&&(!/^\d+$/.test(length)||Number(length)>maxBytes))throw Error('RESPONSE_TOO_LARGE');
   if(!response.body)throw Error('BODY_MISSING');
   const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let bytes=0,text='';
   try{
    while(true){const {done,value}=await reader.read();if(done)break;if(!(value instanceof Uint8Array))throw Error('INVALID_CHUNK');bytes+=value.byteLength;if(bytes>maxBytes)throw Error('RESPONSE_TOO_LARGE');text+=decoder.decode(value,{stream:true});}
    text+=decoder.decode();return JSON.parse(text);
   }finally{try{await reader.cancel();}catch{}reader.releaseLock();}
  }finally{if(!response.bodyUsed)try{await response.body?.cancel();}catch{}}
 };
 return collectReleaseRetrySnapshot({runId,attempt,get,captureFailureLog});
}
