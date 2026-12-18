import { it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

it('runs the complete Copilot preflight decision and CLI regression suite', () => {
  const suite = fileURLToPath(new URL('../../tools/agents/copilot-preflight.test.mjs', import.meta.url));
  const run = spawnSync(process.execPath, ['--test', suite], {
    encoding: 'utf8',
    timeout: 15_000,
    maxBuffer: 1024 * 1024,
  });
  expect(run.error).toBeUndefined();
  expect(run.signal).toBeNull();
  expect(run.status, run.stdout + run.stderr).toBe(0);
}, 20_000);
