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
const profiles={source:{path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',name:'MID-Agent-Quellstand prüfen',core:'Core-Regression',heavy:'Heavy-Regression',coreStep:'Disjunkten Core-Regressionsteil vollständig ausführen',heavyStep:'Isolierten Heavy-Regression-Shard vollständig ausführen'},installer:{path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',name:'MID-Release aus ZIP installieren und veröffentlichen',core:'Release-Core-Regression',heavy:'Release-Heavy',coreStep:'Disjunkten Core-Regressionsanteil ohne Testsprung prüfen',heavyStep:'Vollständigen Heavy-Anteil des gleichen Releases prüfen'}};
const slots=Object.freeze([...Array.from({length:4},(_,i)=>Object.freeze({shard:`core-${i+1}/4`,mapGroup:'',timing:`core-shard-${i}`})),...['heavy-browser-state','heavy-native-map','heavy-mountain-visual',...Array(3).fill('heavy-unified-map')].map((shard,i)=>Object.freeze({shard,mapGroup:i<3?'':`${i-2}/3`,timing:String(i)}))]);
const key=x=>`${x.shard}|${x.mapGroup}`;
const inputs=['sourceInputsSha256','buildPayloadSha256','dependencySha256','environmentSha256','runtimeSha256','testConfigSha256'];
const authority={signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false};
function fullPage(page,field){
 if(!isObject(page)||!Number.isSafeInteger(page.total_count)||page.total_count<0||page.total_count>=100||!Array.isArray(page[field])||page[field].length!==page.total_count)fail('incomplete '+field+' inventory');
 return page[field];
}
function jobName(profile,slot){return slot.shard.startsWith('core-')?`${profile.core} · ${slot.shard}`:`${profile.heavy} · ${slot.shard} ·${slot.mapGroup?' '+slot.mapGroup:''}`}
export function observeRegressionGate(phase,{run,jobs,artifacts}){
 const p=phase==='source'||phase==='installer'?profiles[phase]:null;
 if(!p||!isObject(run)||!positive(run.id)||!positive(run.run_attempt)||!valid(SHA,run.head_sha)||run.name!==p.name||run.path!==p.path||run.event!==p.event||run.status!=='completed'||run.conclusion!=='success'||run.repository?.id!==RID||run.repository?.full_name!==REPO||run.head_repository?.id!==RID||run.head_repository?.full_name!==REPO)fail('foreign or unsuccessful '+phase+' run');
 const index=new Map(),ids=new Set();
 for(const j of fullPage(jobs,'jobs')){
  if(!isObject(j)||!positive(j.id)||ids.has(j.id)||typeof j.name!=='string'||index.has(j.name)||j.run_id!==run.id||j.run_attempt!==run.run_attempt||j.head_sha!==run.head_sha||j.workflow_name!==p.name||j.status!=='completed')fail('duplicate or foreign '+phase+' job');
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
function parseTimingArchive(metadata,archive){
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
 try{report=parseTimingArchive(metadata,archive);}catch{fail('timing archive bytes or format rejected');}
 const observed=observeExecutionReport(phase,gate,{artifactId,report,expected});
 return {...observed,status:'MATCHED_DIGEST_BOUND_EXECUTION_ONLY',archiveDigestVerified:true,artifactDigest:metadata.digest,artifactBytes:metadata.size_in_bytes};
}
