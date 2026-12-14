import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {workerIncident as i, workerCounterreleasePaths as oldPaths, independentWorkerIncident, independentWorkerCounterreleasePaths, independentPagesIncident, independentPagesCounterreleasePaths, qualifyWorkerCounterrelease} from './worker-counterrelease-admission.mjs';
const own = {id: 1305110795, full_name: 'MeteoMartini/MID'}, head = 'a'.repeat(40), synthetic = 'b'.repeat(40);
export function workerAdmissionFixture(incident = i) {
  const i = incident, paths = i === independentPagesIncident ? independentPagesCounterreleasePaths : i === independentWorkerIncident ? independentWorkerCounterreleasePaths : oldPaths;
  const original = JSON.parse(readFileSync(new URL(`./fixtures/installer-${i.installer}-1.json`, import.meta.url)));
  const policy = JSON.parse(readFileSync(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json', import.meta.url))).rules;
  const run = {id: i.installer, run_attempt: 1, path: '.github/workflows/install-mid.yml', head_sha: i.merge,
    head_branch: 'main', event: 'workflow_dispatch', status: 'completed', conclusion: 'failure', repository: own, head_repository: own};
  const data = {
    'branches/main': {name: 'main', protected: true, commit: {sha: i.main}},
    'branches/mid-stable': {name: 'mid-stable', protected: true, commit: {sha: i.stable}},
    ['pulls/' + i.pr]: {number: i.pr, state: 'open', merged: false, draft: true, changed_files: paths.length,
      head: {sha: head, ref: i.branch ?? 'codex/v0.9.85.609-worker-visibility', repo: own},
      base: {sha: i.main, ref: 'main', repo: own}, merge_commit_sha: synthetic},
    ['git/commits/' + i.main]: {sha: i.main, tree: {sha: i.tree}, parents: [{sha: i.merge}]},
    ['git/commits/' + i.merge]: {sha: i.merge, tree: {sha: i.sourceTree}, parents: [{sha: i.previousBase ?? i.stable}]},
    ['pulls/' + (i.originalPr ?? 1182)]: {number: i.originalPr ?? 1182, state: 'closed', merged: true, draft: false, merge_commit_sha: i.merge,
      head: {sha: i.sourceHead, repo: own}, base: {sha: i.previousBase ?? i.stable, repo: own}, merged_by: {id: 333327823}},
    ['pulls/' + i.pr + '/files?per_page=100']: paths.map(filename => ({filename, status: 'modified', sha: 'c'.repeat(40)})),
    ['git/commits/' + synthetic]: {sha: synthetic, tree: {sha: 'd'.repeat(40)}, parents: [{sha: i.main}, {sha: head}]},
    ['actions/runs/' + i.installer]: run,
    ['actions/runs/' + i.installer + '/attempts/1/jobs?per_page=100']: {total_count: 23, jobs: original.map(j => ({...j,
      run_id: i.installer, run_attempt: 1, head_sha: i.merge, status: 'completed'}))},
    ['actions/workflows/315863138/runs?head_sha=' + i.merge + '&per_page=100']: {total_count: 1, workflow_runs: [run]},
    ['contents/.github/workflows/install-mid.yml?ref=' + i.merge]: {type: 'file', path: '.github/workflows/install-mid.yml', sha: i.workflow},
    ['git/ref/' + i.dispatchRef.slice(5)]: {ref: i.dispatchRef, object: {type: 'commit', sha: i.dispatchCommit}},
    ['commits/' + i.dispatchCommit]: {sha: i.dispatchCommit, author: {id: 333327823, type: 'Bot'},
      commit: {verification: {verified: true, reason: 'valid'}}, parents: [{sha: i.merge}],
      files: [{filename: '.mid/cd-claim.json', sha: i.dispatchBlob}]},
    'rulesets/28565059': policy[0], 'rulesets/28564924': policy[1],
  };
  for (const [id, path, head_sha, event] of [[i.source, '.github/workflows/chatgpt-pr-gate.yml', i.sourceHead, 'pull_request'],
    [i.publisher, i.publisherPath ?? '.github/workflows/agent-source-release.yml', i.publisherHead ?? i.stable, i.publisherEvent ?? 'workflow_run']])
    data['actions/runs/' + id] = {id, path, head_sha, event, run_attempt: id === i.source ? i.sourceAttempt ?? 1 : 1, status: 'completed',
      conclusion: 'success', repository: own, head_repository: own};
  const calls = [];
  return {data, calls, options: {head, synthetic, prNumber: i.pr, event: 'pull_request', get: async path => {
    calls.push(path); assert.ok(Object.hasOwn(data, path), path); return structuredClone(data[path]);
  }}};
}
test('one exact post-install Worker failure grants read-only qualification, never release authority', async () => {
  const f = workerAdmissionFixture(), result = await qualifyWorkerCounterrelease(f.options);
  assert.deepEqual(result, {schema: 'mid.native-repair-admission.v1', main: i.main, stable: i.stable,
    head, synthetic, qualificationOnly: true, releaseAuthorized: false, writeAuthorized: false});
  assert.equal(f.calls.length, 36);
});
for (const [name, mutate] of [
  ['different main', f => f.data['branches/main'].commit.sha = head],
  ['unprotected Stable', f => f.data['branches/mid-stable'].protected = false],
  ['foreign PR', f => f.data['pulls/' + i.pr].head.repo = {id: 7}],
  ['different target', f => f.data['pulls/' + i.pr].base.ref = 'other'],
  ['installed ancestry', f => f.data['git/commits/' + i.main].parents[0].sha = i.stable],
  ['source tree', f => f.data['git/commits/' + i.merge].tree.sha = head],
  ['prior merge actor', f => f.data['pulls/1182'].merged_by.id = 7],
  ['missing file', f => f.data['pulls/' + i.pr + '/files?per_page=100'].pop()],
  ['unknown file', f => f.data['pulls/' + i.pr + '/files?per_page=100'][0].filename = 'src/App.tsx'],
  ['hidden rename', f => f.data['pulls/' + i.pr + '/files?per_page=100'][0].previous_filename = 'other'],
  ['synthetic parent', f => f.data['git/commits/' + synthetic].parents.reverse()],
  ['retried Installer', f => f.data['actions/runs/' + i.installer].run_attempt = 2],
  ['duplicate Installer', f => f.data['actions/workflows/315863138/runs?head_sha=' + i.merge + '&per_page=100'].total_count = 2],
  ['successful original', f => f.data['actions/runs/' + i.installer].conclusion = 'success'],
  ['missing consumer', f => f.data['actions/runs/' + i.installer + '/attempts/1/jobs?per_page=100'].jobs.pop()],
  ['mixed consumer attempt', f => f.data['actions/runs/' + i.installer + '/attempts/1/jobs?per_page=100'].jobs[0].run_attempt = 2],
  ['unknown workflow', f => f.data['contents/.github/workflows/install-mid.yml?ref=' + i.merge].sha = head],
  ['unsigned original claim', f => f.data['commits/' + i.dispatchCommit].commit.verification.verified = false],
  ['replaced original claim', f => f.data['git/ref/' + i.dispatchRef.slice(5)].object.sha = head],
  ['original claim bytes', f => f.data['commits/' + i.dispatchCommit].files[0].sha = head],
  ['failed Source', f => f.data['actions/runs/' + i.source].conclusion = 'failure'],
  ['disabled policy', f => f.data['rulesets/28564924'].enforcement = 'disabled'],
]) test(name + ' rejects this recovery', async () => {
  const f = workerAdmissionFixture(); mutate(f);
  await assert.rejects(qualifyWorkerCounterrelease(f.options), /MID_NATIVE_WORKER_/);
});
for (const outcome of ['success', 'skipped']) test('changed original 0% staging result ' + outcome + ' is rejected', async () => {
  const f = workerAdmissionFixture();
  const rows = f.data['actions/runs/' + i.installer + '/attempts/1/jobs?per_page=100'].jobs;
  rows.find(j => j.id === 151662435035).steps.find(s => s.name === 'Neue Version mit 0 Prozent neben dem bisherigen Worker bereitstellen').conclusion = outcome;
  await assert.rejects(qualifyWorkerCounterrelease(f.options), /JOBS/);
});
test('second observation cannot conceal candidate drift', async () => {
  const f = workerAdmissionFixture(), get = f.options.get;
  f.options.get = async path => {
    if (f.calls.length === 18) f.data['pulls/' + i.pr + '/files?per_page=100'][0].sha = 'e'.repeat(40);
    return get(path);
  };
  await assert.rejects(qualifyWorkerCounterrelease(f.options), /DRIFT/);
});
test('unrelated event or PR stops before any read', async () => {
  for (const patch of [{event: 'workflow_dispatch'}, {prNumber: 1182}, {head: 'latest'}]) {
    const f = workerAdmissionFixture();
    await assert.rejects(qualifyWorkerCounterrelease({...f.options, ...patch}), /CONTEXT/);
    assert.equal(f.calls.length, 0);
  }
});

test('exact .611 smoke failure and automatic rollback qualify only the .612 review', async () => {
  const f = workerAdmissionFixture(independentWorkerIncident);
  const result = await qualifyWorkerCounterrelease(f.options);
  assert.equal(result.main, independentWorkerIncident.main);
  assert.equal(result.stable, independentWorkerIncident.stable);
  assert.equal(result.releaseAuthorized, false);
  assert.equal(result.writeAuthorized, false);
});

for (const [label, change] of [
  ['old Source attempt', (data, incident) => { data['actions/runs/' + incident.source].run_attempt = 1; }],
  ['worker rollback failed', (data, incident) => {
    const j = data['actions/runs/' + incident.installer + '/attempts/1/jobs?per_page=100'].jobs.find(j => j.id === 151973883872);
    j.steps.find(s => s.name === 'Bei fehlgeschlagenem Smoke automatisch auf vorherige Version zurückschalten').conclusion = 'failure';
  }],
  ['Pages published despite worker failure', (data, incident) => {
    const j = data['actions/runs/' + incident.installer + '/attempts/1/jobs?per_page=100'].jobs.find(j => j.id === 151974804615);
    j.conclusion = 'success';
  }],
]) test('.612 admission rejects ' + label, async () => {
  const f = workerAdmissionFixture(independentWorkerIncident);
  change(f.data, independentWorkerIncident);
  await assert.rejects(qualifyWorkerCounterrelease(f.options), /MID_NATIVE_WORKER_/);
});

test('exact .612 Pages failure admits only .613 read-only qualification', async () => {
 const f=workerAdmissionFixture(independentPagesIncident);
 const result=await qualifyWorkerCounterrelease(f.options);
 assert.equal(result.main,independentPagesIncident.main);
 assert.equal(result.releaseAuthorized,false);assert.equal(result.writeAuthorized,false);
});
for(const [label,mutate] of [
 ['different original publisher',f=>{f.data['actions/runs/49389596040'].id=49376023707;}],
 ['normal publisher event',f=>{f.data['actions/runs/49389596040'].event='workflow_run';}],
 ['different root SHA',f=>{f.data['actions/runs/49389596040'].head_sha='e'.repeat(40);}],
 ['retried Source',f=>{f.data['actions/runs/49384453065'].run_attempt=2;}],
 ['wrong original base',f=>{f.data['git/commits/'+independentPagesIncident.merge].parents[0].sha=independentPagesIncident.stable;}],
 ['changed original Worker',f=>{f.data['actions/runs/49392855635/attempts/1/jobs?per_page=100'].jobs.find(j=>j.id===152030804225).conclusion='failure';}],
 ['unrelated scope',f=>{f.data['pulls/1198/files?per_page=100'][0].filename='src/App.tsx';}],
])test('Pages recovery rejects '+label,async()=>{
 const f=workerAdmissionFixture(independentPagesIncident);mutate(f);
 await assert.rejects(qualifyWorkerCounterrelease(f.options),/MID_NATIVE_WORKER_/);
});
