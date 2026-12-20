import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const panel=fs.readFileSync(path.join(root,'src/EnsemblePanel.tsx'),'utf8'),app=fs.readFileSync(path.join(root,'src/App.tsx'),'utf8'),cockpit=fs.readFileSync(path.join(root,'src/ForecastCockpit.tsx'),'utf8'),styles=fs.readFileSync(path.join(root,'src/styles.css'),'utf8');
for(const token of [
 "EnsembleMetricDeck","Abweichung zum Klimamittel","Menge × Wahrscheinlichkeit","Wind dunkelgrün · Böen oliv","activeMetric==='temperature'","activeMetric==='precipitation'","activeMetric==='wind'","presentation='full'","presentation?:EnsemblePresentation",
 'combinedPrecipitationPreview','temperatureAnomaly','confidenceGradientStops','stopColor={color}','TemperatureValueDot',"presentation!=='full'||temperatureOpen","presentation!=='full'||rainOpen","presentation!=='full'||windOpen",'ensemble-temperature-value','<Cell key={`rain-cell-${row.date}`','uncertaintyOpacity(row'
])assert.ok(panel.includes(token),`Ensemble-Metrikdeck fehlt: ${token}`);
assert.ok(app.includes('presentation="cockpit"'),'Cockpit verwendet nicht die professionellen Ensemble-Diagramme.');
assert.ok(app.includes('cockpitDetails={{'),'Separate kompakte Cockpit-Analyse fehlt.');
assert.ok(cockpit.includes('horizon={14}')&&fs.readFileSync(path.join(root,'src/design-recoding/ForecastWorkspace.tsx'),'utf8').includes('Böen {row.labels.gust}'),'Common 14d row names wind and gusts.');
assert.ok(cockpit.includes("activeHorizon==='seven-day'")&&cockpit.includes('data-cockpit-horizontal-scroll="true"'),'7-Tage-Horizont ist nicht als eigener horizontaler Scrollbereich geschützt.');
for(const token of ['.ensemble-metric-deck','.ensemble-metric-mini.wind>em>strong','.ensemble-presentation-cockpit','.ensemble-temperature-value'])assert.ok(styles.includes(token),`Ensemble-CSS fehlt: ${token}`);
const require=createRequire(import.meta.url);const ts=require('typescript-strada')
for(const[file,source]of[['EnsemblePanel.tsx',panel],['ForecastCockpit.tsx',cockpit],['App.tsx',app]]){const result=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX},fileName:file,reportDiagnostics:true}),errors=(result.diagnostics||[]).filter(item=>item.category===ts.DiagnosticCategory.Error);assert.equal(errors.length,0,`${file}: ${errors.map(item=>ts.flattenDiagnosticMessageText(item.messageText,' ')).join('\n')}`)}
console.log('MID v0.9.4.0: gemeinsames Temperatur-/Niederschlag-/Wind-Böen-Deck, professionelle Cockpit-Diagramme, Unsicherheitsfade und Temperaturwerte geprüft.');
