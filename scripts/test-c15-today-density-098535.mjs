import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [main,styles,dwd,cockpit,shortTerm,pkg,changelog]=await Promise.all([
 readPresentationEntrySources(),
 readFile(new URL('../src/midC15TodayDensity.css',import.meta.url),'utf8'),
 readFile(new URL('../src/DwdPrecipitationTypeRadar.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/ShortTermForecast.tsx',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../public/CHANGELOG.md',import.meta.url),'utf8')
]);

const c14Index=main.indexOf("import './midC14ViewportFixes.css';");
const c15Index=main.indexOf("import './midC15TodayDensity.css';");
assert.ok(c14Index>=0&&c15Index>c14Index,'C15 muss nach den realen C14-Viewport-Fixes geladen werden.');

// The separate image mount was removed in .648. Its unused Disclosure is now
// retired too; the scientific original-image renderer/coverage remain intact.
assert.ok(!dwd.includes('export function DwdPrecipitationTypeDisclosure'),'The unmounted image Disclosure must not return.');
for(const token of ['export function DwdPrecipitationTypeRadar','dwdPrecipitationTypeCoverage(location)'])assert.ok(dwd.includes(token),`Original DWD product contract missing: ${token}`);
assert.ok(!styles.includes('.dwd-precip-type-disclosure'),'Unproduced Disclosure CSS must stay removed.');

for(const [label,text] of [['ForecastCockpit',cockpit],['ShortTermForecast',shortTerm]]){
 assert.ok(!text.includes('DwdPrecipitationTypeDisclosure'),`${label} darf das abgewählte separate Originalbild nicht mehr mounten.`);
 assert.ok(!text.includes('showDwdPrecipitationTypeRadar'),`${label} darf den entfernten Bildschalter nicht erneut einführen.`);
 assert.ok(!text.includes('<DwdPrecipitationTypeRadar'),`${label} darf das Originalbild nicht ungefragt direkt rendern.`);
}

for(const token of [
 '.cockpit-weather-profile__signals',
 'display:flex!important',
 'overflow-x:auto!important',
 '.cockpit-weather-profile__toolbar',
 '.cockpit-weather-profile__info-card',
 '@media(max-width:430px)',
 '@media(max-width:850px) and (orientation:landscape)',
 'max-width:100%!important'
])assert.ok(styles.includes(token),`C15-Dichte-/Viewport-Regel fehlt: ${token}`);

const version=String(JSON.parse(pkg).version||'');
assert.match(version,/^0\.9\.85\.\d+$/,'C15 bleibt in der 0.9.85-Releasefolge.');
assert.ok(changelog.startsWith(`# MID v${version}`),`Der öffentliche Changelog muss mit MID v${version} beginnen.`);

console.log(`MID-C15: Eigenständiges DWD-Produkt erhalten, ungenutzte Ab-jetzt-Disclosure und Styles entfernt und 24-h-Profil auf mobilen Viewports verdichtet für v${version}.`);
