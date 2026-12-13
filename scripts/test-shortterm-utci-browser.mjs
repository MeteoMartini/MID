/** Mandatory real ShortTerm UTCI browser QA in the existing browser-state shard.
 * The original verifier executes all 24 profiles / 168 states without a skip.
 * Require every original output before the native artifact upload can succeed. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import './verify-shortterm-utci-browser.mjs';

const artifacts=new URL('../artifacts/shortterm-utci-browser/',import.meta.url);
const files=[
 'results.json',
 'shortterm-390-dark-next-utci.png',
 'shortterm-390-dark-next-provider.png',
 'shortterm-390-dark-next-missing.png',
 'shortterm-1024-light-classic-utci.png',
 'shortterm-1024-light-classic-provider.png',
 'shortterm-1024-light-classic-missing.png',
];
for(const name of files){
 const bytes=await readFile(new URL(name,artifacts));
 assert.ok(bytes.length>0,`Missing or empty ShortTerm browser artifact: ${name}`);
 if(name.endsWith('.png'))assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10],`Invalid PNG artifact: ${name}`);
}
console.log('All seven original ShortTerm browser artifacts are present; native run/attempt metadata binds their source.');
