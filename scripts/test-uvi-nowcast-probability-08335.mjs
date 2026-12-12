import {readAppFeatureSources} from './lib/appFeatureSources.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {inlineSunshineDurationContract} from './sunshine-duration-regression-helper.mjs';
import {inlineUtciRegressionStub} from './utci-regression-helper.mjs';
import {buildSync} from 'esbuild';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const formatSource=fs.readFileSync(path.join(root,'src','format.ts'),'utf8');
const fusionSource=fs.readFileSync(path.join(root,'src','forecastFusion.ts'),'utf8');
const appSource=readAppFeatureSources();
const waterSource=fs.readFileSync(path.join(root,'src','WaterSportsPanel.tsx'),'utf8');

assert.ok(formatSource.includes('export function formatUvi(value:number)'), 'zentrale ganzzahlige UVI-Formatierung fehlt');
for(const token of [
 "formatUvi(actualCurrentUv)",
 "formatUvi(maxUv)",
 "formatUvi(maxUvi)",
 "formatUvi(currentHour.uvIndex)"
])assert.ok(appSource.includes(token),`App-weite UVI-Rundung fehlt: ${token}`);
for(const token of ['formatUvi(point.uv)','formatUvi(currentHour.uvIndex)'])assert.ok(waterSource.includes(token),`Wasserwetter-UVI-Rundung fehlt: ${token}`);
assert.ok(appSource.includes('uvClassification=classifyUvIndex(roundedCurrentUv)'), 'UVI-Zahl und Gefahrenstufe müssen denselben gerundeten Wert verwenden');
assert.ok(!/UVI[^\n]{0,100}formatDecimal\([^\n]*(?:uv|Uv)/.test(appSource), 'UVI wird in App.tsx noch dezimal formatiert');
assert.ok(!/UVI[^\n]{0,100}formatNumber\([^\n]*uv/.test(waterSource), 'UVI wird im Wasserwetter noch dezimal formatiert');

assert.ok(fusionSource.includes('export function dryRadarNowcastProbability'), 'gemeinsame trockene Nowcast-Wahrscheinlichkeitsfunktion fehlt');
assert.ok(fusionSource.includes('dryBlend=dryRadarNowcastProbability(hour.probability,radar'), 'Stundenprognose nutzt nicht die gemeinsame trockene Nowcast-Wahrscheinlichkeit');
assert.ok(appSource.includes('dryRadarNowcastProbability(modelProbability,radar,0,model.probabilityWindow)'), 'Karte „Aktuelle Niederschlagswahrscheinlichkeit“ nutzt nicht die gemeinsame trockene Nowcast-Wahrscheinlichkeit');
assert.ok(appSource.includes("radarFinding=dryBlend?' · Radarbefund: kein Niederschlag am Standort':nearbyOnly?' · Radarbefund: Echo nur im Umfeld, kein direkter Standorttreffer':''"), 'Quellenhinweis kennzeichnet den niederschlagsfreien Radarbefund nicht');

const require=createRequire(import.meta.url);
const ts=require('typescript-strada');
function compile(source,fileName,replacements=[]){let executable=source;for(const[from,to]of replacements)executable=executable.replace(from,to);const result=ts.transpileModule(executable,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true,fileName});const diagnostics=(result.diagnostics||[]).filter(item=>item.category===ts.DiagnosticCategory.Error);assert.equal(diagnostics.length,0,diagnostics.map(item=>ts.flattenDiagnosticMessageText(item.messageText,' ')).join('\n'));const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mid-08335-')),modulePath=path.join(dir,fileName.replace(/\.tsx?$/,'.cjs'));fs.writeFileSync(modulePath,result.outputText);return{module:require(modulePath),dir}}

const formatCompiled=compile(formatSource,'format.ts');
try{
 assert.equal(formatCompiled.module.formatUvi(6.4),'6');
 assert.equal(formatCompiled.module.formatUvi(6.5),'7');
 assert.equal(formatCompiled.module.formatUvi(-.2),'0');
 assert.equal(formatCompiled.module.formatUvi(Number.NaN),'–');
}finally{fs.rmSync(formatCompiled.dir,{recursive:true,force:true})}

const fusionCompiled=compile(inlineUtciRegressionStub(inlineSunshineDurationContract(fusionSource)),'forecastFusion.ts',[
 ["import {fetchWorkerJson} from './workerClient';","const fetchWorkerJson=async()=>{throw new Error('not used in regression')};"],
 ["import {reconcileForecastPrecipitation} from './precipitation';","const reconcileForecastPrecipitation=input=>({precipitation:Math.max(0,Number(input.precipitation)||0),rain:Math.max(0,Number(input.rain)||0),showers:Math.max(0,Number(input.showers)||0),snowfall:Math.max(0,Number(input.snowfall)||0),probability:Math.max(0,Math.min(100,Number(input.probability)||0)),code:Math.round(Number(input.code)||0),traceSuppressed:false});"],
 ["import {precipitationPresentationHours} from './precipitationIntervals';","const precipitationPresentationHours=hours=>hours;"],
 ["import {readStoredJsonCache,writeStoredJsonCache} from './cachePolicy';","const readStoredJsonCache=()=>undefined;const writeStoredJsonCache=()=>false;"],
 ["import type {Day,Hour,RadarNowcast,ThunderstormNowcast} from './weather';",'']
]);
try{
 const origin=Date.UTC(2026,11,12,12),window={startEpoch:origin,endEpoch:origin+15*60000};
 const dryMedium={source:'dwd',coverage:true,quality:'medium',radarProbability:0,currentRate:0,peakRate:0,observedAt:new Date(origin).toISOString(),nowcastSeries:[1,2,3].map(slot=>({time:new Date(origin+slot*300000).toISOString(),future:true,rate:0,amountMm:0,hitClass:'dry'}))};
 const blend=fusionCompiled.module.dryRadarNowcastProbability(12,dryMedium,0,window);
 assert.ok(blend,'mittleres trockenes Radar muss einen Blend liefern');
 assert.equal(blend.radarWeight,.82);
 assert.ok(Math.abs(blend.probability-2.16)<.001,`unerwartete trockene Wahrscheinlichkeit: ${blend.probability}`);
 const dryHigh=fusionCompiled.module.dryRadarNowcastProbability(20,{...dryMedium,quality:'high'},0,window);
 assert.equal(dryHigh.radarWeight,.94);
 assert.ok(dryHigh.probability<=1.21);
 const approaching=fusionCompiled.module.dryRadarNowcastProbability(12,{...dryMedium,arrivalMinutes:30},0,window);
 assert.equal(approaching,null,'belastbare Radarankunft darf nicht als niederschlagsfreier Radarbefund unterdrückt werden');

 // Keep invalid-aggregate tests independent of the missing-window rejection.
 const dry=(probability,radar,lead)=>fusionCompiled.module.dryRadarNowcastProbability(probability,radar,lead,window);
 assert.equal(fusionCompiled.module.dryRadarNowcastProbability(40,dryMedium,0),null,'missing target interval is not a dry signal');
 assert.equal(dry(40,{...dryMedium,nowcastSeries:[dryMedium.nowcastSeries[1]]},0),null,'partial native coverage must preserve the model');
 for(const invalid of [null,undefined,false,true,'0','',[],{},NaN,Infinity,-Infinity,-1]){
  for(const field of ['radarProbability','currentRate','peakRate'])assert.equal(dry(40,{...dryMedium,[field]:invalid},0),null,`invalid ${field} must not imply dryness`);
  assert.equal(dry(invalid,dryMedium,0),null);
  if(invalid!==undefined)assert.equal(dry(40,{...dryMedium,arrivalMinutes:invalid},0),null);
 }
 assert.equal(dry(40,{...dryMedium,radarProbability:101},0),null);
 assert.equal(dry(101,dryMedium,0),null);
 for(const coverage of [undefined,null,false,1,'true'])assert.equal(dry(40,{...dryMedium,coverage},0),null);
 assert.equal(dry(40,{...dryMedium,currentRate:.01,peakRate:2},0),null);
 assert.equal(dry(40,{...dryMedium,currentRate:2,peakRate:.01},0),null);
 assert.equal(dry(40,dryMedium,NaN),null);
 assert.ok(dry(40,dryMedium,0));
}finally{fs.rmSync(fusionCompiled.dir,{recursive:true,force:true})}

const weatherSource=fs.readFileSync(path.join(root,'src','weather.ts'),'utf8');
const fragmentSource=fs.readFileSync(path.join(root,'src','weather-src','10-observations-specialized.tsfrag'),'utf8');
const rawNormaliser=weatherSource.match(/function normaliseRadarNowcast[\s\S]*?\n\}/)?.[0];
assert.ok(rawNormaliser&&fragmentSource.includes(rawNormaliser),'canonical aggregate and fragment must agree');
const rawCompiled=compile('export '+rawNormaliser,'raw-radar.ts');
try{
 const normalise=rawCompiled.module.normaliseRadarNowcast;
 const raw={source:'dwd',coverage:true,quality:'high',radarProbability:0,currentRate:0,peakRate:0,arrivalMinutes:0,endMinutes:0};
 assert.deepEqual(normalise(raw),raw);
 for(const invalid of [null,undefined,false,true,'0','',[],{},NaN,Infinity,-Infinity,-1,101])assert.equal(normalise({...raw,radarProbability:invalid}),null);
 for(const invalid of [null,undefined,false,true,'0','',[],{},NaN,Infinity,-Infinity,-1])for(const field of ['currentRate','peakRate','arrivalMinutes','endMinutes']){
  const value=normalise({...raw,[field]:invalid});assert.equal(value[field],undefined,`invalid ${field} must stay missing`);
 }
 for(const field of ['currentRate','peakRate','arrivalMinutes','endMinutes'])assert.equal(normalise({...raw,[field]:2.5})[field],2.5);
 assert.equal(normalise({...raw,radarProbability:100}).radarProbability,100);
}finally{fs.rmSync(rawCompiled.dir,{recursive:true,force:true})}


// Execute the actual current-tile consumer and its real scientific/formatting
// dependencies. A fallback after a rejected dry blend must not reweight PoP.
{
 const ast=ts.createSourceFile('App.tsx',appSource,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const names=['radarClock','radarRateText','radarIntensity','radarSiteThreshold','radarNearbyThreshold','radarSiteSignalDetected','radarNearbySignalDetected','radarSummary','combineRadarAndModel'];
 const functions=names.map(name=>{const matches=ast.statements.filter(node=>ts.isFunctionDeclaration(node)&&node.name?.text===name);assert.equal(matches.length,1,`exact original function ${name}`);return matches[0].getText(ast)}).join('\n');
 const built=buildSync({stdin:{contents:`import {dryRadarNowcastProbability,dwdRadarWindowIsLocallyDry} from './src/forecastFusion';import {formatInZone} from './src/ForecastDisplayPrimitives';import {formatDecimalFixed} from './src/format';import {precipitationIntensityDescriptor} from './src/precipitation';\n${functions}\nexport {combineRadarAndModel};`,resolveDir:root,loader:'tsx'},bundle:true,platform:'node',format:'cjs',write:false,define:{'import.meta.env':'{}'},loader:{'.css':'empty'},logLevel:'silent'});
 const module={exports:{}};new Function('require','module','exports',built.outputFiles[0].text)(require,module,module.exports);
 const combine=module.exports.combineRadarAndModel,originalNow=Date.now,origin=Date.UTC(2026,11,12,12),window={startEpoch:origin,endEpoch:origin+900000};
 const model={probability:80,summary:'Kanonische Prognose',source:'15-Minuten-Kurzfristfusion',continuation:'Später weitere Phasen.',probabilityWindow:window};
 const frames=[1,2,3].map(slot=>({time:new Date(origin+slot*300000).toISOString(),intervalStartAt:new Date(origin+(slot-1)*300000).toISOString(),intervalEndAt:new Date(origin+slot*300000).toISOString(),future:true,rate:0,amountMm:0,nearbyRate:0,hitClass:'dry'}));
 const radar={source:'dwd',provider:'DWD RV',quality:'high',coverage:true,currentRate:0,peakRate:0,radarProbability:0,observedAt:new Date(origin).toISOString(),nowcastSeries:frames};
 Date.now=()=>origin;
 try{
  for(const nowcastSeries of [undefined,[],[frames[1]],frames.map(frame=>({...frame,rate:null}))]){
   const result=combine(model,{...radar,nowcastSeries},false,'','Europe/Berlin');
   assert.equal(result.probability,80);assert.equal(result.summary,model.summary);assert.equal(result.continuation,model.continuation);assert.deepEqual(result.probabilityWindow,window);
   assert.ok(result.source.includes('nicht auswertbar'));assert.ok(!result.source.includes('Radarbefund: kein Niederschlag'));
  }
  const complete=combine(model,radar,false,'','Europe/Berlin');
  assert.equal(complete.probability,5,'qualified complete dry evidence retains previous weighting');assert.deepEqual(complete.probabilityWindow,window,'successful radar summary must retain the actual probability window');
  const withoutWindow={...model};delete withoutWindow.probabilityWindow;
  assert.equal(combine(withoutWindow,radar,false,'','Europe/Berlin').probability,80);
  const nearbyFrames=frames.map(frame=>({...frame,nearbyRate:.3,hitClass:'nearby'}));
  assert.equal(combine(model,{...radar,nowcastSeries:[nearbyFrames[1]]},false,'','Europe/Berlin').probability,80,'partial nearby evidence must not lower the canonical probability in the tile');
  assert.ok(combine(model,{...radar,nowcastSeries:nearbyFrames},false,'','Europe/Berlin').probability<80,'complete locally dry nearby window retains its original branch');
 }finally{Date.now=originalNow}
}

console.log('UVI, original-slot radar evidence and actual current precipitation consumer verified.');
