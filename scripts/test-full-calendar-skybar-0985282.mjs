import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
const source=readFileSync('src/ForecastCockpit.tsx','utf8');
const cells=readFileSync('src/SkyBarSegments.tsx','utf8');
const bars=readFileSync('src/detailSkyBar.ts','utf8');
const daySummary=readFileSync('src/SevenDayForecastSummary.tsx','utf8');
const widgetSummary=readFileSync('src/widgetCurveDailySummary.ts','utf8');
// Both horizons now share the same calendar-aware renderer, not duplicated cards.
const daySky=source.slice(source.indexOf('function ForecastDaySky('),source.indexOf('function fallbackEnsembleDay('));
assert.match(daySky,/daySkybarCalendarWindow\(date,timezone\)/);
assert.match(daySky,/xEndPositions=\{ends\}/);
assert.match(daySky,/daySkybarUnavailableRanges\(dayHours,window\)/);
assert.match(daySky,/SkyBarCoverageGapsSvg/);
assert.match(source,/xEndPositions=\{skybarPositionEnds\}/);
assert.match(source,/daySkybarHourEndPositions/);
const model=readFileSync('src/design-recoding/forecastModel.ts','utf8');
assert.match(model,/nonnegative\(day.precipitation\)/);
assert.match(model,/nonnegative\(day.sunshineDuration\)/);
assert.match(source,/chartStartEpoch.*chartEndEpoch/,'Rolling profile must remain a distinct now-to-24h time window');
assert.doesNotMatch(daySummary,/futureHours=index===0\?allDayHours\.filter/,'Today must not lose early day weather from its day summary');
assert.match(widgetSummary,/widgetCurveDailyPrecipitation\(day/,'Widget day totals must use Day rather than remaining hours');
assert.match(cells,/xEndPositions/);assert.match(bars,/xEndPositions/);
const dir=mkdtempSync(join(tmpdir(),'mid-day-skybar-'));
try{
 await build({entryPoints:['src/daySkybarTimeline.ts'],outfile:join(dir,'day.mjs'),bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'});
 const {daySkybarCalendarWindow,daySkybarTimelinePositions,daySkybarHourEndPositions,daySkybarUnavailableRanges,daySkybarEpoch,daySkybarTimeAxis}=await import(pathToFileURL(join(dir,'day.mjs')));
 const zone='Europe/Berlin',m=3600000;
 const axis=daySkybarTimeAxis('2026-10-17',zone);
 assert.deepEqual(axis.ticks.map(t=>t.label),['00','06','12','18','24']);
 assert.deepEqual(axis.ticks.map(t=>t.position),[1.5,25.75,50,74.25,98.5]);
 for(const [date,length] of [['2026-03-29',23],['2026-10-25',25]]){
  const dstAxis=daySkybarTimeAxis(date,zone);
  assert.ok(Math.abs(dstAxis.ticks[1].position-(1.5+(length===23?5:7)/length*97))<1e-8,'DST tick follows actual local 06:00 epoch');
  assert.equal(dstAxis.ticks.at(-1).position,98.5);
 }
 assert.equal(daySkybarTimeAxis('2026-02-30',zone),null);
 assert.equal(daySkybarTimeAxis('2026-10-17','Invalid/Zone'),null);
 // Use the canonical key rather than assuming a second display preference.
 const timeSource=readFileSync('src/timeDisplay.ts','utf8');
 const storageKey=timeSource.match(/TIME_DISPLAY_STORAGE_KEY='([^']+)'/)[1];
 globalThis.localStorage={getItem:key=>key===storageKey?'zulu':null};
 const zulu=daySkybarTimeAxis('2026-10-17',zone);
 assert.deepEqual(zulu.ticks.map(t=>t.label),['22:00','04:00','10:00','16:00','22:00']);
 assert.equal(zulu.suffix,'Z');
 delete globalThis.localStorage;
 const normal=daySkybarCalendarWindow('2026-10-17',zone),spring=daySkybarCalendarWindow('2026-03-29',zone),fall=daySkybarCalendarWindow('2026-10-25',zone);
 assert.ok(normal&&spring&&fall);
 assert.equal((normal.endEpoch-normal.startEpoch)/m,24,'Normal local day');
 assert.equal((spring.endEpoch-spring.startEpoch)/m,23,'Spring DST skips one civil hour');
 assert.equal((fall.endEpoch-fall.startEpoch)/m,25,'Autumn DST repeats one civil hour');
 assert.equal(daySkybarCalendarWindow('2026-10-17','Invalid/Zone'),null);
 assert.equal(daySkybarCalendarWindow('2026-02-30',zone),null);
 // At 14:00 only the last 10h may be in a forecast response: NEVER stretch them across 00–24.
 const partial=[{epoch:normal.startEpoch+14*m},{epoch:normal.startEpoch+15*m},{epoch:normal.startEpoch+23*m}];
 const starts=daySkybarTimelinePositions(partial,0,0,100,normal),ends=daySkybarHourEndPositions(partial,normal,0,0,100);
 assert.ok(Math.abs(starts[0]-14/24*100)<.01,'14:00 must occupy its true calendar position');
 assert.ok(Math.abs(ends[0]-15/24*100)<.01,'14h cell may not paint missing 16–22h');
 assert.ok(Math.abs(ends[1]-16/24*100)<.01,'15h cell ends after one hour');
 assert.equal(ends[2],100,'23h cell ends at day midnight');
 const missing=daySkybarUnavailableRanges(partial,normal);
 assert.equal(missing.length,2,'Before the first supplied hour and internal data gaps stay unknown');
 assert.equal((missing[0].end-missing[0].start)/m,14);
 assert.equal((missing[1].end-missing[1].start)/m,7);
 assert.deepEqual(daySkybarUnavailableRanges([],normal),[{start:normal.startEpoch,end:normal.endEpoch}]);
 // 02:00 local happens twice during autumn DST; the UTC epochs and positions remain distinct.
 const repeated=[{epoch:fall.startEpoch+2*m},{epoch:fall.startEpoch+3*m}];
 const repeatedX=daySkybarTimelinePositions(repeated,0,0,100,fall);
 assert.ok(repeatedX[1]>repeatedX[0],'Repeated local 02:00 slots remain in chronological order');
 assert.ok(Math.abs(repeatedX[1]-repeatedX[0]-4)<.1,'Autumn DST width uses 25 real hours');
 assert.equal(daySkybarUnavailableRanges([{epoch:spring.startEpoch+m}],spring).reduce((sum,gap)=>sum+gap.end-gap.start,0)/m,22);

 // Runtime schema hardening: a missing epoch cannot become Unix 1970 or a
 // spurious square on a date whose real calendar window is otherwise known.
 for(const invalid of [null,undefined,'',' ',false,true,NaN,Infinity,-Infinity,[],{}]){
  const sample=[{epoch:invalid},{epoch:normal.startEpoch+14*m}];
  const starts=daySkybarTimelinePositions(sample,0,0,100,normal),ends=daySkybarHourEndPositions(sample,normal,0,0,100);
  assert.ok(Number.isNaN(starts[0]),'Missing first epoch must not paint: '+String(invalid));
  assert.ok(Number.isNaN(ends[0]),'Missing first epoch has no forward accumulation: '+String(invalid));
  assert.ok(Math.abs(starts[1]-14/24*100)<1e-8,'Real 14h point keeps its calendar position despite missing neighboring hour');
  assert.ok(Math.abs(ends[1]-15/24*100)<1e-8);
  assert.deepEqual(daySkybarUnavailableRanges(sample,normal),daySkybarUnavailableRanges(sample.slice(1),normal),'Missing time cannot close a genuine data gap');
 }
 // One out-of-calendar, out-of-order epoch does not hide valid neighboring hours.
 const invalidNeighbor=[{epoch:normal.startEpoch+14*m},{epoch:normal.endEpoch+5*m},{epoch:normal.startEpoch+15*m}];
 const isolated=daySkybarTimelinePositions(invalidNeighbor,0,0,100,normal);
 assert.ok(Math.abs(isolated[0]-14/24*100)<1e-8,'Valid preceding hour survives');
 assert.ok(Number.isNaN(isolated[1]),'Out-of-calendar timestamp must not draw a skybar cell');
 assert.ok(Math.abs(isolated[2]-15/24*100)<1e-8,'Valid succeeding hour survives');

 // Numeric legacy epoch strings are valid only after normalization to milliseconds:
 // string + HOUR_MS would otherwise concatenate and fabricate a huge interval.
 const numericLegacyHour=String(normal.startEpoch+14*m);
 assert.equal(daySkybarEpoch({epoch:numericLegacyHour}),normal.startEpoch+14*m,'Numeric provider epochs normalize to physical milliseconds');
 assert.equal(daySkybarEpoch({epoch:null}),NaN,'Missing timestamp stays unknown');
 assert.ok(Math.abs(daySkybarTimelinePositions([{epoch:numericLegacyHour}],0,0,100,normal)[0]-14/24*100)<1e-8);
 assert.equal(daySkybarHourEndPositions([{epoch:numericLegacyHour}],normal,0,0,100)[0],15/24*100);
 const cockpitSource=readFileSync('src/ForecastCockpit.tsx','utf8');

 // The 7-day curve must not render an unknown timestamp at its local-time
 // fallback position, nor concatenate a numeric string with HOUR_MS.
 assert.ok(cockpitSource.includes('const skyBarHours=hourly;'),'7-day curve source preserved');
 assert.ok(cockpitSource.includes('const skybarEpochForCurve=(hour:Hour)=>'),'7-day curve validates its own local calendar slot');
 assert.ok(cockpitSource.includes('const skybarEpochs=skyBarHours.map(skybarEpochForCurve)'),'7-day curve normalizes all source epochs');
 assert.ok(cockpitSource.includes('Number.isFinite(skybarEpochs[index])?left+hourPosition'),'missing epochs must not receive x positions from local hour labels');
 assert.ok(cockpitSource.includes('precipitationIntervalEndEpoch:skybarEpochs[index]+HOUR_MS'),'7-day precipitation intervals are numeric, never string concatenation');

 assert.ok(cockpitSource.includes('const epochs=dayHours.map(daySkybarEpoch)'), 'Solar input uses the same timestamp parser as the calendar axis');
 assert.ok(cockpitSource.includes('const epoch=daySkybarEpoch(hour);return {...hour,epoch,precipitationIntervalStartEpoch:epoch'), 'Solar and precipitation intervals normalize source epoch before numeric addition');
 assert.ok(cockpitSource.includes('dayHours.filter(hour=>Number.isFinite(daySkybarEpoch(hour)))'), 'Night-band source also accepts truly valid numeric epochs');

 const validEpochZero={startEpoch:0,endEpoch:24*m};
 assert.equal(daySkybarTimelinePositions([{epoch:0}],0,0,100,validEpochZero)[0],0,'A true numeric Unix 0 remains valid for its own calendar day');
 assert.ok(Math.abs(daySkybarHourEndPositions([{epoch:0}],validEpochZero,0,0,100)[0]-100/24)<1e-8,'A real Unix 0 is not missing (floating-point position tolerance)');
 for(const dst of [spring,fall]){
  const sample=[{epoch:undefined},{epoch:dst.startEpoch+2*m},{epoch:dst.startEpoch+3*m}];
  const start=daySkybarTimelinePositions(sample,0,0,100,dst);
  assert.ok(Number.isNaN(start[0])&&start[2]>start[1],'Missing time must not collapse real 23/25h DST hours');
  assert.equal(daySkybarUnavailableRanges(sample,dst)[0].end,dst.startEpoch+2*m);
 }
 // Use the actual SVG renderer and actual meteorological band renderer, not
 // a reimplemented approximation, to check no index fallback paints NoData.
 await build({stdin:{contents:"export{SkyBarHourCellsSvg}from'./src/SkyBarSegments';export{detailSkyBarSegments,detailSkyBarSolarSegments}from'./src/detailSkyBar';export{renderToStaticMarkup}from'react-dom/server';export{createElement}from'react';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',outfile:join(dir,'skybar-render.cjs'),jsx:'automatic',logLevel:'silent'});
 const runtime=await import(pathToFileURL(join(dir,'skybar-render.cjs')));
 const {SkyBarHourCellsSvg,detailSkyBarSegments,detailSkyBarSolarSegments,renderToStaticMarkup,createElement}=runtime.default??runtime;
 const originalDayHour=normal.startEpoch+14*m;
 const makeHour=(epoch)=>({epoch,isDay:true,cloud:70,sunshineDuration:null,precipitation:1,rain:1,showers:0,snowfall:0,code:61,precipitationIntervalStartEpoch:epoch,precipitationIntervalEndEpoch:epoch+m});
 const rows=[makeHour(null),makeHour(originalDayHour)],points=daySkybarTimelinePositions(rows,0,0,100,normal),endPoints=daySkybarHourEndPositions(rows,normal,0,0,100);
 const painted=detailSkyBarSegments(rows,0,0,100,8,points,endPoints);
 assert.equal(painted.filter(x=>x.layer==='base').length,1,'No cloud paint at invalid timestamp');
 assert.equal(painted.filter(x=>x.layer==='precip').length,1,'No false precipitation at invalid timestamp');
 const solarPaint=detailSkyBarSolarSegments(rows,0,0,100,8,points,[{startEpoch:normal.startEpoch,endEpoch:normal.startEpoch+6*m}],endPoints);
 assert.equal(solarPaint.filter(x=>x.layer==='base').length,1,'Solar renderer skips invalid epoch as well');
 const known={color:'#aeb3b9',thicknessLevel:2,opacity:1,title:'Known cloud'},cells2=[
  {key:'0',index:0,base:known,precip:null,state:'weather',title:'Unknown epoch'},
  {key:'1',index:1,base:known,precip:null,state:'weather',title:'Real 14h'},
 ];
 const rendered=renderToStaticMarkup(createElement('svg',null,createElement(SkyBarHourCellsSvg,{cells:cells2,left:0,right:0,chartW:100,centerY:8,xPositions:points,xEndPositions:endPoints})));
 assert.ok(!rendered.includes('data-skybar-hour="0"'),'Invalid epoch may not produce even an accessible false cell');
 assert.ok(rendered.includes('data-skybar-hour="1"'),'Valid neighboring hour remains visible');

 // A caller that provides an empty/partial time axis explicitly declares
 // missing geometry; uniform spacing is allowed only if no axis was provided.
 const noPositions=renderToStaticMarkup(createElement('svg',null,createElement(SkyBarHourCellsSvg,{cells:cells2,left:0,right:0,chartW:100,centerY:8,xPositions:[],xEndPositions:[]})));
 assert.ok(!noPositions.includes('data-skybar-hour='),'Explicit empty time axis must not fabricate square cells');
 const partialPositions=renderToStaticMarkup(createElement('svg',null,createElement(SkyBarHourCellsSvg,{cells:[cells2[1],cells2[0]],left:0,right:0,chartW:100,centerY:8,xPositions:[points[1]],xEndPositions:[endPoints[1]]})));
 assert.equal((partialPositions.match(/data-skybar-hour=/g)||[]).length,1,'Partial known axis may only paint the truly positioned cell');
 assert.deepEqual(detailSkyBarSegments(rows,0,0,100,8,[],[]),[],'Explicit empty band positions cannot trigger a full-width sunshine/precipitation fallback');
 assert.deepEqual(detailSkyBarSolarSegments(rows,0,0,100,8,[],[{startEpoch:normal.startEpoch,endEpoch:normal.startEpoch+6*m}],[]),[],'Solar band shares the same NoData semantics');


 console.log('Calendar-day Skybars: full-day axis, real hour widths, genuine missing slots, DST 23/25h and full-day sums protected.');
}finally{rmSync(dir,{recursive:true,force:true})}
