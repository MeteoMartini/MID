import fs from 'node:fs';

const app = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const weather = fs.readFileSync(new URL('../src/weather.ts', import.meta.url), 'utf8');
const fragment = fs.readFileSync(new URL('../src/weather-src/30-ensemble-climate-hazards.tsfrag', import.meta.url), 'utf8');

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

assert(weather.includes('export async function warningEnsembleNeighborhood('), 'Kurzfristwarnungen benötigen eine echte Ensemble-Umfeldanalyse.');
assert(weather.includes('const radiusKm=12'), 'Die Ensemble-Umfeldanalyse muss einen expliziten räumlichen Radius verwenden.');
assert(weather.includes("timezone:'GMT'"), 'Mehrpunkt-Warn-EPS muss alle Umfeldpunkte auf derselben GMT-Zeitachse auswerten.');
assert(weather.includes("signal.kind==='wind'?4"), 'EPS-gestützte Windfenster müssen bis zu vier Stunden vor dem deterministischen Kernsignal prüfen können.');
assert(weather.includes('pointCount:5'), 'Standort plus vier Umfeldpunkte müssen gemeinsam ausgewertet werden.');
assert(weather.includes('Math.max(...gustValues)'), 'Böen müssen je Ensemblemitglied zuerst als Umfeldmaximum bestimmt werden.');
assert(weather.includes('Math.min(...tempValues)'), 'Frost muss je Ensemblemitglied zuerst als Umfeldminimum bestimmt werden.');
assert(weather.includes("groups.has(model.independenceGroup)"), 'Korrelierte Modellvarianten dürfen in der Warnunterstützung nicht doppelt gezählt werden.');
assert(weather.includes('gustNeighborhoodP90'), 'Die Warnlogik muss räumliche EPS-Böenquantile verwenden.');
assert(weather.includes('precipitationNeighborhoodP90'), 'Die Warnlogik muss räumliche EPS-Niederschlagsquantile verwenden.');
assert(weather.includes('temperatureNeighborhoodLowP10'), 'Die Warnlogik muss räumliche EPS-Temperaturuntergrenzen verwenden.');
assert(weather.includes("return`bis zu ${rounded(kmh/1.852,5,Number.isFinite(maximumExclusiveKmh)?maximumExclusiveKmh/1.852:Number.NaN)} kt`"), 'MID-Windhinweise müssen als bis-zu-Angabe statt als Bereich formuliert werden und dürfen bei niedrigeren Stufen unter der nächsthöheren Schwelle gedeckelt werden.');
assert(!fragment.includes('function hazardWindBand('), 'Der alte Wind-von-bis-Formatter darf nicht mehr aktiv sein.');
assert(app.includes('warningEnsembleNeighborhood(loc.latitude,loc.longitude,controller.signal)'), 'Die App muss die Ensemble-Umfeldanalyse für den gewählten Ort laden.');
assert(app.includes('unit,warningEnsemble)'), 'Die Warnberechnung muss die Ensemble-Umfeldanalyse erhalten.');
assert(app.includes('setWarningEnsemble(null)'), 'Die Umfeldanalyse muss bei Ortswechsel sauber zurückgesetzt werden.');

console.log('MID v0.9.78.53: EPS- und Umfeldunterstützung für Warnungen geprüft.');


 // Exact source helper bodies, with a deterministic provider-clock seam.
 // This tests the join and field completeness, not native/provider ingestion.
 for(const source of [weather,fragment]){
   const names=['warningFiniteNumber','warningEnsembleValue','warningEnsembleEpochIndex','warningEnsembleNeighborhoodValues'];
   const code=names.map(name=>{
     const lines=source.split('\n').filter(line=>line.startsWith('function '+name+'('));
     assert(lines.length===1,'Expected one helper '+name);
     return lines[0];
   }).join('\n').replace(/:Weather\[\]|:number\[\]|:Weather|:unknown|:string|:number/g,'').replace(/new Map<number,number>/g,'new Map');
   const {warningEnsembleEpochIndex:index,warningEnsembleNeighborhoodValues:values}=new Function('providerIsoEpoch',code+'\nreturn {warningEnsembleEpochIndex,warningEnsembleNeighborhoodValues};')((raw,tz,offset)=>Date.parse(raw+'Z')-(offset??0)*1000);
   const hours=['2026-12-03T12:00','2026-12-03T13:00','2026-12-03T14:00'];
   const e=Date.parse(hours[1]+'Z');
   const loc=(time,field,series,offset=0)=>({timezone:'GMT',utc_offset_seconds:offset,hourly:{time,[field+'_member01']:series}});
   const center=loc(hours,'wind_gusts_10m',[1,11,12]);
   const delayed=loc(['2026-12-03T13:00','2026-12-03T14:00','2026-12-03T15:00'],'wind_gusts_10m',[60,15,20]);
   const points=[center,delayed,center,center,center];
   const at=(points,epoch)=>points.map(p=>index(p).get(epoch)??-1);
   const samples=values(points,at(points,e),'wind_gusts_10m','_member01');
   assert(samples.length===5&&Math.max(...samples)===60,'Absolute time join must retain shifted-neighbor maximum');
   assert(values(points,at(points,e-3600000),'wind_gusts_10m','_member01').length===0,'Missing neighbor time must not yield partial maximum');
   const dup=loc([hours[0],hours[1],hours[1]],'wind_gusts_10m',[1,60,15]);
   assert(index(dup).get(e)===-1,'Duplicate absolute hour must be invalid');
   const dupPoints=[center,dup,center,center,center];
   assert(values(dupPoints,at(dupPoints,e),'wind_gusts_10m','_member01').length===0,'Duplicate hour must not contribute');
   const missing=loc(hours,'wind_gusts_10m',[1,null,12]),missingPoints=[center,missing,center,center,center];
   assert(values(missingPoints,at(missingPoints,e),'wind_gusts_10m','_member01').length===0,'Missing field must not contribute');
   assert(values(points.slice(0,4),[1,0,1,1],'wind_gusts_10m','_member01').length===0,'Partial spatial cohort must not qualify');
   const zero=loc(hours,'wind_gusts_10m',[0,0,0]),zeros=Array(5).fill(zero);
   assert(values(zeros,at(zeros,e),'wind_gusts_10m','_member01').every(x=>x===0)&&values(zeros,at(zeros,e),'wind_gusts_10m','_member01').length===5,'Actual zero gusts remain valid');
   const cold=loc(hours,'temperature_2m',[-4,-3,-1]),coldPoints=Array(5).fill(cold);
   assert(Math.min(...values(coldPoints,at(coldPoints,e),'temperature_2m','_member01'))===-3,'Negative temperatures remain valid');
   const offset=loc(['2026-12-03T14:00'],'wind_gusts_10m',[9],3600);
   assert(index(offset).get(e)===0,'Explicit provider offset must be included in join');
   assert(!index(loc([null,false,123,'invalid'],'wind_gusts_10m',[])).size,'Invalid timestamp values must not enter index');
   assert(source.includes("warning-ensemble-neighborhood:v4:")&&source.includes('locations.length!==points.length'),'Old unsafe cache or incomplete roster must not be used');
   assert(source.includes('hour.epoch===epoch')&&source.includes('epochIndexes[0].get(epoch)!==index'),'Absolute-time model aggregation and duplicate-center guard required');
 }
