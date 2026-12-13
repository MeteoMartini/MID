import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {regressionSuite} from './regression-suite.mjs';
import {mapBrowserCases,mapBrowserRunPlan,mapBrowserMemoryProbe,mapBrowserCaseConcurrency,mapBrowserSurroundingsCases} from './map-browser-shards.mjs';
import {REGRESSION_HEAVY_SHARDS,REGRESSION_SHARD_NAMES,regressionShardPlan} from './regression-shards.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const tests=await regressionSuite(root),plan=await regressionShardPlan(root),assigned=REGRESSION_SHARD_NAMES.flatMap(name=>plan.shards[name]);
assert.equal(assigned.length,tests.length,'Shard-Summe muss exakt dem vollständigen Regressionsinventar entsprechen.');
assert.equal(new Set(assigned).size,tests.length,'Kein Regressionstest darf in zwei Shards liegen.');
assert.deepEqual(new Set(assigned),new Set(tests),'Kein Regressionstest darf durch Sharding fehlen.');
const mapKey=row=>`${row.width}:${row.theme}:${row.design}`;
const fullMap=mapBrowserCases(),groups=['1/3','2/3','3/3'],partition=groups.flatMap(mapBrowserCases);
assert.equal(fullMap.length,24,'6 Breiten, zwei Themes und zwei Designs bleiben verpflichtend.');
assert.equal(partition.length,24,'Kein Karten-Browserfall darf beim Laufzeit-Balancing entfallen.');
assert.equal(new Set(partition.map(mapKey)).size,24,'Alle Browserfälle müssen genau einem Job zugeordnet sein.');
assert.deepEqual(new Set(partition.map(mapKey)),new Set(fullMap.map(mapKey)),'Vollständige Browsermatrix muss erhalten bleiben.');
assert.deepEqual(groups.map(group=>mapBrowserCases(group).length),[10,10,4],'10/10/4-Gruppierung auf Basis originaler CI-Laufzeiten bleibt verbindlich.');
assert.deepEqual(mapBrowserRunPlan(),groups,'Alle drei Pflichtgruppen bleiben aktiv.');
assert.equal(mapBrowserMemoryProbe('1/3'),true,'20 Reload-/GC-Memory-Zyklen bleiben zwingend vorhanden.');
for(const group of ['2/3','3/3'])assert.equal(mapBrowserMemoryProbe(group),false,'Memory-Probe darf nicht doppelt laufen.');
assert.equal(groups.filter(group=>mapBrowserMemoryProbe(group)).length,1,'Exactly one full 20-cycle memory probe, never omitted or duplicated');
for(const [width,theme,design,from,to] of [[1440,'light','classic','2/3','3/3'],[844,'dark','classic','1/3','2/3'],[1024,'dark','classic','1/3','2/3'],[1024,'light','classic','3/3','2/3'],[1440,'dark','classic','3/3','2/3'],[1440,'dark','next','3/3','1/3'],[844,'dark','next','1/3','2/3'],[412,'dark','next','3/3','1/3'],[412,'dark','classic','3/3','1/3']]){
 const match=row=>row.width===width&&row.theme===theme&&row.design===design;
 assert.ok(!mapBrowserCases(from).some(match),'Moved complete case must not stay on overloaded source shard: '+width+'/'+theme+'/'+design);
 assert.equal(mapBrowserCases(to).filter(match).length,1,'Moved complete case must be tested once at destination: '+width+'/'+theme+'/'+design);
}
for(const width of [320,390,412,844,1024,1440])assert.equal(mapBrowserCaseConcurrency(width),width>=1024?1:2,'Existing GPU concurrency contract');
const surroundings=groups.flatMap(group=>mapBrowserSurroundingsCases(mapBrowserCases(group)));
const expectedSurroundings=fullMap.filter(row=>row.design==='next'&&row.width<1024);
assert.equal(surroundings.length,expectedSurroundings.length);
assert.deepEqual(new Set(surroundings.map(mapKey)),new Set(expectedSurroundings.map(mapKey)),'Every mobile/tablet surroundings theme exactly once');
for(const design of ['next','classic'])assert.equal(mapBrowserCases('3/3').filter(row=>row.width===412&&row.theme==='light'&&row.design===design).length,1,'Retain 412 light pair in group 3');
const movedCase={width:1024,theme:'light',design:'next'};
assert.ok(mapBrowserCases('1/3').some(row=>mapKey(row)===mapKey(movedCase)),'Full 1024px light next must remain in qualified 1/3');
assert.ok(!mapBrowserCases('2/3').some(row=>mapKey(row)===mapKey(movedCase)),'Donor 2/3 may not repeat transferred case');

