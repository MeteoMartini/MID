// Read-only admission for the exact .622 pre-build target-shape incident.
// Every original claim remains consumed. An owner-pinned candidate is QA only.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import {validateReleaseTarget} from './build-parity.mjs';
export const targetCaptureIncident=Object.freeze({pr:1223,version:'0.9.85.622',baseVersion:'0.9.85.621',
 main:'fe5e80c130d42c2bdcc84614b94c1a620e477a2b',tree:'976901345c943acf42a67d4ef7f29922dc7bdc3b',
 stable:'8eb5ac8881bccf33eb3d29a192749906d1659067',stableTree:'752c332ba09b81bf12020394c3f4ef445ab3bd53',
 originalPr:1222,originalHead:'d9e0d1213e4ee12e66e3c9d63d6d382aeb292aac',
 installer:50003224528,core:154134502798,publisher:50003065016,source:50001671348,
 branch:'codex/v0.9.85.622-native-target-recovery',rootBranch:'chatgpt/v0.9.85.562-protected-recovery',
 previousRoot:'bbd9c171356692ebb2117778d552a760cdc6a861',workflow:'4db8d3c6c5ef96fa99390c7a94a55d2345f150f3'});
export const targetCapturePaths=Object.freeze(['MID_RELEASE_TARGET.json','MID_BASELINE.json',
 'docs/releases/MID_RELEASE_NOTES_0.9.85.622.json','tools/ci/activate-release-successor.mjs',
 'tools/ci/activate-release-successor.test.mjs','tools/ci/target-capture-recovery.mjs',
 'tools/ci/native-repair-admission.mjs','tools/ci/native-repair-admission.test.mjs',
 'tools/ci/native-recovery-authority.mjs','tools/ci/native-recovery-authority.test.mjs']);
