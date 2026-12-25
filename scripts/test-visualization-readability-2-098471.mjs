import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const modern=await read('src/styles-src/30-modern.css');
const styles=await read('src/styles.css');
assert.match(modern,/MID v0\.9\.84\.71 · Visualisierungs-Audit Block 2/,'Visualisierungs-Audit Block 2 fehlt');

const contracts=[
 ['Routen-Tooltip',/\.route-map-tooltip strong\{font-size:var\(--mid-text-sm\)!important\}/],
 ['DWD-Kartentooltip',/\.dwd-precip-type-radar__maplibre \.mid-map-tooltip\{font-size:10\.5px!important/],
 ['Druckzentrum-Tooltip',/\.mid-map-tooltip\.mid-pressure-center small\{font-size:9\.5px!important/]
];
for(const [name,pattern] of contracts)assert.match(modern,pattern,`${name} ist nicht im Block-2-Vertrag geschützt`);

assert.match((await import('node:fs')).readFileSync('src/design-recoding/WarningCard.module.css','utf8'),/\.toggle\{[^}]*min-height:44px/,'Warnungs-Touchziele sind nicht 44 px geschützt');

const modules=await Promise.all(['00-foundation.css','10-features.css','20-ensemble-composite.css','25-extreme-outlook.css','30-modern.css'].map(name=>read(`src/styles-src/${name}`)));
assert.equal(styles,modules.join(''),'styles.css ist nicht mit den kanonischen Modulen synchron');
assert.match((await import('node:fs')).readFileSync('src/design-recoding/Planner.module.css','utf8'),/\.choices\{[\s\S]*?min-height:44px/,'Reise-Touchziele sind nicht 44 px geschützt');
assert.match((await import('node:fs')).readFileSync('src/design-recoding/Planner.module.css','utf8'),/\.strip\{[\s\S]*?grid-auto-columns:minmax\(8rem,1fr\)/,'Reise-Tageskarten brauchen eine lesbare Mindestbreite');
console.log('OK visualization readability block 2 098471');
