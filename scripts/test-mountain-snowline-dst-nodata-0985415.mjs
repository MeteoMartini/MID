import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';

const mountain=await readFile('src/mountainSports.ts','utf8'),view=await readFile('src/MountainWeather.tsx','utf8'),combiner=await readFile('src/mountainSnowLineCombine.ts','utf8');
const begin=mountain.indexOf('export function snowLineUnixEpoch('),end=mountain.indexOf('async function fetchSnowLineMeanModel(',begin);
assert.ok(begin>0&&end>begin,'Production Unix-time and uncertainty helpers missing');
const snippet=mountain.slice(begin,end).replaceAll('export function ','function ');
const context={Number,Math,Date};vm.createContext(context);vm.runInContext(stripTypeScriptTypes(snippet),context);
const parse=value=>vm.runInContext('snowLineUnixEpoch('+JSON.stringify(value)+')',context);
for(const iso of ['2026-03-29T00:00:00Z','2026-03-29T01:00:00Z','2026-10-25T00:00:00Z','2026-10-25T01:00:00Z']){
 const second=Date.parse(iso)/1000;assert.equal(parse(second),Date.parse(iso));
 assert.ok(Number.isNaN(parse(String(second))),'Numeric strings are not verified provider Unix seconds');
}
for(const bad of ['2026-10-25T02:00:00',null,undefined,'',123,1712345678901,-10,'999999999999999999']){
 if(bad===undefined)continue;assert.ok(Number.isNaN(parse(bad)),'Invalid or fixed-offset ISO time must not be guessed: '+bad);
}
const axis=value=>vm.runInContext('snowLineUnixAxis('+JSON.stringify(value)+')',context);
assert.equal(JSON.stringify(axis([1792886400,1792890000])),JSON.stringify([1792886400000,1792890000000]));
for(const invalid of [[1792886400,1792886400],[1792890000,1792886400],['1792886400'],[null],[],['2026-10-25T00:00']])assert.equal(axis(invalid).length,0,'Invalid source-time axis rejected');
const horizon=value=>vm.runInContext('snowLineEnsembleHorizon('+JSON.stringify(value)+')',context);
for(const [days,key,value] of [[1.4,'forecast_hours','34'],[.5,'forecast_hours','12'],[7,'forecast_days','7'],[15,'forecast_days','14']]){
 const params=horizon(days);assert.equal(Object.keys(params).length,1,'Exactly one horizon parameter');assert.equal(params[key],value,'Open-Meteo horizon must be integer '+days);
}
for(const bad of [0,-1,'1.4',null,undefined,NaN,Infinity])assert.throws(()=>horizon(bad),/Ungültiger Ensemble-Prognosehorizont/);
assert.ok(!mountain.includes('forecast_days:String(Math.min(14,definition.maxDays))'),'Fractional forecast_days must not return');
assert.ok(mountain.includes('Object.entries(snowLineEnsembleHorizon(definition.maxDays))'),'Source request must use validated horizon');
const usable=hourly=>vm.runInContext('snowLineHasUsableMean('+JSON.stringify(hourly)+')',context);
const observedTime=[1794153600];
assert.equal(usable({time:observedTime,temperature_850hPa:[null],geopotential_height_850hPa:[null],snowfall_height:[null],freezing_level_height:[null]}),false,'HTTP 200 with all-null fields is still NoData');
assert.equal(usable({time:observedTime,snowfall_height:[0]}),true,'Genuine 0m snowline must count as valid data');
assert.equal(usable({time:observedTime,freezing_level_height:[600]}),true,'Physical freezing-level fallback is valid');
assert.equal(usable({time:observedTime,temperature_850hPa:[1],geopotential_height_850hPa:[1450]}),true,'Complete 850hPa means are usable');
assert.equal(usable({time:observedTime,temperature_850hPa:[1],geopotential_height_850hPa:[null]}),false,'Incomplete 850hPa pair does not suppress fallback tiers');
assert.equal(usable({time:observedTime,temperature_850hPa:[1],geopotential_height_850hPa:[8500]}),false,'Physically implausible pressure-level height cannot trigger usable field');
assert.equal(usable({time:observedTime,snowfall_height:[null]}),false,'NoData must not be treated as numeric 0');
for(const bad of [false,true,'0','300',[],{}])assert.equal(usable({time:observedTime,snowfall_height:[bad]}),false,'Only finite provider numbers establish a native snowline');
for(const bad of [-1,8001])assert.equal(usable({time:observedTime,snowfall_height:[bad]}),false,'Out-of-range native-only payload must not suppress a narrower variable tier');
assert.ok(mountain.includes('if(!snowLineHasUsableMean(candidate.hourly))'),'HTTP-200 all-null provider must continue fallback tiers');
const spread=(t,z,s,f,g=.0065)=>vm.runInContext('snowLinePhysicalSpread('+[t,z,s,f,g].map(x=>x===undefined?'undefined':JSON.stringify(x)).join(',')+')',context);
assert.equal(spread(0,0,null,null),0,'Genuine zero spread must remain zero');
assert.equal(spread(null,0,125,null),125,'Native snow spread is a valid fallback');
assert.equal(spread(0,null,null,110),110,'Native freezing spread is a valid fallback');
assert.ok(Number.isNaN(spread(null,0,null,null)),'Missing spread must never be zero');
assert.ok(Number.isNaN(spread(0,null,null,null)),'Partially missing spread must remain missing');
assert.ok(Number.isNaN(spread(-1,0,null,null)),'Negative raw spreads must not be invented');
for(const bad of [false,true,'0','40',[],{}])assert.ok(Number.isNaN(spread(null,null,bad,null)),'Malformed uncertainty must not become physical certainty');
assert.ok(mountain.includes("timezone:'auto',timeformat:'unixtime'"),'Snowline ensemble must request absolute Unix seconds');
assert.ok(mountain.includes('time:new Date(epoch).toISOString()'),'Public point time must be an unambiguous UTC timestamp');
assert.ok(!mountain.includes('snowLineTimeEpoch('),'Fixed-offset DST parser may not be used for this ensemble');
assert.ok(mountain.includes("import('./mountainSnowLineCombine')"),'Optional model aggregation must not inflate eager MID shell');
for(const token of [
 'completeBounds=familyRows.every','p10:completeBounds?snowLineQuantile(pseudo,.1):Number.NaN',
 'Ensemble-Spanne nicht verfügbar','Number.isFinite(point[low])&&Number.isFinite(point[high])',
 'Modellspanne nicht verfügbar (Datenlücke)','Modellspanne (Näherung)','p25:Number.NaN'
])assert.ok((mountain+'\n'+view+'\n'+combiner).includes(token),'Missing/no-silent-zero contract '+token);
assert.ok(!view.includes('10–90 %'),'Synthetic pseudo-quantiles may not be labelled empirical 10–90 %');

