import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {inspectDraftRegression,planDraftRegression,rechartsDependencyChanged,dependencyInputsChanged,buildToolchainChanged,assertBudgetBuildIdentity,runBudgetChecks} from './mid-draft-regression-preflight.mjs';

test('maps select the pre-build and the actual narrow browser regressions',()=>{
 const plan=planDraftRegression(['src/ModelMapProbe.tsx','src/styles-src/28-maps.css']);
 assert.ok(plan.selected.includes('scripts/test-adaptive-native-maps-0985141.mjs'));
 assert.ok(plan.selected.includes('scripts/test-unified-map-layers-0985167.mjs'));
 assert.ok(plan.browserPilot.cases.includes('320/light/next'));
 assert.ok(plan.browserPilot.cases.split(',').includes('844/dark/next'),'Installer .557 timeline synchronization failure must be exercised before Ready');
 assert.match(plan.browserPilot.native,/verify-native-model-browser/);
 assert.equal(plan.releaseAuthorized,false);
});
test('workflow pins select the real synchronization regression without a browser run',()=>{
 for(const path of ['ci/github/workflows/mid-code-revision.yml','.github/workflows/mid-code-revision.yml','scripts/sync-github-workflows.mjs']){
  const plan=planDraftRegression([path]);
  assert.ok(plan.selected.includes('scripts/test-github-workflow-bootstrap-08263.mjs'));
  assert.ok(plan.selected.includes('scripts/test-github-actions-v7-sync-09570.mjs'),path);
  assert.equal(plan.browserPilot,null);
  assert.equal(plan.releaseAuthorized,false);
 }
 assert.equal(planDraftRegression(['src/AppInfoPopover.tsx']).selected.includes('scripts/test-github-actions-v7-sync-09570.mjs'),false);
});
test('offline RUC ecCodes regressions request Python scientific preparation only when selected',()=>{
 const scientific=planDraftRegression(['src/UnifiedWeatherMap.tsx'],
  ['scripts/test-ruc-composites-horizons-0985308.mjs']);
 assert.equal(scientific.requiresScientificPython,true);
 assert.equal(scientific.releaseAuthorized,false);
 const numeric=planDraftRegression(['src/unknown.ts'],['scripts/test-ruc-map-pipeline-0985305.mjs']);
 assert.equal(numeric.requiresScientificPython,true, 'RUC original map pipeline also imports numpy in Python');
 const lifecycle=planDraftRegression(['tools/ruc/test_ruc_gzip_transport.py'],
  ['scripts/test-ruc-lifecycle-0985344.mjs']);
 assert.ok(lifecycle.selected.includes('scripts/test-ruc-lifecycle-0985344.mjs'));
 assert.equal(lifecycle.requiresScientificPython,true, 'lifecycle now executes real numpy/ecCodes gzip transport fixtures');
 assert.equal(planDraftRegression(['src/App.tsx'],['scripts/test-ruc-full-production-0985267.mjs']).requiresScientificPython,true, 'full production imports numpy through its Python unit tests');
 assert.equal(lifecycle.releaseAuthorized,false);
 const basic=planDraftRegression(['ci/github/workflows/unit-coverage.yml']);
 assert.equal(basic.requiresScientificPython,false);
});

test('CI helper changes select referenced, registered regression instead of version-only',()=>{
 const repo=mkdtempSync(join(tmpdir(),'mid-ci-qa-'));
 const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
 try{
  git('init','-q');git('config','user.name','MID QA');git('config','user.email','qa@example.invalid');
  mkdirSync(join(repo,'scripts'));mkdirSync(join(repo,'tools','ci'),{recursive:true});
  const ci=join(repo,'tools','ci','bounded-process.mjs');
  writeFileSync(ci,'export const timeout=100;\n');
  writeFileSync(join(repo,'scripts','test-bounded-process.mjs'),"const source = 'tools/ci/bounded-process.mjs';\n");
  writeFileSync(join(repo,'scripts','test-versioning.mjs'),'// offline version fixture\n');
  writeFileSync(join(repo,'MID_BASELINE.json'),JSON.stringify({requiredRegressionTests:['scripts/test-bounded-process.mjs','scripts/test-versioning.mjs']}));
  git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
  writeFileSync(ci,'export const timeout=200;\n');
  git('add','.');git('commit','-qm','new CI implementation');const head=git('rev-parse','HEAD');
  const plan=inspectDraftRegression(repo,base,head);
  assert.ok(plan.selected.includes('scripts/test-bounded-process.mjs'));
  assert.ok(plan.selected.includes('scripts/test-versioning.mjs'));
  assert.deepEqual(plan.unavailable,[]);
 }finally{rmSync(repo,{force:true,recursive:true})}
});

