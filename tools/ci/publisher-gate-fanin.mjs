#!/usr/bin/env node
// Read-only rendezvous for the existing serialized publisher. Never grants a
// claim, merge, dispatch or reuse; the original guards still decide those.
import {execFileSync} from 'node:child_process';
import {readFileSync,appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {planPublisherWakeup} from './git-native-shadow/publisher-fanin-shadow.mjs';
import {inspectABTriggerFiles,selectABRun} from './protected-build-ab.mjs';
const REPO='MeteoMartini/MID',RID=1305110795,SHA=/^[a-f0-9]{40}$/;
const SOURCE={id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml'};
const AB={id:401926482,path:'.github/workflows/build-parity-qualification.yml'};
const own=r=>r?.id===RID&&r.full_name===REPO;
const positive=n=>Number.isSafeInteger(n)&&n>0;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error('MID_PUBLISHER_FANIN_'+s)};
const terminal=r=>r?.status==='completed'&&r.conclusion==='success';
const state=s=>({schema:'mid.publisher-gate-fanin.v1',state:s,eligible:false,claimAuthorized:false,mergeAuthorized:false,releaseAuthorized:false});
// Render only fixed native outcomes; never interpolate API data or raw errors.
export function formatPublisherGateFaninSummary(result){
 const readyStates=['GATES_READY_EXISTING_GUARDS_REQUIRED','EXISTING_MERGED_SOURCE_OBSERVATION'];
 const heldStates=['MERGED_AB_NOOP','HOLD_INPUT','HOLD_PR','HOLD_DRAFT','HOLD_REFS','HOLD_SYNTHETIC','HOLD_INVENTORY','HOLD_WAKE_IDENTITY','HOLD_WAKE_INVENTORY','HOLD_SOURCE_MISSING','HOLD_STALE_WAKE','HOLD_SOURCE_HISTORY','HOLD_SOURCE_WAIT','HOLD_SOURCE_NOT_SUCCESS','HOLD_FILE_INVENTORY','HOLD_AB_MISSING','HOLD_AB_WAIT','HOLD_AB_NOT_SUCCESS','HOLD_AB_SELECTION','HOLD_UNVERIFIED','HOLD_READBACK_DRIFT','HOLD_READ_FAILED','HOLD_ZONE_UNPROTECTED'];
 const valid=result?.schema==='mid.publisher-gate-fanin.v1'&&[...readyStates,...heldStates].includes(result.state)&&typeof result.eligible==='boolean'&&result.eligible===readyStates.includes(result.state)&&['claimAuthorized','mergeAuthorized','releaseAuthorized'].every(k=>result[k]===false);
 const observed=valid?result.state:'HOLD_UNVERIFIED';
 const title=valid&&result.eligible?'Vorprüfung bestanden; weitere Gates erforderlich':'Keine Veröffentlichung durch diese Vorprüfung';
 const detail=observed==='HOLD_DRAFT'?'Der exakt identifizierte PR ist weiterhin Draft.':observed==='HOLD_SOURCE_WAIT'?'Das erforderliche Source-Gate läuft noch.':observed==='HOLD_AB_WAIT'?'Die erforderliche A/B-Qualifikation läuft noch.':'Die nachfolgenden geschützten Prüfungen und Originalbelege bleiben maßgeblich.';
 return '### MID Publisher: '+title+'\n\n- Beobachtung: `'+observed+'`\n- '+detail+'\n- Diese lesende Vorprüfung erteilt keine Claim-, Merge-, Dispatch-, Wiederholungs- oder Releasefreigabe. Ein erfolgreicher Workflow allein belegt keine Veröffentlichung.\n';
}
export function assertSelectedSource(inventory,{sourceRunId,sourceAttempt,headSha,baseSha,branch,prNumber}){
 if(!positive(sourceRunId)||!positive(sourceAttempt)||!positive(prNumber)||!SHA.test(headSha??'')||!SHA.test(baseSha??''))fail('SOURCE_SELECTION');
 const rows=inventory?.workflow_runs;
 if(!positive(inventory?.total_count)||inventory.total_count>=100||!Array.isArray(rows)||rows.length!==inventory.total_count||new Set(rows.map(r=>r?.id)).size!==rows.length)fail('SOURCE_SELECTION');
 const sources=rows.filter(r=>r?.workflow_id===SOURCE.id||r?.path===SOURCE.path);
 if(!sources.length||sources.length>8||new Set(sources.map(r=>r.run_number)).size!==sources.length)fail('SOURCE_SELECTION');
 for(const r of sources){
  const p=r.pull_requests?.[0];
  if(!positive(r.id)||!positive(r.run_number)||!positive(r.run_attempt)||r.workflow_id!==SOURCE.id||r.path!==SOURCE.path||r.event!=='pull_request'||r.head_sha!==headSha||r.head_branch!==branch||!own(r.repository)||!own(r.head_repository)||r.pull_requests?.length!==1||p.number!==prNumber||p.head?.sha!==headSha||p.head?.ref!==branch||p.head?.repo?.id!==RID||p.base?.sha!==baseSha||p.base?.ref!=='main'||p.base?.repo?.id!==RID)fail('SOURCE_SELECTION');
 }
 const ordered=sources.sort((a,b)=>a.run_number-b.run_number),selected=ordered.at(-1);
 if(ordered.some((r,i)=>i>0&&r.id<=ordered[i-1].id)||selected.id!==sourceRunId||selected.run_attempt!==sourceAttempt||!terminal(selected))fail('SOURCE_SELECTION');
 return true;
}
// The claude namespace opens only while a live repository ruleset restricts who
// may create, move, rewrite or delete its branches. Read before any write token.
const ZONE_RULES=['creation','update','deletion','non_fast_forward'];
async function claudeZoneProtected(branch,get){
 if(!branch.startsWith('claude/'))return true;
 const rules=await get('rules/branches/'+encodeURIComponent(branch));
 return Array.isArray(rules)&&ZONE_RULES.every(type=>rules.some(r=>r?.type===type&&r.ruleset_source_type==='Repository'&&r.ruleset_source===REPO&&positive(r.ruleset_id)));
}
function nativeWake(event){
 const r=event?.workflow_run,p=r?.pull_requests?.[0];
 const kind=[SOURCE,AB].find(k=>r?.workflow_id===k.id&&r?.path===k.path);
 if(event?.action!=='completed'||!own(event.repository)||!kind||!own(r.repository)||!own(r.head_repository)||!positive(r.id)||!positive(r.run_attempt)||!positive(r.run_number)||!terminal(r)||r.event!=='pull_request'||typeof r.head_sha!=='string'||!SHA.test(r.head_sha)||typeof r.head_branch!=='string'||!/^(chatgpt|codex|claude)\/[A-Za-z0-9._/-]+$/.test(r.head_branch)||r.pull_requests?.length!==1||!positive(p?.number)||p.head?.sha!==r.head_sha||p.head?.ref!==r.head_branch||p.head?.repo?.id!==RID||p.base?.repo?.id!==RID||p.base?.ref!=='main'||typeof p.base?.sha!=='string'||!SHA.test(p.base.sha))fail('WAKE');
 return {run:r,prNumber:p.number,source:kind===SOURCE};
}
export async function collectPublisherGateFanin({event,workflowSha,get}){
 if(typeof workflowSha!=='string'||!SHA.test(workflowSha)||typeof get!=='function')fail('INPUT');
 const wake=nativeWake(event);
 const collect=async()=>{
  const liveRun=await get('actions/runs/'+wake.run.id);
  const pr=await get('pulls/'+wake.prNumber);
  // Only the original Source trigger may enter the pre-existing merged-PR
  // observation/recovery lane. A/B completion never replays a merged release.
  if(pr?.state==='closed'&&pr.merged===true){
   if(!wake.source)return state('MERGED_AB_NOOP');
   const identity=r=>[r.id,r.workflow_id,r.path,r.run_attempt,r.run_number,r.head_sha,r.head_branch,r.event,r.status,r.conclusion,r.repository?.id,r.repository?.full_name,r.head_repository?.id,r.head_repository?.full_name,r.pull_requests];
   if(!same(identity(liveRun),identity(wake.run))||pr.number!==wake.prNumber||pr.draft!==false||pr.head?.sha!==wake.run.head_sha||pr.head?.ref!==wake.run.head_branch||pr.base?.sha!==wake.run.pull_requests[0].base.sha||pr.base?.ref!=='main'||!own(pr.head?.repo)||!own(pr.base?.repo)||!SHA.test(pr.merge_commit_sha??''))fail('MERGED_SOURCE');
   return {...state('EXISTING_MERGED_SOURCE_OBSERVATION'),eligible:true,prNumber:pr.number,headSha:pr.head.sha,baseSha:pr.base.sha,branch:pr.head.ref,sourceRunId:liveRun.id,sourceAttempt:liveRun.run_attempt};
  }
  if(!await claudeZoneProtected(wake.run.head_branch,get))return state('HOLD_ZONE_UNPROTECTED');
  if(!positive(pr?.changed_files)||pr.changed_files>300)return state('HOLD_PR');
  const files=[];
  for(let page=1;page<=Math.ceil(pr.changed_files/100);page++){
   const rows=await get('pulls/'+wake.prNumber+'/files?per_page=100&page='+page);
   if(!Array.isArray(rows)||rows.length!==Math.min(100,pr.changed_files-(page-1)*100))fail('FILES');
   files.push(...rows);
  }
  const [inventory,main,stable,synthetic]=await Promise.all([
   get('actions/runs?head_sha='+wake.run.head_sha+'&per_page=100'),get('branches/main'),get('branches/mid-stable'),
   SHA.test(pr.merge_commit_sha??'')?get('git/commits/'+pr.merge_commit_sha):null
  ]);
  const plan=planPublisherWakeup({wake:wake.run,liveRun,inventory,pr,main,stable,synthetic,workflowSha,files,inspectABTriggerFiles,selectABRun});
  if(plan.state!=='PUBLISHER_WAKEUP_PRECHECK_ONLY')return {...state(plan.state),observation:plan};
  return {...state('GATES_READY_EXISTING_GUARDS_REQUIRED'),eligible:true,prNumber:plan.prNumber,headSha:plan.headSha,baseSha:plan.baseSha,branch:plan.branch,sourceRunId:plan.sourceRunId,sourceAttempt:plan.sourceAttempt,observation:plan};
 };
 const before=await collect(),after=await collect();
 if(!same(before,after))return state('HOLD_READBACK_DRIFT');
 return after;
}
export async function runPublisherGateFanin(env=process.env,{invoke=execFileSync,load=readFileSync}={}){
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_JOB!=='merge_package_dispatch'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/agent-source-release.yml@refs/heads/main'||typeof env.GITHUB_SHA!=='string'||!SHA.test(env.GITHUB_SHA)||env.GITHUB_WORKFLOW_SHA!==env.GITHUB_SHA||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12)fail('HOST');
 const options={encoding:'utf8',timeout:20000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']};
 if(invoke('git',['rev-parse','--verify','HEAD'],options).trim()!==env.GITHUB_WORKFLOW_SHA)fail('CHECKOUT');
 const bytes=load(env.GITHUB_EVENT_PATH,'utf8');if(bytes.length>4*1024*1024)fail('EVENT');
 const event=JSON.parse(bytes);nativeWake(event);
 const get=async p=>JSON.parse(invoke('gh',['api','--method','GET','repos/'+REPO+'/'+p],{...options,env}));
 const self=await get('actions/runs/'+env.GITHUB_RUN_ID);
 if(!positive(self?.id)||String(self.id)!==env.GITHUB_RUN_ID||String(self.run_attempt)!==env.GITHUB_RUN_ATTEMPT||self.workflow_id!==358777143||self.path!=='.github/workflows/agent-source-release.yml'||self.event!=='workflow_run'||self.head_sha!==env.GITHUB_WORKFLOW_SHA||self.head_branch!=='main'||self.status!=='in_progress'||!own(self.repository)||!own(self.head_repository))fail('RUN');
 return collectPublisherGateFanin({event,workflowSha:env.GITHUB_WORKFLOW_SHA,get});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const r=await runPublisherGateFanin();
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,formatPublisherGateFaninSummary(r));
  appendFileSync(process.env.GITHUB_OUTPUT,'ready='+r.eligible+'\n'+(r.eligible?Object.entries({number:r.prNumber,head_sha:r.headSha,base_sha:r.baseSha,branch:r.branch,source_run_id:r.sourceRunId,source_attempt:r.sourceAttempt}).map(([k,v])=>k+'='+v+'\n').join(''):''));
  console.log(JSON.stringify(r));
 }catch(e){console.error(/^MID_PUBLISHER_FANIN_[A-Z_]+$/.test(e?.message??'')?e.message:'MID_PUBLISHER_FANIN_UNVERIFIED');process.exitCode=1;}
}
