import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const temp=mkdtempSync(path.resolve('.mid-cloud-weather-'));
try{
 await build({entryPoints:['src/cloudWeatherData.ts','src/cloudWeatherExport.ts','src/nativeSynopticFields.ts'],outdir:temp,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent',define:{'import.meta.env':'{}'}});
 const m=await import(pathToFileURL(path.join(temp,'cloudWeatherData.js'))),exp=await import(pathToFileURL(path.join(temp,'cloudWeatherExport.js'))),native=await import(pathToFileURL(path.join(temp,'nativeSynopticFields.js')));
 const producer=readFileSync('tools/ruc/prepare_ruc_pages.py','utf8').match(/OPTIONAL_D2_CLOUD_HOURS=frozenset\(\(([^)]*)\)\)/);assert.ok(producer);assert.deepEqual([...native.OPTIONAL_D2_CLOUD_HOURS],producer[1].split(',').map(Number),'Publisher and client must retain the same optional-hour contract');
 // Actual SHA-bound public manifest that triggered the user's catalogue failure.
 const fixture=readFileSync('scripts/fixtures/synoptic/index-20261014T1600.json');
 const {createHash}=await import('node:crypto'),hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 const fixtureKey=bytes=>`runs/2026-10-14T1600__synoptic_${hash(bytes).slice(0,16)}/synoptic-fields/index.json`;
 const originalFetch=globalThis.fetch,originalNow=Date.now;
 async function catalogue(bytes=fixture,badHash=false){
  globalThis.fetch=async input=>String(input).includes('latest.json')?Response.json({schema:'mid.dwd.ruc.grid.v2',synopticFields:{key:badHash?fixtureKey(bytes).replace(hash(bytes).slice(0,16),'0'.repeat(16)):fixtureKey(bytes)}}):new Response(bytes);
  return native.loadSynopticIndex(new AbortController().signal);
 }
 try{
  Date.now=()=>Date.parse('2026-10-14T17:00:00Z');
  const published=await catalogue();
  assert.deepEqual(Object.keys(published.index.models).sort(),['gfs','icon','icon-d2','icon-eu','ifs']);
  for(const h of [13,14,16,17])assert.ok(published.index.models['icon-d2'].cloudWeatherFrames.some(f=>f.hour===h),'Valid published optional D2 hours must not reject every model');
  for(const h of [13,14,16,17])for(const id of ['icon-eu','icon']){
   const bad=JSON.parse(fixture);const frame=bad.models[id].cloudWeatherFrames[0];frame.hour=h;frame.time=new Date(Date.parse(bad.models[id].run)+h*3600000).toISOString();frame.file=`${id}-cw-${String(h).padStart(3,'0')}.bin`;
   await assert.rejects(()=>catalogue(Buffer.from(JSON.stringify(bad))),/Wolken-\/Wettertermine/,'D2-only additions must not silently expand other models');
  }
  for(const patch of [{hour:19},{hour:60},{hour:13.5},{time:'2026-10-14T00:00:00Z'},{bytes:12000001},{decodedBytes:12000001},{sha256:'invalid'},{file:'../field.bin'},{encoding:'plain-json'}]){
   const bad=JSON.parse(fixture);const changed=bad.models['icon-d2'].cloudWeatherFrames.find(f=>f.hour===13);Object.assign(changed,patch);if(patch.hour!==undefined){changed.time=new Date(Date.parse(bad.models['icon-d2'].run)+patch.hour*3600000).toISOString();changed.file=`icon-d2-cw-${String(patch.hour).padStart(3,'0')}.bin`;}
   await assert.rejects(()=>catalogue(Buffer.from(JSON.stringify(bad))),/Wolken-\/Wettertermine/);
  }
  await assert.rejects(()=>catalogue(fixture,true),/Prüfsumme/);
 }finally{globalThis.fetch=originalFetch;Date.now=originalNow}
 const run=new Date(Math.floor(Date.now()/3600000)*3600000).toISOString(),time=new Date(Date.parse(run)+3*3600000).toISOString();
 const cloud={kind:'cloud',run,time,scale:.1,lats:[47,48],lons:[6,7],values:[0,1000,NaN,500]},weather={...cloud,kind:'sigwx',values:[0,610,NaN,860]};
 const pairedTimes=m.pairedNativeCloudWeatherTimes({products:{cloud:{frames:[{time},{time:run}]},sigwx:{frames:[{time}]}}});
 assert.deepEqual(pairedTimes,[time],'Native cloud/WW availability is the exact intersection, not a single upstream list');
 assert.deepEqual(m.pairedNativeCloudWeatherTimes({products:{cloud:{frames:[{time}]},sigwx:{frames:[]}}}),[]);
 const pair=m.nativeCloudWeatherPair(cloud,weather);assert.deepEqual(pair.cloud,[0,100,null,50]);assert.deepEqual(pair.weather,[0,61,null,86]);assert.deepEqual(m.cloudWeatherAt(pair,47,6),{cloud:0,weather:0});assert.deepEqual(m.cloudWeatherAt(pair,48,6),{cloud:null,weather:null});assert.equal(m.cloudWeatherAt(pair,46,6),null);
 // Compare the actual shared renderer against the original per-pixel geometry
 // and canonical point/palette routines. Only the DOM canvas is simulated.
 const originalDocument=globalThis.document;
 function mockRaster(data){
  let image;
  globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:value=>{image=value.data}
  }),toDataURL:()=> 'data:image/png;base64,fixture'})};
  assert.equal(m.cloudWeatherRaster(data),'data:image/png;base64,fixture');
  assert.ok(image instanceof Uint8ClampedArray);
  return image;
 }
 // Frozen pre-optimization compositing arithmetic. Do not use the new
 // cloudWeatherPixel implementation as its own color oracle.
 function previousPixel(cloud,weather){
  const style=typeof weather==='number'&&Number.isInteger(weather)?m.SIGNIFICANT_WEATHER_STYLES.find(s=>s.codes.includes(weather)):undefined;
  const cover=cloud===null||!Number.isFinite(cloud)?null:Math.max(0,Math.min(100,cloud));
  if(!style&&(cover===null||cover===0))return [0,0,0,0];
  const baseAlpha=cover===null?0:Math.round(2.15*cover);
  const shade=cover===null?231:Math.round(227+cover*.21);
  const base=[shade,Math.min(255,shade+3),Math.min(255,shade+7)];
  if(!style)return [base[0],base[1],base[2],baseAlpha];
  const rgb=[1,3,5].map(j=>parseInt(style.color.slice(j,j+2),16));
  const phenomenonAlpha=style.codes.some(code=>code>=40&&code<=49)?200:231;
  const a=phenomenonAlpha/255,b=baseAlpha/255,total=a+b*(1-a);
  const mixed=rgb.map((v,j)=>Math.round((v*a+base[j]*b*(1-a))/total));
  return [mixed[0],mixed[1],mixed[2],Math.round(total*255)];
 }
 const weatherCases=[...Array.from({length:100},(_,i)=>i),null,undefined,NaN,Infinity,-1,100,255,61.5];
 const cloudCases=[...Array.from({length:1001},(_,i)=>i/10),null,undefined,NaN,Infinity,-Infinity,-.1,100.1,.5,50.25,99.999];
 let checkedPairs=0;
 for(const cover of cloudCases)for(const weather of weatherCases){
  assert.deepEqual(m.cloudWeatherPixel(cover,weather),previousPixel(cover,weather),'Point color parity '+cover+'/'+weather);
  checkedPairs++;
 }
 assert.equal(checkedPairs,109188);
 const mercator=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
 function previousRaster(data){
  const width=Math.min(1600,data.lons.length),height=Math.min(1600,data.lats.length);
  const bytes=new Uint8ClampedArray(width*height*4),north=mercator(data.lats.at(-1)),south=mercator(data.lats[0]);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const lat=(2*Math.atan(Math.exp(north-(y+.5)/height*(north-south)))-Math.PI/2)*180/Math.PI;
   const lon=data.lons[0]+(x+.5)/width*(data.lons.at(-1)-data.lons[0]),point=m.cloudWeatherAt(data,lat,lon);
   if(point)bytes.set(previousPixel(point.cloud,point.weather),(y*width+x)*4);
  }
  return bytes;
 }
 const cloudClasses=cloudCases;
 let checkedPixels=0;
 try{
  for(const g of [{w:2,h:2,lat:47,lon:6,dy:1,dx:1},{w:256,h:128,lat:29.5,lon:-23.5,dy:.3,dx:.3},
   {w:1601,h:17,lat:49,lon:-15,dy:.25,dx:.04},{w:17,h:1601,lat:-80,lon:6,dy:.1,dx:.5},
   {w:180,h:210,lat:65,lon:-40,dy:.1,dx:.3}]){
   const n=g.w*g.h,data={...pair,lats:Array.from({length:g.h},(_,i)=>g.lat+i*g.dy),
    lons:Array.from({length:g.w},(_,i)=>g.lon+i*g.dx),cloud:Array.from({length:n},(_,i)=>cloudClasses[i%cloudClasses.length]),
    weather:Array.from({length:n},(_,i)=>weatherCases[i%weatherCases.length])};
   const actual=mockRaster(data),old=previousRaster(data);
   assert.deepEqual(actual,old,'Every RGBA channel, including NoData, clear and WMO categories, must remain bit-identical');
   checkedPixels+=actual.length/4;
  }
  // A new synchronous raster must observe current style definitions, including
  // first-match precedence and a category outside the established 0–99 range.
  const mutation={label:'synthetic duplicate',color:'#123456',codes:[61,100]};
  const data={...pair,cloud:[25,50,100,null],weather:[61,61,61,100]};
  m.SIGNIFICANT_WEATHER_STYLES.unshift(mutation);
  try{assert.deepEqual(mockRaster(data),previousRaster(data));checkedPixels+=4}
  finally{assert.equal(m.SIGNIFICANT_WEATHER_STYLES.shift(),mutation)}
  assert.deepEqual(mockRaster(data),previousRaster(data),'No stale cross-raster palette cache');
  checkedPixels+=4;
 }finally{if(originalDocument===undefined)delete globalThis.document;else globalThis.document=originalDocument}
 assert.equal(checkedPixels,124980);
 console.log('Shared Cloud/SigWx renderer: '+checkedPixels+' exact RGBA raster pixels and '+checkedPairs+' point-color pairs; frozen compositing oracle, palette precedence and geometry preserved (synthetic canvas).');
 const nextRun={...pair,run:new Date(Date.parse(run)+6*3600000).toISOString()};assert.equal(m.retainSameModelCloudWeatherFrame(pair,'icon-d2'),pair);assert.equal(m.retainSameModelCloudWeatherFrame(nextRun,'icon-d2'),nextRun,'A prior same-model frame remains eligible during a run change');assert.equal(m.retainSameModelCloudWeatherFrame(pair,'icon-eu'),null,'Frames from a different model must never bridge');
 for(const patch of [{run:'2026-01-01T00:00:00Z'},{time:run},{lats:[46,48]},{lons:[6,8]},{kind:'pressure'}])assert.throws(()=>m.nativeCloudWeatherPair(cloud,{...weather,...patch}));
 assert.equal(m.significantWeatherStyle(null),undefined);assert.equal(m.significantWeatherStyle(61.5),undefined);assert.equal(m.significantWeatherStyle(61).color,'#39ed24');assert.match(m.significantWeatherStyle(36).label,/Schneetreiben/);for(const code of [57,59,67,69,81,84,86])assert.match(m.significantWeatherStyle(code).label,/mäßig.*stark/);
 assert.doesNotMatch(m.significantWeatherStyle(91).label,/Gewitter ·/);assert.match(m.cloudWeatherDescription(null),/nicht verfügbar/);const codes=m.SIGNIFICANT_WEATHER_STYLES.flatMap(s=>s.codes);assert.equal(codes.length,new Set(codes).size);
 const meta=[{layer:m.GDPS_CLOUD_LAYER,times:[run,time],referenceTimes:[run],styles:[{name:'CLOUD',rendering:'fill'}]},{layer:m.GDPS_WEATHER_LAYER,times:[time],referenceTimes:[run],styles:[{name:'INSTPRECIPITATIONTYPE',rendering:'fill'}]}];
 assert.deepEqual(m.gdpsCloudWeatherPlan(meta,Date.parse(time)),{run,time,times:[time]});assert.equal(m.gdpsCloudWeatherPlan([meta[0]],Date.parse(time)),null);assert.equal(m.gdpsCloudWeatherPlan([meta[0],{...meta[1],referenceTimes:['2026-01-01T00:00:00Z']}],Date.parse(time)),null);assert.equal(m.gdpsCloudWeatherPlan([meta[0],{...meta[1],times:[]}],Date.parse(time)),null);assert.equal(m.gdpsCloudWeatherPlan([meta[0],{...meta[1],styles:[{name:'made-up',rendering:'fill'}]}],Date.parse(time)),null);
 assert.deepEqual(m.cloudWeatherSources({products:{cloud:{frames:[{time}]},sigwx:{frames:[{time}]}}},{models:{'icon-eu':{label:'DWD ICON-EU',frames:[{time,cloudWeather:true}]},icon:{label:'DWD ICON',frames:[{time}]}}}).map(s=>s.id),['icon-d2','icon-eu','gdps']);
 const axis=Array.from({length:12},(_,i)=>47+i*.5),lon=Array.from({length:12},(_,i)=>6+i*.5),fc={type:'FeatureCollection',features:[]},model={run,resolutionKm:14},ref={time,cloudWeather:true},cw={cloudUnit:'%',weatherUnit:'WMO 4677',cloudScale:.1,cloud:Array(144).fill(500),weather:Array(144).fill(61)},field={schema:'mid.synoptic.field.v1',model:'icon-eu',run,time,resolutionKm:14,unit:'°C',scale:.1,lats:axis,lons:lon,thetae:Array(144).fill(420),height:fc,pressure:fc,humidity:fc,wind:[],cloudWeather:cw};
 assert.equal(native.validateSynopticField(field,'icon-eu',model,ref),field);assert.equal(m.synopticCloudWeather(field).cloud[0],50);
 for(const patch of [{cloudUnit:'1'},{weatherUnit:'inferred'},{cloudScale:1},{cloud:[1]},{weather:Array(144).fill(61.5)},{cloud:Array(144).fill(1001)}])assert.throws(()=>native.validateSynopticField({...field,cloudWeather:{...cw,...patch}},'icon-eu',model,ref));assert.throws(()=>native.validateSynopticField({...field,cloudWeather:undefined},'icon-eu',model,ref));
 const svg=exp.cloudWeatherSvg(pair,'data:image/png;base64,AA',[{name:'A&B',latitude:47,longitude:6},{name:'Missing',latitude:48,longitude:6}]);assert.match(svg,/A&amp;B/);assert.match(svg,/0 % Wolken/);assert.match(svg,/Wetter nicht verfügbar/);assert.match(svg,/Schneeschauer/);assert.match(svg,/gleicher|Gleicher/);
 const worker=readFileSync('worker-src/20-composite-models.js','utf8');assert.ok(worker.includes("PrecipType-Instant',{forecast:true,categorical:true"));assert.ok(worker.includes("?.categorical)?'false':'true'"));
 const d2CloudPipeline=readFileSync('tools/ruc/build_cloud_weather_fields.py','utf8');
 assert.match(d2CloudPipeline,/OPTIONAL_D2_CLOUD_HOURS=\(13,14,16,17\)/,'D2 hourly expansion must be optional');
 assert.match(d2CloudPipeline,/return CLOUD_HOURS\+OPTIONAL_D2_CLOUD_HOURS/,'Established D2 fields must be downloaded before any optional extra hours');
 const pagesBudget=readFileSync('tools/ruc/prepare_ruc_pages.py','utf8');
 assert.match(pagesBudget,/OPTIONAL_D2_HEADROOM_RESERVE=256_000/,'Optional D2 must reserve real headroom');
 assert.match(pagesBudget,/if synoptic_size\(\)\+OPTIONAL_D2_HEADROOM_RESERVE>available/,'New D2 hours cannot displace existing published objects');
 assert.match(d2CloudPipeline,/if model=='icon-d2':/,'Extra D2 candidates must be an explicit model-only branch');
 const composite=readFileSync('src/RadarPanel.tsx','utf8'),modelReferences=readFileSync('src/ModelMapContextOverlay.tsx','utf8'),modelMap=readFileSync('src/WeatherMapsPanel.tsx','utf8'),nativeMap=readFileSync('src/NativeModelMap.tsx','utf8'),layers=readFileSync('src/CloudSignificantWeather.tsx','utf8'),ordering=readFileSync('src/MapLibreCore.tsx','utf8');
 assert.match(composite,/compositeReferenceLayers\(mapOverlayOpacity\/100,referenceSettings\)\} zIndex=\{790\}/,'Country/place reference must be above filled model maps');
 assert.match(layers,/pairedNativeCloudWeatherTimes\(native\?\.index\?\?null\)/,'Absent independent D2 cloud/WW hour must consider a valid native pair');
 // The old ref-array literal was replaced by the full transport identity; preserve source precedence and paired-field admission.
 assert.match(layers,/useNativePair=modelId==='icon-d2'&&!selectedIndependentFrame&&pairedNativeTimes\.includes\(time\?\?''\)/,'Independent field remains preferred; a missing hour may use an actually paired native field');
 assert.match(layers,/if\(selectedIndependentFrame&&separateModel&&synoptic\)return loadCloudWeatherField\(/,'The independent field is loaded first');
 assert.match(layers,/native&&cloudRef&&weatherRef\?JSON\.stringify\(\[nativeFrameIdentity\(native\.index,cloudRef,'cloud'\),nativeFrameIdentity\(native\.index,weatherRef,'sigwx'\)\]\)/,'Both native field identities must be present in the selected key');
 assert.match(layers,/if\(!cloudRef\|\|!weatherRef\)return null;const \[cloud,weather\]=await Promise\.all\(/,'No single-field fallback is admitted');
 assert.match(layers,/if\(useNativePair&&native\)/,'No fallback to an unpaired or incompatible native term');
 assert.match(layers,/zIndex=\{role==='cloud'\?300:305\}/,'Cloud/weather WMS fills stay beneath reference layers');
 assert.ok(layers.includes('state.data&&state.data.model===state.modelId&&state.raster?<ImageQuadLayer'),'Only the validated frame for the selected model is rendered');
 assert.ok(layers.includes('opacity={opacity/100} zIndex={300}'),'Raster fills stay beneath geography');
 assert.ok(layers.includes('retainSameModelCloudWeatherFrame(previous,modelId)'),'The previous same-model frame remains visible while a new model run loads');
 assert.ok(layers.includes('id={`cloud-weather-${state.modelId}-${state.mode}`}'),'Cloud renderer identity must survive timestep and run changes');
 assert.doesNotMatch(layers,/state\.data\.run===state\.run/,'A fully validated prior run remains rendered during a same-model transition');
 const unified=readFileSync('src/UnifiedWeatherMap.tsx','utf8');assert.match(unified,/const forecastRun=isCloudWeather\?cloudWeather\.displayedRun/,'Displayed lead time must remain bound to the actually rendered image, not the pending data');
 assert.ok(layers.includes('onReady={()=>state.markDisplayed(state.data!)}'),'Only a fully rendered crossfade may advance the visible model time');
 assert.ok(layers.includes('frameKey={`${state.data.model}:${state.data.run}:${state.data.time}:${state.mode}:${state.nativeDataKey}`}'),'Actual verified image identity, not the pending selection, controls frame promotion');
 assert.ok(layers.includes('dataContexts.current.set(value,key);cache.current.set(key,value)'),'Only loaded, validated data gets the transport identity');
 assert.ok(layers.includes('nativeDataKey===context')&&layers.includes('dataContexts.current.get(value)!==context'),'A same-term stale digest cannot become ready or acknowledge a new frame');
 assert.ok(unified.includes('isCloudWeather&&cloudWeather.nativeDataCurrent')&&unified.includes('cloudData.time,cloudWeather.nativeDataKey,revision'),'Unified presentation, probe and export require the exact verified field generation');
 assert.ok(layers.includes('data===displayedNative'),'Data-ready is not the same as fully rendered image-ready');
 assert.ok(layers.includes('gdpsFrames.flatMap'),'Both GDPS components retain their previous complete plan while loading');
 assert.doesNotMatch(layers,/id=\{`cloud-weather-\$\{state.context\}-\$\{state.mode\}`\}/,'Time-specific image identity must not erase the crossfade buffer');
 assert.match(ordering,/sort\(\(a,b\)=>a\[1\]-b\[1\]\)/,'MapLibre order must follow numerical layer priorities');
 assert.match(modelMap,/<ModelMapContextOverlay\/>/,'DWD model maps must use their local geography');
 assert.match(nativeMap,/<ModelMapContextOverlay\/>/,'Native model maps must use their local geography');
 assert.match(modelReferences,/MODEL_MAP_REFERENCE_PRIORITY=790/,'Model geographic line layers above all meteorological raster layers');
 assert.match(modelReferences,/GeoJsonLayers id="model-map-reference-geography"/,'Model borders use MapLibre vector layers rather than only a canvas');
 assert.match(modelReferences,/id:'country-halo'/,'Country borders have a contrasting outline');
 assert.match(modelReferences,/id:'country-detail'/,'Country borders have an inner line');
 assert.match(modelReferences,/zIndex=\{800\}/,'Model location labels remain above weather fills');

 assert.match(d2CloudPipeline,/if np.mean\(np.isfinite\(fields\['clct'\]\)&np.isfinite\(fields\['ww'\]\)\)<\.4/,'Never publish a partially paired grid below the quality threshold');
 console.log('Combined cloud/weather: strict cycle/time/grid pairs, unknown preservation, WMO intensity bounds, D2 storage-limit guard, same-cycle GDPS capability intersection and shared exports passed.');
 assert.deepEqual(m.gdpsCloudWeatherCatalog(meta),{run,times:[time]});assert.equal(m.gdpsCloudWeatherPlan(meta,Date.parse(time)+12*3600000),null);assert.deepEqual(m.gdpsCloudWeatherCatalog(meta).times,[time]);
 const independent={schema:'mid.cloud-weather.field.v1',model:'icon-eu',run,time,resolutionKm:14,lats:axis,lons:lon,...cw};assert.equal(m.validateCloudWeatherField(independent,'icon-eu',model,ref).cloud[0],50);
 for(const patch of [{run:time},{time:run},{model:'gfs'},{cloudUnit:'1'},{weather:Array(144).fill(61.5)},{cloud:Array(144).fill(null)},{lats:[47,48]}])assert.throws(()=>m.validateCloudWeatherField({...independent,...patch},'icon-eu',model,ref));
 assert.deepEqual(m.cloudWeatherSources(null,{models:Object.fromEntries(['icon-d2','icon-eu','icon'].map(id=>[id,{label:id,frames:[],cloudWeatherFrames:[{time}]}]))}).map(s=>s.id),['icon-d2','icon-eu','icon','gdps']);
}finally{rmSync(temp,{recursive:true,force:true});}
