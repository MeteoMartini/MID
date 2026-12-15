// One exact original .616 predeploy incident. Read-only QA admission, never an owner approval.
import {verifyOriginal616QualificationApi} from '../recovery/predeploy-616-observe.mjs';
import {claimPolicyMatchesSnapshot} from './cd-atomic-claim.mjs';
export const browserIncident=Object.freeze({
 pr:1207, version:'0.9.85.616', branch:'codex/v0.9.85.616-native-browser-predeploy-recovery',
 main:'08d036d9181660527096d81b0b5ec61491e495d5',stable:'377b6e473eb8f705292a1cec4048cfa436224362',
 merge:'08d036d9181660527096d81b0b5ec61491e495d5',tree:'82bbbcfdb5d09a67a77bf49f39fe752514d407bb',
 sourceHead:'824f20cf0ec4543e189ff9add6b64d9caf8247e4',source:49512646703,publisher:49515484158,installer:49515866348,
 originalPr:1205,workflow:'a241273f6ec08b3d69c0efcc4c74813ed4f87379',
 candidateWorkflow:'af9cd95a2f5129c87533405a05ff2f97777abeb6'
});
const i=browserIncident,repo='MeteoMartini/MID',rid=1305110795;
const own=o=>o?.id===rid&&o.full_name===repo;
const sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const fail=s=>{throw Error('MID_NATIVE_BROWSER_'+s)};
const allowed=Object.freeze([
  ".github/workflows/build-parity-qualification.yml",
  ".github/workflows/install-mid.yml",
  ".github/workflows/mid-ruc-fast-p2345-shadow-qa.yml",
  "ci/github/staged/browser-isolated-install-mid.yml",
  "ci/github/staged/native-install-mid.yml",
  "ci/github/workflows/build-parity-qualification.yml",
  "ci/github/workflows/install-mid.yml",
  "ci/github/workflows/mid-ruc-fast-p2345-shadow-qa.yml",
  "docs/evidence/MID_INSTALLER_BROWSER_ISOLATION_616.md",
  "docs/releases/MID_RELEASE_NOTES_0.9.85.616.json",
  "docs/releases/MID_RELEASE_TRAIN_PREPARATION.md",
  "scripts/prepare-browser-runtimes.mjs",
  "scripts/run-installer-browser-state.mjs",
  "scripts/test-build-parity-0985377.mjs",
  "scripts/verify-installer-browser-image.mjs",
  "tools/ci/browser-predeploy-recovery.mjs",
  "tools/ci/browser-predeploy-recovery.test.mjs",
  "tools/ci/installer-browser-isolation.test.mjs",
  "tools/ci/installer-profile-preflight.test.mjs",
  "tools/ci/mid-installer-dispatch.mjs",
  "tools/ci/native-recovery-authority.mjs",
  "tools/ci/native-recovery-authority.test.mjs",
  "tools/ci/native-repair-admission.mjs",
  "tools/cloudflare/worker_version_readiness.test.mjs",
  "tools/recovery/predeploy-616-observe.mjs",
  "tools/recovery/predeploy-616-observe.test.mjs",
  "tools/recovery/predeploy-616-original.fixture.json",
  "tools/ruc/install_fast_pages.py",
  "tools/ruc/resolve_fast_pages_base.py",
  "tools/ruc/test_resolve_fast_pages_base.py",
  "tools/ruc/test_ruc_pages_publisher_owners.mjs",
  "workflow-patches/install-mid.yml"
]);
const claims=[
 ['a9f0fd87b1b55a68e363f239edfe7a80bea1847a',i.stable,'3ea5aa6c1e0c1ee8d88a58706088d1c3166f6d37'],
 ['ce37af2a3640ff40ffe4d38dfd4579c7676e16e8',i.merge,'a7ba793d5570a29811dda0526e373f5296d0b400']
];
export async function qualifyBrowserRecovery({get,head,synthetic,prNumber,event}){
 if(typeof get!=='function'||!sha(head)||!sha(synthetic)||prNumber!==i.pr||event!=='pull_request')fail('CONTEXT');
 const observe=async()=>{
  // Original complete Source, publisher, failed Installer, self-heal, refs,
  // both original Claim refs, and original Dispatch artifact metadata are
  // independently pinned. The OWNER-owned root itself is separately verified
  // before candidate code executes; its old snapshot cannot authorize a new root.
  const original=await verifyOriginal616QualificationApi(get);
  const paths=['pulls/'+i.pr,'pulls/'+i.pr+'/files?per_page=100','git/commits/'+head,'git/commits/'+synthetic,
    'actions/runs?head_sha='+i.merge+'&per_page=100',
    'contents/.github/workflows/install-mid.yml?ref='+i.merge,
    'contents/.github/workflows/install-mid.yml?ref='+head,
    ...claims.map(c=>'commits/'+c[0]),'rulesets/28565059','rulesets/28564924'];
  const [pr,files,candidate,merge,inventory,workflow,newProfile,sourceClaim,dispatchClaim,creation,immutable]=await Promise.all(paths.map(get));
  if(pr?.number!==i.pr||pr.state!=='open'||pr.merged!==false||pr.head?.sha!==head||pr.head?.ref!==i.branch||!own(pr.head?.repo)||pr.base?.sha!==i.main||pr.base?.ref!=='main'||!own(pr.base?.repo)||pr.merge_commit_sha!==synthetic)fail('PR');
  if(!Array.isArray(files)||files.length!==allowed.length||pr.changed_files!==allowed.length||new Set(files.map(x=>x.filename)).size!==allowed.length||files.some(x=>!allowed.includes(x.filename)||!['added','modified'].includes(x.status)||x.previous_filename!==undefined||!sha(x.sha)))fail('SCOPE');
  if(candidate?.sha!==head||!sha(candidate.tree?.sha)||merge?.sha!==synthetic||merge.tree?.sha!==candidate.tree.sha||merge.parents?.length!==2||merge.parents[0].sha!==i.main||merge.parents[1].sha!==head)fail('SYNTHETIC');
  if(!Array.isArray(inventory?.workflow_runs)||inventory.total_count!==inventory.workflow_runs.length||inventory.total_count>100||inventory.workflow_runs.some(r=>r.head_sha!==i.merge))fail('INVENTORY');
  const runs=inventory.workflow_runs.filter(r=>r.workflow_id===315863138||r.path==='.github/workflows/install-mid.yml');
  if(runs.length!==1||runs[0].id!==i.installer||runs[0].run_attempt!==1||runs[0].status!=='completed'||runs[0].conclusion!=='failure')fail('INSTALLER_INVENTORY');
  if(workflow?.type!=='file'||workflow.path!=='.github/workflows/install-mid.yml'||workflow.sha!==i.workflow||
     newProfile?.type!=='file'||newProfile.path!=='.github/workflows/install-mid.yml'||newProfile.sha!==i.candidateWorkflow)fail('PROFILE');
  for(const [n,signed] of [sourceClaim,dispatchClaim].entries()){
   const [id,parent,blob]=claims[n];
   if(signed?.sha!==id||signed.author?.id!==333327823||signed.author?.type!=='Bot'||signed.commit?.verification?.verified!==true||signed.commit.verification.reason!=='valid'||signed.parents?.length!==1||signed.parents[0].sha!==parent||signed.files?.length!==1||signed.files[0].filename!=='.mid/cd-claim.json'||signed.files[0].sha!==blob||signed.files[0].status!=='added')fail('CLAIM');
  }
  if(!claimPolicyMatchesSnapshot(creation,immutable))fail('CLAIM_POLICY');
  return {original,pr:[pr.number,pr.head.sha,pr.base.sha,pr.merge_commit_sha,pr.changed_files,pr.draft],files:files.map(x=>[x.filename,x.status,x.sha]).sort(),candidate:[candidate.sha,candidate.tree.sha],merge:[merge.sha,merge.tree.sha,merge.parents.map(x=>x.sha)],installer:[runs[0].id,runs[0].run_attempt,runs[0].conclusion],profile:[workflow.sha,newProfile.sha],claims:claims.map(x=>x[0])};
 };
 const before=await observe(),after=await observe();if(JSON.stringify(before)!==JSON.stringify(after))fail('DRIFT');
 return {schema:'mid.native-repair-admission.v1',main:i.main,stable:i.stable,head,synthetic,qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false};
}
export const browserCounterreleasePaths=allowed;
