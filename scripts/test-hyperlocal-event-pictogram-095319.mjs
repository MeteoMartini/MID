import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [app,panel,styles,pkgRaw,baselineRaw]=await Promise.all([
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/EventPlannerPanel.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw);
assert.equal(pkg.version,baseline.releaseVersion,'Feature-Regression muss auf der aktuellen Releaseversion laufen.');
const versionParts=String(pkg.version).split('.').map(Number);assert.ok(versionParts[0]>0||versionParts[1]>9||(versionParts[1]===9&&(versionParts[2]>53||(versionParts[2]===53&&versionParts[3]>=19))),'Featurevertrag gilt ab v0.9.53.19.');
assert.match(app,/Math\.abs\(localTemperatureCorrection\)>=\.2/,'Kompakte Temperaturkorrektur muss erst ab 0,2 K hervorgehoben werden.');
assert.match(app,/Math\.abs\(terrainWindCorrection\)>=1/,'Kompakte Gelände-Windkorrektur muss erst ab 1 % hervorgehoben werden.');
assert.match(app,/st\?\.backgroundModel\?<span>\{st\.backgroundModel\}<\/span>/,'Kompakte Hyperlokalzeile muss den Modellhintergrund wieder sichtbar machen.');
assert.match(app,/localTemperatureCorrectionSignificant\?<span>ΔT/,'Nur relevante Temperaturkorrekturen sollen kompakt numerisch hervorgehoben werden.');
assert.match(app,/terrainWindCorrectionSignificant\?<span>Gelände-Wind/,'Nur relevante Gelände-Windkorrekturen sollen kompakt numerisch hervorgehoben werden.');
assert.match(app,/temperatureAndWindNearModel\?<span>Temp\.\/Wind nahe Modell/,'Marginale Temperatur-/Windkorrekturen sollen kompakt zusammengefasst werden.');
assert.match(app,/meteorologisch vernachlässigbar/,'Detailinfo muss kleine Temperaturkorrekturen fachlich einordnen.');
const eventValues=(await import('node:fs')).readFileSync('src/EventSummaryValues.tsx','utf8');
assert.match(app,/<EventWeatherIcon plan=\{record\.plan\}/,'Glockenliste muss vor jedem Event ein Wetterpiktogramm zeigen.');
assert.match(panel,/<EventWeatherIcon plan=\{recordPlan\}/,'Übersicht muss dasselbe Wetterpiktogramm zeigen.');
assert.match(eventValues,/day=\{summary\.isDay!==false\}/,'Piktogramm muss den gespeicherten Tag-/Nachtstatus verwenden.');
assert.match(eventValues,/summary&&present\(code\)\?<WeatherPictogram[\s\S]*role="img"/,'Ohne gültigen Wettercode darf kein Klarwetter-Symbol erscheinen.');
assert.doesNotMatch(app+panel,/weatherCode\?\?0/,'Fehlende Wettercodes dürfen nicht zu Code 0 (klar) werden.');
console.log('MID v0.9.53.19 Hyperlokal-Signifikanz und Event-Glockenpiktogramm geprüft.');