// Run the extracted production aggregator, not just a text assertion: unknown bounds
// must remain missing, while verified 0 m and one independent model family are valid.
const combineStart=combiner.indexOf('function snowLineQuantile(');
assert.ok(combineStart>0,'Extracted source combiner is absent');
const combineSource=combiner.slice(combineStart).replace('export function combineSnowLineModels(','function combineSnowLineModels(');
const aggregateContext={Number,Math,Date,Map,Set};vm.createContext(aggregateContext);
vm.runInContext(stripTypeScriptTypes(combineSource),aggregateContext);
const epoch=Date.parse('2026-11-08T18:00:00Z'),model=(low,mean,high)=>({
 id:'dwd',label:'DWD',provider:'DWD',independenceGroup:'dwd',members:20,maxDays:3,
 points:[{epoch,time:new Date(epoch).toISOString(),mean,spread:Number.NaN,low,high}]
});
const aggregate=models=>vm.runInContext('combineSnowLineModels('+JSON.stringify(models)+')',aggregateContext);
const unknown=aggregate([model(null,1000,null)]);
assert.equal(unknown.points[0].median,1000,'Median independent from missing spread');
assert.ok(Number.isNaN(unknown.points[0].p10),'Missing spread must not become fabricated lower percentile');
assert.ok(Number.isNaN(unknown.points[0].p90),'Missing spread must not become fabricated upper percentile');
const genuineZero=aggregate([model(0,0,0)]);
assert.equal(genuineZero.points[0].p10,0,'Verified spread zero remains valid lower bound');
assert.equal(genuineZero.points[0].p90,0,'Verified spread zero remains valid upper bound');
// Different variants of one meteorological model family count as ONE vote.
// This is a real execution of the extracted production combiner, not a string check.
const dwdA=model(900,1000,1100),dwdB={...model(3900,4000,4100),id:'dwd-alt'},ncep={...model(1900,2000,2100),id:'ncep',provider:'NCEP',independenceGroup:'ncep'};
const independent=aggregate([dwdA,dwdB,ncep]);
assert.equal(independent.points[0].modelCount,2,'Correlated DWD variants must not count as two independent families');
assert.equal(independent.points[0].median,2250,'Each independent family contributes exactly one median vote');
assert.equal(independent.points[0].memberEquivalent,40,'Do not double count members within a model family');
const pkg=JSON.parse(await readFile('package.json','utf8')),base=JSON.parse(await readFile('MID_BASELINE.json','utf8'));
assert.equal(base.releaseVersion,pkg.version);
const self='scripts/test-mountain-snowline-dst-nodata-0985415.mjs';
for(const key of ['requiredRegressionTests','regressionTests','requiredFiles'])assert.ok(base[key].includes(self),self+' missing from '+key);
// Source-native fixed-offset mountain point hour parser (separate from UTC Unix snowline).
// A provider's fixed response offset must not be replaced with 0 or recomputed with IANA DST.
const pointStart=mountain.indexOf('export function mountainTimeEpoch('),pointEnd=mountain.indexOf('function currentValue(',pointStart);
assert.ok(pointStart>0&&pointEnd>pointStart,'Point-hour source parser and nearest-index helper missing');
const pointContext={Date,Number,Math};vm.createContext(pointContext);
vm.runInContext(stripTypeScriptTypes(mountain.slice(pointStart,pointEnd).replace('export function mountainTimeEpoch(','function mountainTimeEpoch(')),pointContext);
const pointEpoch=(weather,value)=>{pointContext.weather=weather;pointContext.value=value;return vm.runInContext('mountainTimeEpoch(weather,value)',pointContext)};
const pointWeather=(offset)=>({timezone:'Europe/Berlin',utc_offset_seconds:offset,hourly:{time:['2026-11-08T18:00'],temperature_2m:[12]}});
assert.equal(pointEpoch(pointWeather(0),'2026-11-08T18:00'),Date.parse('2026-11-08T18:00:00Z'),'Explicit valid zero offset remains real zero');
assert.equal(pointEpoch(pointWeather(3600),'2026-03-29T03:00'),Date.parse('2026-03-29T02:00:00Z'),'Open-Meteo raw fixed offset must not be reinterpreted with IANA DST');
assert.equal(pointEpoch(pointWeather(7200),'2026-10-25T02:30'),Date.parse('2026-10-25T00:30:00Z'),'Explicit fixed summertime offset preserved');
assert.equal(pointEpoch(pointWeather(3600),'2026-10-25T02:30'),Date.parse('2026-10-25T01:30:00Z'),'Explicit winter offset distinct across repeated local hour');
assert.equal(pointEpoch(pointWeather(20700),'2028-02-29T12:00'),Date.parse('2028-02-29T06:15:00Z'),'Nepal quarter-hour offset and valid leap day');
for(const bad of ['2026-02-29T12:00','2026-04-31T10:00','2026-13-01T00:00','2026-00-01T00:00','2026-11-08T24:00','2026-11-08T18:60','2026-11-08T18:00:60','2026-11-08T18:00Z','2026-11-08T18:00+01:00','2026-11-08T18:00broken','garbage',null,0]){
 assert.ok(Number.isNaN(pointEpoch(pointWeather(3600),bad)),'Malformed/non-provider wall time cannot become plausible valid time: '+bad);
}
for(const badOffset of [undefined,null,'0',NaN,Infinity,-Infinity,18*3600+1]){
 assert.ok(Number.isNaN(pointEpoch(pointWeather(badOffset),'2026-11-08T18:00')),'Unknown or out-of-range provider offset cannot become 0: '+badOffset);
 pointContext.weather=pointWeather(badOffset);
 assert.equal(vm.runInContext('nearestHourlyIndex(weather)',pointContext),-1,'Invalid provider axis cannot select first-hour fallback');
}
pointContext.weather=pointWeather(0);
assert.equal(vm.runInContext('nearestHourlyIndex(weather)',pointContext),0,'Valid provider epoch still selects a real point');
assert.ok(mountain.includes('if(!Number.isFinite(epoch)||epoch<=previous)return []'),'Daily summaries must reject invalid/repeated provider time axes rather than report plausible quantities');

