import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const [pkgRaw,mountain,app,contract]=await Promise.all([
 readFile(new URL('package.json',root),'utf8'),
 readFile(new URL('src/mountainSports.ts',root),'utf8'),
 readAppFeatureSources(),
 readFile(new URL('MID_MOUNTAIN_DATA_QUALITY_0.9.85.110.md',root),'utf8')
]);
const pkg=JSON.parse(pkgRaw);

assert.match(mountain,/MOUNTAIN_REGIONAL_MODELS:MountainRegionalModelPlan\[]=/,'Regionale Höhenquellen fehlen.');
for(const token of [
 "id:'geosphere_arome_austria',label:'GeoSphere AROME Austria'",
 "id:'meteoswiss_icon_ch1',label:'MeteoSwiss ICON-CH1'",
 "id:'icon_d2',label:'DWD ICON-D2'",
 "id:'meteofrance_arome_france_hd',label:'Météo-France AROME HD'"
])assert.ok(mountain.includes(token),`Regionale Kernquelle fehlt: ${token}`);
assert.match(mountain,/fetchMountainRegionalForecast\(points:MountainProfileLevel\[],plan:MountainRegionalModelPlan/,'Regionalmodell wird nicht gemeinsam für alle Höhenpunkte angefordert.');
assert.match(mountain,/latitude:points\.map\(point=>point\.latitude\)\.join\(','\)/,'Regionalmodell nutzt nicht denselben Mehrpunktabruf für alle Höhenstufen.');
assert.match(mountain,/models:plan\.id/,'Regionalmodellplan wird nicht als einheitliches Modell auf den Höhenabruf angewandt.');
assert.match(mountain,/mergeMountainRegionalForecast\(row,regionalRows!\[index\]\)/,'Regionalmodell wird nicht feldweise auf die vollständige Best-Match-Basis gelegt.');
assert.match(mountain,/value===null\|\|value===undefined\|\|value===''\?baseValues\[index\]/,'Fehlende Regionalmodellfelder dürfen nicht zu künstlichen Nullwerten werden.');
assert.match(mountain,/models:'best_match'/,'Best Match muss als vollständige 7-Tage-Basis erhalten bleiben.');
assert.match(mountain,/horizontalSpanKm:mountainProfileHorizontalSpanKm\(points\)/,'Horizontale Profilspannweite wird nicht transparent erfasst.');
assert.doesNotMatch(mountain,/precipitation[^\n]{0,80}\*[^\n]{0,40}elevation|elevation[^\n]{0,80}\*[^\n]{0,40}precipitation/i,'Niederschlag darf nicht künstlich höhenmonoton skaliert werden.');

assert.match(app,/daylightWeatherPeriods=weatherPeriods\.filter\(period=>period\.isDay\)/,'Tagespiktogramm bevorzugt keine Tageslichtperioden.');
assert.match(app,/representativePool=daylightWeatherPeriods\.length\?daylightWeatherPeriods:weatherPeriods/,'Tagesrepräsentant verwendet den Tageslichtpool nicht.');
assert.match(app,/WeatherPictogram code=\{day\.code\}[\s\S]{0,180}day=\{true\}/,'Tageszeilen dürfen kein Nacht-/Mondpiktogramm rendern.');
assert.match(app,/\(season==='winter'\|\|Number\(day\.snow\)>0\).*<small>Neuschnee<\/small>/s,'Sommerzeilen blenden redundantes 0-cm-Neuschnee nicht aus oder verwenden falsches Wording.');
assert.match(app,/rapidMinutes15\?\.length\?' · RUC ergänzend'/,'RUC-Nutzung wird im Höhenquellenstatus nicht sichtbar abgegrenzt.');
assert.match(app,/standortbezogenes 15-Minuten-Kurzfristsignal, nicht als getrennte Höhenreihe/,'RUC darf nicht als höhenaufgelöste Reihe suggeriert werden.');
assert.match(app,/data\.horizontalSpanKm>=3[\s\S]*Luv-\/Lee-Effekte/s,'Räumlich getrennte Höhenpunkte werden nicht als orographisch eigenständige Punkte erklärt.');
assert.match(app,/eye="Höhenbezogene Modellprognose"/,'Bergwetter behauptet weiterhin pauschal einen Best-Match-only-Pfad.');

for(const token of ['Niederschlag darf **nicht** künstlich monoton mit der Höhe skaliert werden','Tageszeilen sind Tageszusammenfassungen','DWD ICON-D2-RUC bleibt ein standortbezogenes 15-Minuten-Kurzfristsignal'])assert.ok(contract.includes(token),`Vertrag unvollständig: ${token}`);

const versionAtLeast=(value,minimum)=>{const left=String(value).split(/[+-]/,1)[0].split('.').map(Number),right=String(minimum).split('.').map(Number);for(let index=0;index<Math.max(left.length,right.length);index++){const a=left[index]??0,b=right[index]??0;if(a!==b)return a>b}return true};
assert.ok(versionAtLeast(pkg.version,'0.9.85.110'),'Mountain-Data-Quality-Vertrag benötigt mindestens MID v0.9.85.110.');

/** Audit 1.9 A6: execute actual MountainWeather precipitation adapter on missing vs real zero. */
const mountainView=await readFile(new URL('src/MountainWeather.tsx',root),'utf8');
const metricSource=mountainView.split('\n').find(line=>line.startsWith('function metricNumber('));
const start=mountainView.indexOf('function mountainPrecipitationParts('),end=mountainView.indexOf('\n}',start);
assert.ok(metricSource&&start>=0&&end>start,'Original mountain precipitation source functions missing');
const {transformSync}=await import('esbuild'),vm=await import('node:vm');
const script=metricSource+'\n'+mountainView.slice(start,end+2)+'\nglobalThis.__mountain=mountainPrecipitationParts;';
const testContext={precipitationParts:h=>({total:h.precipitation,type:h.precipitation>0?'rain':'none',label:'kein Niederschlag',weatherLabel:'kein Niederschlag',code:h.code,displayCode:h.code,intensity:'none'})};
vm.runInNewContext(transformSync(script,{loader:'ts',format:'iife',target:'es2022'}).code,testContext);
const noData=testContext.__mountain({precipitation:null,rain:undefined,showers:null,snowfall:NaN,precipitation_probability:null,weather_code:null});
assert.ok(Number.isNaN(noData.displayCode)&&Number.isNaN(noData.code));
assert.match(noData.weatherLabel,/nicht verfügbar/);
const validZero=testContext.__mountain({precipitation:0,rain:0,showers:0,snowfall:0,precipitation_probability:0,weather_code:0});
assert.equal(validZero.displayCode,0);assert.equal(validZero.total,0);
const validRain=testContext.__mountain({precipitation:3,weather_code:61});
assert.equal(validRain.displayCode,61);assert.equal(validRain.total,3);
assert.ok(mountainView.includes('return Number.isFinite(code)?code:Number.NaN'),'Missing mountain code cannot become fake clear sky');
assert.ok(mountainView.includes('return parts.type===\'none\'&&Number.isFinite(source.precipitation)'),'Dry weather code requires actual valid precipitation amount');
assert.ok(mountainView.includes('amount:Number.NaN,probability:Number.NaN'),'Missing mountain ensemble day is unknown, not dry');
assert.ok(mountainView.includes('Datenlücken sind keine Entwarnung'),'Snowline no-signal text must flag incomplete evidence');
assert.ok(mountainView.includes("'PoP fehlt'")&&mountainView.includes("'Menge fehlt'"),'Missing daily snowline precipitation values must not appear as NaN% or 0 mm');

console.log('Mountain A6 original adapter: NoData/zero/real-rain plus incomplete snowline contracts passed.');

console.log('MID v0.9.85.110: regionale Höhenquellen, orographisch neutrale Niederschlagslogik, Tagespiktogramme, Neuschnee und RUC-Abgrenzung geschützt.');

/** Execute the production snow-value parser, not a source-string approximation. */
const {build}=await import('esbuild');
const snowBundle=await build({stdin:{contents:"export {validatedGeoSphereSnowMeasurement} from './mountainSnowObservation';",loader:'ts',resolveDir:new URL('src/',root).pathname},bundle:true,write:false,platform:'node',format:'esm'});
const {validatedGeoSphereSnowMeasurement:parseSnow}=await import('data:text/javascript;base64,'+Buffer.from(snowBundle.outputFiles[0].text).toString('base64'));
const snowNow=Date.parse('2026-11-01T06:00:00Z');
const snowRow={available:true,valueCm:0,stationId:'AT-1',stationName:'Berg',stationElevation:1500,distanceKm:5,heightDifferenceM:100,observedAt:'2026-11-01T05:00:00Z',provider:'GeoSphere Austria'};
let snowCases=0;
const snowGood=(row,value)=>{assert.equal(parseSnow(row,1400,snowNow)?.valueCm,value);snowCases++};
const snowBad=(row,elevation=1400)=>{assert.equal(parseSnow(row,elevation,snowNow),undefined);snowCases++};
snowGood(snowRow,0);snowGood({...snowRow,valueCm:42.5},42.5);
for(const valueCm of [null,undefined,'',false,'0',NaN,Infinity,-1,1001])snowBad({...snowRow,valueCm});
for(const distanceKm of [null,undefined,'',-1,25.1])snowBad({...snowRow,distanceKm});
for(const heightDifferenceM of [null,undefined,'',400,-400])snowBad({...snowRow,heightDifferenceM});
for(const stationElevation of [null,undefined,''])snowBad({...snowRow,stationElevation});
snowBad({...snowRow,stationElevation:1900});snowBad({...snowRow,stationId:''});snowBad({...snowRow,available:false});
snowBad({...snowRow,observedAt:'2026-11-01T02:59:00Z'});snowBad({...snowRow,observedAt:'2026-11-01T06:16:00Z'});
snowBad({...snowRow,observedAt:'invalid'});snowBad({...snowRow,valueCm:0},NaN);
snowGood({...snowRow,observedAt:'2026-11-01T06:15:00Z'},0);
assert.equal(snowCases,32,'Original Snow-Provider-Edge-Case-Matrix fehlt');
console.log('GeoSphere Original-NoData/Null/0/Height/UTC: '+snowCases+' dynamische Fälle erfolgreich.');


/** MID Meteorologie 1.7 · exact native hourly snowfall accumulation admission. */
const mountainSource=await readFile(new URL('src/mountainSports.ts',root),'utf8');
const epochStart=mountainSource.indexOf('export function mountainTimeEpoch('),epochEnd=mountainSource.indexOf('\nfunction nearestHourlyIndex(',epochStart),sumStart=mountainSource.indexOf('function completeSnowfallWindowSum('),sumEnd=mountainSource.indexOf('\nfunction snowfallSums(',sumStart);
assert.ok(epochStart>=0&&epochEnd>epochStart&&sumStart>=0&&sumEnd>sumStart,'Production mountain epoch and snowfall functions absent');
const {transformSync}=await import('esbuild');
const proofSource=mountainSource.slice(epochStart,epochEnd)+'\n'+mountainSource.slice(sumStart,sumEnd)+'\nglobalThis.mountainSnowSum=completeSnowfallWindowSum;';
const proofContext={Date:class extends Date{static now(){return Date.parse('2026-12-08T08:30:00Z')}}};
import('node:vm').then(({runInNewContext})=>{
 runInNewContext(transformSync(proofSource,{loader:'ts',format:'iife',target:'es2022'}).code,proofContext);
 const fn=proofContext.mountainSnowSum,now=proofContext.Date.now(),ids=Array.from({length:24},(_,i)=>i+1),t=i=>new Date(now-1800000+i*3600000).toISOString().slice(0,16),row=(values,indices=ids)=>({utc_offset_seconds:0,hourly:{time:indices.map(t),snowfall:values}});
 let n=0;const check=(name,got,expected)=>{assert.ok(Object.is(got,expected),name+': '+String(got)+' expected '+String(expected));n++};
 check('fully covered 24h',fn(row(ids.map(()=>1)),-.5,23.5),24);
 check('valid zero',fn(row(ids.map(()=>0)),-.5,23.5),0);
 for(const bad of [null,undefined,false,true,'0',' ',NaN,Infinity,-Infinity,-1]){
  check('invalid snowfall '+String(bad),fn(row(ids.map(i=>i===7?bad:1)),-.5,23.5),NaN);
 }
 for(const missing of [1,12,24]){
  const values=ids.filter(i=>i!==missing);
  check('hourly slot missing '+missing,fn(row(values.map(()=>1),values),-.5,23.5),NaN);
 }
 check('incomplete off-grid current time',fn(row(ids.map(()=>1)),0,24),NaN);
 check('duplicate',fn(row([...ids.slice(0,2),2,...ids.slice(2)].map(()=>1),[...ids.slice(0,2),2,...ids.slice(2)]),-.5,23.5),NaN);
 check('reordered',fn(row(ids.map(()=>1),[...ids.slice(0,2),4,3,...ids.slice(4)]),-.5,23.5),NaN);
 check('full 48h',fn(row(Array.from({length:48},()=>1),Array.from({length:48},(_,i)=>i+1)),-.5,47.5),48);
 console.log('MID mountain exact-hour snowfall source: '+n+' native function fixtures passed');
}).catch(error=>{console.error(error);process.exitCode=1});
