import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [weatherFragment,workerCore,composite,modelContract]=await Promise.all([
 readFile(new URL('../src/weather-src/00-types-models-search.tsfrag',import.meta.url),'utf8'),
 readFile(new URL('../worker-src/00-core-observations.js',import.meta.url),'utf8'),
 readFile(new URL('../worker-src/20-composite-models.js',import.meta.url),'utf8'),
 readFile(new URL('../MID_MODEL_SOURCE_CONTRACT.md',import.meta.url),'utf8')
]);

for(const token of [
 "id:'meteoswiss_icon_ch1'.*bbox:[3,43,18,50]",
 "id:'meteoswiss_icon_ch2'.*bbox:[3,43,18,50]",
 "id:'geosphere_arome_austria'.*bbox:[8,45,18,50]",
 "id:'chmi_aladin_cz_1km'.*bbox:[12,48.5,18.99,51.09]",
 "id:'meteofrance_arome_france_hd'.*bbox:[-8,40,13,53]",
 "id:'meteofrance_arome_france'.*bbox:[-8,40,13,53]",
 "id:'knmi_harmonie_arome_netherlands'.*bbox:[0,49,11.28,56]",
 "id:'ukmo_uk_deterministic_2km'.*bbox:[-12,48,4,62]",
 "id:'dmi_harmonie_arome_europe'.*resolutionKm:2.*bbox:[-44,37,41,70]"
]) assert.match(weatherFragment,new RegExp(token.replaceAll('[','\\[').replaceAll(']','\\]')));

