// Same-run Installer build reuse boundary. Pure validators grant no release,
// promotion or test-result authority. The isolated native adapter must supply
// original API responses, original archives and successful online Sigstore output.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import {validateManifest} from './build-parity.mjs';
import {INSTALLER_SIGNATURE_WORKFLOW,inspectInstallerSignatureEnvelope,inspectInstallerSignatureTimestamps,installerSignatureVerificationArgs} from './installer-signature-envelope.mjs';
import {parseInstallerSourceSnapshot,parseNativeInstallerSourceSnapshot,installerBuildTimeWithinStep,canonicalInstallerApiTime} from './protected-installer-payload.mjs';
import {validateReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';

const REPO='MeteoMartini/MID',RID=1305110795;
export const INSTALLER_REUSE_WORKFLOW=INSTALLER_SIGNATURE_WORKFLOW;
export const INSTALLER_REUSE_JOB='Installer-Build unabhängig prüfen und signieren';
const SHA=/^[a-f0-9]{40}$/,HASH=/^[a-f0-9]{64}$/,VERSION=/^0(?:\.(?:0|[1-9]\d*)){3}$/;
const hash=b=>createHash('sha256').update(b).digest('hex');
const fail=s=>{throw Error('MID_INSTALLER_REUSE_'+s)};
const pos=n=>Number.isSafeInteger(n)&&n>0;
const matches=(p,s)=>typeof s==='string'&&p.test(s);
const canonical=x=>JSON.stringify(x,null,2)+'\n';
const stamp=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z');
const keys=(x,n)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===n.split(',').sort().join(',');
const safe=p=>typeof p==='string'&&p.length>0&&p.length<1024&&!/[\\\x00-\x1f\x7f]/.test(p)&&p.split('/').every(x=>x&&!['.','..','.git','node_modules'].includes(x));
const contains=(t,a,b)=>stamp(t)&&installerBuildTimeWithinStep(new Date(t).toISOString(),a,b);
export const INSTALLER_BUILD_STEPS=Object.freeze([
 'Event, Manifest, Archiv und alle Dateien verifizieren',
 'Lockfile und npm-Registry prüfen',
 'Abhängigkeiten reproduzierbar installieren',
 'Produktionsabhängigkeiten auf hohe Risiken prüfen',
 'Gemeinsame MID-Build-Eingaben laden',
 'Kanonische Installer-Eingaben vor dem Build erfassen',
 'Unveränderliche Eingabeaufzeichnung übertragen',
 'Produktionsbuild und Worker-Syntax verifizieren',
 'Echte Installer-Buildbytes versiegeln',
 'Unveränderlichen Buildbeleg übertragen',
 'Unveränderlichen Webpayload übertragen',
 'Geprüften Web-Build in die Capacitor-iOS-Hülle übernehmen',
 'SHA-gebundenen Snapshot packen',
 'Unveränderlichen Snapshot übertragen'
]);

function context(c){
 if(!keys(c,'repo,repoId,runId,attempt,packageSha')||c.repo!==REPO||c.repoId!==RID||!pos(c.runId)||!pos(c.attempt)||c.attempt>20||!matches(SHA,c.packageSha))fail('CONTEXT');
 return c;
}
// The expected v2 context must come from an independently authenticated
// protected host. These pure functions neither authenticate that host nor grant authority.
function nativeContext(c){
 if(!keys(c,'repo,repoId,runId,attempt,eventSha,releaseIdentity')||c.repo!==REPO||c.repoId!==RID||!pos(c.runId)||!pos(c.attempt)||c.attempt>20||!matches(SHA,c.eventSha))fail('CONTEXT');
 validateReleaseIdentity(c.releaseIdentity);
 const r=c.releaseIdentity;
 if(r.transport.kind!=='git-tree-v2'||r.transport.eventSha!==c.eventSha||r.mergeSha!==c.eventSha||r.workflowSha!==r.baseSha)fail('NATIVE_CONTEXT');
 return c;
}
const legacyTransport={context,event:c=>c.packageSha,captureSchema:'mid.installer-build-inputs.v1',evidenceSchema:'mid.installer-build-evidence.v1',parse:(raw,meta,c)=>parseInstallerSourceSnapshot(raw,{...meta,packageSha:c.packageSha}),identityMatches:()=>true};
const nativeTransport={context:nativeContext,event:c=>c.eventSha,captureSchema:'mid.installer-build-inputs.v2',evidenceSchema:'mid.installer-build-evidence.v2',parse:(raw,meta,c)=>parseNativeInstallerSourceSnapshot(raw,{...meta,eventSha:c.eventSha}),identityMatches:(c,inputs)=>inputs.treeSha===c.releaseIdentity.mergeTreeSha&&inputs.preparedVersion===c.releaseIdentity.version};
function completeInventory(v,field){
 const a=v?.[field];
 if(!pos(v?.total_count)||v.total_count>=100||!Array.isArray(a)||a.length!==v.total_count||new Set(a.map(x=>x?.id)).size!==a.length)fail('INVENTORY');
 return a;
}
function successfulStep(job,name){
 const index=INSTALLER_BUILD_STEPS.indexOf(name);
 if(index<0)fail('CORE_STEP_CONTRACT');
 const suffix='_'+String(index+1).padStart(2,'0');
 const found=job.steps.filter(s=>s.name===name);
 if(found.length!==1)fail((found.length?'CORE_STEP_DUPLICATE':'CORE_STEP_MISSING')+suffix);
 const s=found[0];
 if(!pos(s.number))fail('CORE_STEP_NUMBER'+suffix);
 if(s.status!=='completed'||s.conclusion!=='success')fail('CORE_STEP_STATUS'+suffix);
 const start=canonicalInstallerApiTime(s.started_at),end=canonicalInstallerApiTime(s.completed_at);
 if(!start||!end)fail('CORE_STEP_TIME'+suffix);
 if(Date.parse(start)>Date.parse(end))fail('CORE_STEP_ORDER'+suffix);
 return {...s,started_at:start,completed_at:end};
}
// All artifact IDs are selected from a complete inventory by exact fixed names.
// In particular, a deleted/reuploaded capture artifact created after the real
// build cannot replace the original pre-build capture, regardless of its name.
function inspectBuildProducer({run,attempt,jobs,artifacts},c,transport){
 transport.context(c);
 const eventSha=transport.event(c);
 for(const r of [run,attempt])if(r?.id!==c.runId||r.run_attempt!==c.attempt||r.head_sha!==eventSha||r.event!=='workflow_dispatch'||r.head_branch!=='main'||r.path!=='.github/workflows/install-mid.yml'||r.repository?.id!==RID||r.repository.full_name!==REPO||r.head_repository?.id!==RID||r.head_repository.full_name!==REPO||!pos(r.workflow_id)||!['in_progress','completed'].includes(r.status)||r.status==='completed'&&r.conclusion!=='success')fail('RUN');
 if(run.workflow_id!==attempt.workflow_id||transport===nativeTransport&&run.workflow_id!==315863138)fail('RUN');
 const list=completeInventory(jobs,'jobs');
 if(new Set(list.map(j=>j.name)).size!==list.length||list.some(j=>!pos(j.id)||j.run_id!==c.runId||j.run_attempt!==c.attempt||j.head_sha!==eventSha))fail('JOBS');
 const core=list.filter(j=>j.name==='Release-Core, Build, Audit und iOS prüfen');
 if(core.length!==1)fail('CORE');
 const job=core[0];
 if(job.status!=='completed'||job.conclusion!=='success'||!canonicalInstallerApiTime(job.started_at)||!canonicalInstallerApiTime(job.completed_at)||!Array.isArray(job.steps)||new Set(job.steps.map(s=>s.number)).size!==job.steps.length)fail('CORE');
 const steps=INSTALLER_BUILD_STEPS.map(n=>successfulStep(job,n));
 for(let i=1;i<steps.length;i++)if(steps[i].number<=steps[i-1].number||Date.parse(steps[i].started_at)<Date.parse(steps[i-1].completed_at))fail('CORE_ORDER');
 const build=successfulStep(job,'Produktionsbuild und Worker-Syntax verifizieren');
 const names={inputs:['mid-installer-inputs','Unveränderliche Eingabeaufzeichnung übertragen',262144],build:['mid-installer-build','Unveränderlichen Buildbeleg übertragen',2097152],payload:['mid-installer-payload','Unveränderlichen Webpayload übertragen',41943040],snapshot:['mid-built','Unveränderlichen Snapshot übertragen',41943040]};
 const inventory=completeInventory(artifacts,'artifacts'),selected={};
 if(new Set(inventory.map(a=>a.name)).size!==inventory.length)fail('ARTIFACTS');
 for(const [key,[prefix,stepName,max]] of Object.entries(names)){
  const found=inventory.filter(a=>a.name===prefix+'-'+c.runId+'-'+c.attempt);
  if(found.length!==1)fail('ARTIFACT');
  const a=found[0],w=a.workflow_run,s=successfulStep(job,stepName),createdAt=canonicalInstallerApiTime(a.created_at),expiresAt=canonicalInstallerApiTime(a.expires_at);
  if(!pos(a.id)||a.expired!==false||!matches(/^sha256:[a-f0-9]{64}$/,a.digest)||!pos(a.size_in_bytes)||a.size_in_bytes>max||w?.id!==c.runId||w.repository_id!==RID||w.head_repository_id!==RID||w.head_branch!=='main'||w.head_sha!==eventSha||!contains(createdAt,s.started_at,s.completed_at)||!expiresAt||Date.parse(expiresAt)<=Date.parse(createdAt))fail('ARTIFACT');
  selected[key]={id:a.id,name:a.name,digest:a.digest,size:a.size_in_bytes,createdAt,expiresAt};
 }
 const capture=successfulStep(job,'Kanonische Installer-Eingaben vor dem Build erfassen');
 if(Date.parse(selected.inputs.createdAt)>=Date.parse(build.started_at)+1000)fail('CAPTURE_AFTER_BUILD');
 return {coreJobId:job.id,artifacts:selected,captureStartedAt:capture.started_at,captureCompletedAt:capture.completed_at,buildStartedAt:build.started_at,buildCompletedAt:build.completed_at};
}

export function inspectInstallerBuildProducer(observation,c){return inspectBuildProducer(observation,c,legacyTransport);}
export function inspectNativeInstallerBuildProducer(observation,c){return inspectBuildProducer(observation,c,nativeTransport);}

export function installerSnapshotSourceInventory(parsed,version){
 if(!matches(VERSION,version)||!Array.isArray(parsed?.sources)||parsed.sources.length<1||parsed.sources.length>30000||typeof parsed.iosRaw!=='string'||Buffer.byteLength(parsed.iosRaw)>65536)fail('SOURCE');
 const seen=new Set(),rows=[];let total=0;
 for(const r of parsed.sources){
  if(!keys(r,'path,bytes,sha256,executable')||!safe(r.path)||seen.has(r.path)||typeof r.executable!=='boolean'||!matches(HASH,r.sha256)||!Number.isSafeInteger(r.bytes)||r.bytes<0||r.bytes>100000000||(total+=r.bytes)>536870912||r.path.startsWith('dist/')||r.path.startsWith('ios/App/App/public/')||['MID_RELEASE_TARGET.json','MID-professional-replacement.zip','artifacts/dependency-audit.json','ios/App/App/capacitor.config.json','ios/App/App/config.xml'].includes(r.path))fail('SOURCE');
  seen.add(r.path);rows.push({...r});
 }
 if(!seen.has('package.json')||!seen.has('MID_IOS_STATUS.json')||rows.some(r=>r.path.split('/').slice(0,-1).some((_,i)=>seen.has(r.path.split('/').slice(0,i+1).join('/')))))fail('SOURCE');
 let ios;try{ios=JSON.parse(parsed.iosRaw);}catch{fail('IOS_SOURCE');}
 if(!ios||typeof ios!=='object'||Array.isArray(ios)||ios.releaseVersion!==version||!stamp(ios.updatedAt)||new Date(ios.updatedAt).toISOString()!==ios.updatedAt)fail('IOS_SOURCE');
 const r=rows.find(r=>r.path==='MID_IOS_STATUS.json');
 if(r.sha256!==hash(parsed.iosRaw)||r.bytes!==Buffer.byteLength(parsed.iosRaw))fail('IOS_SOURCE');
 const normalized=JSON.stringify({...ios,updatedAt:'<preparation-time>'});r.sha256=hash(normalized);r.bytes=Buffer.byteLength(normalized);
 // Match the shared filesystem inventory's directory-local en collation.
 rows.sort((a,b)=>{const aa=a.path.split('/'),bb=b.path.split('/');for(let i=0;i<Math.min(aa.length,bb.length);i++){const d=aa[i].localeCompare(bb[i],'en');if(d)return d;}return aa.length-bb.length;});
 return {sourceInventorySha256:hash(JSON.stringify(rows)),sourceInventoryFiles:rows.length};
}

function verifyCapturedBuild(capture,manifest,parsed,observation,c,transport){
 transport.context(c);validateManifest(manifest);
 if(!keys(capture,'schema,context,capturedAt,record,releaseAuthorized,reuseAuthorized')||capture.schema!==transport.captureSchema||capture.releaseAuthorized!==false||capture.reuseAuthorized!==false||!same(capture.context,c)||!contains(capture.capturedAt,observation.captureStartedAt,observation.captureCompletedAt))fail('CAPTURE');
 const r=capture.record,p=r?.preparation,o=r?.original;
 if(!keys(r,'original,preparation')||!keys(o,'sourceSha,treeSha,lockSha,environmentSha,node,npm,platform,arch,image')||!keys(p,'version,exactSha256,treeSha256,lockSha,sourceInventorySha256,sourceInventoryFiles')||!matches(VERSION,p.version)||!['exactSha256','treeSha256','lockSha','sourceInventorySha256'].every(k=>matches(HASH,p[k]))||!pos(p.sourceInventoryFiles)||p.sourceInventoryFiles>30000||o?.sourceSha!==transport.event(c))fail('CAPTURE_INPUTS');
 const inputs={...o,preparedVersion:p.version,preparedLockSha:p.lockSha,preparedTreeSha256:p.treeSha256};
 if(!transport.identityMatches(c,inputs)||!same(manifest.inputs,inputs)||manifest.identity.version!==p.version||!installerBuildTimeWithinStep(manifest.identity.builtAtUtc,observation.buildStartedAt,observation.buildCompletedAt))fail('CAPTURE_BUILD');
 const actualSource=installerSnapshotSourceInventory(parsed,p.version);
 if(actualSource.sourceInventorySha256!==p.sourceInventorySha256||actualSource.sourceInventoryFiles!==p.sourceInventoryFiles)fail('SOURCE_DRIFT');
 let id;try{id=JSON.parse(parsed.identityRaw);}catch{fail('BUILD_IDENTITY');}
 const sorted=a=>[...a].sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 if(canonical(id)!==parsed.identityRaw||!same(id,manifest.identity)||!Array.isArray(parsed.files)||!same(sorted(parsed.files),sorted(manifest.files)))fail('BUILD_BYTES');
 return {inputs,sourceInventory:actualSource,version:p.version};
}

export function verifyCapturedInstallerBuild(capture,manifest,parsed,observation,c){return verifyCapturedBuild(capture,manifest,parsed,observation,c,legacyTransport);}
export function verifyCapturedNativeInstallerBuild(capture,manifest,parsed,observation,c){return verifyCapturedBuild(capture,manifest,parsed,observation,c,nativeTransport);}
function createBuildEvidence({capture,manifest,parsed,observation,context:c,issuedAt,notAfter},transport){
 const proof=verifyCapturedBuild(capture,manifest,parsed,observation,c,transport);
 const report={schema:transport.evidenceSchema,context:structuredClone(c),scope:'same-installer-run-attempt-web-build-only',issuedAt,notAfter,observation,manifest,sourceInventory:proof.sourceInventory,releaseAuthorized:false,testResultsReused:false};
 return validateBuildEvidence(report,Date.parse(issuedAt),transport);
}
export function createInstallerBuildEvidence(input){return createBuildEvidence(input,legacyTransport);}
export function createNativeInstallerBuildEvidence(input){return createBuildEvidence(input,nativeTransport);}
function validateBuildEvidence(r,now,transport){
 if(!keys(r,'schema,context,scope,issuedAt,notAfter,observation,manifest,sourceInventory,releaseAuthorized,testResultsReused')||r.schema!==transport.evidenceSchema||r.scope!=='same-installer-run-attempt-web-build-only'||r.releaseAuthorized!==false||r.testResultsReused!==false)fail('EVIDENCE_SCHEMA');
 transport.context(r.context);validateManifest(r.manifest);
 if(r.manifest.inputs.sourceSha!==transport.event(r.context)||!transport.identityMatches(r.context,r.manifest.inputs)||!r.manifest.inputs.preparedVersion||!keys(r.sourceInventory,'sourceInventorySha256,sourceInventoryFiles')||!matches(HASH,r.sourceInventory.sourceInventorySha256)||!pos(r.sourceInventory.sourceInventoryFiles)||r.sourceInventory.sourceInventoryFiles>30000)fail('EVIDENCE_INPUTS');
 if(!Number.isFinite(now)||!stamp(r.issuedAt)||!stamp(r.notAfter)||Date.parse(r.issuedAt)>now+60000||Date.parse(r.notAfter)<=now||Date.parse(r.notAfter)<=Date.parse(r.issuedAt)||Date.parse(r.notAfter)-Date.parse(r.issuedAt)>7200000)fail('EVIDENCE_FRESHNESS');
 const o=r.observation;
 if(!keys(o,'coreJobId,artifacts,captureStartedAt,captureCompletedAt,buildStartedAt,buildCompletedAt')||!pos(o.coreJobId)||!['captureStartedAt','captureCompletedAt','buildStartedAt','buildCompletedAt'].every(k=>stamp(o[k]))||Date.parse(o.captureStartedAt)>Date.parse(o.captureCompletedAt)||Date.parse(o.captureCompletedAt)>Date.parse(o.buildStartedAt)||Date.parse(o.buildStartedAt)>Date.parse(o.buildCompletedAt)||Date.parse(o.buildCompletedAt)>Date.parse(r.issuedAt)||!keys(o.artifacts,'inputs,build,payload,snapshot'))fail('EVIDENCE_OBSERVATION');
 const names={inputs:'mid-installer-inputs',build:'mid-installer-build',payload:'mid-installer-payload',snapshot:'mid-built'},ids=new Set();
 for(const [k,prefix] of Object.entries(names)){
  const a=o.artifacts[k];
  if(!keys(a,'id,name,digest,size,createdAt,expiresAt')||!pos(a.id)||ids.has(a.id)||a.name!==prefix+'-'+r.context.runId+'-'+r.context.attempt||!matches(/^sha256:[a-f0-9]{64}$/,a.digest)||!pos(a.size)||a.size>41943040||!stamp(a.createdAt)||!stamp(a.expiresAt)||Date.parse(a.createdAt)>Date.parse(r.issuedAt)||Date.parse(a.expiresAt)<=now)fail('EVIDENCE_ARTIFACT');
  ids.add(a.id);
 }
 return r;
}
export function validateInstallerBuildEvidence(r,now=Date.now()){return validateBuildEvidence(r,now,legacyTransport);}
export function validateNativeInstallerBuildEvidence(r,now=Date.now()){return validateBuildEvidence(r,now,nativeTransport);}
function verifyBuildSignature(bytes,verified,c,now,transport){
 transport.context(c);
 const v=inspectInstallerSignatureEnvelope(bytes,verified,{eventSha:transport.event(c),runId:c.runId,attempt:c.attempt});
 let r;try{r=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{fail('SIGNATURE_SUBJECT');}
 if(canonical(r)!==bytes.toString('utf8')||!same(r.context,c))fail('SIGNATURE_CONTEXT');
 validateBuildEvidence(r,now,transport);
 inspectInstallerSignatureTimestamps(v,r,now);
 return r;
}
export function verifyInstallerReuseSignature(bytes,verified,c,now=Date.now()){return verifyBuildSignature(bytes,verified,c,now,legacyTransport);}
export function verifyNativeInstallerReuseSignature(bytes,verified,c,now=Date.now()){return verifyBuildSignature(bytes,verified,c,now,nativeTransport);}
export function nativeInstallerReuseVerificationArgs(file,c){
 nativeContext(c);
 return installerSignatureVerificationArgs(file,{eventSha:c.eventSha,runId:c.runId,attempt:c.attempt});
}
export function installerReuseVerificationArgs(file,c){
 context(c);
 return installerSignatureVerificationArgs(file,{eventSha:c.packageSha,runId:c.runId,attempt:c.attempt});
}
// Caller must already have independently verified the signed subject and fresh
// native observation. Input drift is not a license to accept altered provenance.
export function compareInstallerConsumerInputs(evidence,inputs,inventory){
 const expected=evidence.manifest.inputs;
 if(!same(Object.keys(expected).sort(),Object.keys(inputs??{}).sort()))fail('CONSUMER_INPUT_SCHEMA');
 for(const k of ['sourceSha','treeSha','lockSha','preparedVersion','preparedLockSha','preparedTreeSha256'])if(expected[k]!==inputs[k])fail('CONSUMER_SOURCE_DRIFT');
 if(!same(evidence.sourceInventory,inventory))fail('CONSUMER_SOURCE_DRIFT');
 const differences=['node','npm','platform','arch','image','environmentSha'].filter(k=>expected[k]!==inputs[k]);
 return {state:differences.length?'AUTHENTICATED_INPUTS_REQUIRE_FULL_BUILD':'AUTHENTICATED_INPUTS_MATCH',differences,releaseAuthorized:false,testResultsReused:false};
}
async function collectBuildEvidence({context:c,get,download,decodeJsonArchive,verifyPayload,now=Date.now()},transport){
 transport.context(c);const p='actions/runs/'+c.runId,ap=p+'/attempts/'+c.attempt;
 const snapshot=async()=>{const [run,attempt,jobs,artifacts]=await Promise.all([p,ap,ap+'/jobs?per_page=100',p+'/artifacts?per_page=100'].map(get));return {run,attempt,jobs,artifacts};};
 const before=await snapshot(),o=inspectBuildProducer(before,c,transport),raw={};
 let total=0;
 for(const k of ['inputs','build','payload','snapshot']){
  const a=o.artifacts[k],b=await download(a.id);
  if(!Buffer.isBuffer(b)||b.length!==a.size||'sha256:'+hash(b)!==a.digest||(total+=b.length)>85000000)fail('ARCHIVE_DIGEST');raw[k]=b;
 }
 const capture=await decodeJsonArchive(raw.inputs,'inputs.json',262144),manifest=await decodeJsonArchive(raw.build,'build.json',2097152);
 const parsed=transport.parse(raw.snapshot,o.artifacts.snapshot,c);
 verifyCapturedBuild(capture,manifest,parsed,o,c,transport);
 await verifyPayload(raw.payload,manifest);
 const after=await snapshot();
 // Sibling jobs can legitimately advance. Immutable producer/selected artifacts
// must not change; comparing the complete mutable run JSON would false-block.
 if(!same(o,inspectBuildProducer(after,c,transport)))fail('NATIVE_READBACK_DRIFT');
 return createBuildEvidence({capture,manifest,parsed,observation:o,context:c,issuedAt:new Date(now).toISOString(),notAfter:new Date(now+7200000).toISOString()},transport);
}

export function collectInstallerBuildEvidence(options){return collectBuildEvidence(options,legacyTransport);}
export function collectNativeInstallerBuildEvidence(options){return collectBuildEvidence(options,nativeTransport);}
