// Read-only admission of the single reviewed post-merge counterrelease.
// A different merge is qualified independently; old reservations are immutable.
import {createHash} from 'node:crypto';
import {claimIdentity,claimPolicyMatchesSnapshot} from './cd-atomic-claim.mjs';
export const counterrelease=Object.freeze({pr:1170,main:'92304ec4639aeeb4c1ac5c98d786df2d330cc9de',stable:'b8d6fc27364fdc86dbec6d560ab727e1ff4394f0',parent:'9fb791352e7b11f89d243f644c3fce8c457f9cf9',tree:'2a3ca42d99b42d69f0ffa5e6a524dd7db47e7cea',priorHead:'92e1cc98c5dfb196cca4922f2cff455683b97010',root:'d30a6ece4982f863047ccc55462695e7b9d32637',rootRun:48993712550,sourceRun:48980257414,failedBot:48981186475,sourceClaim:'905707174c1c6ff5cb101a776165f89b28698c05',dispatchClaim:'f9409d3d72966ebe02e7d4c5ef3909e1ab9a75fc'});
// The fixed original root/tree identities below bind the reviewed executable
// ordering: acquisition consumes twelve requests; its subsequent thirteenth
// readRef must throw before the final fence and POST. The existence of the
// signed original claim is preserved, never treated as a refundable reservation.
const i=counterrelease,REPO='MeteoMartini/MID',RID=1305110795,sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x),own=r=>r?.id===RID&&r.full_name===REPO;
const fail=s=>{throw Error('MID_NATIVE_COUNTERRELEASE_'+s)},hash=(a,b)=>createHash(a).update(b).digest('hex');
export const counterreleasePaths=Object.freeze(['docs/implementation/MID_NATIVE_POSTMERGE_COUNTERRELEASE_2026_12_12.md','tools/ci/native-counterrelease-admission.mjs','tools/ci/native-counterrelease-admission.test.mjs','tools/ci/native-repair-admission.mjs','tools/ci/native-repair-admission.test.mjs','tools/ci/native-recovery-authority.mjs','tools/ci/native-recovery-authority.test.mjs','tools/ci/protected-build-ab.mjs','ci/github/workflows/build-parity-qualification.yml','.github/workflows/build-parity-qualification.yml']);
const scopes={source:{kind:'source-merge',pr:1165,version:'0.9.85.603',epochSha:i.parent,baseSha:i.parent,headSha:i.priorHead,round:0},dispatch:{kind:'installer-dispatch',pr:1165,version:'0.9.85.603',epochSha:i.parent,baseSha:i.parent,headSha:i.main,round:0}};
async function originalClaim(get,kind){
 const scope=scopes[kind],expected=claimIdentity(scope),commitSha=kind==='source'?i.sourceClaim:i.dispatchClaim,parent=kind==='source'?i.parent:i.main;
 const ref=await get('git/ref/'+expected.ref.slice(5));if(ref?.ref!==expected.ref||ref.object?.type!=='commit'||ref.object.sha!==commitSha)fail('CLAIM_REF');
 const c=await get('commits/'+commitSha),verification=c?.commit?.verification;
 if(c?.sha!==commitSha||c.author?.id!==333327823||c.author?.login!=='mid-release-bot-meteomartini[bot]'||c.author?.type!=='Bot'||verification?.verified!==true||verification.reason!=='valid'||c.parents?.length!==1||c.parents[0].sha!==parent||c.files?.length!==1||c.files[0].filename!=='.mid/cd-claim.json'||!['added','modified'].includes(c.files[0].status)||!sha(c.files[0].sha))fail('CLAIM_SIGNATURE');
 const f=await get('git/blobs/'+c.files[0].sha);if(f?.sha!==c.files[0].sha||f.encoding!=='base64'||!Number.isSafeInteger(f.size)||f.size<1||f.size>8192||typeof f.content!=='string'||f.content.length>12288)fail('CLAIM_BLOB');
 const b=Buffer.from(f.content.replace(/\r?\n/g,''),'base64');if(b.length!==f.size||b.toString('base64')!==f.content.replace(/\r?\n/g,'')||hash('sha1',Buffer.concat([Buffer.from('blob '+b.length+'\0'),b]))!==f.sha)fail('CLAIM_BYTES');
 const record={schema:'mid.atomic-claim-record.v2',repository:REPO,...expected,owner:(kind==='source'?'native-recovery-source:':'native-recovery-dispatch:')+i.rootRun+':1'+(kind==='source'?'':':'+i.sourceRun),actionAuthorized:false,releaseAuthorized:false};
 if(JSON.stringify(record,null,2)+'\n'!==new TextDecoder('utf-8',{fatal:true}).decode(b)||c.commit.message!=='MID CD claim '+hash('sha256',b))fail('CLAIM_RECORD');
 return [ref.ref,commitSha,f.sha];
}
export async function qualifyNativeCounterrelease({get,head,synthetic,prNumber,event}){
 if(typeof get!=='function'||!sha(head)||!sha(synthetic)||prNumber!==i.pr||event!=='pull_request')fail('CONTEXT');
 const observe=async()=>{
  const paths=['branches/main','branches/mid-stable','pulls/'+i.pr,'git/commits/'+i.main,'pulls/1165','pulls/'+i.pr+'/files?per_page=100','git/commits/'+synthetic,'actions/runs/'+i.rootRun,'actions/runs/'+i.rootRun+'/attempts/1/jobs?per_page=100','actions/runs/'+i.rootRun+'/artifacts?per_page=100','actions/workflows/315863138/runs?head_sha='+i.main+'&per_page=100','rulesets/28565059','rulesets/28564924','actions/runs/'+i.failedBot];
  const [main,stable,pr,base,prior,files,merge,run,jobs,artifacts,inventory,creation,immutable,failedBot]=await Promise.all(paths.map(get));
  if(main?.name!=='main'||stable?.name!=='mid-stable'||main.protected!==true||stable.protected!==true||main.commit?.sha!==i.main||stable.commit?.sha!==i.stable)fail('REFS');
  if(pr?.number!==i.pr||pr.state!=='open'||pr.merged!==false||pr.head?.sha!==head||pr.head?.ref!=='chatgpt/v0.9.85.604-native-postmerge-counterrelease'||pr.base?.sha!==i.main||pr.base?.ref!=='main'||!own(pr.head?.repo)||!own(pr.base?.repo)||pr.merge_commit_sha!==synthetic)fail('PR');
  if(base?.sha!==i.main||base.tree?.sha!==i.tree||base.parents?.length!==1||base.parents[0].sha!==i.parent)fail('LINEAGE');
  if(prior?.number!==1165||prior.state!=='closed'||prior.merged!==true||prior.draft!==false||prior.merge_commit_sha!==i.main||prior.head?.sha!==i.priorHead||prior.base?.sha!==i.parent||prior.merged_by?.id!==333327823||!own(prior.head?.repo)||!own(prior.base?.repo))fail('PRIOR_MERGE');
  if(!Array.isArray(files)||files.length!==counterreleasePaths.length||files.length!==pr.changed_files||new Set(files.map(f=>f.filename)).size!==files.length||files.some(f=>!counterreleasePaths.includes(f.filename)||!['added','modified'].includes(f.status)||f.previous_filename!==undefined||!sha(f.sha)))fail('SCOPE');
  if(merge?.sha!==synthetic||merge.parents?.length!==2||merge.parents[0].sha!==i.main||merge.parents[1].sha!==head||!sha(merge.tree?.sha))fail('SYNTHETIC');
  if(run?.id!==i.rootRun||run.run_attempt!==1||run.path!=='.github/workflows/release-train-preflight.yml'||run.head_sha!==i.root||run.head_branch!=='chatgpt/v0.9.85.562-protected-recovery'||run.event!=='workflow_dispatch'||run.status!=='completed'||run.conclusion!=='failure'||!own(run.repository)||!own(run.head_repository))fail('FAILED_ROOT');
  if(failedBot?.id!==i.failedBot||failedBot.run_attempt!==1||failedBot.path!=='.github/workflows/agent-source-release.yml'||failedBot.head_sha!==i.parent||failedBot.head_branch!=='main'||failedBot.event!=='workflow_run'||failedBot.status!=='completed'||failedBot.conclusion!=='failure'||!own(failedBot.repository)||!own(failedBot.head_repository))fail('FAILED_BOT');
  if(jobs?.total_count!==4||jobs.jobs?.length!==4||new Set(jobs.jobs.map(j=>j.id)).size!==4)fail('JOBS');
  const expected=[[150693896934,'recovery_plan','success'],[150693898761,'Änderungen gegen den aktuellen GitHub-Stand prüfen','skipped'],[150694426349,'protected_recovery','failure'],[150694427517,'protected_ab_image','skipped']];
  for(const [id,name,outcome]of expected){const j=jobs.jobs.find(j=>j.id===id);if(!j||j.name!==name||j.conclusion!==outcome||j.status!=='completed'||j.run_id!==i.rootRun||j.run_attempt!==1||j.head_sha!==i.root)fail('JOB_OUTCOME');}
  const steps=jobs.jobs.find(j=>j.id===150694426349).steps;
  for(const [name,outcome]of [['Echte native Freigabe und unabhängige Source-Prüfung vor Token-Minting','success'],['Vorhandene Release-App ausschließlich für MID','success'],['Erneut prüfen, einmal reservieren/mergen und bestehenden Bot fortsetzen','failure'],['Unveränderlichen Wartungsbeleg sichern','skipped'],['Native typisierte Dispatchquittung sichern','skipped']]){if(steps?.filter(s=>s.name===name&&s.conclusion===outcome).length!==1)fail('PREPOST_PHASE');}
  if(artifacts?.total_count!==0||!Array.isArray(artifacts.artifacts)||artifacts.artifacts.length!==0||inventory?.total_count!==0||!Array.isArray(inventory.workflow_runs)||inventory.workflow_runs.length!==0)fail('POSSIBLE_DISPATCH');
  if(!claimPolicyMatchesSnapshot(creation,immutable))fail('CLAIM_POLICY');
  const claims=await Promise.all(['source','dispatch'].map(k=>originalClaim(get,k)));
  return {refs:[main.commit.sha,stable.commit.sha],candidate:[pr.number,pr.head.sha,pr.head.ref,pr.base.sha,pr.merge_commit_sha],base:[base.sha,base.tree.sha],prior:[prior.number,prior.merge_commit_sha,prior.merged_at],files:files.map(f=>[f.filename,f.status,f.sha]).sort(),run:[run.id,run.run_attempt,run.head_sha,run.status,run.conclusion],failedBot:[failedBot.id,failedBot.run_attempt,failedBot.path,failedBot.head_sha,failedBot.head_branch,failedBot.event,failedBot.status,failedBot.conclusion],jobs:jobs.jobs.map(j=>[j.id,j.name,j.conclusion,j.steps.map(s=>[s.name,s.conclusion])]).sort(),claims,inventory:0,artifacts:0};
 };
 const before=await observe(),after=await observe();if(JSON.stringify(before)!==JSON.stringify(after))fail('DRIFT');
 return {schema:'mid.native-repair-admission.v1',main:i.main,stable:i.stable,head,synthetic,qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false};
}
