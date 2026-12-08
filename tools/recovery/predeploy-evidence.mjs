// Independent pure evidence policy copied from protected MID base 61d7e0d.
// Original assessor blob 8f133566f43040fdae7a2ee0f76751a3cc36bbea. No writes or imports.
const sha = /^[0-9a-f]{40}$/;
const zipPath = 'MID-professional-replacement.zip';
const installerPath = '.github/workflows/install-mid.yml';
const bot = 'mid-release-bot-meteomartini[bot]';
const noDeployment = [
  'Vollständig geprüften Release sammeln und committen',
  'Geprüften MID-Worker sicher automatisch veröffentlichen',
  'MID auf GitHub Pages veröffentlichen · Versuch 1',
  'MID auf GitHub Pages veröffentlichen · Versuch 2',
  'MID auf GitHub Pages veröffentlichen · Versuch 3',
  'Erfolgreichen Pages-/Worker-Release finalisieren',
];

// Diagnostic only. Inputs must be independently read from GitHub; JSON alone
// is neither authenticated evidence nor authority to merge or deploy.
export function assessFailedReleaseEvidence({main, stable, finalRefs, source, packet, run, jobs, attempts, installerRuns} = {}) {
  const result = (eligibleForReview, reason) => ({eligibleForReview, reason, mergeAuthorized: false, releaseAuthorized: false});
  if (![main, stable, source?.sha, packet?.sha].every(value => sha.test(value ?? '')) ||
      new Set([main, stable, source.sha]).size !== 3 || packet.sha !== main ||
      finalRefs?.main !== main || finalRefs?.stable !== stable) {
    return result(false, 'REF_MISMATCH');
  }
  if (packet.parents?.length !== 1 || packet.parents[0]?.sha !== source.sha ||
      packet.author?.login !== bot || packet.committer?.login !== bot ||
      packet.files?.length !== 1 || packet.files[0]?.filename !== zipPath ||
      !['added', 'modified'].includes(packet.files[0]?.status) ||
      source.parents?.length !== 1 || source.parents[0]?.sha !== stable) {
    return result(false, 'UNEXPECTED_LINEAGE');
  }
  if (!run || run.path !== installerPath || run.head_branch !== 'main' ||
      run.head_sha !== main || run.event !== 'workflow_dispatch' ||
      run.status !== 'completed' || run.conclusion !== 'failure' ||
      !Number.isSafeInteger(run.id) || run.id < 1 || (!Number.isSafeInteger(run.run_attempt) || run.run_attempt < 1 || run.run_attempt > 10)) {
    return result(false, 'UNEXPECTED_INSTALLER_RUN');
  }
  const runs = installerRuns?.workflow_runs;
  if (!Array.isArray(runs) || runs.length !== installerRuns.total_count ||
      runs.filter(item => item.id === run.id && item.run_attempt === run.run_attempt && item.conclusion === 'failure').length !== 1 ||
      runs.some(item => item.id !== run.id && !(item.head_sha === main &&
        item.event === 'push' && item.status === 'completed' && item.conclusion === 'skipped'))) {
    return result(false, 'COMPETING_OR_INCOMPLETE_INSTALLER_HISTORY');
  }
  const legacySingle = attempts === undefined && run.run_attempt === 1;
  const inventories = legacySingle ? [jobs] : attempts;
  if (!Array.isArray(inventories) || inventories.length !== run.run_attempt) {
    return result(false, 'INCOMPLETE_ATTEMPT_HISTORY');
  }
  // These are attempt-specific inventories, not the run-wide job listing.
  // Every job must belong to that exact attempt; repeated IDs are inconsistent.
  const seenJobs = new Set();
  for (const [index, inventory] of inventories.entries()) {
    const attempt = index + 1;
    const entries = inventory?.jobs;
    if (!Array.isArray(entries) || entries.length !== inventory.total_count || entries.length > 100 ||
        new Set(entries.map(job => job?.id)).size !== entries.length ||
        entries.some(job => !Number.isSafeInteger(job?.id) || job.run_id !== run.id ||
          (job.run_attempt !== attempt && !(legacySingle && job.run_attempt === undefined)) ||
          job.status !== 'completed' || !['success', 'failure', 'skipped'].includes(job.conclusion))) {
      return result(false, 'INCOMPLETE_JOB_INVENTORY');
    }
    for (const name of noDeployment) {
      const matches = entries.filter(job => job.name === name);
      if (matches.length !== 1 || matches[0].conclusion !== 'skipped' || matches[0].steps?.length) {
        return result(false, 'DEPLOYMENT_STARTED_OR_UNVERIFIED');
      }
    }
    if (!entries.some(job => job.conclusion === 'failure' &&
      /^Release-(Core|Heavy)\b/.test(job.name))) {
      return result(false, 'NO_PREDEPLOY_VERIFICATION_FAILURE');
    }
    for (const job of entries) {
      if (seenJobs.has(job.id)) return result(false, 'INCOMPLETE_ATTEMPT_HISTORY');
      seenJobs.add(job.id);
    }
  }
  return result(true, 'PREDEPLOY_FAILURE_CONFIRMED');
}

