import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {expect, test} from 'vitest';

test('RUC original-data scope, malformed inventories and exact merge identities', () => {
  const script = fileURLToPath(new URL('../../tools/ci/ruc-source-admission-classifier.test.mjs', import.meta.url));
  expect(() => execFileSync(process.execPath, ['--test', script], {timeout: 30000, stdio: 'pipe'})).not.toThrow();
});
