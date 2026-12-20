import {verifyUnifiedForecastContract} from './qa/verifyUnifiedForecastContract.mjs';
verifyUnifiedForecastContract();
import fs from 'node:fs';
import assert from 'node:assert/strict';
const app=fs.readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const cockpit=fs.readFileSync(new URL('../src/ForecastCockpit.tsx',import.meta.url),'utf8');
const tone=fs.readFileSync(new URL('../src/temperatureTone.ts',import.meta.url),'utf8');
const weather=fs.readFileSync(new URL('../src/weather.ts',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../src/styles-src/30-modern.css',import.meta.url),'utf8');
assert.ok(app.includes('const climateRequested=dashboardModuleSettings.enabled.forecast||ensembleRequested||weatherTwinSettings.useAsMainForecast;'),'Klimatologie darf nicht von der optionalen 7-Tage-Zusammenfassung abhängen.');
assert.ok(app.includes("minTone=parameterTemperatureTone(d.min,'min',ecmwfTemperatureColors),maxTone=parameterTemperatureTone(d.max,'max',ecmwfTemperatureColors)"),'Klassische 7-Tage-Übersicht muss seit v0.9.78.1 die absolute ECMWF-Temperaturskala nutzen.');
assert.ok(!app.includes('<small>Min</small>')&&!app.includes('<small>Max</small>'),'Klassische 7-Tage-Übersicht zeigt seit v0.9.78.4 weder ±K-Klimadeltas noch zusätzliche Min/Max-Labels.');
// Temperature pigments and readable text now belong to the shared scoped renderer.
// Temperature pigments and readable text now belong to the shared scoped renderer.
assert.ok(!cockpit.includes('in 7 Tagen keine Klimaabweichungen'),'Technische Supersession-/Prompt-Texte dürfen nicht sichtbar werden.');
assert.ok(tone.includes('export function dailyTemperatureAnomalyLabel'),'Zentrale Delta-Beschriftung fehlt.');
assert.ok(weather.includes('staleCache=climateFromCache(key,Number.POSITIVE_INFINITY)'),'Stale-Klimacache-Fallback fehlt.');
assert.ok(css.includes('.climate-tone-daily>small'),'Kompakte sichtbare Delta-Zeile fehlt.');
console.log('Klimamittel-Vertrag migriert: 7d und 14d zeigen Tmin/Tmax in absoluten ECMWF-Farben ohne Tmin/Tmax-Δ-Zeilen; Stale-Fallback bleibt aktiv.');
