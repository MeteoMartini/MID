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
assert.ok(mountain.includes('if(!snowLineHasUsableMean(candidate.hourly))'),'HTTP-200 all-null provider must continue fallback tiers');
const spread=(t,z,s,f,g=.0065)=>vm.runInContext('snowLinePhysicalSpread('+[t,z,s,f,g].map(x=>x===undefined?'undefined':JSON.stringify(x)).join(',')+')',context);
assert.equal(spread(0,0,null,null),0,'Genuine zero spread must remain zero');
assert.equal(spread(null,0,125,null),125,'Native snow spread is a valid fallback');
assert.equal(spread(0,null,null,110),110,'Native freezing spread is a valid fallback');
assert.ok(Number.isNaN(spread(null,0,null,null)),'Missing spread must never be zero');
assert.ok(Number.isNaN(spread(0,null,null,null)),'Partially missing spread must remain missing');
assert.ok(Number.isNaN(spread(-1,0,null,null)),'Negative raw spreads must not be invented');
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
assert.ok(view.includes("mountainSnowWindowText(summit,'next24',true)")&&view.includes("mountainSnowWindowText(level,'past24',true)"),'Visible/accessible interval provenance is required');
console.log('Native snowfall interval windows: 178 assertions passed.');

/** Exact valid-time fusion: preserve native extrema, do not manufacture a common hour. */
function runExactSnowLineFixtures(aggregate,eq){
 const H=3600000,origin=Date.parse('2026-12-08T12:00:00Z');
 const point=(epoch,mean,low=mean-100,high=mean+100)=>({epoch,time:new Date(epoch).toISOString(),mean,low,high,spread:78});
 const model=(id,family,points,members=20)=>({id,label:id,provider:family,independenceGroup:family,members,maxDays:14,points});
 let n=0;const check=(actual,expected)=>{eq(actual,expected);n++};
 const a=model('A','A',[point(origin-H,900)]),b=model('B','B',[point(origin+H,1900)]);
 const separate=aggregate([a,b]);
 check(separate.points.length,2);check(separate.points[0].epoch,origin-H);check(separate.points[1].epoch,origin+H);check(separate.points[0].modelCount,1);check(separate.points[1].modelCount,1);
 check(separate.points[0].median,900);check(separate.points[1].median,1900);
 const m=aggregate([model('A','A',[point(origin,900)]),model('A2','A',[point(origin,1100)],40),model('B','B',[point(origin,1900)])]);
 check(m.points[0].median,1450);check(m.points[0].modelCount,2);check(m.points[0].memberEquivalent,60);
 const offGrid=aggregate([model('A','A',[point(origin+H/2,1200),point(origin+H,6800),point(origin+2*H,1200)])]);
 check(offGrid.points.length,3);check(offGrid.points[0].epoch,origin+H/2);check(offGrid.points[1].median,6800);
 check(aggregate([a,a]),undefined);
 check(aggregate([a,{...a,independenceGroup:'B'}]),undefined);
 check(aggregate([model('A','A',[point(origin,1200),point(origin,1300)])]),undefined);
 check(aggregate([model('A','A',[point(origin,1200),point(origin,null)])]),undefined);
 for(const bad of [null,undefined,false,true,'0','',[],{},NaN,Infinity,-Infinity,-1,8001]){
  check(aggregate([model('A','A',[point(origin,bad,0,8000)])]),undefined);
 }
 for(const bad of [null,undefined,false,'',NaN,Infinity,946684799999,4102444800000,origin+.1]){
  check(aggregate([model('A','A',[{epoch:bad,mean:1000,low:900,high:1100}])]),undefined);
 }
 for(const bad of ['',null,undefined]){
  check(aggregate([model('A',bad,[point(origin,1000)])]),undefined);
  check(aggregate([model(bad,'A',[point(origin,1000)])]),undefined);
 }
 for(const bad of [0,-1,'20',NaN,Infinity,20.5,null]){
  check(aggregate([model('A','A',[point(origin,1000)],bad)]),undefined);
 }
 for(const [low,high] of [[null,1200],[900,null],[1001,1200],[900,999],[-1,1200],[900,8001],[1100,900],['900',1200]]){
  const one=aggregate([model('A','A',[point(origin,1000,low,high)])]).points[0];
  check(one.median,1000);check(one.p10,NaN);check(one.p90,NaN);
 }
 const zero=aggregate([model('A','A',[point(origin,0,0,0)])]).points[0];check(zero.median,0);check(zero.p10,0);check(zero.p90,0);
 const mixed=aggregate([model('A','A',[point(origin,1000),point(origin+H,2000)]),model('B','B',[point(origin,3000)])]);
 check(mixed.points[0].median,2000);check(mixed.points[1].median,2000);check(mixed.points[1].modelCount,1);
 const conflict=aggregate([model('A','A',[point(origin,1000),point(origin,1200),point(origin+H,3000)]),model('B','B',[point(origin,2000),point(origin+H,1000)])]);
 check(conflict.points.length,1);check(conflict.points[0].epoch,origin+H);check(conflict.points[0].median,2000);
 const filtered=aggregate([model('bad','X',[point(origin,null)]),model('good','A',[point(origin,1200)])]);check(filtered.models.length,1);check(filtered.models[0].id,'good');
 // Holdout: exact per-family means under offset, native gap and duplicate adversaries.
 let seed=0x5eeda123;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let k=0;k<2000;k++){
  const t=origin+(rand()%168)*H,va=rand()%8001,vb=rand()%8001;
  const rows=[model('A','A',[point(t,va,va,va)]),model('B','B',[point(t+H,vb,vb,vb)])];
  const disjoint=aggregate(rows);check(disjoint.points.length,2);check(disjoint.points[0].median,va);check(disjoint.points[1].median,vb);
  const same=aggregate([rows[0],model('B','B',[point(t,vb,vb,vb)])]);check(same.points.length,1);check(same.points[0].median,(va+vb)/2);check(same.points[0].modelCount,2);
 }
 return n;
}
const exactAggregate=models=>aggregateContext.combineSnowLineModels(models);
const exactChecks=runExactSnowLineFixtures(exactAggregate,(actual,expected)=>assert.equal(actual,expected));
assert.ok(exactChecks>=12000);
console.log('Native snowline exact valid-time fusion: '+exactChecks+' assertions passed.');

