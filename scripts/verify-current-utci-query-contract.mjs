import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const root=new URL('../',import.meta.url),ts=createRequire(import.meta.url)('typescript-strada');
const [weather,weatherSource,worker,workerSource]=await Promise.all([
 readFile(new URL('src/weather.ts',root),'utf8'),
 readFile(new URL('src/weather-src/00-types-models-search.tsfrag',root),'utf8'),
 readFile(new URL('worker/metar-proxy.js',root),'utf8'),
 readFile(new URL('worker-src/00-core-observations.js',root),'utf8')
]);

// Execute the production functions. Only their transport/cache boundaries are
// replaced; no live provider call, timer or persisted cache is needed here.
function declarations(source,fileName,names){
 const parsed=ts.createSourceFile(fileName,source,ts.ScriptTarget.Latest,true),found=new Map();
 for(const statement of parsed.statements){
  if(ts.isFunctionDeclaration(statement)&&statement.name&&names.includes(statement.name.text))found.set(statement.name.text,statement.getText(parsed));
  if(ts.isVariableStatement(statement))for(const declaration of statement.declarationList.declarations){
   if(ts.isIdentifier(declaration.name)&&names.includes(declaration.name.text))found.set(declaration.name.text,`const ${declaration.getText(parsed)};`);
  }
 }
 for(const name of names)assert.ok(found.has(name),`${fileName}: production declaration ${name} missing`);
 return names.map(name=>found.get(name)).join('\n');
}
function runtime(source,fileName,names,dependencies){
 const compiled=ts.transpileModule(declarations(source,fileName,names),{
  fileName,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true
 });
 assert.equal(compiled.diagnostics?.length??0,0,`${fileName}: transpilation failed`);
 const rejectNetwork=()=>{throw new Error('Unmocked network access is forbidden in this query contract test');};
 return new Function('fetch',...Object.keys(dependencies),compiled.outputText+`\nreturn {${names.join(',')}};`)(rejectNetwork,...Object.values(dependencies));
}

assert.equal(declarations(weather,'weather.ts',['forecastQuery']),declarations(weatherSource,'weather.ts',['forecastQuery']),'Generated direct query must match its canonical source');
const workerQueryDeclarations=['CORE_FORECAST_CURRENT','CORE_FORECAST_MINUTELY','CORE_FORECAST_HOURLY','CORE_FORECAST_DAILY','openMeteoCoreForecast'];
assert.equal(declarations(worker,'worker.js',workerQueryDeclarations),declarations(workerSource,'worker.js',workerQueryDeclarations),'Generated Worker query must match its canonical source');

