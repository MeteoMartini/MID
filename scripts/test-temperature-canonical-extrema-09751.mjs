import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [fusion,cockpit,app,contract,styleSource,baselineText,pkgText]=await Promise.all([
 readFile(new URL('../src/forecastFusion.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../MID_24H_PROFILE_STORY_AXIS_CONTRACT.md',import.meta.url),'utf8'),
 readFile(new URL('../src/styles-src/30-modern.css',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8')
]);

for(const token of [
 'completeCoverage&&Number.isFinite(hourlyMax)?hourlyMax',
 'completeCoverage&&Number.isFinite(hourlyMin)?hourlyMin',
 'reconcileForecastDaysWithHours(baseDisplayDays,displayHours)',
 'days={displayDays}',
 'hours={displayHours}'
])assert.ok(fusion.includes(token)||app.includes(token),`Kanonischer Tmax/Tmin-Vertrag fehlt: ${token}`);

for(const token of [
 'const profileTemperatureSource=profileHourlyPoints.filter',
 'profileStateSource=profileTemperatureSource.length?profileTemperatureSource:chartSourcePoints',
 'return{...first,id:`profile-hour:${start}`',
 'profileDisplayPoints=profileHourlyPoints',
 'pressureScale=shortTermPressureScale(profileStateSource)',
 'const temperatureCurvePoints=profileStateSource.map',
 'apparentPath=shortTermApparentChartPath(temperatureCurvePoints.map(item=>({x:item.x,y:item.apparentY,apparentKind:item.point.apparentKind})))',
 'dewPointPath=buildShortTermChartPath(temperatureCurvePoints.map',
 'pressurePath=buildShortTermChartPath(temperatureCurvePoints.filter',
 'const pressureTrend=shortTermPressureTrend(profileStateSource)',
 "const visibleTemperatureExtreme=(kind:'max'|'min')=>",
 "const temperatureExtremes=[visibleTemperatureExtreme('max'),visibleTemperatureExtreme('min')]",
 'const actualPath=buildShortTermChartPath(temperatureCurvePoints.map',
 "label:`${formatWeatherValue(item.point.temperature,'temperature','overview')}°`",
 "Maximum':'Minimum'} im 24-Stunden-Fenster",
 'className={`temperature-extreme ${extreme.kind}`',
 '<circle cx={extreme.item.x} cy={extreme.item.tempY}',
 '<text x={extreme.item.x}'
])assert.ok(cockpit.includes(token),`24-h-Tmax/Tmin-Kurvenmarkierung fehlt: ${token}`);
const apparentFunction=source=>source.match(/^export function shortTermApparentChartPath\([\s\S]*?^\}/m)?.[0]??'';
const apparentGapGuard='if(!Number.isFinite(point.x)||!Number.isFinite(point.y)){connected=false;continue}';
function assertApparentBreaks(source){
 const body=apparentFunction(source);
 assert.ok(body,'Apparent-Pfadfunktion muss vorhanden sein.');
 assert.ok(body.includes("const command=connected&&point.apparentKind===previousKind?'L':'M'"),'Apparent-Kurve muss bei Methodenwechsel einen neuen Teilpfad beginnen.');
 assert.ok(body.includes(apparentGapGuard),'Apparent-Kurve darf fehlende Werte nicht überbrücken.');
}
assertApparentBreaks(cockpit);
const withoutApparentGuard=cockpit.replace(apparentFunction(cockpit),apparentFunction(cockpit).replace(apparentGapGuard,''));
assert.notEqual(withoutApparentGuard,cockpit,'Die negative Mutation muss den Apparent-Guard entfernen.');
assert.ok(withoutApparentGuard.includes(apparentGapGuard),'Der allgemeine Kurven-Guard bleibt für diese negative Mutation erhalten.');
assert.throws(()=>assertApparentBreaks(withoutApparentGuard),/fehlende Werte/,'Ein Guard in einer anderen Kurvenfunktion darf den Apparent-Guard nicht ersetzen.');
assert.ok(!cockpit.includes('ProfileResolution')&&!cockpit.includes('selectShortTermPoints('),'Tmax/Tmin dürfen nicht wieder an eine 1h/3h-Darstellungsumschaltung gekoppelt werden.');

for(const token of [
 'type HourlyDayFusionAdjustment=',
 'function temporalDayFusionAdjustment(',
 '(hour+12)/24',
 '(hour-12)/24',
 'temperature=next.temperature*adjustment.temperatureScale+adjustment.temperatureOffset'
])assert.ok(fusion.includes(token),`Stündliche Tagesfusions-Kontinuität fehlt: ${token}`);
assert.ok(!fusion.includes('temperature=fusedCenter+(next.temperature-baseCenter)*rangeScale'),'Tageskonsens darf Stundenwerte nicht mehr mit einem harten Datumswechsel transformieren.');
for(const token of ['24-h-Fenster','displayHours','displayDays','kanonische stündliche'])assert.ok(contract.includes(token),`24-h-Vertrag dokumentiert Temperatur-Extrema nicht vollständig: ${token}`);
assert.ok(!contract.includes('3-h-Anzeigemodus')&&!contract.includes('1-h- und 3-h-Modus'),'Entfernte 3-h-Profilansicht darf im verbindlichen Vertrag nicht fortgeschrieben werden.');
for(const token of ['.cockpit-weather-profile .temperature-extreme circle{','.cockpit-weather-profile .temperature-extreme.max{color:','.cockpit-weather-profile .temperature-extreme.min{color:'])assert.ok(styleSource.includes(token),`Tmax/Tmin-Stil fehlt: ${token}`);

const baseline=JSON.parse(baselineText),version=JSON.parse(pkgText).version,test='scripts/test-temperature-canonical-extrema-09751.mjs';
assert.equal(baseline.releaseVersion,version,'Baseline- und Paketversion müssen übereinstimmen.');
for(const key of ['requiredRegressionTests','regressionTests'])assert.ok(baseline[key].includes(test),`${test} fehlt in ${key}.`);
assert.ok(baseline.requiredFiles.includes(test),`${test} fehlt in requiredFiles.`);
console.log(`MID v${version}: appweit kanonische Tmax/Tmin sowie konsistente stündliche Temperatur-/Luftdruckverläufe im ausschließlich stündlichen 24-h-Profil geschützt.`);