console.log('MID mountain ensemble: DST-independent UTC Unix seconds; missing uncertainty stays a visual/data gap, real zero remains zero.');


function runSnowWindowFixtures(calc,eq){
 const H=3600000,origin=Date.parse('2026-12-08T08:00:00Z'),now=origin+H/2;
 const fixture=(offset=0,zone='UTC',base=origin)=>{
  const hours=Array.from({length:110},(_,i)=>i-30);
  return {timezone:zone,utc_offset_seconds:offset,hourly_units:{snowfall:'cm'},hourly:{time:hours.map(i=>new Date(base+i*H+offset*1000).toISOString().slice(0,16)),snowfall:hours.map(()=>1)}};
 };
 const index=(row,stamp)=>row.hourly.time.indexOf(new Date(stamp+row.utc_offset_seconds*1000).toISOString().slice(0,16));
 let count=0;const check=(actual,expected)=>{eq(actual,expected);count++};
 let a=calc(fixture(),now);check(a.past24,24);check(a.next24,24);check(a.next48,48);check(a.windows.past24.startEpoch,origin-24*H);check(a.windows.past24.endEpoch,origin);check(a.windows.next24.startEpoch,origin+H);check(a.windows.next24.endEpoch,origin+25*H);check(a.windows.next48.endEpoch,origin+49*H);check(a.windows.referenceEpoch,now);
 a=calc(fixture(),origin);check(a.past24,24);check(a.next24,24);check(a.windows.next24.startEpoch,origin);check(a.windows.next24.endEpoch,origin+24*H);
 for(const stamp of [origin+2*H,origin+25*H,origin+12*H]){
  for(const bad of [null,undefined,false,true,'0','2','',NaN,Infinity,-Infinity,-.1,[],{}]){
   let f=fixture();f.hourly.snowfall[index(f,stamp)]=bad;a=calc(f,now);check(a.next24,NaN);check(a.past24,24);check(a.next48,NaN);
  }
  let f=fixture();let i=index(f,stamp);f.hourly.time.splice(i,1);f.hourly.snowfall.splice(i,1);a=calc(f,now);check(a.next24,NaN);check(a.past24,24);check(a.next48,NaN);
 }
 let f=fixture();f.hourly.snowfall.fill(0);a=calc(f,now);check(a.past24,0);check(a.next24,0);check(a.next48,0);
 f=fixture();f.hourly.snowfall[index(f,origin+2*H)]=80;check(calc(f,now).next24,103);
 f=fixture();f.hourly.snowfall[index(f,origin+H)]=100;check(calc(f,now).next24,24);check(calc(f,now).past24,24);
 f=fixture();f.hourly.snowfall[index(f,origin+25*H)]=100;check(calc(f,now).next24,123);
 f=fixture();f.hourly.snowfall[index(f,origin+26*H)]=100;check(calc(f,now).next24,24);check(calc(f,now).next48,147);
 f=fixture();f.hourly.snowfall[index(f,origin-23*H)]=2;check(calc(f,now).past24,25);
 f=fixture();f.hourly.snowfall[index(f,origin-24*H)]=200;check(calc(f,now).past24,24);
 f=fixture();f.hourly.snowfall.pop();check(calc(f,now).next24,NaN);
 f=fixture();f.hourly.time[32]=f.hourly.time[31];check(calc(f,now).next24,NaN);
 f=fixture();[f.hourly.time[32],f.hourly.time[33]]=[f.hourly.time[33],f.hourly.time[32]];check(calc(f,now).next24,NaN);
 for(const unit of [undefined,null,'m','mm','inch']){f=fixture();f.hourly_units={snowfall:unit};check(calc(f,now).next24,NaN)}
 for(const offset of [undefined,null,'0',NaN,18*3600+1]){f=fixture();f.utc_offset_seconds=offset;check(calc(f,now).next24,NaN)}
 f=fixture(3600,'Europe/Vienna');check(calc(f,now).next24,24);
 f=fixture(0,'Europe/Vienna');check(calc(f,now).next24,NaN);
 f=fixture(0,'Not/AZone');check(calc(f,now).next24,NaN);
 f=fixture(19800,'Asia/Kolkata',origin+H/2);a=calc(f,origin+H*.75);check(a.past24,24);check(a.next24,24);check(a.windows.next24.startEpoch,origin+1.5*H);
 for(const dst of ['2026-03-28T12:00:00Z','2026-10-24T12:00:00Z']){
  const d=Date.parse(dst),offset=dst.includes('03-')?3600:7200;
  a=calc(fixture(offset,'Europe/Vienna',d),d+H/2);check(a.past24,24);check(a.next24,NaN);check(a.next48,NaN);check(a.windows.next24,undefined);
 }
 check(calc(fixture(),NaN).next24,NaN);
 return count;
}
const snowEpochStart=mountain.indexOf('export function mountainTimeEpoch('),snowEpochEnd=mountain.indexOf('\nfunction nearestHourlyIndex(',snowEpochStart),snowWindowStart=mountain.indexOf('function snowfallSums('),snowWindowEnd=mountain.indexOf('\nfunction mountainSeriesValue(',snowWindowStart);
assert.ok(snowEpochStart>=0&&snowEpochEnd>snowEpochStart&&snowWindowStart>=0&&snowWindowEnd>snowWindowStart);
const snowWindowContext={Date,Number,Math,Map,Intl};vm.createContext(snowWindowContext);
vm.runInContext(stripTypeScriptTypes(mountain.slice(snowEpochStart,snowEpochEnd).replace('export function','function')+'\n'+mountain.slice(snowWindowStart,snowWindowEnd)),snowWindowContext);
const snowWindowCalc=(weather,now)=>{snowWindowContext.weather=weather;snowWindowContext.now=now;return vm.runInContext('snowfallSums(weather,now)',snowWindowContext)};
assert.equal(runSnowWindowFixtures(snowWindowCalc,(actual,expected)=>assert.equal(actual,expected)),178);
assert.ok(view.includes("mountainSnowWindowText(summit,'next24',true)"),'Visible/accessible interval provenance is required');
console.log('Native snowfall interval windows: 178 assertions passed.');