test('unknown scope is explicitly unresolved and direct matches are unique',()=>{
 assert.equal(planDraftRegression(['src/unknown.ts']).coverage,'MANUAL_SELECTION_REQUIRED');
 assert.deepEqual(planDraftRegression(['src/unknown.ts'],['scripts/test-x.mjs','scripts/test-x.mjs']).selected,['scripts/test-x.mjs']);
});
test('selection reads immutable candidate blobs and follows removed file references',()=>{
 const repo=mkdtempSync(join(tmpdir(),'mid-draft-qa-'));
 const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
 try{
  git('init','-q');git('config','user.name','MID QA');git('config','user.email','qa@example.invalid');
  mkdirSync(join(repo,'scripts'));mkdirSync(join(repo,'src'));
  const file=join(repo,'src','status.ts');
  writeFileSync(file,'export const ok = true;\n');
  writeFileSync(join(repo,'scripts','test-status.mjs'),"const source = 'src/status.ts';\n");
  writeFileSync(join(repo,'MID_BASELINE.json'),JSON.stringify({requiredRegressionTests:['scripts/test-status.mjs']}));
  git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
  rmSync(file);git('add','-u');git('commit','-qm','head');const head=git('rev-parse','HEAD');
  writeFileSync(join(repo,'scripts','test-status.mjs'),"const source = 'unrelated';\n");
  const plan=inspectDraftRegression(repo,base,head);
  assert.deepEqual(plan.selected,['scripts/test-status.mjs']);
  assert.deepEqual(plan.unavailable,[]);
  assert.throws(()=>inspectDraftRegression(repo,'HEAD',head),/full base and head/);
 }finally{rmSync(repo,{force:true,recursive:true})}
});

test('shared mountain precision selects the original browser and fresh candidate build',()=>{
 const browser='scripts/test-mountain-visual-acceptance-18213.mjs';
 assert.equal(planDraftRegression(['src/MountainWeather.tsx'],[browser]).requiresMountainBrowserBuild,true);
 for(const path of ['src/MountainWeather.tsx','src/mountainDisplay.ts','src/weatherValueFormat.ts','src/precipitation.ts']){
  const plan=planDraftRegression([path]);assert.equal(plan.requiresMountainBrowserBuild,true,path);assert.ok(plan.selected.includes(browser),path);
 }
 assert.equal(planDraftRegression(['src/unrelated.ts']).requiresMountainBrowserBuild,false);
});

