import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const [app,analysisCache,weather,baseline]=await Promise.all([
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/analysisCache.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/weather.ts',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];
const need=(text,token,label)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};

need(analysisCache,'nearbyRadiusM=450','Analysecache-Nahbereich fehlt');

for(const token of [
 'readAnalysisCacheEntry',
 'stationCacheEntryForLocation',
 "readAnalysisCache<Station>('station-provisional'",
 "readAnalysisCache<any>('air-quality'",
 "readAnalysisCache<RadarNowcast>('radar'",
 "readAnalysisCache<RadarHistory>('radar-history'",
 "readAnalysisCache<ThunderstormNowcast>('thunderstorm'",
 "readAnalysisCache<HeavyRainBase>('heavy-rain'",
 'lastPushSyncSignature',
 'signature===lastPushSyncSignature.current'
])need(app,token,'Appweiter Wiederverwendungs-Vertrag fehlt');

// Official warnings reuse the common Worker cache, with the original point and
// full query identity. A nearby analysis cache is unsafe across warning areas.
need(app,'officialWarnings(loc.latitude,loc.longitude,loc.country_code||loc.country,loc.name,loc.admin1,loc.admin2,warningController.signal)','Punktgebundener Warnadapter fehlt');
if(app.includes("writeAnalysisCache('official-warnings'"))failures.push('Doppelter Warncache darf den ursprünglichen Quellenzeitpunkt nicht neu setzen.');

for(const token of [
 "REVERSE_LOCATION_CACHE_PREFIX='mid:reverse-location:v1:'",
 'REVERSE_LOCATION_CACHE_FRESH_MS=14*86400000',
 'REVERSE_LOCATION_CACHE_NEARBY_M=650',
 "AIR_QUALITY_CACHE_PREFIX='mid:air-quality:v2:'",
 'AIR_QUALITY_FRESH_MS=15*60000',
 'AIR_QUALITY_STALE_MS=2*3600000',
 'const fresh=cachedEeaStation(lat,lon,7*86400000,5000)',
 'maxAgeMs:24*3600000',
 "FORECAST_CORE_CACHE_PREFIX='mid:forecast-core:v5:'",
 'FORECAST_CORE_FRESH_MS=8*60*1000'
])need(weather,token,'Quellen-Cache-Vertrag fehlt');

if(app.includes('Dezente Vergleichsskala je Parameter'))failures.push('Prompt-Begriff „dezent“ ist noch in einer sichtbaren AQI-Erklärung enthalten.');
const parsed=JSON.parse(baseline);
if(!parsed.requiredRegressionTests?.includes('scripts/test-location-return-request-reuse-095322.mjs'))failures.push('Neue Request-Reuse-Regression ist nicht als Required Regression geschützt.');

const ts=createRequire(import.meta.url)('typescript-strada');
const compiled=ts.transpileModule(analysisCache,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022},reportDiagnostics:true,fileName:'analysisCache.ts'});
const diagnostics=(compiled.diagnostics||[]).filter(item=>item.category===ts.DiagnosticCategory.Error);
assert.equal(diagnostics.length,0,diagnostics.map(item=>ts.flattenDiagnosticMessageText(item.messageText,' ')).join('\n'));
const moduleUrl=`data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`;
let scenarioId=0,behaviorChecks=0;
const freshCache=()=>import(`${moduleUrl}#scenario-${++scenarioId}`);
const realNow=Date.now,epoch=Date.parse('2026-12-12T12:00:00Z');
let now=epoch;
const check=async(label,run)=>{now=epoch;try{await run();behaviorChecks++}catch(error){failures.push(`Analysecache: ${label}: ${error instanceof Error?error.message:String(error)}`)}};
Date.now=()=>now;
try{
 await check('exakte Daten und Quellmetadaten bleiben erhalten',async()=>{
  const cache=await freshCache(),payload={temperature:-70,precipitation:0,missing:null,extreme:9999,source:'Original',forecast:{validAt:'2035-01-01T00:00:00Z',values:[null,0,42]}};
  cache.writeAnalysisCache('station',51,7,payload);
  assert.deepEqual(cache.readAnalysisCacheEntry('station',51,7,60_000),{savedAt:epoch,value:payload,distanceM:0});
  assert.deepEqual(cache.readAnalysisCache('station',51,7,60_000),payload);
  cache.writeAnalysisCache('zero',0,0,0);
  cache.writeAnalysisCache('zero',0,0,null);
  cache.writeAnalysisCache('zero',0,0,undefined);
  assert.equal(cache.readAnalysisCache('zero',0,0,0,0),0);
 });
 await check('gültige Nullkoordinaten, Pole und Datumsgrenze',async()=>{
  const cache=await freshCache();
  for(const [index,[latitude,longitude]]of [[0,0],[90,180],[-90,-180],[90,-180],[-90,180],[51,-7]].entries()){
   const kind=`boundary-${index}`,value={latitude,longitude};
   cache.writeAnalysisCache(kind,latitude,longitude,value);
   assert.deepEqual(cache.readAnalysisCache(kind,latitude,longitude,0,0),value);
  }
 });
 await check('ungültige Abfragekoordinaten liefern keine fremden Daten',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',51,7,{origin:'Germany'});
  for(const latitude of [NaN,Infinity,-Infinity,90.0001,-90.0001,411,-411,'51',null,undefined,true])assert.equal(cache.readAnalysisCacheEntry('station',latitude,7,60_000),null,`Breite ${String(latitude)}`);
  for(const longitude of [NaN,Infinity,-Infinity,180.0001,-180.0001,367,-367,'7',null,undefined,true])assert.equal(cache.readAnalysisCacheEntry('station',51,longitude,60_000),null,`Länge ${String(longitude)}`);
 });
 await check('ungültige Richtlinien sperren auch exakte Treffer',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',51,7,{origin:'Germany'});
  for(const ttl of [NaN,Infinity,-Infinity,-1,'60000',null,undefined,true])assert.equal(cache.readAnalysisCacheEntry('station',51,7,ttl),null,`TTL ${String(ttl)}`);
  for(const radius of [NaN,Infinity,-Infinity,-1,'450',null,true])assert.equal(cache.readAnalysisCacheEntry('station',51,7,60_000,radius),null,`Radius ${String(radius)}`);
  now+=2*3600000;
  assert.equal(cache.readAnalysisCacheEntry('station',51,7,NaN),null);
 });
 await check('ungültiger Radius öffnet keine weiträumige Suche',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',48,2,{origin:'France'});
  for(const radius of [NaN,Infinity,-Infinity,-1,null,'450'])assert.equal(cache.readAnalysisCacheEntry('station',45,1,60_000,radius),null);
 });
 await check('Null-TTL und Ablaufgrenze sind einschließlich definiert',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',51,7,{value:1});
  assert.equal(cache.readAnalysisCache('station',51,7,0)?.value,1);
  now=epoch+1;assert.equal(cache.readAnalysisCache('station',51,7,0),null);
  now=epoch+60_000;assert.equal(cache.readAnalysisCache('station',51,7,60_000)?.value,1);
  now=epoch+60_001;assert.equal(cache.readAnalysisCache('station',51,7,60_000),null);
 });
 await check('Uhrenrücksprung verleiht Zukunftseinträgen keine Frische',async()=>{
  const cache=await freshCache();now=epoch+60_000;cache.writeAnalysisCache('station',51,7,{value:1});
  now=epoch;assert.equal(cache.readAnalysisCacheEntry('station',51,7,60_000),null);
  assert.equal(cache.readAnalysisCacheEntry('station',51.001,7,60_000),null);
 });
 await check('ungültige Uhrzeiten liefern keinen Treffer und überschreiben nichts',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',51,7,{value:'original'});
  for(const invalidNow of [NaN,Infinity,-Infinity,'1797076800000',null]){
   now=invalidNow;
   assert.equal(cache.readAnalysisCacheEntry('station',51,7,60_000),null,`Uhr ${String(invalidNow)}`);
   cache.writeAnalysisCache('station',51,7,{value:'invalid replacement'});
   now=epoch;
   assert.equal(cache.readAnalysisCache('station',51,7,60_000)?.value,'original');
  }
 });
 await check('Nahbereich hält Standard und ausdrückliche Radiusgrenzen ein',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',0,0,{value:'origin'});
  const inside=cache.readAnalysisCacheEntry('station',0.004,0,60_000);
  assert.equal(inside?.value.value,'origin');assert.ok(inside.distanceM>444&&inside.distanceM<445);
  assert.equal(cache.readAnalysisCacheEntry('station',0.0041,0,60_000),null);
  assert.equal(cache.readAnalysisCache('station',0.005,0,60_000,600)?.value,'origin');
  assert.equal(cache.readAnalysisCacheEntry('station',0.003,0,60_000,333),null);
  assert.equal(cache.readAnalysisCache('station',0.003,0,60_000,334)?.value,'origin');
  assert.equal(cache.readAnalysisCacheEntry('station',0.003,0,60_000,0),null);
 });
 await check('Nahbereich bevorzugt neuere Daten vor kürzerer Entfernung',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',0,0,{value:'older close'});
  now+=10;cache.writeAnalysisCache('station',0.003,0,{value:'newer distant'});
  now+=10;assert.equal(cache.readAnalysisCache('station',0.001,0,60_000)?.value,'newer distant');
 });
 await check('bei gleicher Schreibzeit gewinnt der nähere Treffer',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',0.004,0,{value:'distant first'});
  cache.writeAnalysisCache('station',0.002,0,{value:'close second'});
  assert.equal(cache.readAnalysisCache('station',0.001,0,60_000)?.value,'close second');
 });
 await check('Nahbereich verwendet eine gemeinsame inklusive Ablaufgrenze',async()=>{
  const cache=await freshCache(),ttl=60_000;cache.writeAnalysisCache('station',0.004,0,{value:'distant first'});
  cache.writeAnalysisCache('station',0.002,0,{value:'close second'});
  let clockReads=0;Date.now=()=>epoch+ttl+clockReads++;
  try{
   assert.equal(cache.readAnalysisCache('station',0.001,0,ttl)?.value,'close second');
   assert.equal(clockReads,1,'Eine Standortabfrage benötigt einen gemeinsamen Zeitstand.');
  }finally{Date.now=()=>now}
 });
 await check('bestehender gerundeter Schlüsseltreffer behält Vorrang',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',51.1234,7.1234,{value:'exact bucket'});
  now+=10;cache.writeAnalysisCache('station',51.124,7.124,{value:'newer nearby'});
  const entry=cache.readAnalysisCacheEntry('station',51.12349,7.12349,60_000);
  assert.equal(entry?.value.value,'exact bucket');assert.equal(entry.distanceM,0);
 });
 await check('Stations- und vorläufige Analysen bleiben getrennt',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('station',51,7,{value:'enriched'});
  cache.writeAnalysisCache('station-provisional',51,7,{value:'provisional'});
  assert.equal(cache.readAnalysisCache('station',51,7,60_000)?.value,'enriched');
  assert.equal(cache.readAnalysisCache('station-provisional',51,7,60_000)?.value,'provisional');
  assert.equal(cache.readAnalysisCache('radar',51,7,60_000),null);
 });
 await check('Kapazität von 24 Einträgen gilt getrennt pro Datenart',async()=>{
  const cache=await freshCache();cache.writeAnalysisCache('radar',1,0,{value:'separate'});
  for(let index=1;index<=25;index++){now++;cache.writeAnalysisCache('station',index,0,{index})}
  assert.equal(cache.readAnalysisCache('station',1,0,60_000,0),null);
  for(let index=2;index<=25;index++)assert.equal(cache.readAnalysisCache('station',index,0,60_000,0)?.index,index);
  assert.equal(cache.readAnalysisCache('radar',1,0,60_000,0)?.value,'separate');
 });
 await check('ungültige Schreibkoordinaten verdrängen keine gültigen Einträge',async()=>{
  const cache=await freshCache();
  for(let index=1;index<=24;index++){now++;cache.writeAnalysisCache('station',index,0,{index})}
  for(const latitude of [NaN,Infinity,-Infinity,90.0001,-90.0001,411,-411,'51',null,undefined,true]){now++;cache.writeAnalysisCache('station',latitude,7,{invalid:true})}
  for(const longitude of [NaN,Infinity,-Infinity,180.0001,-180.0001,367,-367,'7',null,undefined,true]){now++;cache.writeAnalysisCache('station',51,longitude,{invalid:true})}
  for(let index=1;index<=24;index++)assert.equal(cache.readAnalysisCache('station',index,0,60_000,0)?.index,index);
  cache.writeAnalysisCache('invalid-source',411,7,{invalid:true});
  assert.equal(cache.readAnalysisCacheEntry('invalid-source',51,7,60_000),null);
 });
}finally{Date.now=realNow}

if(failures.length){console.error(`Standort-Rückkehr-/Datenverkehrsprüfung fehlgeschlagen:\n- ${failures.join('\n- ')}`);process.exit(1)}
console.log('Standort-Rückkehr geprüft: Kernforecast, Stations-/AQI-/Radar-/Warn-/Hazard-Quellen, Reverse-Geocoding und Push-Sync vermeiden unnötige Wiederholungsabrufe; manueller Fresh-Reload bleibt separat möglich.');
console.log(`Analysecache: ${behaviorChecks} Verhaltensgruppen für Standort-, Zeit- und Richtlinienintegrität bestanden.`);
