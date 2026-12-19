import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';
import {budgetObservation,printBudgetReview} from './lib/performanceBudgetAdvice.mjs';

const assetsDir=path.resolve('dist/assets');
if(!fs.existsSync(assetsDir)){console.log('Feature-Chunk-Budget: dist/assets fehlt; Prüfung wird nach dem Vite-Build aktiv.');process.exit(0)}
// Raw budgets remain for every scoped asset; chart compression and aggregate limits are also mandatory.
const files=fs.readdirSync(assetsDir).filter(name=>/\.(?:js|css)$/.test(name)).map(name=>({name,bytes:fs.statSync(path.join(assetsDir,name)).size}));
const rules=[
 ['MapLibreCore JS',/^MapLibreCore-.*\.js$/,1_129_000],
 ['MapLibre Worker',/^maplibre-gl-worker-.*\.js$/,527_000],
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
// Measured React 19.3 calibration, 06.12.2026; aggregate limits prevent
// chunk splitting from hiding bytes. All global/startup/other limits remain.
const reactLimits=Object.freeze({bytes:423_000,gzipBytes:129_000,brotliBytes:90_000});
function reactBudgetFailures(matches){
 if(!matches.length)return ['React Vendor: Chunk fehlt'];
 if(matches.some(item=>Object.keys(reactLimits).some(key=>!Number.isSafeInteger(item[key])||item[key]<0)))
  return ['React Vendor: ungültige Messwerte'];
 const total=Object.fromEntries(Object.keys(reactLimits).map(key=>[key,matches.reduce((sum,item)=>sum+item[key],0)]));
 return Object.entries(reactLimits).flatMap(([key,max])=>
  !Number.isSafeInteger(total[key])||total[key]>max?
   ['React Vendor aggregate '+key+': '+total[key]+' > '+max+' B oder ungültig']:[]
 );
}
assert.deepEqual(reactBudgetFailures([]),['React Vendor: Chunk fehlt']);
assert.deepEqual(reactBudgetFailures([{...reactLimits}]),[]);
for(const key of Object.keys(reactLimits)){
 assert.equal(reactBudgetFailures([{...reactLimits,[key]:reactLimits[key]+1}]).length,1,key);
 for(const invalid of [NaN,-1,undefined])assert.ok(reactBudgetFailures([{...reactLimits,[key]:invalid}]).length);
}
assert.equal(reactBudgetFailures([
 {bytes:212000,gzipBytes:64000,brotliBytes:44000},
 {bytes:212000,gzipBytes:64000,brotliBytes:44000}
]).length,1,'React splitting must not bypass total');
// User-authorized measured MapLibre 6.22 calibration, 19.12.2026.
// Core grows while Worker and full family shrink; tighten aggregate ceilings.
// All matching Core/Worker/CSS chunks count, even if split. Compression
// definitions are unchanged; these are size limits, not network timings.
const mapScopes=new Set(['MapLibreCore JS','MapLibre Worker','MapLibre CSS']);
const mapLimits=Object.freeze({bytes:1_729_000,gzipBytes:472_000,brotliBytes:388_000});
function mapBudgetFailures(items,limits,scope){
 if(!items.length||items.some(item=>Object.keys(limits).some(key=>!Number.isSafeInteger(item[key])||item[key]<0)))
  return [scope+': missing or invalid measurements'];
 return Object.entries(limits).flatMap(([key,limit])=>{
  const total=items.reduce((sum,item)=>sum+item[key],0);
  return !Number.isSafeInteger(total)||total>limit?[scope+' aggregate '+key+': '+total+' > '+limit+' B or invalid']:[];
 });
}
assert.deepEqual(mapBudgetFailures([{...mapLimits}],mapLimits,'MapLibre'),[]);
for(const key of Object.keys(mapLimits)){
 assert.equal(mapBudgetFailures([{...mapLimits,[key]:mapLimits[key]+1}],mapLimits,'MapLibre').length,1);
 for(const invalid of [NaN,-1,undefined])assert.ok(mapBudgetFailures([{...mapLimits,[key]:invalid}],mapLimits,'MapLibre').length);
}
assert.ok(mapBudgetFailures([],mapLimits,'MapLibre').length);
assert.ok(mapBudgetFailures([{bytes:600000},{bytes:600000}],{bytes:1129000},'MapLibreCore JS').length,'Split MapLibre Core must not bypass raw limit');
assert.ok(mapBudgetFailures([{bytes:300000,gzipBytes:240000,brotliBytes:100000},{bytes:300000,gzipBytes:240000,brotliBytes:100000}],mapLimits,'MapLibre').length,'Split MapLibre compressed load must not bypass aggregate limit');
const failures=[];
function measure(item){
 const data=fs.readFileSync(path.join(assetsDir,item.name));
 if(data.length!==item.bytes)throw Error('Feature asset size changed during measurement: '+item.name);
 return {...item,gzipBytes:gzipSync(data,{level:9}).length,brotliBytes:brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:11}}).length};
}
const charts=files.filter(item=>/^ChartsVendor-.*\.js$/.test(item.name)).map(measure);
const react=files.filter(item=>/^ReactVendor-.*\.js$/.test(item.name)).map(measure);
const chartMeasurements=new Map([...charts,...react].map(item=>[item.name,item]));
function observed(item){
 if(!chartMeasurements.has(item.name))chartMeasurements.set(item.name,measure(item));
 return chartMeasurements.get(item.name);
}
const review=[];
const mapParts=[];
let mapIncomplete=false;
const metrics=['bytes','gzipBytes','brotliBytes'];
const totals=items=>Object.fromEntries(metrics.map(key=>[key,items.length?items.reduce((sum,item)=>sum+item[key],0):null]));
for(const [scope,items,limits] of [['ReactVendor',react,reactLimits],['ChartsVendor',charts,chartLimits]]){
 const total=totals(items);for(const key of metrics)review.push(budgetObservation(scope,key,total[key],limits[key]));
}
failures.push(...reactBudgetFailures(react));
console.log('ReactVendor aggregate: '+Object.keys(reactLimits).map(key=>key+' '+react.reduce((sum,item)=>sum+item[key],0)+'/'+reactLimits[key]+' B').join(' · '));
failures.push(...chartBudgetFailures(charts));
console.log('ChartsVendor aggregate: '+Object.keys(chartLimits).map(key=>key+' '+charts.reduce((sum,item)=>sum+item[key],0)+'/'+chartLimits[key]+' B').join(' · '));
for(const [label,pattern,maxBytes] of rules){
 const matches=files.filter(item=>pattern.test(item.name));
 if(!matches.length){failures.push(`${label}: Chunk fehlt`);review.push(budgetObservation(label,'bytes',null,maxBytes));if(mapScopes.has(label))mapIncomplete=true;continue}
 const observedMatches=matches.map(observed);
 if(mapScopes.has(label)){
  failures.push(...mapBudgetFailures(observedMatches,{bytes:maxBytes},label));
  mapParts.push(...observedMatches);
  review.push(budgetObservation(label,'aggregateBytes',totals(observedMatches).bytes,maxBytes));
 }
 for(const item of observedMatches){
  if(item.bytes>maxBytes)failures.push(`${label}: ${item.bytes} B > ${maxBytes} B (${item.name})`);
  review.push({...budgetObservation(label+'/'+item.name,'bytes',item.bytes,maxBytes),gzipBytes:item.gzipBytes,brotliBytes:item.brotliBytes});
 }
 console.log('MID_FEATURE_AGGREGATE '+JSON.stringify({scope:label,assets:observedMatches.map(item=>item.name),...totals(observedMatches),reviewOnly:true}));
}
if(mapIncomplete){
 failures.push('MapLibre aggregate: incomplete family measurements');
 for(const key of metrics)review.push(budgetObservation('MapLibre aggregate',key,null,mapLimits[key]));
}else{
 failures.push(...mapBudgetFailures(mapParts,mapLimits,'MapLibre'));
 const total=totals(mapParts);
 for(const key of metrics)review.push(budgetObservation('MapLibre aggregate',key,total[key],mapLimits[key]));
 console.log('MapLibre aggregate: '+metrics.map(key=>key+' '+total[key]+'/'+mapLimits[key]+' B').join(' · '));
}
const excluded=/^(?:index-|MapLibreCore-|maplibre-gl-worker-|ChartsVendor-|ReactVendor-|esm-|web-|rolldown-runtime-|preload-helper-)/;
const featureJs=files.filter(item=>item.name.endsWith('.js')&&!excluded.test(item.name));
for(const item of featureJs)if(item.bytes>180_000){
 failures.push(`Feature-Chunk ${item.name}: ${item.bytes} B > 180000 B`);
 const m=observed(item);review.push({...budgetObservation('Feature/'+item.name,'bytes',item.bytes,180_000),gzipBytes:m.gzipBytes,brotliBytes:m.brotliBytes});
}
printBudgetReview(review);
const report=files.sort((a,b)=>b.bytes-a.bytes).slice(0,18).map(observed);
console.log('Feature-Chunk-Budget (Bytes · gzip · brotli):');
for(const item of report)console.log(`- ${item.name}: ${item.bytes} · ${item.gzipBytes} · ${item.brotliBytes}`);
if(failures.length){for(const failure of failures)console.error('✗ '+failure);process.exit(1)}
console.log('✓ MID Feature-/Lazy-Chunks bleiben innerhalb der v0.9.85.95-Härtungsbudgets.');