test('Recharts and vendor lock changes select real registered chart QA, unrelated changes do not',()=>{
 const snapshot=(recharts='3.10.1',vendor='38.1.0',other='1',integrity='sha512-example')=>({
  manifest:{dependencies:{recharts,other}},
  lock:{packages:{'':{dependencies:{recharts,other}},
   'node_modules/recharts':{version:recharts,integrity},
   'node_modules/victory-vendor':{version:vendor},
   'node_modules/other':{version:other}}}
 });
 const base=snapshot();
 assert.equal(rechartsDependencyChanged(base,snapshot('3.10.1','38.1.0','2')),false);
 for(const changed of [snapshot('3.11.3'),snapshot('3.10.1','38.1.1'),snapshot('3.10.1','38.1.0','1','sha512-changed')]){
  assert.equal(rechartsDependencyChanged(base,changed),true);
  const plan=planDraftRegression(['package-lock.json'],[],{rechartsChanged:true});
  for(const test of ["scripts/test-chart-layout-079.mjs","scripts/test-ensemble-axis-alignment.mjs","scripts/test-ensemble-nullability-07831.mjs","scripts/test-ensemble-weather-overlay-tooltip-08268.mjs","scripts/test-ensemble-mobile-temperature-tooltip-09412.mjs","scripts/test-ensemble-tooltip-axis-device-layout-08309.mjs","scripts/test-ensemble-export-fixed-geometry-071062.mjs","scripts/test-recharts3-reference-dot-buildfix-08261.mjs","scripts/test-ensemble-plot-browser-0952.mjs"])assert.ok(plan.selected.includes(test),test);
  assert.equal(plan.rechartsChanged,true);
  assert.equal(plan.releaseAuthorized,false);
 }
 assert.equal(planDraftRegression(['package.json']).rechartsChanged,false);
 assert.equal(planDraftRegression(['package.json']).selected.includes('scripts/test-ensemble-plot-browser-0952.mjs'),false);
});
test('immutable package-only delta selects real browser QA and rejects missing registered scripts',()=>{
 const repo=mkdtempSync(join(tmpdir(),'mid-recharts-qa-'));
 const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
 try{
  git('init','-q');git('config','user.name','MID QA');git('config','user.email','qa@example.invalid');
  mkdirSync(join(repo,'scripts'));
  const scripts=['scripts/test-versioning.mjs','scripts/test-bundle-budget-098594.mjs','scripts/test-feature-chunk-budget-098595.mjs','scripts/test-budget-file-evidence-0985426.mjs','scripts/test-bundle-budget-missing-assets-0985299.mjs','scripts/test-startup-asset-evidence-0985482.mjs','scripts/test-startup-js-gate-0985482.mjs',...["scripts/test-chart-layout-079.mjs","scripts/test-ensemble-axis-alignment.mjs","scripts/test-ensemble-nullability-07831.mjs","scripts/test-ensemble-weather-overlay-tooltip-08268.mjs","scripts/test-ensemble-mobile-temperature-tooltip-09412.mjs","scripts/test-ensemble-tooltip-axis-device-layout-08309.mjs","scripts/test-ensemble-export-fixed-geometry-071062.mjs","scripts/test-recharts3-reference-dot-buildfix-08261.mjs","scripts/test-ensemble-plot-browser-0952.mjs"]];
  const writePackages=version=>{
   writeFileSync(join(repo,'package.json'),JSON.stringify({dependencies:{recharts:version}}));
   writeFileSync(join(repo,'package-lock.json'),JSON.stringify({packages:{'':{dependencies:{recharts:version}},'node_modules/recharts':{version}}}));
  };
  writePackages('3.10.1');
  for(const file of scripts)writeFileSync(join(repo,file),'// fixture only\n');
  writeFileSync(join(repo,'MID_BASELINE.json'),JSON.stringify({requiredRegressionTests:scripts}));
  git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
  writePackages('3.11.3');git('add','.');git('commit','-qm','candidate');const head=git('rev-parse','HEAD');
  const plan=inspectDraftRegression(repo,base,head);
  assert.equal(plan.rechartsChanged,true);assert.deepEqual(plan.unavailable,[]);
  assert.ok(plan.selected.includes('scripts/test-ensemble-plot-browser-0952.mjs'));
  rmSync(join(repo,'scripts/test-ensemble-plot-browser-0952.mjs'));
  git('add','-u');git('commit','-qm','missing browser');
  assert.ok(inspectDraftRegression(repo,base,git('rev-parse','HEAD')).unavailable.includes('scripts/test-ensemble-plot-browser-0952.mjs'));
 }finally{rmSync(repo,{force:true,recursive:true})}
});

