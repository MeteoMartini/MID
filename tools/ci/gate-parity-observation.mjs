import {installerWorkflowRunName} from './release-chain-integrity.mjs';
import {readFile} from 'node:fs/promises';
import {inspectRunAttemptClock} from './run-attempt-clock.mjs';
import path from 'node:path';
import {regressionExecutionPlan} from '../../scripts/regression-execution.mjs';
import {REGRESSION_HEAVY_SHARDS,regressionCoreSubshards} from '../../scripts/regression-shards.mjs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
// Qualification-only. Reported parity is not trusted execution evidence or reuse authority.
const REPO='MeteoMartini/MID', RID=1305110795;
const SHA=/^[a-f0-9]{40}$/, HASH=/^[a-f0-9]{64}$/;
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const valid=(r,x)=>typeof x==='string'&&r.test(x);
const fail=s=>{throw Error('Gate parity observation rejected: '+s)};
const equalKeys=(o,keys)=>isObject(o)&&Object.keys(o).sort().join('|')===[...keys].sort().join('|');
const profiles={source:{path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',name:'MID-Agent-Quellstand prüfen',core:'Core-Regression',heavy:'Heavy-Regression',coreStep:'Disjunkten Core-Regressionsteil vollständig ausführen',heavyStep:'Isolierten Heavy-Regression-Shard vollständig ausführen'},installer:{path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',core:'Release-Core-Regression',heavy:'Release-Heavy',coreStep:'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen',heavyStep:'Vollständigen Heavy-Anteil des gleichen Releases prüfen'}};
const slots=Object.freeze([...Array.from({length:4},(_,i)=>Object.freeze({shard:`core-${i+1}/4`,mapGroup:'',timing:`core-shard-${i}`})),...['heavy-browser-state','heavy-native-map','heavy-mountain-visual',...Array(3).fill('heavy-unified-map')].map((shard,i)=>Object.freeze({shard,mapGroup:i<3?'':`${i-2}/3`,timing:String(i)}))]);
const key=x=>`${x.shard}|${x.mapGroup}`;
const inputs=['sourceInputsSha256','buildPayloadSha256','dependencySha256','environmentSha256','runtimeSha256','testConfigSha256'];
const authority={signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false};
function fullPage(page,field){
 if(!isObject(page)||!Number.isSafeInteger(page.total_count)||page.total_count<0||page.total_count>=100||!Array.isArray(page[field])||page[field].length!==page.total_count)fail('incomplete '+field+' inventory');
 return page[field];
}
function jobName(profile,slot){return slot.shard.startsWith('core-')?`${profile.core} · ${slot.shard}`:`${profile.heavy} · ${slot.shard} ·${slot.mapGroup?' '+slot.mapGroup:''}`}
export function observeRegressionGate(phase,{run,jobs,artifacts,releaseIdentity}){
 const p=phase==='source'||phase==='installer'?profiles[phase]:null;
 if(!p)fail('foreign phase');
 let name=p.name;
 if(phase==='installer')try{name=installerWorkflowRunName(run,{releaseIdentity});}catch{fail('native Installer profile');}
 else if(releaseIdentity!==undefined)fail('Source transport profile');
 if(!isObject(run)||!positive(run.id)||!positive(run.run_attempt)||!valid(SHA,run.head_sha)||run.name!==name||run.path!==p.path||run.event!==p.event||run.status!=='completed'||run.conclusion!=='success'||run.repository?.id!==RID||run.repository?.full_name!==REPO||run.head_repository?.id!==RID||run.head_repository?.full_name!==REPO)fail('foreign or unsuccessful '+phase+' run');
 const index=new Map(),ids=new Set();
 for(const j of fullPage(jobs,'jobs')){
  if(!isObject(j)||!positive(j.id)||ids.has(j.id)||typeof j.name!=='string'||index.has(j.name)||j.run_id!==run.id||j.run_attempt!==run.run_attempt||j.head_sha!==run.head_sha||j.workflow_name!==name||j.status!=='completed')fail('duplicate or foreign '+phase+' job');
  ids.add(j.id);index.set(j.name,j);
 }
 const names=new Set(slots.map(s=>jobName(p,s)));
 // A new/renamed matrix member is not silently discarded. Other gates are outside this comparator.
 for(const name of index.keys())if((name.startsWith(p.core+' ·')||name.startsWith(p.heavy+' ·'))&&!names.has(name))fail('unknown regression slot');
 const rows=slots.map(s=>{
  const name=jobName(p,s),j=index.get(name),stepName=s.shard.startsWith('core-')?p.coreStep:p.heavyStep;
  const step=j?.steps?.filter(x=>x.name===stepName);
  if(j?.conclusion!=='success'||step?.length!==1||step[0].status!=='completed'||step[0].conclusion!=='success')fail('regression job/step not successful: '+name);
  return {shard:s.shard,mapGroup:s.mapGroup,jobId:j.id};
 });
 const expected=new Map(slots.map(s=>[`mid-timings-${s.timing}-${run.id}-${run.run_attempt}`,key(s)]));
 const available=new Map(),artifactIds=new Set(),artifactNames=new Set();
 const items=fullPage(artifacts,'artifacts');
 for(const a of items){
  if(!isObject(a)||!positive(a.id)||artifactIds.has(a.id)||typeof a.name!=='string'||artifactNames.has(a.name)||a.workflow_run?.id!==run.id||a.workflow_run?.repository_id!==RID||a.workflow_run?.head_repository_id!==RID||a.workflow_run?.head_sha!==run.head_sha)fail('foreign/duplicate artifact metadata');
  artifactIds.add(a.id);artifactNames.add(a.name);
  if(expected.has(a.name)&&a.expired===false&&positive(a.size_in_bytes)&&valid(/^sha256:[a-f0-9]{64}$/,a.digest))available.set(expected.get(a.name),a.id);
 }
 return {phase,runId:run.id,attempt:run.run_attempt,runHeadSha:run.head_sha,slots:rows.map(s=>({...s,timingArtifactId:available.get(key(s))??null})),timingArtifacts:available.size,allArtifacts:items.length,metadataOnly:true,...authority};
}
function inventory(rows,label){
 if(!Array.isArray(rows)||rows.length!==slots.length)fail('incomplete '+label+' slot inventory');
 const map=new Map();
 for(const row of rows){if(!isObject(row)||typeof row.shard!=='string'||typeof row.mapGroup!=='string'||map.has(key(row))||!slots.some(s=>key(s)===key(row)))fail('foreign/duplicate '+label+' slot');map.set(key(row),row)}
 return map;
}
function testInventory(rows,results){
 if(!Array.isArray(rows)||rows.length<1||rows.length>3000)fail('invalid test inventory');
 const m=new Map();
 for(const r of rows){
  if(!equalKeys(r,results?['name','sha256','exitCode']:['name','sha256'])||typeof r.name!=='string'||!/^test-[a-zA-Z0-9._-]+\.mjs$/.test(r.name)||!valid(HASH,r.sha256)||m.has(r.name)||(results&&r.exitCode!==0))fail('failed, malformed or duplicate test');
  m.set(r.name,r.sha256);
 }
 return m;
}
// Plan and checkout/workflow identities MUST be derived independently, not copied from the receipts.
// This pure comparator does not authenticate their provenance, inspect artifact bytes, or verify signatures.
export function compareGateParity({source,installer,suite,plan,contexts,receipts}){
 const a=observeRegressionGate('source',source),b=observeRegressionGate('installer',installer);
 if(a.runId===b.runId)fail('distinct gate runs required');
 const base={schema:'mid.gate-parity-observation.v1',source:a,installer:b,...authority};
 if(suite==null||plan==null||contexts==null||receipts==null)return {...base,status:'HOLD_MISSING_EXECUTION_EVIDENCE',reportedParity:false};
 const plans=inventory(plan,'independent plan'),required=testInventory(suite,false),assigned=new Map(),mapGroups=new Map();
 for(const [k,p] of plans){
  if(!equalKeys(p,['shard','mapGroup','casePlanSha256','tests'])||!valid(HASH,p.casePlanSha256))fail('invalid independent case plan');
  const tests=testInventory(p.tests,false);
  for(const [name,digest] of tests){
   if(required.get(name)!==digest)fail('test plan not in canonical suite: '+name);
   const prior=assigned.get(name);
   if(prior&&!(prior==='heavy-unified-map'&&p.shard===prior))fail('duplicate test across different shards: '+name);
   assigned.set(name,p.shard);
  }
  if(p.shard==='heavy-unified-map')mapGroups.set(k,{tests,casePlanSha256:p.casePlanSha256});
 }
 if(assigned.size!==required.size)fail('incomplete canonical test suite coverage');
 const groupPlans=[...mapGroups.values()],first=groupPlans[0];
 if(new Set(groupPlans.map(p=>p.casePlanSha256)).size!==3||groupPlans.some(p=>p.tests.size!==first.tests.size||[...first.tests].some(([n,h])=>p.tests.get(n)!==h)))fail('map group plan or test inventory differs');
 if(!equalKeys(contexts,['source','installer'])||!equalKeys(receipts,['source','installer']))fail('missing phase evidence');
 const checked={};
 for(const gate of [a,b]){
  const c=contexts[gate.phase],rs=inventory(receipts[gate.phase],gate.phase+' receipt');
  if(!equalKeys(c,['checkoutSha','workflowSha'])||!valid(SHA,c.checkoutSha)||!valid(SHA,c.workflowSha))fail('missing independently observed checkout/workflow identity');
  checked[gate.phase]=new Map();
  for(const s of gate.slots){
   const k=key(s),p=plans.get(k),r=rs.get(k);
   if(!equalKeys(r,['schema','phase','shard','mapGroup','runId','attempt','jobId','runHeadSha','checkoutSha','workflowSha','casePlanSha256','results',...inputs])||r.schema!=='mid.regression-execution-receipt.v1'||r.phase!==gate.phase||r.runId!==gate.runId||r.attempt!==gate.attempt||r.jobId!==s.jobId||r.runHeadSha!==gate.runHeadSha||r.checkoutSha!==c.checkoutSha||r.workflowSha!==c.workflowSha||r.casePlanSha256!==p.casePlanSha256||inputs.some(x=>!valid(HASH,r[x])))fail('receipt context/case plan mismatch: '+k);
   const want=testInventory(p.tests,false),actual=testInventory(r.results,true);
   if(want.size!==actual.size||[...want].some(([n,h])=>actual.get(n)!==h))fail('incomplete or changed test execution inventory: '+k);
   checked[gate.phase].set(k,r);
  }
 }
 const differences=[];
 for(const s of slots){const k=key(s),l=checked.source.get(k),r=checked.installer.get(k);for(const field of inputs)if(l[field]!==r[field])differences.push({shard:s.shard,mapGroup:s.mapGroup,field})}
 return {...base,status:differences.length?'HOLD_EXECUTION_INPUT_DRIFT':'MATCHED_REPORTED_EVIDENCE_ONLY',reportedParity:differences.length===0,differences};
}

