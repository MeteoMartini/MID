import assert from 'node:assert/strict';
import test from 'node:test';
import {assessPostInstallEvidence} from './post-install-recovery-evidence.mjs';

const stable = 'a'.repeat(40);
const packetSha = 'b'.repeat(40);
const installedSha = 'c'.repeat(40);
const mergedSha = 'd'.repeat(40);
const actor = {login: 'mid-release-bot-meteomartini[bot]', id: 333327823, type: 'Bot'};
const zip = 'MID-professional-replacement.zip';
const install = 'Vollständig geprüften Release sammeln und committen';

function fixture() {
  const run = {
    id: 9, path: '.github/workflows/install-mid.yml', head_repository: {full_name: 'MeteoMartini/MID'},
    head_sha: packetSha, head_branch: 'main', event: 'workflow_dispatch', run_attempt: 1,
    status: 'completed', conclusion: 'failure', actor: {...actor}, triggering_actor: {...actor},
  };
  const jobs = [];
  const add = (name, conclusion = 'success', steps = []) => jobs.push({
    id: jobs.length + 1, name, conclusion, steps, run_id: run.id, run_attempt: 1,
    head_sha: packetSha, status: 'completed',
  });
  add('Release-ZIP prüfen und immutable Snapshot vorbereiten');
  add('Release-Core, Build, Audit und iOS prüfen');
  for (let i = 1; i <= 4; i++) add('Release-Core-Regression · ' + `core-${i}/4`);
  for (const name of ['heavy-browser-state', 'heavy-mountain-visual', 'heavy-native-map']) {
    add('Release-Heavy · ' + name + ' ·');
  }
  for (let i = 1; i <= 3; i++) add(`Release-Heavy · heavy-unified-map · ${i}/3`);
  add(install, 'success', [{name: 'Neue MID-Version committen', conclusion: 'success'}]);
  add('Geprüften MID-Worker sicher automatisch veröffentlichen');
  add('GitHub-Pages-Artefakt parallel vorbereiten', 'skipped');
  add('Pages-Retry abkühlen · 1');
  add('Pages-Retry abkühlen · 2');
  add('MID auf GitHub Pages veröffentlichen · Versuch 1', 'skipped');
  for (const slot of [2, 3]) {
    add('MID auf GitHub Pages veröffentlichen · Versuch ' + slot, 'failure', [
      {name: 'Frischen Fast-Snapshot aus dem aktiven Pages-Artefakt erhalten', conclusion: 'failure'},
      {name: 'GitHub-Pages-Deployment · Versuch ' + slot, conclusion: 'skipped'},
    ]);
  }
  add('Erfolgreichen Pages-/Worker-Release finalisieren', 'skipped');
  add('SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren', 'skipped');
  return {
    stable, run, inventory: {total_count: jobs.length, jobs},
    finalRefs: {main: installedSha, stable},
    lineage: {status: 'ahead', base_commit: {sha: stable}, merge_base_commit: {sha: stable},
      behind_by: 0, ahead_by: 3, total_commits: 3, commits: [
        {sha: mergedSha, parents: [{sha: stable}]},
        {sha: packetSha, parents: [{sha: mergedSha}]},
        {sha: installedSha, parents: [{sha: packetSha}]},
      ]},
    merged: {sha: mergedSha, parents: [{sha: stable}]},
    installed: {
      sha: installedSha, author: actor, committer: actor, parents: [{sha: packetSha}],
      commit: {message: 'Install MID v0.9.85.515'}, files: [{filename: zip, status: 'removed'}],
    },
    packet: {
      sha: packetSha, author: actor, committer: actor,
      parents: [{sha: mergedSha}], files: [{filename: zip, status: 'added'}],
    },
  };
}

test('recognizes the exact installer failure as evidence only', () => {
  assert.deepEqual(assessPostInstallEvidence(fixture()), {
    reason: 'POST_INSTALL_PRE_PAGES_FAILURE', evidenceComplete: true,
    mergeAuthorized: false, releaseAuthorized: false,
  });
});

