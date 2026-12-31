// #795: deterministic multi-place model temperatures independent of radar and phase.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import ts from 'typescript-strada';

const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8');
const [helper,component,css]=await Promise.all([read('src/currentSurroundingsTemperature.ts'),read('src/CurrentSurroundings.tsx'),read('src/CurrentSurroundings.css')]);
const compiled=ts.transpileModule(helper,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(compiled.diagnostics?.length??0,0);
const exports={};
runInNewContext(compiled.outputText,{exports,Date,Math,Number,Array,Object,String,URL,fetch:()=>{throw Error('never invoked')}});
const {extractSurroundingsTemperatures:extract,surroundingsTemperatureUrl:makeUrl}=exports;
const at=Date.parse('2026-11-14T12:04:00Z'),valid=Date.parse('2026-11-14T12:00:00Z')/1000;
const places=[{id:'Dorf:50.0:7.0',lat:50,lon:7},{id:'Dorf:50.1:7.1',lat:50.1,lon:7.1},{id:'Dorf:50.2:7.2',lat:50.2,lon:7.2},{id:'Dorf:50.3:7.3',lat:50.3,lon:7.3}];
const row=(i,t)=>({latitude:places[i].lat,longitude:places[i].lon,utc_offset_seconds:0,hourly_units:{temperature_2m:'°C'},hourly:{time:[valid,valid+3600],temperature_2m:[t,t===null?null:t+1]}});
const rows=[row(0,0),row(1,-3.5),row(2,4.3),row(3,12.8)];
const u=new URL(makeUrl(places));
assert.equal(u.hostname,'api.open-meteo.com');
assert.equal(u.searchParams.get('hourly'),'temperature_2m');
assert.equal(u.searchParams.get('timeformat'),'unixtime');
assert.equal(u.searchParams.get('timezone'),'GMT');
assert.equal(u.searchParams.get('latitude')?.split(',').length,4);
assert.equal(u.searchParams.get('forecast_hours'),'7','Bounded current hour through +06 horizon');
assert.ok(Number(u.searchParams.get('past_hours'))<=2,'Bounded retrospective horizon');
assert.equal(u.searchParams.has('models'),false,'Best Match is automatic, not a fabricated model');
const result=extract(rows,places,at,at);
assert.ok(result,'All four real neighboring locations must be admitted without any phase data');
assert.deepEqual(JSON.parse(JSON.stringify(result.values)),{'Dorf:50.0:7.0':0,'Dorf:50.1:7.1':-3.5,'Dorf:50.2:7.2':4.3,'Dorf:50.3:7.3':12.8});
assert.equal(result.available,4);
assert.equal(result.validTime,valid*1000);
assert.equal(result.modelLabel,'Best Match');
assert.equal(result.source,'Open-Meteo');
assert.ok(!Object.hasOwn(result,'runTime'),'Unknown per-cell model run must remain unasserted');
const missing=rows.map((r,i)=>i===1?row(i,null):r);
assert.equal(extract(missing,places,at)?.available,3,'Null is missing, not 0');
const outside=rows.map((r,i)=>i===1?{...r,latitude:55}:r);
assert.equal(extract(outside,places,at)?.available,3,'Foreign grid point must be excluded');
const stale=rows.map((r,i)=>i===1?{...r,hourly:{time:[valid-7200],temperature_2m:[3]}}:r);
assert.equal(extract(stale,places,at)?.available,3,'Stale time must not mix with fresh values');
assert.equal(extract(rows.slice(0,3),places,at),undefined,'Partial multi-point response is not a valid inventory');
assert.equal(extract(rows.map(r=>({...r,utc_offset_seconds:3600})),places,at),undefined,'Mismatched timezone is not UTC');
assert.equal(extract(rows.map(r=>({...r,hourly_units:{temperature_2m:'°F'}})),places,at),undefined,'Wrong unit is not Celsius');
assert.equal(extract(rows.map(r=>({...r,hourly:{time:[valid],temperature_2m:[null]}})),places,at),undefined,'All missing remains NoData');
assert.equal(extract(rows.map(r=>({...r,hourly:{time:[valid],temperature_2m:[NaN]}})),places,at),undefined,'NaN is missing');
assert.equal(extract(rows.map(r=>({...r,hourly:{time:[valid],temperature_2m:[300]}})),places,at),undefined,'Physically impossible Celsius value rejected');
assert.equal(makeUrl([]),undefined,'No zero-coordinate request');
assert.equal(makeUrl([...places,...places]),undefined,'Max five request coordinates');
assert.ok(!component.includes('grid.phaseSourceByCell')&&!component.includes('grid.phaseValidTimeByCell'),'Temperature must never rely on precipitation-phase provenance');
assert.ok(component.includes('loadSurroundingsTemperatures(temperaturePlaces')&&component.includes('...nearbyCities,{id:siteId,lat,lon}'),'Only real neighboring cities and the actual selected place receive independent temperature requests');
assert.ok(component.includes('chooseSurroundingsCities'),'Named cities are chosen by geographic priority');
assert.ok(!component.includes('temperaturePoints=['),'No synthetic four-corner sampling');
assert.ok(!component.includes('current-surroundings-orientation')&&!component.includes('orientation.paths'),'Simplified separate boundaries removed');
assert.ok(component.includes('<UnifiedVectorBasemap dark={darkMap}'),'Use exact MID vector land and water');
assert.ok(component.includes('<MidMapLibre center={[lat,lon]}')&&component.includes('interactive={false} navigationControl={false}'),'The neighborhood map is a compact static preview without misleading zoom controls');
assert.ok(component.includes('<VectorReferenceLayer url={referenceTileUrl}')&&component.includes('glyphsUrl={referenceGlyphsUrl}'),'Use MID border, city, waterway and road styling');
assert.ok(component.includes('referenceTileUrl=openFreeMapVectorTileProxy()')&&component.includes('referenceGlyphsUrl=openFreeMapGlyphProxy()'),'Reference layers must use the same proxied vector/glyph source as the MID basemap');
assert.ok(component.includes("directVectorAllowed?DIRECT_VECTOR_TILES:''")&&component.includes("directVectorAllowed?DIRECT_VECTOR_GLYPHS:''"),'No direct external basemap requests when browser fallback is disallowed');
assert.ok(component.includes('ResizeObserver(update)')&&component.includes('mapViewport?chooseSurroundingsCities'),'Selection must use measured viewport dimensions, not a hardcoded desktop raster');
assert.ok(component.includes('<ImageQuadLayer id="surroundings-radar"'),'Radar stays georeferenced');
assert.ok(component.includes('nearbyCities.map((place,index)=>'),'Temperatures bind to ranked named settlements');
assert.ok(component.includes('current-surroundings-city-marker'),'Use MapLibre HTML markers');
assert.ok(css.includes('.current-surroundings-city-value'),'Readable city labels');
assert.ok(!component.includes('<b>${mapSafe(place.name)}</b>')&&!css.includes('.current-surroundings-city-value b{'),'City names are rendered ONCE by the vector basemap, never duplicated by value markers');
assert.ok(!css.includes('.current-surroundings-orientation'),'No parallel SVG border renderer');
assert.ok(component.includes("useSurroundingsCloudImage(mode==='cloud'"),'Verifiziertes Modellbild ist Standard ohne teuren Radardaten-Kaltstart.');
// When the renderer is suspended, mode selection alone is insufficient: the
// radar catalog and OPERA fallback must ALSO stop. Preserve both admission gates.
assert.ok(component.includes("if(mode!=='radar')return")&&component.includes("const needsOpera=mode==='radar'&&radarAtNow"),'DWD-/Satelliten-/OPERA-Beobachtungen ausschließlich nach Radar-Nutzerwahl laden.');
assert.ok(component.includes('id="surroundings-model-cloud-weather"')&&component.includes('cloudForecast.image.bounds'),'Wolken/SigWx müssen das geprüfte Modellraster georeferenziert nutzen.');
assert.ok(component.includes("ecmwfTemperatureColor(value)")&&component.includes("ecmwfTemperatureColor(displaySiteTemperature!)"),'Temperaturzahlen und Standort verwenden dieselbe ECMWF-MID-Skala.');
assert.ok(css.includes('background:transparent!important;box-shadow:none!important')&&css.includes('.current-surroundings-center-dot>strong')&&css.includes('-webkit-text-stroke:1.15px'),'High-contrast ECMWF-colored temperature numerals require no opaque background plates.');
const cloudSource=await read('src/currentSurroundingsCloudImage.ts');
assert.ok(cloudSource.includes('loadSynopticIndex(signal)')&&cloudSource.includes('loadNativeIndex(signal)')&&cloudSource.includes('nativeCloudWeatherPair('),'Nur die originalen, SHA-validierten MID-Wolken-/SigWx-Daten verwenden.');
assert.ok(cloudSource.includes("cloudWeatherRaster(data,'pseudo')")&&cloudSource.includes('admissibleSurroundingsCloudTime'),'Kein Fake-Satellitenbild und keine ungebundene Modellzeit.');
assert.ok(cloudSource.includes('setResult(previous=>previous.key===requestKey&&previous.image&&Date.parse(previous.image.validTime)===target&&validPrevious(previous.image)'),'Still-valid model images must remain visible until replacement or expiry.');
assert.ok(component.includes("cloudForecast.unavailable&&<small>"),'Failed model update must be visibly declared.');
assert.ok(component.includes("mode==='cloud'?forecastSiteTemperature:radarAtNow&&Number.isFinite(temperature)")&&component.includes("temperatureCandidate?.validTime!==temperatureTarget")&&component.includes("cloudPaintStatus!=='ready'"),'Present observed/MID site value cannot masquerade as a future model value');
const compiledCloud=ts.transpileModule(cloudSource,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(compiledCloud.diagnostics?.length??0,0);
const cloudGuardSource=await read('src/surroundingsCloudOriginalGuard.ts');
const cloudGuardCompiled=ts.transpileModule(cloudGuardSource,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(cloudGuardCompiled.diagnostics?.length??0,0);
const cloudGuardExports={};
runInNewContext(cloudGuardCompiled.outputText,{exports:cloudGuardExports,Date,Number});
const cloudExports={};
runInNewContext(compiledCloud.outputText,{exports:cloudExports,require:id=>id==='./surroundingsCloudOriginalGuard'?cloudGuardExports:{},Date,Number,Math,Array,Object,String,JSON,Set},{timeout:1000});
const {admissibleSurroundingsCloudTime:validCloudTime,chooseSurroundingsCloudFrame:chooseCloud}=cloudExports;
const modelNow=Date.parse('2026-11-14T20:00:00Z'),modelRun=new Date(modelNow-3600000).toISOString(),modelTime=new Date(modelNow).toISOString();
const modelRef={hour:1,time:modelTime,file:'icon-d2-cw-001.bin',sha256:'a'.repeat(64),bytes:123,decodedBytes:321,encoding:'gzip-json'};
const modelCatalog={'icon-d2':{label:'DWD ICON-D2',run:modelRun,frames:[],cloudWeatherFrames:[modelRef]}};
assert.equal(validCloudTime(modelTime,modelRun,modelNow),true);
assert.equal(chooseCloud(modelCatalog,modelNow)?.modelId,'icon-d2');
assert.equal(chooseCloud(modelCatalog,modelNow)?.ref.time,modelTime);
assert.equal(validCloudTime(new Date(modelNow+4*3600000).toISOString(),modelRun,modelNow),false,'Future SigWx may not masquerade as current weather.');
assert.equal(validCloudTime(modelTime,new Date(modelNow-25*3600000).toISOString(),modelNow),false,'Retired model run is not current.');
assert.equal(validCloudTime('not-a-date',modelRun,modelNow),false);
assert.equal(chooseCloud({},modelNow),null,'No proven model frame is unknown, never clear sky.');

const {chooseSurroundingsCloudFrames:chooseCloudFrames}=cloudExports;
const euCatalog={...modelCatalog,'icon-eu':{...modelCatalog['icon-d2'],label:'DWD ICON-EU',cloudWeatherFrames:[{...modelRef,file:'icon-eu-cw-001.bin'}]}};
assert.equal(chooseCloudFrames(euCatalog,modelNow).map(item=>item.modelId).join(','),'icon-d2,icon-eu','A valid second model must remain available, not be discarded by priority');
const accessedModels=[];
let attemptedNativeFallback=0;
const mockedModule={};
const outsideD2={model:'icon-d2',run:modelRun,time:modelTime,lats:[48,49],lons:[5,6],cloud:[50,50,50,50],weather:[null,null,null,null]};
const insideEu={model:'icon-eu',run:modelRun,time:modelTime,lats:[40,50],lons:[10,30],cloud:[50,50,50,50],weather:[0,0,0,0]};
runInNewContext(compiledCloud.outputText,{
 exports:mockedModule,
 require:(id)=>{
  if(id==='./surroundingsCloudOriginalGuard')return cloudGuardExports;
  if(id==='./cloudWeatherData')return {
   loadCloudWeatherField:async(_base,modelId)=>{accessedModels.push(modelId);return modelId==='icon-d2'?outsideD2:insideEu},
   cloudWeatherRaster:()=> 'data:image/png;base64,verified-mock'
  };
  if(id==='./nativeSynopticFields')return {loadSynopticIndex:async()=>({index:{models:euCatalog},base:'https://example.invalid/'})};
  if(id==='./nativeModelFields')return {loadNativeIndex:async()=>{attemptedNativeFallback++;throw Error('Native fallback inventory unavailable')}};
  return {};
 },
 Date,Number,Math,Array,Object,String,JSON,Set,Error,Promise,AbortController,DOMException,performance,setTimeout,clearTimeout
},{timeout:1000});
const euImage=await mockedModule.loadVerifiedSurroundingsCloud(45,20,modelNow,new AbortController().signal);
assert.equal(euImage.model,'DWD ICON-EU','The out-of-ICON-D2 location must use the valid EU field');
assert.equal(accessedModels.join(','),'icon-d2,icon-eu','Only confirmed SHA-bound fields may be retried in declared priority order');
assert.equal(attemptedNativeFallback,1,'Attempt verified native ICON-D2 once before coarser EU; missing native inventory cannot discard a valid EU original');

// A paired composite needs BOTH fields locally. True 0/0 is valid.
for(const [cloud,weather,accepted] of [[0,0,true],[null,0,false],[0,null,false],[null,null,false]]){
 const paired={};runInNewContext(compiledCloud.outputText,{
  exports:paired,require:id=>id==='./surroundingsCloudOriginalGuard'?cloudGuardExports:id==='./cloudWeatherData'?{
   loadCloudWeatherField:async()=>({...insideEu,cloud:Array(4).fill(cloud),weather:Array(4).fill(weather)}),
   cloudWeatherRaster:()=> 'data:image/png;base64,verified-zero'
  }:id==='./nativeSynopticFields'?{loadSynopticIndex:async()=>({index:{models:euCatalog},base:'https://example.invalid/'})}
   :id==='./nativeModelFields'?{loadNativeIndex:async()=>{throw Error('No paired fallback')}}:{},
  Date,Number,Math,Array,Object,String,JSON,Set,Error,Promise,AbortController,DOMException,performance,setTimeout,clearTimeout
 });
 if(accepted)assert.equal((await paired.loadVerifiedSurroundingsCloud(45,20,modelNow,new AbortController().signal)).validTime,modelTime);
 else await assert.rejects(paired.loadVerifiedSurroundingsCloud(45,20,modelNow,new AbortController().signal),'Incomplete local pair is NoData');
}

// The 18-second request budget must not be consumed by one stalled provider.
// Use exact term fixtures, real AbortSignals and a deterministic transport clock.
const rucCatalog={'icon-d2-ruc':{...modelCatalog['icon-d2'],label:'DWD ICON-D2-RUC',cloudWeatherFrames:[],frames:[{...modelRef,cloudWeather:true}]},...euCatalog};
const boundedNative={base:'native/',index:{run:modelRun,products:{cloud:{frames:[modelRef]},sigwx:{frames:[modelRef]}}}};
async function boundedTransport(models,native,stall,abortAt,releaseLate=false,reject=[],delay={}){
 const reads=[],aborts=[],timers=new Map(),late=[],parent=new AbortController();
 let tick=0,serial=0,painted=0,outcome;
 const schedule=(fn,ms)=>{const id=++serial;timers.set(id,{fn,at:tick+ms});return id};
 const clear=id=>timers.delete(id);
 const frame=(id,model,ref)=>({...insideEu,model:id,run:model.run,time:ref.time});
 const transport=(id,signal,value)=>{
  reads.push(id);
  if(reject.includes(id))return Promise.reject(Error('Transport error'));
  if(stall.includes(id))return new Promise((resolve,reject)=>{
   signal.addEventListener('abort',()=>{aborts.push(id);if(!releaseLate)reject(signal.reason)},{once:true});
   if(releaseLate)late.push(()=>resolve(value));
  });
  if(delay[id])return new Promise((resolve,reject)=>{
   const timer=schedule(()=>{signal.removeEventListener('abort',cancel);resolve(value)},delay[id]);
   const cancel=()=>{clear(timer);aborts.push(id);reject(signal.reason)};
   signal.addEventListener('abort',cancel,{once:true});
  });
  return Promise.resolve(value);
 };
 const mock={};
 runInNewContext(compiledCloud.outputText,{
  exports:mock,require:id=>id==='./surroundingsCloudOriginalGuard'?cloudGuardExports:
   id==='./cloudWeatherData'?{
    loadCloudWeatherField:(_base,id,model,ref,signal)=>transport(id,signal,frame(id,model,ref)),
    nativeCloudWeatherPair:()=>frame('icon-d2',modelCatalog['icon-d2'],modelRef),
    synopticCloudWeather:field=>field,
    cloudWeatherRaster:()=>{painted++;return 'data:image/png;base64,verified-fixture'}
   }:id==='./nativeSynopticFields'?{
    loadSynopticField:(_base,id,model,ref,signal)=>transport(id,signal,frame(id,model,ref))
   }:id==='./nativeModelFields'?{
    loadNativeField:(index,_base,ref,kind,signal)=>transport('native-'+kind,signal,{index,ref,kind})
   }:{},
  Date,Number,Math,Array,Object,String,JSON,Set,Error,Promise,AbortController,DOMException,
  performance:{now:()=>tick},setTimeout:schedule,clearTimeout:clear
 });
 // Match the unchanged consumer deadline, or model a true user/selection abort.
 const reason=Error('Parent request cancelled');
 const outer=schedule(()=>parent.abort(reason),abortAt??18000);
 const pending=mock.loadVerifiedSurroundingsCloud(45,20,modelNow,parent.signal,{established:{index:{models},base:'fixture/'},native},modelNow)
  .then(value=>{outcome={value}},error=>{outcome={error}});
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 await flush();
 while(!outcome&&timers.size){
  const [id,timer]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];
  timers.delete(id);tick=timer.at;timer.fn();await flush();
 }
 assert.ok(outcome,'The consumer must settle within its request deadline');
 await pending;clear(outer);
 for(const release of late)release();
 await flush();
 return {model:outcome.value?.modelId,run:outcome.value?.run,time:outcome.value?.validTime,error:outcome.error,reason,reads,aborts,painted,tick,timers:timers.size};
}
const twoModels={'icon-d2-ruc':rucCatalog['icon-d2-ruc'],'icon-d2':rucCatalog['icon-d2']};
const fastRuc=await boundedTransport(twoModels,null,[]);
assert.equal(fastRuc.model,'icon-d2-ruc');assert.deepEqual(fastRuc.reads,['icon-d2-ruc']);assert.equal(fastRuc.painted,1);
// A ~1.6 MB original RUC composite needs ~6.4 s at an idealized 2 Mbit/s.
 // Keep the preferred valid RUC original if possible while reserving fallback time.
const slowRuc=await boundedTransport({...rucCatalog,icon:{...euCatalog['icon-eu'],label:'DWD ICON Global'}},boundedNative,[],undefined,false,[],{'icon-d2-ruc':6400});
assert.equal(slowRuc.model,'icon-d2-ruc','A slow but available RUC must not be discarded prematurely solely because several fallback catalogues exist');
assert.deepEqual(slowRuc.reads,['icon-d2-ruc']);assert.equal(slowRuc.painted,1);assert.equal(slowRuc.timers,0);
const rucHung=await boundedTransport(twoModels,null,['icon-d2-ruc']);
assert.equal(rucHung.model,'icon-d2','A stalled RUC raster must leave time for verified D2');
assert.equal(rucHung.run,modelRun);assert.equal(rucHung.time,modelTime);
assert.deepEqual(rucHung.reads,['icon-d2-ruc','icon-d2']);assert.deepEqual(rucHung.aborts,['icon-d2-ruc']);
assert.ok(rucHung.tick>0&&rucHung.tick<18000);assert.equal(rucHung.painted,1);assert.equal(rucHung.timers,0);
const nativeHung=await boundedTransport({'icon-eu':euCatalog['icon-eu']},boundedNative,['native-sigwx']);
assert.equal(nativeHung.model,'icon-eu','One missing native partner must leave time for exact EU');
assert.deepEqual(nativeHung.reads,['native-cloud','native-sigwx','icon-eu']);assert.deepEqual(nativeHung.aborts,['native-sigwx']);
assert.equal(nativeHung.painted,1);assert.ok(nativeHung.tick<18000);assert.equal(nativeHung.timers,0);
const failedNative=await boundedTransport({'icon-eu':euCatalog['icon-eu']},boundedNative,['native-sigwx'],undefined,false,['native-cloud']);
assert.equal(failedNative.model,'icon-eu');assert.deepEqual(failedNative.aborts,['native-sigwx'],'Rejected native peer must cancel outstanding partner immediately');
assert.equal(failedNative.tick,0);assert.equal(failedNative.painted,1);assert.equal(failedNative.timers,0);
const cancelled=await boundedTransport(twoModels,null,['icon-d2-ruc'],1000,true);
assert.equal(cancelled.error,cancelled.reason,'A real parent abort must not start a fallback');
assert.deepEqual(cancelled.reads,['icon-d2-ruc']);assert.deepEqual(cancelled.aborts,['icon-d2-ruc']);assert.equal(cancelled.painted,0);assert.equal(cancelled.timers,0);
const allHung=await boundedTransport(twoModels,null,['icon-d2-ruc','icon-d2']);
assert.equal(allHung.model,undefined);assert.ok(allHung.error);assert.deepEqual(allHung.reads,['icon-d2-ruc','icon-d2']);
assert.deepEqual(allHung.aborts,['icon-d2-ruc','icon-d2']);assert.equal(allHung.painted,0);assert.ok(allHung.tick<=18000);assert.equal(allHung.timers,0);
const lateProvider=await boundedTransport(twoModels,null,['icon-d2-ruc'],undefined,true);
assert.equal(lateProvider.model,'icon-d2');assert.equal(lateProvider.painted,1,'Late timed-out RUC cannot render after D2 wins');
assert.equal(lateProvider.timers,0);

// MID Karten 1.7: the 15-minute selector snaps to real UTC validity slots.
const quarterModule={};
const quarterSource=await read('src/surroundingsQuarterHour.ts');
const quarterTranspiled=ts.transpileModule(quarterSource,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(quarterTranspiled.diagnostics?.length??0,0);
runInNewContext(quarterTranspiled.outputText,{exports:quarterModule,Math,Number});
const targetQuarter=quarterModule.surroundingsQuarterHourTarget;
const utcAt=Date.parse('2026-11-14T12:04:43.721Z');
assert.equal(targetQuarter(utcAt,0),Date.parse('2026-11-14T12:00:00Z'));
assert.equal(targetQuarter(utcAt,1),Date.parse('2026-11-14T12:15:00Z'));
assert.equal(targetQuarter(utcAt,8),Date.parse('2026-11-14T14:00:00Z'));
assert.equal(targetQuarter(utcAt,9),Date.parse('2026-11-14T14:15:00Z'));
const justBeforeQuarter=Date.parse('2026-11-14T12:14:59.999Z');
assert.ok(targetQuarter(justBeforeQuarter,9)-justBeforeQuarter>=120*60000,
 'The last 15-minute model target must cover at least two hours from now, even seconds before a slot boundary');
assert.equal(targetQuarter(Date.parse('2026-10-25T01:59:30Z'),1),Date.parse('2026-10-25T02:00:00Z'),'DST cannot produce a local-only model slot');
assert.ok(Number.isNaN(targetQuarter(NaN,1))&&Number.isNaN(targetQuarter(utcAt,-1))&&Number.isNaN(targetQuarter(utcAt,10)));
assert.ok(component.includes('const cloudTarget=cloudForecast.target??NaN')&&component.includes("const temperatureTarget=mode==='cloud'?(cloudForecast.image?cloudTarget:NaN):radarTarget")&&component.includes("temperatureCandidate?.validTime!==temperatureTarget"),
 'Map and temperatures use the exact admitted model target; a missing field does not start a temperature-only frame');
assert.ok(component.includes("mode==='cloud'?cloudDisplayTime:mode==='radar'?displayTime:undefined"),
 'Main-map handoff uses the exact selected forecast time, even at step 0');
assert.ok(!component.includes('const cloudTarget=now+cloudStep*15*60000'),'No invented 12:19 model target');
assert.ok(!makeUrl(places).includes('minutely_15'),'ICON-D2 T2M must not be mislabeled as native when Open-Meteo interpolates');
const exactHourly=extract(rows,places,valid*1000,at,true);
assert.equal(exactHourly?.temporalMethod,'original','Exact hourly originals always win over computed subhourly values');
assert.ok(!Object.hasOwn(exactHourly??{},'sourceTimes'),'No interpolation provenance on an original');

const originalReads=[];
const makeCloudOriginalTester=(models,reads)=>{
 const mock={};
 runInNewContext(compiledCloud.outputText,{
  exports:mock,
  require:id=>{
   if(id==='./surroundingsCloudOriginalGuard')return cloudGuardExports;
  if(id==='./cloudWeatherData')return {
    loadCloudWeatherField:async(_base,modelId,_model,ref)=>{
     reads.push(`${modelId}:${ref.time}`);
     return {...insideEu,model:modelId,run:modelRun,time:ref.time};
    },
    cloudWeatherRaster:()=> 'data:image/png;base64,verified-original'
   };
   if(id==='./nativeSynopticFields')return {loadSynopticIndex:async()=>({index:{models},base:'https://example.invalid/'})};
   if(id==='./nativeModelFields')return {loadNativeIndex:async()=>{throw Error('Valid exact field must not fall back')}};
   return {};
  },Date,Number,Math,Array,Object,String,JSON,Set,Error,Promise,AbortController,DOMException,performance,setTimeout,clearTimeout
 },{timeout:1000});
 return mock;
};
const prevRef={...modelRef,time:new Date(modelNow-3600000).toISOString()};
const nextRef={...modelRef,time:new Date(modelNow+3600000).toISOString()};
const exactCatalog={'icon-d2':{...modelCatalog['icon-d2'],cloudWeatherFrames:[prevRef,modelRef,nextRef]}};
const exactSource=makeCloudOriginalTester(exactCatalog,originalReads);
const exactImage=await exactSource.loadVerifiedSurroundingsCloud(45,20,modelNow,new AbortController().signal);
assert.equal(exactImage.temporalMethod,'original');
assert.equal(exactImage.validTime,modelTime);
assert.equal(originalReads.join(','),`icon-d2:${modelTime}`,'Exact original reads only one frame, not its neighbors');
const secondaryReads=[];
const secondaryCatalog={
 'icon-d2':{...modelCatalog['icon-d2'],cloudWeatherFrames:[prevRef,nextRef]},
 'icon-eu':{...modelCatalog['icon-d2'],label:'DWD ICON-EU',cloudWeatherFrames:[modelRef]}
};
assert.equal(chooseCloudFrames(secondaryCatalog,modelNow)[0]?.modelId,'icon-eu','Exact original in a second verified model outranks a D2 interpolation');
const secondarySource=makeCloudOriginalTester(secondaryCatalog,secondaryReads);
const secondaryImage=await secondarySource.loadVerifiedSurroundingsCloud(45,20,modelNow,new AbortController().signal);
assert.equal(secondaryImage.model,'DWD ICON-EU');
assert.equal(secondaryImage.temporalMethod,'original');
assert.equal(secondaryReads.join(','),`icon-eu:${modelTime}`,'Do not download two D2 hours when exact EU exists');


assert.equal(chooseCloud({'icon-d2':{...modelCatalog['icon-d2'],cloudWeatherFrames:[{...modelRef,time:new Date(modelNow+5*3600000).toISOString()}]}},modelNow),null,'Wrong forecast validity never renders as actual weather.');

// User-authorized replacement of artificial quarter-hour slots with actual
// paired catalogue terms. Keep the UTC quarter-hour helper checks above for
// native-quarter products; the UI no longer advertises unsupported positions.
assert.ok(component.includes('const [requestedCloudTime,setRequestedCloudTime]=useState<number>()')&&component.includes('const cloudTarget=cloudForecast.target??NaN'),'Cloud timeline stores an absolute admitted original, not a moving relative index');
assert.ok(component.includes('max={Math.max(0,cloudForecast.times.length-1)}')&&component.includes('Wolkenprognose nächster Originaltermin')&&component.includes('Wolkenprognose vorheriger Originaltermin')&&component.includes('disabled={cloudForecast.times.length<2}'),'Accessible discrete original-only navigation');
assert.ok(component.includes('Original-Modelltermin ohne zeitliche Interpolation')&&
 component.includes('cloudForecast.image.validTime')&&
 component.includes('Kein gültiges Wolken-/SigWx-Modellbild für Ort und Termin')&&
 cloudSource.includes('Date.parse(ref.time)===now&&weatherRefs.some')&&cloudSource.includes('Number.isFinite(data.cloud[idx])&&Number.isFinite(data.weather[idx])'),
 'Original-only display requires both cloud and WW values at the site; a true zero remains valid');
const chooseTimeline=cloudExports.chooseSurroundingsCloudTimeline,selectTime=cloudExports.selectSurroundingsCloudTime;
const retryScope=cloudExports.surroundingsCloudRetryScope;
for(const enabled of [false,true])for(const loading of [false,true])for(const unavailable of [false,true])for(const hasImage of [false,true])for(const target of [undefined,NaN,0,utcAt]){
 assert.equal(retryScope(enabled,loading,unavailable,hasImage,target),enabled&&!loading&&unavailable&&!hasImage?(Number.isFinite(target)?'frame':'catalogue'):undefined);
}
assert.ok(!cloudSource.includes('setRejected('),'Unclassified fetch failure must not start another time slot automatically');
// Preserve the promoted distinction: a frame retry keeps its catalogue/UTC;
// only a missing catalogue is rediscovered. Normal hour/location transitions remain independent.
assert.ok(cloudSource.includes('JSON.stringify([catalogueKey,target,frameRetry,rucFresh])')&&cloudSource.includes('Math.floor(now/HOUR),catalogueRetry]')&&cloudSource.includes("if(retryScope==='catalogue')setCatalogueRetry(value=>value+1)")&&cloudSource.includes('else setFrameRetry(value=>value+1)'),'Frame retry cannot replace the selected original UTC by a newly discovered slot');
assert.ok(cloudSource.includes('useMemo(()=>createSurroundingsCloudImageCache(),[inventory,lat,lon])')&&cloudSource.includes('cached&&validPrevious(cached)'),'Prepared originals cannot cross a fresh catalogue, location or validity guard');
assert.ok(component.includes('onClick={cloudForecast.retry??(')&&component.includes('cloudPendingText'),'Selected but unconfirmed time remains visible and explicitly retryable');
const hour=3600000,firstHour=Math.floor(utcAt/hour)*hour;
const hourly=Array.from({length:7},(_,i)=>firstHour+i*hour);
const quarters=Array.from({length:25},(_,i)=>firstHour+i*900000);
const refAt=t=>({...modelRef,time:new Date(t).toISOString()});
const invRun=new Date(firstHour-hour).toISOString();
const inventory=(times,run=invRun)=>({'icon-d2':{...modelCatalog['icon-d2'],run,cloudWeatherFrames:times.map(refAt)}});
const selected=(models,native=null,rejected=[],now=utcAt)=>Array.from(chooseTimeline(models,native,now,rejected));
assert.deepEqual(selected(inventory(hourly)),hourly);
for(let mask=0;mask<128;mask++){
 const sparse=hourly.filter((_,i)=>mask&(1<<i));
 assert.deepEqual(selected(inventory([...sparse,...sparse])),sparse,'Only admitted unique hours, including +06');
}
assert.deepEqual(selected(inventory(quarters)),hourly,'Unqualified quarter-hour catalog references cannot expand the current hourly contract');
assert.deepEqual(selected(inventory([firstHour-hour,...hourly,firstHour+7*hour])),hourly);
assert.deepEqual(selected({}, {run:invRun,products:{cloud:{frames:hourly.map(refAt)},sigwx:{frames:[refAt(hourly[6])]}}}),[hourly[6]],'Native fields must be paired at the same exact validity');
assert.deepEqual(selected({}, {run:invRun,products:{cloud:{frames:hourly.map(refAt)}}}),[],'Temperature or cloud alone is not a complete weather map');
assert.deepEqual(selected(inventory(hourly),null,[hourly[0],hourly[6]]),hourly.slice(1,6));
assert.deepEqual(selected({}),[]);
assert.deepEqual(selected(inventory(hourly,new Date(utcAt-25*hour).toISOString())),[],'Actual wall-clock run age, not future validity');
assert.deepEqual(selected(inventory(hourly,new Date(utcAt+2*hour).toISOString())),[],'Future initialization is not admitted');
assert.equal(validCloudTime(new Date(hourly[6]).toISOString(),new Date(utcAt-23*hour).toISOString(),hourly[6],utcAt),true,'Valid run must not become stale merely because user seeks +06');
assert.equal(selectTime(hourly,hourly[1]),hourly[1]);
assert.equal(selectTime([hourly[0],hourly[2]],hourly[1]),hourly[2]);
assert.equal(selectTime([],hourly[1]),undefined);
assert.equal(selectTime([hourly[0]],hourly[6]),hourly[0]);
assert.deepEqual(selected(inventory(hourly),null,[],firstHour+hour),hourly.slice(1),'UTC rollover removes the elapsed hour; selected absolute term remains stable');
for(const now of [Date.parse('2026-03-29T00:59:30Z'),Date.parse('2026-10-25T01:59:30Z')]){
 const start=Math.floor(now/hour)*hour,terms=Array.from({length:7},(_,i)=>start+i*hour);
 assert.deepEqual(selected(inventory(terms,new Date(start-hour).toISOString()),null,[],now),terms,'DST never duplicates or omits UTC originals');
}
assert.ok(component.includes("const temperatureInterpolate=false"),'Exact hourly temperatures and canonical PseudoSat style');
assert.ok(component.includes("useDisplayPreference('CurrentSurroundings.mode','cloud',displayChoice('cloud','radar'))")&&
 component.includes("aria-pressed={mode==='cloud'}")&&component.includes("aria-pressed={mode==='radar'}")&&
 component.includes('radarOriginalForStep(catalog,now,radarStep,dwdArea)')&&
 component.includes('onChange={event=>setRadarStep(')&&component.includes("if(mode!=='radar')return"),
 'Persist cloud/radar mode; native radar 15-minute slider must not start observations while cloud mode is selected');
assert.ok(css.includes('current-surroundings-cloud-timeline')&&css.includes('min-height:44px')&&css.includes('grid-column:1/-1'),'Mobile timeline keeps the clock readable and touch targets accessible');
const quarter=valid*1000+15*60000;
const interpolated=extract(rows,places,quarter,at,true);
assert.ok(interpolated&&interpolated.temporalMethod==='linear');
assert.equal(interpolated.validTime,quarter);
assert.deepEqual(JSON.parse(JSON.stringify(interpolated.values)),{'Dorf:50.0:7.0':0.3,'Dorf:50.1:7.1':-3.2,'Dorf:50.2:7.2':4.6,'Dorf:50.3:7.3':13.1});
assert.deepEqual(JSON.parse(JSON.stringify(interpolated.sourceTimes)),[valid*1000,(valid+3600)*1000]);
assert.equal(extract(rows.map((r,i)=>i===0?{...r,hourly:{time:[valid,valid+3600],temperature_2m:[null,1]}}:r),places,quarter,at,true)?.available,3,'Absent original cloud/temperature endpoint is never silently 0');
const jumpRows=rows.map((r,i)=>i===0?{...r,hourly:{time:[valid,valid+3600],temperature_2m:[-5,20]}}:r);
assert.equal(extract(jumpRows,places,quarter,at,true)?.available,3,'A 25 C/h jump is not smoothed into a manufactured quarter-hour value');

// Legacy standalone interpolation utility is tested for other supported workflows, but the surroundings loader must never call it.
const blendCloud=cloudExports.interpolateVerifiedSurroundingsCloud;
const mkCloud=(time,cloud,weather,run=modelRun,model='icon-d2')=>({model,run,time,lats:[49,50],lons:[7,8],cloud,weather});
const originalA=mkCloud(new Date(modelNow).toISOString(),[20,null,10,90],[61,61,95,null]);
const originalB=mkCloud(new Date(modelNow+3600000).toISOString(),[40,80,90,10],[61,61,0,null]);
const quarterCloud=blendCloud(originalA,originalB,modelNow+15*60000);
assert.ok(quarterCloud&&quarterCloud.time===new Date(modelNow+15*60000).toISOString());
assert.equal(quarterCloud.cloud[0],25,'Gradual cloud coverage may be interpolated');
assert.equal(quarterCloud.cloud[1],null,'Unknown cloud stays unknown');
assert.equal(quarterCloud.cloud[2],10,'80 percentage-point abrupt cloud boundary stays on original, never smoothed');
assert.equal(quarterCloud.cloud[3],90,'Abrupt change without WMO code is not smoothed');
assert.equal(quarterCloud.weather[2],95,'Discrete thunderstorm WMO 4677 code remains from the nearest original');
assert.equal(blendCloud(originalA,{...originalB,run:new Date(modelNow+7200000).toISOString()},modelNow+15*60000),null,'Different run is not a blend');
assert.equal(blendCloud(originalA,{...originalB,model:'icon-eu'},modelNow+15*60000),null,'Different source model is not a blend');
assert.equal(blendCloud(originalA,{...originalB,lats:[49,50.1]},modelNow+15*60000),null,'Different grids are not blended');
assert.equal(blendCloud(originalA,{...originalB,time:new Date(modelNow+2*3600000).toISOString()},modelNow+15*60000),null,'No interpolation over a >1h gap');

const citySource=await read('src/surroundingsCitySelection.ts');
const cityJs=ts.transpileModule(citySource,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(cityJs.diagnostics?.length??0,0);
const cityExports={};
runInNewContext(cityJs.outputText,{exports:cityExports,Math,Number,Array,Object,String,Set,JSON},{timeout:1000});
const choose=cityExports.chooseSurroundingsCities,fromTiles=cityExports.citiesFromMapFeatures;
const bounds={west:5.66,east:8.46,south:50.15,north:51.45},center={lat:50.8,lon:7.06};
const cities=[
 {name:'Köln',lat:50.932,lon:6.948,population:1004000,origin:'natural-earth'},
 {name:'Bonn',lat:50.7205,lon:7.08,population:680543,origin:'natural-earth'},
 {name:'Düsseldorf',lat:51.2204,lon:6.78,population:1220000,origin:'natural-earth'},
 {name:'Koblenz',lat:50.3505,lon:7.6,population:312633,origin:'natural-earth'},
 {name:'Off-grid',lat:10,lon:10,population:1}
];
const chosen=choose(cities,center,bounds);
assert.ok(chosen.length>=2&&chosen.length<=4,'Selected named region should retain several genuine cities');
assert.ok(chosen.every(item=>cities.some(original=>original.name===item.name&&original.lat===item.lat&&original.lon===item.lon)));
assert.equal(choose([],center,bounds).length,0,'Missing cities are never reconstructed from raster corners');
assert.equal(choose(cities,center,{west:8,east:5,south:50,north:51}).length,0,'Invalid bounds fail closed');
const compact=choose(cities,center,bounds,4,{width:280,height:220});
assert.ok(compact.length>=1&&compact.length<=chosen.length,'Mobile layout reduces colliding labels without fabricating extra cities');
assert.equal(choose(cities,center,bounds,4,{width:150,height:120}).length,0,'Too narrow for a legible city plate is NoData rather than overlapping labels');
// Deterministic layout QA complements (but does not replace) real browser screenshot checks.
const mercator=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI;
for(const [width,height] of [[320,220],[390,235],[430,260],[834,285]]){
 const selected=choose(cities,center,bounds,4,{width,height});
 const top=mercator(bounds.north),bottom=mercator(bounds.south);
 const scale=Math.min((width-16)/(bounds.east-bounds.west),(height-16)/(top-bottom));
 const offsetX=(width-(bounds.east-bounds.west)*scale)/2,offsetY=(height-(top-bottom)*scale)/2;
 const projected=selected.map(city=>({
  x:offsetX+(city.lon-bounds.west)*scale,
  y:offsetY+(top-mercator(city.lat))*scale
 }));
 assert.ok(projected.length>=1&&projected.length<=4,`Georeferenced cities available at ${width}px`);
 for(const point of projected){
  assert.ok(point.x>=Math.min(70,width*.25)&&point.x<=width-Math.min(70,width*.25),`Label clipping horizontally at ${width}px`);
  assert.ok(point.y>=24&&point.y<=height-24,`Label clipping vertically at ${width}px`);
 }
 for(let i=0;i<projected.length;i++)for(let j=i+1;j<projected.length;j++){
  assert.ok(Math.abs(projected[i].x-projected[j].x)>=140||Math.abs(projected[i].y-projected[j].y)>=52,`Colliding city labels at ${width}px`);
 }
}
const nearDuplicates=[
 {name:'A',lat:50.97,lon:6.80,population:450000,origin:'natural-earth'},
 {name:'B',lat:50.972,lon:6.81,population:400000,origin:'natural-earth'}
];
assert.equal(choose(nearDuplicates,center,bounds,4,{width:280,height:200}).length,1,'Nearly coincident city labels cannot overlap on phones');
const vector=fromTiles([
 {geometry:{type:'Point',coordinates:[11,47.1]},properties:{class:'town',name:'Ötztal',rank:7}},
 {geometry:{type:'Point',coordinates:[11,47.1]},properties:{class:'town',name:'Ötztal',rank:7}},
 {geometry:{type:'Point',coordinates:[11.1,47.1]},properties:{class:'hamlet',name:'Not a city'}}
]);
assert.equal(vector.length,1,'Duplicated vector tile features cannot become duplicate map labels');
assert.equal(choose(vector,{lat:46.97,lon:11},{west:9.6,east:12.4,south:46.32,north:47.62})[0]?.name,'Ötztal');
assert.ok(component.includes('<MapFitBounds south={south} west={west} north={north} east={east} padding={8} maxZoom={7}/>'),'MapLibre fitBounds must provide a finite maxZoom to prevent an invalid NaN camera');

// MID-Karten 1.7: same PseudoSat/SigWx canvas as the canonical map, compact source truth and 15-min fallback.
const sharedMapCloud=await read('src/CloudSignificantWeather.tsx');
assert.ok(sharedMapCloud.includes('cloudWeatherRaster(data,mode)')&&cloudSource.includes("cloudWeatherRaster(data,'pseudo')"),
 'Detail map and surroundings must consume the same canonical cloud/SigWx renderer.');
assert.ok(sharedMapCloud.includes('resampling="nearest"')&&component.includes('resampling="nearest" zIndex={270}'),
 'No visually different interpolation filter between model map and surroundings image.');
const statusStart=component.indexOf('<div role="status" aria-live="polite" className="current-surroundings-data-status">');
const statusEnd=component.indexOf('<details className="current-surroundings-sources">',statusStart);
assert.ok(statusStart>=0&&statusEnd>statusStart,'One compact, live-annotated weather-image status must exist.');
const shortStatus=component.slice(statusStart,statusEnd);
assert.ok(shortStatus.includes('PseudoSat + SigWx')&&shortStatus.includes('Gültig ')&&shortStatus.includes('INIT ')&&shortStatus.includes('keine Beobachtung'),
 'Compact status identifies model image, source validity, initialization and non-observation.');
assert.ok(!shortStatus.includes('Wolken aus Originalterminen')&&!shortStatus.includes('Bildtermin'),
 'Detailed temporal algorithm and duplicate image terminology must not flood the compact status.');
assert.ok(!component.includes("cloudForecast.image.temporalMethod==='cloud-linear'")&&
 cloudSource.includes('if(Date.parse(ref.time)!==now)continue;')&&
 !cloudSource.slice(cloudSource.indexOf('export async function loadVerifiedSurroundingsCloud('),cloudSource.indexOf('export function useSurroundingsCloudImage(')).includes('interpolateVerifiedSurroundingsCloud('),
 'Surroundings no longer invents cloud/WW 15-minute frames from hourly neighbors; only exact source times are admitted.');
assert.ok(shortStatus.includes("cloudForecast.image&&cloudPaintStatus==='ready'")&&cloudSource.includes('matchesSurroundingsCloudRequest(result.image,lat,lon,target)')&&component.includes('cloudImageRef.current===image'),
 'A stale or not-yet-painted frame never supplies the visible time or weather status for a new selection.');
assert.ok(shortStatus.includes('cloudForecast.loading&&<small>')&&shortStatus.includes('cloudForecast.unavailable&&<small>'),
 'Refresh/failure states remain explicit without blanking the verified prior frame.');
assert.ok(css.includes('.current-surroundings-data-status>strong')&&css.includes('overflow-wrap:anywhere'),
 '320px and Dynamic Type must wrap compact metadata without obstructing the map.');

// Native IR10.8 source must remain offline/read-only until an independently calibrated
// channel identity and real GRIB/bitmap/georeferencing evidence exist.
const irFixtureResult=execFileSync('python3',[
 '-m','unittest','discover','-s','tools/ruc','-p','test_ir108_original_probe.py'
],{cwd:fileURLToPath(new URL('../',import.meta.url)),encoding:'utf8',timeout:15000});
assert.equal(typeof irFixtureResult,'string');
console.log('MID: native IR10.8 metadata, 10-frame UTC cadence, digest and fail-closed shadow QA passed.');

console.log('MID: georeferenced city temperatures, shared basemap and NoData/pixel-collision contracts passed.');

// Actual React effects and retry interleavings, with controlled index/field boundaries.
execFileSync(process.execPath,[fileURLToPath(new URL('./qa/verify-surroundings-frame-retry-browser.mjs',import.meta.url))],{cwd:fileURLToPath(root),stdio:'inherit',timeout:120000});
