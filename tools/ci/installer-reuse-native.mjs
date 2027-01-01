import {readRegularFile} from '../../scripts/lib/regular-file.mjs';
// Protected native adapter. Only GET API calls; signing is a separate pinned
// action in a job that never executes application code or holds deploy secrets.
import {execFileSync} from 'node:child_process';
import {canonicalInstallerApiTime,installerSnapshotMaxBuffer} from './protected-installer-payload.mjs';
import {readFile,writeFile,mkdir,appendFile,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import {prepareInstallerBuildInputs,verifyInstallerBuildInputs,verifyInstallerInputsAfterCanonicalBuild,buildInventory,validateManifest} from './build-parity.mjs';
import {AB_SLOTS,activateVerifiedPayload} from './build-once-ab.mjs';
import {INSTALLER_REUSE_WORKFLOW,INSTALLER_REUSE_JOB,installerReleaseContext,installerEventSha,inspectInstallerBuildProducer,collectInstallerBuildEvidence,verifyInstallerReuseSignature,installerReuseVerificationArgs,compareInstallerConsumerInputs} from './installer-build-reuse.mjs';
import {decodeInstallerJsonArchive,verifyInstallerPayloadArchive} from './installer-reuse-transport.mjs';
import {withVerifiedInstallerPayload} from './installer-payload-stage.mjs';
import {observeSourceGate,observeSlotExecution} from './source-gate-observation.mjs';
import {setTimeout as delay} from 'node:timers/promises';
const REPO='MeteoMartini/MID',SHA=/^[a-f0-9]{40}$/;
const hash=b=>createHash('sha256').update(b).digest('hex'),canonical=x=>JSON.stringify(x,null,2)+'\n';
const fail=s=>{throw Error('MID_INSTALLER_REUSE_'+s)};
export async function installerPhase(phase,operation){
 if(!/^[A-Z][A-Z_]{1,63}$/.test(phase))fail('DIAGNOSTIC_PHASE');
 try{return await operation();}
 catch(e){if(/^MID_INSTALLER_REUSE_[A-Z_0-9]{1,120}$/.test(e?.message??''))throw e;fail(phase+'_UNVERIFIED');}
}
export function installerReadFailure(e){
 // Never return command text, stdout, stderr, URLs, credentials or response bodies.
 const stderr=Buffer.isBuffer(e?.stderr)?e.stderr.toString('utf8'):typeof e?.stderr==='string'?e.stderr:'';
 if(stderr.length>8192)return {reason:'UNKNOWN',retry:false};
 const statuses=[...stderr.matchAll(/\bHTTP\s+([1-5][0-9]{2})\b/g)].map(m=>Number(m[1]));
 if(statuses.length){
  if(new Set(statuses).size!==1)return {reason:'HTTP_CONFLICT',retry:false};
  const status=statuses[0];return {reason:'HTTP_'+status,retry:[502,503,504].includes(status)};
 }
 // gh does not expose a typed HTTP response on exec failure. Admit only narrow
 // transport diagnostics; unknown, auth, rate-limit and verifier errors stop.
 if(e?.code==='ETIMEDOUT')return {reason:'TIMEOUT',retry:true};
 if(/\b(?:ECONNRESET|EAI_AGAIN|ETIMEDOUT)\b|\bi\/o timeout\b|\bTLS handshake timeout\b|\bconnection reset by peer\b/.test(stderr))return {reason:'TRANSPORT',retry:true};
 return {reason:'UNKNOWN',retry:false};
}
// A running Actions inventory can expose a count and rows from different instants.
// Re-read only a bounded typed count mismatch in either direction. Never merge
// observations or accept a partial page. Semantic defects, duplicate IDs,
// oversized inventories and unknown endpoints still reach the unchanged strict gate.
export function incompleteInstallerInventory(p,v){
 const field=/^actions\/runs\/[1-9]\d*\/attempts\/[1-9]\d*\/jobs\?per_page=100$/.test(p)?'jobs':
  /^actions\/runs\/[1-9]\d*\/artifacts\?per_page=100$/.test(p)?'artifacts':null;
 const rows=field&&v?.[field];
 return field&&Number.isSafeInteger(v?.total_count)&&v.total_count>0&&v.total_count<100&&
  Array.isArray(rows)&&rows.length<100&&rows.length!==v.total_count&&rows.every(x=>Number.isSafeInteger(x?.id)&&x.id>0)&&
  new Set(rows.map(x=>x.id)).size===rows.length?{field,count:v.total_count,rows:rows.length}:null;
}
export function installerReadApi({exec=execFileSync,wait=delay,report=message=>console.error(message)}={}){
 const read=async(p,max,kind)=>{
  // No caller-supplied host, method, flags or arbitrary endpoint can be retried.
  if(!/^(?:actions\/runs\/[1-9]\d*(?:\/attempts\/[1-9]\d*(?:\/jobs\?per_page=100)?|\/artifacts\?per_page=100)?|actions\/artifacts\/[1-9]\d*\/zip|git\/commits\/[a-f0-9]{40}|compare\/[a-f0-9]{40}\.\.\.[a-f0-9]{40})$/.test(p))fail('READ_ENDPOINT');
  for(let attempt=1;attempt<=3;attempt++){
   try{return exec('gh',['api','--hostname','github.com','-X','GET','repos/'+REPO+'/'+p],{timeout:30000,maxBuffer:max,stdio:['ignore','pipe','pipe']});}
   catch(e){
    const failure=installerReadFailure(e);
    if(!failure.retry||attempt===3)fail(kind+'_'+failure.reason+(failure.retry?'_EXHAUSTED':''));
    report('MID_INSTALLER_REUSE_READ_RETRY_'+kind+'_'+failure.reason+' attempt='+attempt+' next='+(attempt+1));
    await wait(attempt===1?1000:3000);
   }
  }
 };
 return {
  get:async p=>{
   for(let sample=1;sample<=3;sample++){
    const b=await read(p,8388608,'API'),v=await installerPhase('API_JSON',()=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b)));
    const deficit=incompleteInstallerInventory(p,v);
    if(!deficit)return v;
    if(sample===3){
     report('MID_INSTALLER_REUSE_READ_EXHAUSTED_INVENTORY_'+deficit.field.toUpperCase()+' count='+deficit.count+' rows='+deficit.rows+' sample='+sample);
     return v; // The original completeInventory gate remains authoritative.
    }
    report('MID_INSTALLER_REUSE_READ_RETRY_INVENTORY_'+deficit.field.toUpperCase()+' count='+deficit.count+' rows='+deficit.rows+' sample='+sample);
    await wait(sample===1?1000:3000);
   }
  },
  download:async id=>{if(!Number.isSafeInteger(id)||id<1)fail('ARTIFACT_ID');return read('actions/artifacts/'+id+'/zip',41943041,'ARTIFACT');},
  downloadSnapshot:async(id,size)=>{
   if(!Number.isSafeInteger(id)||id<1)fail('ARTIFACT_ID');
   const max=installerSnapshotMaxBuffer(size);
   const b=await read('actions/artifacts/'+id+'/zip',max,'SNAPSHOT_ARTIFACT');
   if(!Buffer.isBuffer(b)||b.length!==size)fail('SNAPSHOT_ARTIFACT_SIZE');
   return b;
  }
 };
}