for (const [label, mutate, reason] of [
  ['changed main', data => { data.finalRefs.main = packetSha; }, 'REF_OR_ANCESTRY_MISMATCH'],
  ['foreign packet', data => { data.packet.committer = {login: 'foreign'}; }, 'UNEXPECTED_INSTALL_CHAIN'],
  ['lookalike packet bot', data => { data.packet.author = {...actor, id: 123}; }, 'UNEXPECTED_INSTALL_CHAIN'],
  ['non-bot installed committer', data => { data.installed.committer = {...actor, type: 'User'}; }, 'UNEXPECTED_INSTALL_CHAIN'],
  ['lookalike installer actor', data => { data.run.actor = {...actor, id: 123}; }, 'UNEXPECTED_INSTALL_RUN'],
  ['manual installer trigger', data => { data.run.triggering_actor = {id: 75040651, type: 'User', login: 'MeteoMartini'}; }, 'UNEXPECTED_INSTALL_RUN'],
  ['missing compare inventory', data => { delete data.lineage.commits; }, 'REF_OR_ANCESTRY_MISMATCH'],
  ['extra compare commit', data => { data.lineage.ahead_by++; data.lineage.total_commits++; }, 'REF_OR_ANCESTRY_MISMATCH'],
  ['wrong compare parent', data => { data.lineage.commits[1].parents[0].sha = stable; }, 'REF_OR_ANCESTRY_MISMATCH'],
  ['source not based on Stable', data => { data.merged.parents[0].sha = packetSha; }, 'REF_OR_ANCESTRY_MISMATCH'],
  ['packet not based on merged source', data => { data.packet.parents[0].sha = stable; }, 'UNEXPECTED_INSTALL_CHAIN'],
  ['foreign job SHA', data => { data.inventory.jobs[0].head_sha = stable; }, 'INCOMPLETE_JOBS'],
  ['foreign job attempt', data => { data.inventory.jobs[0].run_attempt = 2; }, 'INCOMPLETE_JOBS'],
  ['unknown matrix job', data => { data.inventory.jobs[2].name = 'Release-Core-Regression · forged'; }, 'UNEXPECTED_JOB_INVENTORY'],
  ['unexpected cooldown outcome', data => {
    data.inventory.jobs.find(job => job.name === 'Pages-Retry abkühlen · 1').conclusion = 'failure';
  }, 'UNEXPECTED_JOB_OUTCOME'],
  ['partial inventory', data => { data.inventory.jobs.pop(); }, 'INCOMPLETE_JOBS'],
  ['prior Pages publication', data => {
    data.inventory.jobs.find(job => job.name.endsWith('Versuch 2')).steps[1].conclusion = 'success';
  }, 'PAGES_SIDE_EFFECT_UNKNOWN'],
]) {
  test('rejects ' + label, () => {
    const data = fixture();
    mutate(data);
    assert.deepEqual(assessPostInstallEvidence(data), {
      reason, evidenceComplete: false, mergeAuthorized: false, releaseAuthorized: false,
    });
  });
}

import {auditPostInstallRecovery} from './audit-post-install-recovery.mjs';

function auditFixture() {
  const data = fixture();
  const time = '2026-11-23T20:11:17Z';
  const repo = {id: 1305110795, full_name: 'MeteoMartini/MID'};
  Object.assign(data.run, {workflow_id: 315863138, run_number: 2392,
    check_suite_id: 122467146452, repository: repo, head_repository: repo,
    actor: {...actor}, triggering_actor: {...actor},
    created_at: time, run_started_at: time, updated_at: time});
  for (const job of data.inventory.jobs) {
    Object.assign(job, {head_branch: 'main', started_at: time, completed_at: time});
    job.steps.forEach((step, index) => Object.assign(step, {
      number: index + 1, status: 'completed', started_at: time, completed_at: time,
    }));
  }
  const opts = {main: installedSha, stable, installerId: String(data.run.id)};
  const rootPath = 'actions/runs/' + opts.installerId;
  const attemptPath = rootPath + '/attempts/1';
  const jobsPath = attemptPath + '/jobs?per_page=100';
  const records = {
    'branches/main': {name: 'main', protected: true, commit: {sha: installedSha}},
    'branches/mid-stable': {name: 'mid-stable', protected: true, commit: {sha: stable}},
    ['commits/' + installedSha]: data.installed,
    ['commits/' + packetSha]: data.packet,
    ['commits/' + mergedSha]: data.merged,
    ['compare/' + stable + '...' + installedSha]: data.lineage,
    [rootPath]: data.run, [attemptPath]: data.run, [jobsPath]: data.inventory,
  };
  const counts = {};
  const get = async (path, mutate) => {
    if (!Object.hasOwn(records, path)) throw Error('Unexpected endpoint');
    counts[path] = (counts[path] ?? 0) + 1;
    const value = JSON.parse(JSON.stringify(records[path]));
    mutate?.(path, counts[path], value);
    return value;
  };
  return {opts, rootPath, attemptPath, jobsPath, counts, get};
}

