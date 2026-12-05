import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';

const assetsDir=path.resolve('dist/assets');
if(!fs.existsSync(assetsDir)){console.log('Feature-Chunk-Budget: dist/assets fehlt; Prüfung wird nach dem Vite-Build aktiv.');process.exit(0)}
// Raw budgets remain for every scoped asset; chart compression and aggregate limits are also mandatory.
const files=fs.readdirSync(assetsDir).filter(name=>/\.(?:js|css)$/.test(name)).map(name=>({name,bytes:fs.statSync(path.join(assetsDir,name)).size}));
const rules=[
 ['MapLibreCore JS',/^MapLibreCore-.*\.js$/,1_050_000],
 ['MapLibre Worker',/^maplibre-gl-worker-.*\.js$/,520_000],
 ['React Vendor',/^ReactVendor-.*\.js$/,410_000],
 ['Radar Feature',/^RadarPanel-.*\.js$/,150_000],
 ['Ensemble Feature',/^EnsemblePanel-.*\.js$/,135_000],
 ['Long-range Feature',/^LongRangePanel-.*\.js$/,70_000],
 ['MapLibre CSS',/^MapLibreCore-.*\.css$/,100_000],
];
// User-authorized measured recalibration, 02.12.2026. Preserve aggregate
// coverage even if the vendor is split into multiple matching chunks.
// Full distribution/startup limits remain in MID_PERFORMANCE_BASELINE.json.
const chartLimits=Object.freeze({bytes:472_000,gzipBytes:130_000,brotliBytes:108_000});
function chartBudgetFailures(matches){
 if(!matches.length)return ['Charts Vendor: Chunk fehlt'];
 const total=Object.fromEntries(Object.keys(chartLimits).map(key=>[key,matches.reduce((sum,item)=>sum+item[key],0)]));
 return Object.entries(chartLimits).flatMap(([key,max])=>
  !Number.isSafeInteger(total[key])||total[key]<0||total[key]>max?
   ['Charts Vendor aggregate '+key+': '+total[key]+' > '+max+' B oder ungültig']:[]
 );
}
assert.deepEqual(chartBudgetFailures([]),['Charts Vendor: Chunk fehlt']);
assert.deepEqual(chartBudgetFailures([{bytes:472000,gzipBytes:130000,brotliBytes:108000}]),[]);
for(const key of Object.keys(chartLimits)){
 const sample={...chartLimits,[key]:chartLimits[key]+1};
 assert.equal(chartBudgetFailures([sample]).length,1,key);
}
assert.equal(chartBudgetFailures([
 {bytes:240000,gzipBytes:65000,brotliBytes:54000},
 {bytes:240000,gzipBytes:65000,brotliBytes:54000}
]).length,1,'splitting must not bypass total');
assert.ok(chartBudgetFailures([{bytes:1,gzipBytes:NaN,brotliBytes:1}]).length);
const failures=[];
function measure(item){
 const data=fs.readFileSync(path.join(assetsDir,item.name));
 if(data.length!==item.bytes)throw Error('Feature asset size changed during measurement: '+item.name);
 return {...item,gzipBytes:gzipSync(data,{level:9}).length,brotliBytes:brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:11}}).length};
}
const charts=files.filter(item=>/^ChartsVendor-.*\.js$/.test(item.name)).map(measure);
const chartMeasurements=new Map(charts.map(item=>[item.name,item]));
failures.push(...chartBudgetFailures(charts));
console.log('ChartsVendor aggregate: '+Object.keys(chartLimits).map(key=>key+' '+charts.reduce((sum,item)=>sum+item[key],0)+'/'+chartLimits[key]+' B').join(' · '));
for(const [label,pattern,maxBytes] of rules){const matches=files.filter(item=>pattern.test(item.name));if(!matches.length){failures.push(`${label}: Chunk fehlt`);continue}for(const item of matches)if(item.bytes>maxBytes)failures.push(`${label}: ${item.bytes} B > ${maxBytes} B (${item.name})`)}
const excluded=/^(?:index-|MapLibreCore-|maplibre-gl-worker-|ChartsVendor-|ReactVendor-|esm-|web-|rolldown-runtime-|preload-helper-)/;
const featureJs=files.filter(item=>item.name.endsWith('.js')&&!excluded.test(item.name));
for(const item of featureJs)if(item.bytes>180_000)failures.push(`Feature-Chunk ${item.name}: ${item.bytes} B > 180000 B`);
const report=files.sort((a,b)=>b.bytes-a.bytes).slice(0,18).map(item=>chartMeasurements.get(item.name)??measure(item));
console.log('Feature-Chunk-Budget (Bytes · gzip · brotli):');
for(const item of report)console.log(`- ${item.name}: ${item.bytes} · ${item.gzipBytes} · ${item.brotliBytes}`);
if(failures.length){for(const failure of failures)console.error('✗ '+failure);process.exit(1)}
console.log('✓ MID Feature-/Lazy-Chunks bleiben innerhalb der v0.9.85.95-Härtungsbudgets.');
