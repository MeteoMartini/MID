import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mergeFailureDiagnostic as diagnose} from './mid-merge-diagnostic.mjs';
test('provider workflow refusal preserves safe status and fixed reason, never raw content or retry',()=>{
 const raw='gh: refusing to allow a GitHub App to create or update workflow x without workflows permission (HTTP 403) secret=github_pat_private';
 assert.deepEqual(diagnose(raw),{schema:'mid.merge-failure-diagnostic.v1',httpStatus:403,reason:'WORKFLOW_PERMISSION',retryAuthorized:false});
 assert.ok(!JSON.stringify(diagnose(raw)).includes('github_pat'));
});
test('unknown and oversized diagnostic is not evidence of definite non-execution',()=>{for(const text of [null,'timeout Bearer secret','x'.repeat(8193)])assert.deepEqual(diagnose(text),{schema:'mid.merge-failure-diagnostic.v1',httpStatus:null,reason:'UNCONFIRMED',retryAuthorized:false})});
test('HTTP codes remain bounded and unexpected statuses cannot create reasons',()=>{for(const code of [401,403,404,405,409,422])assert.equal(diagnose('HTTP '+code).httpStatus,code);for(const code of [200,201,999])assert.equal(diagnose('HTTP '+code).httpStatus,null)});
test('published workflow mirrors request Workflows explicitly and retain one conditional merge PUT',()=>{
 const a=readFileSync(new URL('../../.github/workflows/agent-source-release.yml',import.meta.url),'utf8'),b=readFileSync(new URL('../../ci/github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 assert.equal(a,b);assert.ok(a.includes('permission-workflows: write'));assert.equal(a.match(/gh api --method PUT/g)?.length,1);assert.ok(a.includes('node tools/ci/mid-merge-diagnostic.mjs'));assert.ok(a.indexOf('node tools/ci/mid-source-claim.mjs')<a.indexOf('gh api --method PUT'));
});
