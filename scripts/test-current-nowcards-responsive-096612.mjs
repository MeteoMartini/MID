import {assertCurrentWorkspaceContract} from './lib/currentWorkspaceContract.mjs';
assertCurrentWorkspaceContract();
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {versionAtLeast} from './version-regression-helper.mjs';

const[app,stylesSource,styles,pkgRaw,baselineRaw,implementation]=await Promise.all([
 readFile('src/App.tsx','utf8'),
 readFile('src/styles-src/30-modern.css','utf8').then(async source=>source+'\n'+await readFile('src/design-recoding/Workspace.module.css','utf8')),
 readFile('src/styles.css','utf8'),
 readFile('package.json','utf8'),
 readFile('MID_BASELINE.json','utf8'),
 readFile('MID_IMPLEMENTATION_0.9.66.12.md','utf8')
]);
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-current-nowcards-responsive-096612.mjs';
assert.ok(versionAtLeast(pkg.version,'0.9.66.12'),`unerwartete Nachfolgeversion ${pkg.version}`);
assert.equal(baseline.releaseVersion,pkg.version);
assert.equal(pkg.scripts?.['test:current-nowcards-responsive'],`node ${test}`);
for(const key of ['requiredRegressionTests','regressionTests','requiredFiles'])assert.ok(baseline[key].includes(test),`${test} fehlt in ${key}.`);
assert.ok(baseline.requiredFiles.includes('MID_IMPLEMENTATION_0.9.66.12.md'));
assert.ok(app.includes('className="radar-nowcast-total-main"'),'Strukturierte Nowcast-Summenangabe fehlt.');
for(const token of [





 'max-width:100%',
 'overflow:hidden',
 '.radar-nowcast-total-main',
 '.local-now-disclosure .thunder-fact-grid',
 '.thunder-place-row>b'
])assert.ok(stylesSource.includes(token),`Responsive Nowcard-Vertrag unvollständig: ${token}`);
assert.ok(stylesSource.includes('grid-template-columns:minmax(0,1fr)')&&stylesSource.includes('white-space:normal')&&stylesSource.includes('overflow-wrap:anywhere'),'Schmale Zusatzgefahrenfelder sind nicht gegen Textüberdeckung abgesichert.');
const actualOwner=await readFile('src/design-recoding/Workspace.module.css','utf8');assert.ok(actualOwner.includes('.radar-nowcast-strip.compact .radar-nowcast-tick>b')&&actualOwner.includes('top:10px')&&actualOwner.includes('.radar-nowcast-strip.compact .radar-nowcast-now>b'),'Zeitmarken und Jetzt-Label behalten getrennte Lesebereiche am tatsächlichen Owner.');
assert.equal(styles,await ['src/styles-src/00-foundation.css','src/styles-src/10-features.css','src/styles-src/20-ensemble-composite.css','src/styles-src/25-extreme-outlook.css','src/styles-src/30-modern.css'].reduce(async(acc,path)=>(await acc)+await readFile(path,'utf8'),Promise.resolve('')),'styles.css ist nicht mit den kanonischen Modulen synchron.');
assert.ok(implementation.includes('Radar-Nowcast-Rahmen')&&implementation.includes('Gewitter-, Starkregen- und Sturzflutkarten'));
console.log('MID 0.9.66.12: Radar-Nowcast und lokale Zusatzgefahren bleiben ohne verdeckte Texte innerhalb ihrer Kartenbreite.');

const owner=await readFile('src/design-recoding/Workspace.module.css','utf8');assert.ok(owner.includes('.current :global(.current-nowcards)')&&owner.includes('minmax(min(100%,18rem),1fr)'),'Actual nowcards must reflow within their workspace');