/** Check actual timings.json claims against an independently derived per-slot expectation.
 * The caller has NOT authenticated the archive bytes here; metadata association is not a signature.
 * Unlike compareGateParity, this does not accept or manufacture full input or case-plan receipts.
 */
export function observeExecutionReport(phase,gate,{artifactId,report,expected}={}){
 const g=observeRegressionGate(phase,gate);
 if(!equalKeys(expected,['shard','mapGroup','eventSha','checkoutSha','workflowSha','executionPlanSha256','tests'])||!valid(SHA,expected.eventSha)||!valid(SHA,expected.checkoutSha)||!valid(SHA,expected.workflowSha)||!valid(HASH,expected.executionPlanSha256)||(phase==='installer'&&expected.eventSha!==g.runHeadSha))fail('invalid independent execution expectation');
 const slot=g.slots.find(s=>s.shard===expected.shard&&s.mapGroup===expected.mapGroup);
 if(!slot||!positive(artifactId)||slot.timingArtifactId!==artifactId)fail('missing or mismatched timing artifact');
 const want=testInventory(expected.tests,false),o=report?.executionObservation;
 if(!equalKeys(report,['schema','eventSha','shard','mapGroup','tests','failures','elapsedMs','timings','executionObservation'])||report.schema!==1||report.eventSha!==expected.eventSha||report.shard!==slot.shard||report.mapGroup!==slot.mapGroup||report.tests!==want.size||report.failures!==0||!Number.isFinite(report.elapsedMs)||report.elapsedMs<0||!Array.isArray(report.timings)||report.timings.length!==want.size)fail('invalid timing report');
 const seen=new Set();
 for(const t of report.timings){
  if(!equalKeys(t,['name','ms'])||!want.has(t.name)||seen.has(t.name)||!Number.isFinite(t.ms)||t.ms<0||t.ms>report.elapsedMs)fail('incomplete or invalid timing rows');
  seen.add(t.name);
 }
 const core=slot.shard.startsWith('core-'),jobKey=phase==='source'?(core?'core_regressions':'heavy_regressions'):(core?'verify_core_shards':'verify_heavy');
 if(!equalKeys(o,['schema','state','signatureVerified','reuseAuthorized','releaseAuthorized','phase','runId','attempt','eventSha','workflowSha','jobKey','shard','mapGroup','checkoutSha','executionPlanSha256','results'])||o.schema!=='mid.regression-execution-observation.v1'||o.state!=='EXECUTION_OBSERVED'||Object.keys(authority).some(k=>o[k]!==false)||o.phase!==phase||o.runId!==g.runId||o.attempt!==g.attempt||o.eventSha!==expected.eventSha||o.workflowSha!==expected.workflowSha||o.checkoutSha!==expected.checkoutSha||o.executionPlanSha256!==expected.executionPlanSha256||o.jobKey!==jobKey||o.shard!==slot.shard||o.mapGroup!==slot.mapGroup)fail('execution observation context mismatch');
 const actual=testInventory(o.results,true);
 if(actual.size!==want.size||[...want].some(([n,d])=>actual.get(n)!==d))fail('execution observation inventory mismatch');
 return {schema:'mid.execution-report-check.v1',status:'MATCHED_REPORTED_EXECUTION_ONLY',phase,runId:g.runId,attempt:g.attempt,jobId:slot.jobId,artifactId,shard:slot.shard,mapGroup:slot.mapGroup,testCount:want.size,archiveDigestVerified:false,casePlanVerified:false,inputParityVerified:false,reportedParity:false,...authority};
}

