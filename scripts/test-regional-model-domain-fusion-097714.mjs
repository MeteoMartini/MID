import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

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
 "id:'chmi_aladin_cz_1km'.*bbox:[11,47,20,52]",
 "id:'meteofrance_arome_france_hd'.*bbox:[-8,40,13,53]",
 "id:'meteofrance_arome_france'.*bbox:[-8,40,13,53]",
 "id:'knmi_harmonie_arome_netherlands'.*bbox:[-2,48,12,56]",
 "id:'ukmo_uk_deterministic_2km'.*bbox:[-12,48,4,62]",
 "id:'dmi_harmonie_arome_europe'.*resolutionKm:2.*bbox:[-15,35,32,72]"
]) assert.match(weatherFragment,new RegExp(token.replaceAll('[','\\[').replaceAll(']','\\]')));

assert.match(weatherFragment,/function candidateApplies\([^\n]+\{\n if\(candidate\.retired\|\|candidate\.id==='geosphere_arome_austria'\)return false;\n if\(candidate\.bbox\)/,'Nach Sunset-Sperre weiterhin vorhandene BBox vor Länderfallback auswerten.');
assert.match(workerCore,/function fusionModelApplies\(model,lat,lon,country\)\{if\(model\.retired\|\|model\.id==='geosphere_arome'\)return false;if\(model\.anchor\)return true;if\(model\.bbox\)/,'Nach Sunset-Sperre weiterhin vorhandene BBox vor Länderfallback auswerten.');
assert.match(workerCore,/id:'meteoswiss_icon_ch1'.*independenceGroup:'meteoswiss-icon'.*bbox:\[3,43,18,50\]/);
assert.match(workerCore,/id:'meteoswiss_icon_ch2'.*independenceGroup:'meteoswiss-icon'.*bbox:\[3,43,18,50\]/);
assert.match(workerCore,/id:'geosphere_arome'.*maxDays:2\.5.*bbox:\[8,45,18,50\]/);
assert.match(workerCore,/id:'dmi_harmonie'.*independenceGroup:'uwc-west-harmonie'.*maxDays:2\.5.*resolutionKm:2.*bbox:\[-15,35,32,72\]/);
assert.match(workerCore,/id:'knmi_harmonie_europe'.*independenceGroup:'uwc-west-harmonie'/);
assert.match(composite,/id:'dmi-harmonie'.*resolutionKm:2.*maxHours:60/);
assert.doesNotMatch(composite,/id:'dmi-harmonie'.*resolutionKm:(?:2\.5|5\.5)/);

const fnSource=workerCore.match(/function fusionModelApplies\(model,lat,lon,country\)\{[^\n]+\}/)?.[0];
assert.ok(fnSource,'fusionModelApplies konnte nicht extrahiert werden.');
const fusionModelApplies=Function(`${fnSource}; return fusionModelApplies;`)();
const swiss={bbox:[3,43,18,50],countries:['CH']};
const austria={bbox:[8,45,18,50],countries:['AT']};
const hrrr={bbox:[-130,20,-60,55],countries:['US','CA']};
assert.equal(fusionModelApplies(swiss,48.58,7.75,'FR'),true,'ICON-CH soll innerhalb seines Modellgebiets grenzüberschreitend nutzbar sein.');
assert.equal(fusionModelApplies(swiss,46.8,25,'CH'),false,'Ländercode darf eine vorhandene Modell-BBox nicht überstimmen.');
assert.equal(fusionModelApplies(austria,48.14,11.58,'DE'),true,'Aktive Österreich-Regionalmodelle dürfen ihr geprüftes Gebiet grenzüberschreitend abdecken.');
assert.equal(fusionModelApplies({...austria,id:'geosphere_arome'},48.14,11.58,'DE'),false,'Das seit04.11. eingestellte AROME bleibt auch innerhalb seiner alten BBox gesperrt.');
assert.equal(fusionModelApplies({...swiss,retired:true},48.58,7.75,'FR'),false,'Retired vor BBox und Länderfallback prüfen.');
assert.equal(fusionModelApplies(hrrr,70,-100,'CA'),false,'HRRR darf nicht pauschal ganz Kanada nur wegen des Ländercodes abdecken.');

// Execute the actual selection and registry, not a second selection implementation.
const registry=workerCore.slice(workerCore.indexOf('const FORECAST_FUSION_EUROPE='),workerCore.indexOf('\nfunction berlinDateOffset'));
const selection=workerCore.slice(workerCore.indexOf('function fusionModelApplies('),workerCore.indexOf('const forecastModelCapabilityCache='));
const actual=runInNewContext(registry+'\n'+selection+'\n;({forecastFusionSelection,FORECAST_FUSION_MODELS})',{});
const d2=actual.FORECAST_FUSION_MODELS.find(m=>m.id==='icon_d2');
assert.ok(d2);
for(const [lat,lon,country] of [[47,11,'AT'],[47.25,11,'DE'],[47.75,12,'AT'],[46.97,11,'AT']]){
 const chosen=actual.forecastFusionSelection(lat,lon,country);
 for(const id of ['icon_d2','icon_d2_ruc','italiameteo_icon2i','meteoswiss_icon_ch1','meteoswiss_icon_ch2'])assert.ok(chosen.some(m=>m.id===id),id+' missing at '+lat+','+lon);
}
for(let lat=42;lat<=59;lat+=.25)for(let lon=-7;lon<=27;lon+=.25){
 const chosen=actual.forecastFusionSelection(lat,lon,'XX'),ids=chosen.map(m=>m.id);
 assert.equal(ids.includes('icon_d2'),fusionModelApplies(d2,lat,lon,'XX'),'D2 registry coverage');
 assert.ok(ids.length<=20,'existing total cap');
 assert.equal(new Set(ids).size,ids.length,'no duplicate model IDs');
 assert.ok(!ids.includes('geosphere_arome')&&!ids.includes('geosphere_claef'),'no retired or unqualified new model source');
}
assert.equal(actual.forecastFusionSelection(50,30,'DE').some(m=>m.id==='icon_d2'),false,'country cannot bypass bbox');

assert.match(modelContract,/Reales Modellgebiet vor Ländergrenze/);
assert.match(modelContract,/UWC-West/);
console.log('Regionale Modellgebiete, grenzüberschreitende Nutzung und Unabhängigkeitsgruppen geprüft.');
