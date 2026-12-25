import {operaCleanupFixturePlugin,verifySurroundingsOperaCleanup} from './lib/surroundingsOperaCleanupFixture.mjs';
import {synopticBrowserFixtureHours} from './lib/synopticBrowserFixtureHours.mjs';
import {mapBrowserFixtureClockOffset,installMapBrowserFixtureClock} from './lib/mapBrowserFixtureClock.mjs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {appendFile,writeFile} from 'node:fs/promises';
import {installMapBrowserProbe,snapshotMapBrowserProbe} from './lib/mapBrowserPerformanceProbe.mjs';
import {summarizePhases} from './lib/mapBaselineStatistics.mjs';
import {mapBrowserMemoryProbe,mapBrowserSingleChecks,mapBrowserCases,mapBrowserCaseConcurrency,mapBrowserSurroundingsCases} from './map-browser-shards.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {dirname,join} from 'node:path';
import {realpathSync,readFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
const screenshotRoot=mkdtempSync(join(tmpdir(),'mid-map-evidence-'));
import {profileMapCycles} from './lib/mapMemoryProfile.mjs';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
const require=createRequire(import.meta.url),cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim()),pw=require(join(dirname(dirname(cli)),'playwright'));
const seasonalDraftPilot=process.env.GITHUB_ACTIONS!=='true'&&Boolean(process.env.MID_MAP_QA_PILOT_CASE);
const seasonalDraftKeys=seasonalDraftPilot?process.env.MID_MAP_QA_PILOT_CASE.split(','):[];
const seasonalDraftAllowed=new Map(mapBrowserCases().map(row=>[`${row.width}/${row.theme}/${row.design}`,row]));
if(seasonalDraftPilot&&(seasonalDraftKeys.length<1||seasonalDraftKeys.length>4||
  new Set(seasonalDraftKeys).size!==seasonalDraftKeys.length||
  !seasonalDraftKeys.includes('390/light/next')||
  seasonalDraftKeys.some(key=>!seasonalDraftAllowed.has(key))))
 throw Error('Seasonal read-only Chrome pilot requires 1-4 distinct canonical map cases including 390/light/next');
