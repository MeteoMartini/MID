import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {regressionSuite} from './regression-suite.mjs';
import {regressionShardPlan,regressionCoreSubshards} from './regression-shards.mjs';
import {mapBrowserRunPlan,mapBrowserCases,mapBrowserMemoryProbe} from './map-browser-shards.mjs';

const root=new URL('../',import.meta.url),read=p=>readFile(new URL(p,root),'utf8');
const canonical=await read('ci/github/workflows/mid-code-revision.yml');
assert.equal(canonical,await read('.github/workflows/mid-code-revision.yml'),'Source and active revision workflows must remain exactly identical');
assert.doesNotMatch(canonical,/^  install:\s*$/m,'Obsoleter Revision-Installerjob darf nicht zurückkehren');
assert.doesNotMatch(canonical,/^          - install\s*$/m,'Veralteter task=install-Dispatch muss dauerhaft entfallen');
assert.doesNotMatch(canonical,/git push origin HEAD:(?:main|mid-stable)/,'Revision darf geschützte Release-Branches nie direkt beschreiben');
const matrix=canonical.split('  revision_regressions:')[1]?.split('  ci:')[0];
const resolver=canonical.split('  revision_source:')[1]?.split('  revision_regressions:')[0];
const ci=canonical.split('  ci:')[1]?.split('  nightly:')[0];
const nightly=canonical.split('  nightly:')[1]?.split('  health:')[0];
assert.ok(matrix&&resolver&&ci&&nightly,'All mandatory revision stages must exist');
const expected=['core-1/4','core-2/4','core-3/4','core-4/4','heavy-browser-state','heavy-native-map','heavy-mountain-visual','heavy-unified-map@1/3','heavy-unified-map@2/3','heavy-unified-map@3/3'];
const actual=[...matrix.matchAll(/^\s+- \{shard: '([^']+)', map_group: '([^']*)'\}$/gm)].map(m=>m[1]+(m[2]?'@'+m[2]:''));
assert.deepEqual(actual,expected,'Exactly 4 separate Core shards, 3 Heavy specials and 3 split map groups must be required');
assert.match(matrix,/fail-fast: false/,'Failing a shard must not cancel untested mandatory cases');
assert.deepEqual(matrix.match(/max-parallel: \d+/g),['max-parallel: 5'],'The post-promotion audit must leave runners for the successor source gate and still run every shard');
assert.doesNotMatch(matrix,/continue-on-error:/,'No weakened or best-effort shard');
assert.match(matrix,/MID_REGRESSION_SHARD: \$\{\{ matrix\.shard \}\}/);
assert.match(matrix,/MID_MAP_QA_SHARD: \$\{\{ matrix\.map_group \}\}/);
assert.match(matrix,/ref: \$\{\{ needs\.revision_source\.outputs\.sha \}\}/);
assert.match(matrix,/run: npm run build/);
assert.match(matrix,/run: npm run test:regressions/);
assert.match(matrix,/run: node scripts\/test-regression-sharding-0985171\.mjs/);
assert.match(matrix,/node scripts\/prepare-browser-runtimes\.mjs/);
assert.match(matrix,/npm ci --no-audit --no-fund --prefer-offline --legacy-peer-deps/);
assert.match(matrix,/permissions:\n\s+contents: read/);
assert.doesNotMatch(matrix,/secrets\.|contents: write|actions: write|id-token: write|MID_RELEASE_APP_PRIVATE_KEY/);
assert.match(resolver,/if \[ "\$GITHUB_EVENT_NAME" = pull_request \]/);
assert.match(resolver,/git\/ref\/heads\/mid-stable/);
assert.doesNotMatch(resolver,/git\/ref\/heads\/main/,'Read-only Stable audits must not depend on unreleased Main');
assert.doesNotMatch(resolver,/test "\$stable" = "\$main"/,'Release drift admission belongs to the release chain');
assert.match(resolver,/test "\$GITHUB_SHA" = "\$stable"/);
assert.match(resolver,/echo "sha=\$sha" >> "\$GITHUB_OUTPUT"/);
for(const section of [ci,nightly]){
 assert.match(section,/needs: \[revision_source, revision_regressions\]/);
 assert.match(section,/always\(\) &&/,'Failed dependent regression jobs must be visibly rejected, not silently skip the final checks');
 assert.match(section,/SOURCE_RESULT: \$\{\{ needs\.revision_source\.result \}\}/);
 assert.match(section,/MATRIX_RESULT: \$\{\{ needs\.revision_regressions\.result \}\}/);
 assert.match(section,/test "\$SOURCE_RESULT" = success && test "\$MATRIX_RESULT" = success/);
 assert.match(section,/run: \|[\s\S]{0,240}npm run build/,'Final stage still performs independent production build');
 assert.doesNotMatch(section,/run: npm run verify/,'No second sequential 1056-test execution after mandatory matrix');
}
assert.match(nightly,/steps\.verify\.outcome != 'success'/,'Nightly must report a failed matrix as a real failure');
assert.match(ci,/run: npm run audit:dependencies/);
assert.match(nightly,/run: npm run audit:all/);