test('real feature budgets are selected for dependency, bundler and preflight code changes only',()=>{
 const budgets=['scripts/test-bundle-budget-098594.mjs','scripts/test-feature-chunk-budget-098595.mjs','scripts/test-budget-file-evidence-0985426.mjs','scripts/test-bundle-budget-missing-assets-0985299.mjs','scripts/test-startup-asset-evidence-0985482.mjs','scripts/test-startup-js-gate-0985482.mjs'];
 for(const [paths,options] of [
  [['package-lock.json'],{dependenciesChanged:true}],
  [['package-lock.json'],{rechartsChanged:true}],
  [['vite.config.ts'],{}],
  [['tools/ci/mid-draft-regression-preflight.mjs'],{}],
  [[budgets[1]],{}],
  [['scripts/check-build-budget.mjs'],{}],
  [['MID_PERFORMANCE_BASELINE.json'],{}],
  ...['performanceBudgetAdvice','startupAssetEvidence','initialCssBudget','verifyStartupBuildIdentity'].map(name=>[['scripts/lib/'+name+'.mjs'],{}]),
  ...budgets.slice(2).map(file=>[[file],{}])
 ]){
  const plan=planDraftRegression(paths,[],options);
  assert.equal(plan.requiresBudgetBuild,true);
  for(const file of budgets)assert.ok(plan.selected.includes(file),file);
  assert.equal(plan.releaseAuthorized,false);
 }
 for(const paths of [['package.json'],['docs/readme.md'],['tools/ci/unrelated.mjs']])
  assert.equal(planDraftRegression(paths).requiresBudgetBuild,false);
 assert.ok(planDraftRegression(['scripts/verify-ensemble-plot-browser-0952.mjs']).selected.includes('scripts/test-ensemble-plot-browser-0952.mjs'));
});
test('immutable dependency projection ignores version-only bumps but captures package and lock changes',()=>{
 const snapshot=(app='0.9.85.554',vendor='1',dev='1',integrity='sha512-original')=>({
  manifest:{version:app,dependencies:{vendor},devDependencies:{dev}},
  lock:{version:app,lockfileVersion:3,packages:{'':{version:app,dependencies:{vendor},devDependencies:{dev}},
   'node_modules/vendor':{version:vendor,integrity},'node_modules/dev':{version:dev}}}
 });
 const original=snapshot();
 assert.equal(dependencyInputsChanged(original,snapshot('0.9.85.555')),false);
 for(const changed of [snapshot('0.9.85.554','2'),snapshot('0.9.85.554','1','2'),snapshot('0.9.85.554','1','1','sha512-changed')])
  assert.equal(dependencyInputsChanged(original,changed),true);
});
test('budget evidence fails closed for stale SHA, version, missing or malformed identity',()=>{
 const head='a'.repeat(40),version='0.9.85.554';
 const identity={schema:'mid.web-build-identity.v1',sourceGitSha:head,version,assetsSha256:'b'.repeat(64),assetCount:10};
 assert.doesNotThrow(()=>assertBudgetBuildIdentity(identity,head,version));
 for(const bad of [null,{}, {...identity,sourceGitSha:'c'.repeat(40)}, {...identity,version:'0.9.85.555'}, {...identity,assetsSha256:'x'.repeat(64)}, {...identity,assetCount:0}])
  assert.throws(()=>assertBudgetBuildIdentity(bad,head,version),/exact Draft HEAD/);
});

