import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [profile,trend,modern,styles,pkgText,baselineText]=await Promise.all([
  read('src/ForecastCockpit.tsx'),
  read('src/SubseasonalTrendPanel.tsx'),
  read('src/styles-src/30-modern.css'),
  read('src/styles.css'),
  read('package.json'),
  read('MID_BASELINE.json'),
]);
const pkg=JSON.parse(pkgText),baseline=JSON.parse(baselineText);

const versionParts=pkg.version.split('.').map(Number),atLeast097716=versionParts[0]>0||versionParts[1]>9||(versionParts[1]===9&&(versionParts[2]>77||(versionParts[2]===77&&(versionParts[3]??0)>=16)));
assert.ok(atLeast097716,'UI-Fix aus v0.9.77.16 muss in allen Folgereleases erhalten bleiben.');
assert.equal(baseline.releaseVersion,pkg.version,'Baseline und Paketversion müssen synchron sein.');

assert.ok(modern.includes('.selected-time-value-pill rect{fill:var(--mg-tooltip);'), '24-h-Wert-Pills müssen den theme-adaptiven Tooltip-Hintergrund verwenden.');
assert.ok(modern.includes('var(--mg-tooltip-border)'), '24-h-Wert-Pills brauchen den theme-adaptiven Tooltip-Rahmen.');
assert.ok(!modern.includes('var(--mg-bg)'), 'Nicht definierte --mg-bg-Referenzen dürfen im 24-h-Profil nicht verbleiben.');
assert.ok(!modern.includes('var(--mg-border)'), 'Nicht definierte --mg-border-Referenzen dürfen im 24-h-Profil nicht verbleiben.');
assert.ok(profile.includes('cy={extreme.item.tempY} r={3.4}'), 'Tmin/Tmax-Marker müssen deutlich kleiner sein.');
assert.ok(profile.includes('className="temperature-point active"')&&profile.includes('cy={profileCursorPoint.tempY} r={3.0}'), 'Aktiver Temperaturpunkt darf Tmin/Tmax nicht mit einem großen Fokuspunkt überdecken.');

assert.ok(!trend.includes('<b>Modellstand:</b>'), 'Witterungstrend darf den Modellstand im Header nicht redundant wiederholen.');
assert.ok(!trend.includes('function modelRunSummary('), 'Redundante Modellstand-Zusammenfassung muss entfernt sein.');
assert.ok(trend.includes('Datenabruf ${formatDateTime(data.fetchedAt)} UTC'), 'Datenabruf-/Cache-Transparenz muss erhalten bleiben.');
assert.ok(trend.includes('· Lauf ${formatModelRun(model.runInitialisationTime)} UTC'), 'Modelllauf muss weiterhin in den Modell-/Familien-Pills stehen.');

const periodChart=(await import('node:fs')).readFileSync(new URL('../src/design-recoding/PeriodChart.module.css',import.meta.url),'utf8');
assert.ok(periodChart.includes('& svg{display:block;width:100%;height:auto}')&&!/overflow-x|min-width:[1-9]/.test(periodChart), 'Langfrist-SVGs müssen auf die verfügbare Breite skalieren und dürfen nicht horizontal scrollen.');
const snowline=(await readFile('src/design-recoding/Mountain.module.css','utf8')).match(/\.mountain-snowline-chart\)\{[\s\S]*?\n\}/)?.[0]??'';
assert.ok(/width:100%;\s*min-width:0;\s*overflow:hidden/.test(snowline)&&snowline.includes('& svg{display:block;width:100%;height:auto}')&&!/min-width:\d{3}px|overflow-x:auto/.test(snowline),'Schneelinien-Diagramm muss ohne horizontales Scrollen auf die verfügbare Breite passen.');
assert.ok((await readFile('src/MountainWeather.tsx','utf8')).includes('[chartRef,width]=useSignalChartWidth()'),'Schneelinien-Diagramm muss in echten Pixeln gezeichnet werden, damit Achsentexte lesbar bleiben.');

assert.ok(styles.includes('.selected-time-value-pill rect{fill:var(--mg-tooltip);'), 'Styles-Aggregat muss die Pill-Korrektur enthalten.');

console.log(`MID v${pkg.version}: 24-h-Pills, kleinere Temperaturmarker, Witterungstrend-Metadaten und scrollfreie Langfristdiagramme geprüft.`);