assert.deepEqual(REGRESSION_HEAVY_SHARDS['heavy-browser-state'],['test-favorite-selection-browser-0985189.mjs','test-forecast-display-persistence-0985166.mjs','test-fourteen-css-lazy-0985339.mjs','test-ensemble-plot-browser-0952.mjs','test-shortterm-utci-browser.mjs'],'Real Recharts and full ShortTerm UTCI QA must run exactly once in existing mandatory browser-state shard, never bypassed or duplicated');
assert.deepEqual(REGRESSION_HEAVY_SHARDS['heavy-native-map'],['test-adaptive-native-maps-0985141.mjs']);
assert.deepEqual(REGRESSION_HEAVY_SHARDS['heavy-unified-map'],['test-unified-map-layers-0985167.mjs','test-geosphere-inca-nowcast.mjs']);
assert.deepEqual(REGRESSION_HEAVY_SHARDS['heavy-mountain-visual'],['test-mountain-visual-acceptance-18213.mjs']);
for(const name of Object.values(REGRESSION_HEAVY_SHARDS).flat())assert.ok(!plan.shards.core.includes(name),name+' darf nicht zusätzlich im Core-Shard laufen.');

const [canonical,active]=await Promise.all([
 readFile(path.join(root,'ci/github/workflows/chatgpt-pr-gate.yml'),'utf8'),
 readFile(path.join(root,'.github/workflows/chatgpt-pr-gate.yml'),'utf8')
]);
assert.equal(canonical,active,'Kanonischer und aktiver Source-Gate-Workflow müssen bytegleich sein.');
// The full existing ShortTerm browser matrix gains one real mandatory caller.
// Browser assertions still execute natively; this contract protects discovery and
// the narrow seven-file evidence boundary, not a simulated rendering result.
const shorttermWrapper=await readFile(path.join(root,'scripts/test-shortterm-utci-browser.mjs'),'utf8');
assert.equal((shorttermWrapper.match(/^import ['"]\.\/verify-shortterm-utci-browser\.mjs['"];$/gm)||[]).length,1,'The wrapper must statically import the complete original verifier exactly once.');
const shorttermArtifacts=[
 'results.json',
 'shortterm-390-dark-next-utci.png',
 'shortterm-390-dark-next-provider.png',
 'shortterm-390-dark-next-missing.png',
 'shortterm-1024-light-classic-utci.png',
 'shortterm-1024-light-classic-provider.png',
 'shortterm-1024-light-classic-missing.png',
];
for(const name of shorttermArtifacts)assert.ok(shorttermWrapper.includes(" '"+name+"',"),'Wrapper must require each original output: '+name);
const abCanonical=await readFile(path.join(root,'ci/github/workflows/build-parity-qualification.yml'),'utf8');
assert.equal(abCanonical,await readFile(path.join(root,'.github/workflows/build-parity-qualification.yml'),'utf8'),'A/B workflow mirrors must remain byte-identical.');
function shorttermArtifactStep(phase){
 const condition=phase==='source'?"matrix.shard == 'heavy-browser-state'":"matrix.slot == 'browser-state'";
 const artifact=phase==='source'?'mid-shortterm-utci-source-${{ github.run_id }}-${{ github.run_attempt }}':'mid-shortterm-utci-ab-${{ github.run_id }}-${{ github.run_attempt }}-${{ matrix.arm }}';
 return [
  '      - name: ShortTerm-UTCI-Browserbelege des exakten Versuchs sichern',
  '        if: ${{ always() && '+condition+' }}',
  '        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2',
  '        with:',
  '          name: '+artifact,
  '          path: |',
  ...shorttermArtifacts.map(name=>'            artifacts/shortterm-utci-browser/'+name),
  '          if-no-files-found: error',
  '          retention-days: 7',
  '          include-hidden-files: false',
 ].join('\n');
}
function exactShorttermArtifactStep(workflow,phase){
 const job=phase==='source'?'heavy_regressions':'ab_regression',jobs=workflow.split('\n  '+job+':\n');
 if(jobs.length!==2)return false;
 const body=jobs[1].split(/\n(?=  [a-z][a-z0-9_]*:)/)[0];
 const marker='      - name: ShortTerm-UTCI-Browserbelege des exakten Versuchs sichern',parts=workflow.split(marker);
 const execution=body.indexOf('        run: npm run test:regressions');
 return execution>=0&&body.indexOf(marker)>execution&&parts.length===2&&(marker+parts[1].split(/\n(?= {0,6}\S)/)[0]).trimEnd()===shorttermArtifactStep(phase);
}
for(const [phase,workflow] of [['source',canonical],['ab',abCanonical]]){
 assert.ok(exactShorttermArtifactStep(workflow,phase),'Only the exact original ShortTerm artifacts may be uploaded once in the native browser job.');
 const block=shorttermArtifactStep(phase);
 for(const mutation of [
  block.replace('always() && ','always() || '),
  block.replace('          if-no-files-found: error','          if-no-files-found: warn'),
  block.replace('          include-hidden-files: false','          include-hidden-files: true'),
  block.replace('            artifacts/shortterm-utci-browser/results.json','            artifacts/**'),
  block.replace('        uses: actions/upload-artifact@','        continue-on-error: true\n        uses: actions/upload-artifact@'),
  block.replace('mid-shortterm-utci-','mid-build-ab-'),
  block.replace('          retention-days: 7','          retention-days: 8'),
 ]){
  assert.notEqual(mutation,block,'Effective artifact-boundary mutation required');
  assert.equal(exactShorttermArtifactStep(workflow.replace(block,mutation),phase),false,'Artifact scope, mandatory outcome and namespace may not drift.');
 }
 assert.equal(exactShorttermArtifactStep(workflow+'\n'+block,phase),false,'No duplicate evidence step.');
 assert.equal(exactShorttermArtifactStep(workflow.replace(block,'')+'\n  unrelated_job:\n'+block,phase),false,'Evidence must stay inside the existing browser job after actual regressions.');
}

// Keep the existing Playwright/browser binaries on their qualified Linux host.
for(const relative of ['ci/github/workflows/chatgpt-pr-gate.yml','ci/github/workflows/install-mid.yml']){
 const workflow=await readFile(path.join(root,relative),'utf8'),runners=[...workflow.matchAll(/^\s*runs-on:\s*(.+)$/gm)].map(match=>match[1]);
 assert.ok(runners.length>0);assert.ok(runners.every(runner=>runner==='ubuntu-24.04'),relative+': browser/release host must not drift with ubuntu-latest');
}

for(const token of [
 'source_core:','heavy_regressions:','validate_source:',
 'name: Agent-Quellstand vollständig prüfen',
 'fail-fast: false','heavy-browser-state','heavy-native-map','heavy-unified-map','heavy-mountain-visual',
 'core_regressions:','CORE_MATRIX_RESULT: ${{ needs.core_regressions.result }}','MID_REGRESSION_SHARD: \${{ matrix.shard }}',
 'needs.source_core.result','needs.heavy_regressions.result'
])assert.ok(canonical.includes(token),'Source-Gate-Shardingvertrag fehlt: '+token);
assert.ok(canonical.indexOf('source_core:')<canonical.indexOf('validate_source:'),'Required gate must remain the final aggregator.');
assert.ok(canonical.includes('npm run build'),'Jeder Heavy-Shard braucht denselben Produktionsbuild als Browser-QA-Basis.');
const heavy=canonical.split('  heavy_regressions:')[1].split('  validate_source:')[0];
assert.equal((heavy.match(/shard: heavy-browser-state/g)||[]).length,1,'Browser-state wrappers must run exactly once in their own source matrix job.');
assert.equal((heavy.match(/shard: heavy-unified-map/g)||[]).length,3,'All three disjoint map groups must run before source release.');
for(const group of ['1/3','2/3','3/3'])assert.ok(heavy.includes("map_group: '"+group+"'"));
assert.ok(heavy.includes('MID_MAP_QA_SHARD: ${'+'{ matrix.map_group }}'));
// Exactly one pinned advisory upload per matrix may soft-fail; test steps may not.
function matrixRemainsFailClosed(text,kind){
 const artifactName=kind==='core'?'mid-timings-core-shard':'mid-timings';
 const exactUpload="      - name: Laufzeitbericht ohne Freigabewirkung speichern\n        if: always()\n        continue-on-error: true\n        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2\n        with:\n          name: "+artifactName+"-${{ strategy.job-index }}-${{ github.run_id }}-${{ github.run_attempt }}\n          path: ${{ runner.temp }}/mid-regression-*/timings.json\n          if-no-files-found: warn\n          retention-days: 7\n          include-hidden-files: false";
 const parts=text.split(exactUpload);
 return parts.length===2&&!parts.join('').includes('continue-on-error')&&!text.includes('secrets.')&&text.includes('fail-fast: false');
}
assert.ok(matrixRemainsFailClosed(heavy,'heavy'),'Source matrix remains read-only and fail-closed; only the exact advisory timing upload may soft-fail.');
const coreMatrix=canonical.split('  core_regressions:')[1].split('  heavy_regressions:')[0];
for(const index of [1,2,3,4])assert.ok(coreMatrix.includes('shard: core-'+index+'/4'),'Core Teil '+index+' muss isoliert laufen.');
assert.equal((coreMatrix.match(/- shard: core-\d\/4/g)||[]).length,4,'Alle vier Core-Teiljobs sind Pflicht.');
assert.ok(matrixRemainsFailClosed(coreMatrix,'core'),'Keine gescheiterten Core-Teile freigeben.');
for(const [matrix,kind] of [[coreMatrix,'core'],[heavy,'heavy']]){
 for(const mutation of [matrix.replace('fail-fast: false','fail-fast: true'),matrix.replace('        run: npm run test:regressions','        continue-on-error: true\n        run: npm run test:regressions'),matrix.replace('if-no-files-found: warn\n          retention-days: 7','if-no-files-found: warn\n          retention-days: 8'),matrix.replace('if-no-files-found: warn\n          retention-days: 7\n          include-hidden-files: false','if-no-files-found: warn\n          retention-days: 7\n          include-hidden-files: true'),matrix.replace('if-no-files-found: warn','if-no-files-found: ignore'),matrix+'\n    continue-on-error: true']){assert.notEqual(mutation,matrix,'Effective mutation of the intended matrix or timing upload required');assert.equal(matrixRemainsFailClosed(mutation,kind),false,'No soft-fail or drift outside the exact diagnostic block');}
}
assert.ok(canonical.includes('      - core_regressions')&&canonical.includes('needs.core_regressions.result'),'Der finale Freigabegate muss alle Core-Teile abwarten.');
assert.ok(!canonical.split('  source_core:')[1].split('  core_regressions:')[0].includes('MID_REGRESSION_SHARD=core npm run test:regressions'),'Core-Ausführung muss pro isoliertem Job statt in überlangem Source-Step erfolgen.');
console.log('MID v0.9.85.171: Regressionsinventar verlustfrei in Core plus drei isolierte Heavy-Shards partitioniert.');

// Execute the real final gate script: the migration cannot release on a skipped,
// cancelled or failed native 27h qualification, while unrelated PRs stay unchanged.
const gate=canonical.slice(canonical.indexOf('  validate_source:'));
assert.ok(gate.includes('      - ruc27_qualification')&&gate.includes('needs.ruc27_qualification.result'));
assert.ok(gate.includes('      - ruc_native_source_detection')&&gate.includes('      - ruc_native_full_admission'));
assert.ok(gate.includes('needs.ruc_native_source_detection.result')&&gate.includes('needs.ruc_native_full_admission.result'));
assert.ok(gate.includes('RUC_NATIVE_ADMISSION_REQUIRED: ${{ needs.ruc_native_source_detection.outputs.enabled }}'));
assert.ok(gate.includes("RUC27_REQUIRED: ${{ github.head_ref == 'chatgpt/v0.9.85.336-ruc27-qualification' }}"));
const gateScript=gate.split('        run: |\n')[1].split('\n').filter(line=>line.startsWith('          ')).map(line=>line.slice(10)).join('\n');
for(const [required,result,core,heavy,visual,extreme,success] of [
 ['false','skipped','success','success','skipped','false',true],
 ['true','success','success','success','skipped','false',true],
 ...['skipped','failure','cancelled',''].map(result=>['true',result,'success','success','skipped','false',false]),
 ['true','success','failure','success','skipped','false',false],
 ['true','success','success','failure','skipped','false',false],
 ['true','success','success','success','skipped','true',false],
]){
 const run=spawnSync('bash',['-c',gateScript],{encoding:'utf8',env:{...process.env,RUC27_REQUIRED:required,RUC27_RESULT:result,CORE_RESULT:core,CORE_MATRIX_RESULT:'success',HEAVY_RESULT:heavy,VISUAL_RESULT:visual,EXTREME_BRANCH:extreme,RUC_NATIVE_DETECTION_RESULT:'success',RUC_NATIVE_ADMISSION_REQUIRED:'false',RUC_NATIVE_ADMISSION_RESULT:'skipped'}});
 assert.equal(run.status===0,success,`actual final Source gate: required=${required}, ruc=${result}, core=${core}, heavy=${heavy}, visual=${visual}`);
}

// Every skipped/failed/cancelled/missing Core matrix result must block promotion.
for(const result of ['skipped','failure','cancelled','']){
 const run=spawnSync('bash',['-c',gateScript],{encoding:'utf8',env:{...process.env,RUC27_REQUIRED:'false',RUC27_RESULT:'skipped',CORE_RESULT:'success',CORE_MATRIX_RESULT:result,HEAVY_RESULT:'success',VISUAL_RESULT:'skipped',EXTREME_BRANCH:'false',RUC_NATIVE_DETECTION_RESULT:'success',RUC_NATIVE_ADMISSION_REQUIRED:'false',RUC_NATIVE_ADMISSION_RESULT:'skipped'}});
 assert.notEqual(run.status,0,'Incomplete Core matrix must block source release: '+result);
}


// Reproduce the *real* shell gate for the independent original DWD 27h
// native-source admission; do not weaken it to make the old fixture pass.
// Changed native sources require full original codec/contour success;
// unchanged sources require an explicitly skipped admission. Missing or
// contradictory detection/admission values must fail closed.
function runNativeGate(detection,required,admission){
 return spawnSync('bash',['-c',gateScript],{encoding:'utf8',env:{
   ...process.env,RUC27_REQUIRED:'false',RUC27_RESULT:'skipped',
   CORE_RESULT:'success',CORE_MATRIX_RESULT:'success',HEAVY_RESULT:'success',
   VISUAL_RESULT:'skipped',EXTREME_BRANCH:'false',
   RUC_NATIVE_DETECTION_RESULT:detection,
   RUC_NATIVE_ADMISSION_REQUIRED:required,
   RUC_NATIVE_ADMISSION_RESULT:admission
 }});
}
assert.equal(runNativeGate('success','true','success').status,0,'Real original full admission must pass for changed RUC source');
assert.equal(runNativeGate('success','false','skipped').status,0,'Unchanged RUC source must explicitly skip full admission');
for(const detection of ['failure','skipped','cancelled','']){
 assert.notEqual(runNativeGate(detection,'true','success').status,0,'Unverified RUC path detection must block: '+detection);
}
for(const admission of ['failure','skipped','cancelled','']){
 assert.notEqual(runNativeGate('success','true',admission).status,0,'Unsuccessful required original DWD full admission must block: '+admission);
}
for(const required of ['','unknown','TRUE']){
 assert.notEqual(runNativeGate('success',required,'skipped').status,0,'Missing or invalid required-source decision must block: '+required);
}
assert.notEqual(runNativeGate('success','false','success').status,0,'Unexpected RUC admission execution contradicts unchanged source decision');
