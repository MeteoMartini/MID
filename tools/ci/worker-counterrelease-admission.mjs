// Read-only qualification of one original post-install/pre-live Worker failure.
// Old reservations remain consumed. No merge, retry, claim or dispatch authority.
import {readFileSync} from 'node:fs';
import {claimPolicyMatchesSnapshot} from './cd-atomic-claim.mjs';
export const workerIncident = Object.freeze({pr: 1191,
  main: 'ca957d0899ccb6b84c7fff307e7b273b3c924361',
  tree: '2d9dc28f57273b2d2a77c7194646b03ee69dd6a3',
  stable: 'b9ec2e1413b58fe59d6aa17ae1b98e9100d47683',
  merge: '63a05f3f417d72058da06a8d0910bacaf74f33f5',
  sourceHead: 'eb8f557adeec612325ffdea1697af173772e2218',
  sourceTree: '1bbfc021d6f027d3137b984b08154a5742ac0e0b',
  installer: 49289628674, publisher: 49289254162, source: 49286464151,
  workflow: '82a850599d9645d89a7b622220000626d54f96a0',
  dispatchRef: 'refs/tags/mid-cd-claims/installer-dispatch/a7147c6bc97386a56625c5980048f37a37649ce9569ee0f3c9d768299d4a7291',
  dispatchCommit: 'bb99a09ee78b00e257afdc5b64bcd978a5e5fc5c',
  dispatchBlob: 'f90c25d457274d7f542156100be89e4710b6f07a'});
export const independentWorkerIncident = Object.freeze({pr: 1196,
  main: 'd989ce1450c3c14a9b09e0d77365e681ddd02c7e',
  tree: 'c967ca4f6075dd20e7e35e86cd149c209d81eba5',
  stable: '720cbb39a3689ca87e307f170053fea8ffc1bde6',
  merge: '4675468f4ccc83e78d94f1877453222d798a50d5',
  sourceHead: 'd513f2726b4ce879c621222027ff125069e9bdd5',
  sourceTree: 'cd512c2b80e81b3c2f1a3889486f210c88438b1b',
  installer: 49376242214, publisher: 49376023707, source: 49370035816, sourceAttempt: 2,
  workflow: 'a241273f6ec08b3d69c0efcc4c74813ed4f87379',
  dispatchRef: 'refs/tags/mid-cd-claims/installer-dispatch/44eb75bd453d6b652381280d0c84d4019453dcd1f29ae9ee770ec3e5648439e3',
  dispatchCommit: '65f6aeaeb3f98ffff88d7be1fd2c13634f37f77d',
  dispatchBlob: '7b70671486213a895f93f5c978a119138205950b',
  originalPr: 1195, branch: 'codex/v0.9.85.612-independent-worker-compatibility'});
