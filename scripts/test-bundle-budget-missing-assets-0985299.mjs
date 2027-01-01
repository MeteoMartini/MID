import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';

import {budgetObservation,budgetReviewReport} from './lib/performanceBudgetAdvice.mjs';
const review=budgetObservation('Map','bytes',1087250,1050000);
assert.equal(review.state,'RECALIBRATION_REVIEW_REQUIRED');
assert.equal(review.excess,37250);
assert.equal(review.minimumMeasuredLimit,1087250);
assert.equal(review.illustrativeReviewLimit,1089969);
assert.equal(budgetObservation('Map','bytes',1050000,1050000).illustrativeReviewLimit,null);
for(const invalid of [undefined,null,NaN,-1,Infinity,1.5])assert.equal(budgetObservation('Map','bytes',invalid,1050000).state,'EVIDENCE_INVALID');
assert.equal(budgetObservation('Map','bytes',1,-1).state,'EVIDENCE_INVALID');
assert.equal(budgetObservation('Assets','assetCount',221,220,'count').illustrativeReviewLimit,222);
assert.equal(budgetObservation('Map','bytes',Number.MAX_SAFE_INTEGER,1).illustrativeReviewLimit,null);
assert.equal(budgetReviewReport([review]).limitChangeAuthorized,false);
assert.equal(budgetReviewReport([review]).releaseAuthorized,false);
const script=resolve('scripts/test-bundle-budget-098594.mjs');
const base=mkdtempSync(join(tmpdir(),'mid-bundle-gate-'));
function run(files,target=script){
 rmSync(join(base,'dist'),{recursive:true,force:true});
 if(files!==null){
  const dir=join(base,'dist','assets');mkdirSync(dir,{recursive:true});
  for(const [name,bytes] of Object.entries(files))writeFileSync(join(dir,name),'x'.repeat(bytes));
 }
 return spawnSync(process.execPath,[target],{cwd:base,encoding:'utf8',timeout:15000});
}
try{
 // The historic pre-build mode remains intentional; in CI the production
 // build is already mandatory in addition to this focused regression.
 let test=run(null);
 assert.equal(test.status,0,'Pre-build source-only invocation remains available');
 assert.match(test.stdout,/dist\/assets fehlt/);
 for(const files of [{},{'index-a.js':100},{'index-a.css':100}]){
  test=run(files);
  assert.notEqual(test.status,0,'An incomplete built dist/assets must fail closed');
 }
 test=run({'index-a.js':100,'index-a.css':100});
 assert.equal(test.status,0,'Both mandatory assets within budget pass');
 test=run({'index-a.js':100,'index-a.css':1760001});
 assert.notEqual(test.status,0,'CSS budget must still be enforced');
 assert.match(test.stderr,/Main-CSS/);
 test=run({'index-a.js':1504000,'index-a.css':100});
 assert.equal(test.status,0,'JS budget is inclusive');
 test=run({'index-a.js':1504001,'index-a.css':100});
 assert.notEqual(test.status,0,'JS budget must still be enforced');
 assert.match(test.stderr,/Main-JS/);
 assert.match(test.stdout,/MID_BUDGET_CALIBRATION .*RECALIBRATION_REVIEW_REQUIRED/);
 // The feature gate uses the same chart measurement for its aggregate and report.
 const feature=resolve('scripts/test-feature-chunk-budget-098595.mjs');
 const fixture={'MapLibreCore-a.js':100,'maplibre-gl-worker-a.js':100,'ReactVendor-a.js':100,'RadarPanel-a.js':100,'EnsemblePanel-a.js':100,'LongRangePanel-a.js':100,'MapLibreCore-a.css':100,'ChartsVendor-a.js':500,'ChartsVendor-b.js':400};
 test=run(fixture,feature);
 assert.equal(test.status,0,test.stderr);
 const measured=[500,400].map(bytes=>{const data=Buffer.alloc(bytes,120);return {bytes,gzip:gzipSync(data,{level:9}).length,brotli:brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:11}}).length}});
 assert.ok(test.stdout.includes(`ChartsVendor aggregate: bytes 900/472000 B · gzipBytes ${measured[0].gzip+measured[1].gzip}/130000 B · brotliBytes ${measured[0].brotli+measured[1].brotli}/108000 B`));
 for(const [index,name] of ['ChartsVendor-a.js','ChartsVendor-b.js'].entries()){
  const row=measured[index];assert.ok(test.stdout.includes(`- ${name}: ${row.bytes} · ${row.gzip} · ${row.brotli}`));
 }
 test=run({...fixture,'ChartsVendor-a.js':240000,'ChartsVendor-b.js':240000},feature);
 assert.notEqual(test.status,0,'Split chart chunks must still enforce the aggregate');
 assert.match(test.stderr,/Charts Vendor aggregate bytes: 480000 > 472000/);
 assert.match(test.stdout,/MID_BUDGET_CALIBRATION .*RECALIBRATION_REVIEW_REQUIRED/);
 assert.match(test.stdout,/MID_FEATURE_AGGREGATE .*MapLibreCore JS/);
 test=run({...fixture,'MapLibreCore-a.js':600000,'MapLibreCore-b.js':600000},feature);
 assert.notEqual(test.status,0,'Split MapLibre Core must still enforce the aggregate raw limit');
 assert.match(test.stderr,/MapLibreCore JS aggregate bytes: 1200000 > 1129000/);
 test=run({...fixture,'MapLibreCore-a.js':1129001},feature);
 assert.notEqual(test.status,0,'Recalibrated MapLibre Core limit must still be enforced');
 assert.match(test.stderr,/MapLibreCore JS: 1129001 B > 1129000 B/);
 console.log('Bundle-Budget: source-only skip remains explicit; incomplete built bundles fail closed; Main JS/CSS size limits enforced; MapLibre aggregate guard checked.');
}finally{rmSync(base,{recursive:true,force:true});}