const ARCHIVE_LIMIT=2*1024*1024, REPORT_LIMIT=4*1024*1024;
// upload-artifact preserves the hierarchy after the first wildcard. The producer
// writes one file under a private mkdtemp directory. Never extract archive paths.
const readTimingZip=[
 'import io,re,stat,sys,zipfile',
 'raw=sys.stdin.buffer.read(2097153)',
 'assert 0<len(raw)<=2097152',
 'with zipfile.ZipFile(io.BytesIO(raw)) as z:',
 ' infos=z.infolist()',
 ' assert len(infos)==1',
 ' i=infos[0]',
 ' assert i.filename==i.orig_filename and re.fullmatch(r"mid-regression-[A-Za-z0-9]{6}/timings[.]json",i.filename) and not i.is_dir()',
 ' assert not (i.flag_bits & 1) and stat.S_IFMT(i.external_attr >> 16) in (0,stat.S_IFREG)',
 ' assert i.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED) and 0<i.file_size<=4194304',
 ' with z.open(i) as f: data=f.read(4194305)',
 ' assert len(data)==i.file_size and len(data)<=4194304',
 ' sys.stdout.buffer.write(data)'
].join('\n');
export function readTimingArchive(metadata,archive){
 if(!Buffer.isBuffer(archive)||archive.length<1||archive.length>ARCHIVE_LIMIT||metadata?.expired!==false||metadata.size_in_bytes!==archive.length||'sha256:'+createHash('sha256').update(archive).digest('hex')!==metadata.digest)throw Error('archive bytes or digest mismatch');
 try{
  const raw=execFileSync('python3',['-I','-S','-c',readTimingZip],{input:archive,timeout:3000,maxBuffer:REPORT_LIMIT+1,stdio:['pipe','pipe','pipe']});
  if(!raw.length||raw.length>REPORT_LIMIT)throw Error('invalid report size');
  const report=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
  if(!raw.equals(Buffer.from(JSON.stringify(report,null,2)+'\n')))throw Error('noncanonical report');
  return report;
 }catch{throw Error('invalid timing ZIP or JSON');}
}
/** Bind the exact archive bytes to the validated attempt/slot metadata and report.
 * Caller must independently obtain the run metadata and expected execution plan.
 * This is digest binding, not authenticated producer provenance or reuse authority.
 */
