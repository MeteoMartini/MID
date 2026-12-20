import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
/** Replaces retired hero-grid token checks. Actual geometry/interaction is qualified
 * once by verify-appwide-premium-browser.mjs through the existing C14 browser gate. */
export function assertCurrentWorkspaceContract(){
 const app=read('src/App.tsx'),component=read('src/design-recoding/Workspace.tsx'),css=read('src/design-recoding/Workspace.module.css');
 assert.ok(!app.includes('className="hero current-compact"'),'Retired Current root must not return');
 for(const field of ['icon=','main=','facts=','range=','thread=','nowcards=','source='])assert.ok(app.slice(app.indexOf('<CurrentWeatherWorkspace')).includes(field),'Current must preserve its '+field+' content slot');
 assert.match(component,/data-mid-current-workspace="true" aria-label="Aktuelles Wetter"/);
 assert.match(component,/aria-label="Aktuelle Wetterparameter"/);
 assert.match(app,/localStorage\.getItem\('mid:current-metrics-open'\)===\x271\x27/);
 assert.match(app,/localStorage\.setItem\('mid:current-metrics-open',metricsOpen\?'1':'0'\)/);
 assert.match(app,/aria-expanded=\{metricsOpen\} aria-controls="current-weather-metrics"/);
 assert.match(app,/<WorkspaceMetricGrid id="current-weather-metrics" hidden=\{!metricsOpen\}/);
 assert.match(app,/data-mid-current-day-range="true"/);
 for(const label of ['Niederschlag</small>','Wind / Böen</small>','Taupunkt / Feuchte</small>','Sicht</small>','Luftdruck</small>','<small>Tmin</small>','<small>Tmax</small>'])assert.ok(app.includes(label),'Current retains '+label);
 assert.match(app,/<WorkspaceMetric[^\n]*detail=\{x\.detail\}/);
 for(const rule of ['.metricGrid[hidden] {display:none;}','.metricsToggle {position:static;','.currentRangeValues','.threadSlot :global(.current-weather-thread-axis)','.factGrid','.nowWorkspace'])assert.ok(css.includes(rule),'Component owns '+rule);
 assert.ok(!/letter-spacing\s*:\s*-\.(?:0[3-9]|[1-9])em/i.test(css),'Current display must preserve the existing readable letter-spacing contract');
 assert.ok(css.includes('color:color-mix(in srgb,var(--param-precipitation) 40%,var(--text))'),'Current probability text preserves the promoted weather-colour text mix');
 assert.match(css,/min-height:44px/);assert.match(css,/min-width:0/);assert.match(css,/@media \(max-width:700px\)/);
 assert.ok(!read('src/midDesignWeToday.css').includes(".mid-we-now90-selected{\n display:none;"),'Quarter-hour details must remain visible in landscape');
 const qa=read('scripts/verify-appwide-premium-browser.mjs');
 for(const invariant of ['CurrentWeatherRuntime','ShortTermWorkspace','200%','Details zum ausgewählten Viertelstundenpunkt','scrollWidth>innerWidth+1','page.keyboard.press','ParameterQualityIndicator'])assert.ok(qa.includes(invariant),'Actual browser proof retains '+invariant);
}
