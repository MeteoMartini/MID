// One reviewed pre-Source incident, never a generic reservation retry path.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
const REPO='MeteoMartini/MID',RID=1305110795,ROOT='chatgpt/v0.9.85.562-protected-recovery';
const OLD_ROOT='af63eb497565b57456c7859246b8c8c79b791e09',OLD_RUN=49006135581;
const BASE='92304ec4639aeeb4c1ac5c98d786df2d330cc9de',HEAD='f7eec86b2e29dcd397d34b54a39a0682c4b203ae';
const TREE='a7259914ddb33c06d3eb2dad98d620eac11f5e4f',STABLE='b8d6fc27364fdc86dbec6d560ab727e1ff4394f0';
const REF='refs/tags/mid-cd-claims/recovery/463eec8d16ac83f2c1b79f471a6c278774716400ac505115a3812e0ac912e81d';
const COMMIT='6c2a93f926fd9644691a5203d4db6f94ea87a26e',RECORD_TREE='c8d8f27e67a1c016b4466f7b828902c6987684dc',BLOB='30c79201a1ba5c039809c49fa89ccaa2fd04a3e4';
const SOURCE_REF='refs/tags/mid-cd-claims/v0.9.85.603/180891930c720307caa5c5e19592bb2247c7754a89efb434e66bbfaa9544b953';
const EXPECTED={operation:'recover',pr:1170,headSha:HEAD,baseSha:BASE,sourceRunId:48998706958,failedBotRunId:48999678632};
const own=r=>r?.id===RID&&r.full_name===REPO,sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const digest=(kind,x)=>createHash(kind).update(x).digest('hex');
const fail=s=>{throw Error('MID_RECOVERY_CONTINUATION_'+s)};
const path=p=>'repos/'+REPO+'/'+p;
async function get(api,p){const r=await api('GET',path(p));if(r?.status!==200)fail('READ');return r.data;}
function nativePlan(rootSha){return {kind:'verified-native-predeploy',stableSha:STABLE,headSha:HEAD,treeSha:TREE,sourceRunId:48998706958,abRunId:48998706908,abAttempt:2,sourceTree:TREE,rootSha,sourceAttempt:1};}
const approval='MID-RECOVERY-V1 '+OLD_ROOT+' '+digest('sha256',JSON.stringify(EXPECTED));
function originalRecord(){return {schema:'mid.recovery-reservation.v1',manifest:EXPECTED,treeSha:TREE,approval,native:nativePlan(OLD_ROOT)};}
export function validateOriginalReservationBytes(bytes,commitMessage){
 if(!Buffer.isBuffer(bytes)||bytes.toString('utf8')!==JSON.stringify(originalRecord())||commitMessage!=='MID recovery '+digest('sha256',bytes))fail('RESERVATION_BYTES');
}
function decode(file,expected,size){
 if(!Number.isSafeInteger(size)||size<1||size>131072||file?.encoding!=='base64'||file.sha!==expected||typeof file.content!=='string'||file.size!==size)fail('BLOB');
 const encoded=file.content.replace(/\n/g,''),bytes=Buffer.from(encoded,'base64');
 if(bytes.length!==size||bytes.toString('base64')!==encoded||digest('sha1',Buffer.concat([Buffer.from('blob '+size+'\0'),bytes]))!==expected)fail('BLOB');
 return bytes;
}
function originalRun(run){
 if(run?.id!==OLD_RUN||run.run_attempt!==1||run.workflow_id!==401901750||run.path!=='.github/workflows/release-train-preflight.yml'||run.event!=='workflow_dispatch'||run.head_branch!==ROOT||run.head_sha!==OLD_ROOT||run.status!=='completed'||run.conclusion!=='failure'||!own(run.repository)||!own(run.head_repository)||run.run_started_at!=='2026-12-12T17:49:39Z'||run.updated_at!=='2026-12-12T17:54:59Z')fail('ORIGINAL_RUN');
}
function originalJobs(page){
 const expected=[[150734062403,'recovery_plan','success'],[150734063905,'Änderungen gegen den aktuellen GitHub-Stand prüfen','skipped'],[150734533623,'protected_recovery','failure'],[150734535747,'protected_ab_image','skipped']];
 if(page?.total_count!==4||!Array.isArray(page.jobs)||page.jobs.length!==4||new Set(page.jobs.map(j=>j.id)).size!==4)fail('ORIGINAL_JOBS');
 for(const [id,name,conclusion] of expected){const j=page.jobs.find(j=>j.id===id);if(!j||j.name!==name||j.conclusion!==conclusion||j.status!=='completed'||j.run_id!==OLD_RUN||j.run_attempt!==1||j.head_sha!==OLD_ROOT)fail('ORIGINAL_JOBS');}
 const steps=page.jobs.find(j=>j.id===150734533623).steps;
 if(!Array.isArray(steps)||new Set(steps.map(s=>s.name)).size!==steps.length||new Set(steps.map(s=>s.number)).size!==steps.length)fail('ORIGINAL_STEPS');
 const required=[['Echte native Freigabe und unabhängige Source-Prüfung vor Token-Minting','success'],['Vorhandene Release-App ausschließlich für MID','success'],['Erneut prüfen, einmal reservieren/mergen und bestehenden Bot fortsetzen','failure'],['Geschriebene Wartungs- und Dispatchbelege auch nach Fehler erfassen','success'],['Unveränderlichen Wartungsbeleg sichern','skipped'],['Native typisierte Dispatchquittung sichern','skipped']];
 let prior=0;for(const [name,outcome] of required){const s=steps.find(s=>s.name===name);if(!s||s.status!=='completed'||s.conclusion!==outcome||!Number.isSafeInteger(s.number)||s.number<=prior)fail('ORIGINAL_STEPS');prior=s.number;}
}
function originalLog(log){
 if(typeof log!=='string'||log.length>4194304)fail('ORIGINAL_LOG');
 const lines=log.replace(/\x1b\[[0-9;]*m/g,'').split(/\r?\n/).map(l=>l.replace(/^\d{4}-\d\d-\d\dT[0-9:.]+Z /,''));
 const records=lines.filter(l=>l.startsWith('{"schema":"mid.native-recovery-diagnostic.v1"'));
 const expected={schema:'mid.native-recovery-diagnostic.v1',stage:'full_ab_evidence',errorClass:'Error',code:null,status:128,httpStatus:null,reason:null};
 if(records.length!==1||records[0]!==JSON.stringify(expected)||lines.filter(l=>l==='MID_RECOVERY_UNVERIFIED').length!==1||lines.filter(l=>/^\s+MID_RECOVERY_PHASE: execute$/.test(l)).length!==1)fail('ORIGINAL_LOG');
 const manifests=lines.filter(l=>/^\s+MID_RECOVERY_MANIFEST: /.test(l));
 if(!manifests.length||manifests.some(l=>l.trim()!=='MID_RECOVERY_MANIFEST: '+JSON.stringify(EXPECTED)))fail('ORIGINAL_LOG');
}
// Recheck immediately before the FIRST Source claim. Its existing create-only
// CAS consumes Source authority; a present/unknown claim can never continue.
export async function fenceReservationContinuation(api,m,host,plan){
 if(!same(m,EXPECTED)||!sha(host?.rootSha)||host.rootSha===OLD_ROOT||host.runId===OLD_RUN||host.attempt!=='1'||!same(plan?.native,nativePlan(host.rootSha))||plan.treeSha!==TREE||plan.baseSha!==BASE||plan.predeploy!==undefined)fail('SCOPE');
 const ref=await get(api,'git/ref/'+REF.slice(5));if(ref.ref!==REF||ref.object?.type!=='commit'||ref.object.sha!==COMMIT)fail('RESERVATION_REF');
 const absent=await api('GET',path('git/ref/'+SOURCE_REF.slice(5)));
 if(absent?.status!==404||absent.data?.message!=='Not Found'||typeof absent.data.documentation_url!=='string')fail('SOURCE_CONSUMED');
 const [main,stable,pr,installers]=await Promise.all(['branches/main','branches/mid-stable','pulls/1170','actions/workflows/315863138/runs?head_sha='+BASE+'&per_page=100'].map(p=>get(api,p)));
 if(main.name!=='main'||stable.name!=='mid-stable'||main.protected!==true||stable.protected!==true||main.commit?.sha!==BASE||stable.commit?.sha!==STABLE)fail('REF_DRIFT');
 if(pr.number!==1170||pr.state!=='open'||pr.merged!==false||pr.draft!==false||pr.head?.sha!==HEAD||pr.head?.ref!=='chatgpt/v0.9.85.604-native-postmerge-counterrelease'||pr.base?.sha!==BASE||pr.base?.ref!=='main'||!own(pr.head?.repo)||!own(pr.base?.repo))fail('PR_DRIFT');
 if(installers?.total_count!==0||!Array.isArray(installers.workflow_runs)||installers.workflow_runs.length!==0)fail('INSTALLER_PRESENT');
 for(const p of ['git/ref/tags/v0.9.85.604','releases/tags/v0.9.85.604']){
  const missing=await api('GET',path(p));
  if(missing?.status!==404||missing.data?.message!=='Not Found'||typeof missing.data.documentation_url!=='string')fail('PUBLICATION_PRESENT');
 }
 return {schema:'mid.recovery-continuation-fence.v1',reservationRef:REF,reservationCommit:COMMIT,sourceClaimAbsent:true,writeAuthorized:false,releaseAuthorized:false};
}
export async function qualifyReservationContinuation(api,m,host,plan,{approve}={}){
 if(typeof approve!=='function'||typeof api?.readBotLog!=='function')fail('ADAPTER');
 await fenceReservationContinuation(api,m,host,plan);
 const run=await get(api,'actions/runs/'+OLD_RUN);originalRun(run);
 const history=await get(api,'actions/runs/'+OLD_RUN+'/approvals');
 approve(history,EXPECTED,{...host,rootSha:OLD_ROOT,runId:OLD_RUN,environmentId:'29405966480'});
 originalJobs(await get(api,'actions/runs/'+OLD_RUN+'/attempts/1/jobs?per_page=100'));
 originalLog(await api.readBotLog(150734533623));
 for(const [file,pin] of [['controller.mjs','26c1cff8708698a4b76bae2222c6bcf191580da1'],['native-context.mjs','6774a77a67719533208b3e8c0fbeadd76806a018']]){
  const f=await get(api,'contents/tools/recovery/'+file+'?ref='+OLD_ROOT);
  if(f?.type!=='file'||f.path!=='tools/recovery/'+file||f.sha!==pin)fail('ORIGINAL_CODE');
 }
 const commit=await get(api,'git/commits/'+COMMIT);
 if(commit.sha!==COMMIT||commit.tree?.sha!==RECORD_TREE||!same(commit.parents?.map(p=>p.sha),[BASE])||commit.verification?.verified!==true||commit.verification.reason!=='valid'||commit.author?.name!=='mid-release-bot-meteomartini[bot]'||commit.author.email!=='333327823+mid-release-bot-meteomartini[bot]@users.noreply.github.com'||commit.author.date!=='2026-12-12T17:54:40Z')fail('RESERVATION_COMMIT');
 const tree=await get(api,'git/trees/'+RECORD_TREE+'?recursive=1');
 if(tree.sha!==RECORD_TREE||tree.truncated!==false||!Array.isArray(tree.tree)||tree.tree.length!==1||!same(Object.fromEntries(['path','mode','type','sha','size'].map(k=>[k,tree.tree[0][k]])),{path:'recovery.json',mode:'100644',type:'blob',sha:BLOB,size:830}))fail('RESERVATION_TREE');
 const bytes=decode(await get(api,'git/blobs/'+BLOB),BLOB,830);
 validateOriginalReservationBytes(bytes,commit.message);
 if(!same(run,await get(api,'actions/runs/'+OLD_RUN)))fail('ORIGINAL_DRIFT');
 await fenceReservationContinuation(api,m,host,plan);
 return {schema:'mid.recovery-continuation.v1',originalRunId:OLD_RUN,originalRootSha:OLD_ROOT,reservationRef:REF,reservationCommit:COMMIT,sourceClaimAbsent:true,writeAuthorized:false,releaseAuthorized:false};
}
export function isReservationContinuation(m){return same(m,EXPECTED);}
