// Fixed historical Signer-predeploy incident; GET-only evidence, never authority.
// The old approved root and three consumed claims are immutable provenance,
// not a reusable reservation, approval, or dispatch permit.
import {createHash} from 'node:crypto';
const fail=s=>{throw Error('MID_616_SIGNER_'+s)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const repo='MeteoMartini/MID',rid=1305110795;
const own=o=>o?.id===rid&&o.full_name===repo;
const bot='mid-release-bot-meteomartini[bot]';
export const signerIncident=Object.freeze({
 version:'0.9.85.616',baseVersion:'0.9.85.615',originalPr:1207,
 main:'ac7368c82179ddd42027bf787d0705c14f22fe48',tree:'020149374ad1e650c68f67e9a63f93a8bbabefd0',
 stable:'377b6e473eb8f705292a1cec4048cfa436224362',stableTree:'9cab55086d3ddcabc3615aa38dd47a6c291a10cf',
 previousBase:'08d036d9181660527096d81b0b5ec61491e495d5',previousHead:'6decaf6a0ac1a0940d16717c508f2cc03c9e240c',
 previousBranch:'codex/v0.9.85.616-native-browser-predeploy-recovery',
 branch:'codex/v0.9.85.616-native-signer-predeploy-recovery',
 previousRoot:'027c60276f08b52258e17f6dc230289a0a5453b3',rootBranch:'chatgpt/v0.9.85.562-protected-recovery',
 publisher:49569459829,publisherPath:'.github/workflows/release-train-preflight.yml',
 publisherEvent:'workflow_dispatch',source:49563187131,installer:49575470231,signer:152653340015,selfHeal:49575903795,
 workflow:'af9cd95a2f5129c87533405a05ff2f97777abeb6',sourceWorkflow:'d5c0667f66d7dbd864a7becf0043335a579d3cf7'
});
const i=signerIncident;
const claims=Object.freeze([
 {ref:'refs/tags/mid-cd-claims/recovery/2951dc7a8f8ffdd4bd6ebdd83e264ce17d3721d97c2a4a57b70eb3195b1a778c',commit:'4019ce190c2d9d513e7eaa84a385c1c62153eb70',tree:'c5ad64bdd3c0cdd165c78cd9147fb56b0d03a396',parent:i.previousBase,message:'MID recovery cad285a3e55cec2546957063fb622a769d680cdaa97aaf0b02ea755cb1e65545'},
 {ref:'refs/tags/mid-cd-claims/v0.9.85.615/49744bb175d97bcf176ee063777be7d0aa08dc133bc0f94ff318700a1b9896f0',commit:'8e7868f598a53b9fa3a806fc90cfae1c847e6e89',tree:'b67eed9c5cf03545c065bb1fa252c2ecd1466bb0',parent:i.previousBase,message:'MID CD claim ff22ee10b3726a275d11ecb8119aac147f29b5a806e38fc58d8435c6de59ad4d'},
 {ref:'refs/tags/mid-cd-claims/installer-dispatch/7e4f1a8dbf3c30258dea9bb792895b73b386adaddd2264f865669f08b2429f56',commit:'39147576cade84ab1a1bdd2e221d65262a1c128f',tree:'5d3920efde20a76dad1f7c0849cc528616114861',parent:i.main,message:'MID CD claim 0a30a12b6f4d88b5f177d67d5ee337fb5e94dca22eb7c7a1e17d2b5e28bd61bc'}
]);
const oldClaims=Object.freeze([
 ['refs/tags/mid-cd-claims/recovery/df57140ca30f303f75ec532bdd828ea42e69ac9f02ac4230784854692e605b33','a09dba2336b720d1849162ef9577bc7ad351fad8'],
 ['refs/tags/mid-cd-claims/v0.9.85.615/7fb16c732fa8c6dbb9f603a3c08d36d0699b343e471c882fe91d2eb047d395c7','15e5862768cbdcd741af93961d65b40720883788']
]);
const expectedArtifacts=Object.freeze([
 [16897831407,'mid-installer-inputs',1166,'088e5b6738bb49b8586c9860aa9317dd9b7e69da8f5334da764d28db6cbe25eb','2026-12-15T15:25:46Z'],
 [16897696550,'mid-installer-build',9320,'1934573c4cc42e23a077b40a0c10160a5189fc24a721623223cf2886a8c690f4','2026-12-15T15:25:57Z'],
 [16897536397,'mid-source',27738286,'54efc5c69d93292e172bf0dc9fac6645b998c0670f246766a45fcbd970354291','2026-12-15T15:24:57Z'],
 [16896454147,'mid-built',41953332,'305eca3cadef374626678f7d262c8633968f9b78d588fc484e50dd619221ecec','2026-12-15T15:26:06Z'],
 [16896374182,'mid-installer-payload',7125591,'ea6a63e389465b9c9f416b217c8772adc2040559bfd084a3e782f0a69e425ed8','2026-12-15T15:25:59Z']
]);
const jobsExpected=Object.freeze([
 [152652193994,'Release-ZIP prüfen und immutable Snapshot vorbereiten','success'],
 [152652397951,'Release-Core, Build, Audit und iOS prüfen','success'],
 [152653340015,'Installer-Build unabhängig prüfen und signieren','failure'],
 [152653643770,'Release-Core-Regression · ${{ matrix.shard }}','skipped'],
 [152653644657,'Release-Heavy · ${{ matrix.shard }} · ${{ matrix.map_group }}','skipped'],
 [152653647165,'Vollständig geprüften Release sammeln und committen','skipped'],
 [152653648811,'Geprüften MID-Worker sicher automatisch veröffentlichen','skipped'],
 [152653651242,'GitHub-Pages-Artefakt parallel vorbereiten','skipped'],
 [152653653929,'MID auf GitHub Pages veröffentlichen · Versuch 1','skipped'],
 [152653656428,'Pages-Retry abkühlen · 1','skipped'],
 [152653657794,'MID auf GitHub Pages veröffentlichen · Versuch 2','skipped'],
 [152653660134,'Pages-Retry abkühlen · 2','skipped'],
 [152653660192,'MID auf GitHub Pages veröffentlichen · Versuch 3','skipped'],
 [152653663106,'Erfolgreichen Pages-/Worker-Release finalisieren','skipped'],
 [152653665452,'SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren','skipped']
]);
const pos=x=>Number.isSafeInteger(x)&&x>0;
const sorted=a=>[...a].sort((a,b)=>a.id-b.id);
const time=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))?Date.parse(x):null;
function checkRun(r,{id,workflow,path,branch,head,event,conclusion}){
 if(r?.id!==id||r.workflow_id!==workflow||r.run_attempt!==1||r.path!==path||r.head_branch!==branch||r.head_sha!==head||r.event!==event||!own(r.repository)||!own(r.head_repository)||r.status!=='completed'||r.conclusion!==conclusion||time(r.run_started_at)===null||time(r.updated_at)===null||time(r.run_started_at)>time(r.updated_at))fail('RUN');
 return [r.id,r.workflow_id,r.path,r.head_branch,r.head_sha,r.event,r.conclusion,r.run_attempt,time(r.run_started_at),time(r.updated_at)];
}
function checkInventory(v,run,head,expected){
 const rows=v?.jobs;
 if(v?.total_count!==expected.length||!Array.isArray(rows)||rows.length!==expected.length||new Set(rows.map(j=>j.id)).size!==rows.length||new Set(rows.map(j=>j.name)).size!==rows.length)fail('JOBS');
 for(const [id,name,conclusion] of expected){
  const j=rows.find(x=>x.id===id);
  if(!j||j.name!==name||j.conclusion!==conclusion||j.run_id!==run||j.run_attempt!==1||j.head_sha!==head||j.status!=='completed'||!Array.isArray(j.steps)||(conclusion==='skipped'&&j.steps.length!==0)||new Set(j.steps.map(s=>s.number)).size!==j.steps.length||j.steps.some(s=>!pos(s.number)||typeof s.name!=='string'||s.status!=='completed'||!['success','failure','skipped'].includes(s.conclusion)))fail('JOB_OUTCOME');
 }
 return sorted(rows).map(j=>[j.id,j.name,j.conclusion,j.steps.map(s=>[s.number,s.name,s.conclusion])]);
}
function step(job,name,conclusion){
 const s=job.steps.filter(x=>x.name===name);
 if(s.length!==1||s[0].conclusion!==conclusion)fail('STEP');
 return s[0];
}
function checkClaimRef(r,ref,commit){
 if(r?.ref!==ref||r.object?.type!=='commit'||r.object.sha!==commit)fail('CLAIM_REF');
}
function checkClaim(c,e){
 if(c?.sha!==e.commit||c.tree?.sha!==e.tree||c.message!==e.message||!same(c.parents?.map(x=>x.sha),[e.parent])||c.author?.name!==bot||c.verification?.verified!==true||c.verification?.reason!=='valid')fail('CLAIM_SIGNATURE');
}
function checkRules(r,expected){
 if(r?.id!==expected.id||r.name!==expected.name||r.target!=='tag'||r.enforcement!=='active'||r.source!==repo||r.source_type!=='Repository'||!same(r.conditions?.ref_name,{exclude:[],include:['refs/tags/mid-cd-claims/**']})||!same(r.rules,expected.types.map(type=>({type})))||(Object.hasOwn(r,'bypass_actors')&&!same(r.bypass_actors?.map(x=>x.actor_type+':'+x.actor_id+':'+x.bypass_mode).sort(),expected.actors))||time(r.created_at)!==time(expected.created)||time(r.updated_at)!==time(expected.updated))fail('CLAIM_POLICY');
}
const rules=[
 {id:28565059,name:'MID CD claim creation',types:['creation'],actors:['Integration:1144995:always','Integration:5059236:always','User:75040651:always'],created:'2026-12-02T12:27:21.452Z',updated:'2026-12-02T12:27:21.672Z'},
 {id:28564924,name:'MID CD claim immutable',types:['deletion','update'],actors:['User:75040651:always'],created:'2026-12-02T12:24:57.446Z',updated:'2026-12-02T12:24:57.500Z'}
];
const paths={
 main:'branches/main',stable:'branches/mid-stable',merge:'git/commits/'+i.main,pr:'pulls/'+i.originalPr,
 root:'actions/runs/'+i.publisher,approval:'actions/runs/'+i.publisher+'/approvals',
 rootJobs:'actions/runs/'+i.publisher+'/attempts/1/jobs?per_page=100',source:'actions/runs/'+i.source,
 run:'actions/runs/'+i.installer,jobs:'actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100',
 artifacts:'actions/runs/'+i.installer+'/artifacts?per_page=100',selfHeal:'actions/runs/'+i.selfHeal,
 selfHealJobs:'actions/runs/'+i.selfHeal+'/attempts/1/jobs?per_page=100',
 history:'actions/runs?head_sha='+i.main+'&per_page=100',
 ...Object.fromEntries(claims.flatMap((c,n)=>[['claimRef'+n,'git/ref/'+c.ref.slice(5)],['claim'+n,'git/commits/'+c.commit]])),
 ...Object.fromEntries(oldClaims.map((c,n)=>['oldRef'+n,'git/ref/'+c[0].slice(5)])),
 ...Object.fromEntries(rules.map((r,n)=>['rule'+n,'rulesets/'+r.id]))
};
export const SIGNER_OBSERVATION_READS=Object.keys(paths).length;
export const signerObservationPaths=Object.freeze({...paths});
// A single fully validated projection. Only a paired readback qualifies.
async function observeSigner616Facts(get){
 if(typeof get!=='function')fail('ADAPTER');
  const v=Object.fromEntries(await Promise.all(Object.entries(paths).map(async([k,path])=>[k,await get(path)])));
  const {main,stable,merge,pr,root,approval,rootJobs,source,run,jobs,artifacts,selfHeal,selfHealJobs,history}=v;
  if(main?.name!=='main'||stable?.name!=='mid-stable'||main.protected!==true||stable.protected!==true||main.commit?.sha!==i.main||stable.commit?.sha!==i.stable||main.commit?.commit?.tree?.sha!==i.tree||stable.commit?.commit?.tree?.sha!==i.stableTree)fail('REFS');
  if(merge?.sha!==i.main||merge.tree?.sha!==i.tree||!same(merge.parents?.map(p=>p.sha),[i.previousBase])||merge.verification?.verified!==true||merge.verification?.reason!=='valid')fail('MERGE');
  if(pr?.number!==i.originalPr||pr.state!=='closed'||pr.merged!==true||pr.merge_commit_sha!==i.main||pr.merged_by?.id!==333327823||pr.head?.sha!==i.previousHead||pr.head?.ref!==i.previousBranch||pr.base?.sha!==i.previousBase||pr.base?.ref!=='main'||!own(pr.head?.repo)||!own(pr.base?.repo))fail('ORIGINAL_PR');
  const rootProof=checkRun(root,{id:i.publisher,workflow:401901750,path:i.publisherPath,branch:i.rootBranch,head:i.previousRoot,event:i.publisherEvent,conclusion:'success'});
  if(!Array.isArray(approval)||approval.length!==1||approval[0].state!=='approved'||approval[0].user?.id!==75040651||approval[0].comment!=='MID-RECOVERY-V1 '+i.previousRoot+' e2a73ecd878c4a27bf7fe9a813e288ed50f5d7665290f9138e784c8376f69c67'||approval[0].environments?.length!==1||approval[0].environments[0].id!==29405966480||approval[0].environments[0].name!=='mid-release-maintenance'||(Object.hasOwn(approval[0].environments[0],'can_admins_bypass')&&approval[0].environments[0].can_admins_bypass!==false))fail('PREVIOUS_APPROVAL');
  const rootSteps=checkInventory(rootJobs,i.publisher,i.previousRoot,[[152630715602,'recovery_plan','success'],[152630718494,'Änderungen gegen den aktuellen GitHub-Stand prüfen','skipped'],[152630718632,'Exact recovery candidate on native Node22 (read-only)','skipped'],[152631758063,'protected_recovery','success'],[152631761038,'protected_ab_image','skipped']]);
  const rootJob=rootJobs.jobs.find(x=>x.id===152631758063);
  for(const name of ['Echte native Freigabe und unabhängige Source-Prüfung vor Token-Minting','Erneut prüfen, einmal reservieren/mergen und bestehenden Bot fortsetzen','Unveränderlichen Wartungsbeleg sichern','Native typisierte Dispatchquittung sichern'])step(rootJob,name,'success');
  const sourceProof=checkRun(source,{id:i.source,workflow:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',branch:i.previousBranch,head:i.previousHead,event:'pull_request',conclusion:'success'});
  const installProof=checkRun(run,{id:i.installer,workflow:315863138,path:'.github/workflows/install-mid.yml',branch:'main',head:i.main,event:'workflow_dispatch',conclusion:'failure'});
  const installerSteps=checkInventory(jobs,i.installer,i.main,jobsExpected);
  const signer=jobs.jobs.find(j=>j.id===i.signer);
  const failed=step(signer,'Installer-Originaldaten unabhängig prüfen','failure');
  step(signer,'Nur verifizierten Installer-Build signieren','skipped');
  step(signer,'Signierten Installer-Buildbeleg übertragen','skipped');
  if(failed.number!==4||signer.steps.filter(s=>s.conclusion==='failure').length!==1)fail('SIGNER');
  const core=jobs.jobs.find(j=>j.id===152652397951),upload=step(core,'Unveränderlichen Snapshot übertragen','success');
  if(time(upload.started_at)===null||time(upload.completed_at)===null||time(upload.started_at)>time(upload.completed_at)||time(upload.completed_at)>time(failed.started_at))fail('CHRONOLOGY');
  if(artifacts?.total_count!==expectedArtifacts.length||artifacts.artifacts?.length!==expectedArtifacts.length||new Set(artifacts.artifacts.map(a=>a.id)).size!==expectedArtifacts.length||new Set(artifacts.artifacts.map(a=>a.name)).size!==expectedArtifacts.length)fail('ARTIFACT_INVENTORY');
  for(const [id,name,size,digest,created] of expectedArtifacts){
   const a=artifacts.artifacts.find(x=>x.id===id),w=a?.workflow_run;
   if(!a||a.name!==name+'-'+i.installer+'-1'||a.size_in_bytes!==size||a.digest!=='sha256:'+digest||a.expired!==false||time(a.created_at)!==time(created)||time(a.expires_at)===null||time(a.expires_at)<=time(a.created_at)||w?.id!==i.installer||w.repository_id!==rid||w.head_repository_id!==rid||w.head_branch!=='main'||w.head_sha!==i.main)fail('ARTIFACT');
   if(id===16896454147&&(size<=41943040||time(a.created_at)<time(upload.started_at)||time(a.created_at)>time(upload.completed_at)))fail('SNAPSHOT_SIZE');
  }
  const healProof=checkRun(selfHeal,{id:i.selfHeal,workflow:358777145,path:'.github/workflows/release-self-heal.yml',branch:'main',head:i.main,event:'workflow_run',conclusion:'success'});
  const healSteps=checkInventory(selfHealJobs,i.selfHeal,i.main,[[152653741237,'Releasefehler klassifizieren und sicher erneut versuchen','success']]);
  step(selfHealJobs.jobs[0],'Nur temporär klassifizierte Fehler automatisch erneut ausführen','skipped');
  step(selfHealJobs.jobs[0],'Deterministische oder unbekannte Fehler sicher blockieren','success');
  if(!Array.isArray(history?.workflow_runs)||history.total_count!==history.workflow_runs.length||history.total_count>100||new Set(history.workflow_runs.map(r=>r.id)).size!==history.total_count||history.workflow_runs.some(r=>r.head_sha!==i.main))fail('HISTORY');
  const related=history.workflow_runs.filter(r=>r.workflow_id===315863138||r.path==='.github/workflows/install-mid.yml');
  if(related.length!==1||related[0].id!==i.installer||related[0].run_attempt!==1||related[0].status!=='completed'||related[0].conclusion!=='failure')fail('COMPETING_INSTALLER');
  for(const [n,c] of claims.entries()){checkClaimRef(v['claimRef'+n],c.ref,c.commit);checkClaim(v['claim'+n],c);}
  for(const [n,c] of oldClaims.entries())checkClaimRef(v['oldRef'+n],...c);
  for(const [n,r] of rules.entries())checkRules(v['rule'+n],r);
  // Only fully validated immutable projections are compared; live unrelated
  // workflow activity must not false-block this exact historical observation.
  return {rootProof,sourceProof,installProof,healProof,rootSteps,installerSteps,healSteps,artifacts:sorted(artifacts.artifacts).map(a=>[a.id,a.size_in_bytes,a.digest,time(a.created_at),time(a.expires_at)]),claims:claims.map(c=>[c.ref,c.commit]),oldClaims};
}
export async function inspectSigner616(get,{readSignerLog}={}){
 if(typeof get!=='function'||(readSignerLog!==undefined&&typeof readSignerLog!=='function'))fail('ADAPTER');
 const before=await observeSigner616Facts(get);
 if(readSignerLog!==undefined){
  const log=await readSignerLog(i.signer);
  if(typeof log!=='string'||Buffer.byteLength(log)>4*1024*1024||log.split(/\r?\n/).filter(l=>/^2026-12-15T15:26:28\.8080674Z MID_INSTALLER_REUSE_ARTIFACT$/.test(l)).length!==1)fail('SIGNER_LOG');
 }
 const after=await observeSigner616Facts(get);
 if(!same(before,after))fail('READBACK_DRIFT');
 return {schema:'mid.signer-predeploy-observation.v1',main:i.main,stable:i.stable,originalPr:i.originalPr,installerRunId:i.installer,attempt:1,signerJobId:i.signer,snapshotArtifactId:16896454147,snapshotBytes:41953332,formerLimitBytes:41943040,excessBytes:10292,previousRootRunId:i.publisher,consumedClaimCommits:claims.map(c=>c.commit),observationSha256:createHash('sha256').update(JSON.stringify(before)).digest('hex'),readCount:2*SIGNER_OBSERVATION_READS,signerLogVerified:readSignerLog!==undefined,qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false};
}

// Candidate authority exists ONLY after the protected root contains an exact
// reviewed PR/head/tree/file pin. The future PR number is never guessed.
// #1211 previous reviewed head was read back from GitHub.
// Permit only the pinned fast-forward correction; no force-push/rebase.
// Exact already-pinned v7 predecessor of this fast-forward correction.
export const signerCorrectionParent='a84622533989fd8ada7cb522e244987a8e02b513';
export const signerSourcePaths=Object.freeze([
 '.github/workflows/chatgpt-pr-gate.yml','ci/github/workflows/chatgpt-pr-gate.yml',
 'scripts/run-installer-browser-state.mjs','scripts/test-regression-sharding-0985171.mjs','scripts/test-build-parity-0985377.mjs',
 'scripts/verify-installer-browser-image.mjs','tools/ci/installer-browser-isolation.test.mjs',
 '.github/workflows/build-parity-qualification.yml','ci/github/workflows/build-parity-qualification.yml',
 'docs/releases/MID_RELEASE_NOTES_0.9.85.616.json','docs/releases/MID_RELEASE_TRAIN_PREPARATION.md',
 'tools/ci/installer-build-reuse.mjs','tools/ci/installer-build-reuse.test.mjs',
 'tools/ci/installer-reuse-native.mjs','tools/ci/installer-reuse-native.test.mjs',
 'tools/ci/protected-build-ab.mjs','tools/ci/protected-installer-payload.mjs',
 'tools/ci/native-repair-admission.mjs','tools/ci/native-repair-admission.test.mjs',
 'tools/ci/native-recovery-authority.mjs','tools/ci/native-recovery-authority.test.mjs',
 'tools/recovery/signer-616-observe.mjs','tools/recovery/signer-616-observe.test.mjs',
 'tools/recovery/signer-616-original.fixture.json'
]);
const gitSha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
export function validateSignerCandidatePin(pin,{pr,headSha,treeSha}={}){
 if(!pin||Object.keys(pin).sort().join(',')!=='baseSha,files,headSha,pr,schema,stableSha,treeSha'||pin.schema!=='mid.worker-recovery-candidate.v1'||!pos(pin.pr)||pin.pr<=i.originalPr||pin.baseSha!==i.main||pin.stableSha!==i.stable||!gitSha(pin.headSha)||!gitSha(pin.treeSha)||pin.headSha===i.previousHead||pin.headSha===i.main||pin.treeSha===i.tree||!Array.isArray(pin.files)||pin.files.length!==signerSourcePaths.length||new Set(pin.files.map(f=>f.path)).size!==signerSourcePaths.length||pin.files.some(f=>Object.keys(f).sort().join(',')!=='path,sha'||!signerSourcePaths.includes(f.path)||!gitSha(f.sha))||(pr!==undefined&&pin.pr!==pr)||(headSha!==undefined&&pin.headSha!==headSha)||(treeSha!==undefined&&pin.treeSha!==treeSha))fail('CANDIDATE_PIN');
 return pin;
}
export function readSignerPin(file,expected={}){
 const path='tools/recovery/worker-candidate-pins.json';
 if(file?.type!=='file'||file.path!==path||file.encoding!=='base64'||!gitSha(file.sha)||!pos(file.size)||file.size>65536||typeof file.content!=='string')fail('ROOT_PIN_FILE');
 const encoded=file.content.replace(/\r?\n/g,''),bytes=Buffer.from(encoded,'base64');
 if(bytes.length!==file.size||bytes.toString('base64')!==encoded||createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')!==file.sha)fail('ROOT_PIN_BLOB');
 let all;try{all=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{fail('ROOT_PIN_JSON');}
 return validateSignerCandidatePin(all.signerPredeploy,expected);
}
export function checkSignerRootPolicy(root,rule){
 if(root?.name!==i.rootBranch||root.protected!==true||!gitSha(root.commit?.sha)||rule?.id!==28641040||rule.name!=='MID Protected Recovery Root'||rule.target!=='branch'||rule.source!==repo||rule.source_type!=='Repository'||rule.enforcement!=='active'||!same(rule.conditions?.ref_name,{exclude:[],include:['refs/heads/'+i.rootBranch]})||!same(rule.rules?.map(x=>x.type).sort(),['deletion','non_fast_forward','update'])||(Object.hasOwn(rule,'bypass_actors')&&!same(rule.bypass_actors,[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]))||time(rule.created_at)!==time('2026-12-03T08:36:14.553Z')||time(rule.updated_at)!==time('2026-12-03T08:36:14.597Z'))fail('ROOT_POLICY');
 return root.commit.sha;
}
export const SIGNER_CANDIDATE_BOUNDARY_READS=SIGNER_OBSERVATION_READS+7;
export async function observeSignerCandidate({get,head,synthetic,prNumber,event,boundaryOrder='start'}){
 if(typeof get!=='function'||!gitSha(head)||!gitSha(synthetic)||!pos(prNumber)||prNumber<=i.originalPr||event!=='pull_request'||!['start','finish'].includes(boundaryOrder))fail('CANDIDATE_CONTEXT');
  const finalHistoric=boundaryOrder==='finish'?await observeSigner616Facts(get):null;
  const [pr,files,candidate,merge,root,rule]=await Promise.all(['pulls/'+prNumber,'pulls/'+prNumber+'/files?per_page=100','git/commits/'+head,'git/commits/'+synthetic,'branches/'+i.rootBranch,'rulesets/28641040'].map(get));
  const rootSha=checkSignerRootPolicy(root,rule);
  const pin=readSignerPin(await get('contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha),{pr:prNumber,headSha:head,treeSha:candidate?.tree?.sha});
  if(pr?.number!==prNumber||pr.state!=='open'||pr.merged!==false||typeof pr.draft!=='boolean'||pr.head?.sha!==head||pr.head?.ref!==i.branch||!own(pr.head?.repo)||pr.base?.sha!==i.main||pr.base?.ref!=='main'||!own(pr.base?.repo)||pr.merge_commit_sha!==synthetic||pr.changed_files!==pin.files.length)fail('CANDIDATE_PR');
  if(candidate?.sha!==head||!same(candidate.parents?.map(x=>x.sha),[signerCorrectionParent])||candidate.tree?.sha!==pin.treeSha||merge?.sha!==synthetic||merge.tree?.sha!==pin.treeSha||!same(merge.parents?.map(x=>x.sha),[i.main,head]))fail('CANDIDATE_TREE');
  if(!Array.isArray(files)||files.length!==pin.files.length||new Set(files.map(x=>x.filename)).size!==files.length||files.some(x=>x.previous_filename!==undefined||!['added','modified'].includes(x.status)||!pin.files.some(f=>f.path===x.filename&&f.sha===x.sha)))fail('CANDIDATE_FILES');
  const candidateFacts=[rootSha,pin,pr.draft,files.map(x=>[x.filename,x.sha,x.status]).sort()];
  const historic=finalHistoric??await observeSigner616Facts(get);
  // A boundary observation is NOT a qualification. The protected root must
  // compare two complete fresh boundaries around its full A/B payload proof.
  return {schema:'mid.signer-native-repair-boundary.v1',main:i.main,stable:i.stable,head,synthetic,rootSha,treeSha:pin.treeSha,prNumber,draft:pr.draft,readCount:SIGNER_CANDIDATE_BOUNDARY_READS,
   candidateObservationSha256:createHash('sha256').update(JSON.stringify(candidateFacts)).digest('hex'),
   incidentObservationSha256:createHash('sha256').update(JSON.stringify(historic)).digest('hex'),qualificationOnly:false,releaseAuthorized:false,writeAuthorized:false};
}
export async function qualifySignerRecovery(args){
 const before=await observeSignerCandidate({...args,boundaryOrder:'start'}),after=await observeSignerCandidate({...args,boundaryOrder:'finish'});
 if(!same(before,after))fail('CANDIDATE_DRIFT');
 return {...before,schema:'mid.native-repair-admission.v1',readCount:2*SIGNER_CANDIDATE_BOUNDARY_READS,qualificationOnly:true};
}
