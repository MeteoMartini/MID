import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [app,styles,thunderstorm,pkgRaw,baselineRaw]=await Promise.all([
 read('src/App.tsx'),
 read('src/styles.css'),
 read('src/thunderstorm.ts'),
 read('package.json'),
 read('MID_BASELINE.json')
]);

// Compact: Wetter, Radar und Quellen bilden eine Karte; die frühere Kopie im Ortskopf bleibt unsichtbar.
for(const token of [
 'function CurrentNowcards(',
 '<WeatherWorkspace title="Aktuelles Wetter" view="current" layout="current">',
 'data-mid-current-overview=""',
 'data-mid-current-source=""',
 'nowcards={<CurrentNowcards',
 'Aktuelle Niederschlags- und Gefahrenlage',
 'Niederschlagsrisiko jetzt',
 'radarCompactSource(radar,precipNow.source,timezone)',
 'data-mid-current-details-toggle'
])assert.ok(app.includes(token),`Compact-Kopfvertrag fehlt: ${token}`);
assert.ok(styles.includes('main>.place>.place-nowcards{display:none!important}'),'Do not duplicate Current nowcards in the place header');
const workspace=await read('src/design-recoding/WeatherWorkspace.module.css');
for(const token of ['.current.workspace[data-mid-design-workspace]','[data-mid-current-overview]{display:grid','[data-mid-current-source]{display:grid','[data-mid-current-details-toggle]{position:static'])assert.ok(workspace.includes(token),`Current responsive composition missing: ${token}`);

// Gewitter/Starker Schauer und Starkregen/Sturzflut bleiben mit allen Details erreichbar.
for(const token of [
 'local-now-disclosure thunder-now',
 'thunderInfo.sectionLabel',
 'ThunderPlaceList places={thunderInfo.places}',
 'thunderInfo.detailGroups',
 'thunderInfo.advisory',
 'local-now-disclosure heavy-rain-now',
 'Starkregen-/Sturzflutindikator',
 'heavyRainInfo.flashFloodPotential',
 'heavyRainInfo.details.map',
 'heavyRainInfo.source'
])assert.ok(app.includes(token),`Lokaler Gefahrenkartenvertrag fehlt: ${token}`);
assert.ok(thunderstorm.includes("sectionLabel:'Schauerinformation'|'Gewitterinformation'|'Konvektionsinformation'"),'Starker Schauer und Gewitter müssen fachlich getrennt bleiben.');

// Responsive Warnkarte: Tagesgruppen, eine Zeile pro Zeitfenster und Details direkt unter der Zeile.
for(const token of [
 'warnings-responsive-shell',
 '<WarningSection origin="mid"',
 'className={warningListClass}',
 'className={warningDayClass}',
 'hazardDayHeading(item.validFrom,timezone)',
 'expanded={expanded} onToggle={()=>setExpanded(value=>!value)}',
 'metric=x.displayMetric||x.metric',
 'MID · PROGNOSEHINWEIS'
])assert.ok(app.includes(token),`Responsive Warnkartenvertrag fehlt: ${token}`);
for(const token of [
 'Automatisch aus der kanonischen MID-Ortsprognose abgeleitet.',
 'Amtliche Warnungen bleiben autoritativ und werden separat gekennzeichnet.'
])assert.ok(!app.includes(token),`Entfernter Prompt-/Hilfstext darf nicht wieder in der Warnsektion erscheinen: ${token}`);
assert.match(await read('src/design-recoding/WarningCard.module.css'),/\.list\{display:grid;[\s\S]*@media\(min-width:900px\)\{\.list\[data-columns\]\{grid-template-columns:repeat\(2/,'Hochformat einspaltig, breite Ansicht zweispaltig');

// Amtliche CAP-Texte und Handlungsanweisungen dürfen durch die visuelle Zusammenführung nicht verloren gehen.
for(const token of ['<p>{a.description}</p>','a.instruction&&<p className="instruction">','officialAlertValidity(a,timezone)','Originaltext: ${language}'])assert.ok(app.includes(token),`Amtlicher Warntextvertrag fehlt: ${token}`);

const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-current-warning-compact-responsive-09654.mjs';
assert.equal(pkg.version,baseline.releaseVersion,'Paket- und Baseline-Version müssen synchron sein.');
assert.ok(baseline.requiredRegressionTests.includes(test),'Compact-/Warnkartenprüfung muss im Pflichtvertrag stehen.');
assert.ok(baseline.regressionTests.includes(test),'Compact-/Warnkartenprüfung muss im Release-Testlauf stehen.');
assert.ok(baseline.requiredFiles.includes(test),'Compact-/Warnkartenprüfung muss als Pflichtdatei geschützt sein.');
console.log(`MID v${pkg.version}: Compact-Kopf, lokale Gefahrenkarten und responsive Warnkarte geprüft.`);
