import {readRegularFileSync} from '../../../scripts/lib/regular-file.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';

// Diagnostic only. The exact released .598 installer and .599 installer share these blobs.
const workflowBlob = 'f19bca35799d1b7402153fccde7c0e74f6fbb18f';
const snapshotBlob = 'c520aa35638fcca3a5e2d3f89e6b332065bc2172';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

export function extractInstallerStep(workflow, name) {
  const lines = workflow.split('\n');
  const marker = '      - name: ' + name;
  const starts = lines.flatMap((line, i) => line === marker ? [i] : []);
  assert.equal(starts.length, 1, 'Expected exactly one installer step: ' + name);
  const start = starts[0];
  const end = lines.findIndex((line, i) => i > start && line.startsWith('      - name: '));
  assert.ok(end > start, 'Installer step boundary missing');
  const step = lines.slice(start + 1, end);
  const run = step.flatMap((line, i) => line === '        run: |' ? [i] : []);
  assert.equal(run.length, 1, 'Expected exactly one literal script');
  assert.ok(step.includes('        shell: bash'), 'Expected bash step');
  return step.slice(run[0] + 1).map(line => {
    if (!line.trim()) return '';
    assert.ok(line.startsWith('          '), 'Unexpected installer script indentation');
    return line.slice(10);
  }).join('\n');
}

function inventory(root, allowGit = false) {
  const result = new Map();
  const visit = (dir, prefix) => {
    for (const name of readdirSync(dir).sort()) {
      if (!prefix && name === '.git' && allowGit) continue;
      const relative = prefix + name, absolute = join(dir, name), stat = lstatSync(absolute);
      assert.ok(!stat.isSymbolicLink(), 'Unexpected link: ' + relative);
      if (stat.isDirectory()) visit(absolute, relative + '/');
      else {
        assert.ok(stat.isFile(), 'Unexpected file type: ' + relative);
        result.set(relative, {sha256:sha256(readRegularFileSync(absolute,{expected:stat})), executable:Boolean(stat.mode & 0o111)});
      }
    }
  };
  visit(root, '');
  return result;
}

function sameInventory(expected, actual) {
  assert.equal(actual.size, expected.size, 'Filesystem inventory count differs');
  for (const [path, entry] of expected) {
    assert.ok(actual.has(path), 'Missing filesystem path: ' + path);
    assert.deepEqual(actual.get(path), entry, 'Filesystem bytes/mode differ: ' + path);
  }
}

export function validateSnapshotManifest(meta, event, expected) {
  assert.equal(meta?.schema, 1);
  assert.equal(meta?.event, event);
  assert.match(meta?.archiveSha256, /^[a-f0-9]{64}$/);
  assert.ok(meta.files && typeof meta.files === 'object' && !Array.isArray(meta.files));
  assert.equal(Object.keys(meta.files).length, expected.size, 'Snapshot inventory count differs');
  for (const [path, entry] of expected) {
    assert.ok(Object.hasOwn(meta.files, path), 'Missing snapshot path: ' + path);
    assert.equal(meta.files[path], entry.sha256, 'Snapshot file digest differs: ' + path);
  }
}

export function runTransportShadow({repoDir, historical, sourceScript, run, afterTransport}) {
  const work = mkdtempSync(join(tmpdir(), 'mid-git-native-q2a-'));
  try {
    const {merge, package:pkg, paths} = historical;
    const workflow = '.github/workflows/install-mid.yml', snapshot = 'tools/ci/release-snapshot.mjs';
    for (const ref of [merge, pkg]) {
      assert.equal(run('git', ['rev-parse', ref + ':' + workflow], repoDir).trim(), workflowBlob);
      assert.equal(run('git', ['rev-parse', ref + ':' + snapshot], repoDir).trim(), snapshotBlob);
    }
    const text = run('git', ['show', merge + ':' + workflow], repoDir);
    const names = ['Release-ZIP sicher entpacken', 'Alte MID-Version vollständig ersetzen'];
    const scripts = names.map(name => extractInstallerStep(text, name));
    assert.equal(scripts.join('\n').split('/tmp/mid-new').length - 1, 3);
    const expanded = join(work, 'expanded');
    assert.match(expanded, /^\/[A-Za-z0-9_./-]+$/); // literal substitution into exact historical bash
    const direct = join(work, 'direct'); mkdirSync(direct);
    const py = 'import sys; sys.path.insert(0, sys.argv[1]); from git_tree_source import materialize; materialize(sys.argv[2], sys.argv[3], sys.argv[4])';
    run('python3', ['-B', '-c', py, dirname(sourceScript), repoDir, merge, direct], undefined, 60000);
    // This is the disposable historical fetch repository, never the active PR checkout.
    run('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'core.autocrlf=false', 'checkout', '--detach', pkg], repoDir, 60000);
    assert.equal(run('git', ['rev-parse','HEAD'], repoDir).trim(), pkg);
    for (const script of scripts) run('bash', ['-c', script.replaceAll('/tmp/mid-new', expanded)], repoDir, 60000);
    const expected = inventory(direct);
    assert.equal(expected.size, paths);
    sameInventory(expected, inventory(repoDir, true));
    const snapshots = [];
    for (const [name, root, event] of [['legacy', repoDir, pkg], ['direct', direct, merge]]) {
      const packed = join(work, name + '-pack'), restored = join(work, name + '-restore');
      mkdirSync(restored);
      writeFileSync(join(restored, 'stale-shadow-file'), 'must be removed');
      const tool = join(root, snapshot);
      run('node', [tool, 'pack', packed], root, 60000, {GITHUB_SHA:event});
      const bytes = readFileSync(join(packed, 'manifest.json')), meta = JSON.parse(bytes);
      const manifestSha256 = sha256(bytes);
      validateSnapshotManifest(meta, event, expected);
      assert.equal(sha256(readFileSync(join(packed,'release.tar.gz'))), meta.archiveSha256);
      // A stale event must be rejected before the restored tree may be consumed.
      assert.throws(() => run('node', [tool, 'restore', packed], restored, 60000,
        {GITHUB_SHA:event === merge ? pkg : merge, MID_SNAPSHOT_SHA:manifestSha256}), /Snapshot event\/archive mismatch/);
      assert.equal(readFileSync(join(restored, 'stale-shadow-file'), 'utf8'), 'must be removed');
      run('node', [tool, 'restore', packed], restored, 60000, {GITHUB_SHA:event, MID_SNAPSHOT_SHA:manifestSha256});
      sameInventory(expected, inventory(restored));
      snapshots.push({transport:name, event, manifestSha256, archiveSha256:meta.archiveSha256});
    }
    const build = afterTransport?.({repoDir,direct,work,historical,run});
    return {build,schema:'mid.git-native-installer-transport-shadow.v1', diagnosticOnly:true, releaseAuthorized:false,
      reuseAuthorized:false, signatureVerified:false, workflowBlob, snapshotBlob, paths:expected.size,
      installerPreparedParity:true, snapshotRestoredParity:true, staleEventRejected:true, snapshots,
      limitations:['Exact historical extract/rsync/diff scripts with isolated temp path; no production installer job.',
        'Snapshot manifests bind distinct event SHAs; compressed byte identity is not required.',
        'No version sync, npm install/build, signature, artifact upload, gate or deployment verified.']};
  } finally { rmSync(work, {recursive:true, force:true}); }
}
