import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const [app,cockpit,detailSkyBar,skyBarRenderer,styles,contract,pkgRaw,baselineRaw]=await Promise.all([
  read('src/App.tsx'),
  read('src/ForecastCockpit.tsx'),
  read('src/detailSkyBar.ts'),
  read('src/SkyBarSegments.tsx'),
  read('src/styles-src/30-modern.css'),
  read('MID_24H_PROFILE_STORY_AXIS_CONTRACT.md'),
  read('package.json'),
  read('MID_BASELINE.json')
]);
const pkg=JSON.parse(pkgRaw);
const baseline=JSON.parse(baselineRaw);
const test='scripts/test-weather-profile-skybar-pills-097723.mjs';

assert.ok(app.includes('data-mid-sky-note="react"'),'Wetterstreifen-Hinweis fehlt in der 24h-Ansicht.');
assert.ok(app.includes('Sonnenschein · gelb')&&app.includes('Bewölkung · grau')&&app.includes('Niederschlag · nach Phase')&&app.includes('Regen/Sprühregen/Schauer blau, Schnee/Eis hellblau, Misch-/gefrierende Phase violett, Gewitter/Graupel/Hagel purpur')&&app.includes('Gesamtbewölkung und Sonnenscheindauer werden als getrennte meteorologische Größen ausgewertet')&&app.includes('Diese ist keine Sonnenscheindauer')&&app.includes('Dieser Fallback ist keine aus Bewölkung errechnete Sonnenscheindauer')&&app.includes('Gelb und Grau werden nie gleichzeitig gezeichnet')&&app.includes('Niederschlag liegt als eigenständige farbreine Lage darüber'),'Hinweis muss den exklusiven Wolken/Sonnen-Grundband- und Niederschlags-Overlay-Vertrag erklären.');

for(const token of ['const weatherStripVisuals=','const baseSkyVisual=','const precipitationOverlayVisual=','precipitationPhaseColor(parts.type)','precipitationPhaseColorLabel(parts.type)','precipitationIntensityDescriptor','const SKYBAR_THICKNESS_STEPS=','const sunVisualShare=','const sampleIntervalSeconds=','const measuredSunshine=skybarFiniteMeasurement(hour.sunshineDuration);','precipitationIntensityDescriptor(parts.type,amount,snowfall,intervalSeconds,parts.displayCode)','return [...baseSegments,...precipSegments]']){
  assert.ok(detailSkyBar.includes(token),`Skybar-Vertrag unvollständig: ${token}`);
}
assert.ok(detailSkyBar.includes("if(typeof value!=='number'&&typeof value!=='string')return NaN;")&&detailSkyBar.includes("if(typeof value==='string'&&!value.trim())return NaN;")&&detailSkyBar.includes("Number.isFinite(measuredSunshine)?clamp01(measuredSunshine/"),'Skybar muss direkte Sonne von booleschen, Objekt-, Array- und fehlenden Quellwerten trennen; echte 0 bleibt gültig.');
assert.ok(detailSkyBar.includes("layer:'base'")&&detailSkyBar.includes("layer:'precip'"),'Sonne/Bewölkung und Niederschlag müssen als getrennte Zeichenlagen geführt werden.');
assert.ok(detailSkyBar.includes('const SKYBAR_THICKNESS_STEPS=[2.4,3.6,4.8,6.0] as const'),'Skybar muss die klar unterscheidbaren vier Dickenstufen verwenden.');
assert.ok(detailSkyBar.includes('if(!Number.isFinite(cloud)||cloud<50)return 0;')&&detailSkyBar.includes('skybarAboveHalfLevel(cloud/100)'),'Grauband darf erst ab 50 % Gesamtbewölkung beginnen und muss 50–100 % auf vier Dickenstufen abbilden.');
assert.ok(detailSkyBar.includes('if(sunshineShare<=.5)return 0;')&&detailSkyBar.includes('if(daylight&&sunshineDirect)')&&detailSkyBar.includes('if(daylight){')&&detailSkyBar.includes('const openSkyShare=clamp01(1-boundedCloud/100)')&&detailSkyBar.includes("color:'#ffc229'"),'Gelb muss direkte Sonnenscheindauer und den ausdrücklich bezeichneten Wolkenlücken-Fallback bei fehlender oder kurzer Sonnenscheindauer trennen.');
assert.ok(detailSkyBar.includes('if(sunshineShare!==null&&Number.isFinite(sunshineShare))return clamp01(sunshineShare);')&&detailSkyBar.includes('if(cloudKnown){')&&detailSkyBar.includes('Sonnenscheindauer nicht verfügbar'),'Skybar muss direkte Sonnenscheindauer physikalisch eigenständig halten und Wolkenlücken-Fallback ausdrücklich kennzeichnen.');
assert.ok(detailSkyBar.includes("color:'#aeb3b9'")&&!detailSkyBar.includes("cloud>=82?'#b0b5bb':'#c0c5cb'"),'Bewölkung muss einen einheitlichen Grauton nutzen; die Stärke wird ausschließlich über die Dicke codiert.');
assert.ok(detailSkyBar.includes("import {precipitationPhaseColor,precipitationPhaseColorLabel} from './precipitationPhaseColor';")&&detailSkyBar.includes('color:precipitationPhaseColor(parts.type)'),'Skybar-Niederschlag muss die gemeinsame Art-/Phasenpalette verwenden.');
assert.ok(!detailSkyBar.includes('const precipSunColor=')&&!detailSkyBar.includes('color-mix(in srgb'),'Niederschlag darf nicht mehr mit Gelb/Grau zu Mischfarben verrechnet werden.');
assert.ok(!detailSkyBar.includes('underlayColor')&&!detailSkyBar.includes('underlayStrokeWidth')&&!detailSkyBar.includes('underlayOpacity'),'Skybar darf keine 3D-Unterlage rendern.');
assert.ok(detailSkyBar.includes('xPositions?:number[]'),'detailSkyBar muss explizite X-Positionen der 7-Tage-Kurvenübersicht unterstützen.');
assert.ok(/import \{[^}]*\bprecipitationParts\b[^}]*\btype PrecipSample\b[^}]*\} from '\.\/precipitation';/.test(detailSkyBar)&&detailSkyBar.includes('hours:PrecipSample[]')&&!detailSkyBar.includes("import type {Hour} from './weather'"),'Wetterstreifen muss den gemeinsamen PrecipSample-Vertrag akzeptieren.');