export function observeExecutionArchive(phase,gate,{artifactId,archive,expected}={}){
 const g=observeRegressionGate(phase,gate);
 const slot=g.slots.find(s=>s.shard===expected?.shard&&s.mapGroup===expected?.mapGroup);
 if(!slot||!positive(artifactId)||slot.timingArtifactId!==artifactId)fail('missing or mismatched timing artifact');
 const metadata=gate.artifacts.artifacts.find(a=>a.id===artifactId);
 let report;
 try{report=readTimingArchive(metadata,archive);}catch{fail('timing archive bytes or format rejected');}
 const observed=observeExecutionReport(phase,gate,{artifactId,report,expected});
 return {...observed,status:'MATCHED_DIGEST_BOUND_EXECUTION_ONLY',archiveDigestVerified:true,artifactDigest:metadata.digest,artifactBytes:metadata.size_in_bytes};
}

const workflowIds={source:358449552,installer:315863138};
const canonicalTime=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x.replace(/Z$/,'.000Z');
const ordered=(...xs)=>xs.every(canonicalTime)&&xs.every((x,i)=>i===0||x>=xs[i-1]);
const runIdentity=x=>[x.id,x.run_attempt,x.workflow_id,x.name,x.path,x.event,x.status,x.conclusion,x.head_sha,x.head_branch,x.repository?.id,x.repository?.full_name,x.head_repository?.id,x.head_repository?.full_name,x.actor?.id,x.triggering_actor?.id,x.check_suite_id,x.run_started_at];
const runFingerprint=x=>[...runIdentity(x),x.created_at,x.updated_at];
const uploadStep='Laufzeitbericht ohne Freigabewirkung speichern';
/** Validate the current run AND exact attempt against pinned identity. Diagnostic only. */
export function inspectExecutionSnapshot(phase,{run,attempt:attemptRun,jobs,artifacts,releaseIdentity},{runId,attempt,headSha}={}){
 const g=observeRegressionGate(phase,{run,jobs,artifacts,releaseIdentity});
 if(!positive(runId)||!positive(attempt)||!valid(SHA,headSha)||g.runId!==runId||g.attempt!==attempt||g.runHeadSha!==headSha||run.workflow_id!==workflowIds[phase]||!positive(run.actor?.id)||!positive(run.triggering_actor?.id)||!positive(run.check_suite_id)||!ordered(run.created_at,run.run_started_at,run.updated_at)||(phase==='installer'?run.head_branch!=='main':!valid(/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/,run.head_branch)))fail('pinned run identity mismatch');
 if(!isObject(attemptRun)||JSON.stringify(runIdentity(attemptRun))!==JSON.stringify(runIdentity(run))||!inspectRunAttemptClock(run,attemptRun))fail('attempt endpoint identity mismatch');
 if(g.timingArtifacts!==slots.length)fail('missing timing artifacts');
 const selected=[];
 for(const slot of g.slots){
  const job=jobs.jobs.find(j=>j.id===slot.jobId),a=artifacts.artifacts.find(x=>x.id===slot.timingArtifactId);
  const uploads=job.steps.filter(s=>s.name===uploadStep),regressions=job.steps.filter(s=>s.name===(slot.shard.startsWith('core-')?profiles[phase].coreStep:profiles[phase].heavyStep));
  const u=uploads[0],t=regressions[0];
  if(uploads.length!==1||regressions.length!==1||u.status!=='completed'||u.conclusion!=='success'||!positive(u.number)||!positive(t.number)||u.number<=t.number||!ordered(run.run_started_at,job.started_at,t.started_at,t.completed_at,u.started_at,a.created_at,a.updated_at,u.completed_at,job.completed_at,run.updated_at)||!ordered(job.completed_at,attemptRun.updated_at)||!canonicalTime(a.expires_at)||a.expires_at<=a.updated_at||a.workflow_run?.head_branch!==run.head_branch||a.size_in_bytes>ARCHIVE_LIMIT)fail('timing artifact upload identity or chronology mismatch');
  selected.push({...slot,artifactDigest:a.digest,artifactBytes:a.size_in_bytes,artifactCreatedAt:a.created_at,artifactUpdatedAt:a.updated_at,artifactExpiresAt:a.expires_at,uploadStepNumber:u.number,jobStartedAt:job.started_at,jobCompletedAt:job.completed_at,regressionStep:[t.number,t.started_at,t.completed_at],uploadWindow:[u.started_at,u.completed_at]});
 }
 // Stable projection of the complete observed inventories; API list ordering is not identity.
 const jobRows=jobs.jobs.map(j=>[j.id,j.name,j.run_id,j.run_attempt,j.head_sha,j.workflow_name,j.status,j.conclusion,j.started_at,j.completed_at]).sort((a,b)=>a[0]-b[0]);
 const artRows=artifacts.artifacts.map(a=>[a.id,a.name,a.digest,a.size_in_bytes,a.expired,a.created_at,a.updated_at,a.expires_at,a.workflow_run?.head_branch]).sort((a,b)=>a[0]-b[0]);
 return {phase,runId,attempt,headSha,runIdentity:runFingerprint(run),attemptIdentity:runFingerprint(attemptRun),jobs:jobRows,artifacts:artRows,slots:selected,...authority};
}
const collectionFlags={...authority,archiveDigestVerified:false,casePlanVerified:false,inputParityVerified:false,reportedParity:false,producerAuthenticated:false,writeAuthorized:false};
const collectionHold=reason=>({schema:'mid.execution-collection.v1',status:'HOLD',reason,...collectionFlags});
/** Fixed read-only API paths, one download per exact slot, complete before/after readback.
 * expected MUST originate independently of the untrusted reports; this collector cannot authenticate that origin.
 */
