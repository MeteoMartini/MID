import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8');
const [worker,fusion,app,twin,diagnostics,eventEngine,pkgText,baselineText]=await Promise.all(['worker-src/00-core-observations.js','src/forecastFusion.ts','src/App.tsx','src/forecastVerification.ts','src/ForecastSourceDiagnostics.tsx','src/eventWeatherEngine.ts','package.json','MID_BASELINE.json'].map(read));
const pkg=JSON.parse(pkgText),baseline=JSON.parse(baselineText),test='scripts/test-forecast-fusion-canonical-weighting-09610.mjs';
assert.equal(pkg.version,baseline.releaseVersion);assert.ok(baseline.requiredRegressionTests.includes(test)&&baseline.regressionTests.includes(test));

// Nutzervertrag: eine kanonische, nachvollziehbare Prognose statt widersprüchlicher Teilpfade.
for(const token of ['fusionWeatherRegime','fusionRegionalFactor','fusionRegimeFactor','fusionWeightFactors','horizonFactor','regionalFactor','regimeFactor','freshnessFactor'])assert.ok(worker.includes(token),`Fusionsfaktor fehlt: ${token}`);
assert.ok(worker.includes("version:9")&&worker.includes('weightingByDate'),'Worker muss die Gewichtung tageweise diagnostizieren.');
assert.ok(worker.includes("independenceBudget:'one-budget-per-independence-group'"),'Unabhängigkeitsbudget ist nicht explizit dokumentiert.');
assert.match(worker,/for\(const\[group,items\]of groups\).*groupBudget:budget.*weight:budget\*Math\.max/s,'Varianten derselben Familie müssen ein einziges Gruppenbudget teilen.');
for(const token of ["id:'icon_d2_ruc'","id:'icon_d2'","independenceGroup:'dwd-icon'"])assert.ok(worker.includes(token),`DWD-RUC-Familienvertrag fehlt: ${token}`);
for(const token of ["id:'knmi_harmonie_europe'","id:'knmi_harmonie'","id:'dmi_harmonie'"])assert.match(worker,new RegExp(`${token.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}[^\n]+independenceGroup:'uwc-west-harmonie'`),`UWC-West-HARMONIE muss ein gemeinsames Unabhängigkeitsbudget teilen: ${token}`);
assert.ok(worker.includes("localSkillStage:'weather-twin-on-device'"),'Lokale tatsächliche Prognosegüte muss als eigene nachgelagerte Stufe ausgewiesen sein.');
for(const token of ['regularizedWeights','modelPredictionIsLearnable','validation.days<6','applyLocalTwinHours'])assert.ok(twin.includes(token),`Gütegewichtung fehlt: ${token}`);
assert.ok(fusion.includes("const CACHE_PREFIX='mid:forecast-fusion:v10:'"),'Geänderte Fusionsdiagnose muss den alten Cache invalidieren.');

const order=['applyForecastFusionHours(','applyLocalTwinHours(','finalizeForecastHours(','applyHyperlocalForecastHours(','finalizeForecastMinute15(','reconcileForecastDaysWithHours('].map(token=>app.indexOf(token));
assert.ok(order.every(index=>index>=0)&&order.every((index,i)=>i===0||index>order[i-1]),'Kanonische Fusions-/Nowcast-Reihenfolge wurde verändert.');
for(const token of ['displayHours=finalizedHours.hours','displayMinutes15=useMemo(()=>finalizeForecastMinute15','canonicalHours={displayHours}','hours={displayHours}','minutes15={displayMinutes15}'])assert.ok(app.includes(token),`App-weiter Displayvertrag fehlt: ${token}`);
assert.ok(eventEngine.includes('finalizeForecastHours')&&eventEngine.includes('applyHyperlocalForecastHours'),'Event-Prognosen müssen denselben Finalisierungspfad nutzen.');
for(const token of ['Quellen &amp; Gewichtung','Kanonischer Ablauf','Varianten einer Familie teilen genau ein Budget','Lokaler Lernvergleich · Diagnosegewichte'])assert.ok(diagnostics.includes(token),`Nutzerdiagnose fehlt: ${token}`);
console.log(`MID v${pkg.version}: kanonische P0/P1-Fusion mit Lage-, Horizont-, Regional-, Frische-, Unabhängigkeits- und lokaler Gütestufe geprüft.`);


