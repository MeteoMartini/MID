import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initialCssAssetStats} from './lib/initialCssBudget.mjs';

const limits=JSON.parse(readFileSync(new URL('../MID_PERFORMANCE_BASELINE.json',import.meta.url),'utf8')).limits;
for(const name of ['initialCssBytes','initialCssGzipBytes','initialCssBrotliBytes']){
 assert.ok(Number.isInteger(limits[name])&&limits[name]>0,'Startup CSS hard budget is missing: '+name);
}
assert.ok(limits.initialCssGzipBytes<limits.cssGzipBytes,'Initial CSS gzip must be stricter than total CSS');
const assets=[
 {file:'assets/index-a.css',extension:'.css',bytes:100,gzipBytes:45,brotliBytes:30},
 {file:'assets/extra-b.css',extension:'.css',bytes:55,gzipBytes:35,brotliBytes:23},
 {file:'assets/dynamic-c.css',extension:'.css',bytes:1000,gzipBytes:400,brotliBytes:250}
];
const html='<link rel="stylesheet" href="./assets/index-a.css"><link rel="stylesheet" href="./assets/extra-b.css"><link rel="stylesheet" href="./assets/index-a.css">';
const stats=initialCssAssetStats(html,assets);
assert.equal(stats.entries.length,2,'Duplicate entry CSS must be counted only once');
assert.deepEqual([stats.bytes,stats.gzipBytes,stats.brotliBytes],[155,80,53],'All initial assets count, lazy CSS does not');
assert.throws(()=>initialCssAssetStats('<link rel="stylesheet" href="./assets/missing.css">',assets),/fehlt/);
assert.throws(()=>initialCssAssetStats('<link rel="stylesheet" href="https://cdn.example/remote.css">',assets),/Externes/);
assert.throws(()=>initialCssAssetStats('<main>no CSS</main>',assets),/kein auswertbares/);
// Encoded paths must be checked before the URL parser removes dot segments.
for(const unsafe of [
 './%2e%2e/assets/index-a.css',
 './.%2E/assets/index-a.css',
 './%2e/assets/index-a.css',
 './assets/%2e%2e/index-a.css',
 './assets/../index-a.css',
 './assets%2findex-a.css',
 './assets\\index-a.css',
]){
 assert.throws(()=>initialCssAssetStats('<link rel="stylesheet" href="'+unsafe+'">',assets),/Unsicherer/);
}
assert.equal(initialCssAssetStats('<link rel="stylesheet" href="./assets/index-a.css?build=1">',assets).bytes,100);
console.log('Initial CSS budgets: multiple assets, duplicates, lazy exclusion, Missing, external, encoded traversal and safe query guards checked.');

// A valid unquoted rel must not hide a new eager stylesheet from the startup
// budget. These cases are static HTML inventory tests, not network timings.
const first='<link rel="stylesheet" href="./assets/index-a.css">';
const expectedEager=['assets/index-a.css','assets/dynamic-c.css'];
for(const link of [
 '<link rel=stylesheet href=./assets/dynamic-c.css>',
 '<LINK HREF=./assets/dynamic-c.css REL=STYLESHEET>',
 '<link href="./assets/dynamic-c.css" rel=stylesheet>',
 '<link href=./assets/dynamic-c.css rel="stylesheet">',
 '<link rel="alternate stylesheet" href=./assets/dynamic-c.css>',
 '<link rel\t=\nstylesheet href\r=\f./assets/dynamic-c.css>',
 '<link data-rel=preload rel=stylesheet data-href=ignored href=./assets/dynamic-c.css>',
 '<link title="metadata > not the end of the tag" rel=stylesheet href=./assets/dynamic-c.css>',
 '<link title="rel=preload href=ignored" rel=stylesheet href=./assets/dynamic-c.css>',
]){
 const eager=initialCssAssetStats(first+link,assets);
 assert.deepEqual(eager.entries.map(x=>x.file),expectedEager,link);
 assert.deepEqual([eager.bytes,eager.gzipBytes,eager.brotliBytes],[1100,445,280]);
}
for(const inert of [
 '<link data-rel="stylesheet" href="./assets/dynamic-c.css">',
 '<link title=" rel=stylesheet href=./assets/dynamic-c.css" rel=preload>',
 '<!-- <link rel="stylesheet" href="./assets/dynamic-c.css"> -->',
 '<script>const text=\'<link rel="stylesheet" href="./assets/dynamic-c.css">\';</script>',
 '<style>/* <link rel="stylesheet" href="./assets/dynamic-c.css"> */</style>',
 '<textarea><link rel="stylesheet" href="./assets/dynamic-c.css"></textarea>',
 '<title><link rel="stylesheet" href="./assets/dynamic-c.css"></title>',
 '<noscript><link rel="stylesheet" href="./assets/dynamic-c.css"></noscript>',
 '<link rel=preload as=style href=./assets/dynamic-c.css>',
 '<link rel=stylesheet href=./assets/index-a.css>',
])assert.deepEqual(initialCssAssetStats(first+inert,assets).entries.map(x=>x.file),['assets/index-a.css'],inert);
for(const uncertain of [
 '<link rel=stylesheet>',
 '<link rel=stylesheet href=./assets/missing.css>',
 '<link rel=style&#115;heet href=./assets/dynamic-c.css>',
 '<link rel=stylesheet href=./assets/dynamic-c&#46;css>',
 '<link rel=stylesheet rel=preload href=./assets/dynamic-c.css>',
 '<link rel=stylesheet href=./assets/index-a.css href=./assets/dynamic-c.css>',
 '<link rel=stylesheet href="ftp://remote.example/assets/index-a.css">',
 '<link rel=stylesheet href="DATA:text/css,p{}">',
 '<link rel=stylesheet href="//remote.example/assets/index-a.css">',
 '<link rel=stylesheet href="./%2e%2e/assets/index-a.css">',
 '<link rel=stylesheet href="./assets%2findex-a.css">',
 '<link rel=stylesheet href="./assets/../index-a.css">',
 '<link rel=stylesheet href="#assets/index-a.css">',
])assert.throws(()=>initialCssAssetStats(first+uncertain,assets),undefined,uncertain);
console.log('32 additional startup CSS inventory cases: 9 eager, 10 inert/duplicate, 13 fail-closed.');