// A real CH2 response supplies usable snowline fields well beyond 12 hours.
// Exercise the production request with its registered model definition: reverting
// CH2 to a half-day horizon must fail at the emitted HTTP query, not a text match.
const ch2Original=JSON.parse(await readFile('docs/meteorology/evidence/alpine-icon-ch2-horizon-20261227.json','utf8'));
const registered=mountain.slice(mountain.indexOf('const SNOWLINE_ENSEMBLE_MODELS='),mountain.indexOf('\nconst LIFT_TYPES='));
const physics=mountain.slice(mountain.indexOf('const clamp='),mountain.indexOf('\nfunction distanceMeters('));
const fetchSource=mountain.slice(mountain.indexOf('async function fetchSnowLineMeanModel('),mountain.indexOf('/** The pseudo-triple quantiles'));
const requests=[];
const requestContext={Number,Math,Date,URLSearchParams,ENSEMBLE_ENDPOINT:'https://ensemble-api.open-meteo.com/v1/ensemble',
 guardedOpenMeteoFetch:async url=>{requests.push(new URL(url));return{ok:true,json:async()=>structuredClone(ch2Original)}}};
vm.createContext(requestContext);
vm.runInContext(stripTypeScriptTypes((registered+'\n'+physics+'\n'+snippet+'\n'+fetchSource).replaceAll('export ','')),requestContext);
const ch2=await vm.runInContext("fetchSnowLineMeanModel({latitude:46.97,longitude:11.01},SNOWLINE_ENSEMBLE_MODELS.find(model=>model.id==='meteoswiss_icon_ch2_ensemble_mean'))",requestContext);
assert.equal(requests.length,1,'A valid CH2 mean response requires a single existing request');
assert.equal(requests[0].searchParams.get('models'),'meteoswiss_icon_ch2_ensemble_mean');
assert.equal(requests[0].searchParams.get('forecast_days'),'5','CH2 EPS must request its five-day mean horizon instead of silently stopping at twelve hours');
assert.equal(requests[0].searchParams.has('forecast_hours'),false,'Do not send competing horizon parameters');
assert.equal(ch2.points.length,120,'All 120 actually supplied CH2 snowline instants survive parsing');
assert.ok(ch2.points.at(-1).epoch-ch2.points[0].epoch>96*3600000,'CH2 must remain available into the fifth requested calendar day');
const ch1={...ch2,id:'meteoswiss_icon_ch1_ensemble_mean',members:11,points:ch2.points.slice(0,24)};
const combined=aggregate([ch1,ch2]);
assert.ok(combined.points.some(point=>point.epoch>ch2.points[0].epoch+48*3600000),'CH2 must extend actual combined-model coverage after CH1 ends');
assert.ok(combined.points.every(point=>point.modelCount===1&&point.memberEquivalent===21),'CH1 and CH2 remain one MeteoSwiss family, with no doubled members');
const missing=structuredClone(ch2Original);for(const field of Object.keys(missing.hourly))if(field!=='time')missing.hourly[field][119]=null;
requestContext.guardedOpenMeteoFetch=async()=>({ok:true,json:async()=>missing});
const partial=await vm.runInContext("fetchSnowLineMeanModel({latitude:46.97,longitude:11.01},SNOWLINE_ENSEMBLE_MODELS.find(model=>model.id==='meteoswiss_icon_ch2_ensemble_mean'))",requestContext);
assert.equal(partial.points.length,119,'A missing tail remains missing and is never extrapolated to fill the model horizon');
console.log('ICON-CH2: actual five-calendar-day request, late snowline coverage, one MeteoSwiss family and missing tail verified.');

