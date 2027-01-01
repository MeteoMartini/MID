#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {readFileSync,statSync} from 'node:fs';
import {basename, delimiter, join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';

const SHA=/^[a-f0-9]{40}$/;
const MAP=/^src\/(?:[^/]*(?:Map|Raster|Radar|Synoptic|SeasonalComposite|ScalarAnnotations)[^/]*|styles-src\/[^/]*(?:map|radar)[^/]*)\.(?:[cm]?[jt]sx?|css)$/i;
const MAP_TEST=/^scripts\/(?:test|verify)-[^/]*(?:map|radar)[^/]*\.mjs$/i;
const WORKFLOW=/^(?:\.github\/workflows\/|ci\/github\/workflows\/|scripts\/sync-github-workflows\.mjs$)/;
const RELEASE=/^(?:tools\/ci\/|MID_(?:BASELINE\.json|SOURCE_OF_TRUTH\.md)$|package(?:-lock)?\.json$)/;

// Exact radar scope: do not skip real NoData/dry browser assertions in Draft QA.
const RADAR_BROWSER_REGRESSION='scripts/test-radar-forecast-readability-0985139.mjs';
const RADAR_BROWSER_RUNNER='scripts/verify-radar-forecast-browser-0985139.mjs';
const RADAR_BROWSER_INPUTS=new Set([RADAR_BROWSER_REGRESSION,RADAR_BROWSER_RUNNER,'src/radarCoverage.ts','src/RadarNowcastCalibration.ts','src/radarForecastReadability.css','src/RadarForecastStyleGate.tsx']);

// A library-only update can alter real chart behavior without touching src/.
const RECHARTS_REGRESSIONS=Object.freeze([
 "scripts/test-chart-layout-079.mjs",
 "scripts/test-ensemble-axis-alignment.mjs",
 "scripts/test-ensemble-nullability-07831.mjs",
 "scripts/test-ensemble-weather-overlay-tooltip-08268.mjs",
 "scripts/test-ensemble-mobile-temperature-tooltip-09412.mjs",
 "scripts/test-ensemble-tooltip-axis-device-layout-08309.mjs",
 "scripts/test-ensemble-export-fixed-geometry-071062.mjs",
 "scripts/test-recharts3-reference-dot-buildfix-08261.mjs",
 "scripts/test-ensemble-plot-browser-0952.mjs"
]);
export function rechartsDependencyChanged(before,after){
 const project=({manifest,lock})=>[
  manifest.dependencies?.recharts??null,
  lock.packages?.['']?.dependencies?.recharts??null,
  lock.packages?.['node_modules/recharts']??null,
  lock.packages?.['node_modules/victory-vendor']??null
 ];
 return JSON.stringify(project(before))!==JSON.stringify(project(after));
}
const BUILD_BUDGET_REGRESSIONS=Object.freeze([
 'scripts/test-bundle-budget-098594.mjs',
 'scripts/test-feature-chunk-budget-098595.mjs'
]);
const BUDGET_EVIDENCE_REGRESSIONS=Object.freeze([
 'scripts/test-budget-file-evidence-0985426.mjs',
 'scripts/test-bundle-budget-missing-assets-0985299.mjs',
 'scripts/test-startup-asset-evidence-0985482.mjs',
 'scripts/test-startup-js-gate-0985482.mjs'
]);
const BUDGET_REGRESSIONS=Object.freeze([...BUILD_BUDGET_REGRESSIONS,...BUDGET_EVIDENCE_REGRESSIONS]);
const BUDGET_INPUTS=new Set(['MID_PERFORMANCE_BASELINE.json','scripts/check-build-budget.mjs','scripts/lib/performanceBudgetAdvice.mjs','scripts/lib/startupAssetEvidence.mjs','scripts/lib/initialCssBudget.mjs','scripts/lib/verifyStartupBuildIdentity.mjs']);
const TOOLCHAIN_REGRESSIONS=Object.freeze([
 'scripts/test-build-identity-0985207.mjs',
 'scripts/test-fourteen-css-lazy-0985339.mjs',
 'scripts/test-initial-css-budget-contract-0985351.mjs',
 'scripts/test-startup-asset-evidence-0985482.mjs',
 'scripts/test-startup-js-gate-0985482.mjs',
 'scripts/test-runtime-lifecycle-offline-resume-09701.mjs',
 'scripts/test-pwa-install.mjs',
 'scripts/test-pwa-waiting-update-098524.mjs',
 'scripts/test-widget-export-browser-runtime-0985181.mjs',
 'scripts/test-ensemble-export-fixed-geometry-071062.mjs',
 'scripts/test-ensemble-plot-browser-0952.mjs',
 // Historical maintenance contracts also enforce exact live toolchain pins.
 'scripts/test-dependency-actions-maintenance-096673.mjs',
 'scripts/test-dependency-review-098595.mjs',
 'scripts/test-lucide-135-maintenance-097616.mjs',
 'scripts/test-maintenance-recharts3-cache-ci-08260.mjs',
 'scripts/test-github-pr-maintenance-09773.mjs',
 'scripts/test-lockfile-audit-tree-097830.mjs',
 'scripts/test-typescript-7-compatibility-09760.mjs'
]);
export function buildToolchainChanged(before,after){
 const project=({manifest,lock})=>[
  manifest.devDependencies?.vite??null,manifest.devDependencies?.['@vitejs/plugin-react']??null,manifest.devDependencies?.postcss??null,
  Object.entries(lock.packages??{}).filter(([key])=>
   /(?:^|\/)node_modules\/(?:vite|rolldown|postcss|source-map-js|@vitejs\/plugin-react|@rolldown\/binding-[^/]+|@oxc-project\/types|napi-windows-process-start-time)$/.test(key))
   .sort(([a],[b])=>a<b?-1:a>b?1:0)
 ];
 return JSON.stringify(project(before))!==JSON.stringify(project(after));
}
export function dependencyInputsChanged(before,after){
 const project=({manifest,lock})=>{
  const packages=Object.fromEntries(Object.entries(lock.packages??{}).map(([key,value])=>{
   if(key!=='')return [key,value];
   const {version,...rest}=value;
   return [key,rest];
  }));
  return [manifest.dependencies??{},manifest.devDependencies??{},manifest.optionalDependencies??{},
   manifest.peerDependencies??{},manifest.overrides??{},manifest.engines??{},
   lock.lockfileVersion??null,packages,lock.dependencies??{}];
 };
 return JSON.stringify(project(before))!==JSON.stringify(project(after));
}
export function assertBudgetBuildIdentity(identity,head,version){
 if(identity?.schema!=='mid.web-build-identity.v1'||identity.sourceGitSha!==head||
    identity.version!==version||!/^([a-f0-9]{64})$/.test(identity.assetsSha256??'')||
    !Number.isInteger(identity.assetCount)||identity.assetCount<=0)
  throw Error('Budget build must be attributable to exact Draft HEAD and version');
}
export function planDraftRegression(paths, directMatches=[],{rechartsChanged=false,dependenciesChanged=false,toolchainChanged=false}={}){
 const tests=new Set(directMatches);
 // Admission/runtime changes must execute the existing mandatory Swift host
 // driver in Draft, before an immutable A/B container can qualify for Ready.
 if(paths.some(path=>['tools/ci/native-inventory-recovery.mjs','tools/ci/native-recovery-authority.mjs','tools/ci/native-repair-admission.mjs','scripts/lib/native-widget-swift-runtime.mjs','scripts/test-local-site-profile-apple-widgets-0870.mjs'].includes(path)))
  tests.add('scripts/test-local-site-profile-apple-widgets-0870.mjs');
 // Shared amount precision reaches the rendered mountain rows indirectly.
 // Textual source references alone missed this consumer before .645 Source QA.
 if(paths.some(path=>['src/MountainWeather.tsx','src/mountainDisplay.ts','src/weatherValueFormat.ts','src/precipitation.ts'].includes(path)))
  tests.add('scripts/test-mountain-visual-acceptance-18213.mjs');
 // Canonical cache changes reach both independent and App-mounted place views.
 const requiresLocationBrowser=paths.some(path=>['src/weather-src/00-types-models-search.tsfrag','src/weather.ts','src/LocationIntelligence.tsx','src/locationComparison.ts','src/modelRunChanges.ts','scripts/verify-location-intelligence-browser-0985240.mjs','scripts/verify-favorites-app-browser-0985242.mjs','scripts/test-location-intelligence-0985240.mjs','scripts/test-favorites-profile-0985242.mjs'].includes(path));
 if(requiresLocationBrowser)for(const test of ['scripts/test-location-intelligence-0985240.mjs','scripts/test-favorites-profile-0985242.mjs'])tests.add(test);
 const requiresCssProjectionBrowser=paths.some(path=>path.startsWith('src/styles-src/')||['src/styles.css','src/midPresentation.css','scripts/fixtures/design-evolution-20261219-css-projection.json','scripts/test-module-css-consolidation-0985170.mjs','scripts/verify-module-css-browser-0985170.mjs'].includes(path));
 if(requiresCssProjectionBrowser)tests.add('scripts/test-module-css-consolidation-0985170.mjs');
 const requiresRevisionBrowserImage=paths.some(path=>['.github/workflows/mid-code-revision.yml','ci/github/workflows/mid-code-revision.yml','.github/workflows/unit-coverage.yml','ci/github/workflows/unit-coverage.yml','ci/github/ab-system-image.json','tools/ci/revision-browser-runtime.mjs','tools/ci/revision-browser-runtime.test.mjs','scripts/prepare-browser-runtimes.mjs'].includes(path));
 const requiresRadarBrowser=paths.some(path=>RADAR_BROWSER_INPUTS.has(path));
 if(requiresRadarBrowser)tests.add(RADAR_BROWSER_REGRESSION);
 // A change to the real browser runner itself must also execute it.
 if(rechartsChanged||paths.includes('scripts/verify-ensemble-plot-browser-0952.mjs'))
  for(const test of RECHARTS_REGRESSIONS)tests.add(test);
 if(toolchainChanged)for(const test of TOOLCHAIN_REGRESSIONS)tests.add(test);
 const requiresDependencyAudit=dependenciesChanged||rechartsChanged||toolchainChanged;
 const requiresBudgetBuild=dependenciesChanged||rechartsChanged||toolchainChanged||
  paths.includes('vite.config.ts')||paths.includes('tools/ci/mid-draft-regression-preflight.mjs')||
  paths.some(path=>BUDGET_INPUTS.has(path))||
  BUDGET_REGRESSIONS.some(test=>tests.has(test)||paths.includes(test));
 if(requiresBudgetBuild)for(const test of BUDGET_REGRESSIONS)tests.add(test);
 const map=paths.some(path=>MAP.test(path)||MAP_TEST.test(path));
 if(map){
  tests.add('scripts/test-adaptive-native-maps-0985141.mjs');
  tests.add('scripts/test-unified-map-layers-0985167.mjs');
 }
 if(paths.some(path=>WORKFLOW.test(path))){
  tests.add('scripts/test-github-workflow-bootstrap-08263.mjs');
  tests.add('scripts/test-github-actions-runtime.mjs');
  tests.add('scripts/test-github-actions-v7-sync-09570.mjs');
 }
 if(paths.some(path=>RELEASE.test(path)))tests.add('scripts/test-versioning.mjs');
 // Dependency-audit changes must run the historical audit contract early,
 // before full Source. .632 exposed the missing mapping, not a removable gate.
 if(paths.some(path=>path==='ci/github/workflows/dependency-audit.yml'||path==='.github/workflows/dependency-audit.yml'))
  tests.add('scripts/test-stable-audit-20260810.mjs');
 const selected=[...tests].sort();
 // Some JS regressions call native Python GRIB/ecCodes fixtures. The Draft
 // job must prepare those exact offline dependencies before executing them;
 // a missing decoder is not a weather-code regression or an authorized skip.
 const requiresScientificPython=selected.some(file=>
  file==='scripts/test-ruc-composites-horizons-0985308.mjs'||
  file==='scripts/test-ruc-full-production-0985267.mjs'||
  file==='scripts/test-ruc-map-pipeline-0985305.mjs'||
  file==='scripts/test-ruc-lifecycle-0985344.mjs');
 return {
  schema:1,selected,requiresRevisionBrowserImage,requiresScientificPython,requiresRadarBrowser,requiresLocationBrowser,requiresCssProjectionBrowser,releaseAuthorized:false,rechartsChanged,dependenciesChanged,toolchainChanged,requiresDependencyAudit,requiresBudgetBuild,
  requiresMountainBrowserBuild:selected.includes('scripts/test-mountain-visual-acceptance-18213.mjs'),
  browserPilot:map?{
   file:'scripts/verify-unified-map-browser-0985167.mjs',
   native:'scripts/verify-native-model-browser-0985141.mjs',
   cases:'390/light/next,320/light/next,844/light/next,844/dark/next'
  }:null,
  coverage:selected.length?'TARGETED_ONLY':'MANUAL_SELECTION_REQUIRED'
 };
}

function git(repo,args,{input,allowNoMatch=false}={}){
 const result=spawnSync('git',['-C',repo,...args],{
  input,encoding:'utf8',maxBuffer:16*1024*1024
 });
 if(result.error||result.status!==0&&!(allowNoMatch&&result.status===1)){
  // Expose the failed Git operation without logging repository contents or credentials.
  const operation=args.slice(0,2).join(' '),status=result.status??'spawn-error';
  const checkOutput=args[0]==='diff'&&args[1]==='--check'?result.stdout.trim().slice(0,1800):'';
  throw Error('Git '+operation+' failed (exit '+status+'): '+(result.error?.message||result.stderr.trim()||checkOutput||'no diagnostic output'));
 }
 return result.stdout;
}

export function inspectDraftRegression(repo,base,head){
 if(!SHA.test(base||'')||!SHA.test(head||''))throw Error('Provide full base and head SHAs');
 for(const sha of [base,head]){
  if(git(repo,['rev-parse','--verify',sha+'^{commit}']).trim()!==sha)
   throw Error('Expected commit SHA could not be verified');
 }
 // Disable rename detection to include both paths of a rename.
 const paths=git(repo,['diff','--name-only','-z','--no-renames',base,head,'--']).split('\0').filter(Boolean);
 const baseline=JSON.parse(git(repo,['show',head+':MID_BASELINE.json']));
 const registered=new Set(baseline.requiredRegressionTests);
 const terms=paths.filter(path=>/^(?:src|tools\/ruc|tools\/ci|scripts\/lib)\//.test(path)&&
   !/[\r\n]/.test(path)).flatMap(path=>[path,basename(path)]);
 const matches=terms.length?git(repo,['grep','-l','-z','-F','-f','-',head,'--','scripts/test-*.mjs'],{
  input:[...new Set(terms)].join('\n')+'\n',allowNoMatch:true
 }).split('\0').filter(Boolean).map(path=>path.slice(head.length+1)):[];
 // Compare immutable package snapshots, not the branch name or merely the
 // presence of package.json. Unrelated dependency upgrades need no chart pilot.
 const packageChanged=paths.some(path=>path==='package.json'||path==='package-lock.json');
 const readDependencies=sha=>({
  manifest:JSON.parse(git(repo,['show',sha+':package.json'])),
  lock:JSON.parse(git(repo,['show',sha+':package-lock.json']))
 });
 const before=packageChanged?readDependencies(base):null,after=packageChanged?readDependencies(head):null;
 const rechartsChanged=packageChanged&&rechartsDependencyChanged(before,after);
 const dependenciesChanged=packageChanged&&dependencyInputsChanged(before,after);
 const toolchainChanged=packageChanged&&buildToolchainChanged(before,after);
 const plan=planDraftRegression(paths,[...matches,...paths.filter(path=>registered.has(path))],{rechartsChanged,dependenciesChanged,toolchainChanged});
 const files=new Set(git(repo,['ls-tree','-r','--name-only','-z',head,'--','scripts']).split('\0'));
 const unavailable=plan.selected.filter(file=>!registered.has(file)||!files.has(file));
 if(plan.requiresRadarBrowser&&!files.has(RADAR_BROWSER_RUNNER))unavailable.push(RADAR_BROWSER_RUNNER);
 if(plan.browserPilot)for(const file of [plan.browserPilot.file,plan.browserPilot.native]){
  if(!files.has(file))unavailable.push(file);
 }
 const pythonPaths=paths.filter(file=>file.startsWith('tools/ruc/')&&file.endsWith('.py'));
 const presentPython=pythonPaths.length?new Set(git(repo,['ls-tree','-r','--name-only','-z',head,'--','tools/ruc']).split('\0')):new Set();
 return {base,head,changedPaths:paths.length,...plan,unavailable,
  pythonFiles:pythonPaths.filter(file=>presentPython.has(file))};
}

// Collect all budget checks and isolated evidence fixtures on the SAME verified candidate.
// A failing check remains a failing Draft; no threshold is changed and no release is authorized.
export function runBudgetChecks(run){
 const failures=[];
 for(const file of [...BUDGET_REGRESSIONS,'scripts/check-build-budget.mjs']){
  try{run(file)}catch(error){failures.push(file+': '+String(error?.message??error).slice(0,500));}
 }
 if(failures.length)throw Error('Budget preflight failed after complete diagnostic collection: '+failures.join('; '));
}
function runPlan(repo,plan){
 if(plan.unavailable.length)throw Error('Resolve preflight coverage before running');
 if(git(repo,['rev-parse','HEAD']).trim()!==plan.head||
    git(repo,['status','--porcelain','--untracked-files=normal']).trim())
  throw Error('Use a clean checkout of the exact candidate SHA');
 const env={...process.env,PATH:[join(repo,'node_modules','.bin'),process.env.PATH].join(delimiter),
  GITHUB_ACTIONS:'false',CI:'false',MID_BROWSER_QA:'0'};
 const run=(command,args,extra={})=>{
  console.error('MID targeted regression: '+args.join(' '));
  const result=spawnSync(command,args,{cwd:repo,env:{...env,...extra},
   stdio:['ignore',2,2],timeout:8*60*1000});
  if(result.error||result.status!==0)throw Error('Preflight failed: '+args.join(' ')+
   ' ('+(result.error?.code||result.signal||result.status)+')');
 };
 git(repo,['diff','--check',plan.base,plan.head,'--']);
 if(plan.pythonFiles.length)run('python3',['-c',
  'import ast, pathlib, sys; [ast.parse(pathlib.Path(p).read_bytes(), filename=p) for p in sys.argv[1:]]',
  ...plan.pythonFiles]);
 // The mountain acceptance test serves dist using vite.preview. Rebuild from this
 // checkout so tracked or previously generated assets cannot mask source changes.
 const needsBuild=plan.requiresMountainBrowserBuild||plan.requiresBudgetBuild||!!plan.browserPilot;
 if(needsBuild)run('npm',['run','verify:vite'],{GITHUB_SHA:plan.head});
 if(plan.requiresBudgetBuild){
  const pkg=JSON.parse(readFileSync(join(repo,'package.json'),'utf8'));
  const identity=JSON.parse(readFileSync(join(repo,'dist','mid-build-identity.json'),'utf8'));
  assertBudgetBuildIdentity(identity,plan.head,pkg.version);
  if(!statSync(join(repo,'dist','assets')).isDirectory())throw Error('Fresh budget build assets missing');
  // Existing mandatory thresholds, not a new allowance or a chunk relocation.
  // Run these immediately; the older budget scripts can skip without dist.
  runBudgetChecks(file=>run(process.execPath,[file]));
 }
 // Existing complete npm audit with its HIGH threshold; do not report an
 // advisory outage or a nonzero result as a successful prequalification.
 if(plan.requiresDependencyAudit)run('npm',['run','audit:all']);
 for(const file of plan.selected){
  if(plan.requiresBudgetBuild&&BUDGET_REGRESSIONS.includes(file))continue;
  if(plan.requiresCssProjectionBrowser&&file==='scripts/test-module-css-consolidation-0985170.mjs'||plan.requiresLocationBrowser&&['scripts/test-location-intelligence-0985240.mjs','scripts/test-favorites-profile-0985242.mjs'].includes(file)||plan.requiresRadarBrowser&&file===RADAR_BROWSER_REGRESSION||plan.requiresMountainBrowserBuild&&file==='scripts/test-mountain-visual-acceptance-18213.mjs')run(process.execPath,[file],{MID_BROWSER_QA:'1'});
  else run(process.execPath,[file]);
 }
 if(plan.browserPilot){
  run(process.execPath,[plan.browserPilot.native]);
  run(process.execPath,[plan.browserPilot.file],{MID_MAP_QA_PILOT_CASE:plan.browserPilot.cases});
 }
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const {values}=parseArgs({options:{repo:{type:'string',default:process.cwd()},
   base:{type:'string'},head:{type:'string'},run:{type:'boolean',default:false}}});
  const repo=git(values.repo,['rev-parse','--show-toplevel']).trim();
  const plan=inspectDraftRegression(repo,values.base,values.head);
  console.log(JSON.stringify(plan,null,2));
  if(plan.unavailable.length)throw Error('Candidate regression inventory is incomplete');
  if(values.run){
   runPlan(repo,plan);
   console.error(plan.selected.length||plan.pythonFiles.length?
    'Targeted preflight passed; full Source Gate and Installer are still required.':
    'Diff check passed; no targeted regression inferred. Use domain-specific QA.');
  }
 }catch(error){console.error(error.message);process.exitCode=1}
}