export const independentPagesIncident = Object.freeze({pr: 1198,
  version: '0.9.85.613', branch: 'codex/v0.9.85.613-native-data-cutover',
  main: 'd415c8905de1051afc4252db3dad627295030c80',
  tree: 'ad54d650fd311502592904e2d2a776f030c734aa',
  stable: '720cbb39a3689ca87e307f170053fea8ffc1bde6',
  previousBase: 'd989ce1450c3c14a9b09e0d77365e681ddd02c7e',
  merge: '30c2bdd74b071b0111bc769edd844960b76613b8',
  sourceHead: '2a218172647ba6340160b66bcb33e8df8cccccd1',
  sourceTree: '29d55b927a1fb3055f73703e95c3c78f5511bfef',
  installer: 49392855635, publisher: 49389596040, source: 49384453065,
  publisherPath: '.github/workflows/release-train-preflight.yml',
  publisherEvent: 'workflow_dispatch', publisherHead: '6d35d56f33cbdfc336b14a1e7e6942abdc3343a6',
  workflow: 'a241273f6ec08b3d69c0efcc4c74813ed4f87379',
  dispatchRef: 'refs/tags/mid-cd-claims/installer-dispatch/194ffcd902472dc627bbf90b2c700277e6edc978d16da4dc5667380de94f30f8',
  dispatchCommit: '70ea94dc9af035729ae4ad2114282110b4e94f0d',
  dispatchBlob: 'c59ade6fe44ca68fd4a698237c03b570ac2081fc', originalPr: 1196,
});
export const independentPagesCounterreleasePaths = Object.freeze([
  ".github/workflows/build-parity-qualification.yml",
  "MID_INDEPENDENT_DATA_PLANE_CONTRACT.md",
  "MID_RELEASE_TARGET.json",
  "MID_SOURCE_OF_TRUTH.md",
  "ci/github/workflows/build-parity-qualification.yml",
  "contracts/ruc-data-publisher.json",
  "docs/evidence/MID_DATA_FAST_SELECTOR_2026_12_14.json",
  "docs/evidence/MID_DATA_PAGES_612_2026_12_14.json",
  "docs/releases/MID_RELEASE_NOTES_0.9.85.613.json",
  "tools/ci/fixtures/installer-49392855635-1.json",
  "tools/ci/native-recovery-authority.mjs",
  "tools/ci/native-recovery-authority.test.mjs",
  "tools/ci/native-repair-admission.mjs",
  "tools/ci/protected-build-ab.mjs",
  "tools/ci/worker-counterrelease-admission.mjs",
  "tools/ci/worker-counterrelease-admission.test.mjs",
  "tools/ci/worker-data-authority.test.mjs",
  "tools/cloudflare/prepare_worker_deploy.mjs",
  "tools/cloudflare/worker_semantic_diff.mjs",
  "tools/ruc/independent-data-repository/.github/actions/pages-artifact-readiness/action.yml",
  "tools/ruc/independent-data-repository/.github/actions/pages-artifact-readiness/index.mjs",
  "tools/ruc/independent-data-repository/.github/workflows/mid-ruc-schedule-watchdog.yml",
  "tools/ruc/independent-data-repository/.github/workflows/produce.yml",
  "tools/ruc/independent-data-repository/.github/workflows/publish.yml",
  "tools/ruc/independent-data-repository/AGENTS.md",
  "tools/ruc/independent-data-repository/README.md",
  "tools/ruc/independent-data-repository/tools/assemble_site.py",
  "tools/ruc/independent-data-repository/tools/cloudflare_watchdog/legacy-decision.test.mjs",
  "tools/ruc/independent-data-repository/tools/cloudflare_watchdog/native-watchdog.test.mjs",
  "tools/ruc/independent-data-repository/tools/cloudflare_watchdog/src/index.js",
  "tools/ruc/independent-data-repository/tools/cloudflare_watchdog/wrangler.toml",
  "tools/ruc/independent-data-repository/tools/data_plane.py",
  "tools/ruc/independent-data-repository/tools/fast_plane.py",
  "tools/ruc/independent-data-repository/tools/independent_pages_base.py",
  "tools/ruc/independent-data-repository/tools/native_full.py",
  "tools/ruc/independent-data-repository/tools/produce_full.sh",
  "tools/ruc/independent-data-repository/tools/selector_output.py",
  "tools/ruc/independent-data-repository/tools/test_data_plane.py",
  "tools/ruc/independent-data-repository/tools/test_independent_pages_base.py",
  "tools/ruc/independent-data-repository/tools/test_native_full.py",
  "tools/ruc/independent-data-repository/tools/test_pages_artifact_readiness.mjs",
  "tools/ruc/independent-data-repository/tools/test_selector_output.py",
  "tools/ruc/independent_endpoint.py",
  "tools/ruc/independent_fast_oidc.mjs",
  "tools/ruc/test_independent_endpoint.py",
  "tools/ruc/test_independent_fast_installer.mjs",
  "tools/ruc/test_independent_fast_oidc.mjs",
  "tools/ruc/verify_independent_fast.mjs",
  "worker-src/00-core-observations.js",
  "worker.js",
  "worker/metar-proxy.js"
]);
export const independentWorkerCounterreleasePaths = Object.freeze([
  '.github/workflows/build-parity-qualification.yml', 'ci/github/workflows/build-parity-qualification.yml',
  'MID_INDEPENDENT_DATA_PLANE_CONTRACT.md', 'MID_RELEASE_TARGET.json',
  'docs/evidence/MID_DATA_WORKER_SMOKE_611_2026_12_14.json',
  'docs/releases/MID_RELEASE_NOTES_0.9.85.612.json',
  'scripts/test-worker-auto-deploy-09693.mjs', 'tools/cloudflare/prepare_worker_deploy.mjs',
  'tools/ci/fixtures/installer-49376242214-1.json', 'tools/ci/native-recovery-authority.mjs',
  'tools/ci/native-recovery-authority.test.mjs', 'tools/ci/native-repair-admission.mjs',
  'tools/ci/protected-build-ab.mjs', 'tools/ci/worker-counterrelease-admission.mjs',
  'tools/ci/worker-counterrelease-admission.test.mjs',
]);
export const workerCounterreleasePaths = Object.freeze([
  '.github/workflows/build-parity-qualification.yml', '.github/workflows/install-mid.yml',
  'MID_RELEASE_TARGET.json', 'MID_SOURCE_OF_TRUTH.md', 'MID_WORKER_AUTO_DEPLOY_CONTRACT.md',
  'ci/github/staged/native-install-mid.yml', 'ci/github/workflows/build-parity-qualification.yml',
  'ci/github/workflows/install-mid.yml', 'docs/releases/MID_RELEASE_NOTES_0.9.85.609.json',
  'docs/implementation/MID_WORKER_VISIBILITY_RECOVERY_2026_12_14.md',
  'scripts/test-build-parity-0985377.mjs', 'tools/ci/fixtures/installer-49289628674-1.json',
  'tools/ci/fixtures/native-install-mid-before-worker-visibility.yml',
  'tools/ci/independent-installer-profile.test.mjs', 'tools/ci/installer-profile-preflight.test.mjs',
  'tools/ci/mid-installer-dispatch.mjs', 'tools/ci/native-installer-runtime.test.mjs',
  'tools/ci/native-recovery-authority.mjs', 'tools/ci/native-recovery-authority.test.mjs',
  'tools/ci/native-repair-admission.mjs', 'tools/ci/native-repair-admission.test.mjs',
  'tools/ci/protected-build-ab.mjs', 'tools/ci/worker-counterrelease-admission.mjs',
  'tools/ci/worker-counterrelease-admission.test.mjs',
  'tools/cloudflare/worker_version_readiness.mjs', 'tools/cloudflare/worker_version_readiness.test.mjs',
  'tools/ruc/install_fast_pages.py', 'tools/ruc/test_independent_fast_installer.py', 'tools/ruc/resolve_fast_pages_base.py',
  'tools/ruc/test_resolve_fast_pages_base.py', 'workflow-patches/install-mid.yml',
]);
const REPO = 'MeteoMartini/MID', RID = 1305110795;
const sha = x => typeof x === 'string' && /^[a-f0-9]{40}$/.test(x);
const own = x => x?.id === RID && x.full_name === REPO;
const fail = code => { throw Error('MID_NATIVE_WORKER_' + code); };

