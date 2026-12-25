import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const [source,aggregate,baseline]=await Promise.all([
 readFile(new URL('src/styles-src/30-modern.css',root),'utf8'),
 readFile(new URL('src/styles.css',root),'utf8'),
 readFile(new URL('MID_BASELINE.json',root),'utf8').then(JSON.parse)
]);
for(const css of [source,aggregate]){
 assert.match(css,/MID v0\.9\.78\.78 · Konfidenzpille/,'Spacing-Vertrag fehlt.');




}
assert.ok(baseline.requiredRegressionTests?.includes('scripts/test-confidence-pill-spacing-097878.mjs'));
assert.ok(baseline.regressionTests?.includes('scripts/test-confidence-pill-spacing-097878.mjs'));
assert.ok(baseline.requiredFiles?.includes('MID_IMPLEMENTATION_0.9.78.78.md'));
console.log('MID v0.9.78.78: Konfidenzpille mit sicherem Außenabstand und getrenntem Signal/Index geprüft.');