export function installerNativeContext(env,mode,checkout){
 const allowed={capture:['verify_core'],seal:['verify_core'],attest:['attest_installer_build'],consume:['verify_core_shards','verify_heavy']};
 if(!Object.hasOwn(allowed,mode)||!allowed[mode].includes(env.GITHUB_JOB)||env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!=='1305110795'||env.GITHUB_EVENT_NAME!=='workflow_dispatch'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_WORKFLOW_REF!==INSTALLER_REUSE_WORKFLOW+'@refs/heads/main'||!SHA.test(env.GITHUB_SHA??'')||env.GITHUB_WORKFLOW_SHA!==env.GITHUB_SHA||checkout!==env.GITHUB_SHA||![env.GITHUB_RUN_ID,env.GITHUB_RUN_ATTEMPT].every(n=>typeof n==='string'&&/^[1-9]\d*$/.test(n)&&Number.isSafeInteger(Number(n)))||Number(env.GITHUB_RUN_ATTEMPT)>20)fail('NATIVE_HOST');
 const base={repo:REPO,repoId:1305110795,runId:Number(env.GITHUB_RUN_ID),attempt:Number(env.GITHUB_RUN_ATTEMPT)};
 if(env.MID_RELEASE_TRANSPORT==='git-tree-v2'){
  let releaseIdentity;try{releaseIdentity=JSON.parse(env.MID_RELEASE_IDENTITY_JSON);}catch{fail('NATIVE_IDENTITY');}
  return installerReleaseContext({...base,eventSha:env.GITHUB_SHA,releaseIdentity});
 }
 if(env.MID_RELEASE_TRANSPORT&&env.MID_RELEASE_TRANSPORT!=='legacy-zip-v1'||env.MID_RELEASE_IDENTITY_JSON)fail('NATIVE_IDENTITY');
 return {...base,packageSha:env.GITHUB_SHA};
}
async function privateDir(env,c,prefix,create=false){
 if(typeof env.RUNNER_TEMP!=='string'||!path.isAbsolute(env.RUNNER_TEMP)||await realpath(env.RUNNER_TEMP)!==env.RUNNER_TEMP)fail('TEMP');
 const dir=path.join(env.RUNNER_TEMP,prefix+'-'+c.runId+'-'+c.attempt);
 if(create)await mkdir(dir,{mode:0o700});
 const st=await lstat(dir);if(!st.isDirectory()||st.isSymbolicLink()||await realpath(dir)!==dir)fail('TEMP');
 return dir;
}
async function json(file,max=2097152){
 const st=await lstat(file);if(!st.isFile()||st.isSymbolicLink()||st.size<1||st.size>max)fail('LOCAL_JSON');
 const b=await readRegularFile(file,{max,expected:st});if(b.length!==st.size)fail('LOCAL_JSON');
 const v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));if(canonical(v)!==b.toString('utf8'))fail('LOCAL_JSON');return v;
}
const save=(file,v)=>writeFile(file,canonical(v),{flag:'wx',mode:0o600});
const nativeAPI=()=>installerReadApi();

