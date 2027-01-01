import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {regressionSuite} from './regression-suite.mjs';
import {REGRESSION_CORE_SUBSHARDS,REGRESSION_CORE_PLACES,REGRESSION_SHARD_NAMES,regressionCoreShard,regressionCoreSubshards,regressionShard,regressionShardPlan} from './regression-shards.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file='scripts/test-core-regression-isolated-matrix-0985354.mjs';
const [canonical,active,baselineRaw,packageRaw]=await Promise.all([
 readFile(path.join(root,'ci/github/workflows/chatgpt-pr-gate.yml'),'utf8'),
 readFile(path.join(root,'.github/workflows/chatgpt-pr-gate.yml'),'utf8'),
 readFile(path.join(root,'MID_BASELINE.json'),'utf8'),
 readFile(path.join(root,'package.json'),'utf8'),
]);
const baseline=JSON.parse(baselineRaw),pkg=JSON.parse(packageRaw);
assert.equal(pkg.version,baseline.releaseVersion);
for(const key of ['regressionTests','requiredRegressionTests'])assert.ok(baseline[key].includes(file),`New matrix invariant absent from ${key}`);
assert.equal(canonical,active,'Active and canonical Source PR workflows must be byte-identical.');
assert.deepEqual(REGRESSION_CORE_SUBSHARDS,['core-1/4','core-2/4','core-3/4','core-4/4']);
const tests=await regressionSuite(root),plan=await regressionShardPlan(root),full=await regressionShard(root,'core');
assert.deepEqual(full,plan.shards.core,'Original core alias remains complete.');
const parts=regressionCoreSubshards(full);
const actual=(await Promise.all(REGRESSION_CORE_SUBSHARDS.map(name=>regressionShard(root,name)))).flat();
const keys=new Set(actual);
assert.equal(actual.length,full.length,'All core tests must execute once across independent CI jobs.');
assert.equal(keys.size,full.length,'No test may be executed by two Core jobs.');
assert.deepEqual([...keys].sort(),[...full].sort(),'Missing core tests are a release blocker.');
assert.equal(actual.filter(name=>name==='test-core-regression-isolated-matrix-0985354.mjs').length,1);
// Membership depends only on a test's own name. Compare with an independent
// calculation, then prove that inventory changes never move another test.
const places=Object.entries(REGRESSION_CORE_PLACES);
for(const [name,shard] of places){
 assert.ok(full.includes(name),'Measured place for a missing test: '+name);
 assert.ok(REGRESSION_CORE_SUBSHARDS.includes(shard),'Unknown Core job: '+shard);
}
assert.equal(regressionCoreShard('test-local-site-profile-apple-widgets-0870.mjs'),'core-4/4','The A/B Swift host admits the widget regression only in core-4/4');
const expectedShard=name=>REGRESSION_CORE_PLACES[name]??'core-'+(Number.parseInt(createHash('sha256').update(name).digest('hex').slice(0,8),16)%4+1)+'/4';
for(const name of REGRESSION_CORE_SUBSHARDS){
 assert.deepEqual(parts[name],full.filter(test=>expectedShard(test)===name).sort(),'Shard membership or deterministic execution order drift: '+name);
 assert.ok(parts[name].length>0,`Core subshard empty: ${name}`);
}
const shardOf=partition=>new Map(Object.entries(partition).flatMap(([shard,names])=>names.map(name=>[name,shard])));
const before=shardOf(parts),unplaced=full.filter(name=>!Object.hasOwn(REGRESSION_CORE_PLACES,name));
for(const changed of [full.filter(name=>!unplaced.slice(0,7).includes(name)),['test-000-new.mjs',...full],[...full,'test-zzz-new.mjs']]){
 const after=shardOf(regressionCoreSubshards(changed));
 assert.equal(after.size,changed.length,'Every remaining or added test keeps exactly one Core job');
 for(const [name,shard] of after)if(before.has(name))assert.equal(shard,before.get(name),'Inventory change moved an unrelated test: '+name);
}
assert.throws(()=>regressionCoreSubshards(full.filter(name=>name!==places[0][0])),/unknown tests/,'A retired test must also release its measured place');
assert.equal(regressionCoreShard(places[0][0]),places[0][1]);
// New scientific programs run through existing required wrappers. Keep the
// promoted planner and its top-level inventory unchanged; the static imports
// execute the complete programs and propagate every failure to the same shard.
const ts=createRequire(import.meta.url)('typescript-strada');
function mandatoryStaticImport(source,target){
 const ast=ts.createSourceFile('required-regression.mjs',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 if(ast.parseDiagnostics.length)return false;
 const imports=ast.statements.filter(node=>ts.isImportDeclaration(node)&&ts.isStringLiteral(node.moduleSpecifier)&&node.moduleSpecifier.text===target);
 return imports.length===1&&!imports[0].importClause;
}
const requiredPrograms=[
 ['test-current-shortterm-temperature-consistency-095340.mjs','verify-current-utci-caller-admission.mjs'],
 ['test-openmeteo-update-audit-09540.mjs','verify-current-utci-query-contract.mjs'],
 ['test-cockpit-shortterm-insight-09171.mjs','verify-shortterm-utci-provenance.mjs'],
];
for(const [wrapper,program] of requiredPrograms){
 assert.equal(actual.filter(name=>name===wrapper).length,1,'The established scientific wrapper remains mandatory exactly once: '+wrapper);
 assert.ok(!tests.includes(program),'Verifier must not become a second top-level regression: '+program);
 const source=await readFile(path.join(root,'scripts',wrapper),'utf8'),target='./'+program,statement="import '"+target+"';";
 assert.ok(mandatoryStaticImport(source,target),'Complete scientific verifier requires one unconditional static import: '+program);
 for(const mutation of [
  source.replace(statement,''),
  source.replace(statement,'/* '+statement+' */'),
  source.replace(statement,'if(false){ await import('+JSON.stringify(target)+'); }'),
  source.replace(statement,'function deferred(){ return import('+JSON.stringify(target)+'); }'),
  source.replace(statement,statement+'\n'+statement),
  source.replace(statement,"import './unused-verifier.mjs';"),
 ]){
  assert.notEqual(mutation,source,'Effective mandatory-caller mutation required');
  assert.equal(mandatoryStaticImport(mutation,target),false,'Missing, commented, conditional, deferred, duplicate or redirected verification must fail closed: '+program);
 }
}
await assert.rejects(regressionShard(root,'core-0/4'),/Unknown MID regression shard/);
await assert.rejects(regressionShard(root,'core-5/4'),/Unknown MID regression shard/);
await assert.rejects(regressionShard(root,'core-1/3'),/Unknown MID regression shard/);
const allAssigned=[...actual,...REGRESSION_SHARD_NAMES.filter(name=>name!=='core').flatMap(name=>plan.shards[name])];
assert.equal(allAssigned.length,tests.length,'Core+Heavy coverage must preserve every test.');
assert.deepEqual(new Set(allAssigned),new Set(tests));
const source=canonical.split('  source_core:')[1].split('  core_regressions:')[0];
const core=canonical.split('  core_regressions:')[1].split('  heavy_regressions:')[0];
const heavy=canonical.split('  heavy_regressions:')[1].split('  ruc27_qualification:')[0];
const release=canonical.split('  validate_source:')[1];
for(const token of ['npm run audit:dependencies','npm run audit:all','python tools/ruc/test_fetch_resilience.py','npm run build','node --check worker/metar-proxy.js','cap copy ios','Server-seitige Release-Paketierung vorprüfen'])assert.ok(source.includes(token),`Source preflight lost: ${token}`);
assert.ok(!source.includes('MID_REGRESSION_SHARD=core npm run test:regressions'),'Monolithic regression step must no longer monopolize Source Core timeout.');
for(const name of REGRESSION_CORE_SUBSHARDS)assert.equal(core.split('shard: '+name).length,2,'Exactly one matrix job per Core subset: '+name);
const exactTimingUpload="      - name: Laufzeitbericht ohne Freigabewirkung speichern\n        if: always()\n        continue-on-error: true\n        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2\n        with:\n          name: mid-timings-core-shard-${{ strategy.job-index }}-${{ github.run_id }}-${{ github.run_attempt }}\n          path: ${{ runner.temp }}/mid-regression-*/timings.json\n          if-no-files-found: warn\n          retention-days: 7\n          include-hidden-files: false";
function coreMatrixFailClosed(text){
 const parts=text.split(exactTimingUpload);
 return parts.length===2&&parts[1].trim()===''&&!parts[0].includes('continue-on-error')&&parts[0].includes('fail-fast: false');
}
assert.ok(coreMatrixFailClosed(core),'Core matrix must be fail-closed and run every part; only the terminal diagnostic upload may soft-fail.');
const softFailMutations=[
 core.replace('    timeout-minutes: 20\n','    timeout-minutes: 20\n    continue-on-error: true\n'),
 core.replace('      - name: Disjunkten Core-Regressionsteil vollständig ausführen\n','      - name: Disjunkten Core-Regressionsteil vollständig ausführen\n        continue-on-error: true\n'),
 core.replace('        if: always()','        if: success()'),
 core.replace('/mid-regression-*/timings.json','/**/*'),
 core+'      - name: Extra\n        run: exit 0\n',
 core.replace('fail-fast: false','fail-fast: true')
];
for(const candidate of softFailMutations){assert.notEqual(candidate,core,'Effective mutation required');assert.equal(coreMatrixFailClosed(candidate),false,'Mandatory matrix or diagnostic boundary weakened');}
for(const token of ['npm ci','npm run build','tools/ruc/requirements-pages.txt','MID_REGRESSION_SHARD: ${{ matrix.shard }}','npm run test:regressions','timeout-minutes: 13'])assert.ok(core.includes(token),`Core matrix lost execution/provenance: ${token}`);
assert.ok(heavy.includes('heavy-mountain-visual')&&heavy.includes('heavy-unified-map')&&heavy.includes('heavy-browser-state'),'Existing heavy matrix must stay mandatory.');
for(const token of ['- source_core','- core_regressions','- heavy_regressions','CORE_MATRIX_RESULT: ${{ needs.core_regressions.result }}','CORE_MATRIX_RESULT" != success','HEAVY_RESULT" != success','always()'])assert.ok(release.includes(token),`Gate would allow incomplete source regression matrix: ${token}`);
assert.ok(!release.includes('continue-on-error'),'Release must never ignore a failed required source job.');
console.log(`MID ${pkg.version}: ${full.length} Core regressions in four lossless isolated shards; ${tests.length} full inventory covered, all source/heavy/installer gates retained.`);
