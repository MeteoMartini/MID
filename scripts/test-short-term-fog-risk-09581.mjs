import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

const root=new URL('../',import.meta.url);
const bundled=await build({
 entryPoints:[new URL('src/shortTermFogRisk.ts',root).pathname],
 bundle:true,platform:'node',format:'esm',target:'node22',write:false,logLevel:'silent'
});
const moduleUrl='data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].text).toString('base64');
const {shortTermFogRisk:risk,summarizeShortTermFogRisk:summarize}=await import(moduleUrl);

const augustMorning={code:3,visibility:8000,temperature:18,dewPoint:16,humidity:92,wind:5,cloud:100,lowCloud:97,isDay:true,epoch:Date.UTC(2026,7,18,8),precipitation:2.6};
const humidHaze=risk(augustMorning);
assert.equal(humidHaze.kind,'mist','8 km Sicht bei feuchter Luft ist DWD-konform feuchter Dunst, nicht Nebel.');
assert.equal(humidHaze.reason,'Feuchter Dunst');
assert.ok(humidHaze.score>=20&&humidHaze.score<38,'Feuchter Dunst darf nicht als hohes Nebelrisiko erscheinen.');

const denseFog={...augustMorning,code:45,visibility:700,humidity:98,temperature:12,dewPoint:11.5,wind:2,isDay:false,epoch:Date.UTC(2026,9,18,4)};
const fog=risk(denseFog);
assert.equal(fog.kind,'fog');
assert.equal(fog.reason,'Nebel');
assert.ok(fog.score>=60,'Expliziter Nebel mit Sicht <1 km muss hohe Einschränkung bleiben.');

const dryHaze=risk({...augustMorning,code:45,visibility:4000,humidity:65,temperature:14,dewPoint:7,wind:5});
assert.equal(dryHaze.kind,'haze');
assert.equal(dryHaze.reason,'Trockener Dunst');

