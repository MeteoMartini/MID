import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

// Intended for the existing MOSMIX regression anchor, after the strict hourly
// mapper donor has been integrated. No provider or browser calls are needed.
const dir=mkdtempSync(join(tmpdir(),'mid-mosmix-gust-'));
const originalNow=Date.now;
try {
 await build({stdin:{contents:"export {mapHours} from './src/weather'; export {applyForecastFusionHours,applyForecastFusionDays} from './src/forecastFusion';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:join(dir,'qa.mjs'),loader:{'.css':'empty'},logLevel:'silent'});
 const {mapHours,applyForecastFusionHours,applyForecastFusionDays}=await import(pathToFileURL(join(dir,'qa.mjs')).href);
 const now=Date.UTC(2026,11,13,12),date='2026-12-13',stamp=date+'T12:00';
 Date.now=()=>now;
 const base=[{date,max:20,min:10,wind:10,gust:14}];
 const daily=[{date,max:21,min:11,wind:10,gust:14}];
 const scaled=[{date,max:21,min:11,wind:13.8,gust:10.08}];
 const fixture=(wind,gust)=>({latitude:50.98,longitude:7.05,elevation:50,timezone:'UTC',utc_offset_seconds:0,current:{},daily:{},hourly:{time:[stamp],is_day:[1],weather_code:[61],temperature_2m:[17],dew_point_2m:[10],apparent_temperature:[16],relative_humidity_2m:[70],cloud_cover:[80],cloud_cover_low:[50],cloud_cover_mid:[30],cloud_cover_high:[10],wind_speed_10m:[wind],wind_gusts_10m:[gust],wind_direction_10m:[180],precipitation:[.75],rain:[.75],showers:[0],snowfall:[0],precipitation_probability:[65],uv_index:[null],pressure_msl:[1013]}});
 const eq=(actual,expected,label)=>{if(Number.isNaN(expected))assert.ok(Number.isNaN(actual),`${label}: expected Missing, got ${actual}`);else {assert.ok(Number.isFinite(actual),`${label}: expected finite value, got ${actual}`);assert.ok(Math.abs(actual-expected)<1e-9,`${label}: ${actual} != ${expected}`)}};
 const keep=['epoch','time','sourceTime','sourceUtcOffsetSeconds','timezone','precipitation','rain','showers','snowfall','probability','precipitationAvailable','precipitationComponentsAvailable','probabilityAvailable','code','weatherSourceId','weatherSourceLabel','weatherBundleKind'];
 const rows=[
  ['known-gust14',null,14,NaN,14],['known-gust0',null,0,NaN,0],['known-extreme89.4',null,89.4,NaN,89.4],
  ['missing-gust',12,null,12,NaN],['both-missing',null,null,NaN,NaN],['real-calm',0,0,0,0],
  ['valid-pair',12,15,12,15],['raw-inverted-pair',12,9,12,12],['invalid-raw-wind','0',14,NaN,14]
 ];
 let checked=0;const failures=[];
 const run=(label,fn)=>{try{fn();checked++}catch(error){failures.push(`${label}: ${error.message}`)}};
 const mapped=(wind,gust)=>{const hs=mapHours(fixture(wind,gust));assert.equal(hs.length,1);assert.equal(hs[0].epoch,now);return hs};
 const fusion=(h,temperature,gust)=>({active:true,mosmix:{available:true,applied:true,quality:1},hours:[{epoch:now,temperature,wind:Number.isFinite(h.wind)?h.wind:12,gust}]});
 const retain=(out,h,label)=>{for(const key of keep)assert.deepEqual(out[key],h[key],`${label}: ${key} changed`);assert.equal(out.apparentKind,h.apparentKind,`${label}: method changed`)};
 for(const mode of ['daily','mosmix','combined','inactive'])for(const [name,rawWind,rawGust,expectedWind,expectedGust] of rows){
  const label=`${mode}/${name}`;
  run(label,()=>{
   const hours=mapped(rawWind,rawGust),h=hours[0],before=structuredClone(h);
   eq(h.wind,expectedWind,`${label}/mapped wind`);eq(h.gust,expectedGust,`${label}/mapped gust`);
   assert.ok(Number.isNaN(h.uvIndex),'Missing UVI must not be filled');assert.equal(h.apparentKind,Number.isFinite(expectedWind)?'utci':'provider-fallback');
   const useDaily=mode==='daily'||mode==='combined',useMosmix=mode==='mosmix'||mode==='combined';
   const target=17+(useDaily?1:0)+2;
   const f=useMosmix?fusion(h,target,Number.isFinite(h.gust)?h.gust:15):undefined;
   const out=applyForecastFusionHours(hours,base,useDaily?daily:base,f);
   assert.equal(out.length,1);eq(out[0].wind,expectedWind,`${label}/fused wind`);eq(out[0].gust,expectedGust,`${label}/fused gust`);
   eq(out[0].temperature,17+(useDaily?1:0)+(useMosmix?.36:0),`${label}/active branch`);
   retain(out[0],before,label);assert.deepEqual(h,before,`${label}: input mutated`);
   if(mode==='inactive')assert.equal(out,hours,'Inactive path must preserve array identity');else assert.notEqual(out,hours,'Active branch must execute');
  });
 }
 for(const [name,rawWind,rawGust,wantWind,wantGust] of [['scaled-gust',null,14,NaN,10.08],['scaled-pair',12,15,16.56,16.56],['scaled-missing-gust',12,null,16.56,NaN]]){
  run(name,()=>{const hours=mapped(rawWind,rawGust),before=structuredClone(hours[0]),out=applyForecastFusionHours(hours,base,scaled)[0];eq(out.wind,wantWind,name+'/wind');eq(out.gust,wantGust,name+'/gust');eq(out.temperature,18,name+'/daily effect');retain(out,before,name);assert.deepEqual(hours[0],before)});
 }
 run('nonidentity MOSMIX gust',()=>{const hours=mapped(null,14),before=structuredClone(hours[0]),out=applyForecastFusionHours(hours,base,base,fusion(hours[0],19,24))[0];eq(out.wind,NaN,'MOSMIX wind');eq(out.gust,15.044,'MOSMIX gust');eq(out.temperature,17.36,'MOSMIX effect');retain(out,before,'MOSMIX');assert.deepEqual(hours[0],before)});
 assert.equal(checked+failures.length,40,'All 40 groups must execute');
 assert.equal(failures.length,0,failures.join('\n'));
 console.log('MID #1045: 40/40 full mapHours -> applyForecastFusionHours gust/missing/interval/identity cases PASS.');

 // #422: actual Bright Sky MOSMIX parsing, serialized wire and applied fusion.
 // Only transport is simulated. Both complete Berlin calendar days are covered.
 Date.now=()=>Date.UTC(2026,11,28,0);
 const core=readFileSync(new URL('../../worker-src/00-core-observations.js',import.meta.url),'utf8');
 const start=core.indexOf('function berlinDateOffset('),end=core.indexOf('function fusionModelApplies(',start);
 assert.ok(start>=0&&end>start,'MOSMIX parser section must exist');
 const numberLine=core.split('\n').find(line=>line.startsWith('function number('));
 assert.ok(numberLine,'actual numeric parser must exist');
 const safeFusionLine=core.split('\n').find(line=>line.startsWith('function safeFusionValue('));
 assert.ok(safeFusionLine,'actual daily fusion helper must exist');
 const parserSource=numberLine+'\n'+safeFusionLine+'\n'+core.slice(start,end)+'\n({fetchMosmixForecast,mosmixDailyWindCorrection,mosmixCompleteDay});';
 let dailyCorrection,coverageCheck;
 assert.ok(core.includes('mosmixApplied?mosmixDailyWindCorrection(initialWind,initialGust,mosmixDay,mosmixStrength)'), 'actual daily worker correction must use tested helper');
 const dayDate='2026-12-28',baseDaily={date:dayDate,max:20,min:10,wind:10,gust:14,precipitation:.75,probability:65,code:61};
 const missing=(value,label)=>assert.ok(value==null||Number.isNaN(value),label+': expected missing, got '+value);
 const same=(value,want,label)=>want===null?missing(value,label):eq(value,want,label);
 const parse=async(wind,gust,direction,omitOne=false)=>{
  const begin=Date.UTC(2026,11,27,23),requests=[];
  const weather=Array.from({length:48},(_,i)=>({source_id:1,timestamp:new Date(begin+i*3600000).toISOString(),temperature:17,dew_point:10,relative_humidity:70,pressure_msl:1013,precipitation:.75,precipitation_probability:65,wind_speed:omitOne&&i===5?null:wind,wind_gust_speed:gust,wind_direction:direction}));
  const payload={sources:[{id:1,observation_type:'forecast',distance:0,height:50,station_name:'Fixture'}],weather};
  const context={Date,Intl,URLSearchParams,BRIGHTSKY_WEATHER:'https://fixture.invalid/weather',WORKER_VERSION:'fixture',DWD_MOSMIX_S_INDEX:'https://fixture.invalid/S',DWD_MOSMIX_L_INDEX:'https://fixture.invalid/L',directCountryCode:v=>v,inGermanyBounds:()=>true,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),fetchWithDeadline:async url=>{requests.push(url);return{ok:true,text:async()=>url.endsWith('/S')?'MOSMIX_S_2026122800_240.kmz 28-Dec-2026 00:00:00':url.endsWith('/L')?'MOSMIX_L_2026122800.kmz 28-Dec-2026 00:00:00':JSON.stringify(payload)}}};
  const production=runInNewContext(parserSource,context);
  dailyCorrection=production.mosmixDailyWindCorrection;coverageCheck=production.mosmixCompleteDay;
  const data=await production.fetchMosmixForecast(50.98,7.05,50,'DE');
  assert.equal(data.successful,true,data.reason);
  assert.equal(data.hours.length,48);assert.equal(data.days.length,2);
  assert.equal(requests.length,3,'no additional requests');
  assert.equal(data.quality,1);assert.equal(data.initialisationTime,'2026-12-28T00:00:00.000Z');
  return JSON.parse(JSON.stringify(data));
 };
 const testFailures=[];
 const asyncRun=async(label,fn)=>{try{await fn()}catch(error){testFailures.push(label+': '+error.message)}};
 const cases=[
  ['all absent',null,null,null,null,null,null],['mean only',18.52,null,180,10,null,180],
  ['gust only',null,37.04,null,null,20,null],['real calm',0,0,0,0,0,0],
  ['invalid coercion',false,'12',[],null,null,null],['negative values',-1,-1,-1,null,null,null],
  ['known pair',18.52,37.04,270,10,20,270]
 ];
 for(const [label,w,g,d,ew,eg,ed] of cases)await asyncRun(label,async()=>{
  const wire=await parse(w,g,d);
  for(const h of wire.hours){same(h.wind,ew,label+'/hour wind');same(h.gust,eg,label+'/hour gust');same(h.direction,ed,label+'/direction');eq(h.temperature,17,label+'/temperature');eq(h.precipitation,.75,label+'/precipitation')}
  for(const day of wire.days){same(day.wind,ew,label+'/day wind');same(day.gust,eg,label+'/day gust');const corrected=dailyCorrection(10,14,day,.52),expectedWind=ew===null?10:10+Math.max(-6,Math.min(6,ew-10))*.52*.62,expectedGust=eg===null?14:14+Math.max(-9,Math.min(9,eg-14))*.52*.62;eq(corrected.wind,expectedWind,label+'/worker daily wind');eq(corrected.gust,Math.max(expectedWind,expectedGust),label+'/worker daily gust')}
  const input=fixture(12,14);input.hourly.time=['2026-12-28T00:00'];
  const hs=mapHours(input),before=structuredClone(hs[0]);
  assert.equal(hs[0].epoch,Date.now());
  const bd=[baseDaily],result=applyForecastFusionHours(hs,bd,bd,{active:true,mosmix:{available:true,applied:true,quality:1},hours:wire.hours})[0];
  const targetWind=ew===null?12:12+Math.max(-7,Math.min(7,ew-12))*.18*.58;
  const targetGust=eg===null?14:14+Math.max(-10,Math.min(10,eg-14))*.18*.58;
  eq(result.wind,targetWind,label+'/applied wind');eq(result.gust,Math.max(targetWind,targetGust),label+'/applied gust');
  retain(result,before,label);assert.deepEqual(hs[0],before);
 });
 await asyncRun('partial wind day',async()=>{const wire=await parse(18.52,37.04,180,true);missing(wire.days[0].wind,'incomplete daily mean maximum');eq(wire.days[0].gust,20,'independent daily gust maximum');eq(wire.days[1].wind,10,'complete second day')});
 await asyncRun('Berlin day coverage and independent daily gust',async()=>{const epochs=(start,count)=>Array.from({length:count},(_,i)=>start+i*3600000);const spring=epochs(Date.UTC(2026,2,28,23),23),autumn=epochs(Date.UTC(2026,9,24,22),25);assert.equal(coverageCheck('2026-03-29',spring),true);assert.equal(coverageCheck('2026-10-25',autumn),true);assert.equal(coverageCheck('2026-10-25',autumn.slice(1)),false);assert.equal(coverageCheck('2026-10-25',autumn.slice(0,-1)),false);assert.equal(coverageCheck('2026-10-25',[...autumn.slice(0,2),autumn[1],...autumn.slice(2)]),false);assert.equal(coverageCheck('2026-10-25',autumn.filter((_,i)=>i!==5)),false);const wire=await parse(null,37.04,null);const corrected=dailyCorrection(NaN,14,wire.days[0],.52);eq(corrected.wind,NaN,'worker missing mean');eq(corrected.gust,14+6*.52*.62,'worker independently known gust');const absent=dailyCorrection(12,NaN,{},.52);eq(absent.gust,NaN,'worker missing gust stays missing')});
 for(const [label,w,g,bw,bg,ew,eg] of [['wire null',null,null,10,14,10,14],['wire malformed',false,'12',10,14,10,14],['wire negative',-1,-1,10,14,10,14],['wire zero',0,0,10,14,0,0],['wire gust only',null,20,NaN,14,NaN,20]])await asyncRun(label,async()=>{
  const original={...baseDaily,wind:bw,gust:bg};
  const result=applyForecastFusionDays([original],{active:true,days:[{...baseDaily,max:21,min:11,confidence:75,applied:true,wind:w,gust:g}]})[0];
  eq(result.wind,ew,label+'/daily applied wind');eq(result.gust,eg,label+'/daily applied gust');eq(result.max,21,label+'/active day');eq(result.probability,65,label+'/preserved probability');
 });
 assert.equal(testFailures.length,0,testFailures.join('\n'));
 console.log('MID #422: MOSMIX actual provider parser -> JSON wire -> hourly/daily fusion contract PASS (14 groups).');
} finally {Date.now=originalNow;rmSync(dir,{recursive:true,force:true})}
