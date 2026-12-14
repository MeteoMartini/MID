import assert from 'node:assert/strict';
import test from 'node:test';
import {checkAndRecover, config} from './src/index.js';

const publisherSha = 'a'.repeat(40);
const env = {GITHUB_TOKEN: 'synthetic-only', GITHUB_PUBLISHER_SHA: publisherSha};
const now = Date.parse('2026-12-14T20:00:00Z');
const run = (lane, minutes, extra = {}) => ({
  id: lane === 'full' ? 100 : 200,
  display_title: `MID native RUC ${lane}`,
  head_sha: publisherSha, head_branch: 'main',
  path: '.github/workflows/produce.yml',
  head_repository: {full_name: 'MeteoMartini/MID-Data'},
  created_at: new Date(now - minutes * 60_000).toISOString(),
  status: 'completed', conclusion: 'success', event: 'schedule', ...extra
});

async function observe(rows, {mainSha = publisherSha, protectedMain = true} = {}) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    calls.push({url, options});
    assert.ok(url.startsWith('https://api.github.com/repos/MeteoMartini/MID-Data/'));
    if (url.endsWith('/branches/main')) {
      return Response.json({protected: protectedMain, commit: {sha: mainSha}});
    }
    if (url.endsWith('/dispatches')) return new Response(null, {status: 204});
    return Response.json({workflow_runs: rows});
  };
  try {
    return {decisions: await checkAndRecover(env, now), calls};
  } finally {
    globalThis.fetch = original;
  }
}

test('a current Fast run does not conceal missing Full coverage', async () => {
  const {decisions, calls} = await observe([run('fast', 5), run('full', 80)]);
  assert.equal(decisions[0].dispatched, true);
  assert.equal(decisions[1].dispatched, false);
  const posts = calls.filter(call => call.options.method === 'POST');
  assert.equal(posts.length, 1);
  assert.deepEqual(JSON.parse(posts[0].options.body), {ref: 'main', inputs: {
    expected_publisher_sha: publisherSha, lane: 'full', force: 'false',
    publish: 'true', trigger_source: 'cloudflare-watchdog'
  }});
});

test('active Full and current Fast preserve both original runs', async () => {
  const {decisions, calls} = await observe([
    run('full', 60, {status: 'in_progress', conclusion: null}), run('fast', 8)
  ]);
  assert.ok(decisions.every(item => !item.dispatched));
  assert.ok(calls.every(call => call.options.method !== 'POST'));
});

test('an original explicit dispatch retains the existing cooldown', async () => {
  const {decisions} = await observe([
    run('full', 6, {event: 'workflow_dispatch', conclusion: 'failure'}), run('fast', 5)
  ]);
  assert.equal(decisions[0].reason, 'dispatch-cooldown');
  assert.equal(decisions[0].dispatched, false);
});

test('publisher drift and unprotected Main stop before any dispatch', async () => {
  await assert.rejects(observe([], {mainSha: 'b'.repeat(40)}), /publisher drift/);
  await assert.rejects(observe([], {protectedMain: false}), /publisher drift/);
});

test('missing reviewed publisher cannot authorize a recovery target', () => {
  assert.throws(() => config({}), /publisher SHA/);
  const fixed = config({...env, GITHUB_REPO: 'other', GITHUB_WORKFLOW: 'other.yml'});
  assert.equal(fixed.repo, 'MID-Data');
  assert.equal(fixed.workflow, 'produce.yml');
});