export async function collectExecutionEvidence({phase,runId,attempt,headSha,expected,get,download,releaseIdentity}={}){
 if(!['source','installer'].includes(phase)||!positive(runId)||!positive(attempt)||!valid(SHA,headSha)||typeof get!=='function'||typeof download!=='function')return collectionHold('BAD_INPUT');
 const pinned={runId,attempt,headSha},root='actions/runs/'+runId,at=root+'/attempts/'+attempt;
 let plan;
 try{
  plan=inventory(expected,'independent execution expectation');
  const first=expected[0];
  for(const p of plan.values()){
   if(!equalKeys(p,['shard','mapGroup','eventSha','checkoutSha','workflowSha','executionPlanSha256','tests'])||!valid(SHA,p.eventSha)||!valid(SHA,p.checkoutSha)||!valid(SHA,p.workflowSha)||!valid(HASH,p.executionPlanSha256)||['eventSha','checkoutSha','workflowSha'].some(k=>p[k]!==first[k])||(phase==='installer'&&p.eventSha!==headSha))fail('invalid independent execution expectation');
   testInventory(p.tests,false);
  }
 }catch{return collectionHold('EXPECTATION_UNVERIFIED');}
 const snapshot=async()=>{
  const [run,attemptRun,jobs,artifacts]=await Promise.all([root,at,at+'/jobs?per_page=100',root+'/artifacts?per_page=100'].map(get));
  const gate={run,jobs,artifacts,...(releaseIdentity===undefined?{}:{releaseIdentity})};
  return {gate,identity:inspectExecutionSnapshot(phase,{...gate,attempt:attemptRun},pinned)};
 };
 let first;
 try{first=await snapshot();}catch{return collectionHold('INITIAL_METADATA_UNVERIFIED');}
 const observations=[];
 try{
  for(const s of first.identity.slots)observations.push(observeExecutionArchive(phase,first.gate,{artifactId:s.timingArtifactId,archive:await download(s.timingArtifactId),expected:plan.get(key(s))}));
 }catch{return collectionHold('ARCHIVE_OR_REPORT_UNVERIFIED');}
 try{
  const final=await snapshot();
  if(JSON.stringify(first.identity)!==JSON.stringify(final.identity))return collectionHold('FINAL_READBACK_DRIFT');
 }catch{return collectionHold('FINAL_READBACK_DRIFT');}
 return {schema:'mid.execution-collection.v1',status:'MATCHED_DIGEST_BOUND_RUN_ONLY',phase,runId,attempt,headSha,slots:observations,...collectionFlags,archiveDigestVerified:true};
}
/** Native adapter for a protected main checkout. No workflow trigger or permission change.
 * All paths come from the collector; stdout/stderr from failures are not emitted.
 */
function nativeExecutionAdapter(){
 const env=process.env;
 try{
  if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||!valid(SHA,env.GITHUB_WORKFLOW_SHA)||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12||execFileSync('git',['rev-parse','--verify','HEAD'],{encoding:'utf8',timeout:2000,stdio:['ignore','pipe','ignore']}).trim()!==env.GITHUB_WORKFLOW_SHA)return null;
  const api=(p,limit)=>execFileSync('gh',['api','--method','GET','repos/'+REPO+'/'+p],{timeout:20000,maxBuffer:limit,stdio:['ignore','pipe','pipe']});
  return {get:async p=>JSON.parse(api(p,10*1024*1024).toString('utf8')),download:async id=>api('actions/artifacts/'+id+'/zip',ARCHIVE_LIMIT)};
 }catch{return null;}
}
export async function collectNativeExecutionEvidence(options={}){
 const adapter=nativeExecutionAdapter();
 if(!adapter)return collectionHold('CONSUMER_HOST_UNVERIFIED');
 try{return await collectExecutionEvidence({...options,...adapter});}
 catch{return collectionHold('EVIDENCE_UNAVAILABLE');}
}
/** Protected-host bridge to immutable Git planning and digest-bound archive reads.
 * Explicit event/snapshot pins still need independent provenance. No reuse authority.
 * Caller-provided root, expected reports and IO adapters cannot replace native inputs.
 */
export async function collectNativePinnedExecutionEvidence(options={}){
 const adapter=nativeExecutionAdapter();
 if(!adapter)return collectionHold('CONSUMER_HOST_UNVERIFIED');
 try{return await collectPinnedExecutionEvidence({...options,root:process.cwd(),...adapter});}
 catch{return collectionHold('EVIDENCE_UNAVAILABLE');}
}

/** Native source collector additionally bound to exact squash/package trees.
 * Protected-host admission does not authenticate caller-supplied event pins.
 */
