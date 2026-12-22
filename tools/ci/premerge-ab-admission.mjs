#!/usr/bin/env node
import {qualifyNativeRepair} from './native-repair-admission.mjs';
import {assertSelectedSource} from './publisher-gate-fanin.mjs';
// Read-only admission before the existing Source merge reservation. No claims,
// dispatches, candidate execution, reruns or independent release authority.
import {execFileSync} from 'node:child_process';
import {inspectABTriggerFiles,selectABRun,inspectABRun,inspectSupersededABJobs,collectVerifiedABPayload} from './protected-build-ab.mjs';
const REPO='MeteoMartini/MID',RID=1305110795;
const PILOT='.github/workflows/build-parity-qualification.yml';
const SHA=/^[a-f0-9]{40}$/;
const valid=x=>typeof x==='string'&&SHA.test(x);
const positive=n=>Number.isSafeInteger(n)&&n>0;
const own=x=>x?.id===RID&&x.full_name===REPO;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error('MID_PREMERGE_AB_'+s);};
function nativeTime(x){
 if(typeof x!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(x))fail('RUN_TIME');
 const t=Date.parse(x);if(!Number.isFinite(t)||new Date(t).toISOString()!==x.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z'))fail('RUN_TIME');return t;
}
function validateSnapshot(s,recovery=null){
 const p=s?.scope;
 if(s?.schema!=='mid.merge-outcome-snapshot.v1'||p?.schema!=='mid.merge-outcome-scope.v1'||!positive(p.number)||![p.headSha,p.baseSha,p.workflowSha,s.syntheticSha,s.treeSha,s.stableSha].every(valid)||p.headSha===p.baseSha||p.workflowSha!==p.baseSha||(s.stableSha!==p.baseSha&&!(recovery?.schema==='mid.native-repair-admission.v1'&&recovery.main===p.baseSha&&recovery.stable===s.stableSha&&recovery.head===p.headSha&&recovery.synthetic===s.syntheticSha&&recovery.qualificationOnly===true&&recovery.releaseAuthorized===false&&recovery.writeAuthorized===false))||typeof p.branch!=='string'||!/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/.test(p.branch)||!positive(p.botRunId)||!positive(p.botAttempt))fail('SNAPSHOT');
}
function runInventory(list,head){
 if(!positive(list?.total_count)||list.total_count>=100||!Array.isArray(list.workflow_runs)||list.workflow_runs.length!==list.total_count||new Set(list.workflow_runs.map(r=>r?.id)).size!==list.total_count||list.workflow_runs.some(r=>!positive(r?.id)||r.head_sha!==head))fail('RUN_INVENTORY');
 return [...list.workflow_runs].sort((a,b)=>a.id-b.id).map(r=>({id:r.id,workflow:r.workflow_id,path:r.path,head:r.head_sha,event:r.event,attempt:r.run_attempt,...(r.path===PILOT||r.workflow_id===401926482?{status:r.status,conclusion:r.conclusion}:{})}));
}
function validateRunPR(run,s,now,globalRun=null){
 const p=run?.pull_requests?.[0],scope=s.scope;
 if(run.pull_requests?.length!==1||p.number!==scope.number||run.head_branch!==scope.branch||p.head?.sha!==scope.headSha||p.head?.ref!==scope.branch||p.head?.repo?.id!==RID||p.base?.sha!==scope.baseSha||p.base?.ref!=='main'||p.base?.repo?.id!==RID||!own(run.repository)||!own(run.head_repository))fail('RUN_PR');
 const a=nativeTime(run.created_at),b=nativeTime(run.run_started_at),c=nativeTime(run.updated_at);
 if(globalRun){
  // The attempt endpoint creates its secondary record independently of the
  // run start. GitHub publishes created_at and updated_at independently for
  // each record; bind the exact run/start and validate each original interval.
  // updated_at is metadata bookkeeping, not a second execution identity.
  // Preserve the inherited upper bound on creation without equating updates.
  const identity=r=>[r.id,r.run_number,r.run_attempt,r.workflow_id,r.path,r.event,r.name,r.status,r.conclusion,r.head_sha,r.head_branch,r.repository?.id,r.repository?.full_name,r.head_repository?.id,r.head_repository?.full_name];
  if(!same(identity(run),identity(globalRun)))fail('ATTEMPT_DRIFT');
  if(run.run_started_at!==globalRun.run_started_at||a<nativeTime(globalRun.created_at)||a>nativeTime(globalRun.updated_at)||a>c||b>c||c>now)fail('RUN_TIME');
 }else if(a>b||b>c||c>now)fail('RUN_TIME');
}
export function validateABRunPair(run,attempt,snapshot,now){
 if(!positive(now))fail('INPUT');
 const expected={headSha:snapshot.scope.headSha,prNumber:snapshot.scope.number,workflowId:401926482};
 for(const r of [run,attempt])selectABRun([r],expected);
 validateRunPR(run,snapshot,now);
 validateRunPR(attempt,snapshot,now,run);
}
export async function collectPremergeABAdmission({snapshot,root,get,download,invoke=execFileSync,now=Date.now(),stage='pre_merge',nativeRecovery=false,selectedSource=null,trace=()=>{}}){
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
  if(selectedSource!==null)assertSelectedSource(list,{...selectedSource,headSha:s.headSha,baseSha:s.baseSha,branch:s.branch,prNumber:s.number});
  return {prId:pr.id,files:files.map(f=>({filename:f.filename,previous_filename:f.previous_filename,status:f.status,sha:f.sha})).sort((a,b)=>a.filename.localeCompare(b.filename)),matchedPaths,inventory,list};
 };
 trace('AB_INITIAL_INVENTORY_START');
 const first=await observe();
 const workflow=await get('actions/workflows/build-parity-qualification.yml');
 if(workflow?.id!==401926482||workflow.path!==PILOT||workflow.state!=='active')fail('WORKFLOW');
 trace('AB_INITIAL_INVENTORY_PASS');
 const matches=first.list.workflow_runs.filter(r=>r.path===PILOT||r.workflow_id===workflow.id);
 let result;
 if(matches.length===0){
  if(first.matchedPaths.length)fail('REQUIRED_RUN_MISSING');
  result={applicable:false,matchedPaths:[],observedRunIds:first.inventory.map(r=>r.id)};
 }else{
  for(const r of matches)validateRunPR(r,snapshot,now);
  const expected={headSha:s.headSha,prNumber:s.number,workflowId:workflow.id};
  const chosen=selectABRun(matches,expected),id=chosen.latest.id,attempt=chosen.latest.run_attempt;
  const readAB=async()=>{
   const [run,nativeAttempt,jobs,artifacts]=await Promise.all([get('actions/runs/'+id),get('actions/runs/'+id+'/attempts/'+attempt),get('actions/runs/'+id+'/attempts/'+attempt+'/jobs?per_page=100'),get('actions/runs/'+id+'/artifacts?per_page=100')]);
   validateABRunPair(run,nativeAttempt,snapshot,now);
   for(const r of [run,nativeAttempt]){inspectABRun(r,jobs,artifacts,expected);if(r.id!==id||r.run_attempt!==attempt)fail('ATTEMPT_DRIFT');}
   const superseded=[];
   for(const old of chosen.superseded){
    const r=await get('actions/runs/'+old.id),j=await get('actions/runs/'+old.id+'/attempts/'+old.run_attempt+'/jobs?per_page=100');
    validateRunPR(r,snapshot,now);selectABRun([r,run],expected);
    if(r.id!==old.id||r.run_attempt!==old.run_attempt||r.run_number!==old.run_number)fail('SUPERSEDED_DRIFT');
    superseded.push({runId:r.id,attempt:r.run_attempt,jobs:inspectSupersededABJobs(r,j)});
   }
   return {run,attempt:nativeAttempt,jobs,artifacts,selected:inspectABRun(run,jobs,artifacts,expected),superseded};
  };
  trace('AB_ATTEMPT_INVENTORY_START');
  const before=await readAB();
  trace('AB_ATTEMPT_INVENTORY_PASS');
  trace('AB_ORIGINAL_PAYLOAD_START');
  const payload=await collectVerifiedABPayload({before,request:{sourceSha:s.headSha,originalBaseSha:s.baseSha},root,get,download,invoke,producerCodeSha:s.headSha,expectedSyntheticTree:snapshot.treeSha});
  if(payload.synthetic.sha!==snapshot.syntheticSha)fail('SYNTHETIC_DRIFT');
  trace('AB_ORIGINAL_PAYLOAD_PASS');
  trace('AB_FINAL_ATTEMPT_START');
  const after=await readAB();if(!same(before,after))fail('AB_DRIFT');
  trace('AB_FINAL_ATTEMPT_PASS');
  result={applicable:true,matchedPaths:first.matchedPaths,runId:id,attempt,version:payload.sourceRelease.version,sourceTree:payload.synthetic.tree.sha,observedArtifacts:before.selected,supersededRuns:before.superseded,ab:payload.ab,exactPayloadBytesVerified:true};
 }
 if(nativeRecovery){const finalRecovery=await qualifyNativeRepair({get,head:snapshot.scope.headSha,synthetic:snapshot.syntheticSha,prNumber:snapshot.scope.number,event:'pull_request'});if(!same(recovery,finalRecovery))fail('RECOVERY_DRIFT');}
 trace('AB_FINAL_INVENTORY_START');
 const last=await observe();
 const facts=({list,...identity})=>identity;
 if(!same(facts(first),facts(last))||!same(workflow,await get('actions/workflows/build-parity-qualification.yml')))fail('FINAL_DRIFT');
 trace('AB_FINAL_INVENTORY_PASS');
 return {schema:'mid.premerge-ab-admission.v1',repository:REPO,repositoryId:RID,stage,snapshot,...result,releaseAuthorized:false,reuseAuthorized:false};
}
export async function runPremergeABAdmission(snapshot,env=process.env,trace=()=>{}){
 // The Source claim caller has already enforced nativeScope and its immutable
 // protected checkout. Recheck it here so this adapter cannot be used alone.
 validateSnapshot(snapshot);
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_JOB!=='merge_package_dispatch'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/agent-source-release.yml@refs/heads/main'||env.GITHUB_SHA!==snapshot.scope.workflowSha||env.GITHUB_WORKFLOW_SHA!==env.GITHUB_SHA||env.EXPECTED_WORKFLOW_SHA!==env.GITHUB_SHA||String(snapshot.scope.botRunId)!==env.GITHUB_RUN_ID||String(snapshot.scope.botAttempt)!==env.GITHUB_RUN_ATTEMPT||env.EXPECTED_HEAD_SHA!==snapshot.scope.headSha||env.EXPECTED_SOURCE_BASE_SHA!==snapshot.scope.baseSha||String(snapshot.scope.number)!==env.PR_NUMBER||env.EXPECTED_BRANCH!==snapshot.scope.branch||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12)fail('HOST');
 const options={encoding:null,timeout:30000,maxBuffer:8388608,stdio:['ignore','pipe','pipe']};
 if(execFileSync('git',['rev-parse','--verify','HEAD'],options).toString('utf8').trim()!==snapshot.scope.workflowSha)fail('CHECKOUT');
 const api=(p,max=8388608)=>execFileSync('gh',['api','-X','GET','repos/'+REPO+'/'+p],{...options,maxBuffer:max,env});
 if(!/^[1-9][0-9]{0,14}$/.test(env.SOURCE_RUN_ID??'')||!/^[1-9][0-9]{0,6}$/.test(env.SOURCE_ATTEMPT??''))fail('SOURCE_SELECTION');
 return collectPremergeABAdmission({snapshot,trace,selectedSource:{sourceRunId:Number(env.SOURCE_RUN_ID),sourceAttempt:Number(env.SOURCE_ATTEMPT)},root:process.cwd(),get:async p=>JSON.parse(api(p).toString('utf8')),download:async id=>api('actions/artifacts/'+id+'/zip',41943041)});
}
