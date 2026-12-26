import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8');
const [,styles,workerSource,workerAggregate,pkgRaw,baselineRaw,implementation]=await Promise.all([
 'src/styles-src/30-modern.css','src/styles.css','worker-src/40-aviation-router.js','worker/metar-proxy.js','package.json','MID_BASELINE.json','MID_IMPLEMENTATION_0.9.65.1.md'
].map(read));
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-release-hotfix-09651.mjs';
const parts=String(pkg.version).split('.').map(Number);assert.ok(parts[0]>0||parts[1]>9||parts[2]>65||parts[2]===65&&(parts[3]??0)>=1,`Release ${pkg.version} liegt vor dem Hotfix 0.9.65.1.`);
assert.equal(baseline.releaseVersion,pkg.version);
assert.ok(baseline.requiredRegressionTests.includes(test)&&baseline.regressionTests.includes(test),'v0.9.65.1-Hotfix muss Baseline-regressionsgeschützt sein.');
for(const text of [workerSource,workerAggregate]){
 assert.ok(text.includes('export {pushThunderState,thunderPushBody};'),'Gewitter-Push-Testfunktionen müssen als benannte ESM-Exports erhalten bleiben.');
 assert.ok(text.includes('export {synopticUpstreamBearing};'),'Synoptische Richtungsfunktion muss als benannter ESM-Export erhalten bleiben.');
}
assert.ok(styles.includes('.mode-info>button{position:relative;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;min-width:0!important;min-height:0!important;'),'Sichtbare Info-Buttons bleiben kompakt.');
assert.ok(styles.includes('.mode-info>button::before{content:"";position:absolute;top:50%;left:50%;width:var(--mid-ui-compact-touch);height:var(--mid-ui-compact-touch);transform:translate(-50%,-50%);border-radius:999px}'),'Touchfläche muss über das layoutneutrale Pseudoelement getragen werden.');
assert.ok(implementation.includes('keine Wetter-, Warn-, Sync- oder Datenquellenfunktion'),'Hotfix-Dokumentation muss den Funktionsschutz festhalten.');
console.log(`MID ${pkg.version}: v0.9.65.1-Hotfixvertrag für Worker-Testexports und kompakte Info-Controls bleibt erhalten.`);