test('toolchain pin, native binding integrity and record additions select targeted real browser and built-asset QA; version-only does not',()=>{
 const snapshot=(app='0.9.85.555',vite='8.3.5',binding='sha512-original',extra=false,other='1')=>({
  manifest:{version:app,devDependencies:{vite,'@vitejs/plugin-react':'6.1.2',other}},
  lock:{packages:{'':{version:app,devDependencies:{vite,'@vitejs/plugin-react':'6.1.2',other}},
   'node_modules/vite':{version:vite},'node_modules/rolldown':{version:'1.2.15'},
   'node_modules/@rolldown/binding-linux-x64-gnu':{version:'1.2.15',integrity:binding},
   ...(extra?{'node_modules/@rolldown/binding-wasm32-wasi':{version:'1.3.4'}}:{})}}
 });
 const original=snapshot();
 assert.equal(buildToolchainChanged(original,snapshot('0.9.85.556')),false);
 assert.equal(buildToolchainChanged(original,snapshot('0.9.85.555','8.3.5','sha512-original',false,'2')),false);
 for(const changed of [snapshot('0.9.85.555','8.4.0'),snapshot('0.9.85.555','8.3.5','sha512-changed'),snapshot('0.9.85.555','8.3.5','sha512-original',true)]){
  assert.equal(buildToolchainChanged(original,changed),true);
  const plan=planDraftRegression(['package-lock.json'],[],{dependenciesChanged:true,toolchainChanged:true});
  for(const name of ['test-ensemble-plot-browser-0952','test-fourteen-css-lazy-0985339','test-pwa-install','test-pwa-waiting-update-098524','test-runtime-lifecycle-offline-resume-09701','test-widget-export-browser-runtime-0985181','test-startup-asset-evidence-0985482'])
   assert.ok(plan.selected.includes('scripts/'+name+'.mjs'),name);
  for(const name of ["scripts/test-dependency-actions-maintenance-096673.mjs","scripts/test-dependency-review-098595.mjs","scripts/test-lucide-135-maintenance-097616.mjs","scripts/test-maintenance-recharts3-cache-ci-08260.mjs","scripts/test-github-pr-maintenance-09773.mjs","scripts/test-lockfile-audit-tree-097830.mjs","scripts/test-typescript-7-compatibility-09760.mjs"])assert.ok(plan.selected.includes(name),name);
  assert.equal(plan.requiresDependencyAudit,true);
  assert.equal(plan.requiresBudgetBuild,true);
  assert.equal(plan.releaseAuthorized,false);
 }
 const unrelated=planDraftRegression(['package-lock.json'],[],{dependenciesChanged:true});
 assert.equal(unrelated.requiresDependencyAudit,true);
 assert.equal(unrelated.selected.includes('scripts/test-ensemble-plot-browser-0952.mjs'),false);
 const versionOnly=planDraftRegression(['package.json']);
 assert.equal(versionOnly.requiresDependencyAudit,false);
 assert.equal(versionOnly.toolchainChanged,false);
 assert.equal(versionOnly.requiresBudgetBuild,false);
});


test('CSS toolchain lock-only changes select the actual maintenance and built-asset QA',()=>{
 const snapshot=(version,integrity)=>({manifest:{devDependencies:{postcss:'8.5.34'}},lock:{packages:{'node_modules/source-map-js':{version,integrity}}}});
 const original=snapshot('1.3.0','sha512-original');
 assert.equal(buildToolchainChanged(original,snapshot('1.3.0','sha512-original')),false);
 assert.equal(buildToolchainChanged(original,snapshot('1.3.0','sha512-changed')),true);
 const plan=planDraftRegression(['package-lock.json'],[],{toolchainChanged:true,dependenciesChanged:true});
 assert.ok(plan.selected.includes('scripts/test-dependency-actions-maintenance-096673.mjs'));
 assert.ok(plan.selected.includes('scripts/test-fourteen-css-lazy-0985339.mjs'));
 assert.equal(plan.requiresDependencyAudit,true);
 assert.equal(plan.releaseAuthorized,false);
});

test('budget diagnosis runs every gate and evidence fixture once and still fails if any fails',()=>{
 const seen=[];assert.throws(()=>runBudgetChecks(file=>{seen.push(file);if(file.includes('feature-chunk'))throw Error('over limit')}),/over limit/);
 assert.deepEqual(seen,['scripts/test-bundle-budget-098594.mjs','scripts/test-feature-chunk-budget-098595.mjs','scripts/test-budget-file-evidence-0985426.mjs','scripts/test-bundle-budget-missing-assets-0985299.mjs','scripts/test-startup-asset-evidence-0985482.mjs','scripts/test-startup-js-gate-0985482.mjs','scripts/check-build-budget.mjs']);
 const all=[];runBudgetChecks(file=>all.push(file));assert.deepEqual(all,seen);
});

