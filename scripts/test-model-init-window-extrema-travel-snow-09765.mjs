import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [cockpit,panel,travel,contract,pkgText,baselineText]=await Promise.all([
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/TravelPlannerPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/travelPlanner.ts',import.meta.url),'utf8'),
 readFile(new URL('../MID_24H_PROFILE_STORY_AXIS_CONTRACT.md',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);

for(const token of [
 "if(row.id==='best_match')return'modellabhängig'",
 "return row.metadataUnavailable||row.fusionLoaded===true?'von Quelle nicht ausgewiesen':'nicht verfügbar'",
 '`Init ${cockpitInitialisationLabel(row)} · Quelle bereit ${cockpitAvailabilityLabel(row,timezone)} · ${cockpitModelFreshnessLabel(row)}`'
])assert.ok(cockpit.includes(token),`Modellstand-Initvertrag fehlt: ${token}`);
assert.ok(!cockpit.includes("Init ${formatCockpitModelRunTime(row.initialisationTime)} · Quelle bereit ${formatCockpitAvailabilityTime(row.availabilityTime,timezone)}"),'Modellstand darf fehlende Init-Zeiten nicht mehr als Gedankenstrich ausgeben.');

for(const token of [
 "const visibleTemperatureExtreme=(kind:'max'|'min')=>",
 "temperatureExtremes=[visibleTemperatureExtreme('max'),visibleTemperatureExtreme('min')].filter((item):item is NonNullable<typeof item>=>Boolean(item))",
 // Nur endliche Kurvenpunkte dürfen ein Extrem bilden; der gemeinsame Formatter bewahrt NoData.
 "import {formatWeatherValue} from './weatherValueFormat'",
 "const candidates=temperatureCurvePoints.filter(item=>Number.isFinite(item.point.temperature)&&Number.isFinite(item.x)&&Number.isFinite(item.tempY));if(!candidates.length)return undefined",
 "const item=candidates.reduce(",
 "label:`${formatWeatherValue(item.point.temperature,'temperature','overview')}°`",
 "Maximum':'Minimum'} im 24-Stunden-Fenster"
])assert.ok(cockpit.includes(token),`24-h-Extremvertrag fehlt: ${token}`);
assert.ok(!cockpit.includes("label:`T${kind}"),'Tmax/Tmin-Präfix darf nicht mehr direkt an der Kurve stehen.');
for(const token of ['rollenden 24-h-Fensters','ausschließlich der gerundete Wert','kanonische stündliche Darstellung','eine zusätzliche Darstellungsauflösung existiert nicht','vollständigen stündlichen Temperaturkurve'])assert.ok(contract.includes(token),`24-h-Vertrag unvollständig: ${token}`);
assert.ok(!contract.includes('3-h-Anzeigemodus')&&!contract.includes('1-h- und 3-h-Modus'),'Entfernte 3-h-Darstellungsoption darf im 24-h-Vertrag nicht zurückkehren.');

for(const token of [
 "snowDepthRequired=mode==='fixed'||(mode==='flexible'&&(preference==='snow'||Number.isFinite(constraints.minSnowDepthCm)))",
 "preference==='snow'&&!climateDataset.snowDepthIncluded",
 'Schneehöhe ist das Optimierungskriterium',
 'Kumulierter Schneefall wird separat zusätzlich ausgewiesen',
 "labelText={mode==='fixed'||analysis.snowDepthIncluded?'Schneelage':'Schneefall'}",
 "Schneefall Σ ${formatWeatherAmount(active.summary.snowfallTotal,'snowfall')}",
 'Ø Tagesmax.-Schneehöhe (Stundenwerte)',
 'Schneehöhe: Mittel der stündlich ermittelten Tagesmaxima, modelliert; kein kontinuierliches Maximum.',
 'Feste API-Zeitbasis, kein historischer Sommerzeitwechsel.',
 'Schneehöhe ≥ 1 cm: mindestens ein entsprechender Stundenwert je vollständiger Tagesreihe.',
 "mode==='fixed'?'—'"
])assert.ok(panel.includes(token),`Reisewetter-Schneelagevertrag fehlt: ${token}`);
assert.ok(travel.includes("case'snow':return (summary.snowDepthMean??NaN)*5+(summary.snowCoverDaysExpected??NaN)*2;"),'Schneeoptimierung muss belegte Schneehöhe/Schneedeckendauer statt kumuliertem Schneefall bewerten; fehlende Eingaben bleiben unbekannt.');
assert.ok(travel.includes('if(!unmet||!Number.isFinite(score))continue;'),'Unbelegte Schneepräferenz darf nicht als bewertbares Fenster gerankt werden.');
assert.ok(travel.includes("if(Number.isFinite(summary.snowfallTotal))parts.push('Im Reisezeitraum ergibt sich zusätzlich rund '+formatWeatherAmount(summary.snowfallTotal,'snowfall')+' Schnee.');"),'Kumulierter Schneefall muss bei belegtem Wert als Zusatzinformation erhalten bleiben; NoData bleibt unbekannt.');

const pkg=JSON.parse(pkgText),baseline=JSON.parse(baselineText),test='scripts/test-model-init-window-extrema-travel-snow-09765.mjs';
assert.equal(baseline.releaseVersion,pkg.version,'Baseline- und Paketversion müssen übereinstimmen.');
for(const key of ['requiredRegressionTests','regressionTests'])assert.ok(baseline[key].includes(test),`${test} fehlt in ${key}.`);
assert.ok(baseline.requiredFiles.includes(test),`${test} fehlt in requiredFiles.`);
console.log(`MID v${pkg.version}: Modell-Init, ausschließlich stündliches 24-h-Min/Max ohne Präfix und schneehöhenbasierte Reiseoptimierung geschützt.`);
