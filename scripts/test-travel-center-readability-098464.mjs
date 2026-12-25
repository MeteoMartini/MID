import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const test='scripts/test-travel-center-readability-098464.mjs';
const styles=readFileSync('src/styles-src/10-features.css','utf8');
const aggregate=readFileSync('src/styles.css','utf8');
const pkg=JSON.parse(readFileSync('package.json','utf8'));
const baseline=JSON.parse(readFileSync('MID_BASELINE.json','utf8'));

const planner=readFileSync('src/design-recoding/Planner.module.css','utf8');
assert.doesNotMatch(styles,/\.travel-/,'Reise-Center darf keine zweite Stilquelle neben den Planer-Bausteinen haben.');
assert.match(planner,/\.corner\{[\s\S]*?width:44px;height:44px/,'Pin-Schaltfläche braucht 44 px.');
assert.match(planner,/\.disclosure\{[\s\S]*?min-height:44px/,'Quellendetails benötigen eine touchfreundliche Summary-Höhe.');
assert.match(readFileSync('src/design-recoding/ModuleHead.module.css','utf8'),/\.tabs\{[\s\S]*min-height:44px/,'Bereichsreiter benötigen 44 px Bedienhöhe.');
const parts=['00-foundation.css','10-features.css','20-ensemble-composite.css','25-extreme-outlook.css','30-modern.css']
 .map(name=>readFileSync(`src/styles-src/${name}`,'utf8')).join('');
assert.equal(aggregate,parts,'src/styles.css muss exakt aus den kanonischen Styles-Modulen erzeugt sein.');
assert.equal(pkg.scripts?.['test:travel-center-readability'],`node ${test}`,'package.json: Reise-Center-Lesbarkeitstest fehlt.');
for(const key of ['requiredRegressionTests','regressionTests'])assert.ok(baseline[key]?.includes(test),`${test} fehlt in ${key}.`);

console.log(`MID v${pkg.version}: Reise-Center-Lesbarkeit und Touchziele geschützt.`);
