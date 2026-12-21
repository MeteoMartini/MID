import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

// Execute the public production builder, without a substitute forecast engine.
const root=new URL('../',import.meta.url),require=createRequire(import.meta.url);
const compiled=await build({stdin:{contents:"export {buildShortTermForecast} from './src/ShortTermForecast';",resolveDir:fileURLToPath(root),loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs',target:'es2022',jsx:'automatic',external:['react','react/jsx-runtime'],define:{'import.meta.env':'{}'},logLevel:'silent'});
const module={exports:{}};
new Function('require','module','exports',compiled.outputFiles[0].text)(require,module,module.exports);
const {buildShortTermForecast}=module.exports;
const now=Date.UTC(2026,11,21,12),H=3600000,Q=H/4;
let cases=0;
function run(patch={},quarterPatch,offset=0,radar){
 const input=Array.from({length:27},(_,i)=>({time:new Date(now+i*H).toISOString(),sourceTime:new Date(now+i*H).toISOString(),sourceUtcOffsetSeconds:0,epoch:now+i*H,timezone:'UTC',elevation:0,temperature:10,apparent:10,humidity:80,dewPoint:7,pressure:1010,precipitation:0,rain:0,showers:0,snowfall:0,probability:80,code:63,wind:10,gust:14,direction:180,cloud:80,lowCloud:50,uvIndex:0,visibility:20000,cape:0,isDay:true,weatherSourceId:'best_match',...patch}));
 const quarters=quarterPatch===undefined?[]:Array.from({length:7},(_,i)=>({time:new Date(now+(i+1)*Q).toISOString(),epoch:now+(i+1)*Q,timezone:'UTC',precipitation:0,rain:0,showers:0,snowfall:0,probability:80,code:63,...quarterPatch}));
 const before=structuredClone({input,quarters}),points=buildShortTermForecast(quarters,input,'UTC',now,{active:false},radar);
 assert.deepEqual({input,quarters},before,'Source values remain unchanged');
 const point=points.find(p=>p.epoch===now+offset*H);assert.ok(point);cases++;return point;
}
const invalid=[undefined,null,false,true,'','4',-1,NaN,Infinity,-Infinity];
for(const value of invalid){
 for(const quarter of [false,true]){
  const p=quarter?run({}, {precipitation:value,rain:value}):run({precipitation:value,rain:value});
  assert.ok(Number.isNaN(p.precipitation),`Missing ${String(value)} stays missing (${quarter})`);
  assert.equal(p.weatherLabel,'Niederschlagsdaten unvollständig');
 }
}
for(const quarter of [false,true]){
 const p=quarter?run({}, {precipitation:4,precipitationAvailable:false,probability:0,probabilityAvailable:false}):run({precipitation:4,precipitationAvailable:false,probability:0,probabilityAvailable:false});
 assert.ok(Number.isNaN(p.precipitation));assert.ok(Number.isNaN(p.probability));
 const known=quarter?run({}, {precipitation:1,rain:1,probability:0,probabilityAvailable:false}):run({precipitation:4,rain:4,probability:0,probabilityAvailable:false});
 assert.equal(known.precipitation,1,'Unknown PoP must not suppress a known amount');assert.ok(Number.isNaN(known.probability));
 const snow=quarter?run({}, {precipitation:1,rain:0,snowfall:2,temperature:-2,code:73}):run({precipitation:4,rain:0,snowfall:8,temperature:-2,code:73});
 assert.equal(snow.precipitation,1);assert.equal(snow.snowfall,2,'Native cm cannot be normalized with water mm');
}
assert.equal(run().precipitation,0);
assert.equal(run({precipitation:4,rain:4}).precipitation,1);
assert.equal(run({}, {precipitation:1,rain:1}).precipitation,1);
// Separate holdout integrity cases: no tuning of forecast parameters or skill claim.
for(const value of [40,200])assert.equal(run({precipitation:value,rain:value},undefined,4).precipitation,value);
const partial=run({}, {precipitation:NaN,snowfall:2,temperature:-2,code:73});
assert.ok(Number.isNaN(partial.precipitation));assert.equal(partial.snowfall,2);
const maskedSnow=run({precipitation:4,rain:4,snowfall:8,precipitationComponentsAvailable:{snowfall:false}});
assert.ok(Number.isNaN(maskedSnow.snowfall));assert.equal(maskedSnow.precipitation,1);
const late=run({precipitation:0,precipitationAvailable:false},undefined,4);
assert.ok(Number.isNaN(late.precipitation));assert.equal(late.probability,80);
// Existing qualified radar probability remains independent of absent model PoP.
const radar={source:'dwd',provider:'DWD',quality:'high',coverage:true,currentRate:6,peakRate:6,observedAt:new Date(now).toISOString(),nowcastSeries:Array.from({length:3},(_,i)=>({time:new Date(now+(i+1)*300000).toISOString(),rate:6,hitClass:'site',future:true}))};
const radarKnown=run({precipitation:4,rain:4,probability:0,probabilityAvailable:false},undefined,0,radar);
assert.equal(radarKnown.radarMode,'direct');assert.ok(Number.isFinite(radarKnown.probability)&&radarKnown.probability>0);assert.ok(radarKnown.precipitation>0);
const radarMissing=run({precipitation:0,precipitationAvailable:false,probability:0,probabilityAvailable:false},undefined,0,radar);
assert.ok(Number.isNaN(radarMissing.precipitation),'Radar does not invent a missing-model amount authority');assert.ok(radarMissing.probability>0,'Known radar probability survives the model mask independently');
const noCoverage=run({precipitation:4,rain:4,probability:0,probabilityAvailable:false},undefined,0,{...radar,coverage:false});
assert.ok(Number.isNaN(noCoverage.probability),'Unavailable radar cannot repair unknown PoP');assert.equal(noCoverage.precipitation,1);
console.log(`ShortTerm precipitation integrity: ${cases} public-builder cases PASS; synthetic integrity evidence, no forecast-skill claim.`);
