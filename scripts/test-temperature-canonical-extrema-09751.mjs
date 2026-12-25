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
 'apparentPath=shortTermApparentChartPath(apparentCurvePoints)',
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
 '<text x={clamp(extreme.item.x,chartDataLeft+16,chartDataLeft+chartDataWidth-16)}'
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
const nativeWiring=[
 ['native points', 'profileApparentPoints=adjusted.filter(point=>point.epoch>=profileNow&&point.epoch<profileNow+PROFILE_WINDOW_MS)'],
 ['native source', 'profileApparentSource=profileApparentPoints.length?profileApparentPoints:profileStateSource'],
 ['common scale', 'finiteThermalValues=[...profileStateSource.flatMap(point=>[point.temperature,point.dewPoint]),...profileApparentSource.map(point=>point.apparent)]'],
 ['complete provenance label', "profileApparentLabel=profileApparentSource.length&&profileApparentSource.every(point=>shortTermApparentLabel(point)==='UTCI')?'UTCI':'Gefühlt'"],
 ['actual apparent curve points', 'const apparentCurvePoints=profileApparentSource.map(point=>({x:profileXForEpoch(point.epoch),y:typeof point.apparent'],
 ['actual apparent path', 'apparentPath=shortTermApparentChartPath(apparentCurvePoints)'],
 ['native thermal bands', 'const profileThermalBands=profileApparentSource.map(point=>'],
 ['real start boundary', 'start=Math.max(chartStartEpoch,Number(point.precipitationIntervalStartEpoch??point.epoch))'],
 ['real end boundary', 'end=Math.min(chartEndEpoch,Number(point.precipitationIntervalEndEpoch??point.epoch+shortTermIntervalMinutes(point)*60000))'],
 ['exact interval width', 'x=profileXForEpoch(start),width=profileXForEpoch(end)-x'],
 ['actual thermal render', '{profileThermalBands.map(item=><rect'],
 ['point-time selection', 'selectedVisualPoint.point.epoch>=item.start&&selectedVisualPoint.point.epoch<item.end']
];
function assertNativeApparentWiring(source){
 const start=source.indexOf('function ShortTermRibbon(');assert.ok(start>=0,'The real ShortTermRibbon must exist');
 const next=source.indexOf('\nfunction ',start+1),ribbon=source.slice(start,next<0?undefined:next);
 for(const [name,token]of nativeWiring)assert.ok(ribbon.includes(token),`Native apparent wiring missing: ${name}`);
}
assertNativeApparentWiring(cockpit);
const nativeMutations=[
 token=>token.replace('=adjusted.filter','=profileHourlyPoints.filter'),
 token=>token.replace('?profileApparentPoints:','?profileStateSource:'),
 token=>token.replace('profileApparentSource.map','profileStateSource.map'),
 token=>token.replaceAll('profileApparentSource','profileStateSource'),
 token=>token.replace('=profileApparentSource.map','=profileStateSource.map'),
 ()=> 'apparentPath=shortTermApparentChartPath(temperatureCurvePoints.map(item=>({x:item.x,y:item.apparentY,apparentKind:item.point.apparentKind})))',
 token=>token.replace('=profileApparentSource.map','=profileStateSource.map'),
 ()=> 'start=Math.max(chartStartEpoch,point.epoch-1800000)',
 ()=> 'end=Math.min(chartEndEpoch,point.epoch+1800000)',
 ()=> 'x=profileXForEpoch(start),width=Math.max(12,profileXForEpoch(end)-x)',
 ()=> '{profileThermalBands.filter(item=>Number.isFinite(item.point.apparent)).map(item=><rect',
 ()=> 'selectedVisualPoint.point.id===item.point.id'
];
for(const [index,[name,token]]of nativeWiring.entries()){
 const mutant=cockpit.replace(token,nativeMutations[index](token));
 assert.notEqual(mutant,cockpit,`The ${name} negative must change the real wiring`);
 assert.throws(()=>assertNativeApparentWiring(mutant),/Native apparent wiring missing:/,`The ${name} mutation cannot pass through an unrelated old temperature guard`);
}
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
