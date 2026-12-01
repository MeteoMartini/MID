import test from 'node:test';
import assert from 'node:assert/strict';
import {collectReleaseRetrySnapshot,collectLiveReleaseRetrySnapshot,exactRetryLogCapture} from './release-self-heal-collector.mjs';
const repo='MeteoMartini/MID',runId=42,attempt=1,head='a'.repeat(40),stable='b'.repeat(40),time='2026-11-29T08:51:21Z';
const run='actions/runs/42',original=run+'/attempts/1',jobs=original+'/jobs?per_page=100';
const root='https://api.github.com/repos/'+repo+'/';
const base=()=>{const r={id:runId,workflow_id:315863138,run_number:6,run_attempt:1,repository:{id:1305110795,full_name:repo},head_repository:{id:1305110795,full_name:repo},path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:head,actor:{id:8},triggering_actor:{id:8},created_at:time,run_started_at:time,updated_at:time,status:'completed',conclusion:'failure'};return {'branches/main':{name:'main',protected:true,commit:{sha:head}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:stable}},[run]:structuredClone(r),[original]:structuredClone(r),[jobs]:{total_count:2,jobs:[{id:10,name:'preflight',run_id:runId,run_attempt:1,head_sha:head,head_branch:'main',status:'completed',conclusion:'failure',steps:[]},{id:11,name:'publish',run_id:runId,run_attempt:1,head_sha:head,head_branch:'main',status:'completed',conclusion:'skipped',steps:[]}]}};};
const readonly=r=>{for(const k of ['retryAuthorized','writeAuthorized','releaseAuthorized','logCompletenessVerified'])assert.equal(r[k],false,k);};
async function replay(mutate=()=>{},drift=()=>{}){const data=base(),calls=[];mutate(data);const r=await collectReleaseRetrySnapshot({runId,attempt,get:async p=>{calls.push(p);const v=structuredClone(data[p]);drift(v,p,calls.filter(x=>x===p).length);return v;}});readonly(r);assert.ok(calls.length<=10);return {r,calls};}
test('current and historical attempts, bounded ten GETs, no authorization',async()=>{const {r,calls}=await replay();assert.equal(r.reason,'CURRENT_METADATA_ONLY');assert.equal(r.metadataQualified,true);assert.equal(r.totalJobs,2);assert.equal(calls.length,10);assert.equal(r.failed[0].id,10);for(const patch of [{run_attempt:2,conclusion:'success'},{run_attempt:2,status:'in_progress',conclusion:null}])assert.equal((await replay(d=>Object.assign(d[run],patch))).r.reason,'HISTORICAL_ONLY');assert.equal((await replay(d=>d['branches/mid-stable'].commit.sha=head)).r.reason,'HISTORICAL_ONLY');});
const invalid=[
 ['foreign repository',d=>d[original].repository.full_name='other/repo','UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['same name different repo id',d=>d[original].head_repository.id=99,'UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['different workflow',d=>d[original].workflow_id=99,'UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['consistent foreign workflow IDs',d=>{d[run].workflow_id=d[original].workflow_id=99;},'UNEXPECTED_LATEST'],
 ['consistent foreign repository IDs',d=>{for(const r of [d[run],d[original]])r.repository.id=r.head_repository.id=99;},'UNEXPECTED_LATEST'],
 ['duplicate step number',d=>{const s={number:1,name:'build',status:'completed',conclusion:'success'};d[jobs].jobs[0].steps=[s,{...s}];},'JOB_IDENTITY_MISMATCH'],
 ['nonterminal step',d=>{d[jobs].jobs[0].steps=[{number:1,name:'build',status:'in_progress',conclusion:null}];},'JOB_IDENTITY_MISMATCH'],
 ['different actor',d=>d[original].actor.id=99,'UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['different run number',d=>d[original].run_number=99,'UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['wrong event',d=>d[original].event='push','UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['invalid timestamp',d=>d[original].updated_at='2026-02-30T00:00:00Z','UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['invalid timestamp suffix',d=>d[original].updated_at=time+'\n','UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['invalid SHA suffix',d=>d[original].head_sha=head+'\n','UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['invalid latest status',d=>d[run].status='unknown','UNEXPECTED_LATEST'],
 ['wrong original attempt',d=>d[original].run_attempt=2,'UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['original successful',d=>d[original].conclusion='success','UNEXPECTED_ORIGINAL_ATTEMPT'],
 ['mixed job attempt',d=>d[jobs].jobs[0].run_attempt=2,'JOB_IDENTITY_MISMATCH'],
 ['mixed job head',d=>d[jobs].jobs[0].head_sha=stable,'JOB_IDENTITY_MISMATCH'],
 ['mixed job branch',d=>d[jobs].jobs[0].head_branch='other','JOB_IDENTITY_MISMATCH'],
 ['job nonterminal',d=>d[jobs].jobs[0].status='in_progress','JOB_IDENTITY_MISMATCH'],
 ['duplicate job id',d=>d[jobs].jobs[1].id=10,'JOB_IDENTITY_MISMATCH'],
 ['duplicate job name',d=>d[jobs].jobs[1].name='preflight','JOB_IDENTITY_MISMATCH'],
 ['truncated inventory',d=>d[jobs].total_count=3,'INCOMPLETE_INVENTORY'],
 ['full page ambiguous',d=>d[jobs].total_count=100,'INCOMPLETE_INVENTORY'],
 ['unprotected ref',d=>d['branches/main'].protected=false,'READ_FAILED'],
 ['same-attempt disagreement',d=>d[original].triggering_actor.id=9,'LATEST_ATTEMPT_MISMATCH'],
];
for(const [name,mutate,reason] of invalid)test(name,async()=>assert.equal((await replay(mutate)).r.reason,reason));
for(const [name,p,patch,reason] of [['main drift','branches/main',v=>v.commit.sha='c'.repeat(40),'REF_DRIFT'],['stable drift','branches/mid-stable',v=>v.commit.sha='c'.repeat(40),'REF_DRIFT'],['latest attempt drift',run,v=>v.run_attempt=2,'RUN_DRIFT'],['original metadata drift',original,v=>v.triggering_actor.id=99,'RUN_DRIFT']])test(name,async()=>assert.equal((await replay(()=>{},(v,path,n)=>{if(path===p&&n===2)patch(v);})).r.reason,reason));
test('second complete inventory rejects job/step drift and incomplete readback; ordering is immaterial',async()=>{
 const step={number:1,name:'build',status:'completed',conclusion:'success'};
 const setup=d=>{d[jobs].jobs[0].steps=[step,{...step,number:2,name:'audit'}];};
 for(const mutate of [v=>v.jobs[0].conclusion='success',v=>v.jobs[0].steps[0].conclusion='failure',v=>v.jobs[0].steps[0].name='other',v=>v.jobs[0].id++,v=>{v.jobs.pop();},v=>v.jobs[0].steps.pop()]){
  const {r}=await replay(setup,(v,p,n)=>{if(p===jobs&&n===2)mutate(v);});assert.equal(r.reason,'JOB_INVENTORY_DRIFT');
 }
 const {r,calls}=await replay(setup,(v,p,n)=>{if(p===jobs&&n===2){v.jobs.reverse();v.jobs.find(j=>j.id===10).steps.reverse();}});
 assert.equal(r.reason,'CURRENT_METADATA_ONLY');assert.equal(calls.filter(p=>p===jobs).length,2);
});
const profileNames=['Release-ZIP prüfen und immutable Snapshot vorbereiten','Release-Core, Build, Audit und iOS prüfen',...[1,2,3,4].map(n=>'Release-Core-Regression · core-'+n+'/4'),'Release-Heavy · heavy-browser-state ·','Release-Heavy · heavy-mountain-visual ·','Release-Heavy · heavy-native-map ·',...[1,2,3].map(n=>'Release-Heavy · heavy-unified-map · '+n+'/3'),'Vollständig geprüften Release sammeln und committen','GitHub-Pages-Artefakt parallel vorbereiten','Geprüften MID-Worker sicher automatisch veröffentlichen',...[1,2,3].map(n=>'MID auf GitHub Pages veröffentlichen · Versuch '+n),...[1,2].map(n=>'Pages-Retry abkühlen · '+n),'Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren'];
function candidate(){const d=base();d[jobs]={total_count:profileNames.length,jobs:profileNames.map((name,i)=>({id:100+i,name,run_id:runId,run_attempt:1,head_sha:head,head_branch:'main',status:'completed',conclusion:i===11?'failure':i<12?'success':'skipped',steps:[]}))};return d;}
const captureOk=b=>({...b,exitCode:0,signal:null,stderr:'',retrievalSucceeded:true,complete:true,text:'HTTP 503 upstream temporarily unavailable'});
async function captureReplay({mutate=()=>{},capture=captureOk,drift=()=>{}}={}){
 const d=candidate(),calls=[],captures=[];mutate(d);
 const r=await collectReleaseRetrySnapshot({runId,attempt,get:async p=>{calls.push(p);const v=structuredClone(d[p]);drift(v,p,calls.filter(x=>x===p).length);return v;},captureFailureLog:async binding=>{captures.push(binding);return capture(binding);}});
 readonly(r);assert.ok(calls.length<=10);assert.ok(captures.length<=1);return {r,captures,calls};
}
test('exact failed-job capture is enclosed by full inventory and ref readback; diagnostic only',async()=>{
 const {r,captures,calls}=await captureReplay();assert.equal(r.eligibleForReview,true);assert.equal(r.decisionReason,'PRE_DEPLOY_CANDIDATE_UNAUTHENTICATED');assert.equal(r.logCaptureState,'CAPTURE_REPORTED_COMPLETE');assert.equal(captures[0].jobId,111);assert.equal(captures[0].headSha,head);assert.equal(calls.length,10);assert.ok(!JSON.stringify(r).includes('HTTP 503'));
});
for(const [name,patch] of [['nonzero exit',{exitCode:1}],['signal',{signal:'SIGTERM'}],['stderr is not a failed-job log',{stderr:'HTTP 503'}],['incomplete',{complete:false}],['failed retrieval',{retrievalSucceeded:false}],['wrong job',{jobId:110}],['wrong attempt',{attempt:2}],['wrong SHA',{headSha:stable}],['unknown step',{text:'UNKNOWN STEP HTTP 503'}],['deterministic',{text:'TypeError HTTP 503'}]])test('capture fail closed: '+name,async()=>assert.equal((await captureReplay({capture:b=>({...captureOk(b),...patch})})).r.eligibleForReview,false));
test('capture transport failure does not classify transport stderr',async()=>{const {r}=await captureReplay({capture:()=>{throw Error('HTTP 503');}});assert.equal(r.logCaptureState,'CAPTURE_FAILED');assert.equal(r.eligibleForReview,false);});
for(const [name,mutate] of [['historical',d=>{d[run].run_attempt=2;d[run].conclusion='success';}],['cancelled',d=>d[jobs].jobs[11].conclusion='cancelled'],['second failure',d=>d[jobs].jobs[10].conclusion='failure'],['downstream side effect',d=>d[jobs].jobs[12].conclusion='success'],['incomplete profile',d=>{d[jobs].jobs.pop();d[jobs].total_count--;}],['already promoted',d=>d['branches/mid-stable'].commit.sha=head]])test('no log retrieval: '+name,async()=>{const {r,captures}=await captureReplay({mutate});assert.equal(captures.length,0);assert.ok(r.eligibleForReview!==true);});
test('drift during capture blocks all authority and eligibility',async()=>{for(const [path,change,reason] of [[run,v=>v.run_attempt=2,'RUN_DRIFT'],['branches/main',v=>v.commit.sha='c'.repeat(40),'REF_DRIFT'],[jobs,v=>v.jobs[11].conclusion='success','JOB_INVENTORY_DRIFT']]){const {r,captures}=await captureReplay({drift:(v,p,n)=>{if(p===path&&n===2)change(v);}});assert.equal(captures.length,1);assert.equal(r.reason,reason);assert.ok(r.eligibleForReview!==true);}});
test('exact CLI capture pins argv, limits and no shell; failed transport cannot qualify',async()=>{
 const binding={runId,attempt,jobId:111,headSha:head};
 let calls=0;const good=exactRetryLogCapture(async(command,args,opts)=>{calls++;assert.equal(command,'gh');assert.deepEqual(args,['run','view','42','--repo','github.com/MeteoMartini/MID','--attempt','1','--job','111','--log']);assert.equal(opts.shell,false);assert.equal(opts.timeout,15000);assert.equal(opts.maxBuffer,8000000);return {status:0,signal:null,stderr:'',stdout:'HTTP 503'};});
 assert.equal((await good(binding)).complete,true);assert.equal(calls,1);
 for(const patch of [{status:1},{signal:'SIGTERM'},{stderr:'HTTP 503'},{stdout:'UNKNOWN STEP HTTP 503'},{stdout:'\ufffd'},{stdout:''},{error:new Error('timeout')}]){const bad=exactRetryLogCapture(async()=>({status:0,signal:null,stderr:'',stdout:'HTTP 503',...patch}));const r=await bad(binding);assert.equal(r.complete,false);assert.equal(r.text,'');}
 await assert.rejects(()=>good({...binding,attempt:2}));assert.equal(calls,1);
});

function response(url,body,init={}){const r=new Response(body,{status:200,headers:{'content-type':'application/json'},...init});Object.defineProperty(r,'url',{value:url});return r;}
async function transport(change=()=>undefined){const d=base(),calls=[];const r=await collectLiveReleaseRetrySnapshot({runId,attempt,token:'synthetic-token',fetchImpl:async(url,options)=>{calls.push(url);assert.ok(url.startsWith(root));assert.equal(options.method,'GET');assert.equal(options.redirect,'error');assert.equal(options.headers.Authorization,'Bearer synthetic-token');assert.equal(options.headers['X-GitHub-Api-Version'],'2022-11-28');assert.ok(options.signal instanceof AbortSignal);const path=url.slice(root.length);assert.ok(Object.hasOwn(d,path));return change(url,path,options)??response(url,JSON.stringify(d[path]));}});readonly(r);assert.ok(calls.length<=10);return {r,calls};}
test('transport success uses only fixed GET paths',async()=>{const {r,calls}=await transport();assert.equal(r.reason,'CURRENT_METADATA_ONLY');assert.equal(calls.length,10);});
for(const [name,change] of [
 ['HTTP 429',u=>response(u,'{}',{status:429})],['HTTP 503',u=>response(u,'{}',{status:503})],['redirect status',u=>response(u,'{}',{status:302})],['foreign final URL',()=>response('https://other.invalid/','{}')],['wrong content type',u=>response(u,'{}',{headers:{'content-type':'text/html'}})],['pagination next',u=>response(u,'{}',{headers:{'content-type':'application/json',link:'<https://other.invalid>; rel="next"'}})],['declared oversize',u=>response(u,'{}',{headers:{'content-type':'application/json','content-length':'4194305'}})],['streamed oversize',u=>response(u,new Uint8Array(4194305))],['invalid UTF-8',u=>response(u,new Uint8Array([0xff]))],['invalid JSON',u=>response(u,'{')],['fetch rejection',()=>{throw Error('synthetic transport failure');}],['stream error',u=>response(u,new ReadableStream({start(c){c.error(Error('broken stream'));}}))],
])test('transport fails closed: '+name,async()=>assert.equal((await transport(change)).r.reason,'READ_FAILED'));
test('invalid arguments never fetch',async()=>{for(const opts of [{runId:0},{attempt:11},{token:'bad token'},{token:''}]){const r=await collectLiveReleaseRetrySnapshot({runId,attempt,token:'synthetic-token',fetchImpl:()=>assert.fail('network called'),...opts});readonly(r);assert.equal(r.reason,'INVALID_INPUT');}});

// Rerun API record clocks are endpoint-local, not a byte-equality identity.
test('same failed attempt accepts coherent endpoint-local updates, not identity drift',async()=>{
 const good=await replay(d=>{d[original].updated_at='2026-11-29T08:51:22Z';});
 assert.equal(good.r.reason,'CURRENT_METADATA_ONLY');
 for(const patch of [r=>r.run_started_at='2026-11-29T08:51:20Z',r=>r.created_at='2026-11-29T08:51:20Z',r=>r.check_suite_id=123,r=>r.updated_at='2026-11-29T08:51:20Z']){
  const x=await replay(d=>patch(d[original]));assert.notEqual(x.r.reason,'CURRENT_METADATA_ONLY');
 }
 const drift=await replay(d=>{d[original].updated_at='2026-11-29T08:51:22Z';},(v,p,n)=>{if(p===original&&n===2)v.updated_at='2026-11-29T08:51:23Z';});
 assert.equal(drift.r.reason,'RUN_DRIFT');
});
test('historical failed rerun may have been created after its start; no log capture or authority',async()=>{
 const d=base(),p2=run+'/attempts/2',j2=p2+'/jobs?per_page=100';
 d[p2]={...d[original],run_attempt:2,created_at:'2026-11-29T08:52:03Z',run_started_at:'2026-11-29T08:52:00Z',updated_at:'2026-11-29T08:53:00Z'};
 d[j2]={...d[jobs],jobs:d[jobs].jobs.map(j=>({...j,run_attempt:2}))};
 d[run]={...d[run],run_attempt:3,run_started_at:'2026-11-29T08:54:00Z',updated_at:'2026-11-29T08:55:00Z',conclusion:'success'};
 const collect=()=>collectReleaseRetrySnapshot({runId,attempt:2,get:async p=>structuredClone(d[p]),captureFailureLog:async()=>{throw Error('unexpected capture')}});
 const good=await collect();readonly(good);assert.equal(good.reason,'HISTORICAL_ONLY');assert.equal(good.logCaptureState,'NOT_CURRENT_OR_UNQUALIFIED');
 for(const patch of [r=>r.created_at='2026-11-29T08:50:00Z',r=>r.updated_at='2026-11-29T08:54:01Z',r=>r.actor.id=99,r=>r.head_sha=stable]){
  const old=structuredClone(d[p2]);patch(d[p2]);const bad=await collect();readonly(bad);assert.equal(bad.reason,'UNEXPECTED_ORIGINAL_ATTEMPT');d[p2]=old;
 }
});
