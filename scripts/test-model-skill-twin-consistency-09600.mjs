import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8');
const [family,twin,app,weatherSrc,weather,fusion,worker,panel,pkgText,baselineText]=await Promise.all([
 read('src/modelFamilyContract.ts'),read('src/forecastVerification.ts'),read('src/App.tsx'),read('src/weather-src/00-types-models-search.tsfrag'),read('src/weather.ts'),read('src/forecastFusion.ts'),read('worker/metar-proxy.js'),read('src/EnsemblePanel.tsx'),read('package.json'),read('MID_BASELINE.json')
]);
const pkg=JSON.parse(pkgText),baseline=JSON.parse(baselineText),test='scripts/test-model-skill-twin-consistency-09600.mjs';
assert.equal(pkg.version,baseline.releaseVersion);
assert.ok(baseline.requiredRegressionTests.includes(test)&&baseline.regressionTests.includes(test),'P0-P2-Test muss verpflichtend sein.');

// P0: abgeleitete Kontrollprodukte lernen niemals als unabhängige Modelle.
for(const id of ['mid_best_match_quality','mid_best_match_quality_model'])assert.ok(family.includes(`'${id}'`),`Kontroll-ID fehlt: ${id}`);
assert.ok(family.includes("!['anchor','derived','postprocessing','diagnostic'].includes"),'Consensus-Rollen werden nicht vom Lernen getrennt.');
assert.match(app,/mid_best_match_quality'.*consensusRole:'derived'/s);
assert.match(app,/mid_best_match_quality_model'.*consensusRole:'derived'/s);
assert.ok(twin.includes('modelPredictionIsLearnable')&&twin.includes('normalizedPredictionForLearning'),'Wetterzwilling muss Lernkandidaten über den gemeinsamen Familienvertrag normalisieren.');

// P0: tägliches Niederschlagsereignis statt Stunden-Max-PoP.
for(const token of ['canonicalDailyWetProbability','dailyWetProbabilityFromHours',"'daily-wet-derived'",'probabilityKind'])assert.ok(weather.includes(token)||twin.includes(token),`Tages-PoP-Vertrag fehlt: ${token}`);
assert.ok(fusion.includes('probability:day.probability')&&fusion.includes('probabilitySource:day.probabilitySource'),'Forecast-Fusion darf die kanonische Tages-PoP nicht durch precipitation_probability_max ersetzen.');
assert.ok(!fusion.includes('probability=Number(fused.probability)'),'Nicht mehr verwendete Fusions-Max-PoP darf den TypeScript-Pfad nicht belasten.');
assert.ok(!twin.includes('referenceValue('),'Wetterzwilling darf keinen undefinierten Alt-Helfer für Referenzwerte enthalten.');
assert.ok(twin.includes("['spread-estimate','hourly-max']"),'Nicht vergleichbare Wahrscheinlichkeiten dürfen nicht in denselben Brier-Score eingehen.');

// P1: stabile Modellidentität, Gruppenbudget und eindeutige Zieltage.
for(const token of ['stableModelIdentity','independenceGroup','ecmwf-aifs','ecmwf-ifs','noaa-ai','noaa-gfs'])assert.ok(family.includes(token),`Modellfamilienvertrag fehlt: ${token}`);
for(const token of ['dates:new Map<string','dayErrors','distributeGroupBudget','independenceGroup:identity.independenceGroup','new Set(weighted.map(row=>row.independenceGroup)).size<2','dayGroups=new Map<string','byDay=new Map<string'])assert.ok(twin.includes(token),`Effective-sample/group-budget Vertrag fehlt: ${token}`);
assert.ok(twin.includes('groups=new Map<string,ForecastPrediction[]>()'),'Equal-weighted Kontrollmittel muss Unabhängigkeitsgruppen gleich gewichten.');
assert.ok(twin.includes('validation.days<6'),'Adaptive Gewichte müssen nach eindeutigen Kontrolltagen freigeschaltet werden.');

// P1/P2: horizonweise Variantenwahl, tatsächliche Lauf-Frische, parameterspezifische Gewichte.
assert.ok(weatherSrc.includes("return{id:model.id,label:model.label,kind:'ensemble',metaIds:[model.metaId]"),'Run-Metadaten müssen dem konkreten Modell statt nur der Meta-ID zugeordnet werden.');
for(const token of ['effectiveModelFreshness','representativeResultsForDate',"parameter:EnsembleWeightParameter='general'",'variantSelectionScore','groupDivisor=Math.max(1,groupCounts.get(r.model.independenceGroup)'])assert.ok(weather.includes(token),`Ensemblegewichtung fehlt: ${token}`);
assert.ok(weather.includes("const ENSEMBLE_CACHE_PREFIX='mid:ensemble:v20:'")&&weather.includes("const EVENT_ENSEMBLE_CACHE_PREFIX='mid:event-ensemble:v6:'"),'Ensemble-Caches wurden nach Gewichtsänderung nicht invalidiert.');
for(const token of ['forecastFusionFreshness','runFreshness','freshnessRows=await mapConcurrent(successful,6,','const families=new Map()','budget=Math.max(...representatives.map(row=>row.weight))'])assert.ok(worker.includes(token),`Deterministische Fusions-Frische/Familienbudget fehlt: ${token}`);
assert.ok(fusion.includes("const CACHE_PREFIX='mid:forecast-fusion:v11:'"),'Forecast-Fusion-Cache wurde nicht invalidiert.');

// MeteoSwiss horizonrichtig.
assert.match(worker,/id:'meteoswiss_icon_ch1'.*maxDays:1\.4/s);assert.match(worker,/id:'meteoswiss_icon_ch2'.*maxDays:5/s);
assert.match(weatherSrc,/id:'meteoswiss_icon_ch1_ensemble'.*maxDays:1\.4/s);assert.match(weatherSrc,/id:'meteoswiss_icon_ch2_ensemble'.*maxDays:5/s);
assert.match(weatherSrc,/id:'meteoswiss_icon_ch2_ensemble_mean'.*maxDays:5/s);

// P2: Mean/Spread bleibt Schätzung und kann native Member-PoP nicht imitieren.
for(const token of ["probabilityQuality?:'native-members'|'estimated-spread'","precipitationProbabilityQuality?:'native-members'|'estimated-spread'","memberCount:rows.length","nativeRainProbabilityVals","probabilityValues=nativeRainProbabilityVals,"])assert.ok(weather.includes(token),`Mean/Spread-Trennung fehlt: ${token}`);
assert.ok(panel.includes('keine native Member-PoP'),'UI muss geschätzte Spread-PoP transparent kennzeichnen.');
console.log(`MID v${pkg.version}: P0-P2 Model-Skill-, Wetterzwilling-, PoP-, Familien-, Frische- und Mean/Spread-Vertrag geprüft.`);

// Exercise the real scoring, family identity, regularization and prediction chain.
// Adding an identical related variant must not increase the family's total budget.
const {createRequire}=await import('node:module'),ts=createRequire(import.meta.url)('typescript-strada');
const learningSources=await Promise.all(['src/modelFamilyContract.ts','src/twinProbabilityValidity.ts','src/twinObservationEvidence.ts','src/forecastVerification.ts'].map(read));
const learningJs=learningSources.map(text=>ts.transpileModule(text.replace(/^import .*;\n/gm,'').replace(/\bexport /g,''),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText).join('\n');
const learning=new Function('DWD_PRECIPITATION_PROBABILITY_THRESHOLD_MM',learningJs+'\nreturn {regularizedWeights,weightedPrediction,normalizedPredictionForLearning,distributeGroupBudget};')(.2);
const parameters=['temperature','precipitation','probability','gust','sunshine'];
const reference={max:10,min:0,precipitation:0,gust:20,sunshineDuration:3600};
const prediction=(id,error)=>({id,label:id,consensusRole:'independent',max:10+error,min:error,precipitation:error,probability:error?80:0,probabilityKind:'daily-wet-native',gust:20+error*10,sunshineDuration:3600+error*3600});
const evaluations=variants=>Array.from({length:12},(_,i)=>({date:'2026-12-'+String(i+1).padStart(2,'0'),horizon:24,regime:'wechselhaft',reference,capture:{predictions:[prediction('ecmwf_ifs',0),...(variants?[prediction('ecmwf_aifs',0)]:[]),prediction('gfs',4),prediction('icon_d2',4)]}}));
const weights=rows=>learning.regularizedWeights(rows,'wechselhaft',24),single=weights(evaluations(false)),multiple=weights(evaluations(true));
const value=(row,parameter)=>parameter?row.parameterWeights[parameter]:row.weight;
const groups=(rows,parameter)=>new Map([...new Set(rows.map(row=>row.independenceGroup))].map(group=>[group,rows.filter(row=>row.independenceGroup===group).reduce((sum,row)=>sum+value(row,parameter),0)]));
const close=(a,b,message)=>assert.ok(Math.abs(a-b)<1e-8,message+`: ${a} vs ${b}`);
for(const parameter of [undefined,...parameters]){
 const a=groups(single,parameter),b=groups(multiple,parameter);
 for(const [group,total] of a)close(total,b.get(group),`${parameter??'general'} family budget changed with identical variant ${group}`);
 close([...b.values()].reduce((sum,n)=>sum+n,0),100,'Group budgets must total100%');
 for(const row of multiple){assert.ok(Number.isFinite(value(row,parameter))&&value(row,parameter)>=0);assert.ok(b.get(row.independenceGroup)<=(parameter?row.parameterCaps[parameter]:row.maxWeight)+1e-8,'Cap applies to the whole independence group');}
}
const apply=(rows,w)=>learning.weightedPrediction(rows.map(learning.normalizedPredictionForLearning),w);
const one=apply(evaluations(false)[0].capture.predictions,single),two=apply(evaluations(true)[0].capture.predictions,multiple);
for(const key of ['max','min','gust','precipitation','probability','sunshineDuration'])close(one[key],two[key],`Displayed ${key} changed with identical family variant`);
const twoGroupDays=evaluations(false).slice(0,5).map(row=>({...row,capture:{predictions:row.capture.predictions.filter(p=>p.id!=='icon_d2')}}));
for(const row of weights(twoGroupDays)){
 close(row.maxWeight,50,'Two-group feasible cap');close(row.weight,50,'Two-group total budget');
 for(const parameter of parameters){close(row.parameterCaps[parameter],50,'Feasible parameter cap');close(row.parameterWeights[parameter],50,'Two-group parameter budget');}
}
const duplicatedSparse=twoGroupDays.map(row=>({...row,capture:{predictions:[...row.capture.predictions,prediction('ecmwf_aifs',0)]}}));
const sparseOne=apply(twoGroupDays[0].capture.predictions,weights(twoGroupDays)),sparseTwo=apply(duplicatedSparse[0].capture.predictions,weights(duplicatedSparse));
for(const key of ['max','min','gust','precipitation','probability','sunshineDuration'])close(sparseOne[key],sparseTwo[key],`Sparse displayed ${key} changed with identical variant`);
close(sparseTwo.precipitation,0,'The lower-error intact weather bundle must remain selected');
assert.deepEqual(weights(evaluations(false).slice(0,4)),[],'Fewer than five training days must remain ineligible');
const cut='2026-12-10',before=learning.regularizedWeights(evaluations(true),'wechselhaft',24,cut),future=evaluations(true).map(row=>({...row,date:'2027'+row.date.slice(4),capture:{predictions:row.capture.predictions.map(p=>({...p,max:999,min:900}))}}));
assert.deepEqual(learning.regularizedWeights([...evaluations(true),...future],'wechselhaft',24,cut),before,'Future cases must not affect earlier weights');
const controls=evaluations(true).map(row=>({...row,capture:{predictions:[...row.capture.predictions,{...prediction('mid_local_weighted',0),consensusRole:'derived'},{...prediction('mid_best_match_quality',0),consensusRole:'derived'}]}}));
const withoutMetadata=rows=>rows.map(({validationSamples,validationImprovement,...row})=>row);
assert.deepEqual(withoutMetadata(weights(controls)),withoutMetadata(multiple),'Derived controls cannot acquire independent weight');
let boundaryCases=0;
for(const count of [2,3,4,8])for(const cap of [48,50,56,65,100])for(const reverse of [false,true]){
 const rows=Array.from({length:count},(_,i)=>({independenceGroup:'group'+i,raw:i===0?100:1+i,weight:0}));if(reverse)rows.reverse();
 const effective=learning.distributeGroupBudget(rows,row=>row.raw,(row,w)=>{row.weight=w},cap);
 close(rows.reduce((sum,row)=>sum+row.weight,0),100,'Boundary budgets total');
 close(effective,Math.max(cap,100/count),'Attainable boundary cap');
 assert.ok(rows.every(row=>Number.isFinite(row.weight)&&row.weight>=0&&row.weight<=effective+1e-8));
 const ordered=[...rows].sort((a,b)=>a.raw-b.raw);assert.ok(ordered.every((row,i)=>i===0||row.weight+1e-8>=ordered[i-1].weight),'Greater skill cannot receive less group weight');boundaryCases++;
}
const sparse=[{independenceGroup:'absent',raw:NaN,weight:999},{independenceGroup:'a',raw:2,weight:0},{independenceGroup:'b',raw:1,weight:0}];
learning.distributeGroupBudget(sparse,row=>row.raw,(row,w)=>{row.weight=w},48);
assert.deepEqual(sparse.map(row=>row.weight),[0,50,50],'Invalid evidence has no budget and cannot dilute the feasible cap');
console.log('Group-cap boundary cases:',boundaryCases);
console.log('Real local weighting: capped group budgets, all five parameters, prediction invariance, feasible sparse caps, chronology and control exclusion verified.');