assert.match(weatherFragment,/function candidateApplies\([^\n]+\{\n if\(candidate\.retired\|\|candidate\.id==='geosphere_arome_austria'\)return false;\n if\(candidate\.bbox\)/,'Nach Sunset-Sperre weiterhin vorhandene BBox vor Länderfallback auswerten.');
assert.match(workerCore,/function fusionModelApplies\(model,lat,lon,country\)\{if\(model\.retired\|\|model\.id==='geosphere_arome'\)return false;if\(model\.anchor\)return true;if\(model\.bbox\)/,'Nach Sunset-Sperre weiterhin vorhandene BBox vor Länderfallback auswerten.');
assert.match(workerCore,/id:'meteoswiss_icon_ch1'.*independenceGroup:'meteoswiss-icon'.*bbox:\[3,43,18,50\]/);
assert.match(workerCore,/id:'meteoswiss_icon_ch2'.*independenceGroup:'meteoswiss-icon'.*bbox:\[3,43,18,50\]/);
assert.match(workerCore,/id:'geosphere_arome'.*maxDays:2\.5.*bbox:\[8,45,18,50\]/);
assert.match(workerCore,/id:'dmi_harmonie'.*independenceGroup:'uwc-west-harmonie'.*maxDays:2\.5.*resolutionKm:2.*bbox:\[-44,37,41,70\]/);
assert.match(workerCore,/id:'knmi_harmonie_europe'.*independenceGroup:'uwc-west-harmonie'/);
assert.match(composite,/id:'dmi-harmonie'.*resolutionKm:2.*maxHours:60/);
assert.doesNotMatch(composite,/id:'dmi-harmonie'.*resolutionKm:(?:2\.5|5\.5)/);

const gridSource=(await readFile(new URL('../src/dmiDomain.ts',import.meta.url),'utf8')).replace('export function','function');
assert.ok(workerCore.includes(gridSource),'App and standalone Worker must use the same grid');
const select=(source,start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const workerModels=workerCore.match(/const FORECAST_FUSION_EUROPE=.*;/)[0]+select(workerCore,'const FORECAST_FUSION_MODELS=','\n];')+'\n];';
const {fusionModelApplies,forecastFusionSelection,phaseModelApplies,forecastModelSeriesEntry}=Function(
 workerModels+select(workerCore,'function inDiniGrid','const forecastModelCapabilityCache')+
 composite.match(/function phaseModelApplies[^\n]+/)[0]+
 select(workerCore,'function normalizedModelSuffix','function forecastModelSeries(')+
 ';return {fusionModelApplies,forecastFusionSelection,phaseModelApplies,forecastModelSeriesEntry}')();
const {stripTypeScriptTypes}=await import('node:module');
const mountain=await readFile(new URL('../src/mountainSports.ts',import.meta.url),'utf8');
const {candidateApplies,mountainRegionalModel}=Function(gridSource+stripTypeScriptTypes(
 select(weatherFragment,'function candidateApplies','function modelMetaEpochMs')+
 select(mountain,'const MOUNTAIN_REGIONAL_MODELS','function mountainProfileHorizontalSpanKm'))+
 ';return {candidateApplies,mountainRegionalModel}')();
const dmi=Function('return ('+workerCore.match(/\{id:'dmi_harmonie',.*?\}/)[0]+')')();
const sites=[[64.1466,-21.9426,true],[65.68,-18.1,true],[50.74,7.1,true],[40.42,-3.7,false],[37.98,23.73,false],[38.11,13.36,false],[69,40,false],[NaN,-19,false],[39.671,-25.421997,true],[62.667614,40.069885,true]];
for(const [lat,lon,expected] of sites){
 assert.equal(fusionModelApplies(dmi,lat,lon,'DK'),expected,'DINI '+lat+','+lon);
 assert.equal(phaseModelApplies({...dmi,id:'dmi-harmonie'},lat,lon),expected);
 assert.equal(candidateApplies({...dmi,id:dmi.apiIds[0]},lat,lon,'DK'),expected);
}
const island={country:'Island',latitude:64.1466,longitude:-21.9426};
assert.equal(mountainRegionalModel(island,[]).id,dmi.apiIds[0]);
assert.equal(mountainRegionalModel(island,[{latitude:69,longitude:40}]),undefined);
assert.deepEqual(forecastFusionSelection(65.68,-18.1,'IS').filter(x=>x.independenceGroup===dmi.independenceGroup).map(x=>x.id),[dmi.id]);
const plain={rain:[0]},mixed={...plain,rain_harmonie:[8],rain_knmi_harmonie_arome_europe:[9]};
assert.equal(forecastModelSeriesEntry(mixed,'rain',dmi),undefined);
assert.deepEqual(forecastModelSeriesEntry(plain,'rain',dmi,true).values,[0]);
assert.deepEqual(forecastModelSeriesEntry({...mixed,rain_dmi_harmonie_arome_europe:[2]},'rain',dmi).values,[2]);
// One coordinate is requested. An array of locations is never an ordered list of models.
async function batchOwners(payload,models){
 const source=workerCore.match(/async function fetchForecastFusionModels\([\s\S]*?\n\}/)[0];
 const fixture={OPEN_METEO_FORECAST:'https://example.invalid/',FORECAST_FUSION_DAILY:'rain_sum',FORECAST_FUSION_HOURLY:'rain',WORKER_VERSION:'test',
  fetchWithDeadline:async()=>({ok:true,text:async()=>JSON.stringify(payload)}),
  parseForecastFusionModelPayload:(row,model,apiId,suffixed)=>({...model,successful:!!forecastModelSeriesEntry(row.hourly,'rain',model,!suffixed)}),
  mapConcurrent:async(rows,limit,fn)=>Promise.all(rows.map(fn)),fetchForecastFusionModel:model=>({...model,successful:false}),forecastFusionFreshness:()=>({factor:1})};
 const fetchBatch=Function(...Object.keys(fixture),source+';return fetchForecastFusionModels')(...Object.values(fixture));
 return (await fetchBatch(models,65.68,-18.1)).results.filter(row=>row.successful).map(row=>row.id);
}
const pair=[dmi,{id:'knmi_harmonie_europe',apiIds:['knmi_harmonie_arome_europe']}];
assert.deepEqual(await batchOwners([{hourly:plain},{hourly:plain}],pair),[]);
assert.deepEqual(await batchOwners({hourly:plain},[dmi]),[dmi.id]);
assert.deepEqual(await batchOwners({hourly:{rain_dmi_harmonie_arome_europe:[0]}},pair),[dmi.id]);
// Exercise the real aggregate parser and single-model transport, not just suffix helpers.
const {runInNewContext}=await import('node:vm');
const workerCode=(await readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8')).replace(/^export \{[^\n]*\};?\s*$/gm,'').replace(/^export default/m,'const midWorkerDefault =');
const api=runInNewContext(workerCode+'\n;({parseForecastFusionModelPayload,weatherBundleIssues,FORECAST_FUSION_MODELS})',{TextEncoder},{timeout:5000});
const actualModels=api.FORECAST_FUSION_MODELS.filter(m=>['dmi_harmonie','knmi_harmonie','knmi_harmonie_europe'].includes(m.id));
assert.equal(actualModels.length,3);
for(const model of actualModels){
 const provider=model.apiIds[0],daily={time:['2026-12-29'],temperature_2m_max_knmi_seamless:[2],temperature_2m_max_dmi_harmonie:[8],temperature_2m_max_harmonie:[4]};
 assert.equal(api.parseForecastFusionModelPayload({daily},model,provider,true).successful,false,model.id+' must not own an unrequested suffix');
 const exact={time:daily.time,['temperature_2m_max_'+provider]:[7]};
 const accepted=api.parseForecastFusionModelPayload({daily:exact},model,provider,true);
 assert.equal(accepted.successful,true);
 assert.equal(accepted.days[0].max,7);
}
// A missing cloud observation is not a zero cloud observation (nor a reason to discard independent temperature/wind).
const hourly={time:Array.from({length:12},(_,i)=>new Date(Date.UTC(2026,11,29,i)).toISOString())};
for(const [key,value] of Object.entries({temperature_2m:5,dew_point_2m:2,pressure_msl:1010,wind_speed_10m:8,wind_gusts_10m:12,wind_direction_10m:270,precipitation:0,precipitation_probability:0,rain:0,showers:0,snowfall:0,weather_code:3,cloud_cover:null,cloud_cover_low:null,relative_humidity_2m:80,sunshine_duration:0,is_day:1}))hourly[key]=Array(12).fill(value);
const actualDmi=actualModels.find(m=>m.id==='dmi_harmonie'),payload={daily:{time:['2026-12-29'],temperature_2m_max:[5],temperature_2m_min:[2],precipitation_sum:[1],rain_sum:[1],showers_sum:[0],snowfall_sum:[0]},hourly};
const runSingle=async p=>await runInNewContext(workerCode+'\n;fetchWithDeadline=async()=>({ok:true,text:async()=>JSON.stringify(payload)});fetchForecastFusionModel(model,65.68,-18.1,undefined,{},false)',{TextEncoder,URLSearchParams,payload:p,model:actualDmi},{timeout:5000});
const missingCloud=await runSingle(payload);
assert.equal(missingCloud.hours.length,12);
assert.equal(missingCloud.hours[0].temperature,5);
assert.equal(missingCloud.hours[0].wind,8);
assert.ok(Number.isNaN(missingCloud.hours[0].cloud));
assert.equal(missingCloud.weatherBundleReady,false);
assert.ok(api.weatherBundleIssues(missingCloud.hours[0]).includes('unvollständiges Wetterbündel'));
const clear=await runSingle({...payload,hourly:{...hourly,cloud_cover:Array(12).fill(0)}});
assert.equal(clear.hours[0].cloud,0);
assert.equal(clear.weatherBundleReady,true);
// Independent daily values remain valid when the deterministic model supplies no probability.
const noPop=await runSingle({...payload,hourly:{...hourly,precipitation_probability:Array(12).fill(null)}});
assert.equal(noPop.successful,true);
assert.equal(noPop.days[0].precipitation,1);
assert.ok(Number.isNaN(noPop.days[0].probability));
assert.equal(noPop.hours.length,0);
assert.equal(noPop.weatherBundleReady,false);
const swiss={bbox:[3,43,18,50],countries:['CH']};
const austria={bbox:[8,45,18,50],countries:['AT']};
const hrrr={bbox:[-130,20,-60,55],countries:['US','CA']};
assert.equal(fusionModelApplies(swiss,48.58,7.75,'FR'),true,'ICON-CH soll innerhalb seines Modellgebiets grenzüberschreitend nutzbar sein.');
assert.equal(fusionModelApplies(swiss,46.8,25,'CH'),false,'Ländercode darf eine vorhandene Modell-BBox nicht überstimmen.');
assert.equal(fusionModelApplies(austria,48.14,11.58,'DE'),true,'Aktive Österreich-Regionalmodelle dürfen ihr geprüftes Gebiet grenzüberschreitend abdecken.');
assert.equal(fusionModelApplies({...austria,id:'geosphere_arome'},48.14,11.58,'DE'),false,'Das seit04.11. eingestellte AROME bleibt auch innerhalb seiner alten BBox gesperrt.');
assert.equal(fusionModelApplies({...swiss,retired:true},48.58,7.75,'FR'),false,'Retired vor BBox und Länderfallback prüfen.');
assert.equal(fusionModelApplies(hrrr,70,-100,'CA'),false,'HRRR darf nicht pauschal ganz Kanada nur wegen des Ländercodes abdecken.');

assert.match(modelContract,/Reales Modellgebiet vor Ländergrenze/);
assert.match(modelContract,/UWC-West/);
console.log('Regionale Modellgebiete, grenzüberschreitende Nutzung und Unabhängigkeitsgruppen geprüft.');
