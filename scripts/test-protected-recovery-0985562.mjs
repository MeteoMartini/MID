// Mandatory regression entry: semantic controller counterexamples, no credentials.
await import('../tools/recovery/controller.test.mjs');

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('GitHub runner context is confined to step scopes, never job-level env',async()=>{
 const w=await readFile(new URL('../ci/github/workflows/release-train-preflight.yml',import.meta.url),'utf8');
 for(const body of w.split(/^  [a-z_]+:\n/m).slice(1))assert.doesNotMatch(body.split('    steps:')[0],/runner\./);
 assert.match(w,/MID_RECOVERY_PHASE: execute\n          MID_RECOVERY_RESULT: \$\{\{ runner.temp \}\}/);
});
