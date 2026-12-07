import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,copyFileSync,cpSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {createHash,randomBytes} from 'node:crypto';
const dir=mkdtempSync(join(tmpdir(),'mid-budget-evidence-'));
try{
 mkdirSync(join(dir,'dist/assets'),{recursive:true});
 const files={'index.html':'<link rel="stylesheet" href="./assets/index-test.css"><script type="module" src="./assets/index-test.js"></script>','assets/index-test.css':'body{color:red}','assets/index-test.js':'export default 1;','icon.png':Buffer.from([137,80,78,71,1,2,3]),'CHANGELOG.md':'Existing Markdown is other, not silently reclassified.'};
 for(const [name,data] of Object.entries(files))writeFileSync(join(dir,'dist',name),data);
 const run=()=>spawnSync(process.execPath,[resolve('scripts/check-build-budget.mjs'),join(dir,'dist')],{cwd:dir,encoding:'utf8',timeout:10000});
 assert.equal(run().status,0);
 let report=JSON.parse(readFileSync(join(dir,'artifacts/build-budget.json')));
 for(const row of report.assets){const data=Buffer.from(files[row.file]);assert.equal(row.sha256,createHash('sha256').update(data).digest('hex'));assert.equal(row.bytes,data.length);assert.equal(row.gzipBytes,gzipSync(data,{level:9}).length);}
 assert.equal(report.assets.find(row=>row.file==='CHANGELOG.md').category,'other');
 assert.equal(report.assets.find(row=>row.file==='icon.png').category,'static-media');
 assert.equal(report.totals.totalGzipBytes,report.assets.reduce((sum,row)=>sum+row.gzipBytes,0));
 assert.equal(report.totals.initialCssFileCount,1);
 assert.equal(report.totals.initialJsFileCount,1,'Valid fixture must contain exactly one HTML-referenced startup module');
 writeFileSync(join(dir,'dist/index.html'),'<link rel="stylesheet" href="./assets/index-test.css">');
 const invalidStartup=run();
 assert.notEqual(invalidStartup.status,0,'A missing initial module must remain a hard failure');
 assert.match(invalidStartup.stderr,/Production HTML has no initial module entry script/);
 writeFileSync(join(dir,'dist/index.html'),files['index.html']);
 // Configuration tests use a private copy; never mutate the real repository or its baseline.
 const isolated=join(dir,'isolated'), configPath=join(isolated,'MID_PERFORMANCE_BASELINE.json');
 mkdirSync(join(isolated,'scripts/lib'),{recursive:true});
 // Preserve the actual shared-helper module graph, including future transitive imports.
 // The private fixture executes production bytes, not a manually maintained partial dependency list.
 copyFileSync(resolve('scripts/check-build-budget.mjs'),join(isolated,'scripts/check-build-budget.mjs'));
 cpSync(resolve('scripts/lib'),join(isolated,'scripts/lib'),{recursive:true});
 const config=JSON.parse(readFileSync(resolve('MID_PERFORMANCE_BASELINE.json'),'utf8'));
 const reportPath=join(dir,'artifacts/build-budget.json');
 const invoke=(value,root=join(dir,'dist'))=>{
  writeFileSync(configPath,JSON.stringify(value));
  return spawnSync(process.execPath,[join(isolated,'scripts/check-build-budget.mjs'),root],{cwd:dir,encoding:'utf8',timeout:10000});
 };
 const isolatedSmoke=invoke(config);
 assert.equal(isolatedSmoke.status,0,'Isolated production gate must start with complete helper dependencies: '+isolatedSmoke.stderr);
 assert.equal(JSON.parse(readFileSync(reportPath)).ok,true);
 for(const key of Object.keys(config.limits)){
  if(key==='initialCssFileCount'||key==='initialJsFileCount')continue;
  const bad=structuredClone(config);delete bad.limits[key];
  writeFileSync(reportPath,'{"ok":true,"stale":true}');
  const result=invoke(bad);
  assert.notEqual(result.status,0,key);
  assert.match(result.stderr,/Missing performance budget/);
  assert.equal(existsSync(reportPath),false,'Stale evidence must not survive an invalid configuration');
 }
 for(const bad of [{...config,schema:1},{...config,limits:null},{...config,limits:[]},{...config,limits:{...config.limits,typo:100}},...['100',null,-1,1.5,Number.MAX_SAFE_INTEGER+1].map(value=>({...config,limits:{...config.limits,assetCount:value}}))]){
  writeFileSync(reportPath,'{"ok":true,"stale":true}');
  const result=invoke(bad,join(dir,'missing-dist'));
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/Invalid performance budget/,'Validation must happen before the Dist walk');
  assert.equal(existsSync(reportPath),false);
 }
 const adapt={...config,limits:{...config.limits,assetCount:Object.keys(files).length}};
 assert.equal(invoke(adapt).status,0,'A valid numerical recalibration must remain supported');
 assert.equal(JSON.parse(readFileSync(reportPath)).ok,true);
 const zero={...config,limits:{...config.limits,assetCount:0}};
 assert.equal(invoke(zero).status,1,'Zero is a hard limit, not a bypass');
 assert.equal(JSON.parse(readFileSync(reportPath)).ok,false);
 writeFileSync(join(dir,'dist/oversize.bin'),randomBytes(9_000_000));
 assert.equal(run().status,1,'Existing limit must still fail');
 report=JSON.parse(readFileSync(join(dir,'artifacts/build-budget.json')));
 assert.equal(report.ok,false);assert.ok(report.failures.some(row=>row.startsWith('totalGzipBytes:')));
 assert.ok(report.assets.find(row=>row.file==='oversize.bin')?.sha256,'Failure report must retain complete evidence');
 console.log('PASS file-exact sizes/categories/SHA256, unchanged gzip totals and limits, evidence survives budget failure');
}finally{rmSync(dir,{recursive:true,force:true})}
