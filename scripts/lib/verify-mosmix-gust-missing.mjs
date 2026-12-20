import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

// Intended for the existing MOSMIX regression anchor, after the strict hourly
// mapper donor has been integrated. No provider or browser calls are needed.
const dir=mkdtempSync(join(tmpdir(),'mid-mosmix-gust-'));
const originalNow=Date.now;
try {
 await build({stdin:{contents:"export {mapHours} from './src/weather'; export {applyForecastFusionHours} from './src/forecastFusion';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:join(dir,'qa.mjs'),loader:{'.css':'empty'},logLevel:'silent'});
 const {mapHours,applyForecastFusionHours}=await import(pathToFileURL(join(dir,'qa.mjs')).href);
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
   assert.ok(Number.isNaN(h.uvIndex),'Missing UVI must not be filled');assert.equal(h.apparentKind,'provider-fallback');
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
} finally {Date.now=originalNow;rmSync(dir,{recursive:true,force:true})}