test('shared script helpers select registered consumers and missing registrations fail closed',()=>{
 const repo=mkdtempSync(join(tmpdir(),'mid-shared-helper-qa-'));
 const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
 try{
  git('init','-q');git('config','user.name','MID QA');git('config','user.email','qa@example.invalid');
  mkdirSync(join(repo,'scripts','lib'),{recursive:true});
  const helper=join(repo,'scripts','lib','sampleEvidence.mjs'),consumer='scripts/test-sample-evidence.mjs';
  writeFileSync(helper,'export const n=1;\n');
  writeFileSync(join(repo,consumer),"import {n} from './lib/sampleEvidence.mjs';\n");
  writeFileSync(join(repo,'MID_BASELINE.json'),JSON.stringify({requiredRegressionTests:[consumer]}));
  git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
  writeFileSync(helper,'export const n=2;\n');git('add','.');git('commit','-qm','helper delta');
  const plan=inspectDraftRegression(repo,base,git('rev-parse','HEAD'));
  assert.deepEqual(plan.selected,[consumer]);assert.deepEqual(plan.unavailable,[]);assert.equal(plan.releaseAuthorized,false);
  writeFileSync(join(repo,'MID_BASELINE.json'),JSON.stringify({requiredRegressionTests:[]}));git('add','.');git('commit','-qm','unregistered');
  assert.ok(inspectDraftRegression(repo,base,git('rev-parse','HEAD')).unavailable.includes(consumer));
 }finally{rmSync(repo,{force:true,recursive:true})}
});

test('radar evidence or actual browser runner changes select real radar QA without global browser expansion',()=>{
 const wrapper='scripts/test-radar-forecast-readability-0985139.mjs';
 for(const path of ['scripts/verify-radar-forecast-browser-0985139.mjs',wrapper,'src/radarCoverage.ts','src/RadarNowcastCalibration.ts','src/radarForecastReadability.css','src/RadarForecastStyleGate.tsx']){
  const plan=planDraftRegression([path],[wrapper]);
  assert.equal(plan.requiresRadarBrowser,true,path);
  assert.equal(plan.selected.filter(x=>x===wrapper).length,1,path);
  assert.equal(plan.releaseAuthorized,false);
 }
 for(const path of ['src/App.tsx','docs/readme.md','src/UnifiedWeatherMap.tsx']){
  assert.equal(planDraftRegression([path],[wrapper]).requiresRadarBrowser,false,path);
 }
});

test('dependency-audit workflow deltas retain all workflow gates and select the real legacy audit early',()=>{
 const audit='scripts/test-stable-audit-20260810.mjs';
 for(const path of ['ci/github/workflows/dependency-audit.yml','.github/workflows/dependency-audit.yml']){
  const plan=planDraftRegression([path]);
  assert.ok(plan.selected.includes(audit),path);
  for(const gate of ['scripts/test-github-workflow-bootstrap-08263.mjs','scripts/test-github-actions-runtime.mjs','scripts/test-github-actions-v7-sync-09570.mjs'])
   assert.ok(plan.selected.includes(gate),gate);
  assert.equal(plan.requiresBudgetBuild,false);
  assert.equal(plan.browserPilot,null);
  assert.equal(plan.releaseAuthorized,false);
 }
 for(const path of ['ci/github/workflows/deploy.yml','src/AppInfoPopover.tsx','docs/dependency-audit.yml','.github/workflows/dependency-audit.yml.backup'])
  assert.equal(planDraftRegression([path]).selected.includes(audit),false,path);
});

test('an audit-only immutable Git diff cannot conceal a missing legacy audit registration or file',()=>{
 const repo=mkdtempSync(join(tmpdir(),'mid-audit-selection-'));
 const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
 const audit='scripts/test-stable-audit-20260810.mjs';
 const required=[audit,'scripts/test-github-workflow-bootstrap-08263.mjs','scripts/test-github-actions-runtime.mjs','scripts/test-github-actions-v7-sync-09570.mjs'];
 try{
  git('init','-q');git('config','user.name','MID QA');git('config','user.email','qa@example.invalid');
  mkdirSync(join(repo,'scripts'));
  mkdirSync(join(repo,'ci','github','workflows'),{recursive:true});
  for(const file of required)writeFileSync(join(repo,file),'// isolated selection fixture\n');
  const workflow=join(repo,'ci','github','workflows','dependency-audit.yml');
  writeFileSync(workflow,'name: pinned audit\n');
  writeFileSync(join(repo,'MID_BASELINE.json'),JSON.stringify({requiredRegressionTests:required}));
  git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
  writeFileSync(workflow,'name: changed audit\n');
  git('add','.');git('commit','-qm','audit-only candidate');const head=git('rev-parse','HEAD');
  const plan=inspectDraftRegression(repo,base,head);
  assert.equal(plan.changedPaths,1);
  assert.ok(plan.selected.includes(audit));
  assert.deepEqual(plan.unavailable,[]);
  // Dirty worktree content must not change the immutable candidate plan.
  writeFileSync(workflow,'name: unrelated local work\n');
  assert.deepEqual(inspectDraftRegression(repo,base,head).selected,plan.selected);
  writeFileSync(join(repo,'MID_BASELINE.json'),JSON.stringify({requiredRegressionTests:required.filter(file=>file!==audit)}));
  git('add','.');git('commit','-qm','missing audit registration');
  assert.ok(inspectDraftRegression(repo,base,git('rev-parse','HEAD')).unavailable.includes(audit));
  rmSync(join(repo,audit));
  writeFileSync(join(repo,'MID_BASELINE.json'),JSON.stringify({requiredRegressionTests:required}));
  git('add','-A');git('commit','-qm','missing audit file');
  assert.ok(inspectDraftRegression(repo,base,git('rev-parse','HEAD')).unavailable.includes(audit));
 }finally{rmSync(repo,{force:true,recursive:true})}
});