export const PREDEPLOY_AB_PATHS=Object.freeze([
 "tools/ci/protected-source-attestation.mjs",
 "tools/ci/protected-source-attestation.test.mjs",
 "tools/ci/build-once-ab.mjs",
 "scripts/lib/regression-execution-observation.mjs",
 "tools/ci/build-parity.mjs",
 "tools/ci/installer-build-inputs.test.mjs",
 "tools/ci/installer-build-reuse.mjs",
 "tools/ci/installer-build-reuse.test.mjs",
 "tools/ci/installer-reuse-native.mjs",
 "tools/ci/installer-reuse-native.test.mjs",
 "tools/ci/release-chain-integrity.mjs",
 "tools/ci/release-chain-integrity.test.mjs",
 "tools/ci/release-reservation-observation.mjs",
 "tools/ci/installer-reuse-transport.mjs",
 "ci/github/workflows/install-mid.yml",
 ".github/workflows/install-mid.yml",
 "tools/ci/build-transfer-observation.mjs",
 "tools/ci/build-transfer-observation.test.mjs",
 "tools/ci/release-build-inputs.mjs",
 "scripts/test-build-parity-0985377.mjs",
 "ci/github/workflows/build-parity-qualification.yml",
 ".github/workflows/build-parity-qualification.yml",
 "tools/ci/protected-build-ab.mjs",
 "tools/ci/protected-installer-payload.mjs",
 "tools/ci/mid-source-claim.mjs",
 "tools/ci/premerge-ab-admission.mjs",
 "tools/ci/premerge-ab-admission.test.mjs",
 "tools/ci/mid-merge-outcome.mjs",
 "tools/ci/attested-reuse-policy.mjs",
 "ci/github/workflows/agent-source-release.yml",
 ".github/workflows/agent-source-release.yml",
 "ci/github/workflows/attested-source-qualification.yml",
 ".github/workflows/attested-source-qualification.yml"
]);
export function inspectPredeployFiles(files,count){
 if(!Number.isSafeInteger(count)||count<1||count>300||!Array.isArray(files)||files.length!==count)throw Error('MID_RECOVERY_FILES');
 const seen=new Set(),matched=new Set();
 const pathOk=p=>typeof p==='string'&&p.length>0&&!/[\\\x00-\x1f\x7f]/.test(p)&&p.split('/').every(s=>s!==''&&s!=='.'&&s!=='..');
 for(const f of files){
  if(!pathOk(f?.filename)||seen.has(f.filename)||!['added','removed','modified','renamed','copied','changed','unchanged'].includes(f.status))throw Error('MID_RECOVERY_FILES');
  if((['renamed','copied'].includes(f.status)||f.previous_filename!==undefined)&&!pathOk(f.previous_filename))throw Error('MID_RECOVERY_FILES');
  seen.add(f.filename);
  for(const name of [f.filename,f.previous_filename])if(PREDEPLOY_AB_PATHS.includes(name))matched.add(name);
 }
 return [...matched].sort();
}
