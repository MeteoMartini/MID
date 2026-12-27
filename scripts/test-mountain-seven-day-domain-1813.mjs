import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';

const source=await readFile(new URL('../src/mountainSports.ts',import.meta.url),'utf8');

assert.match(source,/forecast_hours:'168'/,'Berg-/Wintersport muss sieben Tage bzw. 168 Stunden Höhenprognose laden.');
assert.match(source,/'sunshine_duration'/,'Sonnenstunden müssen aus der höhenbezogenen Stundenreihe ableitbar sein.');
// Test the production interval integrator, not its historical function name.
const a=source.indexOf('export function mountainTimeEpoch('),b=source.indexOf('\nfunction nearestHourlyIndex(',a);
const c=source.indexOf('function snowfallSums('),d=source.indexOf('\nfunction mountainSeriesValue(',c);
assert.ok(a>=0&&b>a&&c>=0&&d>c,'Produktive Neuschnee-Integration muss extrahierbar sein.');
const context={Date,Number,Math,Map,Intl};vm.createContext(context);
vm.runInContext(stripTypeScriptTypes(source.slice(a,b).replace('export function','function')+'\n'+source.slice(c,d)),context);
const H=3600000,origin=Date.parse('2026-12-08T08:00:00Z'),now=origin+H/2;
const fixture=()=>({timezone:'UTC',utc_offset_seconds:0,hourly_units:{snowfall:'cm'},hourly:{time:Array.from({length:110},(_,i)=>new Date(origin+(i-30)*H).toISOString().slice(0,16)),snowfall:Array(110).fill(1)}});
const calc=weather=>{context.weather=weather;context.now=now;return vm.runInContext('snowfallSums(weather,now)',context)};
const complete=calc(fixture());
assert.equal(complete.past24,24);assert.equal(complete.next24,24);assert.equal(complete.next48,48);
assert.equal(complete.windows.next24.startEpoch,origin+H);
assert.equal(complete.windows.next24.endEpoch,origin+25*H);
const missing=fixture();missing.hourly.snowfall[32]=null;
const gap=calc(missing);assert.equal(gap.past24,24);assert.ok(Number.isNaN(gap.next24));assert.ok(Number.isNaN(gap.next48));
const absent=fixture();absent.hourly.time.splice(32,1);absent.hourly.snowfall.splice(32,1);
assert.ok(Number.isNaN(calc(absent).next24));
const dry=fixture();dry.hourly.snowfall.fill(0);assert.equal(calc(dry).next24,0);
assert.doesNotMatch(source,/Number\(snow\[index\]\)\|\|0/,'Fehlende Schneefallstunden dürfen niemals als 0 cm behandelt werden.');
assert.match(source,/function currentValue\(weather:MountainPointWeather,key:string\)\{const current=numeric/,'Nullwerte in aktuellen Höhenparametern dürfen nicht zu künstlichen 0-Werten werden.');
assert.match(source,/export function mountainDailySummaries\(level:MountainLevelForecast\)/,'Tageswerte müssen zentral aus exakt einer gewählten Höhenstufen-Zeitreihe ableitbar sein.');
assert.match(source,/export function mountainSevenDaySummaries\(level:MountainLevelForecast,now=Date\.now\(\)\)/,'Die UI braucht genau sieben lokale Kalendertage aus der gewählten Höhenzeitreihe.');
assert.match(source,/\.filter\(day=>day\.date>=start\)\.slice\(0,7\)/,'Die Bergwetter-Übersicht muss auf genau sieben aktuelle lokale Tage begrenzt sein.');
assert.match(source,/key!==['"]sunshine_duration['"]/,'Sonnenscheindauer darf als Stundenintervall geladen, aber nicht fälschlich als Current-Momentanwert angefordert werden.');
assert.match(source,/role:level\.role,elevation:level\.elevation,date/,'Tageswerte müssen Höhenrolle und Höhe explizit mitführen.');
assert.match(source,/mountainIntervalValue\(weather,'precipitation',index\)/,'Niederschlag muss als Intervallwert aggregiert werden.');
assert.match(source,/mountainIntervalValue\(weather,'snowfall',index\)/,'Schneefall muss als Intervallwert aggregiert werden.');
assert.match(source,/mountainSeriesValue\(weather,'temperature_2m',index\)/,'Temperatur muss als Punktwert aus derselben Höhenzeitreihe stammen.');
assert.match(source,/mountainSeriesValue\(weather,'wind_gusts_10m',index\)/,'Böen müssen in der Tagesaggregation derselben Höhenzeitreihe enthalten sein.');
assert.match(source,/snowfallLimitMedianM:mountainMedian\(snowLines\)/,'Schneefallgrenze muss getrennt von der Nullgradgrenze aus der Höhenzeitreihe ableitbar bleiben.');
assert.match(source,/freezingLevelMedianM:mountainMedian\(freezingLevels\)/,'Nullgradgrenze muss als eigener Parameter erhalten bleiben.');

console.log('MID 18.2.13 Bergwetter: 168-h-Höhenvertrag, Tages/Stunden-Kohärenz und Missing-Snow-Schutz geprüft.');

// Execute the production regional-admission path with a fixed clock; malformed
// optional data cannot change a qualified base or claim a regional contribution.
const mergeStart=source.indexOf('function mergeMountainRegionalForecast('),mergeEnd=source.indexOf('\nasync function fetchMountainDiagnostics(',mergeStart);
assert.ok(mergeStart>=0&&mergeEnd>mergeStart);
const fixedNow=Date.parse('2026-12-27T09:00:00Z');
class FixedDate extends Date {static now(){return fixedNow}}
const mergeContext={Date:FixedDate,Number,Math,Map,Set};
vm.createContext(mergeContext);
vm.runInContext(stripTypeScriptTypes(source.slice(a,b).replace('export function','function')+'\n'+source.slice(mergeStart,mergeEnd).replace('export function','function')),mergeContext);
const axis=['2026-12-27T08:00','2026-12-27T09:00','2026-12-27T10:00','2026-12-27T11:00'];
const units={temperature_2m:'°C',dew_point_2m:'°C',relative_humidity_2m:'%',wet_bulb_temperature_2m:'°C',wind_speed_10m:'kn',wind_gusts_10m:'kn',wind_direction_10m:'°',precipitation:'mm',rain:'mm',showers:'mm',snowfall:'cm',weather_code:'wmo code',cloud_cover:'%',cloud_cover_low:'%',sunshine_duration:'s',snow_depth:'m'};
const make=(values={})=>({latitude:46.92,longitude:10.92,elevation:2900,timezone:'Europe/Vienna',utc_offset_seconds:3600,hourly_units:units,current_units:{},current:{time:'2026-12-27T10:00'},hourly:{time:axis.slice(),...Object.fromEntries(Object.entries({temperature_2m:-5,dew_point_2m:-8,relative_humidity_2m:70,wet_bulb_temperature_2m:-6,wind_speed_10m:15,wind_gusts_10m:30,wind_direction_10m:359,precipitation:0,rain:0,showers:0,snowfall:0,weather_code:0,cloud_cover:0,cloud_cover_low:0,sunshine_duration:3600,snow_depth:1,...values}).map(([k,v])=>[k,Array(axis.length).fill(v)]))}});
const baseline=make(),regional=make({temperature_2m:-15,dew_point_2m:-18,wet_bulb_temperature_2m:-16,wind_speed_10m:40,wind_gusts_10m:70,wind_direction_10m:1,precipitation:4,snowfall:4,weather_code:75,cloud_cover:100,cloud_cover_low:100,sunshine_duration:0,snow_depth:2});
const merge=(base,row)=>{mergeContext.base=base;mergeContext.row=row;return vm.runInContext('mergeMountainRegionalForecast(base,row)',mergeContext)};
const before=JSON.stringify(baseline),good=merge(baseline,regional);
assert.equal(good.weather.hourly.temperature_2m[2],-15);assert.equal(good.weather.hourly.wind_gusts_10m[2],70);
assert.equal(good.weather.hourly.precipitation[2],4);assert.equal(good.weather.hourly.snowfall[2],4);
assert.ok(good.usedHours>0);assert.ok(good.fields.includes('temperature_2m'));assert.equal(JSON.stringify(baseline),before);
const rejectAll=row=>{const outcome=merge(baseline,row);assert.equal(outcome.usedHours,0);assert.equal(outcome.weather,baseline)};
rejectAll({...regional,timezone:'UTC',utc_offset_seconds:0});
rejectAll({...regional,hourly:{...regional.hourly,time:[axis[0],axis[1],axis[1],axis[3]]}});
const allNull=make(Object.fromEntries(Object.keys(units).map(k=>[k,null])));rejectAll(allNull);
const incomplete=make({precipitation:4,rain:null,showers:null,snowfall:null,weather_code:75});
const phase=merge(baseline,incomplete);for(const k of ['precipitation','rain','showers','snowfall','weather_code'])assert.equal(phase.weather.hourly[k][2],baseline.hourly[k][2]);
const wrongUnit=merge(baseline,{...regional,hourly_units:{...units,wind_gusts_10m:'km/h'}});assert.equal(wrongUnit.weather.hourly.wind_gusts_10m[2],30);assert.equal(wrongUnit.weather.hourly.wind_direction_10m[2],359);
const wrongWind=merge(baseline,make({wind_speed_10m:90,wind_gusts_10m:70}));assert.equal(wrongWind.weather.hourly.wind_speed_10m[2],15);assert.equal(wrongWind.weather.hourly.wind_gusts_10m[2],30);
const wrongThermal=merge(baseline,make({temperature_2m:-15,dew_point_2m:-5}));assert.equal(wrongThermal.weather.hourly.temperature_2m[2],-5);
const malformed=merge(baseline,{...regional,hourly:{...regional.hourly,snowfall:[4]}});
assert.equal(malformed.weather.hourly.precipitation[2],0);
const gappy=merge(baseline,{...regional,hourly:{...regional.hourly,time:[axis[0],axis[1],'2026-12-27T10:30',axis[3]]}});
assert.equal(gappy.weather.hourly.precipitation[3],0,'A missing preceding hour cannot stand in for one-hour amount');
assert.equal(gappy.weather.hourly.wind_gusts_10m[3],30,'A gust without a full preceding hour must retain the base wind bundle');
const current=merge({...baseline,current:{time:'2026-12-27T10:00',interval:900,temperature_2m:-5}},{...regional,current:{time:'2026-12-27T10:15',interval:900,temperature_2m:-15}});
assert.equal(current.weather.current.time,'2026-12-27T10:00');assert.equal(current.weather.current.temperature_2m,-5);
// A selected regional source must not hide a stronger alternative model scenario.
const retained=merge(make({wind_speed_10m:50,wind_gusts_10m:90}),regional);
assert.equal(retained.weather.hourly.wind_gusts_10m[3],70);
assert.equal(retained.coverage.windPairs.at(-1).bestMatchGustKt,90);
assert.equal(retained.coverage.windPairs.at(-1).regionalGustKt,70);
const windowFor=(outcome,epochs)=>{mergeContext.level={weather:outcome.weather,regionalContribution:{coverage:outcome.coverage}};mergeContext.displayEpochs=epochs;return vm.runInContext('mountainRegionalWindow(level,displayEpochs)',mergeContext)};
const displayed=[fixedNow,fixedNow+H,fixedNow+2*H];
const window=windowFor(retained,displayed);
assert.equal(window.hours,3);assert.equal(window.counts.wind_speed_10m,2);
assert.equal(window.counts.precipitation,1,'Only a full next interval is visible as an amount');
assert.equal(windowFor(good,[fixedNow]).counts.precipitation,1,'The amount ending in the next hour belongs to this displayed slot');
assert.equal(windowFor(good,[fixedNow+H]).counts.precipitation,0,'The final timestamp has no subsequent interval');
assert.equal(windowFor(gappy,[fixedNow]).counts.precipitation,0,'A gap on the source axis cannot claim an accepted displayed amount');
assert.equal(window.wind.hours,2);assert.equal(window.wind.bestMatchMaxKt,90);assert.equal(window.wind.regionalMaxKt,70);
assert.equal(windowFor(retained,[fixedNow+2*H]).wind,null,'Unmatched visible hour is not a zero gust');
assert.equal(windowFor(wrongUnit,displayed).wind,null);
assert.equal(windowFor(merge(make({wind_gusts_10m:null}),regional),displayed).wind,null);
assert.equal(windowFor(gappy,[fixedNow+H]).wind,null,'Different previous-hour interval is not comparable');
assert.equal(windowFor(merge(make({wind_speed_10m:0,wind_gusts_10m:0}),make({wind_speed_10m:0,wind_gusts_10m:0})),displayed).wind.bestMatchMaxKt,0);
assert.equal(windowFor(current,displayed).currentFields.length,0);
const compatibleCurrent=merge({...baseline,current_units:units,current:{time:'2026-12-27T10:00',interval:900,temperature_2m:-5,dew_point_2m:-8,relative_humidity_2m:70,wet_bulb_temperature_2m:-6}},{...regional,current_units:units,current:{time:'2026-12-27T10:00',interval:900,temperature_2m:-15,dew_point_2m:-18,relative_humidity_2m:70,wet_bulb_temperature_2m:-16}});
assert.equal(windowFor(compatibleCurrent,displayed).currentFields.length,4);
assert.ok(windowFor(compatibleCurrent,displayed).currentFields.includes('temperature_2m'));
assert.equal(windowFor(retained,[]),null);
const ui=await readFile(new URL('../src/MountainWeather.tsx',import.meta.url),'utf8');
assert.match(ui,/mountainRegionalWindow\(level,rows\.map\(row=>row\.epoch\)\)/,'Comparison must use the exact displayed height and timestamps');
assert.match(ui,/Best Match kann dasselbe Modell enthalten/,'No false independent-vote claim');
console.log('Mountain model comparison: exact selected-hour coverage, stronger alternative, interval/units, NoData, zero and current-source attribution passed.');

assert.match(source,/if\(!merged\.some\(result=>result\.usedHours>0\)\)/,'Ready requires an admitted contribution');
console.log('Mountain regional admission: absolute clock, full source units, coherent thermal/wind/weather bundles, NoData, original interval, no mutation and actual contribution state passed.');

// Candidate only: exercise the offline multi-family baseline with synthetic
// exact-run/height fixtures. These tests are not evidence of forecast skill.
const {mountainHeightConsensusStudy}=await import('./lib/mountainHeightConsensusStudy.mjs');
const studyPoint={latitude:46.92,longitude:10.92,elevation:2900};
const digest='a'.repeat(64),makePlan=(id,family,group,resolutionKm)=>({id,family,independenceGroup:group,resolutionKm,horizonHours:48,maxRunAgeHours:12,consensusRole:'independent',adapterEvidenceSha256:digest});
const plans=[makePlan('icon_d2','dwd-icon','dwd',2),makePlan('icon_eu','dwd-icon','dwd',7),makePlan('meteoswiss_icon_ch1','meteoswiss-icon','meteoswiss',1),makePlan('best_match','control','control',1)];
const issuedAt='2026-12-27T09:00:00Z',validAt='2026-12-27T15:00:00Z';
const vote=(sourceId,temperatureC,dewPointC,windKt,gustKt,directionDeg)=>({sourceId,point:studyPoint,validAt,runAt:'2026-12-27T06:00:00Z',availableAt:'2026-12-27T08:00:00Z',artifactSha256:digest,temperatureC,dewPointC,windKt,gustKt,directionDeg,units:{temperature:'°C',dewPoint:'°C',windSpeed:'kn',gust:'kn',direction:'°'}});
const d2=vote('icon_d2',-8,-10,20,40,359),ch1=vote('meteoswiss_icon_ch1',-12,-14,20,80,1),eu=vote('icon_eu',7,5,50,100,180),control=vote('best_match',30,20,100,120,180);
const study=(rows,overrides={})=>mountainHeightConsensusStudy({plans,rows,point:studyPoint,issuedAt,validAt,...overrides});
const blended=study([d2,ch1,eu,control]);
assert.equal(blended.thermodynamic.temperatureC,-10);assert.equal(blended.thermodynamic.dewPointC,-12);
assert.ok(blended.thermodynamic.relativeHumidityPct>0&&blended.thermodynamic.relativeHumidityPct<=100);
assert.deepEqual(blended.thermodynamic.temperatureRangeC,[-12,-8]);
assert.equal(blended.thermodynamic.votes.length,2);assert.equal(blended.thermodynamic.votes[0].weight,.5);
assert.equal(blended.wind.gustUpperKt,80);assert.equal(blended.wind.gustKt,60);assert.ok(blended.wind.directionDeg<.01||blended.wind.directionDeg>359.99);
assert.equal(study([d2,eu,control]).thermodynamic,null,'One model family and Best Match is not fusion');
assert.equal(study([d2,{...ch1,point:{...studyPoint,elevation:1500}}]).thermodynamic,null);
assert.equal(study([d2,{...ch1,availableAt:'2026-12-27T09:01:00Z'}]).thermodynamic,null);
assert.equal(study([d2,{...ch1,runAt:'2026-12-26T06:00:00Z'}]).thermodynamic,null);
assert.equal(study([d2,{...ch1,validAt:'2026-12-27T16:00:00Z'}]).thermodynamic,null);
assert.equal(study([d2,{...ch1,artifactSha256:undefined}]).thermodynamic,null);
assert.equal(study([d2,{...ch1,temperatureC:null}]).thermodynamic,null);
assert.equal(study([d2,{...ch1,dewPointC:5}]).thermodynamic,null);
assert.equal(study([d2,{...ch1,units:{...ch1.units,temperature:'K'}}]).thermodynamic,null);
assert.equal(study([d2,{...ch1,gustKt:1}]).wind,null);
assert.equal(study([d2,{...ch1,directionDeg:179}]).wind.directionDeg,null);
assert.equal(study([d2,{...ch1,windKt:0},{...ch1,windKt:1}]).wind,null);
assert.equal(study([d2,ch1],{validAt:'2026-12-29T15:00:00Z'}).thermodynamic,null);
assert.equal(study([d2,{...ch1,temperatureC:-55,dewPointC:-60}]).thermodynamic.relativeHumidityPct,null);
console.log('Offline equal-family study: per-height/run/time identity, deduplication, separate bundles, missing data, vector direction and gust envelope passed; no skill claim.');

// Original paired station/archive sample (nominal day-1) and a real 3-height
// stitched API subset. Recalculate rather than trusting the study narrative.
const {evaluateAlpineDay1Pairs,mountainStitchedModelScenarios}=await import('./lib/mountainHeightConsensusStudy.mjs');
const {createHash}=await import('node:crypto');
const evidence=path=>readFile(new URL('../docs/meteorology/evidence/'+path,import.meta.url),'utf8');
const paired=await evidence('alpine-day1-20261212-25.csv');
assert.equal(createHash('sha256').update(paired).digest('hex'),'066d4221953039431f5e1947b46e0efcfaeb6771ceb3522d76f3f12cb3e14642');
const evaluated=evaluateAlpineDay1Pairs(paired),round3=x=>Number(x.toFixed(3));
assert.equal(evaluated.bestMatchEqualsD2,true);
assert.equal(evaluated.operationallyQualified,false);
assert.equal(evaluated.metrics.tl.bestMatch.n,1008);
assert.equal(evaluated.metrics.ffx.bestMatch.n,1008);
assert.deepEqual(['bestMatch','mean2','mean3','mean4'].map(id=>round3(evaluated.metrics.tl[id].mae)),[1.250,1.378,1.357,1.275]);
assert.deepEqual(['bestMatch','mean2','mean3','mean4'].map(id=>round3(evaluated.metrics.ffx[id].mae)),[3.167,3.557,3.030,2.963]);
assert.equal(round3(evaluated.metrics.ffx.mean4.stations[213].mae),4.723);
assert.equal(round3(evaluated.metrics.ffx.bestMatch.stations[213].mae),3.960);
assert.deepEqual(evaluated.metrics.ffx.bestMatch.extremes.map(e=>e.miss),[37,54]);
assert.deepEqual(evaluated.metrics.ffx.mean4.extremes.map(e=>e.miss),[73,108]);
assert.deepEqual(evaluated.metrics.ffx.upper4.extremes.map(e=>[e.miss,e.falseAlarm]),[[15,44],[27,44]]);
for(const entry of Object.values(evaluated.screen))assert.equal(entry.passesScreen,false);
assert.throws(()=>evaluateAlpineDay1Pairs(paired.split('\n').slice(1).join('\n')),/Incomplete/);
assert.throws(()=>evaluateAlpineDay1Pairs(paired+paired.split('\n')[0]+'\n'),/Duplicate/);
assert.throws(()=>evaluateAlpineDay1Pairs(paired.replace(/,10,/,',null,')),/Invalid/);
assert.throws(()=>evaluateAlpineDay1Pairs(paired.replace(/,10,1\.0,/,',10,,') ),/Invalid/);
const subset=await evidence('alpine-live-20261227-subset.json');
assert.equal(createHash('sha256').update(subset).digest('hex'),'5b851c5933aeadc95d52393295823fdee19cc524622cafe25e185c707a37895d');
const canary=JSON.parse(subset),points=canary.points.map(p=>p.point);
const payload=canary.points.map(({point,grid,values})=>{
 const hourly={time:canary.time},hourly_units={time:'iso8601'};
 canary.models.forEach((id,m)=>canary.fields.forEach((k,f)=>{
  const key=k+'_'+id;
  hourly[key]=values[m].map(hour=>hour[f]);hourly_units[key]=canary.units[f];
 }));
 return {...grid,elevation:point.elevation,utc_offset_seconds:0,hourly,hourly_units};
});
const scenarios=mountainStitchedModelScenarios({payload,points});
assert.deepEqual(scenarios.map(s=>s.point.elevation),[1360,2100,2900]);
assert.deepEqual(scenarios.map(s=>s.operationallyQualified),[false,false,false]);
assert.deepEqual(scenarios[0].hours[0].thermal.rangeC,[.6,2.5]);
assert.deepEqual(scenarios[1].hours[0].thermal.rangeC,[-3.8,-1.7]);
assert.equal(scenarios[2].hours[0].thermal.sources.length,2);
assert.equal(scenarios[2].hours[1].thermal,null);
assert.deepEqual(scenarios.map(s=>s.hours[0].wind.gustUpperKt),[19.2,20.8,20.8]);
assert.equal(scenarios[2].hours[1].wind.gustUpperKt,24.7);
const corrupt=structuredClone(payload);
corrupt[0].hourly.temperature_2m_icon_d2=[null,null];
corrupt[0].hourly_units.temperature_2m_meteoswiss_icon_ch2='K';
assert.equal(mountainStitchedModelScenarios({payload:corrupt,points})[0].hours[0].thermal,null);
assert.throws(()=>mountainStitchedModelScenarios({payload:payload.slice().reverse(),points}),/identity/);
assert.throws(()=>mountainStitchedModelScenarios({payload:[{...payload[0],hourly:{...payload[0].hourly,time:[canary.time[0],canary.time[0]]}},...payload.slice(1)],points}),/UTC axis/);
console.log('Alpine archive screen: 2016 SHA-bound pairs; all point means fail, gust upper scenario separately scored; stitched 3-height adapter admits only coherent bundles and is not qualified.');

// A predeclared anchored candidate on a fresh period AND different stations.
// Original display-JSON bytes are retained; regenerate all paired observations.
const {evaluateAlpineAnchoredPrior,evaluateAlpineAnchoredHoldout}=await import('./lib/mountainHeightConsensusStudy.mjs');
const heldObs=await evidence('alpine-holdout-20261201-09-observations.json'),heldForecast=await evidence('alpine-holdout-20261201-09-forecast.json');
assert.equal(createHash('sha256').update(heldObs).digest('hex'),'be4e7ccc0b9020121dd114ffa730551d0b758849a500b25be53b579aeefcbe17');
assert.equal(createHash('sha256').update(heldForecast).digest('hex'),'915f4fd196474784bbfb7e7e5ed15de4da5da6a09c658564e4ed9ced5eb7bc0c');
const heldInput={observations:JSON.parse(heldObs),forecasts:JSON.parse(heldForecast)},held=evaluateAlpineAnchoredHoldout(heldInput),prior=evaluateAlpineAnchoredPrior(paired);
assert.equal(createHash('sha256').update(held.pairedCsv).digest('hex'),'20b7148935146da6f9778f71a5a84746d5633b52c70e255f03abf34760d62728');
assert.equal(held.bestMatchEqualsD2,true);assert.equal(held.operationallyQualified,false);
assert.equal(held.metrics.tl.aggregate.baseline.n,648);assert.equal(held.metrics.ffx.aggregate.baseline.n,648);
assert.deepEqual([round3(held.metrics.tl.aggregate.baseline.mae),round3(held.metrics.tl.aggregate.candidate.mae)],[3.295,3.606]);
assert.deepEqual([round3(held.metrics.ffx.aggregate.baseline.mae),round3(held.metrics.ffx.aggregate.candidate.mae)],[1.689,1.467]);
assert.equal(held.metrics.tl.passesScreen,false);assert.equal(held.metrics.ffx.passesScreen,true);
assert.equal(held.metrics.ffx.extremes.candidate.miss,3);assert.equal(held.metrics.ffx.extremes.candidate.falseAlarm,0);
assert.deepEqual([round3(prior.metrics.ffx.aggregate.baseline.mae),round3(prior.metrics.ffx.aggregate.candidate.mae)],[3.167,2.816]);
assert.equal(prior.metrics.ffx.passesScreen,false);assert.ok(prior.metrics.ffx.reasons.includes('false-alarm-20'));assert.equal(prior.metrics.ffx.extremes.candidate.falseAlarm,31);
assert.equal(prior.metrics.tl.passesScreen,false);assert.equal(prior.operationallyQualified,false);
const badHold=structuredClone(heldInput);badHold.observations.features[0].properties.parameters.ffx_flag.data[0]=0;
assert.throws(()=>evaluateAlpineAnchoredHoldout(badHold),/incomplete/);
const badHeldHeight=structuredClone(heldInput);badHeldHeight.forecasts[0].elevation=1500;
assert.throws(()=>evaluateAlpineAnchoredHoldout(badHeldHeight),/site/);
console.log('Independent alpine holdout: 1296 reconstructed pairs, anchored gust improves MAE but fails prior false-alarm screen; temperature fails, no operational approval.');

// Native 1 km control/EPS admission: actual provider display JSON, not an
// Open-Meteo alias, and not a production authority or calibrated distribution.
const {mountainNativeClaefEvidence}=await import('./lib/mountainHeightConsensusStudy.mjs');
const nativeFiles=[
 ['control-latest','05c8de0a04450a5d4f2861dddf757e8bbbd5fe84ad0ce04c7ce7e173f64a4510'],
 ['control-matched','2c2a7df33d765b4a09fdb6706df3a8362a262eec3d70f99275ada7594f309a02'],
 ['ensemble','8c7370b068c7347c398df559c9afe67e05dc716bc0f9d667b4313e0cca9cce1b']
];
const [latestNative,matchedNative,nativeEnsemble]=await Promise.all(nativeFiles.map(async ([name,digest])=>{
 const raw=await evidence('alpine-claef-'+name+'-20261227.json');
 assert.equal(createHash('sha256').update(raw).digest('hex'),digest);return JSON.parse(raw);
}));
const nativePoints=[{latitude:46.97,longitude:11,elevation:1360},{latitude:46.945,longitude:10.96,elevation:2100},{latitude:46.92,longitude:10.92,elevation:2900}];
const nativeInput={control:matchedNative,ensemble:nativeEnsemble,points:nativePoints};
const native=mountainNativeClaefEvidence(nativeInput);
assert.equal(native.paired,true);assert.equal(native.independentGroups,1);assert.equal(native.operationallyQualified,false);
assert.equal(native.controlReferenceEpoch,Date.parse('2026-12-27T09:00:00Z'));
assert.deepEqual(native.points.map(p=>p.matchedHours),[53,53,53]);
assert.deepEqual(native.points.map(p=>p.heightQualified),[false,false,false]);
assert.deepEqual(native.points.map(p=>[round3(p.grid.latitude),round3(p.grid.longitude)]),[[46.971,10.999],[46.944,10.958],[46.917,10.918]]);
assert.deepEqual(native.holdReasons,['grid-orography-not-qualified','run-availability-not-archived','height-specific-skill-not-qualified','provider-forecast-api-prerelease']);
const mismatchNative=mountainNativeClaefEvidence({...nativeInput,control:latestNative});
assert.equal(mismatchNative.paired,false);assert.equal(mismatchNative.controlReferenceEpoch,Date.parse('2026-12-27T12:00:00Z'));
assert.deepEqual(mismatchNative.points.map(p=>p.matchedHours),[0,0,0]);
assert.deepEqual(mismatchNative.points.map(p=>p.controlHours.length),[56,56,56]);
assert.ok(mismatchNative.holdReasons.includes('run-mismatch'));assert.ok(mismatchNative.holdReasons.includes('axis-mismatch'));
const nativeSample=native.points[0].controlHours[14],nativeQuantiles=native.points[0].ensembleHours[14];
assert.equal(nativeSample.temperatureC,-2.1);assert.equal(nativeSample.snowWaterMm,.343);
assert.equal(nativeSample.precipitationWaterMm,.37);assert.equal(nativeSample.rainWaterMm,0);
assert.deepEqual(nativeSample.interval,{startEpoch:Date.parse('2026-12-28T06:00:00Z'),endEpoch:Date.parse('2026-12-28T07:00:00Z')});
assert.deepEqual(nativeQuantiles.temperatureC,{p10:-2.6,p50:-2,p90:-.6});
assert.deepEqual(nativeQuantiles.gustMs,{p10:.8,p50:2.5,p90:5.4});
assert.deepEqual(nativeQuantiles.snowWaterMm,{p10:.112,p50:.25,p90:.491});
assert.equal(native.points[2].controlHours[0].humidityPct,null);
assert.equal(native.points[2].controlHours[0].temperatureC,-14.4);
assert.equal(native.points[0].controlHours[0].snowWaterMm,0);
assert.equal('snowfallCm' in nativeSample,false);assert.equal('snowlineMsl' in nativeSample,false);
assert.deepEqual(native.points.map(p=>p.controlHours.filter(h=>h.windBundleCoherent).length),[51,53,53]);
const nativeMissing=structuredClone(nativeInput);
nativeMissing.control.features[0].properties.parameters.sf.data[14]=null;
nativeMissing.ensemble.features[0].properties.parameters.sf_p50.data[14]=null;
nativeMissing.ensemble.features[0].properties.parameters['2t_p50'].data[14]=50;
const missingDecoded=mountainNativeClaefEvidence(nativeMissing);
assert.equal(missingDecoded.points[0].controlHours[14].snowWaterMm,null);
assert.equal(missingDecoded.points[0].ensembleHours[14].snowWaterMm,null);
assert.equal(missingDecoded.points[0].ensembleHours[14].temperatureC,null);
assert.deepEqual(missingDecoded.points[0].ensembleHours[14].gustMs,nativeQuantiles.gustMs);
const nativeBadUnit=structuredClone(nativeInput);nativeBadUnit.control.features[0].properties.parameters.sf.unit='cm';
assert.throws(()=>mountainNativeClaefEvidence(nativeBadUnit),/units/);
const nativeBadOrder=structuredClone(nativeInput);nativeBadOrder.control.features.reverse();
assert.throws(()=>mountainNativeClaefEvidence(nativeBadOrder),/grid\/point identity/);
const nativeDuplicate=structuredClone(nativeInput);nativeDuplicate.points[1]={...nativeDuplicate.points[0],elevation:2100};nativeDuplicate.control.features[1]=nativeDuplicate.control.features[0];nativeDuplicate.ensemble.features[1]=nativeDuplicate.ensemble.features[0];
assert.throws(()=>mountainNativeClaefEvidence(nativeDuplicate),/Duplicate C-LAEF grid/);
const nativeGap=structuredClone(nativeInput);nativeGap.control.timestamps[1]=nativeGap.control.timestamps[2];
assert.throws(()=>mountainNativeClaefEvidence(nativeGap),/UTC axis/);
const nativeBeyond=structuredClone(nativeInput);nativeBeyond.control.timestamps[52]='2026-12-30T00:00:00+00:00';
assert.throws(()=>mountainNativeClaefEvidence(nativeBeyond),/horizon/);
const nativeOut=structuredClone(nativeInput);nativeOut.points[0].latitude=0;
assert.throws(()=>mountainNativeClaefEvidence(nativeOut),/requested points/);
const nativeInitial=structuredClone(nativeInput);
for(const data of [nativeInitial.control,nativeInitial.ensemble])data.timestamps=data.timestamps.map((_,j)=>new Date(native.controlReferenceEpoch+j*3600000).toISOString().slice(0,16)+'+00:00');
const initialDecoded=mountainNativeClaefEvidence(nativeInitial);
assert.equal(initialDecoded.points[0].controlHours[0].interval,null);assert.equal(initialDecoded.points[0].controlHours[0].gustMs,null);
assert.equal(initialDecoded.points[0].controlHours[0].snowWaterMm,null);assert.equal(initialDecoded.points[0].ensembleHours[0].snowWaterMm,null);
assert.equal(initialDecoded.points[0].controlHours[0].temperatureC,native.points[0].controlHours[0].temperatureC);
console.log('Native GeoSphere C-LAEF admission: 3 distinct 1 km grid cells, 159 same-run cell-hours; real percentiles, explicit water equivalents/intervals, fail-closed height and provider authority.');
