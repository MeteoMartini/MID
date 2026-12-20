import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {transform} from 'esbuild';
const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8');
const [cockpit,app,tone,styleSource,styleAggregate,colorContract,sourceOfTruth,pkgRaw,baselineRaw]=await Promise.all([
 read('src/ForecastCockpit.tsx'),read('src/App.tsx'),read('src/temperatureTone.ts'),read('src/styles-src/30-modern.css'),read('src/styles.css'),read('MID_PARAMETER_COLOR_CONTRACT.md'),read('MID_SOURCE_OF_TRUTH.md'),read('package.json'),read('MID_BASELINE.json')
]);
const pkg=JSON.parse(pkgRaw),baseline=JSON.parse(baselineRaw),test='scripts/test-seven-day-ecmwf-hourly-09781.mjs';
// MID-C15 deliberately restores the OPTIONAL palette. Check behavior, not only
// the presence of legacy gradient stops that CSS can override.
const loadTs=async source=>import('data:text/javascript;base64,'+Buffer.from((await transform(source,{loader:'ts',format:'esm'})).code).toString('base64'));
const tones=await loadTs(tone);
const geometry=await loadTs(await read('src/sevenDayTemperatureGeometry.ts'));
const hour=3600000,point=(i,value,x=i)=>({epoch:i*hour,x,value});
const segments=(points)=>geometry.sevenDayTemperatureSegments(points,hour).segments.map(s=>s.map(p=>p.value));
assert.deepEqual(segments([point(0,-20),point(1,0),point(2,NaN),point(3,40),point(4,38),point(6,-30)]),[[-20,0],[40,38],[-30]],'Missing hours must split actual data; extrema and true zero survive');
assert.deepEqual(segments([point(3,20),point(1,0),point(1,5),point(0,-5)]),[[-5],[20]],'Duplicate epoch is ambiguous; no cross-gap connection');
assert.deepEqual(segments([point(0,0,0),point(1,1,24/25),point(2,-1,48/25)]),[[0,1,-1]],'Absolute adjacent hours remain connected on a normalized 25-hour day');
assert.deepEqual(segments([point(0,0,0),point(1,1,24/23),point(2,-1,48/23)]),[[0,1,-1]],'Absolute adjacent hours remain connected on a normalized 23-hour day');
assert.deepEqual(segments([point(0,1),point(1,2,0),point(2,3,2)]),[[1],[2,3]],'Non-increasing projected positions split the line');
assert.deepEqual(geometry.sevenDayTemperatureSegments([point(0,NaN),point(1,Infinity),point(2,null),{epoch:NaN,x:3,value:1}],hour),{points:[],segments:[]});
assert.equal(geometry.sevenDayTemperatureAxis([NaN,Infinity,null]),null);
assert.equal(geometry.sevenDayTemperatureAxis([-1e308,1e308]),null);
for(const values of [[0],[-.5,0],[40,45],[-40,40],[-99,99],[-10,-2],[1,1]]){const a=geometry.sevenDayTemperatureAxis(values);assert.ok(a&&a.min<=Math.min(...values)&&a.max>=Math.max(...values)&&a.ticks.length<=15&&a.ticks.every(Number.isFinite),'Finite bounded axis retains data extrema');}
const curveGeometrySource=cockpit.slice(cockpit.indexOf('function SevenDayCurveOverview('),cockpit.indexOf('\nfunction cockpitDaySkyBarSegments('));
assert.ok(!curveGeometrySource.includes('fallbackPoints')&&!curveGeometrySource.includes('smoothCurvePath')&&curveGeometrySource.includes("temperatureGeometry.segments.filter(segment=>segment.length>1).map(segment=>buildShortTermChartPath"),'No fabricated daily-to-hourly fallback or uncontrolled smoothing');
assert.ok(curveGeometrySource.includes('isolatedTemperaturePoints.map')&&curveGeometrySource.includes('Stündliche Temperatur nicht verfügbar')&&curveGeometrySource.includes("formatWeatherValue(day.min,'temperature','overview')")&&curveGeometrySource.includes("formatWeatherValue(day.max,'temperature','overview')"),'Singletons, all-missing and canonical daily labels are preserved');