// Controlled source-selection counterexamples, NOT independent weather verification.
// A model may resolve low valley snow while a coarse 850-hPa estimate is higher.
const selectionFixture=()=>({hourly:{time:[1794153600],temperature_850hPa:[4],geopotential_height_850hPa:[1500],temperature_850hPa_spread:[2],geopotential_height_850hPa_spread:[80],snowfall_height:[300],snowfall_height_spread:[40],freezing_level_height:[1800],freezing_level_height_spread:[95]}});
async function selectedPoint(change){const payload=selectionFixture();change?.(payload.hourly);requestContext.guardedOpenMeteoFetch=async()=>({ok:true,json:async()=>structuredClone(payload)});const result=await vm.runInContext("fetchSnowLineMeanModel({latitude:46.97,longitude:11.01},SNOWLINE_ENSEMBLE_MODELS.find(model=>model.id==='meteoswiss_icon_ch2_ensemble_mean'))",requestContext);return result.points[0]}
let chosen=await selectedPoint();
assert.equal(chosen.mean,300,'Explicit low model snowline must not be overwritten by a warmer coarse pressure-level estimate');
assert.equal(chosen.spread,40,'Native snowline uses its own spread, not pressure-level uncertainty');
chosen=await selectedPoint(h=>{h.snowfall_height[0]=0;h.snowfall_height_spread[0]=0});
assert.equal(chosen.mean,0,'A genuine model snowline at sea level remains zero');assert.equal(chosen.spread,0,'Genuine native zero spread stays zero');
chosen=await selectedPoint(h=>{h.snowfall_height_spread[0]=null});
assert.equal(chosen.mean,300);assert.ok(Number.isNaN(chosen.spread),'Missing native spread cannot borrow 850-hPa/freezing spread');assert.ok(Number.isNaN(chosen.low)&&Number.isNaN(chosen.high),'Missing uncertainty remains a visible interval gap');
chosen=await selectedPoint(h=>{h.snowfall_height[0]=null;h.temperature_850hPa_spread[0]=null});
assert.equal(chosen.mean,1500+2/.0065,'Pressure-level fallback remains available');assert.ok(Number.isNaN(chosen.spread),'Pressure-level mean cannot borrow native snow/freezing spread');
chosen=await selectedPoint(h=>{h.snowfall_height[0]=null});
assert.equal(chosen.spread,Math.sqrt((2/.0065)**2+80**2),'Pressure-level fallback uses only its paired thermal/geopotential spread');
chosen=await selectedPoint(h=>{h.snowfall_height[0]=null;h.temperature_850hPa[0]=null});
assert.equal(chosen.mean,1800-2/.0065);assert.equal(chosen.spread,95,'Freezing-height fallback uses freezing-height spread only');
chosen=await selectedPoint(h=>{h.snowfall_height[0]=null;h.temperature_850hPa[0]=null;h.freezing_level_height_spread[0]=null});
assert.ok(Number.isNaN(chosen.spread),'Freezing-level fallback cannot borrow native snow spread');
for(const bad of [-1,8001]){chosen=await selectedPoint(h=>{h.snowfall_height[0]=bad});assert.equal(chosen.mean,1500+2/.0065,'Out-of-range native snowline falls back without clamping the raw native value')}
console.log('Native low snowline priority and method-matched/missing uncertainty verified through production fetch.');
for(const bad of [-1,8001]){
 let tierRequests=0;
 requestContext.guardedOpenMeteoFetch=async()=>{tierRequests++;return{ok:true,json:async()=>tierRequests===1?{hourly:{time:[1794153600],snowfall_height:[bad]}}:{hourly:{time:[1794153600],snowfall_height:[300],snowfall_height_spread:[40]}}}};
 const nextTier=await vm.runInContext("fetchSnowLineMeanModel({latitude:46.97,longitude:11.01},SNOWLINE_ENSEMBLE_MODELS.find(model=>model.id==='meteoswiss_icon_ch2_ensemble_mean'))",requestContext);
 assert.equal(tierRequests,2,'Invalid native-only height must continue the existing narrower request tier');assert.equal(nextTier.points[0].mean,300);assert.equal(nextTier.points[0].spread,40);
}
console.log('Out-of-range native-only responses retain existing variable-tier recovery.');