const location={lat:50.78,lon:7.06,elevation:53,timeZone:'Europe/Berlin'};
// Independent expected sets: agreement between two production requests cannot
// prove preservation when both omit the same field.
const mandatoryFields={
 current:['temperature_2m','relative_humidity_2m','dew_point_2m','apparent_temperature','is_day','precipitation','rain','showers','snowfall','weather_code','cloud_cover','cloud_cover_low','cloud_cover_mid','cloud_cover_high','pressure_msl','wind_speed_10m','wind_direction_10m','wind_gusts_10m','uv_index','visibility','cape','sunshine_duration'],
 minutely_15:['precipitation_probability','precipitation','rain','showers','snowfall','weather_code','sunshine_duration'],
 hourly:['temperature_2m','relative_humidity_2m','dew_point_2m','apparent_temperature','precipitation_probability','precipitation','rain','showers','snowfall','weather_code','cloud_cover','cloud_cover_low','cloud_cover_mid','cloud_cover_high','pressure_msl','wind_speed_10m','wind_direction_10m','wind_gusts_10m','uv_index','visibility','cape','lifted_index','convective_inhibition','total_column_integrated_water_vapour','is_day','sunshine_duration'],
 daily:['weather_code','temperature_2m_max','temperature_2m_min','sunrise','sunset','moonrise','moonset','moon_phase','precipitation_sum','rain_sum','showers_sum','snowfall_sum','precipitation_hours','precipitation_probability_max','wind_speed_10m_max','wind_gusts_10m_max','wind_direction_10m_dominant','uv_index_max','sunshine_duration']
};
const requestContract={latitude:'50.78',longitude:'7.06',elevation:'53',timezone:'Europe/Berlin',models:'best_match',wind_speed_unit:'kn',forecast_days:'14',past_hours:'25',forecast_hours:'336',forecast_minutely_15:'24',past_minutely_15:'4'};
function assertQuery(url){
 assert.equal(url.origin,'https://api.open-meteo.com');
 assert.equal(url.pathname,'/v1/forecast');
 for(const [name,value]of Object.entries(requestContract))assert.equal(url.searchParams.get(name),value,`Query dimension ${name}`);
 for(const [dimension,expected]of Object.entries(mandatoryFields)){
  const fields=url.searchParams.get(dimension)?.split(',')??[];
  assert.equal(new Set(fields).size,fields.length,`No duplicate ${dimension} fields`);
  assert.deepEqual([...fields].sort(),[...expected].sort(),`${dimension} field set retains every contracted field`);
 }
 assert.ok(url.searchParams.get('hourly')?.split(',').includes('uv_index'),'Hourly UVI remains independently requested');
}
function fixture(value,present){
 const current={time:'2026-06-21T12:15',interval:900,temperature_2m:23,relative_humidity_2m:55,dew_point_2m:13.5,apparent_temperature:24,is_day:1,cloud_cover:25,wind_speed_10m:7};
 if(present)current.uv_index=value;
 return{latitude:location.lat,longitude:location.lon,elevation:location.elevation,timezone:location.timeZone,utc_offset_seconds:7200,current,
  hourly:{time:['2026-06-21T12:00','2026-06-21T13:00'],uv_index:[8.1,9.2]},
  daily:{time:['2026-06-21'],uv_index_max:[10.3]}};
}
function assertCurrent(actual,original){
 assert.deepEqual(actual.current,original.current,'Current payload must remain untouched, including time/interval and UVI');
 assert.equal(Object.hasOwn(actual.current,'uv_index'),Object.hasOwn(original.current,'uv_index'),'Missing current UVI must not be synthesized');
 assert.deepEqual(actual.hourly,original.hourly,'Hourly values remain separate');
 assert.deepEqual(actual.daily,original.daily,'Daily values remain separate');
}