const jobFacts = rows => rows.map(j => ({id: j.id, name: j.name, conclusion: j.conclusion,
  steps: (j.steps ?? []).map(s => ({name: s.name, conclusion: s.conclusion}))})).sort((a,b) => a.id-b.id);
export async function qualifyWorkerCounterrelease({get, head, synthetic, prNumber, event}) {
  const i = prNumber === independentPagesIncident.pr ? independentPagesIncident : prNumber === independentWorkerIncident.pr ? independentWorkerIncident : workerIncident;
  if (typeof get !== 'function' || !sha(head) || !sha(synthetic) || prNumber !== i.pr || event !== 'pull_request') fail('CONTEXT');
  const pathsAllowed = i === independentPagesIncident ? independentPagesCounterreleasePaths : i === independentWorkerIncident ? independentWorkerCounterreleasePaths : workerCounterreleasePaths;
  const originalJobs = JSON.parse(readFileSync(new URL(`./fixtures/installer-${i.installer}-1.json`, import.meta.url)));
  const observe = async () => {
    const paths = ['branches/main', 'branches/mid-stable', 'pulls/' + i.pr,
      'git/commits/' + i.main, 'git/commits/' + i.merge, 'pulls/' + (i.originalPr ?? 1182),
      'pulls/' + i.pr + '/files?per_page=100', 'git/commits/' + synthetic,
      'actions/runs/' + i.installer, 'actions/runs/' + i.installer + '/attempts/1/jobs?per_page=100',
      'actions/workflows/315863138/runs?head_sha=' + i.merge + '&per_page=100',
      'contents/.github/workflows/install-mid.yml?ref=' + i.merge,
      'git/ref/' + i.dispatchRef.slice(5), 'commits/' + i.dispatchCommit,
      'rulesets/28565059', 'rulesets/28564924', 'actions/runs/' + i.source, 'actions/runs/' + i.publisher];
    const [main, stable, pr, base, merged, prior, files, merge, run, jobs, inventory,
      workflow, claim, signed, creation, immutable, source, publisher] = await Promise.all(paths.map(get));
    if (main?.name !== 'main' || stable?.name !== 'mid-stable' || main.protected !== true ||
        stable.protected !== true || main.commit?.sha !== i.main || stable.commit?.sha !== i.stable) fail('REFS');
    if (pr?.number !== i.pr || pr.state !== 'open' || pr.merged !== false ||
        pr.head?.sha !== head || pr.head?.ref !== (i.branch ?? 'codex/v0.9.85.609-worker-visibility') ||
        pr.base?.sha !== i.main || pr.base?.ref !== 'main' || !own(pr.head?.repo) ||
        !own(pr.base?.repo) || pr.merge_commit_sha !== synthetic) fail('PR');
    if (base?.sha !== i.main || base.tree?.sha !== i.tree || base.parents?.length !== 1 ||
        base.parents[0].sha !== i.merge || merged?.sha !== i.merge || merged.tree?.sha !== i.sourceTree ||
        merged.parents?.length !== 1 || merged.parents[0].sha !== (i.previousBase ?? i.stable)) fail('LINEAGE');
    if (prior?.number !== (i.originalPr ?? 1182) || prior.state !== 'closed' || prior.merged !== true || prior.draft !== false ||
        prior.merge_commit_sha !== i.merge || prior.head?.sha !== i.sourceHead || prior.base?.sha !== (i.previousBase ?? i.stable) ||
        prior.merged_by?.id !== 333327823 || !own(prior.head?.repo) || !own(prior.base?.repo)) fail('PRIOR_MERGE');
    if (!Array.isArray(files) || files.length !== pathsAllowed.length ||
        files.length !== pr.changed_files || new Set(files.map(f => f.filename)).size !== files.length ||
        files.some(f => !pathsAllowed.includes(f.filename) || !['added', 'modified'].includes(f.status) ||
          f.previous_filename !== undefined || !sha(f.sha))) fail('FILES');
    if (merge?.sha !== synthetic || merge.parents?.length !== 2 || merge.parents[0].sha !== i.main ||
        merge.parents[1].sha !== head || !sha(merge.tree?.sha)) fail('SYNTHETIC');
    if (run?.id !== i.installer || run.run_attempt !== 1 || run.path !== '.github/workflows/install-mid.yml' ||
        run.head_sha !== i.merge || run.head_branch !== 'main' || run.event !== 'workflow_dispatch' ||
        run.status !== 'completed' || run.conclusion !== 'failure' || !own(run.repository) || !own(run.head_repository)) fail('INSTALLER');
    if (jobs?.total_count !== 23 || jobs.jobs?.length !== 23 || new Set(jobs.jobs.map(j => j.id)).size !== 23 ||
        jobs.jobs.some(j => j.run_id !== i.installer || j.run_attempt !== 1 || j.head_sha !== i.merge ||
          j.status !== 'completed') || JSON.stringify(jobFacts(jobs.jobs)) !== JSON.stringify(jobFacts(originalJobs))) fail('JOBS');
    if (inventory?.total_count !== 1 || inventory.workflow_runs?.length !== 1 ||
        inventory.workflow_runs[0].id !== i.installer || inventory.workflow_runs[0].run_attempt !== 1 ||
        inventory.workflow_runs[0].status !== 'completed' || inventory.workflow_runs[0].conclusion !== 'failure') fail('INVENTORY');
    if (workflow?.type !== 'file' || workflow.path !== '.github/workflows/install-mid.yml' || workflow.sha !== i.workflow) fail('WORKFLOW');
    if (claim?.ref !== i.dispatchRef || claim.object?.type !== 'commit' || claim.object.sha !== i.dispatchCommit ||
        signed?.sha !== i.dispatchCommit || signed.author?.id !== 333327823 || signed.author?.type !== 'Bot' ||
        signed.commit?.verification?.verified !== true || signed.commit.verification.reason !== 'valid' ||
        signed.parents?.length !== 1 || signed.parents[0].sha !== i.merge || signed.files?.length !== 1 ||
        signed.files[0].filename !== '.mid/cd-claim.json' || signed.files[0].sha !== i.dispatchBlob) fail('CLAIM');
    if (!claimPolicyMatchesSnapshot(creation, immutable)) fail('POLICY');
    for (const [actual, id, path, headSha, event] of [
      [source, i.source, '.github/workflows/chatgpt-pr-gate.yml', i.sourceHead, 'pull_request'],
      [publisher, i.publisher, i.publisherPath ?? '.github/workflows/agent-source-release.yml', i.publisherHead ?? i.stable, i.publisherEvent ?? 'workflow_run']]) {
      if (actual?.id !== id || actual.path !== path || actual.head_sha !== headSha || actual.event !== event ||
          actual.run_attempt !== (actual === source ? (i.sourceAttempt ?? 1) : 1) || actual.status !== 'completed' || actual.conclusion !== 'success' ||
          !own(actual.repository) || !own(actual.head_repository)) fail('ORIGINAL_SOURCE');
    }
    return {refs: [main.commit.sha, stable.commit.sha], head, synthetic, tree: merge.tree.sha,
      files: files.map(f => [f.filename, f.status, f.sha]).sort(), jobs: jobFacts(jobs.jobs),
      claim: [claim.ref, signed.sha, signed.files[0].sha], run: [run.id, run.run_attempt, run.updated_at],
      inventory: inventory.workflow_runs.map(r => [r.id, r.run_attempt, r.status, r.conclusion])};
  };
  const before = await observe(), after = await observe();
  if (JSON.stringify(before) !== JSON.stringify(after)) fail('DRIFT');
  return {schema: 'mid.native-repair-admission.v1', main: i.main, stable: i.stable, head, synthetic,
    qualificationOnly: true, releaseAuthorized: false, writeAuthorized: false};
}