assert.ok(app.includes('<SkyBarSegmentsSvg segments={skyBarSegments}')&&cockpit.includes('<SkyBarSegmentsSvg segments={profileSkyBarSegments}')&&skyBarRenderer.includes('<rect pointerEvents="none" x={segment.x1}')&&!skyBarRenderer.includes('<circle'),'MID-C32: gemeinsamer Skybar-Balkenrenderer hat gerade Enden ohne Kreiskappen.');
assert.ok(cockpit.includes('function cockpitDaySkyBarSegments(')&&cockpit.includes('data-mid-skybar="day-card"')&&styles.includes('.cockpit-day-skybar{'),'Skybar muss wieder in jeder 7-Tage-Tageskachel eingebunden sein.');
assert.ok(cockpit.includes('probabilityHours=displayHours.filter(hour=>hour.time.startsWith(day.date))')&&cockpit.includes('calendarDayHours=probabilityHours')&&cockpit.includes('daySkyBarSource=calendarDayHours.length?calendarDayHours:dayHours')&&cockpit.includes('daySkyBarSegments=cockpitDaySkyBarSegments(daySkyBarSource,location,timezone,day.date)')&&cockpit.includes('daySkybarCalendarWindow(day.date,timezone)')&&cockpit.includes('daySkyBarMissing=dayCalendarWindow?daySkybarUnavailableRanges(daySkyBarSource,dayCalendarWindow):[]')&&cockpit.includes('daySkyBarHourCells=detailSkyBarHourCells(daySkyBarSource)')&&!cockpit.includes('daySkyBarSource.slice(0,24)'),'Die Tageskachel muss für Skybar und Stundenquadrate den vollständigen lokalen Kalendertag einschließlich 23-/25-h-DST-Tagen verwenden, während der appweite PoP-Vertrag seinen probabilityHours-Alias behält.');

