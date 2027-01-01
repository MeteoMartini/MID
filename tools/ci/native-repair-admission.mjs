export {observeWorkerOverrideRecovery,observePagesWebProofRecovery,observePagesLogCaptureRecovery} from './native-inventory-recovery.mjs';
import {workerOverrideIncident,pagesWebProofIncident,pagesLogCaptureIncident,pagesFinalizerBaselineIncident,finalizerReadbackIncident} from './native-inventory-recovery.mjs';
import {claimName2Incident,pagesBaseline694Incident,cssCheckpoint666Incident,runStatus663Incident,dispatchHold662Incident,mapBudget656Incident,inventoryIncident,inventory634Incident,inventory649Incident,qualifyInventoryRecovery} from './native-inventory-recovery.mjs';
import {targetCaptureIncident,qualifyTargetCaptureRecovery} from './target-capture-recovery.mjs';
import {qualifySignerRecovery} from '../recovery/signer-616-observe.mjs';
export {observeSignerCandidate} from '../recovery/signer-616-observe.mjs';
import {qualifyBrowserRecovery,browserIncident} from './browser-predeploy-recovery.mjs';
import {qualifyWorkerCounterrelease,workerIncident,independentWorkerIncident,independentPagesIncident} from './worker-counterrelease-admission.mjs';
import {qualifyNativeCounterrelease,counterrelease} from './native-counterrelease-admission.mjs';
// Read-only qualification admission for the single failed native cutover.
// This grants no merge, dispatch, retry, claim or promotion authority.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
export const incident=Object.freeze({main:'9fb791352e7b11f89d243f644c3fce8c457f9cf9',stable:'b8d6fc27364fdc86dbec6d560ab727e1ff4394f0',tree:'4041b5fb98eedbcdc1baa13173f34b3580146909',pr:1165,run:48964386335,claim:'16ae1027de5e875e7946da2bd344fad10c6a8ba6'});
const prefix='MID_NATIVE_REPAIR_',fail=s=>{throw Error(prefix+s)},sha=x=>/^[a-f0-9]{40}$/.test(x??'');
const repairBlobs={'scripts/test-release-train-plan-0985376.mjs':'b6d44ab8f6921c18acfa2392c1b22ce7995fa2a2','tools/ci/installer-build-inputs.test.mjs':'56d333f2253f286ff27c8f5d4574756ae01ddd75'};
const extra=['docs/releases/MID_RELEASE_TRAIN_PREPARATION.md','tools/ci/premerge-ab-admission.mjs','tools/ci/premerge-ab-admission.test.mjs','tools/ci/native-recovery-authority.mjs', 'tools/ci/native-recovery-authority.test.mjs', 'tools/ci/git-native-shadow/release-identity-v2.mjs', 'tools/ci/native-installer-dispatch.mjs','tools/ci/mid-installer-dispatch.mjs', 'tools/ci/native-installer-observation.mjs', 'tools/ci/protected-source-attestation.mjs', 'tools/ci/protected-build-ab.mjs', 'scripts/test-build-parity-0985377.mjs','tools/ci/native-repair-admission.mjs','tools/ci/native-repair-admission.test.mjs','ci/github/workflows/build-parity-qualification.yml','.github/workflows/build-parity-qualification.yml'];
const repo='MeteoMartini/MID',rid=1305110795;
export const originalJobs=Object.freeze([{"id": 150600729215, "name": "Release-ZIP prüfen und immutable Snapshot vorbereiten", "conclusion": "success"}, {"id": 150600868266, "name": "Release-Core, Build, Audit und iOS prüfen", "conclusion": "success"}, {"id": 150601216159, "name": "Installer-Build unabhängig prüfen und signieren", "conclusion": "success"}, {"id": 150601300351, "name": "Release-Core-Regression · core-3/4", "conclusion": "failure"}, {"id": 150601300358, "name": "Release-Core-Regression · core-2/4", "conclusion": "failure"}, {"id": 150601300390, "name": "Release-Heavy · heavy-unified-map · 3/3", "conclusion": "success"}, {"id": 150601300399, "name": "Release-Heavy · heavy-unified-map · 2/3", "conclusion": "success"}, {"id": 150601300412, "name": "Release-Core-Regression · core-1/4", "conclusion": "success"}, {"id": 150601300422, "name": "Release-Heavy · heavy-browser-state ·", "conclusion": "success"}, {"id": 150601300425, "name": "Release-Heavy · heavy-native-map ·", "conclusion": "success"}, {"id": 150601300432, "name": "Release-Heavy · heavy-mountain-visual ·", "conclusion": "success"}, {"id": 150601300437, "name": "Release-Heavy · heavy-unified-map · 1/3", "conclusion": "success"}, {"id": 150601300447, "name": "Release-Core-Regression · core-4/4", "conclusion": "success"}, {"id": 150605376574, "name": "Geprüften MID-Worker sicher automatisch veröffentlichen", "conclusion": "skipped"}, {"id": 150605376597, "name": "GitHub-Pages-Artefakt parallel vorbereiten", "conclusion": "skipped"}, {"id": 150605376649, "name": "Vollständig geprüften Release sammeln und committen", "conclusion": "skipped"}, {"id": 150605376772, "name": "Pages-Retry abkühlen · 1", "conclusion": "skipped"}, {"id": 150605376907, "name": "MID auf GitHub Pages veröffentlichen · Versuch 1", "conclusion": "skipped"}, {"id": 150605377661, "name": "Pages-Retry abkühlen · 2", "conclusion": "skipped"}, {"id": 150605377679, "name": "MID auf GitHub Pages veröffentlichen · Versuch 2", "conclusion": "skipped"}, {"id": 150605378624, "name": "MID auf GitHub Pages veröffentlichen · Versuch 3", "conclusion": "skipped"}, {"id": 150605378702, "name": "Erfolgreichen Pages-/Worker-Release finalisieren", "conclusion": "skipped"}, {"id": 150605378752, "name": "SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren", "conclusion": "skipped"}]);
export function verifyQualificationWorkflow(a,b){
 if(typeof a!=='string'||a!==b)fail('WORKFLOW_MIRRORS');
 const index=a.indexOf('  independent_build:');
 if(index<0||!['5b1fac4471f6435b20bb07c6c14968b3023c8bb03ffe52848f6de3c84d789b52','47918dd058f526ec83537e2f3d70f14eacc0802a7497d055b4d1e7b234050755','6b3ce237894bc6a651e21dac3e8735fe1b6804fc9652fb0a59c93b8921000132','78050a16110b7a451f3f34530da25be983a143ee5948c2967affd492b48947c9'].includes(createHash('sha256').update(a.slice(index)).digest('hex')))fail('WORKFLOW_GATES');
 return true;
}
export async function qualifyNativeRepair({get,head,synthetic,prNumber,event}){
 if(prNumber===workerOverrideIncident.pr||prNumber===pagesWebProofIncident.pr||prNumber===pagesLogCaptureIncident.pr||prNumber===pagesFinalizerBaselineIncident.pr||prNumber===finalizerReadbackIncident.pr||prNumber===claimName2Incident.pr||prNumber===pagesBaseline694Incident.pr||prNumber===cssCheckpoint666Incident.pr||prNumber===runStatus663Incident.pr||prNumber===dispatchHold662Incident.pr||prNumber===mapBudget656Incident.pr||prNumber===inventoryIncident.pr||prNumber===inventory634Incident.pr||prNumber===inventory649Incident.pr)return qualifyInventoryRecovery({get,head,synthetic,prNumber,event});
 if(prNumber===targetCaptureIncident.pr)return qualifyTargetCaptureRecovery({get,head,synthetic,prNumber,event});
 if(prNumber===browserIncident.pr)return qualifyBrowserRecovery({get,head,synthetic,prNumber,event});
 if(prNumber===workerIncident.pr||prNumber===independentWorkerIncident.pr||prNumber===independentPagesIncident.pr)return qualifyWorkerCounterrelease({get,head,synthetic,prNumber,event});
 if(prNumber===counterrelease.pr)return qualifyNativeCounterrelease({get,head,synthetic,prNumber,event});
 if(Number.isSafeInteger(prNumber)&&prNumber>1207)return qualifySignerRecovery({get,head,synthetic,prNumber,event});
 if(typeof get!=='function'||!sha(head)||!sha(synthetic)||prNumber!==incident.pr||event!=='pull_request')fail('CONTEXT');
 const observe=async()=>{
  const [main,stable,pr,merge,run,jobs,claim,files]=await Promise.all([
   'branches/main','branches/mid-stable','pulls/'+prNumber,'git/commits/'+incident.main,'actions/runs/'+incident.run,'actions/runs/'+incident.run+'/attempts/1/jobs?per_page=100','git/ref/tags/mid-cd-claims/installer-dispatch/f03171ec30f565ed5c4fe0dc40e45c4f1ba703bf5bd05b14925b605e55d49572','pulls/'+prNumber+'/files?per_page=100'
  ].map(get));
  if(main?.name!=='main'||stable?.name!=='mid-stable'||main.protected!==true||stable.protected!==true||main.commit?.sha!==incident.main||stable.commit?.sha!==incident.stable)fail('REFS');
  if(pr?.number!==prNumber||pr.state!=='open'||pr.merged!==false||pr.head?.sha!==head||pr.base?.sha!==incident.main||pr.base?.ref!=='main'||pr.head?.repo?.id!==rid||pr.base?.repo?.id!==rid||pr.head?.repo?.full_name!==repo||pr.base?.repo?.full_name!==repo||pr.merge_commit_sha!==synthetic)fail('PR');
  if(merge?.sha!==incident.main||merge.tree?.sha!==incident.tree||merge.parents?.length!==1||merge.parents[0].sha!==incident.stable)fail('LINEAGE');
  if(run?.id!==incident.run||run.path!=='.github/workflows/install-mid.yml'||run.head_sha!==incident.main||run.head_branch!=='main'||run.event!=='workflow_dispatch'||run.run_attempt!==1||run.status!=='completed'||run.conclusion!=='failure'||run.repository?.id!==rid||run.head_repository?.id!==rid)fail('RUN');
  if(claim?.ref!=='refs/tags/mid-cd-claims/installer-dispatch/f03171ec30f565ed5c4fe0dc40e45c4f1ba703bf5bd05b14925b605e55d49572'||claim.object?.type!=='commit'||claim.object.sha!==incident.claim)fail('CLAIM');
  const rows=jobs?.jobs;
  if(jobs?.total_count!==23||rows?.length!==23||new Set(rows.map(j=>j.id)).size!==23||new Set(rows.map(j=>j.name)).size!==23||rows.some(j=>j.run_id!==incident.run||j.run_attempt!==1||j.head_sha!==incident.main||j.status!=='completed'))fail('JOBS');
  for(const expected of originalJobs){const j=rows.find(j=>j.id===expected.id);if(!j||j.name!==expected.name||j.conclusion!==expected.conclusion)fail('JOB_OUTCOME');}
  const failed=rows.filter(j=>j.conclusion==='failure').map(j=>j.id).sort();
  if(JSON.stringify(failed)!=='[150601300351,150601300358]')fail('FAILURES');
  const downstream=['Vollständig geprüften Release sammeln und committen','Geprüften MID-Worker sicher automatisch veröffentlichen','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren',...[1,2,3].map(n=>'MID auf GitHub Pages veröffentlichen · Versuch '+n)];
  for(const name of downstream){const matches=rows.filter(j=>j.name===name);if(matches.length!==1||matches[0].conclusion!=='skipped'||matches[0].steps?.length)fail('DEPLOYMENT');}
  if(!Array.isArray(files)||files.length!==pr.changed_files||files.length!==18||new Set(files.map(f=>f.filename)).size!==18)fail('FILES');
  for(const f of files){if(f.previous_filename!==undefined||!['added','modified'].includes(f.status)||(!Object.hasOwn(repairBlobs,f.filename)&&!extra.includes(f.filename))||!sha(f.sha))fail('SCOPE');if(Object.hasOwn(repairBlobs,f.filename)&&f.sha!==repairBlobs[f.filename])fail('FIXTURE_BYTES');}
  const actual=await get('git/commits/'+synthetic);
  if(actual.sha!==synthetic||actual.parents?.length!==2||actual.parents[0].sha!==incident.main||actual.parents[1].sha!==head)fail('SYNTHETIC');
  return {refs:[main.name,main.protected,main.commit.sha,stable.name,stable.protected,stable.commit.sha],pr:[pr.number,pr.state,pr.merged,pr.draft,pr.head.sha,pr.head.ref,pr.head.repo.id,pr.head.repo.full_name,pr.base.sha,pr.base.ref,pr.base.repo.id,pr.base.repo.full_name,pr.merge_commit_sha,pr.changed_files],merge:[merge.sha,merge.tree.sha,merge.parents.map(p=>p.sha)],run:[run.id,run.run_attempt,run.path,run.head_sha,run.head_branch,run.event,run.status,run.conclusion,run.repository.id,run.head_repository.id],jobs:rows.map(j=>[j.id,j.name,j.run_id,j.run_attempt,j.head_sha,j.status,j.conclusion,(j.steps??[]).map(s=>[s.number,s.name,s.status,s.conclusion])]).sort((a,b)=>a[0]-b[0]),claim:[claim.ref,claim.object.type,claim.object.sha],files:files.map(f=>[f.filename,f.status,f.sha,f.previous_filename]).sort((a,b)=>a[0].localeCompare(b[0])),synthetic:[actual.sha,actual.tree?.sha,actual.parents.map(p=>p.sha)]};
 };
 const before=await observe(),after=await observe();if(JSON.stringify(before)!==JSON.stringify(after))fail('DRIFT');
 return {schema:'mid.native-repair-admission.v1',main:incident.main,stable:incident.stable,head,synthetic,qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false};
}
export function nativeAdmissionError(error,prNumber){
 const message=error?.message;return /^(?:MID_NATIVE_(?:REPAIR|COUNTERRELEASE|WORKER|BROWSER|TARGET_CAPTURE|INVENTORY)|MID_616_SIGNER)_[A-Z_]+$/.test(message??'')?message:(prNumber===counterrelease.pr?'MID_NATIVE_COUNTERRELEASE_UNVERIFIED':prefix+'UNVERIFIED');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  if(process.env.GITHUB_REPOSITORY!==repo||process.env.GITHUB_REPOSITORY_ID!==String(rid))fail('HOST');
  verifyQualificationWorkflow(readFileSync('ci/github/workflows/build-parity-qualification.yml','utf8'),readFileSync('.github/workflows/build-parity-qualification.yml','utf8'));
  const get=path=>JSON.parse(execFileSync('gh',['api','--hostname','github.com','--method','GET',...(/^pulls\/[1-9][0-9]*$/.test(path)?['--header','X-GitHub-Api-Version:2022-11-28']:[]),'repos/'+repo+'/'+path],{encoding:'utf8',timeout:20000,maxBuffer:4*1024*1024,stdio:['ignore','pipe','pipe']}));
  console.log(JSON.stringify(await qualifyNativeRepair({get,head:process.env.PR_HEAD,synthetic:process.env.GITHUB_SHA,prNumber:Number(process.env.PR_NUMBER),event:process.env.GITHUB_EVENT_NAME})));
 }catch(e){console.error(nativeAdmissionError(e,Number(process.env.PR_NUMBER)));process.exitCode=1;}
}
