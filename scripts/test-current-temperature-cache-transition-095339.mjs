import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url),ts=require('typescript-strada'),test='scripts/test-current-temperature-cache-transition-095339.mjs';
const [thermal,weather,app,analysisCache,shortTerm,contract,pkgRaw,baselineRaw]=await Promise.all([
 readFile(new URL('../src/hyperlocalThermal.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/weather.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/analysisCache.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/ShortTermForecast.tsx',import.meta.url),'utf8'),
 readFile(new URL('../MID_HYPERLOCAL_ANALYSIS_CONTRACT.md',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const compiled=ts.transpileModule(thermal,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022,strict:true},reportDiagnostics:true,fileName:'hyperlocalThermal.ts'});
assert.equal(compiled.diagnostics?.length??0,0,'hyperlocalThermal.ts muss transpilerbar bleiben.');
const module=await import(`data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`);

// Reproduziert den 16.08.-Morgenfall: der schnelle Beobachtungskonsens liegt um 19 °C,
// während der regionale Zielpunkt noch etwa 22–23 °C liefert. Ein enger, frischer
// Mehrstationskonsens muss auch tagsüber verhindern, dass der Full-Pass wieder auf 22 °C springt.
const morning=module.constrainTemperatureWithDirectObservations({modelTarget:22.8,residualValue:22.6,isDay:1,windKt:3,samples:[
 {temperature:18.7,weight:1,distanceKm:6,ageMinutes:8},
 {temperature:19.1,weight:1,distanceKm:10,ageMinutes:10},
 {temperature:19.3,weight:.9,distanceKm:14,ageMinutes:12},
 {temperature:18.9,weight:.8,distanceKm:16,ageMinutes:14}
]});
assert.equal(morning.applied,true,'Frischer kohärenter Morgenkonsens muss die Current-Temperatur stützen.');
assert.ok(morning.value<20.2&&morning.value>morning.estimate,`Full-Pass darf nicht zurück Richtung 22 °C springen: ${morning.value}`);
assert.ok(morning.correction<-2.3,'Starker aktueller Mehrstationskonsens muss tagsüber mehr als die alte Standardkappe korrigieren dürfen.');

// Schwache/alte/weite Evidenz erhält weiterhin die konservative Tagesbegrenzung.
const weak=module.constrainTemperatureWithDirectObservations({modelTarget:22.8,residualValue:22.6,isDay:1,windKt:3,samples:[
 {temperature:19.0,weight:.3,distanceKm:22,ageMinutes:35},
 {temperature:19.5,weight:.25,distanceKm:24,ageMinutes:40},
 {temperature:19.2,weight:.2,distanceKm:20,ageMinutes:32}
]});
assert.ok(!weak.applied||Math.abs(weak.correction)<=1.3,'Alte/weite Tagesbeobachtungen dürfen nicht wie ein starker Current-Konsens behandelt werden.');

for(const token of ["const STATION_ANALYSIS_CACHE_SCHEMA='v2'","function analysisCacheStorageKind(kind:string)"])assert.ok(analysisCache.includes(token),`Analysecache-Vertrag fehlt: ${token}`);
for(const token of [
 "function stationTemperatureObservedEpoch(",
 "currentEpoch>nextEpoch+5*60000",
 "warmStation=forceFresh?null:stationCacheEntryForLocation",
 "const stationCacheEntry=forceFresh?null:stationCacheEntryForLocation",
 "const provisional=forceFresh?null:readAnalysisCache<Station>('station-provisional'",
 "startupStationController.signal,true,forceFresh",
 "enrichController.signal,false,forceFresh",
 "stationController.signal,true,forceFresh",
 "finalizationObservedTemperature=shortTermAnchor?.observed?.temperature?undefined:",
 "observedTemperature:finalizationObservedTemperature",
 "applyHyperlocalForecastHours(core.hours,shortTermAnchor",
 "minutes15={displayMinutes15} hours={displayHours}",
 "localTemperatureCorrectionSignificant=temperatureFresh&&",
 "temperatureObservationConstraintSignificant=temperatureFresh&&",
 "<span>Temperatur · Best Match</span>",
 "modelApparentTemperature=typeof c.apparent_temperature==='number'&&Number.isFinite(c.apparent_temperature)?c.apparent_temperature:Number.NaN",
 "<CurrentUtciHighlight value={utciResult?.utci??Number.NaN} modelValue={modelApparentTemperature} windFloorApplied={utciResult?.windFloorApplied}/>"
])assert.ok(app.includes(token),`Current-/Cache-/Forecast-Konsistenzpfad fehlt: ${token}`);
// .229 promotes the same canonical value into a dedicated presentation component.
const utciHighlight=await readFile(new URL('../src/CurrentUtciHighlight.tsx',import.meta.url),'utf8');
for(const token of ['Number.isFinite(value)','data-thermal-kind','<small> °C</small>','nicht verfügbar'])assert.ok(utciHighlight.includes(token),`Prominente UTCI-Wertgruppe verliert Wert-/Einheiten-/Missing-Vertrag: ${token}`);
// Execute the actual TSX and unchanged UTCI category code, with only JSX element
// construction replaced by a deterministic node adapter. Browser QA stays separate.
const utciSource=await readFile(new URL('../src/utci.ts',import.meta.url),'utf8');
const loadCjs=(source,fileName,resolve)=>{
 const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,strict:true},reportDiagnostics:true,fileName});
 assert.equal(compiled.diagnostics?.length??0,0,fileName+' transpilation');
 const exports={};new Function('exports','require',compiled.outputText)(exports,resolve);return exports;
};
const actualUtci=loadCjs(utciSource,'utci.ts',name=>{throw Error('Unexpected UTCI import '+name)});
let categoryCalls=0;
const jsx=(type,props)=>({type,props});
const {CurrentUtciHighlight}=loadCjs(utciHighlight,'CurrentUtciHighlight.tsx',name=>{
 if(name==='./utci')return {...actualUtci,utciCategory:value=>{assert.ok(Number.isFinite(value),'Missing/provider value must not be classified as UTCI');categoryCalls++;return actualUtci.utciCategory(value)}};
 if(name==='./AppInfoPopover')return {AppInfoHint:()=>null};
 if(name==='react/jsx-runtime')return {jsx,jsxs:jsx};
 throw Error('Unexpected Current import '+name);
});
const providerExpression=app.match(/modelApparentTemperature=([^,;]+),/)?.[1];
const binding=app.match(/<CurrentUtciHighlight value=\{([^}]+)\} modelValue=\{([^}]+)\} windFloorApplied=\{([^}]+)\}\/>/);
assert.ok(providerExpression&&binding,'Actual App binding must be extractable');
const readProvider=new Function('c','return ('+providerExpression+');');
const bindCurrent=new Function('utciResult','modelApparentTemperature','return {value:'+binding[1]+',modelValue:'+binding[2]+',windFloorApplied:'+binding[3]+'};');
const invalid=[undefined,null,NaN,Infinity,-Infinity,'0','18','',false,true,{},[],new Number(0)];
const inspect=(utciResult,raw,kind,value,label,detail,tone,classified)=>{
 const before=categoryCalls,props=bindCurrent(utciResult,readProvider({apparent_temperature:raw})),node=CurrentUtciHighlight(props);
 assert.equal(node.type,'div');assert.equal(node.props['data-thermal-kind'],kind);
 assert.equal(node.props.style['--current-utci-tone'],tone);
 const [caption,number,description]=node.props.children;
 assert.equal(caption.props.children[0].props.children,label);assert.equal(number.props.children[0],value);
 assert.equal(number.props.children[1].props.children,' °C');assert.equal(description.props.children,detail);
 assert.equal(categoryCalls-before,classified?1:0);
 if(kind==='provider-fallback')assert.match(node.props.title,/UTCI nicht verfügbar/);
};
for(const value of [-60,-40.01,-40,-39.99,-27.01,-27,-26.99,-13.01,-13,-12.99,-.01,0,.01,8.99,9,9.01,25.99,26,26.01,31.99,32,32.01,37.99,38,38.01,45.99,46,46.01,60]){
 const category=actualUtci.utciCategory(value);
 inspect({utci:value},99,'utci',Math.round(value),'UTCI',category.shortLabel,category.color,true);
}
for(const value of invalid){
 assert.ok(Number.isNaN(readProvider({apparent_temperature:value})),'Only actual finite numeric provider values are accepted');
 inspect(null,value,'unavailable','–','UTCI','nicht verfügbar','var(--muted)',false);
 inspect({utci:value},0,'provider-fallback',0,'Gefühlt','Modellwert','var(--muted)',false);
 // Bypass App validation to exercise the component's own runtime boundary.
 const node=CurrentUtciHighlight({value,modelValue:value});
 assert.equal(node.props['data-thermal-kind'],'unavailable');
}
for(const value of [0,-12.4,18.7,46,55]){
 assert.equal(readProvider({apparent_temperature:value}),value);
 inspect(null,value,'provider-fallback',Math.round(value),'Gefühlt','Modellwert','var(--muted)',false);
}
inspect(undefined,0,'provider-fallback',0,'Gefühlt','Modellwert','var(--muted)',false);
inspect({utci:0},null,'utci',0,'UTCI',actualUtci.utciCategory(0).shortLabel,actualUtci.utciCategory(0).color,true);
for(const token of [
 'fast=false,forceFresh=false',
 'if(!forceFresh&&cached&&age<=freshMs)return cached.value',
 'const stationCandidateSnapshots=new Map',
 'if(fast)rememberStationCandidates(snapshotKey,results)',
 'results=dedupeStationCandidates([...results,...recent])'
])assert.ok(weather.includes(token),`Stations-Memorycache ist nicht forceFresh-fähig: ${token}`);
for(const token of [
 'const SHORT_TERM_HORIZON_MS=24*HOUR_MS',
 'const QUARTER_STEP_COUNT=7',
 'base=interpolatedHour(hours,precipitationIntervalStartEpoch)',
 'canonicalLocal=Number(base.localAdjustment)>0',
 'bridgeObservedTemperature(anchorTemperature,assimilatedTemperature',
 'windowStart=nextQuarterEpoch(now),windowEnd=windowStart+6*QUARTER_MS',
 ".slice(0,6);"
])assert.ok(shortTerm.includes(token),`90-min-/24-h-Temperaturpfad ist nicht kanonisch: ${token}`);
assert.ok(contract.includes('Analysecache-Generationen'),'Der Hyperlokalvertrag muss alte Stationsanalyse-Caches bei Algorithmuswechseln ausschließen.');
assert.ok(contract.includes('Fast-Pass')&&contract.includes('Full-Pass'),'Der Übergang zwischen Beobachtungs- und Full-Pass muss vertraglich geschützt sein.');

const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw);assert.equal(pkg.version,baseline.releaseVersion);assert.ok(baseline.requiredRegressionTests.includes(test));
console.log(`MID v${pkg.version}: Current-Temperaturübergang, Cachegeneration, Force-Fresh und 90-min-/24-h-Konsistenz geprüft.`);