const cases=[{name:'zero',value:0,present:true},{name:'positive',value:3.7,present:true},{name:'null',value:null,present:true},{name:'missing',present:false}];
let directRequests=0,workerRequests=0,sharedDeletionRejections=0;
for(const testCase of cases){
 const directPayload=fixture(testCase.value,testCase.present),originalDirect=structuredClone(directPayload),directCalls=[];
 let cleanups=0;
 const direct=runtime(weather,'weather.ts',['forecastCoreTimeZone','coreForecastZone','validCoreForecastOffset','validCoreForecastTimeBasis','ensembleRequestElevation','providerElevationMatches','forecastCoreDimensions','forecastQuery','primaryCoreForecast','matchesCoreForecastElevation','directOpenMeteoCoreForecast'],{
  linkedTimeoutSignal:()=>({signal:new AbortController().signal,cleanup:()=>{cleanups++;}}),
  guardedOpenMeteoJson:async(url,init,options)=>{
   assert.equal(directCalls.length,0,'Direct path must make one outbound request');
   const parsed=new URL(url);assertQuery(parsed);directCalls.push(parsed);
   assert.equal(init.cache,'no-store');assert.equal(options.priority,'foreground');
   return directPayload;
  }
 });
 const query=direct.forecastQuery(location.lat,location.lon,{timeZone:location.timeZone,elevation:location.elevation});
 assertQuery(new URL(`https://api.open-meteo.com/v1/forecast?${query}`));
 const directResult=await direct.directOpenMeteoCoreForecast(location.lat,location.lon,undefined,'foreground',{timeZone:location.timeZone,elevation:location.elevation});
 assert.equal(directCalls.length,1,`${testCase.name}: one direct transport call`);
 assert.equal(cleanups,1,'Direct request lifecycle is cleaned up');
 assertCurrent(directResult,originalDirect);assert.deepEqual(directPayload,originalDirect,'Direct response input must not be mutated');
 directRequests+=directCalls.length;

 const workerPayload=fixture(testCase.value,testCase.present),originalWorker=structuredClone(workerPayload),workerCalls=[],writes=[];
 let cacheReads=0;
 const workerRuntime=runtime(worker,'worker.js',[
  'WORKER_VERSION','OPEN_METEO_FORECAST','CORE_FORECAST_CURRENT','CORE_FORECAST_MINUTELY','CORE_FORECAST_HOURLY','CORE_FORECAST_DAILY','CORE_FORECAST_EDGE_FRESH_MS','CORE_FORECAST_EDGE_CACHE_VERSION',
  'number','coreForecastZone','coreForecastTimeZone','coreForecastElevation','coreForecastMatchesElevation','validCoreForecastTimeBasis','validCoreForecastPayload','openMeteoCoreForecast'
 ],{
  readCoreForecastEdgeCache:async()=>{cacheReads++;return null;},
  writeCoreForecastEdgeCache:async(...args)=>{writes.push(args);},
  fetchWithDeadline:async(url)=>{
   workerCalls.push(new URL(url));
   return new Response(JSON.stringify(workerPayload),{status:200,headers:{'content-type':'application/json'}});
  },
  json:(value,status=200,headers={})=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json',...headers}})
 });
 const response=await workerRuntime.openMeteoCoreForecast(new URL('https://worker.invalid/?mode=forecast-core&lat=50.78&lon=7.06&elevation=53&timezone=Europe%2FBerlin'));
 assert.equal(workerCalls.length,1,`${testCase.name}: one Worker transport call`);
 assertQuery(workerCalls[0]);
 assert.equal(response.status,200,`${testCase.name}: Worker returned a complete forecast`);
 const workerResult=await response.json();
 assert.equal(cacheReads,1);assert.equal(writes.length,1);
 assertCurrent(workerResult,originalWorker);assertCurrent(writes[0][4],originalWorker);assert.deepEqual(workerPayload,originalWorker,'Worker response input must not be mutated');
 assert.equal(workerResult._mid_core_proxy.provider,'Open-Meteo Best Match');assert.equal(workerResult._mid_core_proxy.fallback,false);
 for(const field of ['current','hourly','daily','minutely_15'])assert.equal(workerCalls[0].searchParams.get(field),directCalls[0].searchParams.get(field),`${field}: direct/Worker query parity`);
 if(testCase.name==='zero')for(const [dimension,removed]of [
  ['current','uv_index'],['minutely_15','sunshine_duration'],['hourly','temperature_2m'],['daily','temperature_2m_max']
 ]){
  const mutants=[directCalls[0],workerCalls[0]].map(original=>{
   const changed=new URL(original);const fields=changed.searchParams.get(dimension).split(',');
   assert.ok(fields.includes(removed),'Deletion counterexample must remove a present production field');
   changed.searchParams.set(dimension,fields.filter(field=>field!==removed).join(','));return changed;
  });
  assert.equal(mutants[0].searchParams.get(dimension),mutants[1].searchParams.get(dimension),'Shared deletion still satisfies direct/Worker parity');
  for(const mutant of mutants){
   assert.throws(()=>assertQuery(mutant),new RegExp(`${dimension} field set`),`Shared ${dimension}/${removed} deletion must fail independently of parity`);
   sharedDeletionRejections++;
  }
 }
 workerRequests+=workerCalls.length;
}
assert.equal(directRequests,cases.length);assert.equal(workerRequests,cases.length);
assert.equal(sharedDeletionRejections,8,'Every query dimension must reject the shared deletion on both request paths');
console.log(`Current UTCI query contract: ${cases.length}/4 payload cases passed through actual direct and Worker functions; ${directRequests} direct + ${workerRequests} Worker mock requests, zero network calls. Complete current/minutely_15/hourly/daily field sets, ${sharedDeletionRejections} shared-deletion rejections, original current UVI 0/positive/null/missing, query parity, wind/time dimensions and no hourly substitution verified.`);
