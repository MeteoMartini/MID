import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer, request } from 'node:http';
import { runInNewContext } from 'node:vm';
import { loadFixtureStyles, fixtureRequestHandler, fixtureJsonPlugin } from './browserFixtureAssets.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'mid-static-assets-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'src'));
  writeFileSync(join(root, 'src', 'theme.css'), 'body{color:red}\n');
  writeFileSync(join(root, 'secret.css'), 'PRIVATE');
  return root;
}

test('loads exact CSS bytes and rejects invalid import names or duplicate routes', t => {
  const root = fixture(t);
  const styles = loadFixtureStyles(root, ['theme.css']);
  assert.deepEqual([...styles.keys()], ['/src/theme.css']);
  assert.equal(styles.get('/src/theme.css').toString(), 'body{color:red}\n');
  for (const name of ['../secret.css', '/secret.css', 'a/b.css', 'a\\b.css',
    '%2e%2e.css', 'theme.css?x=1', 'theme.css#x', "bad'file.css", 'x\0.css', '', null]) {
    assert.throws(() => loadFixtureStyles(root, [name]), undefined, String(name));
  }
  assert.throws(() => loadFixtureStyles(root, ['theme.css', 'theme.css']), /Duplicate/);
});

test('rejects a CSS symlink outside src while retaining valid in-src imports', t => {
  const root = fixture(t);
  symlinkSync(join(root, 'secret.css'), join(root, 'src', 'escape.css'));
  assert.throws(() => loadFixtureStyles(root, ['escape.css']), /escapes/);
  symlinkSync(join(root, 'src', 'theme.css'), join(root, 'src', 'alias.css'));
  assert.equal(loadFixtureStyles(root, ['alias.css']).get('/src/alias.css').toString(),
    'body{color:red}\n');
});

test('HTTP handler serves fixed bytes after files and input maps change; traversal stays 404', async t => {
  const root = fixture(t);
  const styles = loadFixtureStyles(root, ['theme.css']);
  const javascript = Buffer.from('globalThis.fixtureLoaded=true;');
  const handler = fixtureRequestHandler({ html: '<!doctype html><p>fixture</p>', javascript, styles });
  // There can be no late filesystem read or mutable caller-owned response.
  styles.get('/src/theme.css').fill(120); styles.clear(); javascript.fill(120);
  rmSync(root, { recursive: true, force: true });
  const server = createServer(handler);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const get = path => new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port: server.address().port, path }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, type: res.headers['content-type'],
        body: Buffer.concat(chunks).toString() }));
    });
    req.on('error', reject); req.end();
  });
  assert.deepEqual(await get('/?squares&unit=kn'), {
    status: 200, type: 'text/html; charset=utf-8', body: '<!doctype html><p>fixture</p>',
  });
  assert.deepEqual(await get('/qa.js?v=1'), {
    status: 200, type: 'application/javascript', body: 'globalThis.fixtureLoaded=true;',
  });
  assert.deepEqual(await get('/src/theme.css?dark'), {
    status: 200, type: 'text/css', body: 'body{color:red}\n',
  });
  for (const path of ['/../secret.css', '/src/../secret.css', '/src/%2e%2e/secret.css',
    '/src/%2fsecret.css', '/src/%5csecret.css', '/src/theme.css/../secret.css',
    '/src/theme.css%00', '/src/theme.css#x', '//src/theme.css', '/qa.js/extra',
    '/__proto__', 'http://example.test/src/theme.css', '/missing']) {
    assert.deepEqual(await get(path), { status: 404, type: undefined, body: '' }, path);
  }
});

test('missing/non-string URLs and unregistered asset tables fail closed', () => {
  const handler = fixtureRequestHandler({ html: '', javascript: '', styles: new Map() });
  for (const url of [undefined, null, 2, {}]) {
    const response = { statusCode: 200, end() { this.ended = true; },
      setHeader() { assert.fail('Unexpected content header'); } };
    handler({ url }, response);
    assert.equal(response.statusCode, 404); assert.equal(response.ended, true);
  }
  for (const path of ['/', '/qa.js', '/src/../x.css', '/src/x.css?extra']) {
    assert.throws(() => fixtureRequestHandler({ html: '', javascript: '',
      styles: new Map([[path, Buffer.from('unregistered')]]) }), /Invalid/);
  }
});

test('esbuild JSON loader preserves hostile-looking strings, null and extreme fixture values as data', async () => {
  const { build } = await import('esbuild');
  const payload = {
    text: "';globalThis.executed=true;//\n\u2028\u2029</script><script>globalThis.executed=true</script>",
    missing: null, zero: 0, cold: -80, gust: 240,
    rows: [{ time: '2026-10-03T13:30:00.000Z', cloud: 60 }, { cloud: 35 }],
  };
  const plugin = fixtureJsonPlugin(payload);
  payload.cold = 999; // Snapshot of the original fixture, no later mutation.
  const result = await build({ stdin: {
    contents: "import fixture from 'mid-browser-fixture:data';globalThis.result=fixture;",
    loader: 'js',
  }, plugins: [plugin], bundle: true, format: 'iife', write: false, logLevel: 'silent' });
  const context = {};
  runInNewContext(result.outputFiles[0].text, context, { timeout: 1000 });
  assert.equal(context.executed, undefined);
  const actual = JSON.parse(JSON.stringify(context.result));
  assert.equal(actual.text, payload.text); assert.equal(actual.cold, -80);
  assert.equal(actual.zero, 0); assert.equal(actual.missing, null);
  assert.equal(actual.gust, 240); assert.deepEqual(actual.rows, payload.rows);
  assert.throws(() => fixtureJsonPlugin(undefined), /JSON data/);
  const cycle = {}; cycle.self = cycle;
  assert.throws(() => fixtureJsonPlugin(cycle));
});