export async function collectNativePackagedSourceExecutionEvidence(options={}){
 const adapter=nativeExecutionAdapter();
 if(!adapter)return collectionHold('CONSUMER_HOST_UNVERIFIED');
 try{return await collectPackagedSourceExecutionEvidence({...options,root:process.cwd(),...adapter});}
 catch{return collectionHold('EVIDENCE_UNAVAILABLE');}
}

const PLAN_MODULES=['scripts/regression-suite.mjs','scripts/regression-shards.mjs','scripts/regression-execution.mjs','scripts/run-regressions.mjs','scripts/lib/regression-execution-observation.mjs'];
const gitHash=(kind,raw)=>createHash('sha1').update(kind+' '+raw.length+'\0').update(raw).digest('hex');
const sha256=raw=>createHash('sha256').update(raw).digest('hex');
const safeTreePath=name=>typeof name==='string'&&name.length>0&&name.length<=4096&&!name.includes('\\')&&!name.includes('\0')&&!name.split('/').some(s=>!s||s==='.'||s==='..'||s.toLowerCase()==='.git');
// Parse the exact native cat-file protocol; reported object IDs are never trusted.
export function parseGitBlobBatch(bytes,ids){
 if(!Buffer.isBuffer(bytes)||bytes.length>32*1024*1024+4096||!Array.isArray(ids)||ids.length<1||ids.length>16||new Set(ids).size!==ids.length||ids.some(id=>!valid(SHA,id)))fail('invalid git batch');
 const result=new Map();let offset=0;
 for(const id of ids){
  const end=bytes.indexOf(10,offset);if(end<offset||end-offset>80)fail('invalid git batch header');
  const header=bytes.subarray(offset,end).toString('ascii'),m=/^([a-f0-9]{40}) blob (0|[1-9][0-9]*)$/.exec(header);
  if(!m||m[1]!==id||!bytes.subarray(offset,end).equals(Buffer.from(header,'ascii')))fail('git batch identity or type');
  const size=Number(m[2]);offset=end+1;
  if(!Number.isSafeInteger(size)||size>2*1024*1024||offset+size>=bytes.length||bytes[offset+size]!==10)fail('git batch size or framing');
  const raw=bytes.subarray(offset,offset+size);if(gitHash('blob',raw)!==id)fail('git batch digest');
  result.set(id,raw);offset+=size+1;
 }
 if(offset!==bytes.length)fail('git batch trailing bytes');return result;
}
function pinnedGit(root){
 if(typeof root!=='string'||!path.isAbsolute(root))fail('absolute git repository required');
 const env={...Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.startsWith('GIT_'))),GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
 const git=(args,options={})=>execFileSync('git',['--no-replace-objects',...args],{cwd:root,env,timeout:10000,maxBuffer:2*1024*1024,stdio:['pipe','pipe','pipe'],...options});
 if(git(['rev-parse','--show-object-format']).toString('utf8').trim()!=='sha1')fail('unsupported git object format');
 const cache=new Map();let total=0;
 function object(kind,sha){
  if(!valid(SHA,sha))fail('invalid git object ID');
  const k=kind+':'+sha;if(cache.has(k))return cache.get(k);
  if(cache.size>=12000)fail('git object inventory limit');
  const raw=git(['cat-file',kind,sha]);total+=raw.length;
  if(total>128*1024*1024||gitHash(kind,raw)!==sha)fail('git object digest or size');
  cache.set(k,raw);return raw;
 }
 function commit(sha){
  const header=object('commit',sha).toString('utf8').split('\n\n',1)[0].split('\n'),trees=header.filter(l=>l.startsWith('tree ')),parents=header.filter(l=>l.startsWith('parent ')).map(l=>l.slice(7));
  if(trees.length!==1||!valid(SHA,trees[0].slice(5))||parents.some(p=>!valid(SHA,p)))fail('invalid commit identity');
  return {tree:trees[0].slice(5),parents};
 }
 function tree(sha){
  const map=new Map();
  function walk(id,prefix,depth){
   if(depth>64)fail('git tree depth');
   const raw=object('tree',id);let i=0;
   while(i<raw.length){
    const space=raw.indexOf(32,i),nul=raw.indexOf(0,space+1);
    if(space<=i||nul<=space+1||nul+21>raw.length)fail('malformed git tree');
    const mode=raw.subarray(i,space).toString('ascii'),name=new TextDecoder('utf-8',{fatal:true}).decode(raw.subarray(space+1,nul)),oid=raw.subarray(nul+1,nul+21).toString('hex'),relative=prefix+name;
    if(name.includes('/')||!safeTreePath(relative)||!['40000','100644','100755','120000','160000'].includes(mode)||map.has(relative)||map.size>=50000)fail('unsafe or duplicate git tree entry');
    map.set(relative,{mode,sha:oid});i=nul+21;
    if(mode==='40000')walk(oid,relative+'/',depth+1);
   }
  }
  walk(sha,'',0);return map;
 }
 function prefetchBlobs(ids){
  if(!Array.isArray(ids)||ids.some(id=>!valid(SHA,id)))fail('invalid blob inventory');
  const missing=[...new Set(ids)].filter(id=>!cache.has('blob:'+id));
  if(cache.size+missing.length>12000)fail('git object inventory limit');
  for(let i=0;i<missing.length;i+=16){
   const chunk=missing.slice(i,i+16),rows=parseGitBlobBatch(git(['cat-file','--batch'],{input:chunk.join('\n')+'\n',maxBuffer:32*1024*1024+4096}),chunk);
   const size=[...rows.values()].reduce((n,b)=>n+b.length,0);
   if(total+size>128*1024*1024)fail('git object digest or size');
   total+=size;for(const [id,raw] of rows)cache.set('blob:'+id,raw);
  }
 }
 return {commit,tree,blob:sha=>object('blob',sha),prefetchBlobs};
}
// Match the exact pinned Git objects, not a reported build hash or PR title.
// Independent run/checkout provenance remains a separate requirement.
function inspectMergePackageTrees(git,{baseSha,headSha,checkoutSha,mergeSha,packageSha}={}){
 const pins=[baseSha,headSha,checkoutSha,mergeSha,packageSha];
 if(pins.some(s=>!valid(SHA,s))||new Set(pins).size!==pins.length)fail('invalid merge/package pins');
 const base=git.commit(baseSha),head=git.commit(headSha),checkout=git.commit(checkoutSha),merge=git.commit(mergeSha),pack=git.commit(packageSha);
 if([base,head,checkout,merge,pack].some(c=>!c||!valid(SHA,c.tree)||!Array.isArray(c.parents)))fail('invalid pinned commit objects');
 if(checkout.parents.length!==2||checkout.parents[0]!==baseSha||checkout.parents[1]!==headSha||
    merge.parents.length!==1||merge.parents[0]!==baseSha||
    pack.parents.length!==1||pack.parents[0]!==mergeSha)fail('merge/package parent mismatch');
 if(checkout.tree!==merge.tree)fail('tested checkout and squash tree differ');
 const old=git.tree(merge.tree),next=git.tree(pack.tree),zipPath='MID-professional-replacement.zip';
 const zip=next.get(zipPath),prior=old.get(zipPath);
 if(!zip||zip.mode!=='100644'||!valid(SHA,zip.sha)||(prior&&(prior.mode!=='100644'||prior.sha===zip.sha)))fail('missing, unsafe or unchanged release ZIP');
 if(next.size!==old.size+(prior?0:1))fail('non-ZIP tree inventory drift');
 for(const [name,entry] of old){
  if(name===zipPath)continue;
  const newer=next.get(name);
  if(!newer||entry.mode!==newer.mode||entry.sha!==newer.sha)fail('non-ZIP tree content or mode drift');
 }
 return Object.freeze({schema:'mid.merge-package-tree-observation.v1',status:'PINNED_GIT_TREES_MATCH_ONLY',
  baseSha,headSha,checkoutSha,mergeSha,packageSha,checkoutTreeSha:checkout.tree,packageTreeSha:pack.tree,zipBlobSha:zip.sha,
  pinnedTreeMatch:true,zipOnlyDelta:true,eventProvenanceVerified:false,testedMergeTreeVerified:false,zipBytesVerified:false,
  snapshotProvenanceVerified:false,producerAuthenticated:false,inputParityVerified:false,writeAuthorized:false,...authority});
}
/** Reuse the bounded SHA-1 object reader. Caller pins are NOT authority. */
export function deriveMergePackageTreeLineage({root,...pins}={}){
 return inspectMergePackageTrees(pinnedGit(root),pins);
}

