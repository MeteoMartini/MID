import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
/** Guard the replacement of the old per-card skybar by the shared calendar-day renderer. */
export function verifyForecastDaySkyContract(){
 const cockpit=read('src/ForecastCockpit.tsx'),start=cockpit.indexOf('function ForecastDaySky('),end=cockpit.indexOf('\nfunction fallbackEnsembleDay(',start);
 assert.ok(start>=0&&end>start,'Shared calendar-day skybar must remain independently identifiable');
 const daySky=cockpit.slice(start,end);
 for(const token of ['hours.filter(hour=>hour.time.startsWith(date))','daySkybarCalendarWindow(date,timezone)','cockpitDaySkyBarSegments(dayHours,location,timezone,date)','detailSkyBarHourCells(dayHours)','daySkybarTimelinePositions(dayHours,1.5,1.5,100,window)','daySkybarHourEndPositions(dayHours,window,1.5,1.5,100)','daySkybarUnavailableRanges(dayHours,window)','cockpitDaySkybarNightBands(dayHours,location,timezone','data-mid-skybar="forecast-day"','data-skybar-display={skybarDisplayMode}','<SkyBarCoverageGapsSvg','xPositions={starts} xEndPositions={ends}','<SkyBarSegmentsSvg segments={segments}'])assert.ok(daySky.includes(token),'Canonical complete-day skybar contract: '+token);
 assert.doesNotMatch(daySky,/\.slice\(0,24\)|cockpit-day-skybar-rail|<rect/,'Keep all 23/24/25 real hours; no thick rail that masks the four intensity levels');
 assert.equal((cockpit.match(/renderDayStrip=\{date=><ForecastDaySky/g)||[]).length,2,'Both runtime horizons must share the exact same calendar-day skybar');
 return daySky;
}
/** Intentional replacement of redundant 7d/14d modes; science and unrelated guards remain binding. */
export function verifyUnifiedForecastContract(){
 const cockpit=read('src/ForecastCockpit.tsx'),view=read('src/design-recoding/ForecastWorkspace.tsx'),model=read('src/design-recoding/forecastModel.ts'),css=read('src/design-recoding/DesignSystem.module.css'),settings=read('src/design-recoding/ExperienceSettings.tsx');
 assert.ok(cockpit.includes("const ForecastWorkspace=lazy(()=>import('./design-recoding/ForecastWorkspace')"),'The actual shared renderer is deferred at both horizon mounts');
 for(const horizon of [7,14])assert.ok(cockpit.includes(`horizon={${horizon}}`),'Both runtime horizons use the shared renderer');
 assert.doesNotMatch(cockpit,/<LazySevenDayDesignModes|<LazyFourteenDayDevelopment|setSevenView|mid-we-seven-switch-primary/);
 for(const token of ['renderDayDetail={date=>','renderDayStrip={date=><ForecastDaySky','hourlyDetail??','<ForecastRangeGuide','<SevenDayCurveOverview','<LazyForecastWeatherPhases','ensembleAnalysis'])assert.ok(cockpit.includes(token),'Original science remains reachable: '+token);
 assert.doesNotMatch(view,/data-mid-forecast-chart|HorizonSignalChart/,'The primary plot and the day list are not repeated as single charts');
 for(const token of ['Werte als Tabelle','rows.map(row =>','aria-expanded={open}','setExpanded(current => current === date ? null : date)','pendingFocus.current = row.date','row.nightVisual.available','row.dayVisual','row.labels.sunshine','formatUvi(row.day.uvMax)','dwdWindWarningLevelKt','DailyPrecipitationValue'])assert.ok(view.includes(token),'Shared view contract: '+token);
 assert.ok(view.includes('forecastRows(days, ensemble, hours, horizon'));
 const build=read('vite.config.ts');assert.ok(build.includes("endsWith('/src/design-recoding/ForecastWorkspace.tsx')")&&build.includes('visit(forecastRoots[0].fileName)'),'Deferred shared forecast and its CSS must remain install-cached for offline use');
 for(const token of ['day.precipitationAvailable === false','day.probabilityAvailable !== false','nonnegative(day.sunshineDuration)','dayPeriodHoursForDate','followingNightHoursForDate','modelCount','memberCount','low > high','q25 <= q75'])assert.ok(model.includes(token),'Scientific data contract: '+token);
 for(const token of ['min-height:44px','@media (max-width: 600px)','overflow-x:auto',':focus-visible','.temperatureTrack','.dayDetail'])assert.ok(css.includes(token),'Scoped responsive presentation: '+token);
 assert.ok(settings.includes("title:'Kompakt'")&&settings.includes("title:'Profi-Ansicht'")&&settings.includes('dieselbe hochwertige Gestaltung'));
 return {result:'PASS',runtimeHorizons:2,primaryRenderer:1,detailPreferenceOnly:true};
}
