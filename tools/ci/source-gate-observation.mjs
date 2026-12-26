// Did the complete Source gate pass for exactly the Git tree of this native release?
// Read-only. Any missing, foreign, changed or stale fact yields null: the Installer
// then runs every regression. The signer records the result inside the signed build
// evidence; each consumer observes it again before its tests may be credited.
import {SOURCE_JOBS} from './attested-reuse-policy.mjs';
const REPO='MeteoMartini/MID',REPO_ID=1305110795,GATE='.github/workflows/chatgpt-pr-gate.yml',GATE_ID=358449552;
const REQUIRED=[...SOURCE_JOBS,'Agent-Quellstand vollständig prüfen'],MAX_AGE_MS=24*60*60*1000;
// Releases that change the gate, the Installer or this credit path are tested twice.
export const CREDIT_EXCLUDED_PATHS=Object.freeze([GATE,'.github/workflows/install-mid.yml','scripts/run-regressions.mjs','scripts/run-installer-browser-state.mjs',
 'scripts/lib/source-gate-credit.mjs','tools/ci/source-gate-observation.mjs','tools/ci/attested-reuse-policy.mjs','tools/ci/installer-build-reuse.mjs','tools/ci/installer-reuse-native.mjs']);
const pos=n=>Number.isSafeInteger(n)&&n>0,own=r=>r?.id===REPO_ID&&r.full_name===REPO;
class Refused extends Error{}
const need=(ok,reason)=>{if(!ok)throw new Refused(reason)};
export function inspectSourceGate({run,jobs,head,compare},identity,now){
 need(identity?.transport?.kind==='git-tree-v2'&&!identity.transport.recovery,'TRANSPORT');
 need(run?.id===identity.sourceRunId&&run.run_attempt===identity.sourceAttempt&&run.head_sha===identity.headSha&&run.workflow_id===GATE_ID&&run.path===GATE&&run.event==='pull_request'&&own(run.repository)&&own(run.head_repository),'RUN');
 need(run.status==='completed'&&run.conclusion==='success','RUN_RESULT');
 const age=now-Date.parse(run.updated_at);need(age>=-60000&&age<=MAX_AGE_MS,'RUN_AGE');
 // Head contains the release base, so every earlier synthetic merge of this linear
 // main equals the head tree, and that tree is the one now being installed.
 need(head?.sha===identity.headSha&&head.tree?.sha===identity.mergeTreeSha,'TREE');
 need(compare?.merge_base_commit?.sha===identity.baseSha&&compare.base_commit?.sha===identity.baseSha&&compare.status==='ahead'&&compare.behind_by===0,'BASE');
 need(Array.isArray(compare.files)&&compare.files.length>0&&compare.files.length<300,'FILES');
 need(!compare.files.some(f=>CREDIT_EXCLUDED_PATHS.includes(f.filename)||CREDIT_EXCLUDED_PATHS.includes(f.previous_filename)),'CREDIT_PATH_CHANGED');
 const rows=jobs?.jobs;need(Array.isArray(rows)&&rows.length===jobs.total_count&&rows.length<100&&new Set(rows.map(j=>j.id)).size===rows.length&&new Set(rows.map(j=>j.name)).size===rows.length,'JOBS');
 need(rows.every(j=>pos(j.id)&&j.run_id===run.id&&j.run_attempt===run.run_attempt&&j.head_sha===run.head_sha&&j.status==='completed'&&['success','skipped'].includes(j.conclusion)),'JOBS');
 const passed=REQUIRED.map(name=>rows.find(j=>j.name===name&&j.conclusion==='success')?.id);need(passed.every(pos),'REQUIRED_JOB');
 return {runId:run.id,attempt:run.run_attempt,headSha:run.head_sha,treeSha:identity.mergeTreeSha,completedAt:run.updated_at,jobIds:passed};
}
export async function observeSourceGate({identity,get,now=Date.now(),report=message=>console.log(message)}){
 try{
  need(identity,'TRANSPORT');
  const attempt='actions/runs/'+identity.sourceRunId+'/attempts/'+identity.sourceAttempt;
  const [run,jobs,head,compare]=await Promise.all([attempt,attempt+'/jobs?per_page=100','git/commits/'+identity.headSha,'compare/'+identity.baseSha+'...'+identity.headSha].map(get));
  const gate=inspectSourceGate({run,jobs,head,compare},identity,now);
  report('MID_SOURCE_GATE_CONFIRMED '+gate.runId+'/'+gate.attempt);return gate;
 }catch(error){report('MID_SOURCE_GATE_NOT_CREDITED '+(error instanceof Refused?error.message:'UNAVAILABLE')+': all regressions run');return null;}
}
export function validSourceGate(g,identity){
 return g!==null&&typeof g==='object'&&Object.keys(g).sort().join(',')==='attempt,completedAt,headSha,jobIds,runId,treeSha'&&Boolean(identity)&&!identity.transport.recovery&&
  g.runId===identity.sourceRunId&&g.attempt===identity.sourceAttempt&&g.headSha===identity.headSha&&g.treeSha===identity.mergeTreeSha&&
  Number.isFinite(Date.parse(g.completedAt))&&Array.isArray(g.jobIds)&&g.jobIds.length===REQUIRED.length&&g.jobIds.every(pos)&&new Set(g.jobIds).size===g.jobIds.length;
}
