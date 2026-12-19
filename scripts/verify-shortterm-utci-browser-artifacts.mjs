/** Mandatory real ShortTerm UTCI browser QA in the existing browser-state shard.
 * The original verifier executes all 24 profiles / 168 states without a skip.
 * Require every original output before this test process can succeed.
 * The separate always() upload may retain diagnostics after a failed check. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {readShortTermBrowserIdentity,verifyShortTermUtciBrowser} from './verify-shortterm-utci-browser.mjs';

await verifyShortTermUtciBrowser();
const identity=await readShortTermBrowserIdentity();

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
 if(name==='results.json'){
  const report=JSON.parse(bytes.toString('utf8'));
  assert.equal(report.schema,'mid.shortterm-utci-browser-results.v1','ShortTerm browser report schema must be explicit');
  for(const key of ['head','sourceHead','eventSha','provenance'])assert.deepEqual(report[key],identity[key],`ShortTerm browser report identity mismatch: ${key}`);
  assert.equal(report.profiles,24,'All ShortTerm browser profiles remain required');
  assert.equal(report.scenarios,168,'All ShortTerm browser scenarios remain required');
 }
 if(name.endsWith('.png'))assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10],`Invalid PNG artifact: ${name}`);
}
console.log('All seven original ShortTerm browser artifacts and their checkout/event identities are consistent; independent native artifact binding remains required.');