// ICON alias cutover: exercise the exact source and deployed-mirror helpers.
// These are synthetic response-ownership checks, not provider run/grid proof.
function runIconResponseOwnerChecks(assert,source,mirror){
 const getBlock=s=>s.slice(s.indexOf('function normalizedModelSuffix('),s.indexOf('async function fetchForecastFusionModels('));
 assert.equal(getBlock(source),getBlock(mirror),'worker parser mirror mismatch');
 const fields=s=>s.split('\n').filter(line=>line.startsWith('const FORECAST_FUSION_HOURLY=')||line.startsWith('const FORECAST_FUSION_DAILY=')).join('\n');
 assert.equal(fields(source),fields(mirror));
 const helpers=getBlock(source).split('function parseForecastFusionModelPayload(')[0];
 const {dwdIconFusionResponseOwner:resolve,forecastFusionOwnedSeriesEntry:entry}=new Function(fields(source)+'\n'+helpers+'\nreturn {dwdIconFusionResponseOwner,forecastFusionOwnedSeriesEntry};')();
 const groups=[
  {id:'icon_d2',apiIds:['icon_d2','dwd_icon_d2'],native:'dwd_icon_d2_native',aliases:['icon_d2','dwd_icon_d2']},
  {id:'icon_eu',apiIds:['icon_eu','dwd_icon_eu'],native:'dwd_icon_eu_native',aliases:['icon_eu','dwd_icon_eu']},
  {id:'icon_global',apiIds:['icon_global','dwd_icon'],native:'dwd_icon_global_native',aliases:['icon_global','dwd_icon','dwd_icon_global']}
 ];
 let scenarios=0;
 for(const model of groups)for(const requested of model.apiIds){
  for(const suffix of model.aliases){
   const h={['temperature_2m_'+suffix]:[0,null],['precipitation_'+suffix]:[0,5]},d={['temperature_2m_max_'+suffix]:[3]};
   const owner=resolve(h,d,model,requested);assert.equal(owner.suffix,suffix);
   assert.deepEqual(entry(h,'temperature_2m',owner).values,[0,null]);assert.deepEqual(entry(h,'precipitation',owner).values,[0,5]);
   assert.equal(entry(h,'visibility',owner),undefined);
   assert.equal(resolve({...h,['precipitation_'+model.native]:[0]},d,model,requested).suffix,undefined);
   scenarios++;
   for(const other of model.aliases.filter(x=>x!==suffix)){
    assert.equal(resolve(h,{...d,['wind_speed_10m_max_'+other]:[4]},model,requested).suffix,undefined);scenarios++;
   }
   for(const fake of ['other_'+suffix,suffix.split('_').at(-1),'unrelated_'+model.id]){
    assert.equal(resolve({['temperature_2m_'+fake]:[99]}, {},model,requested).suffix,undefined);
    assert.equal(resolve({...h,['wind_gusts_10m_'+fake]:[99]},d,model,requested).suffix,undefined);
    scenarios+=2;
   }
   const foreign=groups.find(g=>g.id!==model.id).aliases[0];
   assert.equal(resolve({...h,['temperature_2m_'+foreign]:[-80]},d,model,requested).suffix,suffix);scenarios++;
   assert.equal(resolve({temperature_2m:[0],['precipitation_'+suffix]:[null]},d,model,requested).suffix,suffix);
   assert.equal(entry({temperature_2m:[0]},'temperature_2m',owner),undefined);scenarios++;
  }
  assert.equal(resolve({['temperature_2m_'+model.native]:[0]}, {},model,requested).suffix,undefined);
  assert.equal(resolve({temperature_2m:[0]}, {},model,requested).suffix,undefined);
  assert.equal(resolve({['temperature_2m_'+model.aliases[0]]:[0]}, {},model,model.native).suffix,undefined);
  scenarios+=3;
 }
 assert.equal(resolve({}, {},{id:'ecmwf_ifs'},'ecmwf_ifs'),undefined);
 assert.ok(getBlock(source).includes('owner=suffixed?dwdIconFusionResponseOwner(hourly,daily,model,apiId):undefined'));
 assert.ok(getBlock(source).includes('owner?forecastFusionOwnedSeriesEntry(section,variable,owner):forecastModelSeriesEntry'));
 assert.ok(getBlock(source).includes('if(owner?.reason)return{...model,apiId,successful:false'));
 return scenarios;
}
const [rootWorker,deployedWorker]=await Promise.all([read('worker.js'),read('worker/metar-proxy.js')]);
assert.equal(rootWorker,deployedWorker,'generated worker entrypoints must be byte-identical');
const iconOwnershipCases=runIconResponseOwnerChecks(assert,worker,deployedWorker);
console.log('ICON response ownership synthetic scenarios:',iconOwnershipCases);