const calmNight={...augustMorning,code:2,visibility:9000,humidity:98,temperature:13,dewPoint:12.3,wind:2,isDay:false,epoch:Date.UTC(2026,7,18,2),cloud:25,lowCloud:10};
const riskOnly=risk(calmNight);
assert.equal(riskOnly.kind,'fog-risk','Nahe Sättigung ohne Sichttrübung darf nur ein Nebelrisiko, keinen vorhandenen Nebel erzeugen.');
assert.equal(riskOnly.reason,'Nebelrisiko');
assert.ok(riskOnly.score>=20,'Nahe Sättigung in schwachwindiger Nacht muss als mögliches Nebelrisiko erhalten bleiben.');


 // #422: Missing input is not a measured zero. Exercise actual risk production module.
 const completeNight={code:3,visibility:12000,temperature:4,dewPoint:3.7,humidity:98,wind:0,cloud:0,lowCloud:0,isDay:false,epoch:Date.UTC(2026,11,31,5),precipitation:0};
 assert.ok(risk(completeNight).score>=60,'Genuine calm clear saturated night must retain positive risk');
 assert.ok(risk({...completeNight,wind:12}).score<20,'Known strong wind is not calm');
 for(const patch of [{wind:null},{wind:undefined},{cloud:null,lowCloud:null},{cloud:undefined,lowCloud:undefined}]){
  const result=risk({...completeNight,...patch});
  assert.ok(result.score<20,'Missing wind/cloud must not manufacture calm clear fog risk');
  assert.equal(result.assessmentComplete,false,'Incomplete assessment is not absence of risk');
 }
 const noVisibility=risk({...completeNight,visibility:null,wind:12,cloud:100,lowCloud:100});
 assert.ok(noVisibility.score<20,'Missing visibility must not create extreme fog');
 assert.equal(noVisibility.assessmentComplete,false);
 for(const visibility of [0,49]){
  assert.equal(risk({...completeNight,visibility,wind:12}).score,100,'Measured extreme visibility must survive zero handling');
 }
 assert.ok(risk({...completeNight,visibility:700,wind:null}).score>=60,'Known severe visibility must survive incomplete ancillary inputs');


 // Risk coverage is based on coherent source slots, not a mixture of states.
 const q=15*60000, start=completeNight.epoch;
 const clear={...completeNight,wind:12,cloud:100,lowCloud:100};
 assert.equal(risk({...clear,visibility:-1}).label,'nicht beurteilbar');
 assert.equal(risk({...clear,visibility:null,code:45}).score,56);
 assert.equal(risk({...clear,isDay:undefined}).assessmentComplete,false);
 assert.equal(risk({...clear,wind:false}).assessmentComplete,false);
 assert.equal(risk({...completeNight,humidity:null}).assessmentComplete,true,'Valid T/Td may derive RH');
 const point=(i,patch={})=>({...clear,epoch:start+i*q,precipitationIntervalStartEpoch:start+i*q,precipitationIntervalEndEpoch:start+(i+1)*q,...patch});
 const slots=points=>points.map(point=>({point,risk:risk(point)}));
 const allClear=[0,1,2,3].map(i=>point(i));
 const window=(points,from=start,to=start+4*q)=>summarize(slots(points),from,to);
 assert.equal(window(allClear).complete,true);
 assert.equal(window(allClear).peak.risk.score,0);
 const dense=[allClear[0],point(1,{visibility:100,code:45}),allClear[2],allClear[3]];
 const result=window(dense);
 assert.equal(result.peak.point.epoch,start+q,'Later quarter fog retains the original event time');
 assert.equal(result.peak.risk.score,100);
 assert.equal(result.complete,true);
 const partial=window([dense[1],dense[3]]);
 assert.equal(partial.complete,false);assert.equal(partial.peak.risk.score,100);
 assert.equal(window([allClear[0],allClear[2],allClear[3]]).complete,false,'Internal gap');
 assert.equal(window(allClear.slice(1)).complete,false,'Missing beginning');
 assert.equal(window(allClear.slice(0,3)).complete,false,'Missing end');
 assert.equal(window(allClear.slice(0,3)).completeThrough,start+3*q,'A verified prefix is available separately from the unassessed final quarter');
 assert.equal(window([allClear[0],allClear[2],allClear[3]]).completeThrough,undefined,'An internal gap is not a continuous complete prefix');
 assert.equal(window([...allClear,allClear[1]]).complete,false,'Duplicate slot');
 assert.equal(window([allClear[0],point(1,{precipitationIntervalEndEpoch:start+3*q}),allClear[2],allClear[3]]).complete,false,'Overlap');
 assert.equal(window([...allClear,point(1,{precipitationIntervalEndEpoch:null})]).complete,false,'Invalid bounds cannot prove completeness');
 assert.equal(window([allClear[0],point(1,{wind:null}),allClear[2],allClear[3]]).complete,false,'Partial input coverage');
 assert.equal(window([]).complete,false);
 assert.equal(window([...allClear,point(4,{visibility:10,code:45})]).peak.risk.score,0,'No signal leakage beyond the requested window');
 assert.equal(window([...allClear,point(-1,{visibility:10,code:45})]).peak.risk.score,0,'No signal leakage before the requested window');
 assert.equal(window([point(1,{visibility:0,code:45}),allClear[2]],start+q,start+3*q).peak.risk.score,100);
 const dst=Date.parse('2026-10-25T00:45:00Z');
 const dstPoints=allClear.map((p,i)=>({...p,epoch:dst+i*q,precipitationIntervalStartEpoch:dst+i*q,precipitationIntervalEndEpoch:dst+(i+1)*q}));
 assert.equal(summarize(slots(dstPoints),dst,dst+4*q).complete,true,'Epoch coverage remains exact over repeated civil hour');

 // Real production adapters, not copied algorithms. The existing native
 // profile regression uses the same ESM bundle / CSS-empty loader.
 const adapter=await build({stdin:{contents:"export {buildShortTermForecast} from './src/ShortTermForecast'; export {shortTermProfileHourlyPoints} from './src/ForecastCockpit';",resolveDir:new URL('../',import.meta.url).pathname,loader:'ts'},bundle:true,platform:'node',format:'esm',target:'node22',outfile:'/tmp/mid-fog-adapter.mjs',write:false,loader:{'.css':'empty'},define:{'import.meta.env':'{}'},logLevel:'silent'});
 const executable=adapter.outputFiles.filter(file=>file.path.endsWith('.mjs'));
 assert.equal(executable.length,1,'CSS module output must not become the executable test module');
 const {buildShortTermForecast,shortTermProfileHourlyPoints}=await import('data:text/javascript;base64,'+Buffer.from(executable[0].text).toString('base64'));
 const H=4*q,now=start;
 const hour=(i,patch={})=>({...clear,time:new Date(now+i*H).toISOString(),epoch:now+i*H,timezone:'UTC',elevation:0,apparent:4,pressure:1010,probability:0,rain:0,showers:0,snowfall:0,gust:14,direction:180,uvIndex:0,cape:0,weatherSourceId:'best_match',...patch});
 const hours=patch=>Array.from({length:27},(_,i)=>hour(i,patch));
 const quarter=(i,patch={})=>({time:new Date(now+(i+1)*q).toISOString(),epoch:now+(i+1)*q,timezone:'UTC',precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:3,...patch});
 const buildPoints=(hourPatch={},quarterPatch,anchor={active:false})=>buildShortTermForecast(quarterPatch===undefined?[]:Array.from({length:7},(_,i)=>quarter(i,quarterPatch)),hours(hourPatch),'UTC',now,anchor);
 for(const visibility of [null,undefined,NaN,-1,false,[]]){
  assert.ok(Number.isNaN(buildPoints({visibility})[0].visibility),'Invalid hourly visibility remains missing');
  const quarterPatch=visibility===undefined?{visibility,nativeVisibilitySeconds:900}:{visibility};
  assert.ok(Number.isNaN(buildPoints({}, quarterPatch)[0].visibility),'Explicit invalid or native-missing quarter must not use a valid hour');
  assert.ok(Number.isNaN(shortTermProfileHourlyPoints(hours({visibility}),[],'UTC',now)[0].visibility),'Hourly profile fallback must preserve NoData');
 }
 for(const visibility of [0,49,700,12000]){
  assert.equal(buildPoints({visibility})[0].visibility,visibility);
  assert.equal(buildPoints({}, {visibility})[0].visibility,visibility);
  assert.equal(shortTermProfileHourlyPoints(hours({visibility}),[],'UTC',now)[0].visibility,visibility);
 }
 assert.equal(buildPoints({}, {})[0].visibility,12000,'Omitted optional quarter field can use valid hour');
 assert.equal(buildPoints({}, {visibility:undefined,nativeVisibilitySeconds:undefined})[0].visibility,12000,'Precipitation-only fusion may materialize unsupported visibility as undefined');
 assert.ok(Number.isNaN(buildPoints({}, {nativeVisibilitySeconds:900})[0].visibility),'Qualified native visibility with omitted value is incomplete');
 const firstMissing=hours({});firstMissing[0]={...firstMissing[0],visibility:null};
 assert.ok(Number.isNaN(buildShortTermForecast([],firstMissing,'UTC',now,{active:false})[0].visibility),'Exact missing hourly endpoint is not filled from the next hour');
 assert.ok(Number.isNaN(buildShortTermForecast([],firstMissing,'UTC',now,{active:false})[1].visibility),'No visibility interpolation across missing endpoint');
 const anchorMissing=buildPoints({visibility:null},undefined,{active:true,visibility:0,observed:{visibility:true}});
 assert.ok(Number.isNaN(anchorMissing[0].visibility),'No valid forecast basis means no manufactured corrected visibility');
 assert.equal(buildPoints({visibility:12000},undefined,{active:true,visibility:0,observed:{visibility:true}})[0].visibility,0);
 assert.equal(buildPoints({visibility:12000},undefined,{active:true,visibility:false,observed:{visibility:true}})[0].visibility,12000);
 const fallback=shortTermProfileHourlyPoints(hours({temperature:null,humidity:null,dewPoint:null,isDay:null}),[],'UTC',now)[0];
 assert.ok(Number.isNaN(fallback.temperature)&&Number.isNaN(fallback.humidity)&&Number.isNaN(fallback.dewPoint));
 assert.equal(risk(fallback).assessmentComplete,false);
 assert.ok(Number.isNaN(buildPoints({}, {dewPoint:null})[0].dewPoint),'Explicit missing quarter dewpoint stays missing');
 const profile=shortTermProfileHourlyPoints([],dense.map((p,i)=>({...p,id:String(i),source:'15-min',timeLabel:'05:'+String(i*15).padStart(2,'0'),precipitation:0,rain:0,showers:0,snowfall:0,probability:0,gust:14,direction:180,weatherLabel:'Wetter',localAdjustment:0})), 'UTC',now);
 assert.equal(profile.length,1);assert.equal(profile[0].visibility,12000,'Profile state still represents the slot start, not a synthetic minimum');
 assert.equal(window(dense).peak.point.epoch,start+q,'Fog signal separately retains later quarter evidence');

const pkg=JSON.parse(await readFile(new URL('package.json',root),'utf8')),baseline=JSON.parse(await readFile(new URL('MID_BASELINE.json',root),'utf8')),test='scripts/test-short-term-fog-risk-09581.mjs';
assert.equal(pkg.scripts?.['test:short-term-fog-risk'],'node '+test);
assert.ok(baseline.requiredRegressionTests?.includes(test));
assert.ok(baseline.regressionTests?.includes(test));
console.log('Kurzfrist-Sichttrübung geprüft: WMO-Nebel <1 km, DWD-Dunstklassen und getrenntes zukünftiges Nebelrisiko bleiben wirksam.');
