import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, symlinkSync, linkSync, statSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readRegularFile, readRegularFileSync } from './regular-file.mjs';

for (const read of [readRegularFileSync, readRegularFile]) {
  test(read.name + ' binds type, byte limit and prior identity to the opened file', async t => {
    const dir = mkdtempSync(join(tmpdir(), 'mid-file-read-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const file = join(dir, 'file'), alias = join(dir, 'alias');
    writeFileSync(file, 'original');
    assert.equal((await read(file, { max: 8 })).toString(), 'original');
    const rejects = async (path, options) => assert.rejects(async () => read(path, options));
    await rejects(file, { max: 7 });
    await rejects(dir);
    symlinkSync(file, alias); await rejects(alias);
    rmSync(alias); linkSync(file, alias);
    await rejects(file, { singleLink: true }); rmSync(alias);
    const before = statSync(file);
    renameSync(file, alias); writeFileSync(file, 'replaced');
    await rejects(file, { expected: before });
    assert.equal((await read(alias, { expected: statSync(alias) })).toString(), 'original');
    writeFileSync(file, ''); assert.equal((await read(file, { max: 0 })).length, 0);
    await rejects(file, { max: -1 });
  });
}
