import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {gzipSync} from 'node:zlib';
import {runBounded} from '../tools/ci/bounded-process.mjs';
const temp=mkdtempSync(join(tmpdir(),'mid141-contract-')),read=p=>readFileSync(p,'utf8');
const originalLocation=globalThis.location;
globalThis.location=new URL('https://www.midwx.app/');
try{
 await build({stdin:{contents:"export * from './src/nativeModelFields';export * from './src/nativeMapCompression';export * from './src/precipitationTotals';export * from './src/ForecastRangeGuide';export * from './src/forecastAmountFormat';export * from './src/sevenDayTemperatureGeometry';",resolveDir:process.cwd(),loader:'tsx'},bundle:true,platform:'node',format:'esm',outfile:join(temp,'contract.mjs'),loader:{'.css':'empty'},logLevel:'silent'});
 const {compactPrecipitationAmount,adaptiveForecastRanges,validateTotals,totalsAt,totalsStartAt,validateNativeField,nativeAt,nativeColor,loadNativeField,decodeNativeMapGzip,indexSevenDayEpochRows,sevenDayTemperatureQuantileAt,sevenDayTemperatureRangeSegments}=await import(pathToFileURL(join(temp,'contract.mjs')));
 assert.equal(compactPrecipitationAmount(0),'0');assert.equal(compactPrecipitationAmount(.01),'<0,1');assert.equal(compactPrecipitationAmount(.001,2),'<0,1');assert.equal(compactPrecipitationAmount(1.2),'1');assert.equal(compactPrecipitationAmount(NaN),'–');assert.equal(compactPrecipitationAmount(-1),'–');
 const day={memberCount:12,modelCount:2,maxLow:10,maxQ25:12,maxQ75:16,maxHigh:20,maxMean:15,minLow:0,minQ25:2,minQ75:4,minHigh:6,minMean:3,precipitationLow:0,precipitationQ25:0,precipitationQ75:2,precipitationHigh:4,precipitationMean:1,windLow:2,windQ25:4,windQ75:6,windHigh:8,windMean:5,gustLow:10,gustQ25:12,gustQ75:16,gustHigh:20,gustMean:15};
 assert.equal(adaptiveForecastRanges(day).length,5);assert.equal(adaptiveForecastRanges({...day,windHigh:NaN}).length,4);assert.equal(adaptiveForecastRanges({...day,precipitationQ25:8}).some(r=>r.key==='rain'),false);assert.equal(adaptiveForecastRanges({...day,modelCount:0,memberCount:0}).length,0);
 assert.equal(adaptiveForecastRanges(day).find(r=>r.key==='temperature').point,undefined,'Legacy mean must not masquerade as P50');
 assert.equal(adaptiveForecastRanges({...day,maxMedian:14,maxMean:99}).find(r=>r.key==='temperature').point,14,'True P50 independent of mean');
 const rangesSource=read('src/ForecastRangeGuide.tsx'),cockpitSource=read('src/ForecastCockpit.tsx'),ensembleSource=read('src/weather-src/30-ensemble-climate-hazards.tsfrag');
 assert.ok(rangesSource.includes("adaptiveForecastRanges(day).filter(r=>r.key!=='wind')")&&!rangesSource.includes("(!compact||r.key!=='minimum')"),'Compact and full views retain Tmax, Tmin, rain and gust while suppressing mean wind');
 assert.ok(!rangesSource.includes('point=r.key===\'temperature\'?temperature'),'Best Match must not replace ensemble P50');
 for(const field of ['maxVals','minVals','rainVals','gustVals'])assert.ok(ensembleSource.includes('weightedQuantile('+field+',.5)'));
 assert.ok(!cockpitSource.includes('Kurzfrist: Radarspannen'));
 assert.ok(!cockpitSource.includes('<path className="seven-day-curve-temperature-halo"'));
 const curveStart=cockpitSource.indexOf('function SevenDayCurveOverview('),curveEnd=cockpitSource.indexOf('\nfunction cockpitDaySkyBarSegments(');
 assert.ok(curveStart>=0&&curveEnd>curveStart,'Actual seven-day curve consumer is present');
 const curveSource=cockpitSource.slice(curveStart,curveEnd);
 for(const helper of ['indexSevenDayEpochRows','sevenDayTemperatureQuantileAt','sevenDayTemperatureRangeSegments'])assert.match(cockpitSource,new RegExp("import \\{[^}]*\\b"+helper+"\\b[^}]*\\} from ['\"]\\./sevenDayTemperatureGeometry['\"]"),'Curve imports its actual shared geometry helper: '+helper);
 assert.ok(curveSource.includes('indexSevenDayEpochRows(ensemble.flatMap(day=>day.temperatureHours??[]))')&&curveSource.includes('indexSevenDayEpochRows(warningEnsemble?.hours??[])')&&curveSource.includes('sevenDayTemperatureQuantileAt(hour.epoch,weeklyQuantiles,shortQuantiles)')&&curveSource.includes('sevenDayTemperatureRangeSegments(quantileRows,HOUR_MS)'),'Actual consumer preserves hourly inputs, weekly/short source order and one-hour geometry');
 // Execute the production helper: these scientific rules moved out of the
 // React consumer; requiring their former inline spelling would miss behavior.
 const hourMs=3600000,epoch=Date.UTC(2026,0,1),empty=new Map();
 const weeklyRow=(extra={})=>({epoch,p25:-4,p75:8,memberCount:6,modelFamilyCount:2,...extra});
 const shortRow=(extra={})=>({epoch,temperatureP25:1,temperatureP75:3,memberCount:8,modelFamilyCount:2,...extra});
 const weekly=indexSevenDayEpochRows([weeklyRow()]),short=indexSevenDayEpochRows([shortRow()]);
 assert.deepEqual(sevenDayTemperatureQuantileAt(epoch,weekly,short),{low:-4,high:8},'Weekly hourly quantiles retain priority over short-range evidence');
 assert.deepEqual(sevenDayTemperatureQuantileAt(epoch,empty,short),{low:1,high:3},'Short-range quantiles apply only when the weekly epoch is absent');
 for(const offset of [-hourMs,-1,1,hourMs])assert.equal(sevenDayTemperatureQuantileAt(epoch+offset,weekly,short),null,'No adjacent-hour or nearest-time quantile substitution');
 assert.equal(sevenDayTemperatureQuantileAt(epoch,new Map([[epoch,weeklyRow({epoch:epoch+1})]]),empty),null,'Indexed row must itself match the exact requested epoch');
 for(const extra of [{p25:9,p75:8},{p25:NaN},{p75:Infinity},{p25:-Infinity},{memberCount:5},{memberCount:6.5},{memberCount:NaN},{modelFamilyCount:1},{modelFamilyCount:2.5},{modelFamilyCount:7}]){
  assert.equal(sevenDayTemperatureQuantileAt(epoch,indexSevenDayEpochRows([weeklyRow(extra)]),short),null,'Invalid weekly quantiles/coverage never become an interval or fall through: '+JSON.stringify(extra));
 }
 assert.deepEqual(sevenDayTemperatureQuantileAt(epoch,indexSevenDayEpochRows([weeklyRow({p25:0,p75:0})]),short),{low:0,high:0},'Genuine zero and equal quantiles remain valid');
 for(const extra of [{temperatureP25:4,temperatureP75:3},{temperatureP25:NaN},{temperatureP75:Infinity},{memberCount:5},{modelFamilyCount:1}])assert.equal(sevenDayTemperatureQuantileAt(epoch,empty,indexSevenDayEpochRows([shortRow(extra)])),null,'Short-range fallback has the same quantile and evidence gates');
 assert.equal(sevenDayTemperatureQuantileAt(epoch,indexSevenDayEpochRows([weeklyRow(),weeklyRow({p25:2})]),short),null,'Ambiguous weekly duplicate is not absence and cannot select the short fallback');
 assert.equal(sevenDayTemperatureQuantileAt(epoch,empty,indexSevenDayEpochRows([shortRow(),shortRow()])),null,'Ambiguous short-range duplicate cannot create quantiles');
 const point=(offset,x=offset/hourMs,extra={})=>({epoch:epoch+offset,x,low:-4,high:8,...extra});
 const gap=sevenDayTemperatureRangeSegments([point(4*hourMs),point(hourMs),point(0),point(3*hourMs)],hourMs);
 assert.deepEqual(gap.bands.map(band=>band.map(row=>row.epoch)),[[epoch,epoch+hourMs],[epoch+3*hourMs,epoch+4*hourMs]],'Only exactly contiguous hours form bands; a missing hour splits polygons');
 for(const offset of [hourMs-1,hourMs+1,2*hourMs]){
  const separated=sevenDayTemperatureRangeSegments([point(0),point(offset)],hourMs);
  assert.equal(separated.bands.length,0,'A non-one-hour interval never connects quantile polygons');
  assert.equal(separated.markers.length,2,'Disconnected genuine hours remain isolated markers');
 }
 for(const hole of [{low:NaN},{high:Infinity},{low:9,high:8}])assert.equal(sevenDayTemperatureRangeSegments([point(0),point(hourMs,1,hole),point(2*hourMs)],hourMs).bands.length,0,'Invalid middle range remains a gap, never an interpolation');
 assert.equal(sevenDayTemperatureRangeSegments([point(0),point(hourMs),point(hourMs),point(2*hourMs)],hourMs).bands.length,0,'Ambiguous duplicate hour breaks the polygon');
 assert.equal(sevenDayTemperatureRangeSegments([point(0),point(hourMs,-1)],hourMs).bands.length,0,'Reversed screen positions never create a folded polygon');
 const run=new Date(Math.floor(Date.now()/3600000)*3600000).toISOString(),observed={schema:'mid.radolan.observed.v1',kind:'observed',run,scale:.1,lats:[47,51.1,55.2],lons:[5.5,10.55,15.6],frames:[{hours:1,validFrom:new Date(Date.parse(run)-3600000).toISOString(),validTo:run,maximum:1.2,values:[-1,0,1,2,12,4,5,6,7]}]};
 assert.equal(validateTotals(observed),observed);assert.equal(totalsAt(observed,observed.frames[0],47,5.5),null);assert.equal(totalsAt(observed,observed.frames[0],47,10.55),0);assert.equal(totalsStartAt(observed,observed.frames[0]),observed.frames[0].validFrom);assert.throws(()=>validateTotals({...observed,frames:[{...observed.frames[0],values:Array(9).fill(-1),maximum:0}]}));assert.throws(()=>validateTotals({...observed,frames:[{...observed.frames[0],validTo:new Date(Date.parse(run)+3600000).toISOString()}]}));
 const ref={hour:1,time:new Date(Date.parse(run)+3600000).toISOString(),file:'temperature-001.json',sha256:'',bytes:0,intervalHours:0},index={schema:'mid.icon-d2.fields.v1',run,products:{temperature:{unit:'°C',frames:[ref]}}},field={schema:'mid.icon-d2.field.v1',run,time:ref.time,kind:'temperature',unit:'°C',scale:.1,lats:observed.lats,lons:observed.lons,values:[-100,0,100,120,150,180,200,240,280],isobars:[]};
 assert.equal(validateNativeField(field,index,ref,'temperature'),field);assert.equal(nativeAt(field,47,5.5),-10);assert.equal(nativeAt(field,52,20),null);assert.equal(nativeColor('precipitation',0),'transparent');assert.throws(()=>validateNativeField({...field,kind:'pressure'},index,ref,'temperature'));assert.throws(()=>validateNativeField({...field,values:[1]},index,ref,'temperature'));
 const nativeTestBase=`/ruc/runs/${run.replace(/\D/g,'').slice(0,10)}/model-fields/`;
 const bytes=new TextEncoder().encode(JSON.stringify(field));ref.bytes=bytes.length;ref.sha256=Buffer.from(await crypto.subtle.digest('SHA-256',bytes)).toString('hex');const originalFetch=globalThis.fetch;let nativeFetches=0;globalThis.fetch=async()=>{nativeFetches++;return new Response(bytes)};try{
  assert.equal((await loadNativeField(index,nativeTestBase,ref,'temperature',new AbortController().signal)).values[0],-100);
  await assert.rejects(()=>loadNativeField(index,nativeTestBase,{...ref,sha256:'0'.repeat(64)},'temperature',new AbortController().signal));
  for(const untrustedBase of [
    '/ruc/fields/',
    'https://evil.invalid'+nativeTestBase,
    nativeTestBase+'../',
    nativeTestBase+'?untrusted=1',
    nativeTestBase+'#untrusted'
  ])await assert.rejects(()=>loadNativeField(index,untrustedBase,ref,'temperature',new AbortController().signal));
  assert.equal(nativeFetches,2,'Rejected paths and origins never reach the network');
 }finally{globalThis.fetch=originalFetch}
 const zipped=gzipSync(bytes),buffer=zipped.buffer.slice(zipped.byteOffset,zipped.byteOffset+zipped.byteLength),expected=new TextDecoder().decode(bytes),stream=globalThis.DecompressionStream;
 for(const fallback of [false,true]){if(fallback)globalThis.DecompressionStream=undefined;try{assert.equal(await decodeNativeMapGzip(buffer,bytes.length),expected);await assert.rejects(()=>decodeNativeMapGzip(buffer,bytes.length-1));await assert.rejects(()=>decodeNativeMapGzip(buffer,bytes.length+1));await assert.rejects(()=>decodeNativeMapGzip(buffer.slice(0,12),bytes.length));}finally{globalThis.DecompressionStream=stream}}
 globalThis.fetch=async()=>new Response(zipped);try{const compressedRef={...ref,file:'temperature-001.bin',encoding:'gzip-json',decodedBytes:bytes.length,bytes:zipped.length,sha256:Buffer.from(await crypto.subtle.digest('SHA-256',buffer)).toString('hex')};assert.equal((await loadNativeField(index,nativeTestBase,compressedRef,'temperature',new AbortController().signal)).values[0],-100)}finally{globalThis.fetch=originalFetch}
 const panel=read('src/WeatherMapsPanel.tsx'),prepare=read('tools/ruc/prepare_ruc_pages.py'),observedBuilder=read('tools/ruc/build_observed_precipitation.py');assert.ok(panel.includes('<NativeModelMap')&&panel.includes("'observed-totals'"));assert.ok(prepare.includes("'modelFields':model_fields")&&prepare.includes("'observedPrecipitation':observed"));assert.ok(observedBuilder.includes('stamp.minute==50')&&observedBuilder.includes('values[~valid]=-1'));assert.ok(read('src/precipitationTotalsExport.ts').includes('totalsStartAt(data,frame)'));
 console.log('MID141: independent parameter ranges, zero/trace amounts, non-overlapping observations, missing-cell semantics, native raster/time integrity and SHA256 verified.');
}finally{if(originalLocation===undefined)delete globalThis.location;else globalThis.location=originalLocation;rmSync(temp,{recursive:true,force:true})}
// Log only stage names
// and completion time, so external cancellation identifies the unfinished stage.
async function runStage(name,load){
 const started=performance.now();console.log('MID141 stage START '+name);
 await load();
 console.log('MID141 stage PASS '+name+' · '+((performance.now()-started)/1000).toFixed(1)+' s');
}
await runStage('verify-model-map-presentation-0985148.mjs',()=>import('./verify-model-map-presentation-0985148.mjs'));
await runStage('verify-model-map-point-0985149.mjs',()=>import('./verify-model-map-point-0985149.mjs'));
if(process.env.CI==='true'||process.env.MID_BROWSER_QA==='1'){
 // The forecast views share nothing with the map stages, so both halves use the runner together.
 const views=runBounded(process.execPath,['scripts/verify-forecast-views-browser-0985145.mjs'],{timeoutMs:720000});views.catch(()=>{});
 try{
  await runStage('verify-native-model-browser-0985141.mjs',()=>import('./verify-native-model-browser-0985141.mjs'));
  await runStage('verify-viewport-extrema-browser-0985317.mjs',()=>import('./verify-viewport-extrema-browser-0985317.mjs'));
  await runStage('verify-provider-time-browser-0985318.mjs',()=>import('./verify-provider-time-browser-0985318.mjs'));
  await runStage('verify-compact-ensemble-browser-0985143.mjs',()=>import('./verify-compact-ensemble-browser-0985143.mjs'));
 }finally{await views;}
}
