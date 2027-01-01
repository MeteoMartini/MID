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
// Use actual quantile rows only. Preserve gaps, exact zero spread and source priority.
{
 const step=3600000,range=(i,low,high,x=i)=>({epoch:i*step,x,low,high}),temp=(i,value,x=i)=>({epoch:i*step,x,value});
 const group=rows=>geometry.sevenDayTemperatureRangeSegments(rows,step);
 const a=range(0,-5,2),b=range(1,0,0),c=range(3,-9,15),d=range(5,3,3),e=range(6,4,4);
 const g=group([e,b,d,a,c]);
 assert.deepEqual(g.points,[a,b,c,d,e]);
 assert.deepEqual(g.segments,[[a,b],[c],[d,e]]);
 assert.deepEqual(g.bands,[[a,b]],'Only nonzero contiguous ranges produce a band');
 assert.deepEqual(g.markers,[b,c,d,e],'Every isolated or collapsed range is visible');
 assert.deepEqual(group([range(0,0,0),range(1,0,0)]).bands,[],'Do not fill an invented zero-spread area');
 assert.deepEqual(group([range(0,1,0),range(1,NaN,2),range(2,0,Infinity),range(3,null,1)]).points,[],'Invalid bounds remain absent');
 assert.deepEqual(group([range(0,-1,1),range(1,-2,2),range(1,NaN,2),range(2,-3,3)]).segments,[[range(0,-1,1)],[range(2,-3,3)]],'Ambiguous epochs break a band even if one duplicate is invalid');
 assert.deepEqual(group([range(0,-2,2,0),range(1,-1,1,0),range(2,0,1,2)]).segments.map(s=>s.length),[1,2]);
 for(const hours of [23,25])assert.deepEqual(group([range(0,-2,2,0),range(1,-1,1,24/hours),range(2,0,1,48/hours)]).segments.map(s=>s.length),[3]);
 const y=value=>100-value*3;
 assert.equal(geometry.sevenDayTemperatureRangeMarker(range(3,-2,4,22),y),'M 22 88 L 22 106');
 assert.equal(geometry.sevenDayTemperatureRangeMarker(range(0,0,0,22),y),'M 22 97 L 25 100 L 22 103 L 19 100 Z');
 assert.equal(geometry.sevenDayTemperatureRangeMarker(range(0,0,1,NaN),y),'');
 assert.equal(geometry.sevenDayTemperatureRangeMarker(range(0,0,1),value=>value),'');
 const w=(i,p25,p75,memberCount=6,modelFamilyCount=2)=>({epoch:i*step,p25,p75,memberCount,modelFamilyCount});
 const s=(i,temperatureP25,temperatureP75,memberCount=6,modelFamilyCount=2)=>({epoch:i*step,temperatureP25,temperatureP75,memberCount,modelFamilyCount});
 const index=geometry.indexSevenDayEpochRows,at=(i,weekly,short)=>geometry.sevenDayTemperatureQuantileAt(i*step,index(weekly),index(short));
 assert.deepEqual(at(0,[w(0,0,1)],[s(0,-10,10)]),{low:0,high:1},'Weekly source retains precedence');
 assert.deepEqual(at(0,[],[s(0,-2,2)]),{low:-2,high:2},'Short support only when weekly epoch absent');
 assert.equal(at(0,[w(0,0,1),w(0,0,2)],[s(0,-2,2)]),null,'Duplicate primary evidence is not absence');
 assert.equal(at(0,[],[s(0,-1,1),s(0,-2,2)]),null,'Ambiguous short support must not be selected');
 assert.equal(at(0,[w(0,0,1,5,2)],[s(0,-1,1)]),null,'No threshold weakening or fallback around present under-covered weekly row');
 assert.equal(at(0,[w(0,0,1,6,1)],[]),null);
 assert.equal(at(0,[w(0,3,2)],[]),null);
 assert.equal(at(0,[w(0,NaN,2)],[]),null);
 assert.equal(at(0,[w(1,0,2)],[s(1,0,2)]),null,'No nearest-hour substitution');
 assert.deepEqual(at(0,[w(0,0,0)],[]),{low:0,high:0});
 assert.equal(index([w(0,1,2),w(0,2,3),w(0,3,4)]).get(0),null);
 assert.equal(index([{epoch:NaN}]).size,0);
 const axis=geometry.sevenDayTemperatureAxis(g.points.flatMap(r=>[r.low,r.high]));
 assert.ok(axis&&axis.min<=-9&&axis.max>=15,'Visible bands and markers retain extrema on the common axis');
 assert.equal(geometry.sevenDayTemperatureAxis(group([]).points.flatMap(r=>[r.low,r.high])),null);
 // Reproducible randomized coverage: every admitted point is represented by a band
 // or a marker, and no band bridges a missing, invalid or ambiguous hour.
 let state=0x6d696431;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 for(let trial=0;trial<1000;trial++){
  const rows=[];
  for(let i=0;i<168;i++){
   if(rand()<.18)continue;
   const low=Math.round(rand()*100)-50,high=low+Math.round(rand()*10);
   const item=range(i,rand()<.08?NaN:low,high,rand()<.04?i-2:i);
   rows.push(item);
   if(rand()<.08)rows.push({...item,high:high+1});
  }
  // Deterministic permutation independent of native sort stability.
  for(let i=rows.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
  const counts=new Map();for(const row of rows)counts.set(row.epoch,(counts.get(row.epoch)??0)+1);
  const expected=rows.filter(row=>counts.get(row.epoch)===1&&Number.isFinite(row.x)&&Number.isFinite(row.low)&&Number.isFinite(row.high)&&row.low<=row.high).sort((a,b)=>a.epoch-b.epoch);
  const actual=group(rows);
  assert.deepEqual(actual.points,expected);
  assert.deepEqual(actual.segments.flat(),expected);
  const bandPoints=new Set(actual.bands.flat()),markerPoints=new Set(actual.markers);
  assert.ok(expected.every(row=>bandPoints.has(row)||markerPoints.has(row)),'All admitted data are represented');
  assert.ok(actual.bands.every(segment=>segment.length>1&&segment.some(row=>row.low<row.high)&&segment.every((row,i)=>i===0||(row.epoch-segment[i-1].epoch===step&&row.x>segment[i-1].x))));
  assert.ok(actual.markers.every(row=>actual.segments.some(segment=>segment.includes(row)&&(segment.length===1||row.low===row.high))));
  assert.ok(actual.markers.every(row=>{const d=geometry.sevenDayTemperatureRangeMarker(row,y);return d.length>0&&!/NaN|Infinity/.test(d)}));
  const a=geometry.sevenDayTemperatureAxis(expected.flatMap(row=>[row.low,row.high]));
  assert.ok(expected.length?a&&expected.every(row=>a.min<=row.low&&row.high<=a.max):a===null);
  assert.deepEqual(group([...rows].reverse()),actual,'Permutation-independent geometry');
 }
}

// Malformed runtime coverage is not valid evidence. Preserve primary precedence.
{
 const weekly=(m,f,lo=-2,hi=4)=>({epoch:0,p25:lo,p75:hi,memberCount:m,modelFamilyCount:f});
 const short=(m,f,lo=-3,hi=5)=>({epoch:0,temperatureP25:lo,temperatureP75:hi,memberCount:m,modelFamilyCount:f});
 const at=(w,s,epoch=0)=>geometry.sevenDayTemperatureQuantileAt(epoch,geometry.indexSevenDayEpochRows(w),geometry.indexSevenDayEpochRows(s));
 for(const v of [Infinity,NaN,6.1,'6',null,undefined,Number.MAX_SAFE_INTEGER+1,-1,0]){
  assert.equal(at([weekly(v,2)],[short(8,3)]),null);
  assert.equal(at([],[short(v,2)]),null);
 }
 for(const v of [Infinity,NaN,2.1,'2',null,undefined,Number.MAX_SAFE_INTEGER+1,-1,0,1,7]){
  assert.equal(at([weekly(6,v)],[short(8,3)]),null);
  assert.equal(at([],[short(6,v)]),null);
 }
 for(let members=0;members<=40;members++)for(let families=0;families<=45;families++){
  const ok=members>=6&&families>=2&&families<=members;
  assert.deepEqual(at([weekly(members,families)],[short(8,3)]),ok?{low:-2,high:4}:null);
  assert.deepEqual(at([],[short(members,families)]),ok?{low:-3,high:5}:null);
 }
 assert.deepEqual(at([weekly(6,2,0,0)],[]),{low:0,high:0});
 assert.equal(at([weekly(6,2),weekly(6,2)],[short(8,3)]),null);
 assert.equal(at([],[short(8,3),short(8,3)]),null);
 assert.equal(at([weekly(6,2,5,4)],[short(8,3)]),null);
 assert.equal(at([weekly(6,2,NaN,4)],[short(8,3)]),null);
 assert.equal(at([weekly(6,2)],[short(8,3)],3600000),null);
 const marker=(lo,hi,y)=>geometry.sevenDayTemperatureRangeMarker({epoch:0,x:20,low:lo,high:hi},y);
 assert.equal(marker(2,1,()=>50),'');
 assert.equal(marker(NaN,1,()=>50),'');
 assert.equal(marker(0,0,v=>100-v),'M 20 97 L 23 100 L 20 103 L 17 100 Z');
 assert.equal(marker(-2,4,v=>100-v),'M 20 96 L 20 102');
}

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
 const restored=readStored(()=>JSON.stringify({ecmwfTemperatureColors:value}),{ecmwfTemperatureColors:true},()=> 'signal');
 assert.equal(restored.ecmwfTemperatureColors,value!==false,'ECMWF is the default; only an explicitly saved false switches it off.');
}
assert.equal(readStored(()=>null,{ecmwfTemperatureColors:true},()=> 'signal').ecmwfTemperatureColors,true,'The very first app start uses ECMWF colours.');
assert.equal(readStored(()=>'{broken',{ecmwfTemperatureColors:true},()=> 'signal').ecmwfTemperatureColors,true,'Unreadable storage falls back to the default.');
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
 'ecmwfTemperatureColors={ecmwfTemperatureColors}',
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
for(const token of ['.seven-day-curve-time-label','.seven-day-curve-day-label','.seven-day-curve-night-band{',':root[data-theme=light] .cockpit-meteogram-pro,:root[data-theme=light] .seven-day-curve-overview{','min-height:0!important']){assert.ok(styleSource.includes(token),`7-Tage-Stylequelle fehlt: ${token}`);assert.ok(styleAggregate.includes(token),`7-Tage-Styleaggregat fehlt: ${token}`)}
for(const token of ['ersetzt für die 7-Tage-Ansicht','keine Abweichungen zum Klimamittel','absoluten 2-m-Temperatur','gemeinsame Stundenachse'])assert.ok(colorContract.includes(token),`Farbvertrag unvollständig: ${token}`);
assert.ok(sourceOfTruth.includes('7-Tage-Stundenkurve')&&sourceOfTruth.includes('Die 14-Tage-Klimaabweichungslogik bleibt bestehen.'),'Source of Truth muss die 7d-Supersession und den 14d-Erhalt festschreiben.');
assert.equal(pkg.scripts?.['test:seven-day-ecmwf-hourly'],`node ${test}`,'Package-Testeintrag fehlt.');
assert.ok(baseline.requiredRegressionTests?.includes(test)&&baseline.regressionTests?.includes(test),'7-Tage-ECMWF-Stundenkurve fehlt in Baseline.');
assert.ok(!cockpit.slice(cockpit.indexOf('function SevenDayBand('),cockpit.indexOf('\nfunction ensembleSeries(')).includes('<small>Min</small>')&&!cockpit.slice(cockpit.indexOf('function SevenDayBand('),cockpit.indexOf('\nfunction ensembleSeries(')).includes('<small>Max</small>'),'7-Tage-Cockpit zeigt keine zusätzlichen Min/Max-Labels.');
const curve=cockpit.slice(cockpit.indexOf('function SevenDayCurveOverview('),cockpit.indexOf('\nfunction cockpitDaySkyBarSegments('));
assert.ok(!curve.includes('seven-day-curve-temperature-band')&&curve.includes('sevenDayTemperatureQuantileAt(hour.epoch,weeklyQuantiles,shortQuantiles)')&&curve.includes('quantileGeometry=sevenDayTemperatureRangeSegments(quantileRows,HOUR_MS)')&&curve.includes('quantileMarkers.map')&&curve.includes("Ensemble P25–P75{quantileLegend==='Band'?'':")&&curve.includes('quantilePaths.map')&&curve.includes('P25–P75'),'7-Tage-Kurve verwendet nur echte zeitgleiche stündliche P25–P75-Quantile, keine erfundenen Tagesbänder.');
console.log(`MID v${pkg.version}: 7-Tage-Kurve mit Stundenachse, themefester Nachtmarkierung, Wetterstreifen, stündlichem Niederschlag und lesbaren ECMWF-Farben geschützt.`);
if(process.env.GITHUB_ACTIONS==='true')execFileSync(process.execPath,['scripts/verify-temperature-text-contrast-browser.mjs'],{stdio:'inherit',timeout:360000});