for(const value of [-15,0,10,25,40])for(const kind of ['min','max']){
 assert.equal(tones.parameterTemperatureTone(value,kind,false).color,kind==='min'?'var(--param-temperature-min)':'var(--param-temperature-max)');
 assert.deepEqual(tones.parameterTemperatureTone(value,kind,true),tones.ecmwfTemperatureTone(value));
}
for(const value of [-99,-30,0,15,40,55])for(const kind of ['min','max'])for(const ecmwf of [false,true]){
 const tone=tones.parameterTemperatureTone(value,kind,ecmwf);
 assert.equal(tone.textColor,`color-mix(in srgb,${tone.color} 40%,var(--mid-temperature-text,var(--text)))`,'Only text derives contrast from the original pigment');
 assert.equal(tone.background,`color-mix(in srgb,${tone.color} 10%,transparent)`,'Original scientific background remains unchanged');
 assert.ok(tone.title.includes(String(value)),'Display metadata must not clamp extreme values');
}
for(const value of [NaN,Infinity,-Infinity])for(const kind of ['min','max'])for(const ecmwf of [false,true]){
 const tone=tones.parameterTemperatureTone(value,kind,ecmwf);
 assert.equal(tone.textColor,'var(--mid-temperature-text,var(--text))');assert.ok(tone.title.includes('–')&&!tone.title.includes('0 °C'),'Missing is not zero');
}
const storedSource=app.match(/^function storedForecastDisplaySettings.*$/m)?.[0];
assert.ok(storedSource,'Persisted forecast settings parser exists.');
const parser=(await transform(storedSource,{loader:'ts'})).code;
const readStored=new Function('readForecastDisplaySettingsRaw','DEFAULT_FORECAST_DISPLAY_SETTINGS','normalizeConfidenceDisplayMode',parser+';return storedForecastDisplaySettings()');
for(const value of [undefined,false,true,'true',1]){
 const restored=readStored(()=>JSON.stringify({ecmwfTemperatureColors:value}),{ecmwfTemperatureColors:false},()=> 'signal');
 assert.equal(restored.ecmwfTemperatureColors,value===true,'Only the explicit saved boolean enables ECMWF.');
}
assert.ok(app.includes('checked={forecastDisplaySettings.ecmwfTemperatureColors}'),'The saved option is user-selectable.');
assert.ok(cockpit.includes('ecmwfTemperatureColors?temperaturePoints.map'),'Curve uses actual hourly values when the palette is enabled.');
assert.ok(cockpit.includes('id={`seven-day-temperature-gradient-${curveId}`}'),'Multiple app/widget instances cannot share gradient IDs.');
const lineSource=await read('src/parameterLineStyle.ts'),lines=await loadTs(lineSource);
for(const role of ['temperature','apparent','dewpoint','pressure','probability','wind','gust']){
 const spec=lines.parameterLineStyle(role);
 assert.equal(spec.strokeLinecap,'round');assert.equal(spec.strokeLinejoin,'round');assert.ok(spec.strokeWidth>0);
 assert.ok(app.includes(`style={parameterLineStyle('${role}')}`),`${role} must use the daily common SVG contract.`);
 if(role==='temperature')assert.ok(cockpit.includes("style={{...parameterLineStyle('temperature'),stroke:`url(#${temperatureGradientId})`}}"),'24h temperature gradient must override shared color in the same inline style');
 else assert.ok(cockpit.includes(`style={parameterLineStyle('${role}')}`),`${role} must use the 24h shared SVG contract.`);
}
for(const token of ['ECMWF_TEMPERATURE_STOPS','export function ecmwfTemperatureColor','export function ecmwfTemperatureTone'])assert.ok(tone.includes(token),`ECMWF-Temperaturskala fehlt: ${token}`);
for(const token of [
 'hourly=(presentationReady?hours:precipitationPresentationHours(hours)).filter(hour=>visibleDateIndex.has(hour.time.slice(0,10)))',
 'hourPosition=(hour:Hour)',
 'amount:Math.max(parts.total,hour.precipitation,components)',
 'halfDayTicks=Array.from({length:visible.length*2+1}',
 "{hour%24===12?'12':'00'}",
 'seven-day-temperature-quantiles',
 'stopColor="var(--param-temperature)"',
 'ecmwfTemperatureColors=false',
 "minTone=parameterTemperatureTone(day.min,'min'),maxTone=parameterTemperatureTone(day.max,'max')",
 'Tmin blau · Tmax rot',
 'nightBands=(()=>{',
 'seven-day-curve-night-band'
])assert.ok(cockpit.includes(token),`7-Tage-Kurvenkonzept unvollständig: ${token}`);
assert.ok(!cockpit.slice(cockpit.indexOf('function SevenDayBand('),cockpit.indexOf('\nfunction ensembleSeries(')).includes('dailyTemperatureAnomalyLabel(minTone.anomaly)'),'7-Tage-Cockpit darf keine Tmin-Klimaabweichung mehr anzeigen.');
assert.ok(!cockpit.slice(cockpit.indexOf('function SevenDayBand('),cockpit.indexOf('\nfunction ensembleSeries(')).includes('dailyTemperatureAnomalyLabel(maxTone.anomaly)'),'7-Tage-Cockpit darf keine Tmax-Klimaabweichung mehr anzeigen.');
assert.ok(cockpit.includes('if(!isAvailablePrecipitation(hour.precipitation))return{hour,amount:Number.NaN}'),'Fehlende stündliche Niederschlagsmengen müssen als NoData erhalten bleiben.');
assert.ok(cockpit.includes('Niederschlagsmenge nicht verfügbar`}</title></line>'),'7d-Stundenkurve muss fehlende Daten markieren.');
const forecastRows=app.slice(app.indexOf('const forecastRowContents='),app.indexOf(' useEffect(()=>',app.indexOf('const forecastRowContents=')));
assert.ok(forecastRows.includes("minTone=parameterTemperatureTone(d.min,'min',ecmwfTemperatureColors),maxTone=parameterTemperatureTone(d.max,'max',ecmwfTemperatureColors)"),'Klassische 7-Tage-Karten müssen ECMWF-Farbton verwenden.');
assert.ok(!forecastRows.includes('<small>Min</small>')&&!forecastRows.includes('<small>Max</small>'),'Klassische 7-Tage-Karten zeigen seit v0.9.78.4 nur noch die Tmin/Tmax-Werte ohne zusätzliche Min/Max-Labels.');
assert.ok(!forecastRows.includes('dailyTemperatureAnomalyLabel'),'Klassische 7-Tage-Karten dürfen keine Klimadelta-Beschriftung anzeigen.');
for(const token of ['.cockpit-day-wind small.calm','.seven-day-curve-time-label','.seven-day-curve-day-label','.seven-day-curve-night-band{',':root[data-theme=light] .cockpit-meteogram-pro,:root[data-theme=light] .seven-day-curve-overview{','min-height:0!important']){assert.ok(styleSource.includes(token),`7-Tage-Stylequelle fehlt: ${token}`);assert.ok(styleAggregate.includes(token),`7-Tage-Styleaggregat fehlt: ${token}`)}
for(const token of ['ersetzt für die 7-Tage-Ansicht','keine Abweichungen zum Klimamittel','absoluten 2-m-Temperatur','gemeinsame Stundenachse'])assert.ok(colorContract.includes(token),`Farbvertrag unvollständig: ${token}`);
assert.ok(sourceOfTruth.includes('7-Tage-Stundenkurve')&&sourceOfTruth.includes('Die 14-Tage-Klimaabweichungslogik bleibt bestehen.'),'Source of Truth muss die 7d-Supersession und den 14d-Erhalt festschreiben.');
assert.equal(pkg.scripts?.['test:seven-day-ecmwf-hourly'],`node ${test}`,'Package-Testeintrag fehlt.');
assert.ok(baseline.requiredRegressionTests?.includes(test)&&baseline.regressionTests?.includes(test),'7-Tage-ECMWF-Stundenkurve fehlt in Baseline.');
assert.ok(!cockpit.slice(cockpit.indexOf('function SevenDayBand('),cockpit.indexOf('\nfunction ensembleSeries(')).includes('<small>Min</small>')&&!cockpit.slice(cockpit.indexOf('function SevenDayBand('),cockpit.indexOf('\nfunction ensembleSeries(')).includes('<small>Max</small>'),'7-Tage-Cockpit zeigt keine zusätzlichen Min/Max-Labels.');
const curve=cockpit.slice(cockpit.indexOf('function SevenDayCurveOverview('),cockpit.indexOf('\nfunction cockpitDaySkyBarSegments('));
assert.ok(!curve.includes('seven-day-curve-temperature-band')&&curve.includes('row.epoch===hour.epoch')&&curve.includes('quantilePaths.map')&&curve.includes('P25–P75'),'7-Tage-Kurve verwendet nur echte zeitgleiche stündliche P25–P75-Quantile, keine erfundenen Tagesbänder.');
console.log(`MID v${pkg.version}: 7-Tage-Kurve mit Stundenachse, themefester Nachtmarkierung, Wetterstreifen, stündlichem Niederschlag und lesbaren ECMWF-Farben geschützt.`);
if(process.env.GITHUB_ACTIONS==='true')execFileSync(process.execPath,['scripts/verify-temperature-text-contrast-browser.mjs'],{stdio:'inherit',timeout:360000});