// Execute the actual workflow shell with an isolated gh stub. No network,
// credentials, Git refs or production writes are involved in these fixtures.
const pinScript=resolver.split('        run: |\n')[1]?.split('\n').filter(line=>line.trim()).map(line=>{
 assert.ok(line.startsWith('          '),'Unexpected revision shell indentation');
 return line.slice(10);
}).join('\n');
assert.ok(pinScript,'Missing executable revision source binding');
const fixture=await mkdtemp(path.join(tmpdir(),'mid-revision-source-'));
try{
 const bin=path.join(fixture,'bin');await mkdir(bin);
 const gh=path.join(bin,'gh');
 await writeFile(gh,[
  '#!/bin/sh',
  'printf "%s\\n" "$*" >> "$MID_REVISION_TEST_CALLS"',
  '[ "$*" = "api repos/MeteoMartini/MID/git/ref/heads/mid-stable --jq .object.sha" ] || exit 23',
  '[ "$MID_REVISION_TEST_API_FAILURE" = 0 ] || exit 24',
  'printf "%s\\n" "$MID_REVISION_TEST_STABLE"',
  ''
 ].join('\n'),{mode:0o700});
 const stable='a'.repeat(40),other='b'.repeat(40);
 let serial=0;
 async function checkPin({event,stableSha=stable,eventSha=other,apiFailure=false,expected=stable}){
  const n=serial++,output=path.join(fixture,'output-'+n),calls=path.join(fixture,'calls-'+n);
  await writeFile(output,'');await writeFile(calls,'');
  const env={...process.env,PATH:bin+path.delimiter+process.env.PATH,
   GITHUB_EVENT_NAME:event,GITHUB_SHA:eventSha,GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_OUTPUT:output,
   GH_TOKEN:'fixture-no-credential',MID_REVISION_TEST_CALLS:calls,
   MID_REVISION_TEST_STABLE:stableSha,MID_REVISION_TEST_API_FAILURE:apiFailure?'1':'0'};
  const run=()=>execFileSync('bash',['-e','-o','pipefail','-c',pinScript],{env,stdio:'pipe',timeout:5000});
  if(expected===null)assert.throws(run,'Unsafe source accepted for '+event);
  else{run();assert.equal(await readFile(output,'utf8'),'sha='+expected+'\n');}
  if(expected===null)assert.equal(await readFile(output,'utf8'),'','Failed pin must emit no success output');
  const observed=(await readFile(calls,'utf8')).trim().split('\n').filter(Boolean);
  assert.deepEqual(observed,event==='pull_request'?[]:['api repos/MeteoMartini/MID/git/ref/heads/mid-stable --jq .object.sha']);
 }
 // Main differs from Stable throughout; the stub rejects every Main request.
 await checkPin({event:'schedule'});
 await checkPin({event:'workflow_dispatch'});
 await checkPin({event:'push',eventSha:stable});
 await checkPin({event:'push',eventSha:other,expected:null});
 await checkPin({event:'pull_request',eventSha:other,expected:other});
 await checkPin({event:'pull_request',eventSha:'invalid',expected:null});
 await checkPin({event:'schedule',stableSha:'',expected:null});
 await checkPin({event:'schedule',stableSha:'invalid',expected:null});
 await checkPin({event:'schedule',stableSha:stable+'\n'+other,expected:null});
 await checkPin({event:'schedule',apiFailure:true,expected:null});
 console.log('MID revision source: 10 actual shell fixtures; released Stable independent of Main; stale/invalid/API-failed identities rejected.');
}finally{await rm(fixture,{recursive:true,force:true});}

const all=await regressionSuite(new URL('../',import.meta.url).pathname);
const plan=await regressionShardPlan(new URL('../',import.meta.url).pathname);
const cores=regressionCoreSubshards(plan.shards.core);
const assigned=[...Object.values(cores).flat(),...['heavy-browser-state','heavy-native-map','heavy-mountain-visual','heavy-unified-map'].flatMap(k=>plan.shards[k])];
assert.equal(assigned.length,all.length);
assert.equal(new Set(assigned).size,all.length);
assert.deepEqual(new Set(assigned),new Set(all));
for(const name of ['core-1/4','core-2/4','core-3/4','core-4/4'])assert.ok(cores[name].length>0);
const mapCases=mapBrowserRunPlan().flatMap(group=>mapBrowserCases(group));
assert.equal(mapCases.length,24);
assert.equal(new Set(mapCases.map(v=>JSON.stringify(v))).size,24);
assert.equal(mapBrowserMemoryProbe('1/3'),true);
assert.equal(mapBrowserMemoryProbe('2/3'),false);
assert.equal(mapBrowserMemoryProbe('3/3'),false);
assert.throws(()=>mapBrowserRunPlan('4/3'));
console.log('MID revision matrix: 10 SHA-identical jobs; all regression files and 24 browser cases exactly covered; strict CI/nightly gates remain.');
