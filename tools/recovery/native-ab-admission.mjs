// Owner-protected, read-only recovery collector; no candidate response rewriting.
// Mirrored from reviewed Source f7eec86b2e29dcd397d34b54a39a0682c4b203ae.
// Only native attempt chronology differs from that Source collector.
import {execFileSync} from 'node:child_process';
const REPO='MeteoMartini/MID',RID=1305110795;
const PILOT='.github/workflows/build-parity-qualification.yml';
const SHA=/^[a-f0-9]{40}$/;
const valid=x=>typeof x==='string'&&SHA.test(x);
const positive=n=>Number.isSafeInteger(n)&&n>0;
const own=x=>x?.id===RID&&x.full_name===REPO;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error('MID_RECOVERY_NATIVE_AB_'+s);};
function nativeTime(x){
 if(typeof x!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(x))fail('RUN_TIME');
 const t=Date.parse(x);if(!Number.isFinite(t)||new Date(t).toISOString()!==x.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z'))fail('RUN_TIME');return t;
}
function validateSnapshot(s,recovery=null){
 const p=s?.scope;
 if(s?.schema!=='mid.merge-outcome-snapshot.v1'||p?.schema!=='mid.merge-outcome-scope.v1'||!positive(p.number)||![p.headSha,p.baseSha,p.workflowSha,s.syntheticSha,s.treeSha,s.stableSha].every(valid)||p.headSha===p.baseSha||p.workflowSha!==p.baseSha||(s.stableSha!==p.baseSha&&!(recovery?.schema==='mid.native-repair-admission.v1'&&recovery.main===p.baseSha&&recovery.stable===s.stableSha&&recovery.head===p.headSha&&recovery.synthetic===s.syntheticSha&&recovery.qualificationOnly===true&&recovery.releaseAuthorized===false&&recovery.writeAuthorized===false))||typeof p.branch!=='string'||!/^(codex|chatgpt|claude)\/[^/]+(?:\/[^/]+)*$/.test(p.branch)||!positive(p.botRunId)||!positive(p.botAttempt))fail('SNAPSHOT');
}
function runInventory(list,head){
 if(!positive(list?.total_count)||list.total_count>=100||!Array.isArray(list.workflow_runs)||list.workflow_runs.length!==list.total_count||new Set(list.workflow_runs.map(r=>r?.id)).size!==list.total_count||list.workflow_runs.some(r=>!positive(r?.id)||r.head_sha!==head))fail('RUN_INVENTORY');
 return [...list.workflow_runs].sort((a,b)=>a.id-b.id).map(r=>({id:r.id,workflow:r.workflow_id,path:r.path,head:r.head_sha,event:r.event,attempt:r.run_attempt,...(r.path===PILOT||r.workflow_id===401926482?{status:r.status,conclusion:r.conclusion}:{})}));
}
export function validateRecoveryABRunPR(run,s,now,globalRun=null){
 const p=run?.pull_requests?.[0],scope=s.scope;
 if(run.pull_requests?.length!==1||p.number!==scope.number||run.head_branch!==scope.branch||p.head?.sha!==scope.headSha||p.head?.ref!==scope.branch||p.head?.repo?.id!==RID||p.base?.sha!==scope.baseSha||p.base?.ref!=='main'||p.base?.repo?.id!==RID||!own(run.repository)||!own(run.head_repository))fail('RUN_PR');
 const a=nativeTime(run.created_at),b=nativeTime(run.run_started_at),c=nativeTime(run.updated_at);
 if(globalRun){
  // The attempt endpoint creates its secondary record independently of the
  // run start. GitHub may publish created_at after run_started_at. updated_at
  // timestamps belong to the independently updated endpoint records, not one
  // shared completion clock. Bind identity/start exactly and validate each
  // record's chronology; the complete records are still double-read below.
  const identity=r=>[r.id,r.run_number,r.run_attempt,r.workflow_id,r.path,r.event,r.name,r.status,r.conclusion,r.head_sha,r.head_branch,r.repository?.id,r.repository?.full_name,r.head_repository?.id,r.head_repository?.full_name];
  if(!same(identity(run),identity(globalRun)))fail('ATTEMPT_DRIFT');
  if(run.run_started_at!==globalRun.run_started_at||a<nativeTime(globalRun.created_at)||a>nativeTime(globalRun.updated_at)||a>c||b>c||c>now)fail('ATTEMPT_TIME');
 }else if(a>b||b>c||c>now)fail('RUN_TIME');
}
export async function collectOwnerPremergeABAdmission({snapshot,root,get,download,invoke=execFileSync,now=Date.now(),stage='pre_merge',nativeRecovery=false,dependencies}){
 const {qualifyNativeRepair,inspectABTriggerFiles,selectABRun,inspectABRun,inspectSupersededABJobs,collectVerifiedABPayload}=dependencies;
 if(typeof nativeRecovery!=='boolean')fail('RECOVERY_MODE');
 const recovery=nativeRecovery?await qualifyNativeRepair({get,head:snapshot?.scope?.headSha,synthetic:snapshot?.syntheticSha,prNumber:snapshot?.scope?.number,event:'pull_request'}):null;
 validateSnapshot(snapshot,recovery);
 if(!['pre_ready','pre_merge'].includes(stage)||!Number.isSafeInteger(now)||now<1||typeof get!=='function'||typeof download!=='function')fail('INPUT');
 const s=snapshot.scope,prPath='pulls/'+s.number,runPath='actions/runs?head_sha='+s.headSha+'&per_page=100';
 const observe=async()=>{
  const [pr,main,stable]=await Promise.all([get(prPath),get('branches/main'),get('branches/mid-stable')]);
  if(!positive(pr?.id)||pr.number!==s.number||pr.state!=='open'||pr.merged!==false||pr.draft!==(stage==='pre_ready')||pr.head?.sha!==s.headSha||pr.head?.ref!==s.branch||pr.base?.sha!==s.baseSha||pr.base?.ref!=='main'||!own(pr.head?.repo)||!own(pr.base?.repo)||pr.merge_commit_sha!==snapshot.syntheticSha||main?.protected!==true||stable?.protected!==true||main.commit?.sha!==s.baseSha||stable.commit?.sha!==snapshot.stableSha||!positive(pr.changed_files)||pr.changed_files>300)fail('PR_OR_REF');
  const synthetic=await get('git/commits/'+snapshot.syntheticSha);
  if(synthetic?.sha!==snapshot.syntheticSha||synthetic.tree?.sha!==snapshot.treeSha||!same(synthetic.parents?.map(p=>p.sha),[s.baseSha,s.headSha]))fail('SYNTHETIC');
  const files=[];
  for(let page=1;page<=Math.ceil(pr.changed_files/100);page++){
   const batch=await get(prPath+'/files?per_page=100&page='+page);
   if(!Array.isArray(batch)||batch.length!==Math.min(100,pr.changed_files-(page-1)*100))fail('FILE_PAGE');
   files.push(...batch);
  }
  const matchedPaths=inspectABTriggerFiles(files,pr.changed_files);
  const list=await get(runPath),inventory=runInventory(list,s.headSha);
  return {prId:pr.id,files:files.map(f=>({filename:f.filename,previous_filename:f.previous_filename,status:f.status,sha:f.sha})).sort((a,b)=>a.filename.localeCompare(b.filename)),matchedPaths,inventory,list};
 };
 const first=await observe();
 const workflow=await get('actions/workflows/build-parity-qualification.yml');
 if(workflow?.id!==401926482||workflow.path!==PILOT||workflow.state!=='active')fail('WORKFLOW');
 const matches=first.list.workflow_runs.filter(r=>r.path===PILOT||r.workflow_id===workflow.id);
 let result;
 if(matches.length===0){
  if(first.matchedPaths.length)fail('REQUIRED_RUN_MISSING');
  result={applicable:false,matchedPaths:[],observedRunIds:first.inventory.map(r=>r.id)};
 }else{
  for(const r of matches)validateRecoveryABRunPR(r,snapshot,now);
  const expected={headSha:s.headSha,prNumber:s.number,workflowId:workflow.id};
  const chosen=selectABRun(matches,expected),id=chosen.latest.id,attempt=chosen.latest.run_attempt;
  const readAB=async()=>{
   const [run,nativeAttempt,jobs,artifacts]=await Promise.all([get('actions/runs/'+id),get('actions/runs/'+id+'/attempts/'+attempt),get('actions/runs/'+id+'/attempts/'+attempt+'/jobs?per_page=100'),get('actions/runs/'+id+'/artifacts?per_page=100')]);
   for(const r of [run,nativeAttempt]){validateRecoveryABRunPR(r,snapshot,now,r===nativeAttempt?run:null);inspectABRun(r,jobs,artifacts,expected);if(r.id!==id||r.run_attempt!==attempt)fail('ATTEMPT_DRIFT');}
   const superseded=[];
   for(const old of chosen.superseded){
    const r=await get('actions/runs/'+old.id),j=await get('actions/runs/'+old.id+'/attempts/'+old.run_attempt+'/jobs?per_page=100');
    validateRecoveryABRunPR(r,snapshot,now);selectABRun([r,run],expected);
    if(r.id!==old.id||r.run_attempt!==old.run_attempt||r.run_number!==old.run_number)fail('SUPERSEDED_DRIFT');
    superseded.push({runId:r.id,attempt:r.run_attempt,jobs:inspectSupersededABJobs(r,j)});
   }
   return {run,attempt:nativeAttempt,jobs,artifacts,selected:inspectABRun(run,jobs,artifacts,expected),superseded};
  };
  const before=await readAB();
  const payload=await collectVerifiedABPayload({before,request:{sourceSha:s.headSha,originalBaseSha:s.baseSha},root,get,download,invoke,producerCodeSha:s.headSha,expectedSyntheticTree:snapshot.treeSha});
  if(payload.synthetic.sha!==snapshot.syntheticSha)fail('SYNTHETIC_DRIFT');
  const after=await readAB();if(!same(before,after))fail('AB_DRIFT');
  result={applicable:true,matchedPaths:first.matchedPaths,runId:id,attempt,version:payload.sourceRelease.version,sourceTree:payload.synthetic.tree.sha,observedArtifacts:before.selected,supersededRuns:before.superseded,ab:payload.ab,exactPayloadBytesVerified:true};
 }
 if(nativeRecovery){const finalRecovery=await qualifyNativeRepair({get,head:snapshot.scope.headSha,synthetic:snapshot.syntheticSha,prNumber:snapshot.scope.number,event:'pull_request'});if(!same(recovery,finalRecovery))fail('RECOVERY_DRIFT');}
 const last=await observe();
 const facts=({list,...identity})=>identity;
 if(!same(facts(first),facts(last))||!same(workflow,await get('actions/workflows/build-parity-qualification.yml')))fail('FINAL_DRIFT');
 return {schema:'mid.premerge-ab-admission.v1',repository:REPO,repositoryId:RID,stage,snapshot,...result,releaseAuthorized:false,reuseAuthorized:false};
}
export const ownerABFailureCodes=new Set(['MID_RECOVERY_NATIVE_AB', 'MID_RECOVERY_NATIVE_AB_AB_DRIFT', 'MID_RECOVERY_NATIVE_AB_ATTEMPT_DRIFT', 'MID_RECOVERY_NATIVE_AB_ATTEMPT_TIME', 'MID_RECOVERY_NATIVE_AB_FILE_PAGE', 'MID_RECOVERY_NATIVE_AB_FINAL_DRIFT', 'MID_RECOVERY_NATIVE_AB_INPUT', 'MID_RECOVERY_NATIVE_AB_PR_OR_REF', 'MID_RECOVERY_NATIVE_AB_RECOVERY_DRIFT', 'MID_RECOVERY_NATIVE_AB_RECOVERY_MODE', 'MID_RECOVERY_NATIVE_AB_REQUIRED_RUN_MISSING', 'MID_RECOVERY_NATIVE_AB_RUN_INVENTORY', 'MID_RECOVERY_NATIVE_AB_RUN_PR', 'MID_RECOVERY_NATIVE_AB_RUN_TIME', 'MID_RECOVERY_NATIVE_AB_SNAPSHOT', 'MID_RECOVERY_NATIVE_AB_SUPERSEDED_DRIFT', 'MID_RECOVERY_NATIVE_AB_SYNTHETIC', 'MID_RECOVERY_NATIVE_AB_SYNTHETIC_DRIFT', 'MID_RECOVERY_NATIVE_AB_WORKFLOW']);
