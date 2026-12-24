import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');
const modern=await read('src/styles-src/30-modern.css');
const app=await read('src/App.tsx');
const components={
 'src/ClimatePanel.tsx':'.climate-panel',
 'src/EnsemblePanel.tsx':'.ensemble',
 'src/LongRangePanel.tsx':'.long-range-panel',
 'src/SubseasonalTrendPanel.tsx':'.subseasonal-comparison',
 'src/SynopticPanel.tsx':'.synoptic-panel',
 'src/WeatherMapsPanel.tsx':'.weather-maps-panel',
 'src/ExtremeWeatherOutlookPanel.tsx':'.extreme-outlook-panel',
 'src/DwdPrecipitationTypeRadar.tsx':'.dwd-precip-type-radar',
 'src/ShortTermForecast.tsx':'.short-term-forecast'
};
assert.match(modern,/MID v0\.9\.84\.70 · App-weiter Designvertrag/,'appweiter Designvertrag fehlt');
for(const [file,selector] of Object.entries(components)){
 const source=await read(file),className=selector.slice(1);
 assert.ok(source.includes(className),`${file} enthält die erwartete Hauptansicht ${selector} nicht`);
 assert.ok(modern.includes(selector),`${selector} fehlt im appweiten Designvertrag`);
}
for(const file of ['src/EventPlannerPanel.tsx','src/TravelPlannerPanel.tsx','src/WaterSportsPanel.tsx','src/VentilationAssistantPanel.tsx'])assert.ok((await read(file)).includes('plannerStyles as s'),`${file} nutzt die gemeinsamen Planer-Bausteine nicht`);
for(const file of ['src/FlightMeteorologyPanel.tsx','src/CrossSectionPanel.tsx','src/MeteogramPanel.tsx'])assert.ok((await read(file)).includes('plannerStyles as plan'),`${file} nutzt die gemeinsamen Planer-Bausteine nicht`);
const planner=await read('src/design-recoding/Planner.module.css');
for(const css of [planner,await read('src/design-recoding/Aviation.module.css')])assert.ok(!/font-size:(?!\.75rem|\.875rem|1rem|1\.25rem|2rem|2\.5rem)/.test(css),'Planer-Bausteine verlassen die gemeinsame Schriftskala');
assert.ok((planner.match(/44px/g)||[]).length>=6,'Planer-Bausteine brauchen 44-px-Trefferflächen');
for(const selector of ['.warnings-responsive-shell','.radar'])assert.ok(modern.includes(selector),`${selector} fehlt im appweiten Designvertrag`);
assert.match(app,/CurrentWeather|current-compact|current-weather/,'Istwetter-Vertrag ist im App-Shell nicht mehr auffindbar');
assert.match(modern,/--mid-control-touch:44px/,'44px Touch-Token ging verloren');
assert.match(modern,/font-size:16px!important/,'iOS-Fokuszoom-Schutz für Eingaben fehlt');
assert.match(modern,/@media \(hover:none\),\(pointer:coarse\),\(any-pointer:coarse\)/,'Hybrid-Touchvertrag fehlt');
console.log('OK appwide design coverage 098470');
