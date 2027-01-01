import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {awaitWorkerVersion} from './worker_version_readiness.mjs';
import {isRegisteredNativeInstallerWorkflowBlob} from '../ci/mid-installer-dispatch.mjs';

const versionId = 'd46bb8e1-1487-42e6-bd94-ac6c4847b293';
const args = {accountId: 'a'.repeat(32), token: 'fixture-secret-never-logged',
  workerName: 'mid-data-proxy', versionId, releaseVersion: '0.9.85.609'};
const good = () => ({success: true, errors: [], result: {id: versionId, number: 316,
  annotations: {'workers/tag': 'mid-0.9.85.609'}, metadata: {created_on: '2026-12-14T13:02:21Z'}}});
const missing = () => ({success: false, errors: [{code: 100146, message: 'Worker version could not be found.'}], result: null});
const response = (body, status = 200) => Response.json(body, {status});
function fixture(replies) {
  const calls = [], pauses = []; let clock = 0;
  return {calls, pauses, options: {...args, now: () => clock,
    pause: async ms => { pauses.push(ms); clock += ms; },
    fetchImpl: async (url, init) => { calls.push([url, init]); return replies.shift()(); }}};
}
test('real 100146 upload visibility settles through GET only, two matching reads before deploy', async () => {
  const f = fixture([() => response(missing(), 404), () => response(missing(), 400),
    () => response(good()), () => response(good())]);
  const result = await awaitWorkerVersion(f.options);
  assert.equal(result.observations, 4); assert.equal(result.consecutiveVerifiedReads, 2);
  assert.equal(result.writeAuthorized, false); assert.equal(result.releaseAuthorized, false);
  assert.deepEqual(f.pauses, [1000, 2000, 4000]);
  for (const [url, init] of f.calls) {
    assert.equal(url, `https://api.cloudflare.com/client/v4/accounts/${args.accountId}/workers/scripts/mid-data-proxy/versions/${versionId}`);
    assert.equal(init.method, 'GET'); assert.equal(init.redirect, 'error');
    assert.equal(init.headers.Authorization, 'Bearer ' + args.token);
    assert.ok(init.signal instanceof AbortSignal);
  }
});
test('intermittent visibility requires two consecutive exact reads', async () => {
  const f = fixture([() => response(good()), () => response(missing(), 404),
    () => response(good()), () => response(good())]);
  assert.equal((await awaitWorkerVersion(f.options)).observations, 4);
});
for (const status of [301, 401, 403, 429, 500, 503]) test('HTTP ' + status + ' never retries', async () => {
  const f = fixture([() => response(missing(), status)]);
  await assert.rejects(awaitWorkerVersion(f.options), /MID_WORKER_VERSION_API/);
  assert.equal(f.calls.length, 1); assert.equal(f.pauses.length, 0);
});
for (const [name, mutate] of [
  ['different ID', p => p.result.id = 'f'.repeat(36)],
  ['wrong release', p => p.result.annotations['workers/tag'] = 'mid-0.9.85.608'],
  ['missing tag', p => delete p.result.annotations],
  ['missing creation time', p => delete p.result.metadata],
  ['fractional number', p => p.result.number = 1.5],
  ['provider error with success', p => p.errors.push({code: 100146})],
]) test(name + ' is terminal', async () => {
  const p = good(); mutate(p); const f = fixture([() => response(p)]);
  await assert.rejects(awaitWorkerVersion(f.options), /MID_WORKER_VERSION_IDENTITY/);
  assert.equal(f.calls.length, 1);
});
for (const [name, mutate] of [
  ['different error', p => p.errors[0].code = 10000],
  ['multiple errors', p => p.errors.push({code: 100146})],
  ['contradictory result', p => p.result = {}],
]) test(name + ' cannot use visibility retry', async () => {
  const p = missing(); mutate(p); const f = fixture([() => response(p, 404)]);
  await assert.rejects(awaitWorkerVersion(f.options), /MID_WORKER_VERSION_API/);
  assert.equal(f.calls.length, 1);
});
test('bounded eight missing observations cannot authorize anything', async () => {
  const f = fixture(Array.from({length: 8}, () => () => response(missing(), 404)));
  await assert.rejects(awaitWorkerVersion(f.options), /MID_WORKER_VERSION_NOT_VISIBLE/);
  assert.equal(f.calls.length, 8); assert.equal(f.pauses.reduce((a,b) => a+b, 0), 39000);
});
test('deadline expires before another request', async () => {
  const f = fixture([() => response(missing(), 404)]);
  let time = 0; f.options.now = () => time; f.options.pause = async () => { time = 60001; };
  await assert.rejects(awaitWorkerVersion(f.options), /MID_WORKER_VERSION_TIME_BUDGET/);
  assert.equal(f.calls.length, 1);
});
test('network/redirect/timeout exception is redacted and terminal', async () => {
  const f = fixture([() => { throw Error('Authorization: Bearer ' + args.token); }]);
  await assert.rejects(awaitWorkerVersion(f.options), error => error.message === 'MID_WORKER_VERSION_TRANSPORT');
  assert.equal(f.calls.length, 1);
});
test('malformed and oversized provider responses stop without a retry', async () => {
  for (const [reply, code] of [[new Response('{'), 'JSON'], [new Response('x'.repeat(1048577)), 'BODY_LIMIT']]) {
    const f = fixture([() => reply]);
    await assert.rejects(awaitWorkerVersion(f.options), new RegExp('MID_WORKER_VERSION_' + code));
    assert.equal(f.calls.length, 1);
  }
});
test('unsafe account, worker, UUID or credential inputs stop before network', async () => {
  for (const changes of [{accountId: '../other'}, {workerName: 'mid/other'}, {versionId: 'latest'},
    {token: ''}, {releaseVersion: 'latest'}]) {
    const f = fixture([]);
    await assert.rejects(awaitWorkerVersion({...f.options, ...changes}), /MID_WORKER_VERSION_INPUT/);
    assert.equal(f.calls.length, 0);
  }
});
test('all executable installer mirrors bind visibility before staging and keep mandatory gates', () => {
  const paths = ['.github/workflows/install-mid.yml', 'ci/github/workflows/install-mid.yml',
    'ci/github/staged/native-install-mid.yml', 'ci/github/staged/browser-isolated-install-mid.yml', 'workflow-patches/install-mid.yml'];
  const bytes = readFileSync(paths[0]);
  const blob = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  assert.equal(blob, '5becf12e420556d2713c3d922cdbf2caedebe5a8');
  assert.equal(isRegisteredNativeInstallerWorkflowBlob('7850a4e01dbdaf71fb20a779fa582e068285763b'), true, 'prior finalizer profile remains registered');
  assert.equal(isRegisteredNativeInstallerWorkflowBlob('a241273f6ec08b3d69c0efcc4c74813ed4f87379'), true, 'historical signed Installer profile remains valid');
  assert.equal(isRegisteredNativeInstallerWorkflowBlob(blob), true);
  for (const path of paths) assert.deepEqual(readFileSync(path), bytes);
  const text = bytes.toString();
  assert.ok(text.indexOf('node tools/cloudflare/worker_version_readiness.mjs') < text.indexOf('id: staged_worker'));
  assert.ok(text.indexOf('node tools/cloudflare/worker_version_readiness.mjs') < text.indexOf('id: previous_worker_health'));
  assert.ok(text.indexOf('id: previous_worker_health') < text.indexOf('id: staged_worker'));
  assert.ok(text.includes('--previous-version "$PREVIOUS_WORKER_RELEASE" --retries 6'));
  for (const step of ['verify_core_shards:', 'verify_heavy:', 'attest_installer_build:', 'finalize_release:', 'catalog_release:'])
    assert.ok(text.includes(step), step);
  assert.ok(text.includes('needs: [install_build, deploy_worker]'));
});
