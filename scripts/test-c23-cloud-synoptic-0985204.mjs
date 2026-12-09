import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const output=await build({stdin:{contents:"export{detailSkyBarHourCells,detailSkyBarSegments}from'./src/detailSkyBar';export{loadSynopticIndex,validateSynopticField}from'./src/nativeSynopticFields';",resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,platform:'node',format:'esm',logLevel:'silent'});
const {detailSkyBarHourCells,detailSkyBarSegments,loadSynopticIndex}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64'));
const row={epoch:0,isDay:false,cloud:41,precipitation:0,rain:0,showers:0,snowfall:0,code:1};
for(const cloud of [0,6,41,49]){const c=detailSkyBarHourCells([{...row,cloud}])[0];assert.equal(c.base,null);assert.match(c.title,new RegExp(`${cloud} %`));assert.doesNotMatch(c.title,/Klare Nacht/);assert.equal(detailSkyBarSegments([{...row,cloud}],0,0,100,8).filter(s=>s.layer==='base').length,0)}
for(const cloud of [50,62.5,75,87.5,100]){const c=detailSkyBarHourCells([{...row,cloud}])[0];assert.equal(c.base.color,'#aeb3b9');assert.match(c.title,/Gesamtbewölkung/)}
assert.equal(detailSkyBarHourCells([{epoch:0,isDay:false,cloud:null,sunshineDuration:null,precipitation:null,snowfall:null}])[0].state,'unavailable','null must never become observed zero');
const cockpit=readFileSync('src/ForecastCockpit.tsx','utf8');assert.match(cockpit,/profileSkyBarBandPoints=profileSkyBarPoints/);assert.match(cockpit,/filter\(segment=>segment.layer==='precip'\)/);
const segments=detailSkyBarSegments([{...row,epoch:0,cloud:51},{...row,epoch:3600000,cloud:60}],0,0,100,8).filter(s=>s.layer==='base');assert.equal(segments.length,2,'equal thickness must preserve different measured tooltip values');assert.match(segments[0].title,/51 %/);assert.match(segments[1].title,/60 %/);
const profile=await build({stdin:{contents:"export{aggregateProfileHour}from'./src/ForecastCockpit';",resolveDir:process.cwd(),loader:'ts'},plugins:[{name:'profile-export',setup(b){b.onLoad({filter:/ForecastCockpit\.tsx$/},()=>({contents:readFileSync('src/ForecastCockpit.tsx','utf8')+'\nexport{aggregateProfileHour};',loader:'tsx',resolveDir:process.cwd()+'/src'}))}}],loader:{'.css':'empty'},define:{'import.meta.env':'{}'},bundle:true,write:false,platform:'node',format:'esm',logLevel:'silent'});
const {aggregateProfileHour}=await import('data:text/javascript;base64,'+Buffer.from(profile.outputFiles[0].text).toString('base64'));
const point=(cloud,code=1)=>({...row,cloud,code,time:'2026-10-08T20:00',weatherLabel:'Leicht bewölkt',precipitationIntervalStartEpoch:0,precipitationIntervalEndEpoch:900000,probability:0,gust:0});
for(const [values,cloud,code] of [[[30,70],50,2],[[20,40],30,1],[[null,60],60,2]]){const hour=aggregateProfileHour(values.map(c=>point(c)),'Europe/Berlin',0);assert.equal(hour.cloud,cloud);assert.equal(hour.code,code,'hour icon must describe the same cloud average');}
assert.equal(aggregateProfileHour([point(null),point(null)],'Europe/Berlin',0).code,1,'unknown cloud must not become a clear icon');
assert.equal(aggregateProfileHour([point(30,61),point(70,61)],'Europe/Berlin',0).code,61,'precipitation phenomena must survive cloud aggregation');
const originalFetch=globalThis.fetch,core=[0,3,6,9,12,18,24,36,48];
async function catalog(id,end,runHour=0){let stamp=new Date();stamp.setUTCMinutes(0,0,0);stamp.setUTCHours(runHour);if(stamp>Date.now())stamp=new Date(stamp-86400000);const run=stamp.toISOString(),models={[id]:{label:id,run,resolutionKm:28,license:'test',frames:[...core,end].map(hour=>({hour,time:new Date(+stamp+hour*3600000).toISOString(),file:`${id}-${String(hour).padStart(3,'0')}.bin`,sha256:'a'.repeat(64),encoding:'gzip-json',bytes:100,decodedBytes:200,resolutionKm:hour>72?56:28}))}},bytes=Buffer.from(JSON.stringify({schema:'mid.synoptic.fields.v1',models})),digest=createHash('sha256').update(bytes).digest('hex').slice(0,16);globalThis.fetch=async url=>new Response(String(url).startsWith('/ruc/latest')?JSON.stringify({synopticFields:{key:`runs/test__synoptic_${digest}/synoptic-fields/index.json`}}):bytes);return loadSynopticIndex(new AbortController().signal)}
try{for(const [id,end] of [['icon',180],['icon-eu',120],['gfs',384],['ifs',360]])assert.equal((await catalog(id,end)).index.models[id].frames.at(-1).hour,end);await assert.rejects(catalog('icon-eu',144));await assert.rejects(catalog('icon',180,6));await assert.rejects(catalog('ifs',384));await assert.rejects(catalog('icon-d2',60));}finally{globalThis.fetch=originalFetch}
// Invalid model metadata may not discard an independently valid sibling.
const siblingStamp=Math.floor(Date.now()/3600000)*3600000;
const siblingModel=id=>({label:id,run:new Date(siblingStamp).toISOString(),resolutionKm:28,license:'test',frames:core.map(hour=>({hour,time:new Date(siblingStamp+hour*3600000).toISOString(),file:`${id}-${String(hour).padStart(3,'0')}.bin`,sha256:'a'.repeat(64),encoding:'gzip-json',bytes:100,decodedBytes:200}))});
async function siblingCatalog(models,wrongHash=false){
 const bytes=Buffer.from(JSON.stringify({schema:'mid.synoptic.fields.v1',models}));
 const digest=wrongHash?'0'.repeat(16):createHash('sha256').update(bytes).digest('hex').slice(0,16);
 globalThis.fetch=async url=>new Response(String(url).startsWith('/ruc/latest')?JSON.stringify({synopticFields:{key:`runs/test__synoptic_${digest}/synoptic-fields/index.json`}}):bytes);
 return loadSynopticIndex(new AbortController().signal);
}
try{
 const good=siblingModel('gfs'),bad=siblingModel('icon-eu');bad.frames[0].sha256='invalid';
 assert.deepEqual(Object.keys((await siblingCatalog({gfs:good,'icon-eu':bad})).index.models),['gfs']);
 const stale=siblingModel('icon-eu');stale.run=new Date(siblingStamp-25*3600000).toISOString();
 assert.deepEqual(Object.keys((await siblingCatalog({'icon-eu':stale,gfs:good})).index.models),['gfs']);
 const malformed=siblingModel('icon-eu');malformed.cloudWeatherFrames=[{hour:99}];
 assert.deepEqual(Object.keys((await siblingCatalog({'icon-eu':malformed,gfs:good})).index.models),['gfs']);
 assert.deepEqual(Object.keys((await siblingCatalog({gfs:good,'icon-eu':null})).index.models),['gfs']);
 const evil={...good,base:'https://invalid.example/'};
 assert.equal((await siblingCatalog({gfs:evil})).index.models.gfs.base,undefined);
 assert.equal(Object.keys((await siblingCatalog({gfs:good,'icon-eu':siblingModel('icon-eu')})).index.models).length,2);
 await assert.rejects(siblingCatalog({'icon-eu':bad}));
 await assert.rejects(siblingCatalog({gfs:good},true));
 await assert.rejects(siblingCatalog([]));
}finally{globalThis.fetch=originalFetch}
const radar=readFileSync('src/RadarPanel.tsx','utf8');assert.match(radar,/formatInZone\(f.time\*1000,timezone,\{weekday:'short',day:'2-digit'/);assert.match(radar,/formatInZone\(targetMs,timezone,\{weekday:'short',day:'2-digit'/);
console.log('C23: screenshot 41% night, all cloud boundaries, missing data, shared sky sources, model/cycle horizon guards and weekday labels passed.');
