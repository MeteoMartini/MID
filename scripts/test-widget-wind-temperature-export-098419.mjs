import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const app=await readAppFeatureSources();
const cockpit=await readFile(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8');
const css=await readFile(new URL('../src/styles-src/00-foundation.css',import.meta.url),'utf8');
const tone=await readFile(new URL('../src/temperatureTone.ts',import.meta.url),'utf8');

assert.match(app,/type WidgetStoredSettings=\{schema:5;[^}]*ecmwfTemperatureColors:boolean/,'Widget-Einstellung für ECMWF-Temperaturfarben fehlt.');
assert.match(app,/ecmwfTemperatureColors:true,view:'cards'/,'ECMWF-Farben sollen bei neuen Standard-Exporten aktiv sein.');
assert.match(app,/ECMWF-Temperaturfarben/,'ECMWF-Farben sind nicht in der sichtbaren Exportliste auswählbar.');
assert.match(app,/setEcmwfTemperatureColors/,'ECMWF-Farbauswahl ist nicht interaktiv.');
assert.match(app,/ecmwfTemperatureColors:urlExport\.temperatureColors==='ecmwf'}:stored/,'Feste Standard-Export-URLs müssen die ECMWF-Temperaturfarben explizit aus dem URL-Vertrag übernehmen.');
assert.match(app,/temperature-colors-ecmwf/,'Exportfläche trägt keine eindeutige ECMWF-Farbklasse.');
assert.match(app,/widget-temp-ecmwf/,'Kompakte Tageskarten wenden die ECMWF-Farbe nicht auf Tmin\/Tmax an.');
assert.match(app,/ecmwfTemperatureColors=\{ecmwfTemperatureColors\}/,'Kurvenexport erhält die Temperaturfarben-Auswahl nicht.');
assert.match(cockpit,/ecmwfTemperatureColors=false/,'App-Kurve verwendet Parameterfarben, während das Widget seine explizite ECMWF-Option übergibt.');
assert.match(cockpit,/stopColor="var\(--param-temperature\)"/,'Kurvenlinie muss dem gemeinsamen 24h-Farbvertrag folgen; die Option steuert weiterhin die Werte-Badges.');
assert.match(css,/\.weatherwidget\.modern\.compact \.widgetmeta-wind>b\{flex-wrap:nowrap!important;white-space:nowrap/,'Windzeile kann weiterhin umbrechen.');
assert.match(css,/\.weatherwidget\.modern\.compact \.widgetmeta-wind>small\{flex-wrap:nowrap!important;white-space:nowrap/,'Böenzeile kann weiterhin umbrechen.');
assert.match(css,/\.widget-temp-ecmwf\{[^}]*border:1px solid var\(--widget-temp-border\)[^}]*background:var\(--widget-temp-background\)[^}]*color:var\(--widget-temp-color\)/s,'ECMWF-Temperaturwerte besitzen keine lesbare Badge-Darstellung.');
assert.match(css,/\.weatherwidget\.modern\.compact\.dark \.widgettemps \.widget-temp-ecmwf\{color:color-mix/s,'Dark-Mode-Kontrast für ECMWF-Temperaturwerte fehlt.');
assert.match(css,/\.weatherwidget\.modern\.compact\.widget-view-cards \.widgetday\{[^}]*display:grid;grid-template-rows:auto 48px auto minmax\(64px,auto\) auto auto/s,'Widget-Tageskarten besitzen kein stabiles vertikales Parameterraster.');
assert.match(css,/\.weatherwidget\.modern\.compact\.widget-view-cards \.widgetlabel\{[^}]*height:3\.9em;line-height:1\.3/s,'Die Wetterbeschreibung braucht in allen Tageskarten dieselbe dreizeilige Höhe.');
assert.match(css,/\.weatherwidget\.modern\.compact\.widget-view-cards \.widgetmeta\{[^}]*grid-auto-rows:minmax\(42px,auto\)/s,'Widget rows retain their 42px minimum and grow with enlarged text.');
assert.match(css,/\.weatherwidget\.modern\.compact\.widget-view-cards \.widgetmeta>span\{[^}]*height:auto;min-height:42px/s,'Widget parameter cells retain their minimum without clipping enlarged content.');
assert.match(tone,/const ECMWF_TEMPERATURE_STOPS/,'Zentrale wertbasierte ECMWF-Temperaturpalette fehlt.');

assert.match(css,/\.weatherwidget\.modern\.compact\.widget-view-cards \.widgettemps\{display:grid;gap:2px;margin:0;justify-content:stretch;align-items:center;text-align:center\}/,'Temperature values must have independent full-width rows');
assert.ok(app.includes("formatWeatherValue(value,'temperature','overview')")&&app.includes("valid&&ecmwf?ecmwfTemperatureTone(value):null"),'Shared formatter and missing-data palette guard required');
console.log('MID v0.9.85.175: Widget-Wind bleibt exakt zweizeilig; Tagesparameter sind vertikal verriegelt und ECMWF-Temperaturfarben bleiben optional, persistent, kontrastiert und in Standard-Exporten aktiv.');
