// Read the original installer attempt without changing release or GitHub state.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {assessPostInstallEvidence, isMidReleaseBot} from './post-install-recovery-evidence.mjs';
import {canonicalRunTime, inspectRunAttemptClock} from './run-attempt-clock.mjs';

const sha = /^[a-f0-9]{40}$/;
const read = path => JSON.parse(execFileSync('gh', [
  'api', '--method', 'GET', 'repos/MeteoMartini/MID/' + path,
], {encoding: 'utf8', timeout: 20_000, maxBuffer: 10_000_000, stdio: ['ignore', 'pipe', 'pipe']}));

const repo = 'MeteoMartini/MID';
const repoId = 1305110795;
const id = value => Number.isSafeInteger(value) && value > 0;
const sameRepo = value => value?.id === repoId && value.full_name === repo;
const runIdentity = run => [
  run.id, run.workflow_id, run.run_number, run.check_suite_id, run.path, run.event,
  run.head_branch, run.head_sha, run.repository.id, run.head_repository.id,
  run.actor.id, run.triggering_actor.id, run.run_attempt, run.status,
  run.conclusion, run.run_started_at,
];
const runFingerprint = run => JSON.stringify([runIdentity(run), run.created_at, run.updated_at]);
const validRun = (run, installerId, packetSha) =>
  id(run?.id) && String(run.id) === installerId && run.workflow_id === 315863138 &&
  id(run.run_number) && id(run.check_suite_id) && sameRepo(run.repository) &&
  sameRepo(run.head_repository) && isMidReleaseBot(run.actor) && isMidReleaseBot(run.triggering_actor) &&
  run.path === '.github/workflows/install-mid.yml' && run.event === 'workflow_dispatch' &&
  run.head_branch === 'main' && run.head_sha === packetSha && run.run_attempt === 1 &&
  run.status === 'completed' && run.conclusion === 'failure' &&
  [run.created_at, run.run_started_at, run.updated_at].every(canonicalRunTime);

function sameAttempt(root, attempt, installerId, packetSha) {
  return validRun(root, installerId, packetSha) && validRun(attempt, installerId, packetSha) &&
    JSON.stringify(runIdentity(root)) === JSON.stringify(runIdentity(attempt)) &&
    inspectRunAttemptClock(root, attempt) !== null;
}

function inventoryFingerprint(inventory, run) {
  const jobs = inventory?.jobs;
  const outcomes = ['success', 'failure', 'skipped'];
  const timestamp = value => value === null || canonicalRunTime(value);
  if (!Array.isArray(jobs) || !id(inventory.total_count) || inventory.total_count >= 100 ||
      jobs.length !== inventory.total_count || new Set(jobs.map(j => j?.id)).size !== jobs.length ||
      new Set(jobs.map(j => j?.name)).size !== jobs.length) throw Error('Incomplete job inventory');
  const records = jobs.map(job => {
    if (!id(job?.id) || typeof job.name !== 'string' || !job.name || job.name.length > 512 ||
        job.run_id !== run.id || job.run_attempt !== run.run_attempt || job.head_sha !== run.head_sha ||
        job.head_branch !== 'main' || job.status !== 'completed' || !outcomes.includes(job.conclusion) ||
        !timestamp(job.started_at) || !timestamp(job.completed_at) ||
        !Array.isArray(job.steps) || job.steps.length > 200 ||
        new Set(job.steps.map(step => step?.number)).size !== job.steps.length) {
      throw Error('Unverified job identity');
    }
    const steps = job.steps.map(step => {
      if (!id(step?.number) || typeof step.name !== 'string' || !step.name || step.name.length > 512 ||
          step.status !== 'completed' || !outcomes.includes(step.conclusion) ||
          !timestamp(step.started_at) || !timestamp(step.completed_at)) throw Error('Unverified step identity');
      return [step.number, step.name, step.status, step.conclusion, step.started_at, step.completed_at];
    }).sort((a, b) => a[0] - b[0]);
    return [job.id, job.name, job.run_id, job.run_attempt, job.head_sha, job.head_branch,
      job.status, job.conclusion, job.started_at, job.completed_at, steps];
  }).sort((a, b) => a[0] - b[0]);
  return JSON.stringify(records);
}

// Observational only: two endpoint-local fingerprints are not a persistent claim,
// authentication of the producer, archive-byte proof, or a retry permit.
export async function auditPostInstallRecovery({main, stable, installerId}, get = read) {
  if (!sha.test(main ?? '') || !sha.test(stable ?? '') || main === stable ||
      typeof installerId !== 'string' || !/^[1-9][0-9]{0,15}$/.test(installerId) ||
      !id(Number(installerId))) throw new Error('Expected distinct full branch SHAs and an installer run ID');
  const refs = async () => {
    const [m, s] = await Promise.all([get('branches/main'), get('branches/mid-stable')]);
    if (m?.name !== 'main' || s?.name !== 'mid-stable' ||
        m.protected !== true || s.protected !== true ||
        m.commit?.sha !== main || s.commit?.sha !== stable) throw Error('Branch heads or protection changed');
    return {main: m.commit.sha, stable: s.commit.sha};
  };
  await refs();
  const runPath = 'actions/runs/' + installerId;
  const attemptPath = runPath + '/attempts/1';
  const jobsPath = attemptPath + '/jobs?per_page=100';
  const [installed, run, attempt, inventory, lineage] = await Promise.all([
    get('commits/' + main), get(runPath), get(attemptPath), get(jobsPath),
    get('compare/' + stable + '...' + main),
  ]);
  const packetSha = installed.parents?.[0]?.sha;
  if (installed.sha !== main || !sha.test(packetSha ?? '') ||
      !sameAttempt(run, attempt, installerId, packetSha)) throw Error('Original installer or package identity does not match');
  const firstInventory = inventoryFingerprint(inventory, run);
  const packet = await get('commits/' + packetSha);
  if (packet?.sha !== packetSha || !Array.isArray(packet.parents) || packet.parents.length !== 1 ||
      !sha.test(packet.parents[0]?.sha ?? '')) throw Error('Package identity changed');
  const mergedSha = packet.parents[0].sha;
  const merged = await get('commits/' + mergedSha);
  if (merged?.sha !== mergedSha) throw Error('Source merge identity changed');
  const [latest, latestAttempt, latestInventory] = await Promise.all([
    get(runPath), get(attemptPath), get(jobsPath),
  ]);
  if (!sameAttempt(latest, latestAttempt, installerId, packetSha) ||
      runFingerprint(latest) !== runFingerprint(run) ||
      runFingerprint(latestAttempt) !== runFingerprint(attempt) ||
      inventoryFingerprint(latestInventory, latest) !== firstInventory) throw Error('Installer attempt or job inventory changed during audit');
  return assessPostInstallEvidence({installed, packet, merged, stable, lineage, run: latestAttempt,
    inventory: latestInventory, finalRefs: await refs()});
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [main, stable, installerId] = process.argv.slice(2);
  try {
    const result = await auditPostInstallRecovery({main, stable, installerId});
    console.log(JSON.stringify(result));
    if (!result.evidenceComplete) process.exitCode = 1;
  } catch (error) {
    console.error('Post-install audit stopped: GitHub evidence or branch identity could not be verified.');
    process.exitCode = 1;
  }
}
