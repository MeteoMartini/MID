import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [weather,pkgRaw,baselineRaw]=await Promise.all([
 readFile(new URL('../src/weather.ts',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);

assert.ok(weather.includes("type LocalSurfaceContext={error?:string;"),'LocalSurfaceContext muss den Worker-Fehlervertrag erfüllen.');
assert.ok(weather.includes("fetchWorkerJson<LocalSurfaceContext>('site-context'"),'Oberflächenkontext muss weiterhin typisiert über den Worker geladen werden.');
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw);
assert.equal(pkg.version,baseline.releaseVersion,'Version und Baseline müssen übereinstimmen.');
const [major,minor,feature,maintenance=0]=pkg.version.split('.').map(Number);
assert.ok(major>0||minor>9||(minor===9&&(feature>52||(feature===52&&maintenance>=1))),'LocalSurfaceContext-Typfix darf nicht vor v0.9.52.1 liegen.');
assert.ok(baseline.requiredRegressionTests.includes('scripts/test-local-surface-worker-payload-type-09521.mjs'),'09521-Regression muss Required sein.');
console.log(`MID v${pkg.version}: LocalSurfaceContext erfüllt den WorkerPayload-Typvertrag.`);

// Behaviour: Overpass answers an aborted query with HTTP 200, a "remark" and empty or
// partial elements. That is missing data, never "no buildings" or "no places".
const worker=(await import('../worker/metar-proxy.js')).default;
const realFetch=globalThis.fetch;
const aborted={elements:[],remark:'runtime error: Query timed out in "query" at line 1 after 7 seconds.'};
const complete={elements:Array.from({length:60},(_,index)=>({type:'way',id:index,center:{lat:52.52,lon:13.4},tags:{building:'yes'}}))};
const siteContext=async answer=>{
 globalThis.fetch=async url=>new Response(JSON.stringify(answer(String(url))),{status:200,headers:{'content-type':'application/json'}});
 return worker.fetch(new Request('https://mid.test/api/mid-worker?mode=site-context&lat=52.52&lon=13.4'),{});
};
try{
 const failed=await siteContext(()=>aborted);
 assert.equal(failed.status,502,'Eine abgebrochene Overpass-Abfrage darf keinen Oberflächenkontext erzeugen.');
 assert.equal((await failed.json()).buildingCount,undefined,'Fehlende Gebäudedaten dürfen nicht als 0 erscheinen.');
 const recovered=await siteContext(url=>url.includes('overpass-api.de')?aborted:complete);
 assert.equal(recovered.status,200,'Nach einem Abbruch muss der zweite Overpass-Server genutzt werden.');
 assert.equal((await recovered.json()).buildingCount,60);
}finally{globalThis.fetch=realFetch;}
const storm=await readFile(new URL('../worker/metar-proxy.js',import.meta.url),'utf8');
assert.ok(/parseOverpassStormPlaces\(await readOverpassPayload\(response\)\)/.test(storm),'Sturmorte dürfen keine abgebrochene Overpass-Antwort übernehmen.');
console.log('MID: Abgebrochene Overpass-Antworten gelten als Ausfall.');