test('canonical cache changes exercise independent and App-mounted place browsers in Draft',()=>{
 const tests=['scripts/test-location-intelligence-0985240.mjs','scripts/test-favorites-profile-0985242.mjs'];
 for(const path of ['src/weather-src/00-types-models-search.tsfrag','src/weather.ts','src/LocationIntelligence.tsx','src/locationComparison.ts','src/modelRunChanges.ts','scripts/verify-location-intelligence-browser-0985240.mjs','scripts/verify-favorites-app-browser-0985242.mjs']){
  const plan=planDraftRegression([path]);assert.equal(plan.requiresLocationBrowser,true,path);for(const file of tests)assert.ok(plan.selected.includes(file),path);assert.equal(plan.releaseAuthorized,false);
 }
 assert.equal(planDraftRegression(['src/unrelated.ts']).requiresLocationBrowser,false);
});

test('canonical CSS and projection-sidecar changes select the complete original historical and browser gate',()=>{
 for(const path of ['src/styles-src/00-foundation.css','src/styles-src/30-modern.css','src/styles.css','src/midPresentation.css','scripts/fixtures/design-evolution-20261219-css-projection.json','scripts/verify-module-css-browser-0985170.mjs']){
  const plan=planDraftRegression([path]);assert.equal(plan.requiresCssProjectionBrowser,true,path);assert.ok(plan.selected.includes('scripts/test-module-css-consolidation-0985170.mjs'),path);assert.equal(plan.releaseAuthorized,false);
 }
 assert.equal(planDraftRegression(['src/unrelated.ts']).requiresCssProjectionBrowser,false);
});

test('native recovery admission changes schedule the existing Swift host driver before Ready',()=>{
 const widget='scripts/test-local-site-profile-apple-widgets-0870.mjs';
 for(const path of ['tools/ci/native-inventory-recovery.mjs','tools/ci/native-recovery-authority.mjs','tools/ci/native-repair-admission.mjs']){
  const plan=planDraftRegression([path]);
  assert.ok(plan.selected.includes(widget),path+' must exercise the native compiler, not only versioning');
  assert.equal(plan.requiresMountainBrowserBuild,false);
 }
 assert.equal(planDraftRegression(['tools/ci/native-inventory-recovery.mjs'],[widget]).selected.filter(f=>f===widget).length,1);
});
test('Swift host selection stays narrow to recovery admission and runtime inputs',()=>{
 const widget='scripts/test-local-site-profile-apple-widgets-0870.mjs';
 for(const path of ['scripts/lib/native-widget-swift-runtime.mjs',widget])assert.ok(planDraftRegression([path]).selected.includes(widget),path);
 for(const path of ['tools/ci/native-inventory-recovery.test.mjs','tools/ci/native-inventory-recovery.mjs.bak','docs/evidence/MID_PAGES_FINALIZER_BASELINE_2026_12_28.md','src/forecastFusion.ts','tools/ruc/resolve_fast_pages_base.py'])assert.equal(planDraftRegression([path]).selected.includes(widget),false,path);
});