const curveStart=cockpit.indexOf('function SevenDayCurveOverview('),curveEnd=cockpit.indexOf('\nfunction cockpitDaySkyBarSegments(');
assert.ok(curveStart>=0&&curveEnd>curveStart,'7-Tage-Kurvenübersicht konnte nicht isoliert werden.');
const curve=cockpit.slice(curveStart,curveEnd);
assert.ok(curve.includes('nightBands=(()=>{')&&curve.includes('seven-day-curve-night-band'),'Die 7-Tage-Kurvenübersicht muss zusammenhängende Nachtbereiche rendern.');
assert.ok(!curve.includes('seven-day-curve-temperature-band')&&curve.includes('sevenDayTemperatureQuantileAt(hour.epoch,weeklyQuantiles,shortQuantiles)')&&curve.includes('sevenDayTemperatureRangeSegments(quantileRows,HOUR_MS)')&&curve.includes('quantilePaths.map')&&!curve.includes('smoothBandPath')&&!curve.includes('interpolateTemperatureBand'),'P25–P75 nutzt den echten Stundenquantil-/Lücken-Helper; Tagesinterpolation bleibt ausgeschlossen.');
assert.match(cockpit,/import \{[^}]*\bsevenDayTemperatureQuantileAt\b[^}]*\bsevenDayTemperatureRangeSegments\b[^}]*\} from ['"]\.\/sevenDayTemperatureGeometry['"];/,'Kurvenkonsument muss den produktiven Geometrie-Helper importieren.');
const geometryBuild=await build({entryPoints:[new URL('src/sevenDayTemperatureGeometry.ts',root).pathname],bundle:true,write:false,platform:'node',format:'esm',logLevel:'silent'});
const {indexSevenDayEpochRows,sevenDayTemperatureQuantileAt,sevenDayTemperatureRangeSegments}=await import('data:text/javascript;base64,'+Buffer.from(geometryBuild.outputFiles[0].text).toString('base64'));
const hourMs=3600000,epoch=Date.UTC(2026,0,1),empty=new Map(),weeklyRow={epoch,p25:-2,p75:5,memberCount:6,modelFamilyCount:2};
assert.deepEqual(sevenDayTemperatureQuantileAt(epoch,indexSevenDayEpochRows([weeklyRow]),empty),{low:-2,high:5},'Echte Stundenquantile erreichen die Kurvengeometrie unverändert.');
assert.equal(sevenDayTemperatureQuantileAt(epoch+hourMs,indexSevenDayEpochRows([weeklyRow]),empty),null,'Eine fehlende Stunde erhält kein benachbartes Tages-/Stundenintervall.');
const isolated=sevenDayTemperatureRangeSegments([{epoch,x:0,low:-2,high:5},{epoch:epoch+2*hourMs,x:2,low:0,high:4}],hourMs);
assert.deepEqual(isolated.bands,[],'Zwei echte Stunden mit Lücke dürfen kein geglättetes Temperaturband erzeugen.');
assert.deepEqual(isolated.markers.map(row=>row.epoch),[epoch,epoch+2*hourMs],'Belegte Einzelstunden bleiben darstellbar.');
const contiguous=sevenDayTemperatureRangeSegments([{epoch,x:0,low:-2,high:5},{epoch:epoch+hourMs,x:1,low:0,high:4}],hourMs);
assert.equal(contiguous.bands.length,1,'Zwei unmittelbar folgende echte Stunden dürfen ein Quantilpolygon bilden.');
assert.ok(styles.includes('.cockpit-meteogram-pro,.seven-day-curve-overview{--mg-night:rgba(1,8,18,.22)}')&&styles.includes(':root[data-theme=light] .cockpit-meteogram-pro,:root[data-theme=light] .seven-day-curve-overview{--mg-night:rgba(91,106,133,.1)}')&&styles.includes('.seven-day-curve-night-band{fill:var(--mid-night-band-color,#5b667c)!important;fill-opacity:var(--mid-night-band-opacity,.2)!important}'),'Nachtstunden müssen in dunklem und hellem Design explizit sichtbar sein.');

for(const token of ['Regen/Sprühregen/Schauer blau, Schnee/Eis hellblau, Misch-/gefrierende Phase violett, Gewitter/Graupel/Hagel purpur','50 % Gesamtbewölkung','vier Dickenstufen','einheitlichen Grauton','Nachtstunden wieder als zusammenhängende','P25–P75-Band um die Temperaturkurve ist ersatzlos entfernt']){
  assert.ok(contract.includes(token),`24h-Profil-Vertrag unvollständig: ${token}`);
}

assert.equal(baseline.releaseVersion,pkg.version,'Baseline und Paketversion müssen synchron sein.');
assert.equal(pkg.scripts?.['test:weather-profile-skybar-pills'],`node ${test}`,'Package-Testeintrag fehlt.');
assert.ok(baseline.requiredRegressionTests?.includes(test)&&baseline.regressionTests?.includes(test),'Regressionstest muss in beiden Baseline-Testlisten enthalten sein.');

console.log(`MID v${pkg.version}: Tageskarten-Skybar, gerade farbreine Grund-/Niederschlagslagen und themefeste 7-Tage-Nachtstunden ohne P25–P75 geschützt.`);
