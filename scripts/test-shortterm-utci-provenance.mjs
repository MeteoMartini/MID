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
export {UTCI_CATEGORIES} from './src/utci';`,resolveDir:fileURLToPath(root),loader:'ts'},
 bundle:true,write:false,outfile:'shortterm-utci-ssr.cjs',platform:'node',format:'cjs',target:'es2022',jsx:'automatic',
 external:['react','react/jsx-runtime','react-dom/server'],define:{'import.meta.env':'{}'},logLevel:'silent'
});
const module={exports:{}};
const javascript=compiled.outputFiles.find(file=>file.path.endsWith('.cjs'));
assert.ok(javascript,'The real consumer must compile to a JavaScript module');
new Function('require','module','exports',javascript.text)(require,module,module.exports);
const {ForecastCockpit,UTCI_CATEGORIES}=module.exports;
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
}finally{Date.now=originalNow;}
console.log(`ShortTerm → actual ForecastCockpit SSR: ${cases}/${cases} provenance/zero/Missing/SVG checks passed. Browser interaction and physical-device QA are separate.`);
