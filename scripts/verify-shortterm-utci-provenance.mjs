import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const root=new URL('../',import.meta.url),require=createRequire(import.meta.url);
// Render the real public consumer and all its production dependencies in memory.
// No thermal, chart, React hook or component stub supplies the result. Effects and
// browser interaction are deliberately outside this server-rendering regression.
const compiled=await build({
 stdin:{contents:`export {ForecastCockpit} from './src/ForecastCockpit';
export {UTCI_CATEGORIES} from './src/utci';
export {buildShortTermForecast} from './src/ShortTermForecast';
export {mapMinutely15} from './src/weather';
export {finalizeForecastMinute15} from './src/forecastFusion';`,resolveDir:fileURLToPath(root),loader:'ts'},
 bundle:true,write:false,outfile:'shortterm-utci-ssr.cjs',platform:'node',format:'cjs',target:'es2022',jsx:'automatic',
 external:['react','react/jsx-runtime','react-dom/server'],define:{'import.meta.env':'{}'},logLevel:'silent'
});
const module={exports:{}};
const javascript=compiled.outputFiles.find(file=>file.path.endsWith('.cjs'));
assert.ok(javascript,'The real consumer must compile to a JavaScript module');
new Function('require','module','exports',javascript.text)(require,module,module.exports);
const {ForecastCockpit,UTCI_CATEGORIES,buildShortTermForecast,mapMinutely15,finalizeForecastMinute15}=module.exports;
const {createElement}=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const epoch=Date.UTC(2026,5,21,12),H=3600000,originalNow=Date.now;
function hours(patch=()=>({})){
 return Array.from({length:27},(_,index)=>{const time=epoch+index*H,date=new Date(time),dayStart=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()),isDay=time>=dayStart+6*H&&time<dayStart+18*H;return{
  time:new Date(time).toISOString(),sourceTime:new Date(time).toISOString(),sourceUtcOffsetSeconds:0,
  epoch:time,timezone:'UTC',elevation:0,temperature:25,apparent:28,apparentKind:'provider-fallback',
  humidity:50,dewPoint:14,pressure:1010,precipitation:0,rain:0,showers:0,snowfall:0,
  probability:0,code:1,wind:10,gust:14,direction:180,cloud:50,lowCloud:20,midCloud:30,highCloud:10,
  uvIndex:isDay?5:0,visibility:20000,cape:0,liftedIndex:0,convectiveInhibition:0,columnWaterVapour:10,
  sunshineDuration:isDay?1800:0,isDay,sunriseEpoch:dayStart+6*H,sunsetEpoch:dayStart+18*H,
  weatherSourceId:'best_match',weatherSourceLabel:'Open-Meteo Best Match',weatherBundleKind:'best-match',...patch(index)
 };});
}
function render(input,reference=epoch){
 const previousNow=Date.now;Date.now=()=>reference;
 try{return renderToStaticMarkup(createElement(ForecastCockpit,{
  mode:'cockpit-tabs',navigationHorizon:'short-term',hours:input,minutes15:[],days:[],ensemble:[],scenarios:[],climate:[],
  timezone:'UTC',unit:'kn',selectedDate:'2026-06-21',onSelectedDate:()=>{},
  availability:{shortTerm:true,sevenDay:false,fourteenDay:false},sourceLabel:'Open-Meteo Best Match',
  updatedLabel:'12:00',ensembleLoading:false,shortTermAnchor:{active:false},
  location:{id:2950159,name:'Berlin',latitude:52.52,longitude:13.41,elevation:0,timezone:'UTC'},
  showDwdPrecipitationTypeRadar:false,advancedMode:false,confidenceDisplayMode:'text'
 }));}finally{Date.now=previousNow;}
}
function parameterPath(html,parameter){
 const paths=[...html.matchAll(new RegExp(`<path\\b[^>]*data-parameter-line="${parameter}"[^>]*>`,'g'))];
 assert.ok(paths.length,`The actual ${parameter} chart path must render`);
 return paths.map(match=>match[0].match(/\bd="([^"]*)"/)?.[1]??'').join(' ');
}
function apparentPath(html){return parameterPath(html,'apparent');}
function checkFiniteChart(html,airAvailable=true){
 assert.match(html,/cockpit-meteogram-pro__svg/);
 const invalid=html.match(/\b(?:NaN|Infinity)\b/);
 assert.ok(!invalid,`No absent metric may poison SVG geometry or a visible value${invalid?`: ${html.slice(Math.max(0,invalid.index-70),invalid.index+70)}`:''}`);
 const airPath=parameterPath(html,'temperature');
 if(airAvailable)assert.match(airPath,/^M /,'Known air temperature must retain its visible curve');
 else assert.equal(airPath.trim(),'','Missing air temperature must not acquire a synthetic curve');
 const bands=[...html.matchAll(/<rect\b[^>]*class="thermal-feel-band[^"]*"[^>]*>/g)];
 assert.ok(bands.length,'The actual thermal display bands must render');
 for(const [band] of bands)assert.doesNotMatch(band,/NaN|Infinity/);
}
function checkNeutral(html){
 for(const category of UTCI_CATEGORIES)assert.ok(!html.includes(category.label),`No UTCI class ${category.label} for provider/missing data`);
 const bands=[...html.matchAll(/<rect\b[^>]*class="thermal-feel-band[^"]*"[^>]*>/g)];
 for(const [band] of bands)assert.match(band,/fill:var\(--muted\)/,'Non-UTCI bands must use the neutral presentation');
}
let cases=0,knownHtml='';
function check(name,run){try{run();cases++;}catch(error){error.message=`${name}: ${error.message}`;throw error;}}
try{
 Date.now=()=>epoch;
 check('Complete known input renders actual UTCI',()=>{
  const html=render(hours());knownHtml=html;checkFiniteChart(html);
  assert.ok(html.includes('Keine thermische Belastung'));
  assert.ok(apparentPath(html).trim().startsWith('M '));
 });
 check('Exact incoming provider zero stays visible and neutral',()=>{
  // The initial hourly selection then lands on an actual native full hour;
  // intermediate quarter-hour rows correctly have no provider fallback.
  const html=render(hours(()=>({uvIndex:NaN,apparent:0})),epoch+H/4);
  checkFiniteChart(html);checkNeutral(html);assert.ok(html.includes('Gefühlt'));
  assert.ok(/<dt>Gefühlt<\/dt><dd>0\s*°C<\/dd>/.test(html),'The selected provider zero must remain visible with its own metric label');
  assert.ok(html.includes('Modellwert der eingehenden Stundenprognose.'));
 });
 check('Unknown incoming provenance remains unknown and neutral',()=>{
  const html=render(hours(()=>({uvIndex:NaN,apparent:12,apparentKind:undefined})));
  checkFiniteChart(html);checkNeutral(html);assert.ok(html.includes('Gefühlt'));
  assert.match(html,/Methode nicht ausgewiesen|Methode unbekannt/);
 });
 check('Missing apparent has no synthetic air-temperature/zero curve or UTCI class',()=>{
  const html=render(hours(()=>({uvIndex:NaN,apparent:NaN,apparentKind:undefined})));
  checkFiniteChart(html);checkNeutral(html);assert.equal(apparentPath(html).trim(),'');
 });
 check('Provenance changes and missing spans break the actual rendered line',()=>{
  const html=render(hours(index=>index>=6&&index<10?{uvIndex:NaN,apparent:0}:
   index>=10&&index<14?{uvIndex:NaN,apparent:NaN,apparentKind:undefined}:{}));
  checkFiniteChart(html);
  const path=apparentPath(html),starts=path.match(/\bM\b/g)??[];
  assert.ok(starts.length>=3,`UTCI/provider/missing/UTCI require separate visible subpaths, got ${starts.length}`);
 });
 check('Missing wind retains the air/dew-point curves and produces no invalid wind geometry',()=>{
  const html=render(hours(()=>({wind:NaN,apparent:NaN,apparentKind:undefined})));
  checkFiniteChart(html);checkNeutral(html);
  assert.equal(parameterPath(html,'wind').trim(),'');assert.equal(apparentPath(html).trim(),'');
  assert.match(parameterPath(html,'dewpoint'),/^M /,'The independently known dew point remains visible');
  for(const parameter of ['pressure','probability'])assert.equal(parameterPath(html,parameter),parameterPath(knownHtml,parameter),`${parameter} must remain unchanged`);
 });
 check('Missing air temperature has no curve, selected marker, extreme or synthetic UTCI',()=>{
  const html=render(hours(()=>({temperature:NaN,apparent:NaN,apparentKind:undefined})));
  checkFiniteChart(html,false);checkNeutral(html);assert.equal(apparentPath(html).trim(),'');
  assert.doesNotMatch(html,/class="[^"]*\btemperature-extreme\b/,'Absent air data has no thermal extremes');
  assert.doesNotMatch(html,/class="[^"]*\btemperature-point\b[^\"]*\bactive\b/,'Absent air data has no active temperature marker');
  assert.match(parameterPath(html,'dewpoint'),/^M /,'The independently known dew point remains visible');
  for(const parameter of ['pressure','probability'])assert.equal(parameterPath(html,parameter),parameterPath(knownHtml,parameter),`${parameter} must remain unchanged`);
 });

 // Optional native fields absent from a precipitation-only product may use the
 // hourly state. Explicit missing or invalid values must survive as missing in
 // the public builder's display state and cannot authorize a replacement UTCI.
 const Q=H/4,minute=(patch={})=>({time:new Date(epoch+Q).toISOString(),epoch:epoch+Q,timezone:'UTC',
  precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:1,...patch});
 const first=(input=hours(),minutes=[],reference=epoch,anchor={active:false})=>{
  const result=buildShortTermForecast(minutes,input,'UTC',reference,anchor).find(point=>point.epoch===reference);
  assert.ok(result,'Actual builder must retain the requested time');return result;
 };
 const invalid=[undefined,null,NaN,Infinity,-Infinity,'','0','25','unknown',false,true,{},[]];
 const thermalFields=['temperature','humidity','wind','cloud'];
 for(const field of thermalFields)for(const value of invalid)check(`explicit quarter ${field} ${String(value)} stays missing`,()=>{
  const row=minute({[field]:value}),before=structuredClone(row),result=first(hours(),[row]);
  assert.ok(Number.isNaN(result[field]),'Invalid original quarter field cannot fall back to a known hour');
  assert.ok(Number.isNaN(result.apparent));assert.equal(result.apparentKind,undefined);
  assert.deepEqual(row,before,'Quarter source must not be mutated');
 });
 check('absent optional native thermal fields retain the valid hourly fallback',()=>{
  const row=minute(),input=hours(),result=first(input,[row]),withoutQuarter=first(input);
  for(const field of thermalFields){assert.equal(Object.hasOwn(row,field),false);assert.equal(result[field],withoutQuarter[field]);}
  assert.equal(result.apparentKind,'utci');assert.equal(result.apparent,withoutQuarter.apparent);
 });
 for(const field of thermalFields)check(`true quarter ${field} zero stays valid`,()=>{
  const result=first(hours(),[minute({[field]:0})]);
  assert.equal(result[field],0);assert.equal(result.apparentKind,'utci');assert.ok(Number.isFinite(result.apparent));
 });
 check('known quarter gust remains independent when its wind speed is explicitly missing',()=>{
  const result=first(hours(),[minute({wind:NaN,gust:29})]);
  assert.ok(Number.isNaN(result.wind));assert.equal(result.gust,29,'Independent known gust must not be erased by Math.max(NaN, gust)');
  assert.ok(Number.isNaN(result.apparent));assert.equal(result.apparentKind,undefined);
 });
 for(const field of thermalFields)check(`an active anchor cannot rescue explicitly missing quarter ${field}`,()=>{
  const result=first(hours(),[minute({[field]:null})],epoch,{active:true,observed:{temperature:true,humidity:true,wind:true,cloud:true},temperature:25,humidity:50,wind:10,cloud:50,temperatureObservedAt:epoch});
  assert.ok(Number.isNaN(result[field]));assert.ok(Number.isNaN(result.apparent));assert.equal(result.apparentKind,undefined);
 });
 for(const field of ['lowCloud','midCloud','highCloud']){
  for(const value of [...invalid,-1,101])for(const reverse of [false,true])check(`${field} gap is not bridged from the other source hour`,()=>{
   const input=hours(index=>({[field]:index===0?(reverse?60:value):index===1?(reverse?value:60):20})),before=structuredClone(input);
   const result=first(input,[],epoch+H/2);
   assert.ok(Number.isNaN(result[field]),'Both actual layer endpoints must be valid percentages');
   assert.equal(result.cloud,50,'Independent known total cloud is unchanged');
   assert.equal(result.precipitation,0);assert.equal(result.probability,0);assert.deepEqual(input,before);
  });
  check(`${field} valid interpolation and exact zero are retained`,()=>{
   const input=hours(index=>({[field]:index===0?0:100}));
   assert.equal(first(input,[],epoch+H/2)[field],50);assert.equal(first(input)[field],0);
   const withMissingNeighbours=hours(index=>({[field]:index===1?0:NaN}));
   assert.equal(first(withMissingNeighbours,[],epoch+H)[field],0);
  });
  check(`explicit quarter ${field} missing is not replaced by an hourly layer`,()=>{
   for(const value of invalid)assert.ok(Number.isNaN(first(hours(),[minute({[field]:value})])[field]));
  });
 }
 check('real precipitation-only mapper and finalizer preserve absence of optional thermal fields',()=>{
  const weather={latitude:52.52,longitude:13.41,elevation:0,timezone:'UTC',utc_offset_seconds:0,current:{},daily:{},
   hourly:{time:[new Date(epoch).toISOString(),new Date(epoch+H).toISOString()],is_day:[1,1],temperature_2m:[25,25],dew_point_2m:[14,14],relative_humidity_2m:[50,50],cloud_cover:[50,50],cloud_cover_low:[20,20]},
   minutely_15:{time:[new Date(epoch+Q).toISOString()],precipitation:[0],rain:[0],showers:[0],snowfall:[0],precipitation_probability:[0],weather_code:[1],sunshine_duration:[0]}};
  const mapped=mapMinutely15(weather),input=hours(),final=hours(()=>({probability:80}));
  const finalized=finalizeForecastMinute15(mapped,input,final,{now:epoch});
  assert.notEqual(finalized,mapped,'Exercise a real nonthermal update, not the unchanged-row fast path');
  for(const field of [...thermalFields,'lowCloud','midCloud','highCloud']){
   assert.equal(Object.hasOwn(mapped[0],field),false,'The mapper does not materialize unrequested optional fields');
   assert.equal(Object.hasOwn(finalized[0],field),false,'Finalization must not invent an explicit missing native field');
  }
  const result=first(input,finalized);assert.equal(result.apparentKind,'utci');assert.ok(Number.isFinite(result.apparent));
  assert.equal(result.probability,80);
  const explicit=finalizeForecastMinute15([{...mapped[0],cloud:undefined}],input,final,{now:epoch});
  assert.equal(Object.hasOwn(explicit[0],'cloud'),true,'An original explicit missing field must remain explicit');
  assert.ok(Number.isNaN(first(input,explicit).cloud));assert.equal(first(input,explicit).apparentKind,undefined);
 });
}finally{Date.now=originalNow;}
console.log(`ShortTerm → actual ForecastCockpit SSR: ${cases}/${cases} provenance/zero/Missing/SVG checks passed. Browser interaction and physical-device QA are separate.`);
