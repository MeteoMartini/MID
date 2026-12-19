import {readFile,readdir,mkdir,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';
import {startupAssetEvidence} from './lib/startupAssetEvidence.mjs';
import {budgetObservation,budgetReviewReport,printBudgetReview} from './lib/performanceBudgetAdvice.mjs';

const root=path.resolve(process.argv[2]||'dist');
// This fixed generated report must never survive a failed new invocation as fresh evidence.
await rm('artifacts/build-budget.json',{force:true});
const baseline=JSON.parse(await readFile(new URL('../MID_PERFORMANCE_BASELINE.json',import.meta.url),'utf8'));
const requiredLimits=['assetCount','totalBytes','totalGzipBytes','compressibleGzipBytes','staticMediaBytes','jsGzipBytes','cssGzipBytes','largestJsGzipBytes','initialCssGzipBytes','initialCssBytes','initialCssBrotliBytes','initialJsBytes','initialJsGzipBytes'];
const knownLimits=new Set([...requiredLimits,'initialCssFileCount','initialJsFileCount']);
function validateLimits(baseline){
 if(baseline?.schema!==2||!baseline.limits||typeof baseline.limits!=='object'||Array.isArray(baseline.limits))throw Error('Invalid performance budget schema/limits');
 for(const key of requiredLimits)if(!Object.hasOwn(baseline.limits,key))throw Error('Missing performance budget: '+key);
 for(const [key,limit] of Object.entries(baseline.limits))if(!knownLimits.has(key)||!Number.isSafeInteger(limit)||limit<0)throw Error('Invalid performance budget: '+key);
 return baseline.limits;
}
const limits=validateLimits(baseline);
const COMPRESSIBLE_EXTENSIONS=new Set(['.js','.css','.html','.json','.xml','.svg','.txt','.webmanifest','.map']);
const STATIC_MEDIA_EXTENSIONS=new Set(['.png','.jpg','.jpeg','.webp','.avif','.gif','.ico','.woff','.woff2','.ttf','.otf']);
const files=[];
async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const full=path.join(dir,entry.name);entry.isDirectory()?await walk(full):files.push(full)}}
await walk(root);
const assets=[];
for(const file of files){
  const data=await readFile(file);
  const extension=path.extname(file).toLowerCase();
  assets.push({file:path.relative(root,file),bytes:data.length,gzipBytes:gzipSync(data,{level:9}).length,brotliBytes:extension==='.css'?brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).length:undefined,extension,sha256:createHash('sha256').update(data).digest('hex'),category:COMPRESSIBLE_EXTENSIONS.has(extension)?'compressible':STATIC_MEDIA_EXTENSIONS.has(extension)?'static-media':'other'});
}
const js=assets.filter(x=>x.extension==='.js');
const css=assets.filter(x=>x.extension==='.css');
const startup=startupAssetEvidence(await readFile(path.join(root,'index.html'),'utf8'),assets);
const initialCss=startup.css,initialJs=startup.js;
const compressible=assets.filter(x=>COMPRESSIBLE_EXTENSIONS.has(x.extension));
const staticMedia=assets.filter(x=>STATIC_MEDIA_EXTENSIONS.has(x.extension));
const totals={
  assetCount:assets.length,
  totalBytes:assets.reduce((s,x)=>s+x.bytes,0),
  totalGzipBytes:assets.reduce((s,x)=>s+x.gzipBytes,0),
  compressibleGzipBytes:compressible.reduce((s,x)=>s+x.gzipBytes,0),
  staticMediaBytes:staticMedia.reduce((s,x)=>s+x.bytes,0),
  jsGzipBytes:js.reduce((s,x)=>s+x.gzipBytes,0),
  cssGzipBytes:css.reduce((s,x)=>s+x.gzipBytes,0),
  initialCssBytes:initialCss.bytes,
  initialCssGzipBytes:initialCss.gzipBytes,
  initialCssBrotliBytes:initialCss.brotliBytes,
  initialCssFileCount:initialCss.entries.length,
  initialJsBytes:initialJs.bytes,
  initialJsGzipBytes:initialJs.gzipBytes,
  initialJsFileCount:initialJs.entries.length,
  largestJsGzipBytes:Math.max(0,...js.map(x=>x.gzipBytes)),
};
const failures=[];
for(const [key,limit] of Object.entries(limits)){
 const measured=totals[key];
 if(!Number.isSafeInteger(measured)||measured<0)failures.push(key+': invalid measured value');
 else if(measured>limit)failures.push(`${key}: ${measured} > ${limit}`);
}
const observations=Object.entries(limits).map(([key,limit])=>budgetObservation('Distribution/startup',key,totals[key],limit,key.endsWith('Count')?'count':'bytes'));
printBudgetReview(observations);
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/build-budget.json',JSON.stringify({schema:2,ok:!failures.length,totals,initialCssAssets:initialCss.entries,initialJsAssets:initialJs.entries,definitions:baseline.metricDefinitions||{},calibrationReview:budgetReviewReport(observations),assets:[...assets].sort((a,b)=>b.gzipBytes-a.gzipBytes||a.file.localeCompare(b.file)),failures},null,2)+'\n');
if(failures.length){console.error(failures.join('\n'));process.exit(1)}
console.log(`Build-Budget bestanden: ${totals.assetCount} Dateien · Code/Text gzip ${totals.compressibleGzipBytes} B · statische Medien ${totals.staticMediaBytes} B.`);
console.log(`Initiales CSS aus gebautem HTML: ${initialCss.entries.length} Datei(en) · ${initialCss.bytes} B roh · ${initialCss.gzipBytes} B gzip-9 · ${initialCss.brotliBytes} B Brotli-6. Kein gemessener Netztransfer oder CSS-Parse-Zeitwert.`);
console.log(`Initiales HTML-JS: ${initialJs.entries.length} Datei(en) · ${initialJs.bytes} B roh · ${initialJs.gzipBytes} B gzip-9. Modulepreload ist enthalten, nicht aber transitive/lazy Module, Netztransfer oder Heap.`);
