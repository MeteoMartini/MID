import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const root=new URL('../',import.meta.url),require=createRequire(import.meta.url),ts=require('typescript-strada');
const app=await readFile(new URL('src/App.tsx',root),'utf8'),appAst=ts.createSourceFile('App.tsx',app,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
assert.equal(appAst.parseDiagnostics.length,0,'The actual App consumer must parse');
const forecast=appAst.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='Forecast'),cloudTooltips=[];
assert.ok(forecast?.body,'The actual hourly Forecast consumer must exist');
function visit(node){
 if(ts.isJsxElement(node)&&node.openingElement.attributes.properties.some(attribute=>ts.isJsxAttribute(attribute)&&attribute.name.text==='className'&&attribute.initializer&&ts.isStringLiteral(attribute.initializer)&&attribute.initializer.text==='hour-tooltip-cloud-uvi'))cloudTooltips.push(node.getText(appAst));
 ts.forEachChild(node,visit);
}
visit(forecast.body);
assert.equal(cloudTooltips.length,1,'Execute exactly the original hourly cloud/UVI/sunshine tooltip');
// Render the real public consumer and all its production dependencies in memory.
// No thermal, chart, React hook or component stub supplies the result. Effects and
// browser interaction are deliberately outside this server-rendering regression.
const compiled=await build({
 stdin:{contents:`export {ForecastCockpit,shortTermProfileHourlyPoints} from './src/ForecastCockpit';
export {UTCI_CATEGORIES} from './src/utci';
export {buildShortTermForecast,ShortTermForecast} from './src/ShortTermForecast';
export {mapMinutely15} from './src/weather';
export {finalizeForecastMinute15} from './src/forecastFusion';
import {cloudOktas,cloudOktasText} from './src/weather';
import {formatUvi} from './src/format';
import {sunshineMinutesLabel} from './src/sunshineDuration';
import {Sun} from 'lucide-react';
export function HourCloudTooltip({currentHour}:any){return ${cloudTooltips[0]};}`,resolveDir:fileURLToPath(root),loader:'tsx'},
 bundle:true,write:false,outfile:'shortterm-utci-ssr.cjs',platform:'node',format:'cjs',target:'es2022',jsx:'automatic',
 external:['react','react/jsx-runtime','react-dom/server'],define:{'import.meta.env':'{}'},logLevel:'silent'
});
const module={exports:{}};
const javascript=compiled.outputFiles.find(file=>file.path.endsWith('.cjs'));
assert.ok(javascript,'The real consumer must compile to a JavaScript module');
new Function('require','module','exports',javascript.text)(require,module,module.exports);
const {ForecastCockpit,shortTermProfileHourlyPoints,HourCloudTooltip,UTCI_CATEGORIES,buildShortTermForecast,ShortTermForecast,mapMinutely15,finalizeForecastMinute15}=module.exports;
const {createElement}=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const epoch=Date.UTC(2026,5,21,12),H=3600000,originalNow=Date.now;
function hours(patch=()=>({})){
 return Array.from({length:27},(_,index)=>{const time=epoch+index*H,date=new Date(time),dayStart=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()),isDay=time>=dayStart+6*H&&time<dayStart+18*H;return{
  time:new Date(time).toISOString(),sourceTime:new Date(time).toISOString(),sourceUtcOffsetSeconds:0,
  epoch:time,timezone:'UTC',elevation:0,temperature:25,apparent:28,apparentKind:'provider-fallback',
  humidity:50,dewPoint:14,pressure:1010,precipitation:0,rain:0,showers:0,snowfall:0,
  probability:0,code:1,wind:10,gust:14,direction:180,cloud:50,lowCloud:20,midCloud:30,highCloud:10,
  uvIndex:isDay?5:0,solarSine:isDay?.6:-.4,visibility:20000,cape:0,liftedIndex:0,convectiveInhibition:0,columnWaterVapour:10,
  sunshineDuration:isDay?1800:0,isDay,sunriseEpoch:dayStart+6*H,sunsetEpoch:dayStart+18*H,
  weatherSourceId:'best_match',weatherSourceLabel:'Open-Meteo Best Match',weatherBundleKind:'best-match',...patch(index)
 };});
}
function render(input,reference=epoch,minutes15=[]){
 const previousNow=Date.now;Date.now=()=>reference;
 try{return renderToStaticMarkup(createElement(ForecastCockpit,{
  mode:'cockpit-tabs',navigationHorizon:'short-term',hours:input,minutes15,days:[],ensemble:[],scenarios:[],climate:[],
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
 for(const gust of [NaN,0,20])check(`actual builder/profile/render keeps gust ${String(gust)} with missing wind`,()=>{
  const input=hours(()=>({wind:NaN,gust})),adjusted=buildShortTermForecast([],input,'UTC',epoch,{active:false});
  assert.ok(adjusted.length);assert.ok(adjusted.every(point=>Number.isNaN(point.wind)&&Object.is(point.gust,gust)));
  const profile=shortTermProfileHourlyPoints(input,adjusted,'UTC',epoch);
  assert.ok(profile.length);assert.ok(profile.every(point=>Number.isNaN(point.wind)&&Object.is(point.gust,gust)),'Profile aggregation must preserve missing/zero/known gusts independently of wind');
  const html=render(input);checkFiniteChart(html);
  assert.ok(html.includes(`Wind – · Böen ${Number.isNaN(gust)?'–':`${gust} kt`}`),'The actual profile detail must display the original gust availability');
  assert.equal(parameterPath(html,'wind').trim(),'');
  if(Number.isNaN(gust))assert.equal(parameterPath(html,'gust').trim(),'','Missing gusts must not acquire a zero curve');
  else assert.match(parameterPath(html,'gust'),/^M /,'A known gust, including zero, must retain its curve');
 });
 check('mixed real quarter-hour gusts retain their known maximum without filling missing values',()=>{
  const input=hours(()=>({wind:NaN,gust:NaN})),gusts=[NaN,20,89.4,0],minutes=gusts.map((gust,index)=>({
   time:new Date(epoch+(index+1)*H/4).toISOString(),epoch:epoch+(index+1)*H/4,timezone:'UTC',
   precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:1,wind:NaN,gust
  })),adjusted=buildShortTermForecast(minutes,input,'UTC',epoch,{active:false});
  const actualQuarters=adjusted.filter(point=>point.precipitationIntervalStartEpoch>=epoch&&point.precipitationIntervalEndEpoch<=epoch+H);
  assert.equal(actualQuarters.length,4);assert.deepEqual(actualQuarters.map(point=>point.gust),gusts);
  const before=structuredClone(adjusted),profile=shortTermProfileHourlyPoints(input,adjusted,'UTC',epoch);
  assert.equal(profile[0].gust,89.4,'The native maximum remains unrounded and unclipped despite missing neighbouring gusts');
  assert.deepEqual(adjusted,before,'Aggregation must not mutate canonical points');
  for(const value of [undefined,null,NaN,Infinity,-Infinity,'','0','20',false,true,-1]){
   const missing=actualQuarters.map(point=>({...point,gust:value}));
   assert.ok(Number.isNaN(shortTermProfileHourlyPoints(input,missing,'UTC',epoch)[0].gust),`All invalid gusts ${String(value)} must remain missing`);
  }
 });
 const tooltip=cloud=>renderToStaticMarkup(createElement(HourCloudTooltip,{currentHour:{cloud,uvIndex:3.2,sunshineDuration:1200}}));
 for(const cloud of [undefined,null,NaN,Infinity,-Infinity,'','0','50','unknown',false,true,-1,101])check(`actual hourly cloud tooltip rejects ${String(cloud)}`,()=>{
  const html=tooltip(cloud);
  assert.match(html,/<b>– · UVI 3 · /);assert.match(html,/<em>Bewölkung nicht verfügbar<\/em>/);
  assert.doesNotMatch(html,/\d\/8|wolkenlos/i);assert.ok(html.includes('20 min'),'Independent sunshine duration must remain visible');
 });
 for(const [cloud,oktas,label]of [[0,0,'wolkenlos'],[50,4,'wolkig'],[100,8,'bedeckt']])check(`actual hourly cloud tooltip preserves ${cloud}%`,()=>{
  const html=tooltip(cloud);assert.ok(html.includes(`<b>${oktas}/8 · UVI 3 · `));
  assert.ok(html.includes(`<em>${label}</em>`));assert.ok(html.includes('20 min'));
 });
 check('Complete known input renders actual UTCI',()=>{
  const html=render(hours());knownHtml=html;checkFiniteChart(html);
  assert.ok(html.includes('Keine thermische Belastung'));
  assert.ok(apparentPath(html).trim().startsWith('M '));
 });
 check('Exact incoming provider zero stays visible and neutral',()=>{
  // The initial hourly selection then lands on an actual native full hour;
  // intermediate quarter-hour rows correctly have no provider fallback.
  const html=render(hours(()=>({uvIndex:NaN,solarSine:NaN,apparent:0})),epoch+H/4);
  checkFiniteChart(html);checkNeutral(html);assert.ok(html.includes('Gefühlt'));
  assert.ok(/<dt>Gefühlt<\/dt><dd>0\s*°<\/dd>/.test(html),'The selected provider zero must remain visible with its own metric label');
  assert.ok(html.includes('Modellwert der eingehenden Stundenprognose.'));
 });
 check('Unknown incoming provenance remains unknown and neutral',()=>{
  const html=render(hours(()=>({uvIndex:NaN,solarSine:NaN,apparent:12,apparentKind:undefined})));
  checkFiniteChart(html);checkNeutral(html);assert.ok(html.includes('Gefühlt'));
  assert.match(html,/Methode nicht ausgewiesen|Methode unbekannt/);
 });
 check('Missing apparent has no synthetic air-temperature/zero curve or UTCI class',()=>{
  const html=render(hours(()=>({uvIndex:NaN,solarSine:NaN,apparent:NaN,apparentKind:undefined})));
  checkFiniteChart(html);checkNeutral(html);assert.equal(apparentPath(html).trim(),'');
 });
 check('Provenance changes and missing spans break the actual rendered line',()=>{
  const html=render(hours(index=>index>=6&&index<10?{uvIndex:NaN,solarSine:NaN,apparent:0}:
   index>=10&&index<14?{uvIndex:NaN,solarSine:NaN,apparent:NaN,apparentKind:undefined}:{}));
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
 check('canonical short-term workspace retains summary and a labelled semantic heading',()=>{
  const html=render(hours());
  const section=html.match(/<section\b[^>]*data-mid-view="short-term"[^>]*>/)?.[0];
  assert.ok(section,'The actual short-term renderer owns its shared workspace');
  const id=section.match(/aria-labelledby="([^"]+)"/)?.[1];assert.ok(id);
  assert.ok(html.includes(`<h2 id="${id}">Ab jetzt</h2>`),'The workspace label resolves to the actual heading');
  for(const name of ['cockpit-now90','cockpit-weather-profile','cockpit-model-run'])assert.ok(html.includes(name),'Existing consumer remains: '+name);
 });
 // Render the actual temperature strip as well as the independent cockpit.
 // Missing data has no unit; zero, negative and rounded positive values keep it.
 for(const [temperature,expected]of [[NaN,'–'],[null,'–'],[Infinity,'–'],[0,'0°'],[-5,'-5°'],[25.5,'26°']])check(`actual ShortTerm strip temperature ${String(temperature)} displays ${expected}`,()=>{
  const html=renderToStaticMarkup(createElement(ShortTermForecast,{
   minutes15:[],hours:hours(()=>({temperature})),timezone:'UTC',unit:'kn',anchor:{active:false},
   location:{id:2950159,name:'Berlin',latitude:52.52,longitude:13.41,elevation:0,timezone:'UTC'},
   showDwdPrecipitationTypeRadar:false
  }));
  const values=[...html.matchAll(/<strong class="short-term-temperature">([^<]*)<\/strong>/g)].map(match=>match[1]);
  assert.ok(values.length,'The actual ShortTerm strip must render temperature cells');
  assert.deepEqual(values,Array(values.length).fill(expected),'All strip cells must retain the exact missing/known temperature presentation');
 });
 check('actual ShortTerm strip preserves an explicit quarter gap beside known hourly temperatures',()=>{
  const html=renderToStaticMarkup(createElement(ShortTermForecast,{
   minutes15:[minute({temperature:null})],hours:hours(),timezone:'UTC',unit:'kn',anchor:{active:false},
   location:{id:2950159,name:'Berlin',latitude:52.52,longitude:13.41,elevation:0,timezone:'UTC'},
   showDwdPrecipitationTypeRadar:false
  }));
  const values=[...html.matchAll(/<strong class="short-term-temperature">([^<]*)<\/strong>/g)].map(match=>match[1]);
  assert.ok(values.length>1,'The actual strip must contain both the rejected quarter and later known hours');
  assert.equal(values[0],'–','The explicitly rejected quarter has no degree unit');
  assert.deepEqual(values.slice(1),Array(values.length-1).fill('25°'),'Independent known temperatures retain their degree unit');
 });
 // Exercise the complete Minute15 -> builder -> hourly profile/native thermal
 // renderer chain. All earlier cases keep their original input and assertions.
 const attr=(tag,name)=>Number(tag.split(' '+name+'="')[1]?.split('"')[0]);
 const clock=time=>new Date(time).toISOString().slice(11,16);
 const close=(actual,expected,message,tolerance=1e-7)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${message}: ${actual} vs ${expected}`);
 function inspectNativeThermal(input,minutes,reference=epoch){
  const before=structuredClone({input,minutes}),native=buildShortTermForecast(minutes,input,'UTC',reference,{active:false})
   .filter(point=>point.epoch>=reference&&point.epoch<reference+24*H);
  const html=render(input,reference,minutes);checkFiniteChart(html);
  assert.deepEqual({input,minutes},before,'Rendering must not mutate hourly or quarter source rows');
  const axis=html.match(/<line\b[^>]*class="profile-time-axis"[^>]*>/)?.[0];assert.ok(axis);
  const x=time=>attr(axis,'x1')+(time-reference)/(24*H)*(attr(axis,'x2')-attr(axis,'x1'));
  const path=[...apparentPath(html).matchAll(/\b([ML]) (-?[\d.]+) (-?[\d.]+)/g)].map(match=>({command:match[1],x:Number(match[2]),y:Number(match[3])}));
  const bands=[...html.matchAll(/<rect\b([^>]*class="thermal-feel-band[^"]*"[^>]*)><title>([^<]*)<\/title><\/rect>/g)];
  const finite=native.filter(point=>Number.isFinite(point.apparent));
  assert.equal(path.length,finite.length,'Every available native apparent point, including later quarters, must reach the actual SVG path');
  const thermalSpine=html.match(/<g class="profile-axis temperature-axis"><line\b[^>]*>/)?.[0];assert.ok(thermalSpine);
  const ticks=[...html.matchAll(/<text\b[^>]*class="axis-label left"[^>]*>(-?[\d.]+)°<\/text>/g)].map(match=>Number(match[1]));
  assert.ok(ticks.length>=2,'The actual common temperature scale must render');
  const lower=Math.min(...ticks),upper=Math.max(...ticks),top=attr(thermalSpine,'y1'),bottom=attr(thermalSpine,'y2');
  finite.forEach((point,index)=>{
   assert.ok(point.apparent>=lower&&point.apparent<=upper,'Every finite native apparent value contributes to the common scale');
   close(path[index].x,Number(x(point.epoch).toFixed(2)),'Apparent path keeps the real point time',.0051);
   close(path[index].y,Number((bottom-(point.apparent-lower)/(upper-lower)*(bottom-top)).toFixed(2)),'Apparent path keeps its unaggregated value',.0051);
  });
  assert.equal(bands.length,native.length,'Every native thermal interval, including missing intervals, must retain its own band');
  native.forEach((point,index)=>{
   const start=Math.max(reference,point.precipitationIntervalStartEpoch),end=Math.min(reference+24*H,point.precipitationIntervalEndEpoch),band=bands[index];
   close(attr(band[1],'x'),x(start),'Band begins at the actual interval start');
   close(attr(band[1],'width'),x(end)-x(start),'Band ends at the actual interval end without a midpoint or minimum-width extension');
   assert.ok(band[2].startsWith(`${clock(start)}–${clock(end)}: `),'Band title states its actual interval');
   if(point.apparentKind!=='utci'||!Number.isFinite(point.apparent))assert.match(band[1],/fill:var\(--muted\)/,'Provider/missing bands remain neutral');
  });
  const label=native.every(point=>point.apparentKind==='utci'&&Number.isFinite(point.apparent))?'UTCI':'Gefühlt';
  assert.ok(html.includes(`mit Temperatur, ${label}, thermischer Belastung`),'The real SVG/legend label includes later quarter methods and gaps');
  const hourly=shortTermProfileHourlyPoints(input,native,'UTC',reference);
  assert.ok(hourly.length);assert.ok(hourly.every(point=>point.id.startsWith('profile-hour:')),'Other profile rows remain hourly');
  return{html,native,path,bands,hourly,x};
 }
 const quarterRows=(patches,reference=epoch)=>patches.map((patch,index)=>({
  time:new Date(reference+(index+1)*Q).toISOString(),epoch:reference+(index+1)*Q,timezone:'UTC',
  precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:1,...patch
 }));
 const quarterFailures=[];
 const quarterCheck=(name,run)=>{try{check(name,run);console.log(`Native thermal SSR PASS: ${name}`);}catch(error){quarterFailures.push({name,message:error.message});console.error(`Native thermal SSR FAIL: ${error.message}`);}};
 for(const [name,patches,expectedKinds,expectedCommands,provider] of [
  ['UTCI / missing / UTCI within one hour',[{}, {wind:null}, {temperature:38}, {}],['utci',undefined,'utci','utci'],['M','M','L'],false],
  ['provider zero / UTCI within one hour',[{wind:40},{wind:10},{wind:10},{wind:10}],['provider-fallback','utci','utci','utci'],['M','M','L','L'],true],
  ['first quarter missing / later UTCI',[{wind:null},{},{temperature:38},{}],[undefined,'utci','utci','utci'],['M','L','L'],false]
 ])quarterCheck(name,()=>{
  const input=provider?hours(()=>({wind:40,apparent:0})):hours(),minutes=quarterRows(patches);
  const originalNative=buildShortTermForecast(minutes,input,'UTC',epoch,{active:false}).slice(0,4);
  assert.deepEqual(originalNative.map(point=>point.apparentKind),expectedKinds,'Fixture must produce the intended real builder transitions');
  if(provider)assert.equal(originalNative[0].apparent,0,'True provider zero is independently retained');
  const rendered=inspectNativeThermal(input,minutes),firstHour=rendered.path.filter(point=>point.x<rendered.x(epoch+H)-.005);
  assert.deepEqual(firstHour.map(point=>point.command),expectedCommands,'Method and missing boundaries remain distinct inside the same hour');
  assert.equal(rendered.hourly[0].precipitation,0);assert.equal(rendered.hourly[0].temperature,25);assert.equal(rendered.hourly[0].pressure,1010);
 });
 quarterCheck('homogeneous known quarters keep their values and hourly precipitation total',()=>{
  const input=hours(()=>({humidity:90,dewPoint:23,cloud:100,lowCloud:100,probability:90,code:61,sunshineDuration:0})),minutes=quarterRows([.25,.5,.75,1].map(rain=>({precipitation:rain,rain,probability:90,code:61})));
  const rendered=inspectNativeThermal(input,minutes);
  assert.ok(rendered.native.every(point=>point.apparentKind==='utci'));
  assert.equal(rendered.hourly[0].precipitation,2.5);assert.equal(rendered.hourly[0].rain,2.5);
  assert.equal(rendered.hourly[0].showers,0);assert.equal(rendered.hourly[0].snowfall,0);
  assert.equal(rendered.hourly[0].gust,14);assert.equal(rendered.hourly[0].temperature,25);assert.equal(rendered.hourly[0].pressure,1010);
  assert.deepEqual(rendered.path.slice(0,4).map(point=>point.command),['M','L','L','L']);
 });
 quarterCheck('all missing apparent retains neutral intervals and no curve',()=>{
  const rendered=inspectNativeThermal(hours(()=>({uvIndex:NaN,solarSine:NaN,apparent:NaN,apparentKind:undefined})),quarterRows([{}, {}, {}, {}]));
  assert.equal(rendered.path.length,0);checkNeutral(rendered.html);
 });
 quarterCheck('partial first quarter, quarter/hour seam and last end retain exact coverage',()=>{
  for(const reference of [epoch,epoch+7*60000]){
   const rendered=inspectNativeThermal(hours(),[],reference),first=rendered.native[0],last=rendered.native.at(-1);
   assert.equal(first.precipitationIntervalStartEpoch,reference);
   assert.equal(first.precipitationIntervalEndEpoch,epoch+Q);
   const seam=rendered.native.find(point=>point.source==='hourly');assert.ok(seam);
   assert.equal(seam.precipitationIntervalStartEpoch,epoch+7*Q);assert.equal(seam.precipitationIntervalEndEpoch,epoch+2*H);
   close(attr(rendered.bands.at(-1)[1],'x')+attr(rendered.bands.at(-1)[1],'width'),rendered.x(last.precipitationIntervalEndEpoch),'Last interval does not extend beyond available evidence');
  }
 });
 assert.deepEqual(quarterFailures,[],'All real native thermal renderer counterexamples and controls must pass');
}finally{Date.now=originalNow;}
console.log(`ShortTerm → actual ForecastCockpit SSR: ${cases}/${cases} provenance/zero/Missing/SVG checks passed. Browser interaction and physical-device QA are separate.`);
