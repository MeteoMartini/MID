import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
verifyUnifiedForecastContract();
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {runBounded} from '../tools/ci/bounded-process.mjs';
const read=p=>readFileSync(p,'utf8');
const cockpit=read('src/ForecastCockpit.tsx');
assert.ok(cockpit.includes("lazy(()=>import('./ForecastWeatherPhases')"));
assert.ok(cockpit.includes('renderDayDetail={date=>')&&cockpit.includes('horizon={14}'),'Complete 14d science remains reachable through the common day disclosure');
if(existsSync('dist/index.html')){
 const html=read('dist/index.html'),hrefs=[...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="\.\/([^\"]+)"/g)].map(m=>m[1]);assert.ok(hrefs.length);
 const chunks=readdirSync('dist/assets').filter(f=>/^ForecastWeatherPhases-.*\.js$/.test(f));assert.equal(chunks.length,1);
 assert.ok(html.includes(`rel="mid-offline" href="./assets/${chunks[0]}"`),'Weather phases must stay in the offline shell');
 // Cold, older shells must keep all lazy forecast cockpit disclosures available
 // through a deployment, including persisted-open radar and its scoped CSS.
 const assetTags=[...html.matchAll(/<(?:link|script)\b[^>]*>/gi)].map(([tag])=>({
   tag,
   attrs:Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(([,name,double,single])=>[name.toLowerCase(),double??single])),
 }));
 for(const [name,extension] of [['ForecastChangePanel','js'],['ForecastRangeGuide','js'],['PrognoseRadar','js'],['PrognoseRadar','css']]){
   const files=readdirSync('dist/assets').filter(f=>f.startsWith(name+'-')&&f.endsWith('.'+extension));
   assert.equal(files.length,1,'Expected one deferred cockpit asset: '+name+'.'+extension);
   const asset='./assets/'+files[0],references=assetTags.filter(({attrs})=>attrs.href===asset||attrs.src===asset);
   const isOfflineLink=({tag,attrs})=>/^<link\b/i.test(tag)&&attrs.rel==='mid-offline'&&attrs.href===asset;
   assert.ok(references.some(isOfflineLink),'Deferred cockpit asset must stay in the offline shell: '+files[0]);
   assert.ok(references.every(isOfflineLink),'Deferred cockpit asset must not be loaded eagerly: '+files[0]);
 }
 assert.ok(html.includes('rel="mid-offline"'),'Deferred module must remain available in the offline shell');
}
if(process.env.GITHUB_ACTIONS==='true'||process.env.MID_CSS_BROWSER_QA==='1'){
 await runBounded(process.execPath,['scripts/verify-fourteen-css-production-0985339.mjs'],{timeoutMs:420000});
 await runBounded(process.execPath,['scripts/verify-c48-tablet-timeline-0985345.mjs'],{timeoutMs:90000});
}
console.log('14-day weather phases load asynchronously and remain available offline.');
