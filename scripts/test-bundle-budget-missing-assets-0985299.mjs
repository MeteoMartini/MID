import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';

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
 test=run({'index-a.js':1500001,'index-a.css':100});
 assert.notEqual(test.status,0,'JS budget must still be enforced');
 assert.match(test.stderr,/Main-JS/);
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
 console.log('Bundle-Budget: source-only skip remains explicit; incomplete built bundles fail closed; JS/CSS size limits unchanged.');
}finally{rmSync(base,{recursive:true,force:true});}
