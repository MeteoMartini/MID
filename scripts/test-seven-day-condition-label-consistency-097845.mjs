import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
verifyUnifiedForecastContract();
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8');
const [cockpit,app,labelSource,contract,baselineRaw,pkgRaw]=await Promise.all([
 read('src/ForecastCockpit.tsx'),read('src/App.tsx'),read('src/forecastDayLabel.ts'),read('MID_WEATHER_PICTOGRAM_STANDARD.md'),read('MID_BASELINE.json'),read('package.json')
]);
const baseline=JSON.parse(baselineRaw),pkg=JSON.parse(pkgRaw),test='scripts/test-seven-day-condition-label-consistency-097845.mjs';
// Shared row shows the canonical weather character; the old pill no longer exists there.
assert.ok(app.includes('<ForecastConditionPills label={compactSevenDayConditionLabel(d,allDayHoursForDate)} regime={regime}/>'),'Auch die klassische 7d-Ansicht muss dieselbe kompakte Kurzform verwenden.');
for(const label of ["'Sonnig'","'Regen'","'Schauer'","'Ruhig'","'Windig'","'Warm'"])assert.ok(labelSource.includes(label),`Kompakte 7d-Kategorie fehlt: ${label}`);
for(const token of ['Verbindliche Präzisierung v0.9.78.61 – kompakte 7-Tage-Kurzform','Sichtbare 7-Tage-Pille = kompakte Einzeilen-Kategorie','Der vollständige Tagescharakter bleibt im Tooltip'])assert.ok(contract.includes(token),`Piktogrammvertrag unvollständig: ${token}`);
assert.equal(pkg.scripts?.['test:seven-day-condition-label-consistency'],`node ${test}`,'Package-Testeintrag fehlt.');
assert.ok(baseline.regressionTests?.includes(test)&&baseline.requiredRegressionTests?.includes(test),'7d-Beschreibungsregression fehlt in der Baseline.');
console.log(`MID v${pkg.version}: 7d-Kacheln verwenden kompakte Einzeilen-Kategorien bei erhaltenem Tagescharakter/Piktogramm.`);
