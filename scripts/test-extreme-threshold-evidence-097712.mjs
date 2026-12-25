import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const worker=fs.readFileSync('worker-src/25-dach-extreme-outlook.js','utf8');
const direct=fs.readFileSync('src/extremeWeatherOutlookDirect.generated.js','utf8');
const areas=fs.readFileSync('src/extremeOutlookModelledAreas.ts','utf8');
const signals=fs.readFileSync('src/extremeWeatherOutlook.ts','utf8');
const panel=fs.readFileSync('src/ExtremeWeatherOutlookPanel.tsx','utf8');

for(const [label,source] of [['worker',worker],['direct',direct]]){
  assert.ok(source.includes('function dachExtremeBestWindowEvidence(candidates,threshold,window)'),`${label}: probability-driving window helper missing`);
  assert.ok(source.includes("...dachExtremeEvidenceMetrics('rain',levelEvidence)"),`${label}: rain I1-I4 evidence missing`);
  assert.ok(source.includes("...dachExtremeEvidenceMetrics('snow',levelEvidence)"),`${label}: snow I1-I4 evidence missing`);
  assert.ok(source.includes("...dachExtremeEvidenceMetrics('wind',levelEvidence)"),`${label}: wind I1-I4 evidence missing`);
  assert.ok(source.includes("rainSpreadMm:Number((evidence?.spread||0).toFixed(1))"),`${label}: rain spread evidence missing`);
  assert.ok(source.includes("snowSpreadCm:Number((evidence?.spread||0).toFixed(1))"),`${label}: snow spread evidence missing`);
  assert.ok(source.includes("gustSpreadKmh:Number((evidence?.spread||0).toFixed(0))"),`${label}: wind spread evidence missing`);
  assert.ok(!source.includes('metricCandidates=[]'),`${label}: obsolete highest-mean evidence selector still present`);
  assert.ok(source.includes("rucEvidence=[null,null,null,null]"),`${label}: RUC level evidence missing`);
  assert.ok(source.includes("if(evidence&&number(rapid[index])>number(base[index]))")||source.includes("if(evidence&&number(rapid[index])>number(calibrated[index]))"),`${label}: RUC may not overwrite evidence unless it drives the selected I-level`);
  assert.ok(source.includes("metrics.evidenceSource='ICON-D2-RUC'")||source.includes("'ICON-D2-RUC + RUC-EPS'"),`${label}: RUC evidence source missing`);
  assert.ok(source.includes("rain:{unit:'mm',windows:[1,6,12,24],levels:[{intensity:1,values:{1:15,6:20,12:25,24:30}},{intensity:2,values:{1:15,6:20,12:25,24:30}},{intensity:3,values:{1:25,6:35,12:40,24:50}},{intensity:4,values:{1:40,6:60,12:70,24:80}}]}"),`${label}: rain I1-I4 threshold contract changed unexpectedly`);
}

assert.ok(areas.includes('return extremeThresholdMetricsForSignal(data.thresholds,signal,intensity,probability)'),'Contour metadata must call the same actual level resolver as hit targets.');
assert.ok(signals.includes("signal.hazard==='rain'||signal.hazard==='snow'")&&signals.includes('evidencePositiveHours(metrics[`${kind}${levelKey}WindowHours`])'),'Rain and snow thresholds must use evidence of the selected contour intensity.');
for(const token of ["metrics.rainMm=levelEvidence(kind,'Mean','rainMm')","metrics.snowCm=levelEvidence(kind,'Mean','snowCm')","metrics.gustKmh=levelEvidence('wind','Mean','gustKmh')"])
 assert.ok(signals.includes(token),`Selected-level model evidence missing in shared resolver: ${token}`);
assert.ok(signals.includes('metrics:extremeThresholdMetricsForSignal(thresholds,signal,intensity,probability)'),'Resolved hit-target intensity and metrics must stay bound together.');
assert.ok(panel.includes("function evidenceSourceLabel"),'UI evidence-source label missing.');
assert.ok(panel.includes('EPS-Streuung Akkumulation'),'Rain EPS spread must be visible in detail.');
assert.ok(panel.includes('Eintrittswahrscheinlichkeit'),'I/P relationship must be explicit in detail.');
assert.ok(panel.includes("`${signal.probability} % (${signal.probabilityBand}) für ≥ I${signal.intensity}`"),'Probability must explicitly refer to the displayed I-level.');


// Runtime regression for the screenshot class: the I-level probability may be driven by a
// different accumulation window than the largest mean. The displayed threshold and mean
// must use the probability-driving window, not the numerically largest accumulation.
let runtime=fs.readFileSync('worker/metar-proxy.js','utf8').replace(/export default\s*\{/,'const __workerDefault={').replace(/^export \{[^\n]+\};?$/gm,'');
const context=vm.createContext({console,URL,URLSearchParams,Headers,Request,Response,AbortController,DOMException,TextDecoder,TextEncoder,DataView,Uint8Array,ArrayBuffer,crypto,setTimeout,clearTimeout,fetch:async()=>new Response('{}',{status:200})});
vm.runInContext(runtime,context,{timeout:5000,filename:'worker/metar-proxy.js'});
context.__ensemble={hourly:{precipitation:[14,3,0,0,0,0],precipitation_spread:[5,0,0,0,0,0]}};
context.__rain=vm.runInContext("dachExtremeAttachThresholdEvidence(dachExtremeRain(__ensemble,0,6,1900),'rain')",context,{timeout:1000});
assert.equal(context.__rain.signal.intensity,2,'Synthetic rain case must resolve to I2: 15 mm/h is DWD level 2.');
assert.equal(context.__rain.signal.metrics.windowHours,1,'Displayed rain window must be the probability-driving 1-h window.');
assert.equal(context.__rain.signal.metrics.thresholdWindowHours,1,'Threshold window must match the evidence window.');
assert.equal(context.__rain.signal.metrics.thresholdMm,15,'I2 threshold must match the selected 1-h window.');
assert.equal(context.__rain.signal.metrics.rainMm,14,'Displayed EPS mean must come from the same evidence window.');
assert.equal(context.__rain.signal.metrics.rainSpreadMm,5,'Displayed EPS spread must come from the same evidence window.');

console.log('Extreme-weather threshold/evidence consistency regression passed.');