// The Draft-only browser probe runs on ubuntu-latest (currently Ubuntu 26.04):
// pinned Playwright 1.56.1 cannot install its bundled Chromium there.
// Use the GitHub runner's already-installed stable Chrome for this narrow probe.
// The mandatory Source-Gate retains its pinned Chromium installation on ubuntu-24.04.
if(process.env.GITHUB_ACTIONS==='true')execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
process.env.VITE_WORKER_SAME_ORIGIN_PATH='/__qa-worker';
// This controlled fixture must never fall through to a CI-configured production
// worker after an intentionally held/failed local response. Product failover is
// unchanged and is covered by its separate worker-client contracts.
for(const key of ['VITE_METAR_PROXY_URL','VITE_ALERT_PROXY_URL','VITE_RADAR_PROXY_URL','VITE_WORKER_FALLBACK_URLS'])process.env[key]='';
const server=await createServer({cacheDir:join(process.cwd(),'node_modules/.vite-mid-map-qa'),server:{host:'127.0.0.1',port:0,watch:null,hmr:false},plugins:[operaCleanupFixturePlugin(),{name:'mid-real-map-qa',configureServer(vite){vite.middlewares.use('/__map-qa',async(req,res)=>{res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/__map-qa',`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:12px;font:14px system-ui;background:#edf2f5;color:#152b40}button,select,input{font:inherit}*{box-sizing:border-box}#root{max-width:1400px;margin:auto}</style></head><body><div id="root"></div><script type="module" src="/scripts/fixtures/unified-map-browser.tsx"></script></body></html>`))})}}]});await server.listen();
const address=server.httpServer.address(),base=`http://127.0.0.1:${address.port}`;
const launchBrowser=()=>pw.chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:seasonalDraftPilot?{channel:'chrome'}:{}),headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let browser=await launchBrowser();
// A closed page/context does not retire Chromium's shared software-GPU process.
// Retire that process between the existing bounded case batches so later desktop
// cases cannot inherit renderer history. Keep every case, assertion and deadline.
async function freshBrowserBatch(){
 await browser.close();
 browser=await launchBrowser();
 console.log('MID_MAP_BROWSER_BATCH fresh pinned Chromium; unchanged case concurrency');
}
const hour=3600000,runMs=Math.floor(Date.now()/hour)*hour-hour,run=new Date(runMs).toISOString(),observedTime=new Date(runMs+hour-17*60000).toISOString(),lats=[47,49.05,51.1,53.15,55.2],lons=[5.5,8.025,10.55,13.075,15.6],products={},objects=new Map(),units={temperature:'°C',pressure:'hPa',wind:'km/h',gust:'km/h',cloud:'%',thetae:'K',sigwx:'WMO',precipitation:'mm/1 h'};
for(const [kind,unit]of Object.entries(units)){products[kind]={unit,frames:[]};for(const h of [1,2,3,4,5,6,12,24,48]){const value=kind==='pressure'?10150:kind==='thetae'?3100:kind==='sigwx'?610:kind==='precipitation'?10:150,payload=JSON.stringify({schema:'mid.icon-d2.field.v1',run,time:new Date(runMs+h*hour).toISOString(),kind,unit,scale:.1,lats,lons,values:Array(25).fill(value),centers:kind==='pressure'?[{type:'H',lat:51,lon:10,value:1024,prominence:4}]:[],isobars:kind==='pressure'?[{level:1016,paths:[[[49,6],[51,10]],[[51,10],[53,15]]]}]:[]}),file=`${kind}-${String(h).padStart(3,'0')}.json`;objects.set(file,payload);products[kind].frames.push({hour:h,time:new Date(runMs+h*hour).toISOString(),file,bytes:Buffer.byteLength(payload),sha256:createHash('sha256').update(payload).digest('hex'),intervalHours:kind==='gust'||kind==='precipitation'?1:0})}}
const rucProducts={},rucObjects=new Map();
for(const kind of ['temperature','pressure','wind','gust','cloud','precipitation']){rucProducts[kind]={unit:units[kind],frames:[]};for(let h=kind==='gust'||kind==='precipitation'?1:0;h<=27;h++){
 const time=new Date(runMs+h*hour).toISOString(),payload=Buffer.from(JSON.stringify({schema:'mid.ruc.map-field.v1',modelId:'icon-d2-ruc',sampling:'nearest-native-cell',run,time,kind,unit:units[kind],scale:.01,lats,lons,values:Array(25).fill(kind==='pressure'?101500:kind==='precipitation'?0:kind==='temperature'?2345:2500).map((v,i)=>i===0?null:v),centers:kind==='pressure'?[{type:'H',lat:51,lon:10,value:1024,prominence:4}]:[],isobars:kind==='pressure'?[{level:1016,paths:[[[49,6],[51,10]],[[51,10],[53,15]]]}]:[]})),wire=gzipSync(payload),file=`${kind}-${String(h).padStart(3,'0')}.bin`;
 rucObjects.set(file,wire);rucProducts[kind].frames.push({hour:h,time,file,bytes:wire.length,sha256:createHash('sha256').update(wire).digest('hex'),decodedBytes:payload.length,encoding:'gzip-json',intervalHours:kind==='gust'||kind==='precipitation'?1:0});
}}
const rucIndex=Buffer.from(JSON.stringify({schema:'mid.ruc.map-fields.v1',modelId:'icon-d2-ruc',sampling:'nearest-native-cell',maxNearestKm:5,sourceManifestSha256:'2'.repeat(64),run,products:rucProducts})),rucKey='runs/qa__rucmaps_1234567890123456/ruc-model-fields/index.json';
const sums=observed=>({schema:observed?'mid.radolan.observed.v1':'mid.icon-d2.totals.v1',...(observed?{kind:'observed'}:{}),run:new Date(observed?runMs+hour:runMs).toISOString(),generatedAt:new Date().toISOString(),source:'DWD',license:'CC BY 4.0',attribution:'DWD',grid:'QA full-grid fixture',scale:.1,lats,lons,frames:(observed?[1,6,12,24,48]:[6,12,24,48]).map(h=>({hours:h,validTo:new Date(observed?runMs+hour:runMs+h*hour).toISOString(),...(observed?{validFrom:new Date(runMs+hour-h*hour).toISOString()}:{}),maximum:2,values:Array(25).fill(20)}))});
const synopticModels={},synopticObjects=new Map(),synLats=Array.from({length:12},(_,i)=>47+i*.5),synLons=Array.from({length:12},(_,i)=>6+i*.5);
const fc=(level,coordinates)=>({type:'FeatureCollection',features:[{type:'Feature',properties:{level,label:String(level),spacingKm:level===1007?10:100},geometry:{type:'LineString',coordinates}}]});
for(const [id,label,resolutionKm] of [['icon-d2','DWD ICON-D2',2.2],['icon-eu','DWD ICON-EU',14],['icon','DWD ICON Global',28],['gfs','NOAA GFS',28],['ifs','ECMWF IFS',28]]){const frames=[];for(const h of synopticBrowserFixtureHours(id,runMs)){const time=new Date(runMs+h*hour).toISOString(),raw=Buffer.from(JSON.stringify({schema:'mid.synoptic.field.v1',model:id,run,time,resolutionKm,unit:'°C',scale:.1,lats:synLats,lons:synLons,thetae:Array(144).fill(360+Math.min(h*5,800)),centers:[{type:'H',lat:51,lon:10,value:1024,prominence:4}],height:fc(560,[[6,49],[8,50],[11,51]]),pressure:{type:'FeatureCollection',features:[1000,1005,1006,1007,1008,1010,1012,1016,1024].flatMap(p=>fc(p,[[6,50],[8,51],[11,52]]).features)},humidity:{type:'FeatureCollection',features:[...fc(60,[[7,49],[9,50],[11,51]]).features,...fc(80,[[7,50],[9,51],[11,52]]).features]},thetaContours:fc(36,[[7,49],[9,50],[11,51]]),wind:[[8,50,30,10],[8.5,50,20,0],[9,50,60,0]],...(id==='icon-eu'&&[0,3,6,12,24,48].includes(h)?{cloudWeather:{cloudUnit:'%',weatherUnit:'WMO 4677',cloudScale:.1,cloud:Array(144).fill(750),weather:Array(144).fill(61)}}:{})})),bytes=gzipSync(raw),file=`${id}-${String(h).padStart(3,'0')}.bin`;synopticObjects.set(file,bytes);frames.push({hour:h,time,file,encoding:'gzip-json',...(id==='icon-eu'&&[0,3,6,12,24,48].includes(h)?{cloudWeather:true}:{}),decodedBytes:raw.length,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})}synopticModels[id]={label,run,resolutionKm,license:'CC BY 4.0',frames}}
for(const id of ['icon-d2','icon-eu','icon']){const model=synopticModels[id];model.cloudWeatherFrames=[];for(const h of [...Array.from({length:13},(_,i)=>i),...(id==='icon-d2'?[13,14,16,17]:[]),15,18,21,24,30,36,42,48]){const time=new Date(runMs+h*hour).toISOString(),raw=Buffer.from(JSON.stringify({schema:'mid.cloud-weather.field.v1',model:id,run,time,resolutionKm:model.resolutionKm,lats:synLats,lons:synLons,cloudUnit:'%',weatherUnit:'WMO 4677',cloudScale:.1,cloud:Array(144).fill(id==='icon-d2'?150:750),weather:Array(144).fill(61)})),bytes=gzipSync(raw),file=`${id}-cw-${String(h).padStart(3,'0')}.bin`;synopticObjects.set(file,bytes);model.cloudWeatherFrames.push({hour:h,time,file,encoding:'gzip-json',decodedBytes:raw.length,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});}}
// ICON-EU / ICON Global surface maps without a DWD WMS layer. One cell is missing and must stay empty.
for(const [id,kinds] of [['icon-d2',['snowdepth','snowlimit']],['icon-eu',['wind','gust','precipitation','temperature','snowdepth','snowlimit']],['icon',['gust','precipitation','temperature','snowdepth']]]){const surface={};for(const kind of kinds){surface[kind]={unit:{snowdepth:'cm',snowlimit:'m'}[kind]??units[kind],frames:[]};for(const h of [1,2,3,4,5,6,12,24,48]){const time=new Date(runMs+h*hour).toISOString(),raw=Buffer.from(JSON.stringify({schema:'mid.icon.surface-field.v1',modelId:id,run,time,kind,unit:surface[kind].unit,scale:.1,sampling:'nearest-native-cell',lats:synLats,lons:synLons,values:Array.from({length:144},(_,i)=>i?(kind==='snowlimit'?6000+i*100:200+i*3):null),isobars:[]})),bytes=gzipSync(raw),file=`${id}-${kind}-${String(h).padStart(3,'0')}.bin`;synopticObjects.set(file,bytes);surface[kind].frames.push({hour:h,time,file,encoding:'gzip-json',decodedBytes:raw.length,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),intervalHours:kind==='gust'||kind==='precipitation'?1:0});}}synopticModels[id].surface=surface;}
// First no model has the complete overview, so the established field pair stands in. Later one model has it.
const pairIndex=Buffer.from(JSON.stringify({schema:'mid.synoptic.fields.v1',models:synopticModels})),pairKey=`runs/qa__synoptic_${createHash('sha256').update(pairIndex).digest('hex').slice(0,16)}/synoptic-fields/index.json`;
{const id='icon-eu',model=synopticModels[id];model.overviewFrames=[];for(const h of [1,2,3,4,5,6,12,24,48]){const time=new Date(runMs+h*hour).toISOString(),flat=value=>Array(144).fill(value),lines=level=>fc(level,[[7,49],[9,50],[11,51]]),raw=Buffer.from(JSON.stringify({schema:'mid.icon.overview.v1',model:id,run,time,intervalHours:1,sampling:'nearest-native-cell',units:{rate:'mm/h',temperature:'°C',cloud:'%',gust:'km/h',snowDepth:'cm',pressure:'hPa',thickness:'dam'},lats:synLats,lons:synLons,rate:Array.from({length:144},(_,i)=>i?i%4*7:null),phase:Array.from({length:144},(_,i)=>i?i%4:null),temperature:flat(-12),cloud:flat(70),gust:flat(66),snowDepth:flat(150),pressure:lines(1010),thickness:lines(540),centers:[]})),bytes=gzipSync(raw),file=`${id}-ov-${String(h).padStart(3,'0')}.bin`;synopticObjects.set(file,bytes);model.overviewFrames.push({hour:h,time,file,encoding:'gzip-json',decodedBytes:raw.length,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),intervalHours:1})}}
const synopticIndex=Buffer.from(JSON.stringify({schema:'mid.synoptic.fields.v1',models:synopticModels})),synopticKey=`runs/qa__synoptic_${createHash('sha256').update(synopticIndex).digest('hex').slice(0,16)}/synoptic-fields/index.json`;
// Separate immutable RUC sidecar, including all five synoptic and both cloud/WW components.
const rucCompositeFrames=[];
for(let h=0;h<=27;h++){
 const template=JSON.parse(gunzipSync(synopticObjects.get('icon-d2-000.bin'))),file=`icon-d2-ruc-${String(h).padStart(3,'0')}.bin`;
 const raw=Buffer.from(JSON.stringify({...template,model:'icon-d2-ruc',sampling:'nearest-native-cell',time:new Date(runMs+h*hour).toISOString(),cloudWeather:{cloudUnit:'%',weatherUnit:'WMO 4677',cloudScale:.1,cloud:Array(144).fill(750),weather:Array(144).fill(95)}})),bytes=gzipSync(raw);
 synopticObjects.set(file,bytes);rucCompositeFrames.push({hour:h,time:new Date(runMs+h*hour).toISOString(),file,encoding:'gzip-json',cloudWeather:true,bytes:bytes.length,decodedBytes:raw.length,sha256:createHash('sha256').update(bytes).digest('hex')});
}
const rucCompositeIndex=Buffer.from(JSON.stringify({schema:'mid.ruc.synoptic-fields.v1',modelId:'icon-d2-ruc',run,sampling:'nearest-native-cell',maxNearestKm:5,model:{label:'DWD ICON-D2-RUC',run,resolutionKm:2.2,license:'CC BY 4.0',frames:rucCompositeFrames}})),rucCompositeKey=`runs/qa__ruc_synoptic_${createHash('sha256').update(rucCompositeIndex).digest('hex').slice(0,16)}/ruc-synoptic-fields/index.json`;
const missingIconIndex=Buffer.from(JSON.stringify({schema:'mid.synoptic.fields.v1',models:Object.fromEntries(Object.entries(synopticModels).filter(([id])=>id!=='icon'))})),missingIconKey=`runs/qa__synoptic_${createHash('sha256').update(missingIconIndex).digest('hex').slice(0,16)}/synoptic-fields/index.json`;
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
let cases=0;
const perfRows=[];
const perfEnabled=process.env.GITHUB_ACTIONS==='true'||process.env.MID_MAP_PROFILE==='1';
async function verifyGroupedSelectors(page){
 const lists=await page.evaluate(()=>({
  modelFirst:document.querySelector('.unified-selection-mode button:last-child[aria-pressed="true"]')!==null,
  modelGroups:[...document.querySelectorAll('select[aria-label="Modell für Parameter"] optgroup')].map(g=>({
   label:g.label,models:[...g.querySelectorAll('option')].filter(o=>!o.disabled).map(o=>({id:o.value,text:(o.textContent||'').trim()})),
  })),
  groups:[...document.querySelectorAll('select[aria-label="Parameter-Layer"] optgroup')].map(g=>({
   label:g.label,options:[...g.querySelectorAll('option')].map(o=>o.textContent),
  })),
 }));
 const compare=new Intl.Collator('de-DE',{usage:'sort',sensitivity:'base',numeric:true}).compare;
 for(const group of lists.groups)assert.deepEqual(group.options,[...group.options].sort(compare),'parameters within '+group.label+' remain alphabetic');
 const knownFamily=['DWD · ICON','DWD · AICON','ECMWF · IFS','NOAA · GFS','ECCC · GDPS','DWD · Messdaten','DWD · Nowcasting','Weitere Modelle'];
 const ranks=lists.modelGroups.map(g=>knownFamily.indexOf(g.label));
 assert.ok(ranks.every(n=>n>=0),'every visible model grouped by a known family or explicit unknown');
 assert.deepEqual(ranks,[...ranks].sort((a,b)=>a-b),'visible model groups ordered by family, not by label');
 const flags={'icon-d2-ruc':'🇩🇪','icon-d2':'🇩🇪','icon-eu':'🇩🇪','icon':'🇩🇪','icon-eps':'🇩🇪',
  'aicon':'🇩🇪','radolan':'🇩🇪','observations':'🇩🇪','nowcastmix':'🇩🇪','ifs':'🇪🇺','gfs':'🇺🇸','gdps':'🇨🇦'};
 const seen=new Set();
 for(const group of lists.modelGroups){
  if(group.label==='DWD · ICON'){
   const spacing={'icon-d2-ruc':2.2,'icon-d2':2.2,'icon-eu':7,icon:28,'icon-eps':28};
   const sourceRanks=group.models.map(x=>spacing[x.id]);
   assert.ok(sourceRanks.every(Number.isFinite),'DWD ICON family has verified model identities');
   assert.deepEqual(sourceRanks,[...sourceRanks].sort((a,b)=>a-b),'ICON models are ordered from fine to coarse');
  }
  for(const model of group.models){
   assert.ok(!seen.has(model.id),'map selector does not duplicate source IDs');
   seen.add(model.id);
   if(flags[model.id])assert.ok(model.text.startsWith(flags[model.id]+' '),'country/EU flag precedes model name');
   if(lists.modelFirst){
    assert.doesNotMatch(model.text,/\d+(?:,\d+)?\s*(?:km Raster|° Kartenraster)/,'model-first multi-source choice must not claim one product grid');
   }else{
    if(model.id==='icon-eu')assert.ok(model.text.includes('0,0625° Kartenraster')||model.text.includes('km Raster'),'known ICON-EU parameter grid is explicitly identified');
    if(model.id==='icon'||model.id==='icon-eps')assert.ok(model.text.includes('0,25° Kartenraster')||model.text.includes('km Raster'),'known ICON field grid is distinguished from native resolution');
   }
  }
 }
}

async function waitForHeldSynoptic(pending){
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Synoptic successor never reached the held fixture request')),30000);pending.then(()=>{clearTimeout(timer);resolve()},error=>{clearTimeout(timer);reject(error)})});
}
async function verifyCase(width,theme,design='next',profileMemory=false){
 let memoryProfile=null,failGdps=false;
 const viewportRaceProbe=width===1440&&theme==='light'&&design==='classic'&&!profileMemory;
 let viewportReleased=false,metadataRequests=0;
 const timelineArrivalProbe=width===844&&theme==='dark'&&design==='classic'&&!profileMemory;
 const caseClockOffsetMs=mapBrowserFixtureClockOffset(runMs,Date.now());
 let releaseTimelineArrival;
 const timelineArrival=timelineArrivalProbe?new Promise(resolve=>{releaseTimelineArrival=resolve}):Promise.resolve();
 let timelineArrivalReleased=false;
 const caseStarted=performance.now(),perfPhases=[];let readyMs=null;
 console.log(`Map case start · ${width}px ${theme} ${design}`);let omitIcon=false,synopticMissing=false,heldSynoptic=null,releaseSynoptic=null,synopticReached=null,failSynoptic=false,holdCatalog=false,releaseCatalog=null,catalogBlocked=null;
 const context=await browser.newContext({viewport:{width,height:920},colorScheme:theme}),page=await context.newPage(),errors=[],requests=[];page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(45000);page.on('pageerror',e=>errors.push(e.message));page.on('console',async m=>{if(m.type()==='error'){if(m.text().includes('status of 502')&&m.location().url.includes('layers=GDPS_15km_PrecipType-Instant'))return;errors.push(m.text());console.error('Browser console',width,theme,m.location(),m.text());for(const arg of m.args())console.error(await arg.evaluate(value=>value instanceof Error?value.stack:String(value)).catch(()=>''))}});context.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')console.error('Browser request failed',width,theme,r.url(),r.failure())});page.on('request',r=>requests.push(r.url()));
 // Align every main case with the server fixtures, not the current host hour.
 // Date still advances; real timers/performance and the delayed-reindex probe stay intact.
 await page.addInitScript(installMapBrowserFixtureClock,caseClockOffsetMs);
 if(viewportRaceProbe)await page.addInitScript(()=>{window.__qaHoldInitialMoveEnd=true});
 // Each synthetic catalog pins actual bytes; later catalog refreshes keep
 // earlier content-addressed objects available to existing consumers.
 const totalsObjects=new Map();
 const catalogTotals=()=>{
  const pointers={},inventory=[];
  for(const observed of [false,true]){
   const bytes=Buffer.from(JSON.stringify({...sums(observed),generatedAt:new Date(Date.now()+caseClockOffsetMs).toISOString()}));
   const sha256=createHash('sha256').update(bytes).digest('hex'),file=observed?'observed-precipitation.json':'precipitation-totals.json';
   const key='runs/qa__'+(observed?'observed':'totals')+'_'+sha256.slice(0,16)+'/'+file;
   totalsObjects.set('/ruc/'+key,bytes);inventory.push({key,bytes:bytes.length,sha256});
   pointers[observed?'observedPrecipitation':'precipitationTotals']={key};
  }
  return {...pointers,pages:{objects:inventory,publishedBytes:inventory.reduce((sum,row)=>sum+row.bytes,0)}};
 };
 let overviewPublished=false;
 await page.route('**/*',async route=>{const url=new URL(route.request().url());if(url.origin===base&&!url.pathname.startsWith('/ruc/')&&!url.pathname.startsWith('/__qa-worker')&&!url.pathname.endsWith('.pbf'))return route.continue();if(url.pathname==='/ruc/latest.json')return route.fulfill({json:{schema:'mid.dwd.ruc.grid.v2',storageProfile:'pages-lossless-v1',run:run.slice(0,16),rucModelFields:{key:rucKey,bytes:rucIndex.length,sha256:createHash('sha256').update(rucIndex).digest('hex')},...(!synopticMissing?{synopticFields:{key:omitIcon?missingIconKey:overviewPublished?synopticKey:pairKey},rucSynopticFields:{key:rucCompositeKey,bytes:rucCompositeIndex.length,sha256:createHash('sha256').update(rucCompositeIndex).digest('hex')}}:{}),modelFields:{key:'runs/qa/model-fields/index.json'},...catalogTotals()}});if(url.pathname===`/ruc/${rucCompositeKey}`)return route.fulfill({body:rucCompositeIndex,contentType:'application/json'});if(url.pathname===`/ruc/${rucKey}`)return route.fulfill({body:rucIndex,contentType:'application/json'});if(url.pathname.includes('/ruc-model-fields/')&&rucObjects.has(url.pathname.split('/').at(-1)))return route.fulfill({body:rucObjects.get(url.pathname.split('/').at(-1)),contentType:'application/octet-stream'});if(url.pathname===`/ruc/${omitIcon?missingIconKey:overviewPublished?synopticKey:pairKey}`){if(holdCatalog)await new Promise(resolve=>{releaseCatalog=resolve;catalogBlocked?.()});return route.fulfill({body:omitIcon?missingIconIndex:overviewPublished?synopticIndex:pairIndex,contentType:'application/json'})}if(synopticObjects.has(url.pathname.split('/').at(-1))){if(url.pathname.endsWith(heldSynoptic)){await new Promise(resolve=>{releaseSynoptic=resolve;synopticReached?.()});if(failSynoptic)return route.fulfill({body:Buffer.from('corrupt successor fixture'),contentType:'application/octet-stream'})}return route.fulfill({body:synopticObjects.get(url.pathname.split('/').at(-1)),contentType:'application/octet-stream'})}if(url.pathname.endsWith('/index.json'))return route.fulfill({json:{schema:'mid.icon-d2.fields.v1',run,products}});if(objects.has(url.pathname.split('/').at(-1)))return route.fulfill({body:objects.get(url.pathname.split('/').at(-1)),contentType:'application/json'});if(totalsObjects.has(url.pathname))return route.fulfill({body:totalsObjects.get(url.pathname),contentType:'application/json'});if(url.pathname.includes('/__qa-worker')){const mode=url.searchParams.get('mode');if(mode==='basemap-vector-tile'||mode==='basemap-glyph')return route.fulfill({body:Buffer.alloc(0),contentType:'application/x-protobuf'});if(mode==='weather-map-wms'&&failGdps&&url.searchParams.get('request')?.toLowerCase()==='getmap'&&url.searchParams.get('layers')==='GDPS_15km_PrecipType-Instant')return route.fulfill({status:502,body:'GDPS fixture unavailable'});if(mode==='composite-wms'||mode==='weather-map-wms')return route.fulfill({body:png,contentType:'image/png'});if(mode==='weather-map-point')return route.fulfill({json:{available:true,value:12.4,unit:'°C',layer:url.searchParams.get('layer'),latitude:Number(url.searchParams.get('lat')),longitude:Number(url.searchParams.get('lon')),time:url.searchParams.get('time'),referenceTime:url.searchParams.get('reference_time'),...(url.searchParams.has('elevation')?{elevation:Number(url.searchParams.get('elevation'))}:{})}});if(mode==='weather-map-metadata')return route.fulfill({json:{layer:url.searchParams.get('layer'),times:[new Date(runMs+hour).toISOString(),new Date(runMs+3*hour).toISOString()],referenceTimes:[run],elevations:[1000,850,500,300],...(url.searchParams.get('layer')?.startsWith('GDPS_')?{}:{pointUnit:'°C'}),styles:[{name:'qa_isoarea',title:'Field'},{name:'qa_isoline_label',title:'Lines'},{name:'CLOUD',title:'Cloud',rendering:'fill'},{name:'INSTPRECIPITATIONTYPE',title:'Instant precipitation type',rendering:'fill'}]}});if(mode==='composite-times'){metadataRequests++;if(viewportRaceProbe&&metadataRequests===2)await new Promise(r=>setTimeout(r,1500));await timelineArrival;return route.fulfill({json:{serverTime:new Date(Date.now()+caseClockOffsetMs).toISOString(),dwdRadar:[observedTime],satelliteDayProduct:{provider:'eumetsat',layer:'mtg_fd:vis06_hrfi',label:'MTG FCI',resolutionKm:.5,times:[new Date(runMs+hour).toISOString()]}}})};return route.fulfill({json:{available:false,points:[],frames:[],nativeResolutionM:250}})}if(url.pathname.endsWith('/planet'))return route.fulfill({json:{tilejson:'3.0.0',tiles:[base+'/__qa-empty/{z}/{x}/{y}.pbf'],minzoom:0,maxzoom:14,attribution:'OpenStreetMap'}});if(url.pathname.endsWith('.pbf'))return route.fulfill({body:Buffer.alloc(0),contentType:'application/x-protobuf'});return route.fulfill({body:png,contentType:'image/png'})});
 if(perfEnabled)await installMapBrowserProbe(page);
 await page.addInitScript(()=>{const originalError=console.error;console.error=(...args)=>originalError(...args,...args.map(value=>value?.stack||''),new Error('Browser console callsite').stack);const fetchImage=window.fetch;window.__qaDataImageFetches=0;window.fetch=function(input,...args){if(String(input instanceof Request?input.url:input).startsWith('data:image/'))window.__qaDataImageFetches++;return fetchImage.call(this,input,...args)};const original=HTMLCanvasElement.prototype.toDataURL;window.__qaRasterEncodes=0;HTMLCanvasElement.prototype.toDataURL=function(...args){window.__qaRasterEncodes++;return original.apply(this,args)}});
 async function openMapLayers(){
  const panel=page.locator('.composite-primary-layers');
  await panel.waitFor();
  if(await panel.getAttribute('open')===null){
   await panel.locator(':scope > summary').click();
   await page.waitForFunction(()=>document.querySelector('.composite-primary-layers')?.open===true);
  }
  assert.equal(await panel.getAttribute('open'),'','Modell- und Beobachtungslayer sind nach dem ersten Tap zugänglich');
  // MID .402: Presentation controls moved into a deliberate, keyboard-accessible disclosure.
  // Preserve all subsequent controls, portal, layering and screenshot checks; do not skip them.
  const advanced=page.locator('details.unified-model-advanced');
  for(let index=0,count=await advanced.count();index<count;index++){
   const disclosure=advanced.nth(index);
   if(await disclosure.getAttribute('open')===null)await disclosure.locator(':scope > summary').click();
   assert.equal(await disclosure.getAttribute('open'),'','All advanced model controls remain accessible via explicit disclosure interactions');
  }
 }
 async function measuredReload(){
  if(perfEnabled){const phase=await snapshotMapBrowserProbe(page,'before-reload');if(phase)perfPhases.push(phase);}
  await page.reload();
  await openMapLayers();
 }
 await page.goto(base+'/__map-qa?design='+design);
 await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('Isobaren desselben Modelltermins')).catch(async e=>{console.error(await page.locator('body').innerText());console.error(errors);throw e});
 if(perfEnabled)readyMs=await page.evaluate(()=>performance.now());
 if(width<=850)assert.equal(await page.locator('.composite-primary-layers').getAttribute('open'),null,'Schmale Kartenansicht beginnt ohne großes Bedienelement');
 await openMapLayers();
 assert.equal(await page.getByRole('button',{name:'Automatisch',exact:true}).getAttribute('aria-pressed'),'true');
 const direct=page.getByLabel('Kartentermin auswählen');
 const timelineRange=page.locator('.composite-timeline-range input[type="range"]');
 const compactTimeline=width<=850&&design==='next';
 assert.equal(await direct.isVisible(),!compactTimeline,'The duplicate date dropdown must be hidden on narrow next-design maps');
 assert.equal(await timelineRange.isVisible(),true,'The interactive timeline slider remains visible');
 // Use the actually visible time input, keeping exact product-time metadata checks intact.
 const directIndex=()=>direct.evaluate(select=>String(select.selectedIndex));
 async function chooseTerm(choice){
  const requestedValidTime=typeof choice==='string'
   ?await direct.locator('option').nth(Number(choice)).getAttribute('data-valid-time')
   :choice.time??await direct.locator('option').evaluateAll((options,label)=>options.find(option=>option.label===label)?.dataset.validTime??null,choice.label);
  assert.match(requestedValidTime??'',/^\d+$/,'The requested source term has an exact UTC validity');
  const targetIndex=await direct.locator('option').evaluateAll((options,time)=>options.findIndex(option=>option.dataset.validTime===time),requestedValidTime);
  assert.ok(targetIndex>=0,'Term must exist in the real product timeline');
  const value=String(targetIndex);
  await page.evaluate(()=>{
   if(window.__qaTimelineSyncInstalled)return;
   window.__qaTimelineSyncInstalled=true;window.__qaTimelineSyncEvents=[];
   window.__qaTimelineStates=[];
   const snapshot=()=>{
    const select=document.querySelector('select[aria-label="Kartentermin auswählen"]');
    const value={value:select?.value,options:[...(select?.options||[])].map(o=>o.dataset.validTime),live:document.querySelector('.composite-live-button')?.className,time:document.querySelector('.composite-timeline-time')?.textContent,missing:document.querySelector('.composite-playback-status')?.textContent,at:performance.now()};
    const key=JSON.stringify({...value,at:0});if(key===window.__qaLastTimelineState)return;
    window.__qaLastTimelineState=key;window.__qaTimelineStates.push(value);window.__qaTimelineStates=window.__qaTimelineStates.slice(-64);
   };
   if(window.__qaHoldInitialMoveEnd)new MutationObserver(snapshot).observe(document.querySelector('.composite-card'),{subtree:true,childList:true,attributes:true,attributeFilter:['value','data-valid-time','datetime','class']});snapshot();
   for(const type of ['input','change'])document.addEventListener(type,event=>{
    if(!event.target.matches?.('select[aria-label="Kartentermin auswählen"],.composite-timeline-range input[type="range"]'))return;
    const select=document.querySelector('select[aria-label="Kartentermin auswählen"]');
    const range=document.querySelector('.composite-timeline-range input[type="range"]');
    window.__qaTimelineSyncEvents.push({type,target:event.target.tagName,value:event.target.value,select:select?.value,range:range?.value,max:range?.max,validTime:select?.selectedOptions[0]?.dataset.validTime,at:performance.now()});
    window.__qaTimelineSyncEvents=window.__qaTimelineSyncEvents.slice(-32);
   },true);
  });
  if(compactTimeline){
   // Exercise the accessible native range control like a real user; Playwright's
   // value-only fill can lose the React input/change sequence after model rerenders.
   const max=Number(await timelineRange.getAttribute('max'));
   const target=Number(value);
   await page.evaluate(()=>{
    const input=document.querySelector('.composite-timeline-range input[type="range"]');
    window.__qaTimelineInputEvents=[];
    for(const type of ['keydown','input','change','keyup']){
     input?.addEventListener(type,event=>window.__qaTimelineInputEvents.push({type,key:event.key||'',raw:event.target.value,time:Math.round(performance.now())}),true);
    }
   });
   await timelineRange.focus();
   if(target===0)await timelineRange.press('Home');
   else if(target===max)await timelineRange.press('End');
   else await timelineRange.fill(value);
  }else await direct.selectOption(requestedValidTime);
  await page.waitForFunction(expected=>document.querySelector('select[aria-label="Kartentermin auswählen"] option:checked')?.dataset.validTime===expected,requestedValidTime).catch(async error=>{
   const detail=await page.evaluate(()=>({
    timeline:{rangeCount:document.querySelectorAll('.composite-timeline-range input[type="range"]').length,rangeDisabled:document.querySelector('.composite-timeline-range input[type="range"]')?.disabled,rangeMin:document.querySelector('.composite-timeline-range input[type="range"]')?.min,rangeAria:document.querySelector('.composite-timeline-range input[type="range"]')?.getAttribute('aria-label'),selectDisabled:document.querySelector('select[aria-label="Kartentermin auswählen"]')?.disabled,options:[...document.querySelectorAll('select[aria-label="Kartentermin auswählen"] option')].map(option=>({value:option.value,validTime:option.dataset.validTime,disabled:option.disabled})).slice(0,12),focused:document.activeElement?.outerHTML?.slice(0,320)},
    model:document.querySelector('select[aria-label="Modell für Parameter"]')?.value,
    select:document.querySelector('select[aria-label="Kartentermin auswählen"]')?.value,
    range:document.querySelector('.composite-timeline-range input[type="range"]')?.value,
    max:document.querySelector('.composite-timeline-range input[type="range"]')?.max,
    status:document.querySelector('.unified-layer-status')?.textContent?.slice(0,400),
    busy:document.querySelector('.unified-layer-status')?.getAttribute('aria-busy'),
    timelineEvents:JSON.stringify(window.__qaTimelineInputEvents||[]),
    liveButton:document.querySelector('.composite-live-button')?.className,
    chosenTime:document.querySelector('select[aria-label="Kartentermin auswählen"] option:checked')?.getAttribute('data-valid-time')
   }));
   console.error('Selected source term did not commit',{expected:value,detail});
   throw error;
  });
  // The React source-select can commit before the visible native range.
  // Confirm the exact source validity, synchronized controls and displayed UTC time.
  // A later original observation may insert a predecessor and change its numeric index.
  if(timelineArrivalProbe&&!timelineArrivalReleased){
   timelineArrivalReleased=true;releaseTimelineArrival();
   await page.waitForFunction(time=>[...document.querySelectorAll('select[aria-label="Kartentermin auswählen"] option')].some(option=>option.dataset.validTime===time),String(Date.parse(observedTime)/1000));
   console.log('MID_TIMELINE_REINDEX_PROBE',{width,theme,design,requestedIndex:value,requestedValidTime});
  }
  await page.waitForFunction(expected=>{
   const select=document.querySelector('select[aria-label="Kartentermin auswählen"]');
   const range=document.querySelector('.composite-timeline-range input[type="range"]');
   const chosen=select?.selectedOptions[0];
   const time=document.querySelector('.composite-timeline-time time')||document.querySelector('time.composite-timeline-time');
   return chosen?.dataset.validTime===expected&&range?.value===String(select?.selectedIndex)&&
    Number(range.value)>=Number(range.min)&&Number(range.value)<=Number(range.max)&&
    time?.dateTime===new Date(Number(expected)*1000).toISOString();
  },requestedValidTime,{timeout:5000}).catch(async error=>{
   const detail=await page.evaluate(()=>({
    selects:[...document.querySelectorAll('select[aria-label="Kartentermin auswählen"]')].map(select=>({value:select.value,disabled:select.disabled,options:[...select.options].map(option=>({value:option.value,validTime:option.dataset.validTime,selected:option.selected})).slice(0,200)})),
    ranges:[...document.querySelectorAll('.composite-timeline-range input[type="range"]')].map(range=>({value:range.value,min:range.min,max:range.max,disabled:range.disabled,valueText:range.getAttribute('aria-valuetext')})),
    events:window.__qaTimelineSyncEvents||[],
    time:document.querySelector('.composite-timeline-time')?.textContent,
    live:document.querySelector('.composite-live-button')?.className,
    status:document.querySelector('.unified-layer-status')?.textContent?.slice(0,400),
    now:new Date().toISOString()
   }));
   console.error('MID_TIMELINE_SYNC_FAILURE',JSON.stringify({width,theme,design,requestedIndex:value,expectedValidTime:requestedValidTime,detail}));
   throw error;
  });
  if(viewportRaceProbe&&!viewportReleased){
   viewportReleased=true;
   assert.equal(await page.evaluate(()=>typeof window.__qaReleaseViewport),'function','The real initial viewport event is held');
   await page.evaluate(()=>window.__qaReleaseViewport());
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  try{
   assert.equal(await timelineRange.inputValue(),await directIndex(),'Visible range and source select acknowledge the same current index');
   assert.equal(await direct.locator('option:checked').getAttribute('data-valid-time'),requestedValidTime,'The exact requested source validity survives timeline insertion');
  }catch(error){
   console.error('MID_TIMELINE_POSTWAIT_FAILURE',JSON.stringify({width,theme,design,requestedValidTime,detail:await page.evaluate(()=>({events:window.__qaTimelineSyncEvents,states:window.__qaTimelineStates,body:document.querySelector('.composite-card')?.innerText.slice(-6000)}))}));throw error;
  }
 }
 // The first-term boundary needs the complete initial observation catalogue.
 // Otherwise a correctly preserved source validity may move from index 0 to 1
 // when the earlier original radar arrives. The separate delayed-arrival case
 // intentionally keeps that race and verifies its physical-time preservation.
 if(!timelineArrivalProbe)await page.waitForFunction(time=>
  [...document.querySelectorAll('select[aria-label="Kartentermin auswählen"] option')].some(option=>option.dataset.validTime===time),
 String(Date.parse(observedTime)/1000),{timeout:5000});
 await chooseTerm('0');
 if(timelineArrivalProbe){
  const selected=await direct.locator('option:checked').getAttribute('data-valid-time');
  assert.equal(selected,String(runMs/1000+3600),'Delayed earlier radar must not change the requested validity');
  assert.equal(await directIndex(),'1','The selected source term is reindexed after earlier radar arrival');
  console.log('MID_TIMELINE_REINDEX_PRESERVED',{selected,index:await directIndex()});
  await chooseTerm('0'); // Explicitly select the newly available earliest source term for boundary checks.
 }
 // Selecting a native <select> changes its DOM value before React necessarily
 // commits the prev-button disabled state. The contract remains strict:
 // verify selected value AND disabled state, then repeat the original assertion.
 const firstTermPreviousLabel=compactTimeline?'Vorheriger verfügbarer Zeitschritt':'Vorheriger Kartentermin';
 await page.waitForFunction(label=>{
  const button=[...document.querySelectorAll('button[aria-label]')].find(node=>node.getAttribute('aria-label')===label);
  const select=document.querySelector('select[aria-label="Kartentermin auswählen"]');
  return button?.disabled===true&&select?.selectedIndex===0;
 },firstTermPreviousLabel,{timeout:5000}).catch(async error=>{
  console.error('First term state did not settle',await page.evaluate(label=>{
   const button=[...document.querySelectorAll('button[aria-label]')].find(node=>node.getAttribute('aria-label')===label);
   return {label,prevDisabled:button?.disabled,select:document.querySelector('select[aria-label="Kartentermin auswählen"]')?.value,range:document.querySelector('.composite-timeline-range input[type="range"]')?.value};
  },firstTermPreviousLabel));
  throw error;
 });
 assert.equal(await page.getByRole('button',{name:firstTermPreviousLabel,exact:true}).isDisabled(),true);
 const nextTerm=page.getByRole('button',{name:compactTimeline?'Nächster verfügbarer Zeitschritt':'Nächster Kartentermin',exact:true});
 await nextTerm.evaluate(button=>button.addEventListener('click',()=>{
  const select=document.querySelector('select[aria-label="Kartentermin auswählen"]');
  button.dataset.qaNextValidTime=select?.options[select.selectedIndex+1]?.dataset.validTime??'';
 },{capture:true,once:true}));
 await nextTerm.click();
 const expectedValidTime=await nextTerm.getAttribute('data-qa-next-valid-time');
 assert.ok(expectedValidTime,'A next confirmed term exists when the button is clicked');
 await page.waitForFunction(expected=>{
  const select=document.querySelector('select[aria-label="Kartentermin auswählen"]');
  const range=document.querySelector('.composite-timeline-range input[type="range"]');
  return select?.selectedOptions[0]?.dataset.validTime===expected&&range?.value===String(select?.selectedIndex)&&
   document.querySelector('time.composite-timeline-time')?.dateTime===new Date(Number(expected)*1000).toISOString();
 },expectedValidTime,{timeout:5000});
 assert.equal(await direct.locator('option:checked').getAttribute('data-valid-time'),expectedValidTime,
  'One click selects the next valid time even if metadata inserts earlier entries');
 await page.getByRole('button',{name:compactTimeline?'Jetzt':'Aktuell',exact:true}).click();
 if(compactTimeline){
  assert.equal(await page.locator('.composite-direct-time').isVisible(),false,'No redundant dropdown on the small-screen map');
  const visibleTime=page.locator('.composite-timeline-controls .composite-timeline-time');
  assert.equal(await visibleTime.isVisible(),true,'The relative/absolute time remains visible');
  assert.match(await visibleTime.innerText(),/\d{2}\.\d{2}\./,'Full valid date must remain readable');
  assert.match((await timelineRange.getAttribute('aria-label'))??'',/Kartenzeitschritt wählen.*\d{2}\.\d{2}\./,'Accessible range includes absolute date');
 }else{
  for(const box of await page.locator('.composite-direct-time button,.composite-direct-time select').evaluateAll(nodes=>nodes.map(el=>({height:el.getBoundingClientRect().height,overflow:el.scrollWidth>el.clientWidth+1})))){
   assert.ok(box.height>=44);assert.equal(box.overflow,false);
  }
 }
 // Regression .212: actual rendered theme contrast, not just static CSS tokens.
 // Verify native <select>, action buttons and disabled controls on every
 // already-supported real MapLibre viewport × theme × design permutation.
 const timeControls=await page.locator('.composite-direct-time button,.composite-direct-time select').evaluateAll(nodes=>{
  const parse=value=>{const m=value.match(/rgba?\(([^)]+)\)/);return m?m[1].split(',').slice(0,3).map(Number):[NaN,NaN,NaN]};
  const luminance=rgb=>rgb.map(v=>{const c=v/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  return nodes.filter(el=>el.getClientRects().length>0).map(el=>{const style=getComputedStyle(el),background=parse(style.backgroundColor),foreground=parse(style.color),ratio=(Math.max(luminance(background),luminance(foreground))+.05)/(Math.min(luminance(background),luminance(foreground))+.05);
   return{tag:el.tagName,disabled:el.disabled,bg:background,fg:foreground,ratio,brightness:background.reduce((a,b)=>a+b,0)/3,scheme:style.colorScheme};
  });
 });
 assert.equal(timeControls.length,compactTimeline?0:4,'Only visible direct time controls are checked for contrast');
 for(const control of timeControls){
  assert.ok(control.bg.every(Number.isFinite)&&control.fg.every(Number.isFinite),'Fully themed background and foreground required');
  assert.ok(theme==='dark'?control.brightness<100:control.brightness>210,'Control background must respect '+theme+' theme');
  if(!control.disabled)assert.ok(control.ratio>=4.5,'WCAG AA foreground contrast on direct map time control: '+JSON.stringify(control));
 }


 async function verifyPresentationHint(text){const trigger=page.getByRole('button',{name:'Karteninhalt und Darstellung erklären',exact:true});await trigger.click();const dialog=page.getByRole('dialog',{name:'Karteninhalt und Darstellung erklären',exact:true});await dialog.waitFor();await page.waitForFunction(expected=>[...document.querySelectorAll('[role="dialog"]')].some(node=>node.getAttribute('aria-label')==='Karteninhalt und Darstellung erklären'&&node.textContent.includes(expected)),text);const bounds=await trigger.boundingBox();assert.ok(bounds.width>=44&&bounds.height>=44,'Map Info touch target');await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Karteninhalt und Darstellung erklären')}
 await verifyPresentationHint('Linien empfohlen');
 assert.ok(!requests.some(u=>u.includes('qa_isoarea')),'Observation selection never implicitly overlays a model area');
 assert.equal(await page.evaluate(()=>window.__qaRasterEncodes),0,'Native lines render without producing a filled model image');
 const radarSwitch=page.locator('.composite-layer-switches button').nth(0),satelliteSwitch=page.locator('.composite-layer-switches button').nth(1);
 for(const toggle of [radarSwitch,satelliteSwitch])if(await toggle.getAttribute('aria-pressed')==='true')await toggle.click();
 await verifyPresentationHint('Ohne Radar / Satellit');
 await measuredReload();assert.equal(await radarSwitch.getAttribute('aria-pressed'),'false');assert.equal(await satelliteSwitch.getAttribute('aria-pressed'),'false','Both observation layers stay disabled after reload');
 const observationMaster=page.getByRole('button',{name:/Beobachtungen (an|aus)/});await satelliteSwitch.click();await observationMaster.click();
 const savedMaster=await page.evaluate(()=>JSON.parse(localStorage.getItem('mid:composite-layers:v3')));assert.equal(savedMaster.observationsEnabled,false);assert.equal(savedMaster.showSatellite,true,'Master preserves selected observations');
 await measuredReload();assert.equal(await observationMaster.getAttribute('aria-pressed'),'false');assert.equal(await satelliteSwitch.getAttribute('aria-pressed'),'false');await observationMaster.click();assert.equal(await satelliteSwitch.getAttribute('aria-pressed'),'true','Master restores the saved satellite selection');assert.equal(await radarSwitch.getAttribute('aria-pressed'),'false');await satelliteSwitch.click();

 await satelliteSwitch.click();await verifyPresentationHint('Linien empfohlen');
 await radarSwitch.click();await satelliteSwitch.click();assert.equal(await radarSwitch.getAttribute('aria-pressed'),'true');assert.equal(await satelliteSwitch.getAttribute('aria-pressed'),'false');
 await page.waitForFunction(()=>window.__qaMap?.getLayer('model-pressure-centers-labels'));
 await page.getByLabel('Modell für Parameter').selectOption('icon-eu');
 // The old model can also have a +3h option. An attached DOM option does not
 // prove the newly selected model's times and status have finished updating.
 await page.waitForFunction(()=>{
  const status=document.querySelector('.unified-layer-status');
  const active=document.querySelector('select[aria-label="Modell für Parameter"]');
  return active?.value==='icon-eu'&&status?.textContent?.includes('ICON-EU')&&
   status?.getAttribute('aria-busy')==='false'&&!status.textContent.includes('Rohdaten laden');
 });
 const exactPressure=direct.locator(`option[data-valid-time="${Math.floor((runMs+3*hour)/1000)}"]`);
 await exactPressure.waitFor({state:'attached'});
 await chooseTerm({time:await exactPressure.getAttribute('data-valid-time')});await page.waitForFunction(()=>window.__qaMap?.getLayer('unified-wms-pressure-isobars-line-dashed')).catch(async e=>{console.error('Pressure frame',{width,theme,design,status:await page.locator('.unified-layer-status').innerText(),fieldRequests:requests.filter(u=>u.endsWith('.bin')),errors,visibleLayers:await page.evaluate(()=>window.__qaMap?.getStyle()?.layers?.filter(l=>/pressure|isobar/.test(l.id)).map(l=>l.id)??[]).catch(()=>[])});throw e});
 assert.equal(await page.evaluate(()=>window.__qaMap.getStyle().layers.some(l=>l.id.startsWith('unified-dwd-'))),false,'Pure numerical pressure lines replace the fixed WMS line image');
 await page.getByLabel('Modell für Parameter').selectOption('icon-d2');await page.waitForFunction(()=>window.__qaMap?.getLayer('model-pressure-centers-labels'));
 await measuredReload();assert.equal(await radarSwitch.getAttribute('aria-pressed'),'true');assert.equal(await satelliteSwitch.getAttribute('aria-pressed'),'false');
 await page.getByRole('button',{name:'Flächen',exact:true}).click();await page.getByLabel('Parameter-Layer').selectOption('temperature');await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('Rastertermin'));
 const layerGrid=await page.locator('.composite-layer-switches').evaluate(el=>({display:getComputedStyle(el).display,overflow:el.scrollWidth>el.clientWidth+1}));
 const contrast=await page.locator('.composite-layer-switches button,.unified-model-toggle').evaluateAll(nodes=>nodes.map(el=>{const s=getComputedStyle(el);return{fg:s.color,bg:s.backgroundColor,font:parseFloat(s.fontSize),height:el.getBoundingClientRect().height}}));
 for(const c of contrast){assert.notEqual(c.fg,c.bg,'Layer foreground and background differ');assert.ok(c.height<200,'Layer buttons do not expand into giant cards');}
 const iconColors=await page.locator('.composite-switch-icon svg').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).color));assert.ok(iconColors.every(c=>!['rgb(255, 255, 255)','rgba(0, 0, 0, 0)'].includes(c)),'Icons retain theme foreground');
 assert.equal(layerGrid.display,'grid','Layer controls override the legacy mobile horizontal scroller');assert.equal(layerGrid.overflow,false,'No horizontally clipped layer switches');
 for(const box of await page.locator('.composite-layer-switches button').evaluateAll(nodes=>nodes.map(el=>({height:el.getBoundingClientRect().height,overflow:el.scrollWidth>el.clientWidth+1})))){assert.ok(box.height>=44);assert.equal(box.overflow,false)}
 // Pointer input must not leave a bright frame; keyboard focus stays explicit.
 const mapCanvas=page.locator('canvas.maplibregl-canvas');await page.getByRole('heading',{name:'Wetterkarte',exact:true}).click();await mapCanvas.focus();
 assert.equal(await mapCanvas.evaluate(el=>getComputedStyle(el).outlineStyle),'none','Pointer focus must not frame the radar image');
 await page.keyboard.press('Tab');await mapCanvas.focus();assert.equal(await mapCanvas.evaluate(el=>getComputedStyle(el).outlineWidth),'2px','Keyboard map focus remains visible');
 assert.equal(await page.locator('.maplibregl-map').count(),1,'All layer combinations share one map');assert.equal(await page.locator('.map-workspace-tabs').count(),0);assert.equal(await page.locator('.composite-view-tabs').count(),0);
 assert.ok(!requests.some(u=>/precipitation-totals.json|observed-precipitation.json/.test(u)),'Heavy totals are only loaded on demand');
 assert.equal(await page.locator('canvas.model-map-context').count(),0,'No second schematic geography');
 await page.locator('.composite-advanced summary').first().click();assert.equal(await page.getByRole('group',{name:'Kartendetails'}).locator('input[type=checkbox]').count(),5);await page.getByLabel('Ländergrenzen',{exact:true}).uncheck();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mid:map-reference:v1')).countries),false);await page.getByLabel('Ländergrenzen',{exact:true}).check();

 if(width===844||width===1024)await page.setViewportSize({width,height:width===844?390:768});
 await page.getByLabel('Modell für Parameter').selectOption('icon-d2-ruc');
 await page.waitForFunction(()=>{const t=document.querySelector('.unified-layer-status')?.textContent||'';return t.includes('ICON-D2-RUC')&&t.includes('Rastertermin')&&!t.includes('lädt')}).catch(async error=>{try{console.error('RUC ready failure',{width,theme,design,viewport:page.viewportSize(),errors,status:await page.locator('.unified-layer-status').allTextContents(),sources:await page.locator('.unified-source-info').allTextContents(),model:await page.getByLabel('Modell für Parameter').inputValue(),parameter:await page.getByLabel('Parameter-Layer').inputValue(),rucPaths:requests.filter(u=>u.includes('/ruc/')).slice(-30).map(u=>{try{return new URL(u).pathname}catch{return '[invalid URL]'}}),map:await page.evaluate(()=>({loaded:window.__qaMap?.loaded(),layers:window.__qaMap?.getStyle()?.layers?.map(l=>l.id)}))})}catch(diagnosticError){console.error('RUC diagnostics unavailable',String(diagnosticError))}throw error});
 await page.waitForFunction(()=>window.__qaMap?.getStyle().layers.some(l=>l.id.startsWith('unified-model-field')&&l.type==='raster'&&window.__qaMap.getPaintProperty(l.id,'raster-resampling')==='nearest'));
 await page.getByRole('button',{name:'Modell zuerst',exact:true}).click();
 const rucParameters=await page.getByLabel('Parameter-Layer').locator('option').evaluateAll(rows=>rows.map(o=>o.value));assert.deepEqual([...rucParameters].sort(),['temperature','pressure','wind','gust','cloud','precipitation','synoptic','thetae','geopotential','sigwx','winter-berge','sommer-gewitter'].sort(),'RUC advertises its verified native and composite products, including both seasonal pairs');
 const rucEnd=Math.floor((runMs+27*hour)/1000);await page.waitForFunction(t=>Boolean(document.querySelector('[aria-label="Kartentermin auswählen"] option[data-valid-time="'+t+'"]')),rucEnd);
 const rucLast=direct.locator(`option[data-valid-time="${rucEnd}"]`);await chooseTerm({time:await rucLast.getAttribute('data-valid-time')});await page.waitForFunction(ms=>{const expected=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(new Date(ms));return document.querySelector('.unified-layer-status')?.textContent.includes('Rastertermin '+expected)},runMs+27*hour);
 if(width===390&&theme==='light'&&design==='next'){
  await page.locator('.unified-favorites summary').click();await page.waitForFunction(()=>document.querySelector('.unified-favorites tbody')?.textContent.includes('23,5'));
  for(const type of ['SVG','PNG']){
   const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Raster + Ortswerte · '+type,exact:true}).click();const download=await pending;assert.match(download.suggestedFilename(),/^MID-ICON-D2-RUC-temperature-/);const bytes=readFileSync(await download.path());
   if(type==='SVG'){assert.ok(bytes.toString().includes('ICON-D2-RUC · Lauf'));assert.ok(bytes.toString().includes('23,5'))}else{assert.equal(bytes.subarray(1,4).toString(),'PNG');assert.equal(bytes.readUInt32BE(16),1200);assert.ok(bytes.readUInt32BE(20)>=1130)}
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'RUC has no horizontal overflow');await page.screenshot({path:join(screenshotRoot,'mid-c38-ruc-390.png'),fullPage:true});
 }
 // One bounded real-browser pilot exercises both new RUC seasonal export paths.
 if(width===390&&theme==='light'&&design==='next'){
  await page.evaluate(()=>Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false}));
  for(const [id,secondary,caption] of [['winter-berge','Temperatur · 2 m','keine Aussage zur Niederschlagsphase'],['sommer-gewitter','Böen · 10 m','1-h-Intervall']]){
   await page.getByLabel('Parameter-Layer').selectOption(id);
   const term=direct.locator(`option[data-valid-time="${rucEnd}"]`);await term.waitFor({state:'attached'});
   await chooseTerm({time:await term.getAttribute('data-valid-time')});
   await page.waitForFunction(()=>{const t=document.querySelector('.unified-layer-status')?.textContent||'';return t.includes('ICON-D2-RUC')&&t.includes('Rastertermin')&&!t.includes('lädt')&&document.querySelector('.unified-forecast-time strong')?.textContent==='Angezeigt +27 h'});
   assert.equal(await page.getByLabel('Modell für Parameter').inputValue(),'icon-d2-ruc');
   await page.waitForFunction(()=>window.__qaMap?.getStyle().layers.some(l=>l.id.startsWith('unified-model-field')&&l.type==='raster'&&window.__qaMap.getPaintProperty(l.id,'raster-resampling')==='nearest'));
   const fav=page.locator('.unified-favorites');
   if(await fav.getAttribute('open')===null)await fav.locator(':scope > summary').click();
   assert.equal(await fav.locator('thead th').count(),3);
   assert.ok((await fav.locator('thead').textContent()||'').includes(secondary));
   for(const format of ['SVG','PNG']){
    const pending=page.waitForEvent('download',{timeout:25000});
    await page.getByRole('button',{name:'Komposit + Ortswerte · '+format,exact:true}).click();
    const download=await pending,bytes=readFileSync(await download.path());
    assert.match(download.suggestedFilename(),new RegExp('^MID-ICON-D2-RUC-'+id+'-.*\\.'+format.toLowerCase()+'$'));
    if(format==='SVG'){
     const svg=bytes.toString('utf8');
     assert.ok(svg.includes('ICON-D2-RUC · Lauf')&&svg.includes(caption)&&svg.includes('image-rendering:pixelated'));
     assert.ok(!svg.includes('image-rendering:auto'),'RUC original cell edges stay unsmoothed');
     assert.match(svg,/>0 mm\/1 h<\/text>/,'True zero must survive the paired export');
    }else{assert.equal(bytes.subarray(1,4).toString(),'PNG');assert.equal(bytes.readUInt32BE(16),1200);assert.ok(bytes.readUInt32BE(20)>=1130)}
   }
  }
  await page.getByLabel('Parameter-Layer').selectOption('temperature');
  await page.waitForFunction(()=>{const t=document.querySelector('.unified-layer-status')?.textContent||'';return t.includes('ICON-D2-RUC')&&t.includes('Rastertermin')&&!t.includes('lädt')});
 }
 if(width===390&&design==='next'){
  await page.setViewportSize({width:430,height:932});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'RUC430px iPhone contract has no overflow');assert.equal(await page.getByLabel('Modell für Parameter').inputValue(),'icon-d2-ruc');await page.screenshot({path:join(screenshotRoot,`mid-c38-ruc-430-${theme}.png`),fullPage:true});await page.setViewportSize({width:390,height:920});
 }
 // Full RUC composite and categorical/pseudo display at the actual endpoint.
 await page.getByLabel('Parameter-Layer').selectOption('synoptic');
 await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('ICON-D2-RUC')&&!document.querySelector('.unified-layer-status')?.textContent.includes('Rohdaten laden'));
 await page.waitForFunction(()=>window.__qaMap?.getStyle().layers.some(l=>l.id.startsWith('synoptic-thetae-layer-')&&window.__qaMap.getPaintProperty(l.id,'raster-resampling')==='nearest'));
 const rucFinal=direct.locator(`option[data-valid-time="${rucEnd}"]`);await chooseTerm({time:await rucFinal.getAttribute('data-valid-time')});
 await page.waitForFunction(()=>document.querySelector('.unified-forecast-time strong')?.textContent==='Angezeigt +27 h');
 assert.match(await page.locator('.unified-forecast-time').innerText(),/Verfügbar \+0 h bis \+27 h/);
 await page.getByLabel('Parameter-Layer').selectOption('sigwx');
 await page.waitForFunction(()=>window.__qaMap?.getStyle().layers.some(l=>l.id.startsWith('cloud-weather-icon-d2-ruc')&&l.type==='raster'));
 assert.equal(await page.getByRole('button',{name:'Modell-Wolkenbild',exact:true}).count(),0,'Sole pseudo mode has no obsolete selector');
 await page.waitForFunction(()=>window.__qaMap?.getStyle().layers.some(l=>l.id.includes('cloud-weather-icon-d2-ruc')&&l.id.includes('pseudo')));
 await page.getByLabel(/Isobaren mit Hoch- und Tiefzentren · DWD ICON-D2-RUC · gleicher Lauf/).check();
 await page.getByLabel('Isohypsen · gleicher Lauf und Termin').check();
 await page.waitForFunction(()=>{const t=document.querySelector('.unified-layer-status')?.textContent||'';return t.includes('Isohypsen 500 hPa')&&t.includes('Isobaren desselben Modelltermins')});
 // One real GPU transition on the compact phone layout. Sample every rendered
 // animation frame, not just endpoint layer inventories. Both line groups
 // must stay visible throughout the ordinary original-term change.
 if(width===390&&theme==='light'&&design==='next'){
  const oldRaster=await page.evaluate(()=>window.__qaMap.getStyle().layers.find(l=>l.type==='raster'&&l.id.startsWith('cloud-weather-icon-d2-ruc-pseudo')&&window.__qaMap.getPaintProperty(l.id,'raster-opacity')>.1)?.id);
  assert.ok(oldRaster,'Old complete native cloud raster is visible');
  await page.evaluate(()=>{const map=window.__qaMap;window.__qaCloudFade={rows:[],active:true};const capture=()=>{const tracker=window.__qaCloudFade;if(!tracker.active)return;const layers=map.getStyle().layers.filter(l=>l.id.startsWith('cloud-weather-icon-d2-ruc-pseudo'));const alpha=kind=>Math.max(0,...layers.filter(l=>kind==='raster'?l.type==='raster':l.type==='line'&&l.id.includes('-'+kind+'-')).map(l=>Number(map.getPaintProperty(l.id,l.type==='raster'?'raster-opacity':'line-opacity'))||0));tracker.rows.push([alpha('raster'),alpha('isobars'),alpha('isoheights')]);requestAnimationFrame(capture)};capture()});
  const previousTerm=rucEnd-hour/1000; // data-valid-time is UTC epoch seconds, not ISO text
  const previousChoice=direct.locator(`option[data-valid-time="${previousTerm}"]`);
  assert.equal(await previousChoice.count(),1,'Adjacent original RUC term is listed');
  try{
   await chooseTerm({time:await previousChoice.getAttribute('data-valid-time')});
   await page.waitForFunction(old=>{const map=window.__qaMap,layers=map.getStyle().layers;const t=document.querySelector('.unified-layer-status')?.textContent||'';return !layers.some(l=>l.id===old)&&layers.some(l=>l.type==='raster'&&l.id.startsWith('cloud-weather-icon-d2-ruc-pseudo')&&map.getPaintProperty(l.id,'raster-opacity')>.1)&&t.includes('Isobaren desselben Modelltermins')&&t.includes('Isohypsen 500 hPa')},oldRaster);
   const rows=await page.evaluate(()=>{window.__qaCloudFade.active=false;return window.__qaCloudFade.rows});
   assert.ok(rows.length>=2,'Real browser recorded the transition');
   assert.ok(rows.every(row=>row.every(alpha=>alpha>.01)),'Raster, isobars and isoheights must never all disappear in an animation frame');
  }finally{await page.evaluate(()=>{if(window.__qaCloudFade)window.__qaCloudFade.active=false})}
  await chooseTerm({time:await rucFinal.getAttribute('data-valid-time')});
  await page.waitForFunction(()=>{const t=document.querySelector('.unified-layer-status')?.textContent||'';return t.includes('Isobaren desselben Modelltermins')&&t.includes('Isohypsen 500 hPa')});
 }
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'RUC composite/pseudo time labels wrap on every viewport');
 await page.getByLabel(/Isobaren mit Hoch- und Tiefzentren · DWD ICON-D2-RUC · gleicher Lauf/).uncheck();
 await page.getByLabel('Isohypsen · gleicher Lauf und Termin').uncheck();
 assert.equal(await page.getByRole('button',{name:'Standard',exact:true}).count(),0,'No alternate standard weather rendering remains');
 await page.getByLabel('Parameter-Layer').selectOption('temperature');
 await measuredReload();assert.equal(await page.getByLabel('Modell für Parameter').inputValue(),'icon-d2-ruc','RUC source persists across reload');
 await page.getByLabel('Parameter-Layer').selectOption('pressure');await page.waitForFunction(()=>window.__qaMap?.getLayer('model-pressure-centers-labels'));
 if(width===844||width===1024)await page.setViewportSize({width,height:920});
 await page.getByLabel('Modell für Parameter').selectOption('icon-d2');await page.getByRole('button',{name:'Parameter zuerst',exact:true}).click();await page.getByLabel('Parameter-Layer').selectOption('temperature');
 await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('Rastertermin'));
 // The established 24-case MapLibre matrix checks both seasonal products for
 // exact pairing, nearest resampling, two point values and no mobile overflow.
 // File downloads remain in the bounded single-view Chrome pilot.
 {
  const seasonalExportPilot=width===390&&theme==='light'&&design==='next';
  const initialMaps=await page.locator('.maplibregl-map').count();
  for(const [id,secondary,caption] of [['winter-berge','Temperatur · 2 m','keine Aussage zur Niederschlagsphase'],['sommer-gewitter','Böen · 10 m','1-h-Intervall']]){
   await page.getByLabel('Parameter-Layer').selectOption(id);
   await page.waitForFunction(()=>{const text=document.querySelector('.unified-layer-status')?.textContent||'';return text.includes('Rastertermin')&&text.includes('ICON-D2')&&!text.includes('lädt')});
   await page.waitForFunction(()=>Boolean(window.__qaMap?.getStyle()?.layers?.some(l=>l.id.startsWith('unified-model-field')&&l.type==='raster'&&window.__qaMap.getPaintProperty(l.id,'raster-resampling')==='nearest')));
   const fav=page.locator('.unified-favorites');
   if(seasonalExportPilot&&await fav.getAttribute('open')===null)await fav.locator(':scope > summary').click();
   assert.ok((await fav.locator('thead').textContent()||'').includes(secondary),'Original companion appears as second numeric field');
   assert.equal(await fav.locator('thead th').count(),3,'Seasonal native pair has both variable columns');
   // Real Chrome verifies the shared map dialog, not merely the 2-column
   // point-value table. Check each assigned device/theme for one focusable
   // dialog and two separately sourced original values at one coordinate.
   const centerProbe=page.getByRole('button',{name:'Wert am Kartenmittelpunkt anzeigen',exact:true});
   await centerProbe.waitFor();
   assert.equal(await page.locator('.mid-model-map-probe-center').count(),1,'One map center probe for both model layers');
   // DOM hit-testing is viewport-relative; verify actual overlap only after
   // the control is scrolled into the visible browser viewport.
   await centerProbe.scrollIntoViewIfNeeded();
   const hit=await centerProbe.evaluate(button=>{
    const rect=button.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
    const element=document.elementFromPoint(x,y);
    const badge=button.closest('.radarmap')?.querySelector('.composite-map-status');
    const bounds=badge?.getBoundingClientRect();
    return {ok:element===button||button.contains(element),at:{x,y},
     button:{top:rect.top,bottom:rect.bottom},badge:bounds?{top:bounds.top,bottom:bounds.bottom}:null,
     interceptedBy:element?.className?.toString().slice(0,100)};
   });
   assert.ok(hit.ok,'Map probe hit-target must not be covered in '+width+'px '+theme+' '+design+': '+JSON.stringify(hit));
   await centerProbe.focus();
   assert.equal(await centerProbe.evaluate(el=>document.activeElement===el),true,'Active map point button retains keyboard focus');
   await centerProbe.click();
   const groupedProbe=page.getByRole('dialog',{name:/^Kartenwerte ·/});
   await groupedProbe.waitFor();
   const probeRows=groupedProbe.locator('.mid-model-map-probe__row');
   assert.equal(await probeRows.count(),2,'Seasonal overlay exposes both original fields in one popup');
   const probeLabels=await groupedProbe.locator('.mid-model-map-probe__row-label').allTextContents();
   assert.deepEqual(probeLabels.map(x=>x.trim()),['Niederschlag · 1 h',secondary],'Neither precipitation nor companion may be dropped');
   assert.equal(await groupedProbe.locator('.mid-model-map-probe__source').count()>=2,true,'Each field retains visible provenance');
   // Synthetic original ICON-D2 seasonal fields: 1-h precipitation = 1 mm;
   // paired 2-m temperature or 10-m gust = 15 °C / 15 km/h at every cell.
   await page.waitForFunction(()=>{
    const rows=[...document.querySelectorAll('.mid-model-map-probe__row')];
    return rows.length===2&&rows.every(row=>row.querySelector('.mid-model-map-probe__value')?.getAttribute('aria-busy')==='false');
   });
   const probeValues=(await groupedProbe.locator('.mid-model-map-probe__value').allTextContents()).map(x=>x.replace(/\s+/g,' ').trim());
   assert.match(probeValues[0],/(?:^|\s)1(?:[,.]0+)?\s*mm\b/,'The first original value is the 1-h fixture precipitation, not pending or NoData');
   assert.match(probeValues[1],id==='winter-berge'?/(?:^|\s)15(?:[,.]0+)?\s*°C\b/:/(?:^|\s)15(?:[,.]0+)?\s*km\/h\b/,'The paired original value retains its numerical reading and displayed unit');
   const probeBounds=await groupedProbe.boundingBox(),probeViewport=page.viewportSize();
   assert.ok(probeBounds&&probeBounds.x>=-1&&probeBounds.x+probeBounds.width<=probeViewport.width+1&&
    probeBounds.y>=-1&&probeBounds.y+probeBounds.height<=probeViewport.height+1,
    'Combined popup must fit horizontally and vertically on mobile and landscape');
   await page.keyboard.press('Escape');
   await groupedProbe.waitFor({state:'hidden'});

   if(seasonalExportPilot){
   // A real installed Chrome may expose native Web Share. Explicitly test the
   // ordinary fallback-download path; native iOS sharing needs a device check.
   await page.evaluate(()=>Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false}));
   // Exercise both downloadable export formats in a real browser. SVG alone
   // does not prove the SVG-to-Canvas PNG route or PNG decoding.
   for(const format of ['SVG','PNG']){
    const pending=page.waitForEvent('download',{timeout:25000}).catch(async e=>{
     const status=await page.locator('.unified-layer-status').allTextContents();
     const alerts=await page.locator('[role="alert"]').allTextContents();
     throw new Error('Seasonal '+format+' fallback-download missing: '+id+' | map='+JSON.stringify(status)+
      ' | alerts='+JSON.stringify(alerts)+' | browser='+JSON.stringify(errors.slice(-5))+' | '+String(e));
    });
    await page.getByRole('button',{name:'Komposit + Ortswerte · '+format,exact:true}).click();
    const downloaded=await pending,bytes=readFileSync(await downloaded.path());
    assert.match(downloaded.suggestedFilename(),new RegExp('^MID-ICON-D2-'+id+'-.*\\.'+format.toLowerCase()+'$'));
    if(format==='SVG'){
     const svg=bytes.toString('utf8');
     assert.ok(svg.includes('image-rendering:crisp-edges'),'Native NoData edges must not be smoothed in SVG');
     assert.ok(svg.includes('data:image/png;base64,'),'SVG retains the native raster data URI');
     assert.ok(svg.includes(caption),'Export must not fabricate precipitation phase or gust interval');
    }else{
     assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10],'Real PNG signature');
     assert.equal(bytes.subarray(12,16).toString('ascii'),'IHDR','PNG image header');
     assert.equal(bytes.readUInt32BE(16),1200,'Native export PNG width');
     assert.ok(bytes.readUInt32BE(20)>=1130,'Native export PNG height');
     assert.ok(bytes.length>10000,'PNG contains a nontrivial rendered payload');
     // Decode the downloaded PNG with Chrome itself. This synthetic data
     // test is not a claim of Safari or native iOS pixel parity.
     const png=await page.evaluate(async encoded=>{
      const data=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
      const bitmap=await createImageBitmap(new Blob([data],{type:'image/png'}));
      try{
       const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
       const context=canvas.getContext('2d',{willReadFrequently:true});
       if(!context)throw new Error('Downloaded PNG cannot be painted to browser canvas');
       context.drawImage(bitmap,0,0);
       const pixels=context.getImageData(0,0,bitmap.width,bitmap.height).data;
       const colors=new Set();
       for(let y=180;y<Math.min(bitmap.height,900);y+=30)for(let x=60;x<Math.min(bitmap.width,690);x+=30){
        const offset=(y*bitmap.width+x)*4;
        if(pixels[offset+3]>0)colors.add(pixels[offset]+','+pixels[offset+1]+','+pixels[offset+2]);
       }
       return {width:bitmap.width,height:bitmap.height,colorCount:colors.size};
      }finally{bitmap.close()}
     },bytes.toString('base64'));
     assert.equal(png.width,1200,'Browser-decoded PNG retains SVG canvas width');
     assert.ok(png.height>=1130,'Browser-decoded PNG retains SVG canvas height');
     assert.ok(png.colorCount>=2,'Downloaded PNG contains visible pixels, not a blank image');
    }
   }
   }
   assert.equal(await page.locator('.maplibregl-map').count(),initialMaps,'One retained MapLibre instance');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'Seasonal map fits viewport without horizontal page overflow');
  }
  await page.getByLabel('Parameter-Layer').selectOption('temperature');
  await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('Rastertermin'));
 }
 await verifyGroupedSelectors(page);
 const mapIdentity=await page.locator('.maplibregl-map').evaluate(el=>{el.dataset.qaIdentity='original';return true});assert.ok(mapIdentity);
 if(width===390&&theme==='light')await page.screenshot({path:join(screenshotRoot,'mid-unified-model-390.png'),fullPage:true});
 await page.evaluate(()=>performance.clearResourceTimings());
 await timelineRange.fill('0');
 await page.getByLabel('Modell für Parameter').selectOption('icon');await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('ICON Global'));
 await page.getByRole('button',{name:'Linien',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('DWD-Originaleinheit'));
 await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('styles=qa_isoline_label'))).catch(async error=>{console.error('WMS line request failure',{width,theme,design,status:await page.locator('.unified-layer-status').innerText(),requests:requests.filter(u=>u.includes('weather-map-wms')).slice(-12),resourceCount:await page.evaluate(()=>performance.getEntriesByType('resource').length)});throw error});
 const favoriteWmsPanel=page.locator('.unified-favorites');if(await favoriteWmsPanel.getAttribute('open')===null)await favoriteWmsPanel.locator(':scope > summary').click();await page.waitForFunction(()=>document.querySelector('.unified-favorites tbody')?.textContent.includes('12,4'));assert.equal(await page.locator('.unified-favorites thead th').count(),2,'Compact selected-layer point table');
 await page.getByRole('button',{name:'Flächen',exact:true}).click();
 assert.equal(await page.locator('.maplibregl-map').getAttribute('data-qa-identity'),'original','Changing model must not remount map');
 await page.getByRole('button',{name:'Modell zuerst',exact:true}).click();await page.getByLabel('Modell für Parameter').selectOption('icon-eps');
 const epsParameters=await page.getByLabel('Parameter-Layer').locator('option').evaluateAll(options=>options.map(o=>o.value));assert.ok(epsParameters.includes('gust-probability')&&!epsParameters.includes('gust')&&!epsParameters.includes('temperature'),'Model-first filters incompatible parameters');await verifyGroupedSelectors(page);
 await page.getByRole('button',{name:'Parameter zuerst',exact:true}).click();await page.getByLabel('Parameter-Layer').selectOption('synoptic');
 await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('INIT')).catch(async error=>{console.error('Synoptic selection',width,theme,design,{parameter:await page.getByLabel('Parameter-Layer').inputValue(),model:await page.getByLabel('Modell für Parameter').inputValue(),status:await page.locator('.unified-layer-status').innerText()},requests.filter(u=>u.includes('/ruc/')).slice(-12));throw error});
 await page.waitForFunction(()=>{const text=document.querySelector('.unified-layer-status')?.textContent||'';return text.includes('INIT')&&!text.includes('Rohdaten laden')}).catch(async error=>{console.error('Synoptic state',await page.locator('.unified-layer-status').innerText(),requests.filter(u=>u.includes('weather-map-wms')).slice(-10));throw error});await verifyPresentationHint('MSL-Isobaren');
 const synopticChoices=await page.getByLabel('Modell für Parameter').locator('option').evaluateAll(rows=>rows.filter(row=>!row.disabled).map(row=>row.value));for(const id of ['icon-d2','icon-eu','icon','gfs','ifs'])assert.ok(synopticChoices.includes(id),'Published optional D2 hours must preserve every synoptic model choice: '+id);
 assert.equal(await page.getByLabel('Modell für Parameter').inputValue(),'icon-d2');assert.ok(await page.getByLabel('Parameter-Layer').locator('optgroup').count()>=5);
 const keyboardMap=page.getByLabel('Wetterkarte mit Zeitsteuerung',{exact:true});await chooseTerm('0');await keyboardMap.focus();await page.keyboard.press('ArrowRight');assert.equal(await directIndex(),'1');await page.keyboard.press('ArrowLeft');assert.equal(await directIndex(),'0');await page.keyboard.press('ArrowLeft');assert.equal(await directIndex(),'0','Timeline clamps at its first real term');await page.keyboard.press('Control+ArrowRight');assert.equal(await directIndex(),'0','Modified shortcuts remain untouched');
 const opacityRange=page.getByLabel('Modell-Deckkraft'),originalOpacity=await opacityRange.inputValue();await opacityRange.fill('43');await opacityRange.press('ArrowRight');assert.ok(Number(await opacityRange.inputValue())>43,'Range key must adjust the native opacity slider');const focusInfo=await opacityRange.evaluate(el=>({focused:document.activeElement===el,activeTag:document.activeElement?.tagName,activeLabel:document.activeElement?.getAttribute('aria-label'),activeRole:document.activeElement?.getAttribute('role'),value:el.value,connected:el.isConnected}));assert.equal(focusInfo.focused,true,'Range retains keyboard focus: '+JSON.stringify(focusInfo));assert.equal(await directIndex(),'0','Range control must not advance the map timeline');await opacityRange.fill(originalOpacity);if(width===390&&theme==='light'&&design==='classic'){const info=page.getByRole('button',{name:'Karteninhalt und Darstellung erklären',exact:true}),pop=page.getByRole('dialog',{name:'Karteninhalt und Darstellung erklären',exact:true});await info.click();await pop.waitFor();await page.keyboard.press('Escape');await pop.waitFor({state:'hidden'});await opacityRange.focus();await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await opacityRange.evaluate(el=>document.activeElement===el),true,'Info-dialog return focus must not steal a newly focused slider')}
 await page.waitForFunction(()=>window.__qaMap.getStyle().layers.some(l=>l.id.includes('synoptic-theta-contours')&&l.type==='line'));
 assert.ok(await page.evaluate(()=>{const layers=window.__qaMap.getStyle().layers;return !layers.some(l=>l.id.includes('synoptic-humidity')&&l.type==='symbol')&&layers.filter(l=>l.id.includes('synoptic-theta-contours')&&l.type==='line').every(l=>window.__qaMap.getPaintProperty(l.id,'line-color')==='#666666')}),'RH700 has no labels; Theta-E uses neutral grey contours');

 assert.equal(await page.evaluate(()=>window.__qaMap.getStyle().layers.some(l=>l.id.startsWith('synoptic-pressure-centers'))),true,'Composite shows the producer centres together with its isobars');
 const density=await page.evaluate(()=>{const m=window.__qaMap,dash=m.getPaintProperty('synoptic-pressure-line-dashed','line-dasharray');m.jumpTo({zoom:4});const low=m.getZoom();m.jumpTo({zoom:7});return {dash,low,high:m.getZoom(),fine:m.getStyle().layers.find(l=>l.id==='synoptic-pressure-line-dashed'),coarse:m.getStyle().layers.find(l=>l.id==='synoptic-pressure-line-dashed-coarse')};});assert.deepEqual(density.dash,[3,2]);assert.deepEqual(density.fine.filter[2],['<',['get','level'],1013]);assert.equal(density.fine.minzoom,7);assert.equal(density.coarse.maxzoom,5);assert.equal(density.low,4);assert.equal(density.high,7);
 for(const [zoom,expected] of [[4,[1000,1005,1010]],[7,[1000,1005,1006,1007,1008,1010,1012,1016,1024]],[9,[1000,1005,1006,1007,1008,1010,1012,1016,1024]]]){await page.evaluate(z=>window.__qaMap.jumpTo({zoom:z,center:[8,51]}),zoom);await page.waitForFunction(levels=>{const m=window.__qaMap,ids=m.getStyle().layers.filter(l=>l.id.startsWith('synoptic-pressure-line')).map(l=>l.id);return JSON.stringify([...new Set(m.queryRenderedFeatures({layers:ids}).map(f=>f.properties.level))].sort((a,b)=>a-b))===JSON.stringify(levels)},expected);}
 assert.ok(requests.some(u=>u.endsWith('icon-d2-000.bin')||u.endsWith('icon-d2-003.bin')),'Integrity-bound five-component object loaded');
 assert.ok(!requests.some(u=>u.includes('layers=dwd%3AIcon_reg025_fd_pl_T')),'No T850 substitution for Theta-E');
 await page.getByLabel('Modell-Deckkraft').fill('100');
 // A delayed next term must retain the previous rendered image and its valid time.
 await page.waitForFunction(()=>window.__qaMap?.getStyle().layers.some(l=>l.id.startsWith('synoptic-thetae-layer-')&&window.__qaMap.getPaintProperty(l.id,'raster-opacity')>.99));
 const oldSynopticStatus=await page.locator('.unified-layer-status').innerText(),lastTerm=String(await direct.locator('option').count()-1);heldSynoptic='icon-d2-048.bin';releaseSynoptic=null;const firstSynopticPending=new Promise(resolve=>{synopticReached=resolve});await chooseTerm(lastTerm);await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('Neuer Termin lädt'));
 assert.ok((await page.locator('.unified-layer-status').innerText()).includes(oldSynopticStatus.split(' · ')[1]),'Old frame valid time remains truthful while requesting a successor');
 assert.ok(await page.evaluate(()=>window.__qaMap.getStyle().layers.some(l=>l.id.startsWith('synoptic-thetae-layer-')&&window.__qaMap.getPaintProperty(l.id,'raster-opacity')>.99)),'Old image stays fully visible during deferred fetch');
 await waitForHeldSynoptic(firstSynopticPending);assert.ok(releaseSynoptic,'Deferred request is actually pending');releaseSynoptic();heldSynoptic=null;await page.waitForFunction(()=>!document.querySelector('.unified-layer-status')?.textContent.includes('Neuer Termin lädt'));
 await page.waitForFunction(()=>window.__qaMap.getStyle().layers.filter(l=>l.id.startsWith('synoptic-thetae-layer-')).length===1);await chooseTerm('0');await page.waitForFunction(()=>!document.querySelector('.unified-layer-status')?.textContent.includes('Neuer Termin lädt'));
 heldSynoptic='icon-d2-042.bin';releaseSynoptic=null;const failedSynopticPending=new Promise(resolve=>{synopticReached=resolve});failSynoptic=true;await chooseTerm(String(Number(lastTerm)-1));await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('Neuer Termin lädt'));await waitForHeldSynoptic(failedSynopticPending);assert.ok(releaseSynoptic);releaseSynoptic();heldSynoptic=null;await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('Prüfsumme ungültig'));assert.ok(await page.evaluate(()=>window.__qaMap.getStyle().layers.some(l=>l.id.startsWith('synoptic-thetae-layer-'))),'Failed successor does not clear the prior frame');failSynoptic=false;await chooseTerm('0');
 synopticMissing=true;await page.locator('.unified-source-info').last().locator('summary').click();await page.getByRole('button',{name:'Rasterkatalog aktualisieren',exact:true}).click();await page.getByRole('button',{name:'Synoptik erneut laden',exact:true}).waitFor();assert.ok((await page.locator('.unified-layer-status').innerText()).includes('noch nicht veröffentlicht'));synopticMissing=false;await page.getByRole('button',{name:'Synoptik erneut laden',exact:true}).click();await page.waitForFunction(()=>{const t=document.querySelector('.unified-layer-status')?.textContent||'';return t.includes('INIT')&&!t.includes('Rohdaten laden')});await verifyPresentationHint('MSL-Isobaren');

 await page.getByLabel('Modell für Parameter').selectOption('icon-eu');await page.waitForFunction(ms=>document.querySelector('[aria-label="Kartentermin auswählen"] option:last-child')?.textContent.includes(new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',timeZone:'Europe/Berlin'}).format(new Date(ms))),runMs+72*hour);const horizonTime=Math.floor((runMs+72*hour)/1000),horizonOption=direct.locator(`option[data-valid-time="${horizonTime}"]`);await chooseTerm({label:await horizonOption.innerText()});await keyboardMap.focus();await page.keyboard.press('ArrowRight');assert.equal(Number(await direct.locator('option:checked').getAttribute('data-valid-time')),horizonTime,'Keyboard clamps at the published horizon');await page.waitForFunction(expected=>{
   const status=document.querySelector('.unified-layer-status')?.textContent||'';
   const time=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(new Date(expected));
   return status.includes('ICON-EU')&&status.includes(time)&&!status.includes('Rohdaten laden')&&!status.includes('Neuer Termin lädt');
  },runMs+72*hour,{timeout:30000}).catch(async error=>{
   console.error('Exact +72h source field did not become ready',{width,theme,design,model:await page.getByLabel('Modell für Parameter').inputValue(),term:await directIndex(),selectedTime:await direct.locator('option:checked').getAttribute('data-valid-time'),status:await page.locator('.unified-layer-status').innerText(),recentBinaryRequests:requests.filter(url=>url.endsWith('.bin')).slice(-15)});
   throw error;
  });assert.ok(requests.some(u=>u.endsWith('icon-eu-072.bin')),'The real +72h SHA-verified original object reaches the common map before the status becomes ready');const selectedValidTime=await direct.locator('option:checked').getAttribute('data-valid-time');assert.equal(Number(selectedValidTime),Math.floor((runMs+72*hour)/1000));holdCatalog=true;releaseCatalog=null;const cataloguePending=new Promise(resolve=>{catalogBlocked=resolve});await page.getByRole('button',{name:'Rasterkatalog aktualisieren',exact:true}).click();await Promise.race([cataloguePending,new Promise((_,reject)=>{const timer=setTimeout(()=>reject(new Error('Catalogue refresh never reached the held fixture request')),30000);cataloguePending.then(()=>clearTimeout(timer))})]);await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.getAttribute('aria-busy')==='true');assert.ok(releaseCatalog,'The refresh request is held at the actual catalogue boundary');assert.equal(await direct.locator('option:checked').getAttribute('data-valid-time'),selectedValidTime,'Selected valid time remains visible during a delayed catalogue refresh');assert.equal(await page.getByLabel('Modell für Parameter').inputValue(),'icon-eu');holdCatalog=false;releaseCatalog();await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.getAttribute('aria-busy')==='false');assert.equal(await direct.locator('option:checked').getAttribute('data-valid-time'),selectedValidTime,'Selected valid time survives the completed catalogue refresh');await page.getByLabel('Modell für Parameter').selectOption('icon-d2');await page.waitForFunction(expected=>Number(document.querySelector('[aria-label="Kartentermin auswählen"] option:checked')?.getAttribute('data-valid-time'))===expected,Math.floor((runMs+48*hour)/1000));assert.ok(await direct.locator('option').count()>=13,'The shorter model retains its real forecast terms when switching from +72h');
 for(const [modelId,end] of [['gfs',384],['ifs',360]]){await page.getByLabel('Modell für Parameter').selectOption(modelId);const endTime=Math.floor((runMs+end*hour)/1000);await page.waitForFunction(ms=>Boolean(document.querySelector('[aria-label="Kartentermin auswählen"] option[data-valid-time="'+ms+'"]')),endTime);const option=direct.locator(`option[data-valid-time="${endTime}"]`),endLabel=await option.innerText();assert.match(endLabel,/\b(?:Mo|Di|Mi|Do|Fr|Sa|So)\b/,'Long-range dropdown includes two-letter weekday');await chooseTerm({label:endLabel});await page.waitForFunction(ms=>{const text=document.querySelector('.unified-layer-status')?.textContent||'',date=new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',timeZone:'Europe/Berlin'}).format(new Date(ms));return text.includes(date)&&!text.includes('Neuer Termin lädt')&&!text.includes('Rohdaten laden')},endTime*1000);await keyboardMap.focus();await page.keyboard.press('ArrowRight');assert.equal(Number(await direct.locator('option:checked').getAttribute('data-valid-time')),endTime,'Keyboard reaches and clamps at complete model horizon');assert.ok(requests.some(u=>u.endsWith(`${modelId}-${end}.bin`)),'Published endpoint reaches the common map');}await page.getByLabel('Modell für Parameter').selectOption('icon-d2');await page.waitForFunction(ms=>Number(document.querySelector('[aria-label="Kartentermin auswählen"] option:checked')?.getAttribute('data-valid-time'))===ms,Math.floor((runMs+48*hour)/1000));
 if(profileMemory){
  const session=await context.newCDPSession(page),tracePath=process.env.MID_MAP_TRACE==='1'?join(screenshotRoot,'mid-map-cycles-390-light-next.json'):null;
  let tracing=false;
  try{
   if(tracePath){await browser.startTracing(page,{path:tracePath,screenshots:false,categories:['devtools.timeline','v8','blink.user_timing']});tracing=true;}
   memoryProfile=await profileMapCycles(session,async()=>{
    for(const [id,label] of [['icon-eu','DWD ICON-EU'],['icon-d2','DWD ICON-D2']]){
     await page.getByLabel('Modell für Parameter').selectOption(id);
     await page.waitForFunction(label=>{const el=document.querySelector('.unified-layer-status'),text=el?.textContent||'';return el?.getAttribute('aria-busy')==='false'&&text.includes(label)&&text.includes('INIT')&&!text.includes('Rohdaten laden')&&!text.includes('Neuer Termin lädt')},label);
     await page.waitForFunction(()=>window.__qaMap.getStyle().layers.filter(l=>l.id.startsWith('synoptic-thetae-layer-')).length===1);
    }
    assert.equal(await page.locator('.maplibregl-map').count(),1,'Cycle returns to one map');
    assert.equal(await page.locator('.maplibregl-map').getAttribute('data-qa-identity'),'original','No map reconstruction during stress cycles');
   });
   memoryProfile.tracePath=tracePath;
  }finally{try{if(tracing)await browser.stopTracing();}finally{await session.detach();}}
 }
 assert.equal(await page.locator('.maplibregl-map').getAttribute('data-qa-identity'),'original');
 await page.getByRole('button',{name:'Parameter zuerst',exact:true}).click();await page.getByLabel('Parameter-Layer').selectOption('thetae');assert.deepEqual(await page.getByLabel('Modell für Parameter').locator('option').evaluateAll(options=>options.filter(o=>!o.disabled).map(o=>o.value)),['icon-d2-ruc','icon-d2','icon-eu','icon','ifs','gfs'],'ThetaE offers only qualified native provider IDs, grouped by family and fine-to-coarse raster resolution');await verifyGroupedSelectors(page);
 await page.getByLabel('Parameter-Layer').selectOption('geopotential');await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('INIT')&&!document.querySelector('.unified-layer-status')?.textContent.includes('Rohdaten laden')&&window.__qaMap.getStyle().layers.some(layer=>layer.id.startsWith('synoptic-height')));await verifyPresentationHint('Höhenlinien');assert.equal(await page.getByRole('button',{name:'Flächen',exact:true}).isDisabled(),true);assert.ok(!requests.some(u=>u.includes('layers=dwd%3AIcon_reg025_fd_pl_GH')),'500hPa uses native contours, never stepped WMS');
 const timeline=timelineRange;await timeline.fill(await timeline.getAttribute('max'));await timeline.dispatchEvent('change');await page.waitForFunction(()=>document.querySelector('.composite-map-status')?.textContent.includes('Modellprognose'));
 await page.getByRole('button',{name:'Jetzt',exact:true}).click();
 // A stored RUC pair gives way as soon as one model publishes the complete overview.
 await page.getByLabel('Parameter-Layer').selectOption('winter-berge');await page.getByLabel('Modell für Parameter').selectOption('icon-d2-ruc');overviewPublished=true;await measuredReload();
 await page.waitForFunction(()=>document.querySelector('select[aria-label="Modell für Parameter"]')?.value==='icon-eu');assert.equal(await page.getByLabel('Parameter-Layer').inputValue(),'winter-berge');
 assert.deepEqual(await page.getByLabel('Modell für Parameter').locator('option').evaluateAll(options=>options.filter(o=>!o.disabled).map(o=>o.value)),['icon-eu'],'Only models with the complete overview are offered');
 await page.locator('.maplibregl-map').evaluate(el=>{el.dataset.qaIdentity='original'});
 await page.getByLabel('Parameter-Layer').selectOption('wind');await page.getByRole('button',{name:'Flächen',exact:true}).click();
 for(const [parameterId,modelId,label,file] of [['wind','icon-eu','ICON-EU','icon-eu-wind-'],['gust','icon-eu','ICON-EU','icon-eu-gust-'],['gust','icon','ICON Global','icon-gust-'],['precipitation','icon','ICON Global','icon-precipitation-'],['cloud','icon','ICON Global','icon-cw-'],['cloud','icon-eu','ICON-EU','icon-eu-cw-'],['winter-berge','icon-eu','ICON-EU','icon-eu-ov-'],['sommer-gewitter','icon-eu','ICON-EU','icon-eu-ov-'],['snowdepth','icon-d2','ICON-D2','icon-d2-snowdepth-'],['snowlimit','icon-d2','ICON-D2','icon-d2-snowlimit-'],['snowdepth','icon-eu','ICON-EU','icon-eu-snowdepth-'],['snowlimit','icon-eu','ICON-EU','icon-eu-snowlimit-'],['snowdepth','icon','ICON Global','icon-snowdepth-']]){
  await page.getByLabel('Parameter-Layer').selectOption(parameterId);await page.getByLabel('Modell für Parameter').selectOption(modelId);
  await page.waitForFunction(name=>{const text=document.querySelector('.unified-layer-status')?.textContent||'';return text.includes(name)&&text.includes('Rastertermin')&&!text.includes('lädt')},label).catch(async error=>{console.error('ICON surface map',{width,theme,parameterId,modelId,status:await page.locator('.unified-layer-status').innerText()});throw error});
  assert.ok(requests.some(url=>url.split('/').at(-1).startsWith(file)),`${label} ${parameterId}: verified original field is loaded`);
  if(file.endsWith('-ov-')){const winter=parameterId==='winter-berge';await page.waitForFunction(()=>window.__qaMap.getStyle().layers.some(layer=>layer.id.startsWith('overview-composite')&&layer.type==='raster'));assert.equal(await page.locator('.overview-legend').getByText(winter?'Schneehöhe':'Temperatur 2 m').count(),1,'Each overview names its ground layer');assert.equal(await page.getByLabel(winter?'Schichtdicke 500–1000 hPa':'Böen-Linien ab 50 km/h').isChecked(),winter)}
  assert.equal(await page.getByText('Zusätzliche Isobaren mit Hoch- und Tiefzentren desselben Modelltermins').count(),0,'No isobar switch without a pressure field of the same catalogue');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${label} ${parameterId}: no overflow`);
 }
 await page.getByLabel('Parameter-Layer').selectOption('cloud');await page.getByLabel('Modell für Parameter').selectOption('gdps');
 await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('ECCC-Originaldarstellung'));
 await page.waitForFunction(()=>{const text=document.querySelector('.unified-layer-status')?.textContent||'';return text.includes('ECCC-Originaldarstellung')&&!text.includes('Kacheln laden')});
 assert.ok(requests.some(u=>u.includes('provider=geomet')&&u.includes('layers=GDPS_15km_TotalCloudCover')),'GDPS uses only the approved GeoMet provider');
 failGdps=true;await page.getByLabel('Parameter-Layer').selectOption('sigwx');
 await page.waitForFunction(()=>{
  const button=[...document.querySelectorAll('button')].find(element=>element.textContent==='Zum Modelltermin');
  if(button){button.click();return true}
  return window.__qaMap.getStyle().layers.some(layer=>layer.id.startsWith('cloud-weather-'));
 });
 await page.getByRole('button',{name:'Wolken und Wetter erneut laden'}).waitFor().catch(async error=>{
  // Exact in-browser evidence for a failed injected GDPS tile. Never turn a missing
  // 502 error/visible retry into a synthetic PASS, a blind extra retry or a NoData=0.
  const diagnostics=await page.evaluate(()=>{
   const map=window.__qaMap,style=map?.getStyle(),ids=(style?.layers??[]).filter(l=>l.id.startsWith('cloud-weather-')).map(l=>({id:l.id,source:l.source}));
   return {parameter:document.querySelector('[aria-label="Parameter-Layer"]')?.value,
    model:document.querySelector('[aria-label="Modell für Parameter"]')?.value,
    status:document.querySelector('.unified-layer-status')?.textContent,
    map:map?{zoom:map.getZoom(),center:map.getCenter().toArray(),isMoving:map.isMoving(),tiles:ids.map(row=>({...row,sourceLoaded:row.source?map.isSourceLoaded(row.source):null}))}:null,
    retryButtons:[...document.querySelectorAll('button')].map(b=>b.textContent?.trim()).filter(t=>t?.includes('erneut laden'))};
  }).catch(e=>({diagnosticError:String(e)}));
  const gdpsRequests=requests.filter(u=>u.includes('layers=GDPS_15km_PrecipType-Instant'));
  console.error('GDPS injected-502 retry visibility MISSING (must fail)',JSON.stringify({width,theme,design,failedWmsArmed:failGdps,gdpsRequestCount:gdpsRequests.length,gdpsRequests:gdpsRequests.slice(-4),diagnostics}));
  throw error;
 });
 const gdpsWeatherGetMaps=()=>requests.filter(value=>{const url=new URL(value);return url.searchParams.get('layers')==='GDPS_15km_PrecipType-Instant'&&url.searchParams.get('request')?.toLowerCase()==='getmap'});
 assert.ok(gdpsWeatherGetMaps().length>0,'Visible retry follows an actual GDPS weather GetMap');
 failGdps=false;const beforeRetry=gdpsWeatherGetMaps().length;
 // A recovered original source may unmount the retry button before click.
 // Accept that only if a fresh GDPS GetMap and ready INIT prove recovery.
 let retryClickError=null;
 try{await page.getByRole('button',{name:'Wolken und Wetter erneut laden'}).click()}
 catch(error){retryClickError=error}
 if(retryClickError)assert.equal(await page.getByRole('button',{name:'Wolken und Wetter erneut laden'}).count(),0,
  'Only an actually removed GDPS retry button may enter verified original recovery after click failure');
 await page.waitForFunction(()=>{const text=document.querySelector('.unified-layer-status')?.textContent||'';return text.includes('INIT')&&!text.includes('wird geprüft')&&!text.includes('laden')}).catch(error=>{throw retryClickError||error});
 assert.ok(gdpsWeatherGetMaps().length>beforeRetry,'Retry or verified original recovery must issue a fresh GDPS GetMap');
 if(retryClickError)console.log('Original GDPS auto recovery verified after retry button unmount');assert.equal(await page.getByRole('button',{name:'Linien',exact:true}).isDisabled(),true);assert.ok(requests.some(u=>u.includes('layers=GDPS_15km_PrecipType-Instant')&&u.includes('dim_reference_time=')),'Combined GDPS uses instant precipitation type with explicit init');await page.locator('.cloud-weather-legend summary').click();assert.match(await page.locator('.cloud-weather-legend').innerText(),/Keine vollständige Nebel/);
 await page.getByLabel('Modell für Parameter').selectOption('icon-d2');await page.getByRole('button',{name:'Raster + Ortswerte · SVG'}).waitFor();await page.waitForFunction(()=>document.querySelector('.unified-favorites tbody')?.textContent.includes('15 % Wolken'));assert.match(await page.locator('.cloud-weather-legend').innerText(),/Modell-Wolkenbild/);assert.equal(await page.locator('.maplibregl-map').getAttribute('data-qa-identity'),'original');await verifyGroupedSelectors(page);
 await page.getByLabel('Modell für Parameter').selectOption('icon-eu');await page.waitForFunction(()=>document.querySelector('.unified-favorites tbody')?.textContent.includes('75 % Wolken'));const euCloudLabel=await page.getByLabel('Modell für Parameter').locator('option[value="icon-eu"]').innerText();assert.match(euCloudLabel,/🇩🇪 DWD ICON-EU · 14 km Raster/,'ICON-EU cloud/WW selector uses verified native 14 km grid, never WMS 0,0625°');if(width===390&&theme==='light'&&design==='next')await page.screenshot({path:join(screenshotRoot,'mid-cloud-weather-390.png'),fullPage:true});
 // .437: phase markers require radar echoes; non-radar model/cloud views must have none.
 assert.equal(await page.locator('.mid-synop-symbol-button,.radar-phase-symbol').count(),0,'No unbacked phase marker on a cloud/model map');

 await page.getByLabel('Parameter-Layer').selectOption('observed');await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('RADOLAN'));assert.equal(await page.getByLabel('Modell für Parameter').inputValue(),'radolan');
 assert.ok(await page.evaluate(()=>window.__qaRasterEncodes>0),'Native filled rasters were actually generated');assert.equal(await page.evaluate(()=>window.__qaDataImageFetches),0,'Native image decode avoids fetch before navigation resets the counter');
 await page.getByLabel('Modell-Deckkraft').fill('43');await measuredReload();await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('RADOLAN'));assert.equal(await page.getByLabel('Modell-Deckkraft').inputValue(),'43','Immediate reload preserves layer settings');
 // One existing case on the measured spare shard covers the actual product
 // subtree, source acknowledgement and camera across native restoration.
 if(width===844&&theme==='light'&&design==='classic'){
  await page.waitForFunction(()=>window.__qaMap?.loaded()&&window.__qaMap.getStyle().layers.some(l=>l.id.startsWith('unified-model-field')));
  await page.evaluate(()=>window.__qaMap.jumpTo({center:[8.4,50.7],zoom:6.25,bearing:5,pitch:10}));
  const camera=await page.evaluate(()=>{const m=window.__qaMap;return[m.getCenter().toArray(),m.getZoom(),m.getBearing(),m.getPitch()]}),label=await page.locator('.unified-layer-status').innerText();
  // Bind any native restore failure to the actual phase, events and source state.
  // This is observation only: the existing deadline and success predicate stay exact.
  await page.evaluate(()=>{window.__qaRestoreEvents=[];for(const type of ['webglcontextlost','webglcontextrestored','style.load','error'])window.__qaMap.on(type,event=>{window.__qaRestoreEvents.push({type,message:event.error?.message??null});if(window.__qaRestoreEvents.length>40)window.__qaRestoreEvents.shift()})});
  for(const kind of ['context','worker']){
   console.log(`Map restore start · ${width}px ${theme} ${design} · ${kind}`);
   if(kind==='context'){
    await page.evaluate(()=>{window.__qaLoss=window.__qaMap.getCanvas().getContext('webgl2').getExtension('WEBGL_lose_context');if(!window.__qaLoss)throw Error('Real context loss unavailable');window.__qaLoss.loseContext()});
    await page.locator('.map-availability-error').waitFor();await page.evaluate(()=>window.__qaLoss.restoreContext());
   }else await page.evaluate(async()=>{const pool=window.__qaMap.style.dispatcher.workerPool;if(typeof pool?.restart!=='function')throw Error('Actual pool restart unavailable');await pool.restart()});
   try{
    await page.waitForFunction(()=>!document.querySelector('.map-availability-error')&&window.__qaMap.loaded()&&window.__qaMap.getStyle().layers.some(l=>l.id.startsWith('unified-model-field')));
   }catch(error){
    const state=await page.evaluate(()=>{const map=window.__qaMap,style=map.getStyle();return {events:window.__qaRestoreEvents,loaded:map.loaded(),styleLoaded:map.isStyleLoaded(),layers:style?.layers?.map(layer=>layer.id),sources:Object.keys(style?.sources??{}).map(id=>({id,loaded:map.isSourceLoaded(id)})),error:document.querySelector('.map-availability-error')?.textContent,status:document.querySelector('.unified-layer-status')?.textContent}}).catch(diagnosticError=>({diagnosticError:String(diagnosticError)}));
    console.error('Map restore failure',JSON.stringify({width,theme,design,kind,state}));
    throw error;
   }
   console.log(`Map restore passed · ${width}px ${theme} ${design} · ${kind}`);
   assert.equal(await page.locator('.unified-layer-status').innerText(),label,'Recovery preserves the actual selected source/time status');
   assert.deepEqual(await page.evaluate(()=>{const m=window.__qaMap;return[m.getCenter().toArray(),m.getZoom(),m.getBearing(),m.getPitch()]}),camera,'Recovery preserves the actual user camera');
   assert.equal(await page.locator('.maplibregl-canvas').count(),1);
  }
 }
 await page.getByRole('button',{name:'Modell / Messraster'}).click();await measuredReload();await page.getByRole('button',{name:'Modell / Messraster'}).waitFor();assert.equal(await page.getByRole('button',{name:'Modell / Messraster'}).getAttribute('aria-pressed'),'false');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'No page overflow');assert.equal(await page.evaluate(()=>window.__qaDataImageFetches),0,'Decoded native images never cause a fetch that can race layer removal');assert.deepEqual(errors,[],'No browser runtime errors');assert.ok(!requests.some(u=>/mode=model-contours|mode=synoptic-analysis/.test(u)),'No obsolete synoptic/map fetch');assert.ok(!requests.some(u=>/https?:\/\/[^/]*rainviewer\.com/.test(u)),'RainViewer fallback must use the existing worker proxy, not external browser requests');
 // DWD's map service stays silent: the verified file of the same model takes over and is named as such.
 if(width===390){
  const silent=url=>/weather-map-(?:wms|metadata)/.test(url.href);await page.route(silent,()=>{});
  await page.evaluate(()=>{const key='mid:unified-map:v1',d=JSON.parse(localStorage.getItem(key));localStorage.setItem(key,JSON.stringify({...d,enabled:true,parameter:'temperature',modelId:'icon-eu',presentation:'auto'}))});await measuredReload();
  await page.getByText('Der DWD-Kartendienst antwortet nicht.').waitFor({timeout:25000});
  await page.waitForFunction(()=>window.__qaMap?.getStyle().layers.some(l=>l.id.startsWith('unified-model-field')&&l.type==='raster'));
  assert.match(await page.locator('.unified-layer-status').innerText(),/ICON-EU · Rastertermin/);assert.ok(requests.some(url=>url.split('/').at(-1).startsWith('icon-eu-ov-')),'The stand-in is the published overview field');
  assert.ok(await page.getByRole('button',{name:'DWD-Karte erneut laden'}).evaluate(b=>b.getBoundingClientRect().height>=44),'Touch target of the retry');
  await page.unroute(silent);await page.getByRole('button',{name:'DWD-Karte erneut laden'}).click();await page.getByText('Der DWD-Kartendienst antwortet nicht.').waitFor({state:'detached'});
 }
 omitIcon=true;await page.evaluate(()=>{const key='mid:unified-map:v1',d=JSON.parse(localStorage.getItem(key));localStorage.setItem(key,JSON.stringify({...d,enabled:true,parameter:'synoptic',modelId:'icon'}))});await measuredReload();await page.getByLabel('Modell für Parameter').waitFor();await page.waitForFunction(()=>document.querySelector('.unified-layer-status')?.textContent.includes('nicht verfügbar'));assert.equal(await page.getByLabel('Modell für Parameter').inputValue(),'icon');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mid:unified-map:v1')).modelId),'icon','Unavailable model preference survives reopen');
 // .368: exercise the actual RadarPanel, not a synthetic checkbox. PX metadata
 // in this fixture is deliberately unavailable; the saved choice must survive it.
 await page.evaluate(async()=>{const store=await import('/src/compositeSettings.ts');store.patchCompositeSettings({observationsEnabled:true,showRadar:true,highResolution:true})});
 async function openAdvanced(){const details=page.locator('.composite-advanced').first();await details.waitFor();if(await details.getAttribute('open')===null)await details.locator(':scope > summary').click();return details}
 let advanced=await openAdvanced();
 const pxToggle=()=>advanced.getByRole('button',{name:/Radar · 250 m/});
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('button')).some(b=>b.textContent.includes('Radar · 250 m')&&b.getAttribute('aria-pressed')==='true'&&b.textContent.includes('Daten nicht verfügbar')));
 assert.equal(await pxToggle().isDisabled(),false,'A retained unavailable PX choice can be switched off');
 await page.waitForFunction(()=>{const map=window.__qaMap,ids=Object.entries(map.getStyle().sources).filter(([,s])=>s.type==='vector').map(([id])=>id);return ids.length>0&&ids.every(id=>map.isSourceLoaded(id))});
 await page.evaluate(()=>{window.__qaReferenceSources=Object.entries(window.__qaMap.getStyle().sources).filter(([,s])=>s.type==='vector').map(([id])=>[id,window.__qaMap.getSource(id)])});
 await advanced.getByLabel('Ländergrenzen',{exact:true}).uncheck();await advanced.getByLabel('Straßen',{exact:true}).check();
 assert.equal(await page.evaluate(()=>window.__qaReferenceSources.every(([id,source])=>window.__qaMap.getSource(id)===source)),true,'Checkboxes retain the same live vector source and pending requests');
 await measuredReload();advanced=await openAdvanced();
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('button')).some(b=>b.textContent.includes('Radar · 250 m')&&b.getAttribute('aria-pressed')==='true'&&b.textContent.includes('Daten nicht verfügbar')));
 assert.equal(await advanced.getByLabel('Ländergrenzen',{exact:true}).isChecked(),false);assert.equal(await advanced.getByLabel('Straßen',{exact:true}).isChecked(),true);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mid:composite-settings:v3')).highResolution),true,'Unavailable metadata/reload must not erase the request');
 await pxToggle().click();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mid:composite-settings:v3')).highResolution),false,'First click persists explicit off immediately');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'Saved-state fallback text stays within the viewport');
 assert.deepEqual(errors,[],'No runtime errors during availability/reload/checkbox interaction');
 if(focusedCases)await page.screenshot({path:join(screenshotRoot,`mid-map-focused-${width}-${theme}.png`),fullPage:true});else if(width===390&&theme==='light')await page.screenshot({path:join(screenshotRoot,'mid-unified-map-390.png'),fullPage:true});if(perfEnabled){
   const last=await snapshotMapBrowserProbe(page,'end-case');if(last)perfPhases.push(last);
   perfRows.push({width,theme,design,caseKind:profileMemory?'isolated-memory-cycles':'functional-matrix',memoryProfile,readyMs:readyMs===null?null:Math.round(readyMs*100)/100,...summarizePhases(perfPhases)});
  }cases++;console.log(`Map case ${cases}: ${width}px ${theme} ${design} passed · ${((performance.now()-caseStarted)/1000).toFixed(1)} s`);await context.close();
}
/** #889: a visited map far away gives its WebGL renderer back while another is in use. */
async function verifyMapGpuLifecycle(){
 for(const real of [false,true])for(const [width,height] of [[390,844],[1024,768]]){
  const context=await browser.newContext({viewport:{width,height}});
  try{
   const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(()=>{
    const contexts=new Set(),original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...rest){const value=original.call(this,type,...rest);if(value&&/^webgl/.test(type))contexts.add(value);return value};
    window.__qaLiveGl=()=>[...contexts].filter(gl=>!gl.isContextLost()&&gl.canvas.isConnected).map(gl=>gl.drawingBufferWidth*gl.drawingBufferHeight);
   });
   await page.route('**/__qa-image-good.png',route=>route.fulfill({body:png,contentType:'image/png'}));
   await page.route('**/__qa-worker?**',route=>route.fulfill({json:{error:'No external source in lifecycle fixture'}}));
   await page.route('**/ruc/**',route=>route.fulfill({status:404,body:'No catalogue in lifecycle fixture'}));
   await page.goto(base+'/__map-qa?map-lifecycle-probe'+(real?'&real':''));
   const canvases=name=>page.locator(`[data-qa-map="${name}"] canvas.maplibregl-canvas`).count();
   const until=async(name,count)=>{for(let i=0;i<120&&await canvases(name)!==count;i++)await page.waitForTimeout(100);assert.equal(await canvases(name),count,`${name}: ${count} map renderer(s) at ${width}px, real=${real}`)};
   await until('compact',1);await until('large',1);
   // The distant second map starts, then rests while only the first is in use.
   await until('large',0);assert.equal((await page.evaluate(()=>window.__qaLiveGl())).length,1,'Exactly one live WebGL context');
   const events=async()=>JSON.parse(await page.getByTestId('qa-lifecycle-events').textContent());
   if(!real){
    await page.waitForFunction(()=>document.querySelector('[data-testid="qa-lifecycle-events"]').textContent.includes('painted'));
    await page.evaluate(()=>window.__qaMap.jumpTo({center:[9.5,51.5],zoom:8.25}));
   }
   await page.locator('[data-qa-map="large"]').scrollIntoViewIfNeeded();await until('large',1);await until('compact',0);
   assert.equal((await page.evaluate(()=>window.__qaLiveGl())).length,1,'Still one live WebGL context after changing maps');
   const paints=real?0:(await events()).filter(event=>event==='painted').length;
   await page.evaluate(()=>scrollTo(0,0));await until('compact',1);
   if(!real){
    await page.waitForFunction(count=>JSON.parse(document.querySelector('[data-testid="qa-lifecycle-events"]').textContent).filter(event=>event==='painted').length>count,paints,{timeout:15000});
    const camera=await page.evaluate(()=>({...window.__qaMap.getCenter(),zoom:window.__qaMap.getZoom()}));
    assert.ok(Math.abs(camera.lng-9.5)<1e-6&&Math.abs(camera.lat-51.5)<1e-6&&Math.abs(camera.zoom-8.25)<1e-6,'The chosen map section survives: '+JSON.stringify(camera));
    // Keyboard focus inside the map keeps it, wherever the page is scrolled.
    await page.locator('[data-qa-map="compact"] canvas.maplibregl-canvas').focus();
    await page.locator('[data-qa-map="large"]').scrollIntoViewIfNeeded();await until('large',1);await page.waitForTimeout(6500);
    assert.equal(await canvases('compact'),1,'A focused map is never released');
   }
   assert.equal(await page.getByText('Interaktive Karte nicht verfügbar').count(),0,'A resting map is not reported as failed');
   assert.deepEqual(errors,[]);
   console.log(`Map GPU lifecycle ${width}px ${real?'production panels':'renderer pair'}: two mounted maps, one live WebGL context, restart passed`);
  }finally{await context.close()}
 }
}
async function verifyImageDecodeDeadline(){
 const context=await browser.newContext({viewport:{width:390,height:844}});
 try{
  const page=await context.newPage();let held;
  await page.addInitScript(()=>{
   window.__qaDecodedImages=[];
   window.Image=new Proxy(window.Image,{construct(target,args){const image=Reflect.construct(target,args);image.addEventListener('load',()=>window.__qaDecodedImages.push(image.src));return image}});
  });
  await page.route('**/__qa-image-hold.png',route=>{held=route});
  await page.route('**/__qa-image-good.png',route=>route.fulfill({body:png,contentType:'image/png'}));
  await page.goto(base+'/__map-qa?image-decode-probe');
  await page.waitForFunction(()=>document.querySelector('[data-testid="qa-image-events"]')?.textContent?.includes('error:/__qa-image-hold.png'),null,{timeout:25000});
  assert.ok(held,'The actual image request was held before decode');
  const events=()=>page.getByTestId('qa-image-events').textContent();
  const before=await events();assert.doesNotMatch(before,/ready:/,'No success without a decoded and painted image');
  await held.fulfill({body:png,contentType:'image/png'});
  await page.waitForFunction(()=>window.__qaDecodedImages.some(url=>url.endsWith('/__qa-image-hold.png')));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.equal(await events(),before,'A late image after timeout cannot restore a rejected validity');
  assert.equal(await page.evaluate(()=>window.__qaMap.getStyle().layers.some(layer=>layer.id.startsWith('qa-held-image-'))),false,'Rejected late image never installs a layer');
  await page.getByRole('button',{name:'Bild erneut laden',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('[data-testid="qa-image-events"]')?.textContent?.includes('ready:/__qa-image-good.png'),null,{timeout:15000});
  assert.equal(await page.evaluate(()=>window.__qaMap.getStyle().layers.some(layer=>layer.id.startsWith('qa-held-image-'))),true,'Explicit retry paints the new image through the real renderer');
  console.log('Image decode deadline: held network, late response rejection and explicit retry passed');
 }finally{await context.close()}
}

const transparentPng=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=','base64');
async function verifySurroundings(width,theme,height=780){
 const context=await browser.newContext({viewport:{width,height},colorScheme:theme});
 try{
  const page=await context.newPage();
  const now=Date.now(),observed=new Date(now-5*60000).toISOString(),future=new Date(now+15*60000).toISOString(),dry=new Date(now+30*60000).toISOString();
  const errors=[],requests=[],aborted=[];let holdRadarCatalogue=false,heldRadarCatalogue;
  page.on('pageerror',error=>errors.push(error.message));
  page.on('requestfailed',request=>aborted.push(request.url()));
  page.on('request',request=>{if(request.url().includes('__qa-worker'))requests.push(request.url().slice(0,450))});
  await page.route('**/__qa-worker?**',async route=>{
   const url=new URL(route.request().url()),mode=url.searchParams.get('mode');
   if(mode==='composite-times'&&holdRadarCatalogue){heldRadarCatalogue=route;return}
   if(mode==='composite-times')return route.fulfill({json:{dwdRadar:[observed],dwdRadarNowcast:[future,dry]}});
   // A decoded but fully transparent original: no echo, not a failed image.
   if(mode==='composite-wms'&&url.searchParams.get('time')===dry&&url.searchParams.get('layers')?.startsWith('dwd:Radar_rv'))return route.fulfill({body:transparentPng,contentType:'image/png'});
   if(mode==='composite-wms'){if(slowRadar)await new Promise(resolve=>setTimeout(resolve,600));return route.fulfill({body:png,contentType:'image/png'})}
   return route.fulfill({json:{error:'Unavailable in surroundings fixture'}});
  });
  // A sparse, hash-bound original inventory: the intermediate hour is absent.
  // Use real existing field bytes, not a forged temperature-only image.
  const rucOnly=width===390&&theme==='dark';
  const firstHour=Math.floor(now/hour)*hour,validTimes=rucOnly?Array.from({length:7},(_,i)=>firstHour+i*hour):[firstHour,firstHour+2*hour,firstHour+6*hour];
  const d2=synopticModels['icon-d2'];
  const originalRefs=(rucOnly?rucCompositeFrames:d2.cloudWeatherFrames).filter(ref=>validTimes.includes(Date.parse(ref.time)));
  assert.equal(originalRefs.length,rucOnly?7:3,'Fixture must contain current hour, +02 and +06 original cloud/WW fields');
  const sparseIndex=Buffer.from(JSON.stringify({schema:'mid.synoptic.fields.v1',models:rucOnly?{gfs:synopticModels.gfs}:{
   'icon-d2':{...d2,frames:d2.frames.map(({cloudWeather,...ref})=>ref),cloudWeatherFrames:originalRefs}
  }}));
  const sparseKey=`runs/qa__synoptic_${createHash('sha256').update(sparseIndex).digest('hex').slice(0,16)}/synoptic-fields/index.json`;
  const cloudReads=[];
  // Hold wall-clock validity fixed within this profile; timers/RAF still run.
  await page.clock.setFixedTime(new Date(now));
  let noCloudCatalogue=false,failSelectedCloudFrame=false,slowCloud=false,slowRadar=false;
  // Smallest summed opacity of one weather layer across all painted map frames.
  const watchLayer=prefix=>page.evaluate(prefix=>{
   const map=window.__qaMap,record=window.__qaLayer={minimum:Infinity,frames:0};window.__qaLayerStop?.();
   const sample=()=>{const layers=map.getStyle().layers.filter(l=>l.id.startsWith(prefix+'-layer-'));record.frames++;record.minimum=Math.min(record.minimum,layers.reduce((sum,l)=>sum+map.getPaintProperty(l.id,'raster-opacity'),0))};
   const timer=setInterval(sample,16);map.on('render',sample);window.__qaLayerStop=()=>{clearInterval(timer);map.off('render',sample)};
  },prefix);
  const layerRecord=()=>page.evaluate(()=>{window.__qaLayerStop();return window.__qaLayer});
  const assertContinuous=(record,opacity,label)=>{assert.ok(record.frames>10&&record.minimum>=opacity-.02,label+' must never blank the weather image: '+JSON.stringify(record))};
  await page.route('**/ruc/**',async route=>{
   const url=new URL(route.request().url()),path=url.pathname;
   if(path==='/ruc/latest.json')return noCloudCatalogue?route.fulfill({status:404,body:'No catalogue'}):route.fulfill({json:{schema:'mid.dwd.ruc.grid.v2',run,synopticFields:{key:sparseKey},...(rucOnly?{rucSynopticFields:{key:rucCompositeKey,bytes:rucCompositeIndex.length,sha256:createHash('sha256').update(rucCompositeIndex).digest('hex')}}:{})}});
   if(!noCloudCatalogue&&path==='/ruc/'+sparseKey)return route.fulfill({body:sparseIndex,contentType:'application/json'});
   if(!noCloudCatalogue&&rucOnly&&path==='/ruc/'+rucCompositeKey)return route.fulfill({body:rucCompositeIndex,contentType:'application/json'});
   const file=path.split('/').at(-1);
   if(!noCloudCatalogue&&path.startsWith('/ruc/'+(rucOnly?rucCompositeKey:sparseKey).slice(0,-10))&&originalRefs.some(ref=>ref.file===file)){
    cloudReads.push(file);
    if(failSelectedCloudFrame&&file===originalRefs[1].file)return route.fulfill({status:503,body:'Temporary original fetch failure'});
    if(slowCloud)await new Promise(resolve=>setTimeout(resolve,600));
    return route.fulfill({body:synopticObjects.get(file),contentType:'application/octet-stream'});
   }
   return route.fulfill({status:404,body:'No original'});
  });
  await page.goto(base+'/__map-qa?surroundings');
  // The SHA-validated clouds/SigWx view starts without expensive radar.
  const cloudMode=page.getByRole('button',{name:'Wolken + Wetter',exact:true});
  await cloudMode.waitFor({timeout:30000});
  const workerCandidates=await page.evaluate(async()=>{const {workerBaseCandidates}=await import('/src/workerClient.ts');return Object.fromEntries(['general','metar','alerts','radar','meteogram'].map(purpose=>[purpose,workerBaseCandidates(purpose)]))});
  for(const [purpose,candidates] of Object.entries(workerCandidates))assert.deepEqual(candidates,[base+'/__qa-worker'],purpose+': isolated fixture must have exactly its own worker, without production fallback');
  assert.equal(await cloudMode.getAttribute('aria-pressed'),'true','The initial surroundings mode is verified cloud weather');
  await page.locator('.current-surroundings-maplibre canvas').first().waitFor({timeout:30000});
  await page.locator('.current-surroundings-center-dot').waitFor({timeout:30000});
  assert.equal(requests.some(value=>new URL(value).searchParams.get('mode')==='composite-times'),false,'No eager DWD radar on initial cloud preview');
  const cloudTimeline=page.locator('.current-surroundings-cloud-timeline'),quarter=cloudTimeline.locator('input[type="range"]');
  await quarter.waitFor();
  const cloudPrev=page.getByRole('button',{name:'Wolkenprognose vorheriger Originaltermin',exact:true});
  const cloudNext=page.getByRole('button',{name:'Wolkenprognose nächster Originaltermin',exact:true});
  const timeFormat=new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'});
  // Inspect the actual MapLibre paint state. Like the main map, PseudoSat uses its
  // own light palette (user decision 23.12.2026); the vector source is never recreated.
  async function waitBasemap(pseudo){
   const expected=theme==='dark'?{land:'#26343f',landcover:'#263842',water:'#132a39',opacity:.7}:pseudo?{land:'#bcb8ad',landcover:'#a6b1a8',water:'#6d8a9d',opacity:.35}:{land:'#e9eef0',landcover:'#e9eef0',water:'#c9e1ec',opacity:.7};
   await page.waitForFunction(expected=>{
    const map=window.__qaMap;
    if(!map?.getLayer('unified-vector-base-land')||!map.getLayer('unified-vector-base-water'))return false;
    return map.getPaintProperty('mid-map-background','background-color')===expected.land&&
     map.getPaintProperty('unified-vector-base-land','fill-color')===expected.landcover&&
     map.getPaintProperty('unified-vector-base-land','fill-opacity')===expected.opacity&&
     map.getPaintProperty('unified-vector-base-water','fill-color')===expected.water&&
     map.getStyle().layers.filter(layer=>layer.id==='unified-vector-base-land'||layer.id==='unified-vector-base-water').length===2;
   },expected,{timeout:15000});
  }
  await waitBasemap(true);
  await page.evaluate(()=>{window.__qaCompactBasemap=window.__qaMap.getSource('unified-vector-base-source');window.__qaCompactMap=window.__qaMap});
  async function sameBasemap(){
   assert.equal(await page.evaluate(()=>window.__qaMap===window.__qaCompactMap&&window.__qaMap.getSource('unified-vector-base-source')===window.__qaCompactBasemap),true,'No new map or vector source for mode or forecast change');
  }
  async function waitOriginal(index){
   const stamp=timeFormat.format(validTimes[index]);
   await page.waitForFunction(({stamp,index})=>{
    const row=document.querySelector('.current-surroundings-cloud-timeline');
    return row?.querySelector('input[type="range"]')?.value===String(index)&&
     row.querySelector('output')?.textContent?.includes(stamp)&&
     document.querySelector('.current-surroundings-data-status')?.textContent?.includes('Gültig '+stamp);
   },{stamp,index},{timeout:30000});
   assert.equal(await quarter.inputValue(),String(index),'Slider position is a real available original');
   const visible=await cloudTimeline.locator('output').innerText();
   const remaining=Math.round((validTimes[index]-now)/60000);
   const label=remaining<0?'vor '+Math.abs(remaining)+' min':remaining>0?'in '+remaining+' min':'Jetzt';
   assert.ok(visible.includes(label),'Relative minutes follow the exact source time, including the last full hour');
   assert.ok((await quarter.getAttribute('aria-valuetext'))?.includes(stamp),'Accessible value agrees with the actual image validity');
   assert.ok((await quarter.getAttribute('aria-label'))?.includes(stamp),'Accessible label agrees with the actual image validity');
  }
  await waitOriginal(0);
  if(rucOnly)assert.match(await page.locator('.current-surroundings-data-status').innerText(),/DWD ICON-D2-RUC/,'Separate RUC originals render with GFS-only legacy inventory');
  assert.equal(await quarter.getAttribute('max'),String(validTimes.length-1),'Missing hours must not create selectable positions');
  assert.equal(await cloudPrev.isDisabled(),true);
  assert.deepEqual([...new Set(cloudReads)],[originalRefs[0].file],'Do not eagerly load other model frames');
  if(width===390&&theme==='dark')failSelectedCloudFrame=true;
  await cloudNext.click();
  if(failSelectedCloudFrame){
   const retry=page.getByRole('button',{name:'Erneut versuchen',exact:true});
   await retry.waitFor({timeout:30000});
   assert.equal(await quarter.inputValue(),'1','Transient failure cannot silently change selected time');
   assert.ok((await quarter.getAttribute('aria-valuetext'))?.includes(timeFormat.format(validTimes[1])),'Failed selection retains its absolute requested validity');
   assert.ok((await quarter.getAttribute('aria-valuetext'))?.includes('Originaltermin nicht bestätigt'));
   assert.ok(!cloudReads.includes(originalRefs[2].file),'No automatic cascade into the next advertised hour');
   assert.ok(await retry.evaluate(node=>node.getBoundingClientRect().height>=44),'Retry remains touch accessible');
   failSelectedCloudFrame=false;
   await retry.click();
  }
  await waitOriginal(1);
  assert.deepEqual([...new Set(cloudReads)].sort(),originalRefs.slice(0,2).map(ref=>ref.file).sort(),'Do not eagerly load the +06 original');
  const last=validTimes.length-1;
  // Uncached slow original: every painted frame in between must keep a full image.
  slowCloud=true;await watchLayer('surroundings-model-cloud-weather');
  await quarter.fill(String(last));
  await page.waitForFunction(()=>document.querySelector('.current-surroundings-data-status')?.textContent?.includes('Noch sichtbar: '),null,{timeout:10000});
  await waitOriginal(last);
  slowCloud=false;assertContinuous(await layerRecord(),.68,'Cloud step');
  assert.equal(await cloudNext.isDisabled(),true,'Stop at the +06 original, not an invented 15-minute slot');
  assert.deepEqual([...new Set(cloudReads)].sort(),[originalRefs[0],originalRefs[1],originalRefs.at(-1)].map(ref=>ref.file).sort(),'Only the three selected original files were requested');
  await page.getByRole('button',{name:'Karte öffnen',exact:true}).click();
  assert.equal(await page.evaluate(()=>JSON.parse(document.body.dataset.surroundingsHandoff).time),validTimes.at(-1),'Full map handoff uses actually painted +06 validity');
  const readout=cloudTimeline.locator('output');
  assert.equal(await readout.isVisible(),true);
  assert.match(await readout.innerText(),/\d{2}\.\d{2}\./,'Time band shows the absolute date');
  const bounds=await cloudTimeline.evaluate(el=>({
   buttons:[...el.querySelectorAll('button')].map(node=>node.getBoundingClientRect().height),
   range:el.querySelector('input[type="range"]')?.getBoundingClientRect().height,
   overflow:el.scrollWidth>el.clientWidth+1
  }));
  assert.ok(bounds.buttons.every(v=>v>=44)&&bounds.range>=44,'Minimum 44px touch targets');
  assert.equal(bounds.overflow,false,'No mobile time scrubber overflow');
  await quarter.fill('1');
  await waitOriginal(1);
  await cloudPrev.click();
  await waitOriginal(0);
  await quarter.fill(String(last));
  await waitOriginal(last);
  await quarter.fill('0');
  await waitOriginal(0);
  await waitBasemap(true);
  await sameBasemap();
  // One independent negative real-browser profile; the full matrix above
  // covers genuine originals and the sparse selector on all viewports/themes.
  if(width===390&&theme==='dark'){
   noCloudCatalogue=true;
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.querySelector('.current-surroundings-cloud-timeline output')?.textContent?.includes('Keine verfügbaren Originaltermine'),null,{timeout:30000});
   assert.equal(await quarter.isDisabled(),true);
   assert.equal(await cloudPrev.isDisabled(),true);
   assert.equal(await cloudNext.isDisabled(),true);
   assert.equal(await page.locator('.current-surroundings-city-marker').count(),0,'No temperature-only frame is shown');
   assert.ok(!(await page.locator('.current-surroundings-center-dot').innerText()).includes('°'),'No stale current site temperature on a missing cloud frame');
   await waitBasemap(false);
   // Geography is allowed while NoData is explicit; it must never be treated
   // as an admitted weather raster.
   assert.equal(await page.evaluate(()=>window.__qaMap.getStyle().layers.some(l=>l.id.startsWith('surroundings-model-cloud-weather-'))),false);
   noCloudCatalogue=false;
   await page.evaluate(()=>{window.__qaCompactBasemap=window.__qaMap.getSource('unified-vector-base-source');window.__qaCompactMap=window.__qaMap});
  }
  if(rucOnly){
   // A GPU loss must invalidate the visible validity immediately; recovery
   // remounts the real image layer and acknowledges that same selected original.
   await page.evaluate(()=>{const gl=window.__qaMap.painter.context.gl;window.__qaLostContext=gl.getExtension('WEBGL_lose_context');window.__qaLostContext.loseContext()});
   await page.waitForFunction(()=>document.querySelector('.current-surroundings-data-status')?.textContent?.includes('Karte nicht darstellbar'));
   assert.ok(!(await cloudTimeline.locator('output').innerText()).includes('in '),'No confirmed relative validity while renderer is lost');
   assert.equal(await page.locator('.current-surroundings-sources').textContent().then(value=>value.includes('Bild gültig')),false,'No ready source provenance after context loss');
   await page.evaluate(()=>window.__qaLostContext.restoreContext());
   // The preceding NoData test still has no catalogue; choose cloud again only
   // after explicit retry to independently re-admit the restored source.
   await page.getByRole('button',{name:'Erneut versuchen',exact:true}).click();
   await waitOriginal(0);
   assert.equal(await page.evaluate(()=>window.__qaMap===window.__qaCompactMap),true,'Context recovery preserves the actual MapLibre map');
   assert.equal(await page.evaluate(()=>window.__qaMap.getSource('unified-vector-base-source')===window.__qaCompactBasemap),false,'Context recovery intentionally remounts the registered source');
   await page.evaluate(()=>{window.__qaCompactBasemap=window.__qaMap.getSource('unified-vector-base-source')});
  }
  assert.equal(requests.some(v=>new URL(v).searchParams.get('mode')==='composite-times'),false,'No eager radar network even while browsing future cloud frames');
  if(rucOnly)holdRadarCatalogue=true;
  await page.getByRole('button',{name:'Radar / Satellit',exact:true}).click();
  if(rucOnly){
   const retry=page.getByRole('button',{name:'Wetterbilder erneut laden',exact:true});
   await retry.waitFor({timeout:24000});
   assert.ok(heldRadarCatalogue,'Real radar catalogue request was held');
   await page.waitForFunction(()=>document.querySelector('.current-surroundings-data-status')?.textContent?.includes('Radarbild nicht verfügbar'));
   assert.ok(aborted.some(url=>new URL(url).searchParams.get('mode')==='composite-times'),'Timed out catalogue transport is cancelled');
   // The existing 10s reader deadline must not kill the caller's periodic /
   // foreground observer. Resume without pressing retry, then independently
   // verify explicit retry after a second failed refresh with retained data.
   holdRadarCatalogue=false;
   await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   await page.getByRole('status').filter({hasText:'DWD-Radar · Beobachtung'}).waitFor({timeout:15000});
   holdRadarCatalogue=true;heldRadarCatalogue=undefined;
   await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   await retry.waitFor({timeout:24000});
   assert.ok(heldRadarCatalogue,'A later automatic refresh still reaches transport');
   holdRadarCatalogue=false;await retry.click();
  }

  assert.equal(await page.getByRole('button',{name:'Radar / Satellit',exact:true}).getAttribute('aria-pressed'),'true','Explicit radar selection activated');
  await waitBasemap(false);
  await sameBasemap();
  const radarObserved=page.getByRole('status').filter({hasText:'DWD-Radar · Beobachtung'});
  try{await radarObserved.waitFor({timeout:60000})}catch(error){
   const state=await page.evaluate(()=>({
    heading:document.querySelector('.current-surroundings h2')?.textContent,
    status:[...document.querySelectorAll('.current-surroundings [role="status"]')].map(node=>node.textContent?.slice(0,220)),
    mapCanvas:!!document.querySelector('.current-surroundings-maplibre canvas'),
    marker:!!document.querySelector('.current-surroundings-center-dot'),
    mapText:document.querySelector('.current-surroundings')?.textContent?.slice(0,1000)
   })).catch(e=>({inspectionError:String(e)}));
   throw new Error('Umfeld-Radar-Fixturnier (echte Bilddaten erforderlich): '+JSON.stringify({state,requests:requests.slice(-16),pageErrors:errors})+'; Ursache: '+String(error));
  }
  // #795/.478 replaces the old approximate SVG borders with the real MapLibre vector basemap.
  // The independent radar admission still requires a real rendered frame after explicit selection.
  await page.locator('.current-surroundings-maplibre canvas').first().waitFor({timeout:30000});
  await page.locator('.current-surroundings-center-dot').waitFor({timeout:30000});
  assert.equal(await page.locator('.current-surroundings-orientation').count(),0,'Obsolete hand-drawn borders must not return');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);

  const radarTimeline=page.locator('.current-surroundings-cloud-timeline');
  const radarRange=radarTimeline.locator('input[type="range"]');
  const radarPrev=page.getByRole('button',{name:'Radar und Satellit 15 Minuten zurück',exact:true});
  const radarNext=page.getByRole('button',{name:'Radar und Satellit 15 Minuten vor',exact:true});
  await radarRange.waitFor();
  assert.equal(await radarRange.inputValue(),'0','Radar/Sat starts at current observed target');
  for(const control of [radarRange,radarPrev,radarNext,page.getByRole('button',{name:'Jetzt',exact:true}),page.getByRole('button',{name:'Karte öffnen',exact:true})]){
   assert.ok((await control.boundingBox())?.height>=44,'Radar 15-minute controls require 44px touch targets');
  }
  const radarBounds=await radarTimeline.evaluate(el=>({overflow:el.scrollWidth>el.clientWidth+1}));
  assert.equal(radarBounds.overflow,false,'Radar timeline must not overflow small screens');
  const map=page.locator('.current-surroundings-map');
  // #853: the actual MapLibre camera, not the component's own arithmetic, decides
  // whether the weather image leaves uncovered ground beside the focus area.
  const coverage=()=>page.evaluate(()=>{
   const camera=window.__qaMap,view=camera.getBounds(),style=camera.getStyle();
   const id=Object.keys(style.sources).filter(name=>name.startsWith('surroundings-radar-source-')).at(-1);
   if(!id)return null;
   const [topLeft,,bottomRight]=style.sources[id].coordinates,a=camera.project(topLeft),b=camera.project(bottomRight),{clientWidth:width,clientHeight:height}=camera.getContainer();
   return {left:a.x,top:a.y,right:b.x-width,bottom:b.y-height,view:view.toArray()};
  });
  const covers=value=>value&&value.left<=0&&value.top<=0&&value.right>=0&&value.bottom>=0&&value.left>=-12&&value.top>=-12&&value.right<=12&&value.bottom<=12;
  const covered=await coverage();
  assert.ok(covers(covered),'Radar image must exactly cover the visible map: '+JSON.stringify(covered));
  const wms=new URL(requests.filter(value=>new URL(value).searchParams.get('mode')==='composite-wms').at(-1)).searchParams;
  assert.equal(wms.get('srs'),'EPSG:3857','Source pixels use the map projection');
  if(width===390){
   // Rotation keeps MapLibre's old zoom unless the focus is fitted again.
   await page.setViewportSize({width:height,height:width});
   for(let attempt=0;attempt<60&&!(await page.evaluate(()=>window.__qaMap.getContainer().clientWidth)>500&&covers(await coverage()));attempt++)await page.waitForTimeout(100);
   const rotated=await coverage();
   assert.ok(covers(rotated),'Radar image must cover the map after rotation: '+JSON.stringify(rotated));
   await page.setViewportSize({width,height});
   for(let attempt=0;attempt<60&&!(await page.evaluate(()=>window.__qaMap.getContainer().clientWidth)<500&&covers(await coverage()));attempt++)await page.waitForTimeout(100);
   await page.getByRole('status').filter({hasText:'DWD-Radar · Beobachtung'}).waitFor();
  }
  const before=await map.boundingBox();
  slowRadar=true;await watchLayer('surroundings-radar');
  await radarNext.click();
  assert.equal(await radarRange.inputValue(),'1','Exactly +15 min radar step');
  assert.match(await radarTimeline.locator('output').innerText(),/in 15 min/);
  await page.getByRole('status').filter({hasText:/^DWD-Radar · Nowcast/}).waitFor();
  slowRadar=false;assertContinuous(await layerRecord(),1,'Radar step');
  // Future steps continue with a labelled model cloud image, as on the main map.
  await page.getByRole('status').filter({hasText:'PseudoSat · Modellprognose'}).waitFor();
  assert.ok(await page.evaluate(()=>window.__qaMap.getStyle().layers.some(l=>l.id.startsWith('surroundings-clouds-layer-'))),'PseudoSat backdrop is actually on the map');
  assert.deepEqual(await map.boundingBox(),before,'Nowcast preserves surroundings map extent');
  await radarNext.click();
  await page.getByRole('status').filter({hasText:/^DWD-Radar · Nowcast .* keine Echos dargestellt, Abdeckung nicht bestätigt/}).waitFor();
  await page.waitForFunction(()=>!window.__qaMap.getStyle().layers.some(l=>l.id.startsWith('surroundings-radar-layer-')),null,{timeout:10000});
  assert.equal(await page.getByRole('button',{name:'Wetterbilder erneut laden',exact:true}).count(),0,'An echo-free original is not offered as a failure');
  await radarPrev.click();
  await page.getByRole('status').filter({hasText:/^DWD-Radar · Nowcast/}).filter({hasNotText:'keine Echos'}).waitFor();
  await page.getByRole('button',{name:'Karte öffnen',exact:true}).click();
  const handoff=await page.evaluate(()=>JSON.parse(document.body.dataset.surroundingsHandoff));
  assert.equal(handoff.time,Date.parse(future),'Main map receives true NOWCAST source timestamp');
  assert.equal(handoff.bounds.west,7.14-1.4);
  assert.equal(handoff.bounds.south,50.82-.65);
  await radarPrev.click();
  assert.equal(await radarRange.inputValue(),'0','Back to the current observed source');
  await page.getByRole('status').filter({hasText:'DWD-Radar · Beobachtung'}).waitFor();
  await radarPrev.click();
  assert.equal(await radarRange.inputValue(),'-1','Historical radar target exactly −15 min');
  assert.match(await radarTimeline.locator('output').innerText(),/vor 15 min/);
  await radarNext.click();
  assert.equal(await radarRange.inputValue(),'0');
  await page.getByRole('button',{name:'Jetzt',exact:true}).click();
  assert.deepEqual(errors,[]);
  if(width===320&&theme==='light'){
   await cloudMode.click();await waitOriginal(0);
   await quarter.focus();await quarter.press('End');await waitOriginal(validTimes.length-1);
   await quarter.press('Home');await waitOriginal(0);
   await page.evaluate(()=>{
    const nodes=[...document.querySelectorAll('.current-surroundings,.current-surroundings *')];
    const sizes=nodes.map(node=>parseFloat(getComputedStyle(node).fontSize)*2);
    nodes.forEach((node,i)=>node.style.fontSize=sizes[i]+'px');
   });
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'Synthetic doubled text remains within 320px layout');
  }
  console.log(`Surroundings: ${width}x${height}px ${theme} passed`);
 }finally{await context.close()}
}


/** Real React+Chrome behaviour, not a source-string test. The first seek is
 * intentionally not acknowledged by the parent: a stale last-dispatched ref
 * must not swallow the second, still-legitimate Home request. Then switch the
 * controlled model frame and verify End -> Home after acknowledgement. */
async function verifyHomeEndControlledSeek(){
 const probe=await browser.newPage({viewport:{width:390,height:844}});
 try{
  await probe.goto(base+'/__map-qa?design=next&timeline-probe');
  const slider=probe.getByRole('slider',{name:'QA-Zeitschritt wählen'});
  const requests=probe.getByTestId('qa-timeline-requests');
  const index=probe.getByTestId('qa-timeline-index');
  await slider.waitFor();
  assert.equal(await slider.inputValue(),'3','QA harness starts at model frame 3');
  await slider.press('Home');
  await probe.waitForFunction(()=>document.querySelector('[data-testid="qa-timeline-requests"]')?.textContent==='0');
  assert.equal(await slider.inputValue(),'3','Unacknowledged model seek must not fake the controlled frame');
  await slider.press('Home');
  await probe.waitForFunction(()=>document.querySelector('[data-testid="qa-timeline-requests"]')?.textContent==='0,0',null,{timeout:5000});
  assert.equal(await requests.textContent(),'0,0','Two valid Home presses must both reach an unacknowledged async parent');
  await probe.getByRole('button',{name:'Modelllauf wechseln'}).click();
  await probe.waitForFunction(()=>document.querySelector('[data-testid="qa-timeline-index"]')?.textContent==='2');
  await slider.press('End');
  await probe.waitForFunction(()=>document.querySelector('[data-testid="qa-timeline-index"]')?.textContent==='4');
  assert.equal(await slider.inputValue(),'4','End after a new controlled model frame reaches the last original term');
  await slider.press('Home');
  await probe.waitForFunction(()=>document.querySelector('[data-testid="qa-timeline-index"]')?.textContent==='0');
  assert.equal(await slider.getAttribute('aria-valuetext'),'Modellgültigkeit 0');
  assert.equal(await requests.textContent(),'0,0,4,0','Model switch and both keyboard endpoints dispatch exactly once');
  assert.equal(await index.textContent(),'0');
  console.log('QA React controlled map timeline Home/End: two pending seeks and acknowledged model switch passed');
 }finally{await probe.close()}
}


// Exercise the production hook in real React, not just source literals or a mocked frame controller.
async function verifyCloudFrameCallbacks(){
 const probe=await browser.newPage({viewport:{width:390,height:844}});
 const model=synopticModels['icon-d2'],frames=model.cloudWeatherFrames.filter(f=>f.hour===1||f.hour===2);
 assert.equal(frames.length,2);
 const config={index:{schema:'mid.synoptic.fields.v1',models:{'icon-d2':{...model,cloudWeatherFrames:frames}}},base:'/ruc/runs/qa_cloud_callbacks/synoptic-fields/',times:frames.map(f=>Date.parse(f.time))};
 const [first,second]=frames.map(f=>f.time);
 try{
  await probe.addInitScript(value=>{window.__qaCloudConfig=value},config);
  await probe.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!==base)return route.abort();
   if(url.pathname.startsWith(config.base)){
    const bytes=synopticObjects.get(url.pathname.split('/').at(-1));
    return bytes?route.fulfill({body:bytes,contentType:'application/octet-stream'}):route.abort();
   }
   return route.continue();
  });
  await probe.goto(base+'/__map-qa?design=next&cloud-callback-probe');
  const read=async()=>JSON.parse(await probe.getByTestId('qa-cloud-state').textContent());
  const wait=async(expected)=>probe.waitForFunction(expected=>{
   const el=document.querySelector('[data-testid="qa-cloud-state"]');if(!el)return false;
   const state=JSON.parse(el.textContent);return Object.entries(expected).every(([key,value])=>state[key]===value);
  },expected,{timeout:15000});
  const click=name=>probe.getByRole('button',{name,exact:true}).click();
  await wait({dataTime:first,current:true,ready:false,displayed:null,error:''});
  await click('Current ready');await wait({displayed:first,ready:true,error:''});
  await click('Successor');await wait({dataTime:second,current:true,ready:false,displayed:first,error:''});
  await click('Stale ready');await click('Stale error');
  assert.deepEqual(await read(),{time:second,dataTime:second,displayed:first,ready:false,error:'',current:true});
  await click('Retained error');await wait({displayed:first,ready:false,error:'retained failure'});
  await click('Current ready');await wait({displayed:second,ready:true,error:''});
  await click('Lost error');await wait({displayed:null,ready:false,error:'lost frame'});
  await click('Current ready');await wait({displayed:second,ready:true,error:''});
  console.log('QA React cloud callbacks: stale ready/error, retained/lost rollback, current recovery passed');
 }finally{await probe.close()}
}

async function verifyCanonicalTimelineSelection(){
 const context=await browser.newContext(),page=await context.newPage();
 try{
  await page.goto(base+'/__map-qa?canonical-selection-probe');
  const state=()=>page.getByTestId('canonical-state').textContent().then(JSON.parse);
  const wait=async expected=>page.waitForFunction(expected=>{const s=JSON.parse(document.querySelector('[data-testid="canonical-state"]').textContent);return Object.entries(expected).every(([key,value])=>s[key]===value)},expected);
  const select=page.getByLabel('UTC Auswahl',{exact:true});
  await select.selectOption('200');await wait({time:200,requested:200,missing:false});
  let start=await page.evaluate(()=>window.__qaCanonicalCommits.length);
  await page.getByRole('button',{name:'Früheren Termin einfügen',exact:true}).click();await wait({index:2,time:200});
  assert.deepEqual(await page.evaluate(start=>window.__qaCanonicalCommits.slice(start),start),[200],'Catalogue insertion never commits another available source validity');
  await select.selectOption('100');await wait({index:1,time:100,requested:100});
  start=await page.evaluate(()=>window.__qaCanonicalCommits.length);
  await page.getByRole('button',{name:'Auswahl und Katalog gleichzeitig',exact:true}).click();await wait({index:3,time:200,requested:200});
  assert.ok((await page.evaluate(start=>window.__qaCanonicalCommits.slice(start),start)).every(time=>time===200),'Same-event selection and catalogue change publish only the requested UTC');
  await page.getByRole('button',{name:'Gewählten Termin entfernen',exact:true}).click();await wait({requested:200,missing:true,time:100});
  assert.equal((await state()).requested,200,'A replacement is explicitly distinct from the original requested source time');
  await page.getByRole('button',{name:'Keine Quelldaten',exact:true}).click();await wait({requested:200,missing:true,time:null});
  await page.getByRole('button',{name:'Neue bestätigte Daten',exact:true}).click();await wait({requested:200,missing:false,time:200});
  const range=page.getByRole('slider',{name:'Kanonischer Zeitindex',exact:true});
  await range.focus();await range.press('Home');await wait({time:50,index:0});
  await range.press('End');await wait({time:400,index:4});
  await page.getByRole('button',{name:'Live aktivieren',exact:true}).click();await wait({live:true,time:400});
  await page.getByRole('button',{name:'Früheren Termin einfügen',exact:true}).click();await wait({live:true,time:300});
  console.log('QA canonical UTC selection: insertion, same-event switch, equal index, missing/returning time, no-data, Home/End and live passed');
 }finally{await context.close()}
}
const focusedCases=process.env.GITHUB_ACTIONS!=='true'&&process.env.MID_MAP_QA_FOCUSED==='1'?[320,390,430,1024,1440].flatMap(width=>['light','dark'].map(theme=>({width,theme,design:'next'}))):null;
const assignedCases=seasonalDraftPilot?seasonalDraftKeys.map(key=>seasonalDraftAllowed.get(key)):focusedCases??mapBrowserCases(process.env.MID_MAP_QA_SHARD);
try{if(mapBrowserSingleChecks(process.env.MID_MAP_QA_SHARD)){await verifySurroundingsOperaCleanup(browser,base);await verifyImageDecodeDeadline();await verifyMapGpuLifecycle();await verifyCanonicalTimelineSelection();await verifyHomeEndControlledSeek();await verifyCloudFrameCallbacks();}for(const {width,theme} of mapBrowserSurroundingsCases(assignedCases))await verifySurroundings(width,theme);for(const width of [...new Set(assignedCases.map(row=>row.width))]){const variants=assignedCases.filter(row=>row.width===width),concurrency=mapBrowserCaseConcurrency(width);/* Bound synthetic MapLibre software-GPU contention; all cases and all assertions remain mandatory. */for(let offset=0;offset<variants.length;offset+=concurrency){await freshBrowserBatch();const results=await Promise.allSettled(variants.slice(offset,offset+concurrency).map(({theme,design})=>verifyCase(width,theme,design)));for(const result of results)if(result.status==='rejected')throw result.reason;}}assert.equal(cases,assignedCases.length,'Complete assigned viewport/theme/design coverage');if(perfEnabled&&mapBrowserMemoryProbe(process.env.MID_MAP_QA_SHARD)){await freshBrowserBatch();await verifyCase(390,'light','next',true);}if(perfRows.length){
 const rows=perfRows.sort((a,b)=>a.width-b.width||a.theme.localeCompare(b.theme)||a.design.localeCompare(b.design));
 const report={schema:'mid.map.runtime.fixture.v2',version:JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).version,commit:process.env.GITHUB_SHA||null,shard:process.env.MID_MAP_QA_SHARD||'all',kind:'synthetic-Vite-MapLibre-fixture-not-user-CWV',cases:rows};
 const serialized=JSON.stringify(report),safeShard=String(report.shard).replace(/[^A-Za-z0-9_-]/g,'_');
 await writeFile(join(tmpdir(),'mid-map-runtime-baseline-'+safeShard+'.json'),serialized+'\n',{flag:'wx',mode:0o600});
 console.log('MID_MAP_RUNTIME_BASELINE '+serialized);
 if(process.env.GITHUB_STEP_SUMMARY){
  for(const row of rows.filter(x=>x.memoryProfile)){const m=row.memoryProfile;await appendFile(process.env.GITHUB_STEP_SUMMARY,'\n### Isolierte Karten-Speicherprobe (kein Leak-Urteil)\n\n20 Modell-Rundwechsel nach zwei Warmups; GC vor H0/H5/H10/H15/H20. Heap-Delta '+m.heapDeltaBytes+' Bytes, DOM-Delta '+m.nodeDelta+', Listener-Delta '+m.listenerDelta+', Cycle-p95 '+m.cycleP95Ms+' ms. '+(m.tracePath?'Trace: '+m.tracePath:'Trace optional via MID_MAP_TRACE=1')+'\n');}
  const cols=rows.map(x=>'| '+x.caseKind+' | '+x.width+' | '+x.theme+' | '+x.design+' | '+x.readyMs+' | '+(x.frameP95Ms??'n/a')+' | '+x.longTasksOver200Ms+' | '+x.sampleFrames+' |').join('\n');
  await appendFile(process.env.GITHUB_STEP_SUMMARY,'\n### MID Map-Laufzeitprofil – synthetische Browser-Fixture (keine Nutzer-CWV)\n\n| Szenario | Breite | Theme | Design | Ready ms | Frame p95 ms | Long Tasks >200 ms | Frames |\n|---|---:|---|---|---:|---:|---:|---:|\n'+cols+'\n');
 }
}console.log(`${cases} real-map viewport/theme cases passed: one map, native raster validation, filtered model matrix, totals, reload persistence and no legacy fallback requests.`)}finally{await browser.close();await server.close()}
