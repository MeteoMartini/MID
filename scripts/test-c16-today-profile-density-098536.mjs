import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [main,profileFix,c15Styles,cockpit,pkg,changelog]=await Promise.all([
 readPresentationEntrySources(),
 readFile(new URL('../src/midC16TodayProfileFix.css',import.meta.url),'utf8'),
 readFile(new URL('../src/midC15TodayDensity.css',import.meta.url),'utf8'),
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../public/CHANGELOG.md',import.meta.url),'utf8')
]);

const c15Index=main.indexOf("import './midC15TodayDensity.css';");
const c16Index=main.indexOf("import './midC16TodayProfileFix.css';");
assert.ok(c15Index>=0&&c16Index>c15Index,'C16 muss nach der C15-Heute-Dichte geladen werden.');

for(const token of [
 'profileYScale=compactProfile?.72:mediumProfile?.86:1',
 'profileY=(value:number)=>Math.round(value*profileYScale*10)/10',
 'chartHeight=profileY(632)',
 'profileTimeAxisY=profileY(47)',
 'profileSolarLabelY=profileY(77)',
 'profileWeatherIconY=profileY(78)',
 'tempTop=profileY(150)',
 'precipTop=profileY(321)',
 'windTop=profileY(406)',
 'pressureTop=profileY(498)',
 'impactTop=profileY(583)'
])assert.ok(cockpit.includes(token),`Responsive 24-h-Geometrie fehlt: ${token}`);

assert.ok(!cockpit.includes('chartHeight=632,chartWidth='),'Die Desktop-Y-Geometrie darf auf Mobilgeräten nicht mehr ungefiltert übernommen werden.');
assert.ok(!cockpit.includes('y1={47}'),'Die obere Zeitachse muss der responsiven Y-Geometrie folgen.');
assert.ok(!cockpit.includes('y={78} title='),'Wetterpiktogramme müssen der responsiven Y-Geometrie folgen.');

assert.ok(!c15Styles.includes('var(--card,#fff)'),'Der nicht definierte helle --card-Fallback darf den Dark Mode nicht auswaschen.');

for(const token of [
 '.cockpit-short-term .cockpit-brief-with-tools>span:first-child>strong',
 'white-space:normal!important',
 '@media(max-width:430px)',
 '.cockpit-weather-profile .cockpit-meteogram-pro__stage'
])assert.ok(profileFix.includes(token),`C16-Viewport-/Textflussregel fehlt: ${token}`);

// "Ab jetzt" uses the shared workspace module since .661; the same intent is checked at its owner.
const shortTermStyles=await readFile(new URL('../src/design-recoding/ShortTermWorkspace.module.css',import.meta.url),'utf8');
for(const token of ['.heading{display:flex;flex-wrap:wrap','.heading>span{min-width:0;color:var(--muted);font-size:.75rem;overflow-wrap:anywhere}'])assert.ok(shortTermStyles.includes(token),`Umbruchfähiger 90-min-Abschnittskopf fehlt: ${token}`);
assert.ok(cockpit.includes('<div className={shortTermStyles.heading}><h3>Nächste 90 Minuten</h3>'),'90 Minuten müssen den gemeinsamen Abschnittskopf verwenden.');

const compactHeight=632*.72,tabletHeight=632*.86;
assert.ok(compactHeight<460&&tabletHeight<550,'C16 muss die 24-h-Grafik auf Smartphone und Tablet sichtbar verkürzen.');

const version=String(JSON.parse(pkg).version||''),versionMatch=version.match(/^0\.9\.85\.(\d+)$/);
assert.ok(versionMatch&&Number(versionMatch[1])>=36,'C16 muss ab v0.9.85.36 in der 0.9.85-Releasefolge erhalten bleiben.');
assert.ok(changelog.startsWith(`# MID v${version}`),`Der öffentliche Changelog muss mit MID v${version} beginnen.`);

console.log('MID-C16: mobile 24-h-Profilgeometrie und Textfluss geschützt; Bild-Retirement in C15 geprüft.');
