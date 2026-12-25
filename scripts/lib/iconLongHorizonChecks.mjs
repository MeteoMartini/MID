/** ICON Global reaches +180 h at 00/12 UTC and +120 h at 06/18 UTC; the map must not lose the later days. */
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const out=await build({stdin:{contents:"export{loadSynopticIndex,synopticLastTerm}from'./src/nativeSynopticFields';export*from'./src/synopticContinuation';export{weatherMapAvailableTimes,weatherMapRunAt,weatherMapFrameReady}from'./src/WeatherMapsData';",resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,platform:'node',format:'esm',loader:{'.css':'empty'},define:{'import.meta.env':'{}'},logLevel:'silent'});
const m=await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].text).toString('base64'));
const HOUR=3600000;let newest=new Date();newest.setUTCMinutes(0,0,0);newest.setUTCHours(6);if(newest>Date.now())newest=new Date(+newest-12*HOUR);
const long=new Date(+newest-6*HOUR),CORE=[0,3,6,9,12,18,24,36,48];
const frame=(run,h,prefix='',start='',extra={})=>({hour:h,time:new Date(+run+h*HOUR).toISOString(),file:`${start}icon-${prefix}${String(h).padStart(3,'0')}.bin`,sha256:'a'.repeat(64),encoding:'gzip-json',bytes:100,decodedBytes:200,...extra});
const model=(change=p=>p)=>({label:'DWD ICON Global',run:newest.toISOString(),resolutionKm:28,license:'CC BY 4.0',frames:[...CORE,60,72,96,120].map(h=>frame(newest,h)),cloudWeatherFrames:[60,120].map(h=>frame(newest,h,'cw-')),surface:{gust:{unit:'km/h',frames:[frame(newest,120,'gust-','',{intervalHours:1})]}},
 previous:change({label:'DWD ICON Global',run:long.toISOString(),resolutionKm:28,license:'CC BY 4.0',frames:[144,168,180].map(h=>frame(long,h,'','prev-')),cloudWeatherFrames:[132,144,156,168,180].map(h=>frame(long,h,'cw-','prev-')),surface:{gust:{unit:'km/h',frames:[frame(long,180,'gust-','prev-',{intervalHours:1})]}}})});
const originalFetch=globalThis.fetch;
async function load(icon){const bytes=Buffer.from(JSON.stringify({schema:'mid.synoptic.fields.v1',models:{icon}})),digest=createHash('sha256').update(bytes).digest('hex').slice(0,16);globalThis.fetch=async url=>new Response(String(url).startsWith('/ruc/latest')?JSON.stringify({schema:'mid.dwd.ruc.grid.v2',synopticFields:{key:`runs/test__synoptic_${digest}/synoptic-fields/index.json`}}):bytes);return m.loadSynopticIndex(new AbortController().signal)}
try{
 const catalog=await load(model()),later=m.laterRunCatalog(catalog,'icon'),end=+newest+120*HOUR;
 assert.equal(m.synopticLastTerm(catalog.index.models.icon),end);
 assert.equal(later.index.models.icon.run,long.toISOString(),'Later terms keep their own run');
 assert.ok(later.base.endsWith('/synoptic-fields/prev-'));assert.equal(later.index.models.icon.frames[0].file,'icon-144.bin');
 assert.equal(m.beyondNewestRun(catalog,'icon',end+90*60000),false);assert.equal(m.beyondNewestRun(catalog,'icon',end+91*60000),true);
 for(const [parameter,hours] of [['synoptic',[144,168,180]],['sigwx',[132,144,156,168,180]],['gust',[180]],['precipitation',[]]])assert.deepEqual(m.synopticMapTerms(later,'icon',parameter),hours.map(h=>new Date(+long+h*HOUR).toISOString()),parameter);
 assert.equal(m.laterRunCatalog(await load({...model(),previous:undefined}),'icon'),null,'An index without the addition stays valid');
 // A damaged addition disappears; the newest run stays.
 for(const damage of [p=>({...p,frames:[{...p.frames[0],file:'../x.bin'}]}),p=>({...p,frames:[{...p.frames[0],time:newest.toISOString()}]}),p=>({...p,run:newest.toISOString()}),p=>({...p,run:new Date(Date.now()-25*HOUR).toISOString()}),p=>({...p,frames:[frame(long,120,'','prev-')]}),p=>({...p,frames:[frame(long,204,'','prev-')]}),p=>({...p,frames:[]})]){
  const damaged=await load(model(damage));assert.equal(damaged.index.models.icon.previous,undefined);assert.equal(damaged.index.models.icon.frames.length,13);
 }
}finally{globalThis.fetch=originalFetch}
// DWD map service: one shared time axis, but each run answers only its own terms.
const r00='2026-12-25T00:00:00.000Z',r06='2026-12-25T06:00:00.000Z',at=(run,h)=>new Date(Date.parse(run)+h*HOUR).toISOString();
const product=(modelId,id=`${modelId}-t2m`)=>({id,modelId,layer:'x',timeDependent:true}),meta={layer:'x',times:[at(r06,-1),at(r06,0),at(r06,120),at(r06,121),at(r00,180),at(r00,181)],referenceTimes:['2026-12-24T18:00:00.000Z',r00,r06],elevations:[]};
for(const id of ['icon','aicon']){
 assert.equal(m.weatherMapRunAt(product(id),meta,at(r06,120)),r06);assert.equal(m.weatherMapRunAt(product(id),meta,at(r06,121)),r00);assert.equal(m.weatherMapRunAt(product(id),meta,at(r00,181)),undefined);
 assert.deepEqual(m.weatherMapAvailableTimes(product(id),meta),meta.times.slice(1,5));
 assert.equal(m.weatherMapFrameReady(product(id),meta,at(r06,121),r06,undefined),false,'Never request a term the run does not contain');
 assert.equal(m.weatherMapFrameReady(product(id),meta,at(r06,121),r00,undefined),true);
}
assert.equal(m.weatherMapRunAt(product('icon-eu'),meta,at(r00,180)),r06,'Models with one horizon keep the newest run');
assert.match(m.longerRunNote(r06,r06,r00,at(r00,180)),/Danach bis \+180 h aus dem früheren Lauf 00 UTC/);
assert.match(m.longerRunNote(r00,r06,r00,at(r00,180)),/Aus dem Lauf 00 UTC; der neuere Lauf 06 UTC endet früher/);
assert.equal(m.longerRunNote(r00,r00,r00,at(r00,180)),'');
const map=readFileSync('src/UnifiedWeatherMap.tsx','utf8'),panel=readFileSync('src/WeatherMapsPanel.tsx','utf8');
assert.ok(map.includes('weatherMapRunAt(wmsProduct,metadata,wmsTime)')&&panel.includes('weatherMapRunAt(product,metadata,selectedTime)'),'Both map views request the run that contains the term');
console.log('ICON long horizon: kept runs, damaged additions, run choice of the DWD map service and run labels passed.');