test('post-install audit confirms exact run, attempt and double job inventory; no authority', async () => {
  const f = auditFixture();
  const result = await auditPostInstallRecovery(f.opts, path => f.get(path));
  assert.equal(result.reason, 'POST_INSTALL_PRE_PAGES_FAILURE');
  assert.equal(result.evidenceComplete, true);
  assert.equal(result.mergeAuthorized, false);
  assert.equal(result.releaseAuthorized, false);
  for (const path of ['branches/main','branches/mid-stable',f.rootPath,f.attemptPath,f.jobsPath]) {
    assert.equal(f.counts[path], 2);
  }
});

for (const [label, target, occurrence, mutate] of [
  ['foreign repository ID', 'attemptPath', 1, value => {value.repository.id = 1;}],
  ['foreign workflow', 'rootPath', 1, value => {value.workflow_id++;}],
  ['different triggering actor', 'attemptPath', 1, value => {value.triggering_actor.id++;}],
  ['lookalike actor on both reads', 'rootPath', 1, value => {value.actor.login = 'foreign';}],
  ['non-bot triggering actor', 'attemptPath', 1, value => {value.triggering_actor.type = 'User';}],
  ['different check suite', 'attemptPath', 1, value => {value.check_suite_id++;}],
  ['invalid clock', 'attemptPath', 1, value => {value.created_at = '2027-01-01T00:00:00Z';}],
  ['new attempt', 'rootPath', 2, value => {value.run_attempt = 2;}],
  ['changed root update', 'rootPath', 2, value => {value.updated_at = '2026-11-23T20:12:00Z';}],
  ['changed attempt update', 'attemptPath', 2, value => {value.updated_at = '2026-11-23T20:12:00Z';}],
  ['job drift', 'jobsPath', 2, value => {value.jobs[0].id += 1000;}],
  ['step drift', 'jobsPath', 2, value => {value.jobs.find(j => j.steps.length).steps[0].name += ' changed';}],
  ['truncated job inventory', 'jobsPath', 1, value => {value.jobs.pop();}],
  ['foreign job branch', 'jobsPath', 1, value => {value.jobs[0].head_branch = 'other';}],
  ['duplicate step number', 'jobsPath', 1, value => {const j = value.jobs.find(j => j.steps.length > 1); j.steps[1].number = j.steps[0].number;}],
  ['lost branch protection', 'branches/main', 2, value => {value.protected = false;}],
  ['branch drift', 'branches/mid-stable', 2, value => {value.commit.sha = packetSha;}],
]) {
  test('post-install audit rejects ' + label, async () => {
    const f = auditFixture();
    await assert.rejects(auditPostInstallRecovery(f.opts, path => f.get(path, (p, count, value) => {
      if (p === (f[target] ?? target) && count === occurrence) mutate(value);
    })));
  });
}

test('post-install audit tolerates reordered jobs and steps without ignoring content drift', async () => {
  const f = auditFixture();
  const result = await auditPostInstallRecovery(f.opts, path => f.get(path, (p, count, value) => {
    if (p === f.jobsPath && count === 2) {value.jobs.reverse(); for (const j of value.jobs) j.steps.reverse();}
  }));
  assert.equal(result.evidenceComplete, true);
  assert.equal(result.releaseAuthorized, false);
});

// Even perfectly consistent root and attempt metadata must not admit a different actor.
test('post-install audit rejects matching foreign actors on all endpoints', async () => {
  const f = auditFixture();
  await assert.rejects(auditPostInstallRecovery(f.opts, path => f.get(path, (p, count, value) => {
    if (p === f.rootPath || p === f.attemptPath) {value.actor.id = 1; value.triggering_actor.id = 1;}
  })));
});
