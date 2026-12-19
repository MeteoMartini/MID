// Read-only MID phase timings. Phases are diagnostic, NOT release gates.
// Every duration is seconds; missing timestamps are null, never zero.
// Parallel jobs are unioned for WALL time and summed for RUNNER work.
// Installer-only refinements of existing diagnostics; no extra workflow or gate.
const DETAIL_PHASES=Object.freeze(['signer','consumer_verify','consumer_receipt','pages_restore','pages_retain','pages_upload','pages_verify','pages_deploy','pages_backoff']);
const PHASES=Object.freeze(['queue','setup','npm','build','core','heavy','bot','package','worker','pages','stable',...DETAIL_PHASES]);
const JOB_PATTERNS=Object.freeze({
 core:/^(?:Source-Kern vollständig prüfen|Core-Regression ·|Release-Core(?:,| |-))/,
 heavy:/^(?:Heavy-Regression ·|Release-Heavy ·)/,
 bot:/^(?:PR mergen, Release-ZIP erzeugen und Installer starten|Bewährten MID-Installer explizit starten)$/,
 package:/^(?:Release-ZIP prüfen und immutable Snapshot vorbereiten|Vollständig geprüften Release sammeln und committen)$/,
 worker:/^Geprüften MID-Worker sicher automatisch veröffentlichen$/,
 pages:/^(?:GitHub-Pages-Artefakt parallel vorbereiten|MID auf GitHub Pages veröffentlichen · Versuch [1-9]\d*)$/,
 signer:/^Installer-Build unabhängig prüfen und signieren$/,
 stable:/^Erfolgreichen Pages-\/Worker-Release finalisieren$/
});
const STEP_PATTERNS=Object.freeze({
 setup:/^(?:Set up job|Node\.js \d+|Node\.js 22|Qualifizierte Node-Version|Verpflichtende Browserlaufzeiten separat vorbereiten|Python .*einrichten|Setup (?:Node|Python))/i,
 npm:/^(?:Abhängigkeiten reproduzierbar installieren|npm ci(?: |$)|(?:npm-|NPM-)?Abhängigkeiten .*installieren)/i,
 build:/^(?:SHA-identischen Produktionsbuild|Unabhängige Installation und Buildinventur|Produktionsbuild|npm run build(?: |$)|Web-Produktionsbuild)/i
});
// Exact existing Installer step labels, scoped to their owning job. A step
// with the same name elsewhere is not evidence about production Pages.
const PAGES_STEPS=Object.freeze({
 pages_restore:/^(?:Bereits veröffentlichten kostenfreien RUC-Snapshot für Artefakt erhalten|RUC-Snapshot nur bei (?:weiterhin )?fehlendem Artefakt erneut herstellen)$/,
 pages_retain:/^Frischen Fast-Snapshot aus dem aktiven Pages-Artefakt erhalten$/,
 pages_upload:/^(?:Pages-Artefakt vor Worker-Abschluss hochladen|Pages-Artefakt nur bei Bedarf hochladen · Versuch [23])$/,
 pages_verify:/^(?:RUC-Snapshot innerhalb der Pages-Sperre auf Aktualität prüfen|RUC-Snapshot unmittelbar vor Deployment erneut prüfen|Aktiven Fast-Stand unmittelbar vor Installer-Deploy bestätigen)$/,
 pages_deploy:/^GitHub-Pages-Deployment · Versuch [123]$/,
 pages_backoff:/^(?:Backoff vor zweitem Pages-Versuch|Längerer Backoff vor letztem Pages-Versuch)$/
});
const PAGES_COOLDOWN=/^Pages-Retry abkühlen · [12]$/;
// Installer matrix step names are exact; same labels in other jobs are not evidence.
const CONSUMER_OWNER=/^Release-(?:Core-Regression|Heavy) · .+$/;
const CONSUMER_STEPS=Object.freeze({
 consumer_verify:/^Signierten Installer-Build vor Regressionen unabhängig prüfen$/,
 consumer_receipt:/^Unveränderliche Consumerquittung übertragen$/
});
// GitHub REST job/step timestamps can be UTC or explicit numeric offsets.
// Reject normalization of impossible calendar dates, 24:00 and zone-less values.
export const timingStamp=value=>{
 if(typeof value!=='string')return null;
 const match=/^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.exec(value);
 if(!match)return null;
 const local=Date.parse(match[1]+'Z'), instant=Date.parse(value);
 if(!Number.isFinite(local)||!Number.isFinite(instant)||new Date(local).toISOString().slice(0,19)!==match[1])return null;
 return instant;
};
const stamp=timingStamp;
// Equal instants represented with different offsets are the same timestamp.
// Invalid raw values remain distinct from all valid instant keys.
export const timingKey=value=>{
 const parsed=timingStamp(value);
 return parsed===null?['raw',value]:['instant',parsed];
};
const percentile=(values,p)=>{
 const x=values.filter(Number.isFinite).sort((a,b)=>a-b);
 return x.length?x[Math.max(0,Math.ceil(x.length*p)-1)]:null;
};
const empty=()=>({observed:0,missing:0,wallSeconds:null,spanSeconds:null,runnerSeconds:null});
const windows=intervals=>{
 const list=intervals.slice().sort((a,b)=>a.start-b.start);
 let begin=null,end=null,union=0;
 for(const v of list){
  if(begin===null){begin=v.start;end=v.end;}
  else if(v.start>end){union+=end-begin;begin=v.start;end=v.end;}
  else end=Math.max(end,v.end);
 }
 if(begin!==null)union+=end-begin;
 return {wallSeconds:Math.round(union/1000),
   spanSeconds:list.length?Math.round((Math.max(...list.map(v=>v.end))-list[0].start)/1000):null,
   runnerSeconds:Math.round(list.reduce((sum,v)=>sum+(v.end-v.start),0)/1000)};
};
const records=(run,fromSteps)=>{
 if(!run||!Array.isArray(run.jobs))throw Error('Invalid timing run');
 if(run.previousAttemptJobs!==undefined&&!Array.isArray(run.previousAttemptJobs))
  throw Error('Invalid previous attempt jobs');
 const seen=new Set(),out=[];
 for(const job of [...run.jobs,...(run.previousAttemptJobs||[])]){
  if(!job||typeof job.name!=='string')throw Error('Untrusted timing job');
  if(job.conclusion==='skipped')continue;
  const entries=fromSteps?(Array.isArray(job.steps)?job.steps:[]):[job];
  for(const entry of entries){
   if(!entry||typeof entry.name!=='string')throw Error('Untrusted timing step');
   if(entry.conclusion==='skipped')continue;
   const key=JSON.stringify([job.name,timingKey(job.started_at),timingKey(job.completed_at),entry.name,
      timingKey(entry.started_at),timingKey(entry.completed_at)]);
   if(seen.has(key))continue;
   seen.add(key);
   out.push({name:entry.name,jobName:job.name,start:stamp(entry.started_at),end:stamp(entry.completed_at),
    stepInventoryMissing:!fromSteps&&(!Array.isArray(job.steps)||job.steps.length===0)});
  }
 }
 return out;
};
function summarizeSelected(rows,pattern){
 const relevant=rows.filter(row=>pattern.test(row.name));
 if(!relevant.length)return empty();
 const missing=relevant.filter(x=>x.start===null||x.end===null||x.end<x.start).length;
 if(missing)return {observed:relevant.length,missing,...{wallSeconds:null,spanSeconds:null,runnerSeconds:null}};
 return {observed:relevant.length,missing:0,...windows(relevant)};
}
export function analyzeRunPhases(run){
 const jobs=records(run,false),steps=records(run,true),phases={};
 const missingGenericInventories=jobs.filter(j=>j.stepInventoryMissing).length;
 for(const phase of PHASES){
  if(phase==='queue'){
   const created=stamp(run.created_at);
   const starts=jobs.filter(j=>j.start!==null).map(j=>j.start);
   const first=starts.length?Math.min(...starts):null;
   // Missing start on any executed job makes the earliest queue start unknowable.
   const valid=created!==null&&first!==null&&jobs.every(j=>j.start!==null)&&first>=created;
   phases.queue={observed:valid?1:0,missing:valid?0:1,
      wallSeconds:valid?Math.round((first-created)/1000):null,
      spanSeconds:valid?Math.round((first-created)/1000):null,
      runnerSeconds:null};
   }else if(Object.hasOwn(PAGES_STEPS,phase)||Object.hasOwn(CONSUMER_STEPS,phase)){
   const consumer=Object.hasOwn(CONSUMER_STEPS,phase);
   const owner=consumer?CONSUMER_OWNER:phase==='pages_backoff'?PAGES_COOLDOWN:JOB_PATTERNS.pages;
   const relevant=steps.filter(s=>owner.test(s.jobName));
   const missingInventories=jobs.filter(j=>owner.test(j.name)&&j.stepInventoryMissing).length;
   const measured=summarizeSelected(relevant,consumer?CONSUMER_STEPS[phase]:PAGES_STEPS[phase]);
   // Unknown step inventory is not proof that a substep was skipped or absent.
   phases[phase]=missingInventories?{...empty(),observed:measured.observed,missing:measured.missing+missingInventories}:measured;
  }else{
   const pattern=JOB_PATTERNS[phase]||STEP_PATTERNS[phase];
   const jobLevel=Object.hasOwn(JOB_PATTERNS,phase);
   const measured=summarizeSelected(jobLevel?jobs:steps,pattern);
   // Generic setup/npm/build steps can occur in any executed job.
   // An absent step inventory must not shorten these observed totals.
   const missingInventories=jobLevel?0:missingGenericInventories;
   phases[phase]=missingInventories?{...empty(),observed:measured.observed,missing:measured.missing+missingInventories}:measured;
  }
 }
 return {runId:run.id??null,conclusion:run.conclusion??null,headSha:run.head_sha??null,phases};
}
export function analyzePhaseCohort(runs){
 if(!Array.isArray(runs))throw Error('Invalid phase cohort');
 const observations=runs.map(analyzeRunPhases),summary={};
 for(const phase of PHASES){
  const accepted=observations.filter(o=>o.conclusion==='success');
  const measured=accepted.map(o=>o.phases[phase]).filter(p=>p.observed>0&&p.missing===0);
  const incomplete=accepted.filter(o=>o.phases[phase].missing>0).length;
  const absent=accepted.filter(o=>o.phases[phase].observed===0&&o.phases[phase].missing===0).length;
  summary[phase]={successfulRuns:accepted.length,measuredRuns:measured.length,
   incompleteRuns:incomplete,absentRuns:absent,
   p50WallSeconds:percentile(measured.map(p=>p.wallSeconds),.5),
   p95WallSeconds:percentile(measured.map(p=>p.wallSeconds),.95),
   p50RunnerSeconds:percentile(measured.map(p=>p.runnerSeconds),.5),
   p95RunnerSeconds:percentile(measured.map(p=>p.runnerSeconds),.95)};
 }
 return {schema:'mid.cicd-stages.v1',releaseAuthorized:false,reuseAuthorized:false,
  observations,summary};
}
const fmt=v=>v===null?'n/a':(v/60).toFixed(2)+' min';
export function renderPhaseMarkdown(byWorkflow){
 let text='## MID – Phase-normalized read-only CI/CD diagnostics\n\n';
 text+='Measured phases are **not additive**: parallel jobs overlap; job-level Core/Heavy include their own setup and builds. ';
 text+='Queue is workflow creation to earliest measured job start, not individual matrix queueing. ';
 text+='Skipped steps are excluded; absence, incomplete timestamps and true measured zero stay distinct. ';
 text+='Pages verification measures recognized RUC guard steps (Full/Fast), not deployment success; backoff measures the executed step, including an intentional no-op, not configured sleep. ';
 text+='Consumer phases measure executed check/receipt steps, not successful reuse or saved build time. ';
 text+='P50/P95 apply only to **successful runs with observed complete timestamps** within the same workflow; '; 
 text+='no estimate, automated release permission, signed evidence or A/B production equivalence is implied.\n\n';
 text+='| Workflow | Phase | Measured / successes | Missing | Absent | Wall P50 | Wall P95 | Runner P50 | Runner P95 |\n';
 text+='|---|---|---:|---:|---:|---:|---:|---:|---:|\n';
 for(const [workflow,result] of Object.entries(byWorkflow)){
  for(const [phase,p] of Object.entries(result.summary)){
   // Keep the existing report compact when a workflow has no Installer phases.
   if(DETAIL_PHASES.includes(phase)&&p.measuredRuns===0&&p.incompleteRuns===0)continue;
   text+='| '+workflow.replaceAll('|','\\|')+' | '+phase+' | '+p.measuredRuns+'/'+p.successfulRuns+
    ' | '+p.incompleteRuns+' | '+p.absentRuns+' | '+fmt(p.p50WallSeconds)+' | '+fmt(p.p95WallSeconds)+
    ' | '+fmt(p.p50RunnerSeconds)+' | '+fmt(p.p95RunnerSeconds)+' |\n';
  }
 }
 return text;
}