export function verifiedSubjectMeta({jobs,artifacts},c){
 if(!Number.isSafeInteger(jobs?.total_count)||jobs.total_count<1||jobs.total_count>=100||jobs.jobs?.length!==jobs.total_count||!Number.isSafeInteger(artifacts?.total_count)||artifacts.total_count<1||artifacts.total_count>=100||artifacts.artifacts?.length!==artifacts.total_count)fail('SIGNER_INVENTORY');
 const found=jobs.jobs.filter(j=>j.name===INSTALLER_REUSE_JOB);
 if(found.length!==1)fail('SIGNER_JOB');
 const j=found[0];
 if(j.run_id!==c.runId||j.run_attempt!==c.attempt||j.head_sha!==installerEventSha(c)||j.status!=='completed'||j.conclusion!=='success'||!Array.isArray(j.steps))fail('SIGNER_JOB');
 let previous=0;
 for(const name of ['Installer-Originaldaten unabhängig prüfen','Nur verifizierten Installer-Build signieren','Signierten Installer-Buildbeleg übertragen']){
  const found=j.steps.filter(s=>s.name===name);if(found.length!==1)fail('SIGNER_STEP');const s=found[0];
  if(!Number.isSafeInteger(s.number)||s.number<=previous||s.status!=='completed'||s.conclusion!=='success')fail('SIGNER_STEP');previous=s.number;
 }
 const a=artifacts.artifacts.filter(a=>a.name==='mid-installer-signed-'+c.runId+'-'+c.attempt);
 if(a.length!==1)fail('SIGNER_ARTIFACT');const m=a[0],w=m.workflow_run;
 const upload=j.steps.find(s=>s.name==='Signierten Installer-Buildbeleg übertragen');
 const subjectUploadedAt=canonicalInstallerApiTime(m.created_at),uploadStartedAt=canonicalInstallerApiTime(upload.started_at),uploadCompletedAt=canonicalInstallerApiTime(upload.completed_at);
 if(m.expired!==false||!Number.isSafeInteger(m.id)||m.id<1||!Number.isSafeInteger(m.size_in_bytes)||m.size_in_bytes<1||m.size_in_bytes>2097152||typeof m.digest!=='string'||!/^sha256:[a-f0-9]{64}$/.test(m.digest)||w?.id!==c.runId||w.repository_id!==c.repoId||w.head_repository_id!==c.repoId||w.head_branch!=='main'||w.head_sha!==installerEventSha(c)||!subjectUploadedAt||!uploadStartedAt||!uploadCompletedAt||Date.parse(uploadStartedAt)>Date.parse(uploadCompletedAt)||Date.parse(subjectUploadedAt)<Date.parse(uploadStartedAt)||Date.parse(subjectUploadedAt)>=Date.parse(uploadCompletedAt)+1000)fail('SIGNER_ARTIFACT');
 const signing=j.steps.find(s=>s.name==='Nur verifizierten Installer-Build signieren');
 const signingStartedAt=canonicalInstallerApiTime(signing.started_at),signingCompletedAt=canonicalInstallerApiTime(signing.completed_at);
 if(!signingStartedAt||!signingCompletedAt||Date.parse(signingStartedAt)>Date.parse(signingCompletedAt)||Date.parse(signingCompletedAt)>Date.parse(subjectUploadedAt)+1000)fail('SIGNER_CHRONOLOGY');
 return {id:m.id,size:m.size_in_bytes,digest:m.digest,jobId:j.id,signingStartedAt,signingCompletedAt,subjectUploadedAt};
}
export function verifyInstallerSigningChronology(verified,meta){
 const stamps=verified?.[0]?.verificationResult?.verifiedTimestamps;
 if(!Array.isArray(stamps)||!stamps.length)fail('SIGNER_CHRONOLOGY');
 for(const t of stamps){
  const at=Date.parse(t.timestamp),start=Date.parse(meta.signingStartedAt),end=Date.parse(meta.signingCompletedAt),upload=Date.parse(meta.subjectUploadedAt);
  if(![at,start,end,upload].every(Number.isFinite)||at+1000<=start||at>=end+1000||at>=upload+1000)fail('SIGNER_CHRONOLOGY');
 }
 return true;
}
async function consume(c,env,root){
 const slot=AB_SLOTS.find(s=>s.shard===env.MID_REGRESSION_SHARD&&s.mapGroup===(env.MID_MAP_QA_SHARD??''));
 if(!slot||(env.GITHUB_JOB==='verify_core_shards')!==(slot.slot.startsWith('core-')))fail('CONSUMER_SLOT');
 const {get,download}=nativeAPI(),p='actions/runs/'+c.runId,ap=p+'/attempts/'+c.attempt;
 const read=async()=>{const [run,attempt,jobs,artifacts]=await Promise.all([p,ap,ap+'/jobs?per_page=100',p+'/artifacts?per_page=100'].map(get));return {run,attempt,jobs,artifacts};};
 const before=await read(),producer=inspectInstallerBuildProducer(before,c),meta=verifiedSubjectMeta(before,c),raw=await download(meta.id);
 if(raw.length!==meta.size||'sha256:'+hash(raw)!==meta.digest)fail('SIGNER_ARCHIVE_DIGEST');
 const report=decodeInstallerJsonArchive(raw,'subject.json',2097152),bytes=Buffer.from(canonical(report));
 const dir=await installerPhase('CONSUMER_DIRECTORY',()=>privateDir(env,c,'mid-installer-consumer-'+slot.slot,true));
 const file=path.join(dir,'subject.json');await installerPhase('SUBJECT_WRITE',()=>save(file,report));
 const verification=await installerPhase('SIGNATURE_VERIFY',()=>execFileSync('gh',installerReuseVerificationArgs(file,c),{timeout:60000,maxBuffer:4194304,encoding:'utf8',stdio:['ignore','pipe','pipe']}));
 const verified=await installerPhase('SIGNATURE_JSON',()=>JSON.parse(verification));
 const evidence=verifyInstallerReuseSignature(bytes,verified,c);
 verifyInstallerSigningChronology(verified,meta);
 if(!same(evidence.observation,producer))fail('SIGNED_NATIVE_DRIFT');
 const payloadMeta=producer.artifacts.payload,payload=await download(payloadMeta.id);
 if(payload.length!==payloadMeta.size||'sha256:'+hash(payload)!==payloadMeta.digest)fail('PAYLOAD_ARCHIVE_DIGEST');
 // Signature/provenance/actual payload checks precede any compatibility fallback.
 // Verify and stage once; activation still rehashes the complete staged, copied
 // and installed directory. No checkout payload is touched on input drift.
 const {compatibility,reuse}=await withVerifiedInstallerPayload(payload,evidence.manifest,dir,async staging=>{
  const record=await installerPhase('INPUT_PREPARATION',()=>prepareInstallerBuildInputs(root,env)),inputs=await installerPhase('INPUT_VERIFICATION',()=>verifyInstallerBuildInputs(record,root,env)),inventory={sourceInventorySha256:record.preparation.sourceInventorySha256,sourceInventoryFiles:record.preparation.sourceInventoryFiles};
  const compatibility=compareInstallerConsumerInputs(evidence,inputs,inventory);
  const after=await read();if(!same(producer,inspectInstallerBuildProducer(after,c))||!same(meta,verifiedSubjectMeta(after,c)))fail('CONSUMER_NATIVE_DRIFT');
  // Expiration is checked again after downloads/preparation, immediately before use.
  verifyInstallerReuseSignature(bytes,verified,c);
  const reuse=compatibility.state==='AUTHENTICATED_INPUTS_MATCH';
  if(reuse){
   await installerPhase('PAYLOAD_ACTIVATION',()=>activateVerifiedPayload(root,staging,evidence.manifest));
   await installerPhase('ACTIVATED_INPUTS',()=>verifyInstallerBuildInputs(record,root,env));
  }
  return {compatibility,reuse};
 });
 // The signed observation alone is not enough: only with the identical verified build
 // input, the same gate observed again and proof that it executed exactly this slot.
 const gate=reuse&&evidence.sourceGate!==undefined?await observeSourceGate({identity:c.releaseIdentity,get}):null;
 const execution=gate&&same(gate,evidence.sourceGate)?await observeSlotExecution({identity:c.releaseIdentity,gate,slot,root,get,download,hosted:env.ImageOS}):null,credited=execution!==null;
 await save(path.join(dir,'receipt.json'),{schema:'mid.installer-build-consumption.v1',context:c,slot:slot.slot,jobKey:env.GITHUB_JOB,subjectSha256:hash(bytes),signatureVerified:true,producerReobserved:true,payloadBytesVerified:true,sourceInputsVerified:true,compatibility,state:reuse?'VERIFIED_SAME_RUN_BUILD_INSTALLED':'VERIFIED_INPUT_DIFFERENCE_REQUIRES_FULL_BUILD',testResultsReused:credited,...(credited?{sourceGate:evidence.sourceGate,sourceExecution:execution}:{}),releaseAuthorized:false});
 if(credited)await appendFile(env.GITHUB_ENV,'MID_SOURCE_GATE_CREDIT='+evidence.sourceGate.runId+'/'+evidence.sourceGate.attempt+'\n');
 await appendFile(env.GITHUB_OUTPUT,'reuse='+String(reuse)+'\n');
 console.log(reuse?'Signed same-run Installer build installed.':'Signed build authenticated; input compatibility differs, original full build required.');
}
async function main(){
 const mode=process.argv[2],env=process.env,root=process.cwd();
 if(process.argv.length!==3)fail('ARGUMENTS');
 const checkout=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 const c=installerNativeContext(env,mode,checkout);
 if(mode==='capture')return installerPhase('CAPTURE',async()=>{
  const dir=await privateDir(env,c,'mid-installer-build',true),record=await prepareInstallerBuildInputs(root,env);
  if(!record.preparation||record.original.image==='local-unqualified')fail('CAPTURE_UNQUALIFIED');
  await save(path.join(dir,'inputs.json'),{schema:'mid.installer-build-inputs.v1',context:c,capturedAt:new Date().toISOString(),record,releaseAuthorized:false,reuseAuthorized:false});return;
 });
 if(mode==='seal')return installerPhase('SEAL',async()=>{
  const dir=await privateDir(env,c,'mid-installer-build'),capture=await json(path.join(dir,'inputs.json'),262144);
  if(!same(capture.context,c))fail('CAPTURE_CONTEXT');
  const inputs=await verifyInstallerInputsAfterCanonicalBuild(capture.record,root,env);
  const manifest={schema:'mid.build-parity.v1',releaseAuthorized:false,inputs,files:await buildInventory(path.join(root,'dist')),identity:await json(path.join(root,'dist/mid-build-identity.json'),65536)};
  validateManifest(manifest);const v=await json(path.join(root,'dist/version.json'),65536);
  if(v.version!==manifest.identity.version)fail('BUILD_VERSION');
  await save(path.join(dir,'build.json'),manifest);return;
 });
 if(mode==='attest')return installerPhase('ATTEST',async()=>{
  const dir=await privateDir(env,c,'mid-installer-signer',true);
  const api=nativeAPI(),sourceGate=await observeSourceGate({identity:c.releaseIdentity,get:api.get});
  const report=await collectInstallerBuildEvidence({context:c,...api,sourceGate,decodeJsonArchive:decodeInstallerJsonArchive,verifyPayload:verifyInstallerPayloadArchive});
  await save(path.join(dir,'subject.json'),report);return;
 });
 if(mode==='consume'){await installerPhase('CONSUMER_LOCAL',()=>consume(c,env,root));return;}
 fail('MODE');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(/^MID_INSTALLER_REUSE_[A-Z_0-9]{1,120}$/.test(e?.message??'')?e.message:'MID_INSTALLER_REUSE_UNVERIFIED');process.exitCode=1;});