/** Reconstruct expected execution from immutable Git objects, without executing
 * candidate code. Caller must independently establish event and snapshot pins.
 */
export async function deriveExecutionExpectations({root,phase,headSha,baseSha=null,eventSha,checkoutSha,workflowSha}={}){
 if(!['source','installer'].includes(phase)||[headSha,eventSha,checkoutSha,workflowSha].some(s=>!valid(SHA,s))||eventSha!==checkoutSha||(phase==='source'?!valid(SHA,baseSha)||baseSha===headSha:baseSha!==null||headSha!==checkoutSha))fail('independent commit pins');
 const git=pinnedGit(root),checkout=git.commit(checkoutSha),workflow=git.commit(workflowSha);
 if(phase==='source'&&(checkout.parents.length!==2||checkout.parents[0]!==baseSha||checkout.parents[1]!==headSha))fail('synthetic merge parent mismatch');
 const entries=git.tree(checkout.tree),workflowEntries=workflow.tree===checkout.tree?entries:git.tree(workflow.tree);
 function regular(name,map=entries){const e=map.get(name);if(!safeTreePath(name)||!e||!['100644','100755'].includes(e.mode))fail('missing or unsafe tracked input');return e;}
 const workflowPath=profiles[phase].path,workflowBlob=regular(workflowPath,workflowEntries).sha;
 if(regular(workflowPath).sha!==workflowBlob)fail('workflow definition differs from checked out tree');
 for(const name of PLAN_MODULES){
  const raw=git.blob(regular(name).sha),trusted=await readFile(new URL('../../'+name,import.meta.url));
  if(!raw.equals(trusted))fail('planner or observer implementation drift');
 }
 const baseline=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(git.blob(regular('MID_BASELINE.json').sha)));
 const names=[...entries.keys()].filter(n=>/^scripts\/test-[^/]*\.mjs$/i.test(n)).map(n=>n.slice(8)).sort();
 if(!names.length||names.length>3000||names.some(n=>!/^test-[a-zA-Z0-9._-]+\.mjs$/.test(n)))fail('invalid tracked test inventory');
 const expectedPaths=names.map(n=>'scripts/'+n);
 for(const k of ['requiredRegressionTests','regressionTests']){
  const list=baseline[k];if(!Array.isArray(list)||list.length!==names.length||new Set(list).size!==names.length||JSON.stringify([...list].sort())!==JSON.stringify(expectedPaths))fail('baseline test inventory mismatch');
 }
 git.prefetchBlobs(names.map(n=>regular('scripts/'+n).sha));
 const hashes=new Map(names.map(n=>[n,sha256(git.blob(regular('scripts/'+n).sha))]));
 const heavy=Object.values(REGRESSION_HEAVY_SHARDS).flat(),heavySet=new Set(heavy);
 if(heavySet.size!==heavy.length||heavy.some(n=>!hashes.has(n)))fail('heavy test inventory mismatch');
 const core=regressionCoreSubshards(names.filter(n=>!heavySet.has(n)));
 const syntheticRoot=path.resolve('/mid-pinned-tree');let unsafe=false;
 const readModule=async file=>{
  const relative=path.relative(syntheticRoot,file);
  if(path.isAbsolute(relative)||!safeTreePath(relative)){unsafe=true;fail('module path escapes pinned tree');}
  const segments=relative.split('/');
  for(let i=1;i<segments.length;i++){const ancestor=entries.get(segments.slice(0,i).join('/'));if(ancestor&&ancestor.mode!=='40000'){unsafe=true;fail('unsafe module ancestor');}}
  const e=entries.get(relative);
  if(!e||e.mode==='40000'){const error=Error('module absent or directory in pinned tree');error.code=e?'EISDIR':'ENOENT';throw error;}
  try{return git.blob(regular(relative).sha).toString('utf8');}catch(error){unsafe=true;throw error;}
 };
 const plans=new Map(),expected=[];
 for(const slot of slots){
  const {shard,mapGroup}=slot;let p=plans.get(shard);
  if(!p){const members=core[shard]??REGRESSION_HEAVY_SHARDS[shard];if(!Array.isArray(members)||!members.length)fail('missing shard plan');try{p=await regressionExecutionPlan(syntheticRoot,members,{readModule});}catch{fail('unverified module or test bytes');}plans.set(shard,p);}
  const tests=[...p.parallel,...p.serial].sort().map(name=>({name,sha256:hashes.get(name)}));
  if(unsafe||tests.some(t=>!valid(HASH,t.sha256)))fail('unverified module or test bytes');
  expected.push({shard,mapGroup,eventSha,checkoutSha,workflowSha,executionPlanSha256:sha256(JSON.stringify({shard,mapGroup,parallel:p.parallel,serial:p.serial})),tests});
 }
 return {schema:'mid.execution-expectation.v1',status:'PINNED_GIT_PLAN_DERIVED_ONLY',phase,headSha,baseSha,checkoutTreeSha:checkout.tree,workflowBlobSha:workflowBlob,expected,suite:names.map(name=>({name,sha256:hashes.get(name)})),snapshotProvenanceVerified:false,eventProvenanceVerified:false,casePlanVerified:false,inputParityVerified:false,...authority};
}

