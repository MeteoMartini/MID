import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const ts=require('typescript-strada');
const [quality,weather,workerClient,worker,pkg,baseline]=await Promise.all([
 readFile(new URL('../src/sourceQuality.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/weather.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/workerClient.ts',import.meta.url),'utf8'),
 readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const failures=[];
const need=(label,text,token)=>{if(!text.includes(token))failures.push(`${label}: ${token}`)};

for(const token of [
 'export function sourcePolicyFor(',
 'export function fieldWeightPolicy(',
 'export function fieldSiteCompatibility(',
 'export function precipitationIntervalMinutes(',
 'export function normalisePrecipitationAccumulation(',
 'sensitiveAllowed:false',
 'GENERIC_OFFICIAL'
])need('Quellenregister',quality,token);
for(const token of [
 "fieldWeightPolicy(observation.provider??s.provider,observation.networkClass??s.networkClass,field)",
 'fieldSiteCompatibility(field,targetUrban,candidateSiteClass(s))',
 'normalisePrecipitationAccumulation(value,precipitationIntervalMinutes(',
 'const localBackgroundCache=new Map',
 'const LOCAL_BACKGROUND_FRESH_MS=5*60000',
 'const LOCAL_BACKGROUND_STALE_MS=30*60000',
 'localBackgroundCacheAgeValid(cached,Date.now(),LOCAL_BACKGROUND_FRESH_MS)',
 'localBackgroundCacheAgeValid(cached,Date.now(),LOCAL_BACKGROUND_STALE_MS)',
 'localBackgroundCacheAgeValid(rawMemory,now,LOCAL_BACKGROUND_STALE_MS)',
 'localBackgroundCacheAgeValid(rawStored,now,LOCAL_BACKGROUND_STALE_MS)',
 'age<=20*60000',
 'const stationAnalysisCache=new Map',
 'freshMs=fast?4*60000:6*60000',
 'staleFallback:true',
 'support=Math.min(.98',
 'maxAgeMs:fast?180000:300000',
 'staleIfErrorMs:fast?600000:1200000'
])need('Hyperlokale Performance/Genauigkeit',weather,token);
for(const token of [
 'maxAgeMs?:number',
 'staleIfErrorMs?:number',
 'const workerResponseCache=new Map',
 'const workerEndpointHealth=new Map',
 'function endpointBlocked(',
 'failures>=4?Date.now()+120000:failures>=2?Date.now()+30000:0',
 'function staleWorkerPayload<'
])need('Workerzugriff',workerClient,token);
for(const token of [
 'precipitationMinutes:w?.precipitation_10',
 "fieldTemporalResolutionMinutes:{temperature:10,dewPoint:10,humidity:10,pressure:10",
 'precipitationMinutes:60,provider:`Synoptic Data / MesoWest-MADIS',
 "'cache-control':'public, max-age=120, stale-while-revalidate=300'"
])need('Worker-Quellenvertrag',worker,token);
need('Package-Test',pkg,'test:source-quality-performance');
need('Baseline-Test',baseline,'scripts/test-source-quality-performance-08210.mjs');

try{
 const compiled=ts.transpileModule(quality,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022,strict:true},reportDiagnostics:true,fileName:'sourceQuality.ts'});
 if(compiled.diagnostics?.length)failures.push('Quellenregister konnte nicht transpiliert werden.');
 else{
  const module=await import(`data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`);
  const dwd=module.sourcePolicyFor('DWD Open Data / Bright Sky','official'),generic=module.sourcePolicyFor('National Weather Service','official'),citizen=module.sourcePolicyFor('openSenseMap / senseBox','citizen'),wind=module.fieldWeightPolicy('DWD Open Data','official','windDirection'),temperature=module.fieldWeightPolicy('DWD Open Data','official','temperature');
  if(!dwd.sensitiveAllowed||citizen.sensitiveAllowed)failures.push('Sensible Felder sind nicht korrekt nach Quelle geschützt.');
  if(dwd.precipitationMinutes!==10||generic.precipitationMinutes!==60)failures.push('Explizite DWD- und generische amtliche Niederschlagsintervalle sind fehlerhaft.');
  if(!(wind.distanceScaleKm>temperature.distanceScaleKm))failures.push('Wind erhält keine größere räumliche Repräsentativität als Temperatur.');
  if(Math.abs(module.normalisePrecipitationAccumulation(1,10,60)-6)>.001)failures.push('10-Minuten-Niederschlag wird nicht korrekt auf 60 Minuten normalisiert.');
  if(Math.abs(module.fieldSiteCompatibility('temperature','urban','rural')-.58)>.001)failures.push('Standorttyp-Kompatibilität wird nicht korrekt gewichtet.');
 }
}catch(error){failures.push(error instanceof Error?error.message:String(error))}

// Qualify the exact runtime predicate, not its former source spelling.
// Full cache restore/fallback/clock-shift behavior is exercised in the native unit suite.
try{
 const helpers=weather.split('\n').filter(line=>line.startsWith('function localBackgroundCacheAgeValid('));
 if(helpers.length!==1)throw new Error('Exactly one cache-age predicate required.');
 const compiled=ts.transpileModule(helpers[0]+'\nexport {localBackgroundCacheAgeValid};',{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022,strict:true},reportDiagnostics:true,fileName:'cacheAge.ts'});
 if(compiled.diagnostics?.length)throw new Error('Cache-age predicate could not be transpiled.');
 const {localBackgroundCacheAgeValid:valid}=await import(`data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`);
 const now=10000000;
 for(const limit of [5*60000,30*60000]){
  for(const [age,expected] of [[-1,false],[0,true],[1,true],[limit,true],[limit+1,false],[NaN,false],[Infinity,false],[-Infinity,false]]){
   if(valid({at:now-age},now,limit)!==expected)failures.push(`Cache age boundary: limit=${limit}, age=${age}`);
  }
 }
 for(const [entry,clock,limit] of [[null,now,300000],[undefined,now,300000],[{at:now},NaN,300000],[{at:now},Infinity,300000],[{at:now},now,-1],[{at:now},now,NaN],[{at:now},now,Infinity]]){
  if(valid(entry,clock,limit)!==false)failures.push('Invalid cache age input admitted.');
 }
}catch(error){failures.push(error instanceof Error?error.message:String(error))}

if(failures.length){console.error('Quellen-/Performanceprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Quellenqualität und Abrufbudget geprüft: feldspezifische Gewichtung, Niederschlagsintervalle, Restfeld-Dämpfung, Kurzzeit-/Stale-Caches und Worker-Circuit-Breaker sind geschützt.');