const i=targetCaptureIncident,repo='MeteoMartini/MID',rid=1305110795;
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x),own=r=>r?.id===rid&&r.full_name===repo;
const fail=s=>{throw Error('MID_NATIVE_TARGET_CAPTURE_'+s)};
function originalJson(file){
 if(!sha(file?.sha)||file.encoding!=='base64'||!Number.isSafeInteger(file.size)||file.size<1||file.size>65536||typeof file.content!=='string')fail('BLOB');
 const encoded=file.content.replace(/\r?\n/g,''),bytes=Buffer.from(encoded,'base64');
 if(bytes.length!==file.size||bytes.toString('base64')!==encoded||createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')!==file.sha)fail('BLOB_BYTES');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
export function readTargetCapturePin(file,{pr,headSha,treeSha}){
 if(file?.type!=='file'||file.path!=='tools/recovery/worker-candidate-pins.json')fail('PIN_FILE');
 const p=originalJson(file)?.targetCapture622;
 if(!p||Object.keys(p).sort().join(',')!=='baseSha,files,headSha,pr,schema,stableSha,treeSha'||p.schema!=='mid.worker-recovery-candidate.v1'||p.pr!==i.pr||pr!==i.pr||p.headSha!==headSha||p.treeSha!==treeSha||p.baseSha!==i.main||p.stableSha!==i.stable||!sha(headSha)||!sha(treeSha)||headSha===i.originalHead||headSha===i.main||treeSha===i.tree||!Array.isArray(p.files)||p.files.length!==targetCapturePaths.length||new Set(p.files.map(f=>f.path)).size!==targetCapturePaths.length||p.files.some(f=>!targetCapturePaths.includes(f.path)||!sha(f.sha)||Object.keys(f).sort().join(',')!=='path,sha'))fail('OWNER_PIN');
 return p;
}
const claimPins=Object.freeze([
 ['refs/tags/mid-cd-claims/v0.9.85.621/694eebef56f84c012e0d941591e6fcebd44734a07f8adf2527ca78536dd81352','bd71725c63975eabcc583319c0948cec07ffa367',i.stable,'17f3393c814df3dff2b0bd9beeebf8525fa073f0'],
 ['refs/tags/mid-cd-claims/installer-dispatch/1b3a8eabc83d60fc6942f313631307e05958a4c8a08185a38f4ed60f4704eb38','8ea0f59900e8ce8febccb0ac8744ed7b0007b9fb',i.main,'83befaf430209eea8a16aeda105287fc3956d891']]);
function run(r,id,path,head,event,outcome){
 if(r?.id!==id||r.path!==path||r.head_sha!==head||(r.head_branch!=='main'&&event!=='pull_request')||r.event!==event||r.run_attempt!==1||r.status!=='completed'||r.conclusion!==outcome||!own(r.repository)||!own(r.head_repository))fail('ORIGINAL_RUN');
 return [r.id,r.path,r.head_sha,r.head_branch,r.event,r.run_attempt,r.status,r.conclusion];
}
export async function qualifyTargetCaptureRecovery({get,head,synthetic,prNumber,event}){
 if(typeof get!=='function'||!sha(head)||!sha(synthetic)||prNumber!==i.pr||event!=='pull_request')fail('CONTEXT');
 const observe=async()=>{
  const paths=['branches/main','branches/mid-stable','pulls/'+i.pr,'git/commits/'+head,'pulls/'+i.pr+'/files?per_page=100','git/commits/'+synthetic,'git/commits/'+i.main,'pulls/'+i.originalPr,
   'actions/runs/'+i.installer,'actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100','actions/runs/'+i.publisher,'actions/runs/'+i.source,
   'branches/'+i.rootBranch,'rulesets/28641040','contents/MID_RELEASE_TARGET.json?ref='+head];
  const [main,stable,pr,candidate,files,merge,base,original,installer,jobs,publisher,source,root,rule,target]=await Promise.all(paths.map(get));
  if(main?.name!=='main'||stable?.name!=='mid-stable'||main.protected!==true||stable.protected!==true||main.commit?.sha!==i.main||stable.commit?.sha!==i.stable)fail('REFS');
  if(pr?.number!==i.pr||pr.state!=='open'||pr.merged!==false||typeof pr.draft!=='boolean'||pr.head?.sha!==head||pr.head.ref!==i.branch||pr.base?.sha!==i.main||pr.base.ref!=='main'||!own(pr.head?.repo)||!own(pr.base?.repo)||pr.merge_commit_sha!==synthetic)fail('PR');
  if(candidate?.sha!==head||!sha(candidate.tree?.sha)||!Array.isArray(candidate.parents)||candidate.parents.length!==1||merge?.sha!==synthetic||!same(merge.parents?.map(p=>p.sha),[i.main,head])||merge.tree?.sha!==candidate.tree.sha)fail('CANDIDATE_TREE');
  if(base?.sha!==i.main||base.tree?.sha!==i.tree||!same(base.parents?.map(p=>p.sha),[i.stable])||original?.number!==i.originalPr||original.merged!==true||original.merge_commit_sha!==i.main||original.head?.sha!==i.originalHead||original.base?.sha!==i.stable||original.merged_by?.id!==333327823||!own(original.head?.repo)||!own(original.base?.repo))fail('ORIGINAL_MERGE');
  if(root?.name!==i.rootBranch||root.protected!==true||!sha(root.commit?.sha)||root.commit.sha===i.previousRoot||rule?.id!==28641040||rule.name!=='MID Protected Recovery Root'||rule.target!=='branch'||rule.source!==repo||rule.source_type!=='Repository'||rule.enforcement!=='active'||!same(rule.conditions?.ref_name,{exclude:[],include:['refs/heads/'+i.rootBranch]})||!same(rule.rules?.map(r=>r.type).sort(),['deletion','non_fast_forward','update'])||(Object.hasOwn(rule,'bypass_actors')&&!same(rule.bypass_actors,[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}])))fail('ROOT_POLICY');
  const pin=readTargetCapturePin(await get('contents/tools/recovery/worker-candidate-pins.json?ref='+root.commit.sha),{pr:i.pr,headSha:head,treeSha:candidate.tree.sha});
  const ancestry=await get('compare/'+i.main+'...'+head+'?per_page=100&page=1');
  if(!Number.isSafeInteger(pr.commits)||pr.commits<1||pr.commits>=100||ancestry?.status!=='ahead'||ancestry.base_commit?.sha!==i.main||ancestry.merge_base_commit?.sha!==i.main||ancestry.behind_by!==0||ancestry.ahead_by!==pr.commits||ancestry.total_commits!==pr.commits||!Array.isArray(ancestry.commits)||ancestry.commits.length!==pr.commits||new Set(ancestry.commits.map(c=>c.sha)).size!==pr.commits||ancestry.commits.at(-1)?.sha!==head||ancestry.commits.some((c,n)=>!sha(c.sha)||!same(c.parents?.map(p=>p.sha),[n?ancestry.commits[n-1].sha:i.main]))||!Array.isArray(ancestry.files)||ancestry.files.length!==pin.files.length)fail('ANCESTRY');
  if(!Array.isArray(files)||files.length!==pin.files.length||files.length!==pr.changed_files||new Set(files.map(f=>f.filename)).size!==files.length||files.some(f=>!['modified','added'].includes(f.status)||f.previous_filename!==undefined||pin.files.find(p=>p.path===f.filename)?.sha!==f.sha))fail('FILES');
  if(target?.type!=='file'||target.path!=='MID_RELEASE_TARGET.json')fail('TARGET_FILE');
  try{if(validateReleaseTarget(originalJson(target),{version:i.baseVersion})!==i.version)fail('TARGET_VERSION')}catch{fail('TARGET_CONTRACT')}
  const runs=[run(installer,i.installer,'.github/workflows/install-mid.yml',i.main,'workflow_dispatch','failure'),run(publisher,i.publisher,'.github/workflows/agent-source-release.yml',i.stable,'workflow_run','success'),run(source,i.source,'.github/workflows/chatgpt-pr-gate.yml',i.originalHead,'pull_request','success')];
  const rows=jobs?.jobs;
  if(jobs?.total_count!==15||!Array.isArray(rows)||rows.length!==15||new Set(rows.map(j=>j.id)).size!==15||new Set(rows.map(j=>j.name)).size!==15||rows.some(j=>j.run_id!==i.installer||j.run_attempt!==1||j.head_sha!==i.main||j.status!=='completed'))fail('JOBS');
  const core=rows.find(j=>j.id===i.core),prepare=rows.find(j=>j.id===154134332853);
  if(core?.name!=='Release-Core, Build, Audit und iOS prüfen'||core.conclusion!=='failure'||prepare?.name!=='Release-ZIP prüfen und immutable Snapshot vorbereiten'||prepare.conclusion!=='success'||rows.some(j=>![i.core,prepare.id].includes(j.id)&&(j.conclusion!=='skipped'||j.steps?.length!==0)))fail('JOB_OUTCOME');
  if(!Array.isArray(core.steps)||new Set(core.steps.map(s=>s.number)).size!==core.steps.length||core.steps.some(s=>!Number.isSafeInteger(s.number)||s.number<1||s.status!=='completed')||!same(core.steps.filter(s=>s.conclusion==='failure').map(s=>s.name),['Kanonische Installer-Eingaben vor dem Build erfassen']))fail('FAILURE_PHASE');
  for(const [name,outcome]of [['Gemeinsame MID-Build-Eingaben laden','success'],['Kanonische Installer-Eingaben vor dem Build erfassen','failure'],['Unveränderliche Eingabeaufzeichnung übertragen','skipped'],['Produktionsbuild und Worker-Syntax verifizieren','skipped'],['Echte Installer-Buildbytes versiegeln','skipped']])if(core.steps?.filter(s=>s.name===name&&s.conclusion===outcome).length!==1)fail('FAILURE_PHASE');
  const claims=await Promise.all(claimPins.map(async([ref,commit,parent,blob])=>{
   const [r,c]=await Promise.all([get('git/ref/'+ref.slice(5)),get('commits/'+commit)]);
   if(r?.ref!==ref||r.object?.type!=='commit'||r.object.sha!==commit||c?.sha!==commit||!same(c.parents?.map(p=>p.sha),[parent])||c.author?.id!==333327823||c.author.type!=='Bot'||c.author.login!=='mid-release-bot-meteomartini[bot]'||c.commit?.verification?.verified!==true||c.commit.verification.reason!=='valid'||c.files?.length!==1||c.files[0].filename!=='.mid/cd-claim.json'||c.files[0].sha!==blob)fail('ORIGINAL_CLAIM');
   return [ref,commit,parent,blob];
  }));
  return {refs:[main.commit.sha,stable.commit.sha],candidate:[pr.number,pr.head.sha,pr.head.ref,pr.base.sha,pr.draft,synthetic,candidate.tree.sha],files:files.map(f=>[f.filename,f.status,f.sha]).sort(),root:[root.commit.sha,pin],runs,jobs:rows.map(j=>[j.id,j.name,j.conclusion,j.steps?.map(s=>[s.number,s.name,s.conclusion])]).sort((a,b)=>a[0]-b[0]),claims};
 };
 const before=await observe(),after=await observe();if(!same(before,after))fail('DRIFT');
 return {schema:'mid.native-repair-admission.v1',main:i.main,stable:i.stable,head,synthetic,qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false};
}
