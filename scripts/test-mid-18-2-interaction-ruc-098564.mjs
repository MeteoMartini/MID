import {readPresentationEntrySources} from './lib/presentationEntrySources.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const [app,midDesign,main,css,rucFetch,rucBuild,fusion,shortTerm,audit]=await Promise.all([
 read('src/App.tsx'),
 read('src/MidDesign.tsx'),
 readPresentationEntrySources(),
 read('src/midC18InteractionCurrentPolish.css'),
 read('tools/ruc/fetch_and_build_ruc.py'),
 read('tools/ruc/build_ruc_bundle.py'),
 read('src/forecastFusion.ts'),
 read('src/ShortTermForecast.tsx'),
 read('MID_RUC_SHORTTERM_AUDIT_0.9.85.64.md')
]);

assert.ok(app.includes("type BottomBarBehavior='fixed'")&&app.includes("return'fixed'"),'Bottom-Bar muss im neuen Design fixiert starten und bleiben.');
assert.ok(!app.includes('setBottomBarBehavior')&&!app.includes('bottom-bar-display-settings'),'Bottom-Bar darf keinen obsoleten Einstellungspunkt mehr besitzen.');
assert.ok(app.includes('data-scroll-hidden="false"'),'Bottom-Bar muss unabhängig vom Scrollzustand sichtbar bleiben.');
assert.ok(!app.includes('bottomBarHidden')&&!app.includes('setBottomBarHidden'),'Scrollabhängiger Bottom-Bar-State darf nicht zurückkehren.');
assert.ok(!app.includes('downDistance>=96')&&!app.includes('upDistance>=12'),'Legacy-Scroll-Auto-Hide darf nicht zurückkehren.');
assert.ok(app.includes("onNavigate={id=>navigateToDashboardSection(id,true,navigationMode==='bottom-tabs'?'auto':'smooth')}"),'Bottom-Tab-Taps müssen ohne verzögerten Smooth-Scroll navigieren.');
assert.ok(app.includes("'--mid-current-range-tone':currentRangeMinTone.color")&&app.includes("'--mid-current-range-tone':currentRangeMaxTone.color"),'Tmin/Tmax müssen wertbasierte ECMWF-Farben erhalten.');

for(const token of [
 '#current-weather-metrics>article',
 'grid-template-columns:minmax(0,1fr)!important',
 '#current-weather-metrics>article>header>.mode-info',
 '#current-weather-metrics>article>strong'
])assert.ok(css.includes(token),`Responsive/Graph-Polish fehlt: ${token}`);
assert.ok(main.includes("import './midC18InteractionCurrentPolish.css';"),'Finaler MID-18.2-Polish-Layer wird nicht geladen.');
assert.ok(main.indexOf("midC18InteractionCurrentPolish.css")>main.indexOf("midC18UnifiedThreadTimeline.css"),'Polish-Layer muss nach der bisherigen Timeline-Schicht laden.');
assert.ok(midDesign.includes('<linearGradient')&&midDesign.includes('areaStops'),'ECMWF-Temperaturtrend benötigt die neue dezente Flächenbehandlung.');

for(const token of ["'CLCT'","'CLCL'","SPECIALIST_HOURLY_OPTIONAL=('CAPE_MU','CIN_MU','VIS','CEILING'"])assert.ok(rucFetch.includes(token),`RUC-Preprocessor fehlt: ${token}`);
for(const token of ["'CLCT':'cloud_cover'","'CLCL':'cloud_cover_low'","'VIS':'visibility'","'CEILING':'ceiling'","'CLCM':'cloud_cover_mid'","'CLCH':'cloud_cover_high'"])assert.ok(rucBuild.includes(token),`RUC-Mapping fehlt: ${token}`);
// Cloud values now pass through a single provenance-aware mapping; assert the actual call
// as well as all four field mappings. The mandatory behavioral Vitest covers RUC's
// fully known, missing and zero-valued layers through canonical finalization.
for(const token of ['...fusionCloudFields(next,weather)','percent(weather.cloud)','cloud:total??Number.NaN','lowCloud:layer(weather.lowCloud,hour.lowCloud)??Number.NaN','midCloud:layer(weather.midCloud,hour.midCloud)','highCloud:layer(weather.highCloud,hour.highCloud)','Number.isFinite(weather.visibility)?Number(weather.visibility)','rucCeilingM'])assert.ok(fusion.includes(token),`Kanonische Forecast-Fusion verliert RUC-Feld: ${token}`);
// All cloud layers retain native gaps; the mandatory provenance regression exercises both endpoint orders and exact zero.
for(const token of ['cloud:actualStateInterpolation(before.cloud,after.cloud,t,0,100)','lowCloud:actualStateInterpolation(before.lowCloud,after.lowCloud,t,0,100)','midCloud:actualStateInterpolation(before.midCloud,after.midCloud,t,0,100)','highCloud:actualStateInterpolation(before.highCloud,after.highCloud,t,0,100)','visibility:epoch<before.epoch||epoch>after.epoch||(before.epoch!==epoch&&after.epoch!==epoch&&after.epoch-before.epoch>HOUR_MS)?Number.NaN:actualStateInterpolation(before.visibility,after.visibility,t,0)'])assert.ok(shortTerm.includes(token),`Kurzfristdarstellung verliert kanonisches Feld: ${token}`);
assert.ok(audit.includes('Keine Doppelgewichtung von RUC-Bewölkung')&&audit.includes('CEILING 15 min +0…6 h'),'RUC-Kurzfristaudit ist unvollständig.');

console.log('MID 18.2: Bottom-Bar-Reaktion, Current-Kollisionen, ECMWF-Temperaturtrend und kanonische RUC-Wolken-/Sichtkette geprüft.');
