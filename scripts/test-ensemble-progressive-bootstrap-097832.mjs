import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
verifyUnifiedForecastContract();
import assert from 'node:assert/strict';
import {transformSync} from 'esbuild';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const [app,weather,cockpit,renderer,pkgRaw,baselineRaw]=await Promise.all([
 readFile(new URL('src/App.tsx',root),'utf8'),
 readFile(new URL('src/weather.ts',root),'utf8'),
 readFile(new URL('src/ForecastCockpit.tsx',root),'utf8'),
 readFile(new URL('src/SkyBarSegments.tsx',root),'utf8'),
 readFile(new URL('package.json',root),'utf8'),
 readFile(new URL('MID_BASELINE.json',root),'utf8'),
]);
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-ensemble-progressive-bootstrap-097832.mjs';
for(const token of ['ensembles(loc.latitude,loc.longitude,ensembleController.signal,requestPriority,loc.timezone)','if(value.bootstrap)scheduleRetry(2_000)','setEnsembleRuns(current=>value.runs?.length?value.runs:current)'])assert.ok(app.includes(token),`Progressiver Ensemble-Apppfad fehlt: ${token}`);
// Execute the actual App effect with deterministic timers and providers. On an empty
// forecast, a diagnostic-only or rejected startup must still enter native full retrieval.
const effectStart=app.indexOf("  if(!(ensembleRequested||weatherTwinSettings.enabled)||!loc||!w)");
const effectEnd=app.indexOf("\n },[ensembleRequested,weatherTwinSettings.enabled",effectStart);
assert.ok(effectStart>=0&&effectEnd>effectStart,'Ensemble effect missing');
const effectCode=transformSync(`const runEffect=()=>{ ${app.slice(effectStart,effectEnd)} };`,{loader:'ts'}).code;
const runEffect=new Function('ctx',`const {ensembleRequested,weatherTwinSettings,loc,w,ens,seq,ensembleRetrySequence,beginRequest,abortRequest,document,window,navigator,setEnsembleRefreshRevision,setEnsLoading,setEnsError,startupEnsembleForLocation,ensembles,setEnsembleScenarios,setModels,setEnsembleRuns,setEns,isAbort,finishRequest,requestControllers}=ctx; ${effectCode} return runEffect();`);
for(const initial of ['diagnostic','rejected','unavailable']){
 const calls=[],timers=new Map(),seq={current:1},ensembleRetrySequence={current:null},requestControllers={current:new Map()};let timerId=0,revisions=0;const notices=[];
 const empty={days:[],models:[],runs:[],scenarios:[],diagnostic:{label:'Mittel',epoch:Date.UTC(2026,9,25,1),temperature:0,spread:null,precipitation:null}};
 const noop=()=>{},ctx={ensembleRequested:true,weatherTwinSettings:{enabled:false},loc:{latitude:50,longitude:7},w:{timezone:'Europe/Berlin'},ens:[],seq,ensembleRetrySequence,requestControllers,
  beginRequest:key=>{const ctrl=new AbortController();requestControllers.current.set(key,ctrl);return ctrl},abortRequest:key=>requestControllers.current.get(key)?.abort(),document:{visibilityState:'visible',addEventListener:noop,removeEventListener:noop},navigator:{onLine:true},window:{setTimeout:(fn,delay)=>{timers.set(++timerId,{fn,delay});return timerId},clearTimeout:id=>timers.delete(id),addEventListener:noop,removeEventListener:noop},
  setEnsembleRefreshRevision:()=>revisions++,setEnsLoading:noop,setEnsError:message=>notices.push(message),startupEnsembleForLocation:()=>{calls.push('preload');return initial==='rejected'?Promise.reject(new Error('member route unavailable')):Promise.resolve(initial==='diagnostic'?empty:null)},ensembles:(_lat,_lon,_signal,priority)=>{calls.push(priority);return Promise.resolve({days:[{}],models:['native'],runs:[],scenarios:[]})},setEnsembleScenarios:noop,setModels:noop,setEnsembleRuns:noop,setEns:noop,isAbort:(_err,signal)=>signal.aborted,finishRequest:noop};
 const cleanup=runEffect(ctx);await new Promise(setImmediate);assert.deepEqual(calls,['preload']);if(initial==='diagnostic'){const notice=notices.at(-1);assert.match(notice,/25\.10\.2026/,'diagnostic valid date must be explicit');assert.match(notice,/02:00 GMT\+1/,'repeated local hour must have verified location offset');assert.match(notice,/Modelllauf nicht belegt/,'unavailable model initialization must be explicit')}const retry=[...timers.values()].find(t=>t.delay!==65_000);assert.ok(retry,'Retry scheduled');retry.fn();assert.equal(revisions,1);cleanup();
 const cleanup2=runEffect(ctx);await new Promise(setImmediate);assert.deepEqual(calls,['preload','normal'],initial+' startup retry must enter full member route, never replay preload');cleanup2();
 seq.current++;ctx.loc={latitude:51,longitude:7,timezone:'UTC'};const cleanup3=runEffect(ctx);await new Promise(setImmediate);assert.equal(calls.at(-1),'preload','new location may start foreground');cleanup3();
}
for(const token of ['fastEnsembleBootstrap(','memberEnsembleBootstrap(','ENSEMBLE_BOOTSTRAP_MEMBER_IDS','const members=await memberEnsembleBootstrap','bootstrap:true'])assert.ok(weather.includes(token),`Schneller Ensemble-Bootstrap fehlt: ${token}`);
assert.ok(!weather.slice(weather.indexOf('async function fastEnsembleBootstrap('),weather.indexOf('async function meanFallback(')).includes('Promise.any(['),'Bootstrap muss native Mitgliederdaten seriell priorisieren.');
assert.ok(weather.includes("model.id,signal,'temperature_2m,precipitation,wind_speed_10m,wind_gusts_10m','foreground'"),'Der schnelle Member-Bootstrap muss nur die für die sofortige Unsicherheitsdarstellung benötigten Kernvariablen laden.');
assert.ok(cockpit.includes('ensembleError?:string')&&cockpit.includes('loading={loading} error={error}'),'14d muss einen echten Ensemble-Nachladefehler sichtbar machen.');
assert.ok(renderer.includes('skyBarVisualRuns(segments)')&&renderer.includes('width={width} height={thickness}')&&!renderer.includes('<circle'),'Skybar muss gleich dicke aneinanderstoßende Segmente kantenlos verbinden.');
assert.equal(baseline.releaseVersion,pkg.version,'Baseline und Paketversion müssen synchron sein.');
assert.equal(pkg.scripts?.['test:ensemble-progressive-bootstrap'],`node ${test}`,'Package-Testeintrag fehlt.');
assert.ok(baseline.requiredRegressionTests?.includes(test)&&baseline.regressionTests?.includes(test),'Progressiver Ensemble-/Skybar-Test muss in der Baseline verpflichtend sein.');
console.log(`MID v${pkg.version}: progressiver 14d-Ensemble-Bootstrap und kantenlose gleichdicke Skybar-Segmente geschützt.`);
