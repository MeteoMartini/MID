import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
verifyUnifiedForecastContract();
import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [main,styles,rowStyles,cockpit,publicChangelog,packageJson,app]=await Promise.all([
 readPresentationEntrySources(),
 readFile(new URL('../src/midC12ForecastRedesign.css',import.meta.url),'utf8'),
 readFile(new URL('../src/midC18ForecastRows.css',import.meta.url),'utf8'),
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../public/CHANGELOG.md',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8')
]);
const releaseVersion=JSON.parse(packageJson).version;

assert.ok(main.includes("import './midC11TodayRedesign.css';\nimport './midC12ForecastRedesign.css';"),'C12 muss nach dem Heute-Redesign geladen werden.');
// Both original horizon surfaces are replaced by the one common source owner.


for(const token of [
 '.forecast-cockpit.modern-workspace',
 '.modern-forecast-horizons',
 '.cockpit-focus-card.fourteen',
 'scroll-snap-type:x proximity!important',
 '@media(max-width:1024px)',
 '@media(max-width:850px)',
 '@media(max-width:430px)',
 '@media(max-width:850px) and (orientation:landscape)',
 'env(safe-area-inset-bottom)',
 'prefers-reduced-motion'
])assert.ok(styles.includes(token),`C12-Konzeptregel fehlt: ${token}`);

assert.ok(styles.includes('one forecast workspace, not a deck of equal cards'),'Vorhersage muss als ein Arbeitsraum statt als Kartenstapel dokumentiert sein.');
assert.ok(styles.includes('curve is the dominant visualization'),'7-Tage-Verlauf muss die visuelle Hierarchie anführen.');
assert.ok(styles.includes('contiguous columns'),'14-Tage-Tage müssen als zusammenhängende Spalten gestaltet sein.');
assert.ok(styles.includes('Selected 14-day detail is a low information band'),'14-Tage-Auswahl darf keine zweite gleichgewichtete Hero-Karte erzeugen.');
for(const token of ['.mid-forecast-row','.mid-forecast-row-detail','@media(max-width:720px)'])assert.ok(rowStyles.includes(token),`E-Forecast-Row-Regel fehlt: ${token}`);
assert.ok(main.indexOf("import './midC18ForecastRows.css';")>main.indexOf("import './midC12ForecastRedesign.css';"),'Arbeitspaket E muss den historischen C12-Kartenlayer zuletzt übersteuern.');
assert.ok(!styles.includes('filter:blur('),'Fachliche Prognoseflächen dürfen nicht durch dekorative Unschärfe beeinträchtigt werden.');
assert.ok(app.includes('CHANGELOG.md')&&app.includes('href={')&&!app.includes('href="https://github.com/MeteoMartini/MID/blob/main/CHANGELOG.md"'),'Der In-App-Changelog muss die gebündelte Datei nutzen, nicht die externe GitHub-Seite.');
assert.ok(app.includes("import('./changelogOverlay')")&&app.includes('event.preventDefault()')&&!app.includes('target="_blank" rel="noreferrer">Changelog'),'Der Changelog muss jederzeit über einen direkten React-Klick ohne neues PWA-Fenster geöffnet werden.');
assert.ok(publicChangelog.startsWith(`# MID v${releaseVersion}`),`Der ausgelieferte Changelog muss mit der aktuellen Releaseversion v${releaseVersion} beginnen.`);
assert.ok(publicChangelog.includes('# MID v0.9.85.31')&&publicChangelog.includes('# MID v0.9.85.30'),'Der externe Changelog darf die unmittelbar vorherigen Redesign-Schritte nicht auslassen.');

console.log(`MID-C12/E: zusammenhängender Prognose-Arbeitsraum mit gemeinsamer 7-/14-Tage-Row und aktuellem In-App-Changelog für v${releaseVersion} geprüft.`);