/** Join immutable Git-derived expectations to the bounded collector. Never take
 * expectations from downloaded reports. Explicit pins still need an independent
 * provenance check; this diagnostic bridge does not attest or authorize reuse.
 */
export async function collectPinnedExecutionEvidence({root,phase,headSha,baseSha=null,eventSha,checkoutSha,workflowSha,runId,attempt,get,download,releaseIdentity}={}){
 if(!positive(runId)||!positive(attempt)||typeof get!=='function'||typeof download!=='function')return collectionHold('BAD_INPUT');
 let plan;
 try{plan=await deriveExecutionExpectations({root,phase,headSha,baseSha,eventSha,checkoutSha,workflowSha});}
 catch{return collectionHold('PINNED_PLAN_UNVERIFIED');}
 const collected=await collectExecutionEvidence({phase,headSha,runId,attempt,expected:plan.expected,get,download,releaseIdentity});
 if(collected.status!=='MATCHED_DIGEST_BOUND_RUN_ONLY')return collected;
 return {...collected,status:'MATCHED_PINNED_PLAN_AND_DIGEST_BOUND_RUN_ONLY',
  checkoutSha,checkoutTreeSha:plan.checkoutTreeSha,workflowSha,workflowBlobSha:plan.workflowBlobSha,
  testCount:plan.suite.length,gitPlanDerived:true,snapshotProvenanceVerified:false,eventProvenanceVerified:false};
}

/** Bind the same source run/plan pins to the tested tree, squash and ZIP-only
 * package before any API read. This remains observation, not promotion proof.
 */
export async function collectPackagedSourceExecutionEvidence({root,headSha,baseSha,eventSha,checkoutSha,workflowSha,mergeSha,packageSha,runId,attempt,get,download}={}){
 if(!positive(runId)||!positive(attempt)||typeof get!=='function'||typeof download!=='function')return collectionHold('BAD_INPUT');
 let lineage;
 try{lineage=deriveMergePackageTreeLineage({root,baseSha,headSha,checkoutSha,mergeSha,packageSha});}
 catch{return collectionHold('MERGE_PACKAGE_LINEAGE_UNVERIFIED');}
 const collected=await collectPinnedExecutionEvidence({root,phase:'source',headSha,baseSha,eventSha,checkoutSha,workflowSha,runId,attempt,get,download});
 if(collected.status!=='MATCHED_PINNED_PLAN_AND_DIGEST_BOUND_RUN_ONLY')return collected;
 return {...collected,status:'MATCHED_PACKAGED_SOURCE_EXECUTION_ONLY',mergePackageLineage:lineage};
}
