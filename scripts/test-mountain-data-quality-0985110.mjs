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


/** MID #510: actual worker snow parser, with readback-derived GeoSphere TAWES fixtures (2026-12-07). */
const tawesWorker=await readFile(new URL('worker-src/00-core-observations.js',root),'utf8');
const tawesStart=tawesWorker.indexOf('function geoSphereSnowSample('),tawesEnd=tawesWorker.indexOf('\nasync function geoSphereSnowMeasurement(',tawesStart);
assert.ok(tawesStart>=0&&tawesEnd>tawesStart,'Production TAWES snow parser missing');
const tawesContext={Date,Number,Array};
vm.runInNewContext(tawesWorker.slice(tawesStart,tawesEnd)+'\nglobalThis.parse=geoSphereSnowSample;',tawesContext);
function runTawesFixtureTests(parse,eq){
 const now=Date.parse('2026-12-07T22:49:50Z'),time='2026-12-07T22:40+00:00',older='2026-12-07T22:30+00:00';
 const raw=times=>({type:'FeatureCollection',timestamps:times}),feature=(values,unit='cm')=>({properties:{parameters:{SCHNEE:{name:'Schneehöhe',unit,data:values}}}});
 let n=0;const check=(times,values,expected,unit='cm',at=now)=>{eq(parse(raw(times),feature(values,unit),at)?.valueCm,expected);n++};
 check([time],[53],53);check([time],[38],38);check([time],[null],undefined);check([time],[0],0);check([time],[40.7],40.7);
 for(const v of [undefined,'0','53',false,true,[],{},NaN,Infinity,-Infinity,-1,1001])check([time],[v],undefined);
 check([time],[53],undefined,'m');check([time],[53],undefined,'mm');check([time],[53],undefined,'');
 check([older,time],[53,null],undefined);check([older,time],[null,0],0);check([older,time],[null,53],53);check([older,time],[53],undefined);check([time],[53,0],undefined);
 check([time,time],[53,0],undefined);check([time,older],[53,0],undefined);check([],[],undefined);
 for(const t of ['2026-12-07T22:40','2026-02-29T22:40Z','2026-12-07T24:00Z','2026-12-07T22:60Z','2026-12-07T22:40+19:00','garbage',null,1796670000])check([t],[53],undefined);
 check(['2026-12-07T19:49:50Z'],[53],53);check(['2026-12-07T19:49:49Z'],[53],undefined);check(['2026-12-07T23:04:50Z'],[53],53);check(['2026-12-07T23:04:51Z'],[53],undefined);
 check(['2026-12-07T23:40+01:00'],[53],53);check([time],[53],undefined,'cm',NaN);
 eq(parse(raw([time]),feature([53]),now)?.observedAt,'2026-12-07T22:40:00.000Z');n++;
 eq(parse(raw([time]),{},now),undefined);n++;
 return n;
}
assert.equal(runTawesFixtureTests(tawesContext.parse,(actual,expected)=>assert.equal(actual,expected)),44);
const tawesMeasurementEnd=tawesWorker.indexOf('\nasync function weatherUndergroundRows(',tawesEnd);
assert.ok(tawesMeasurementEnd>tawesEnd);
const tawesMeasurementSource=tawesWorker.slice(tawesEnd,tawesMeasurementEnd);
assert.match(tawesMeasurementSource,/searchParams\.set\('parameters','SCHNEE'\)/);
assert.doesNotMatch(tawesMeasurementSource,/geoSphereLast\(|geoSphereParam\(|SNOW_DEPTH/);
for(const mirror of ['worker.js','worker/metar-proxy.js'])assert.ok((await readFile(new URL(mirror,root),'utf8')).startsWith(tawesWorker),'Worker aggregate drift: '+mirror);
console.log('MID #510 original TAWES sample decoder: 44 cases and mirror checks.');


/** Execute the actual TAWES station selection and metadata qualification with bounded mock transport. */
async function runTawesRouteFixtures(factory,eq){
 const now=Date.parse('2026-12-08T07:18:00Z'),time='2026-12-08T07:10+00:00';
 const target={lat:46.926944444444445,lon:10.879166666666666,elevation:2864};
 const station={type:'INDIVIDUAL',id:'11316',name:'PITZTALER GLETSCHER',lat:target.lat,lon:target.lon,altitude:target.elevation,is_active:true};
 const feature=(v=53,extra={})=>({type:'Feature',geometry:{type:'Point',coordinates:[target.lon,target.lat]},properties:{station:'11316',parameters:{SCHNEE:{name:'Schneehöhe',unit:'cm',data:[v]}}},...extra});
 let checks=0;const check=(a,b)=>{eq(a,b);checks++};
 class FixtureURL{constructor(){const map=new Map();this.searchParams={set:(k,v)=>map.set(k,String(v))};this.toString=()=>JSON.stringify(Object.fromEntries(map))}}
 const execute=async(opts={})=>{
  const stations=opts.stations??[station],response=opts.response??{type:'FeatureCollection',timestamps:[time],features:[feature()]};
  const calls=[];const fixtureDate=class extends Date{static now(){return now}};
  const fetchJson=async url=>{calls.push(url);if(url==='meta')return{stations};if(opts.error)throw Error('fixture upstream unavailable');return response};
  const route=factory(fetchJson,FixtureURL,fixtureDate);
  const out=await route(opts.lat??target.lat,opts.lon??target.lon,Object.prototype.hasOwnProperty.call(opts,'elevation')?opts.elevation:target.elevation);
  return{out,calls};
 };
 let x=await execute();check(x.out.available,true);check(x.out.valueCm,53);check(x.out.observedAt,'2026-12-08T07:10:00.000Z');check(x.out.parameter,'SCHNEE');check(x.out.rawUnit,'cm');check(x.out.qcLabel,'Rohdaten, nicht qualitätsgeprüft');check(x.calls.length,2);
 check(JSON.parse(x.calls[1]).parameters,'SCHNEE');check(JSON.parse(x.calls[1]).station_ids,'11316');check(JSON.parse(x.calls[1]).output_format,'geojson');
 x=await execute({response:{type:'FeatureCollection',timestamps:[time],features:[feature(0)]}});check(x.out.available,true);check(x.out.valueCm,0);
 x=await execute({response:{type:'FeatureCollection',timestamps:[time],features:[feature(null)]}});check(x.out.available,false);
 x=await execute({response:{type:'FeatureCollection',timestamps:[time],features:[feature(),feature()]}});check(x.out.available,false);
 x=await execute({response:{type:'FeatureCollection',timestamps:[time],features:[feature(53,{geometry:{type:'Point',coordinates:[target.lon+0.1,target.lat]}})]}});check(x.out.available,false);
 x=await execute({response:{type:'FeatureCollection',timestamps:[time],features:[feature(53,{geometry:{type:'Point',coordinates:[String(target.lon),target.lat]}})]}});check(x.out.available,false);
 x=await execute({stations:[station,station]});check(x.out.available,false);check(x.calls.length,1);
 for(const altitude of [null,false,'2864',undefined,NaN,Infinity,-501,9001,target.elevation+351]){x=await execute({stations:[{...station,altitude}]});check(x.out.available,false);check(x.calls.length,1)}
 for(const elevation of [null,undefined,false,' ','0xB30','2864m',NaN,Infinity,9001]){x=await execute({elevation});check(x.out.available,false);check(x.calls.length,0)}
 x=await execute({elevation:'2864'});check(x.out.available,true);
 x=await execute({stations:[{...station,is_active:false}]});check(x.out.available,false);check(x.calls.length,1);
 x=await execute({stations:[{...station,type:'GROUP'}]});check(x.out.available,false);check(x.calls.length,1);
 x=await execute({stations:[{...station,lat:target.lat+1}]});check(x.out.available,false);check(x.calls.length,1);
 x=await execute({lat:60});check(x.out.available,false);check(x.calls.length,0);
 x=await execute({error:true});check(x.out.available,false);check(x.calls.length,2);
 x=await execute({response:{type:'FeatureCollection',timestamps:['2026-12-08T03:00Z'],features:[feature()]}});check(x.out.available,false);
 return checks;
}

const tawesLine=prefix=>{const line=tawesWorker.split('\n').find(row=>row.startsWith(prefix));assert.ok(line,'missing '+prefix);return line};
const tawesSlice=(start,end)=>{const a=tawesWorker.indexOf(start),b=tawesWorker.indexOf(end,a);assert.ok(a>=0&&b>a);return tawesWorker.slice(a,b)};
const tawesRouteSource=[tawesLine('function number('),tawesLine('function distance('),tawesSlice('function geoSphereApplies(','function geoSphereLast('),tawesLine('function geoSphereFeatureId('),tawesSlice('function geoSphereSnowTargetElevation(','\nasync function weatherUndergroundRows(')].join('\n');
const routeFactory=(fetchJson,URL,Date)=>{
 const ctx={fetchJson,URL,Date};vm.runInNewContext("const GEOSPHERE_META='meta',GEOSPHERE_CURRENT='current'; let geoSphereMetadataCache={expires:0,stations:[]};\n"+tawesRouteSource+"\nglobalThis.measure=geoSphereSnowMeasurement;",ctx);return ctx.measure;
};
assert.equal(await runTawesRouteFixtures(routeFactory,(a,b)=>assert.equal(a,b)),66);
const tawesRouter=await readFile(new URL('worker-src/40-aviation-router.js',root),'utf8');
assert.ok(tawesRouter.includes("geoSphereSnowMeasurement(lat,lon,u.searchParams.get('elevation'))"),'Snow route must validate raw elevation before coercion');
console.log('MID #510 TAWES station admission: 66 actual production-function fixture assertions.');