/** Raw provider data must qualify BEFORE any derived mean or model-family fusion. */
function runNativeSnowLineAdmissionFixtures(calc,decode,spread,eq){
 const t=1796721600;
 let n=0;const ck=(actual,expected)=>{eq(actual,expected);n++};
 for(const value of [null,undefined,false,true,'0',' ',[],[0],{},NaN,Infinity,-Infinity]){
  ck(decode(value),NaN);
  ck(calc({time:[t],snowfall_height:[value]}),false);
  ck(calc({time:[t],freezing_level_height:[value]}),false);
  ck(calc({time:[t],temperature_850hPa:[value],geopotential_height_850hPa:[1500]}),false);
  ck(calc({time:[t],temperature_850hPa:[0],geopotential_height_850hPa:[value]}),false);
  ck(spread(value,0,value,value,.0065),NaN);
 }
 for(const v of [0,100,6500,8000]){ck(decode(v),v);ck(calc({time:[t],snowfall_height:[v]}),true)}
 for(const v of [-1,8001])ck(calc({time:[t],snowfall_height:[v]}),false);
 for(const times of [[t,t],[t+3600,t],[''+t],[null],[],[t,NaN],[t,Infinity]])ck(calc({time:times,snowfall_height:times.map(()=>1000)}),false);
 ck(calc({time:[t,t+3600],snowfall_height:[1000]}),false);
 ck(calc({time:[t],snowfall_height:[1000,1200]}),false);
 ck(calc({time:[t],snowfall_height:[1000],snowfall_height_spread:null}),false);
 ck(calc({time:[t],snowfall_height:[1000],snowfall_height_spread:[null]}),true);
 ck(calc({time:[t,t+3600],snowfall_height:[null,0]}),true);
 ck(calc({time:[t,t+3600],snowfall_height:[-1,1900]}),true);
 ck(calc({time:[t],temperature_850hPa:[-5],geopotential_height_850hPa:[1500]}),true);
 ck(calc({time:[t],freezing_level_height:[3000]}),true);
 return n;
}
const rawChecks=runNativeSnowLineAdmissionFixtures(context.snowLineHasUsableMean,context.snowLineNumber,context.snowLinePhysicalSpread,(a,b)=>assert.equal(a,b));
assert.ok(rawChecks>=90);
console.log('Native snowline raw admission: '+rawChecks+' assertions passed.');
