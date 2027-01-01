import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';

const precipitationSource=readFileSync(new URL('../src/precipitation.ts',import.meta.url),'utf8');
const appSource=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const pollenSource=readFileSync(new URL('../src/PollenForecast.tsx',import.meta.url),'utf8');
const radarWorker=readFileSync(new URL('../worker-src/10-radar-nowcast.js',import.meta.url),'utf8');
const workerCore=readFileSync(new URL('../worker-src/00-core-observations.js',import.meta.url),'utf8');
const forecastFusionSource=readFileSync(new URL('../src/forecastFusion.ts',import.meta.url),'utf8');
const shortTermSource=readFileSync(new URL('../src/ShortTermForecast.tsx',import.meta.url),'utf8');
const anchorSource=readFileSync(new URL('../src/forecastLocalAnchor.ts',import.meta.url),'utf8');
const observedWeatherSource=readFileSync(new URL('../src/observationPresentWeather.ts',import.meta.url),'utf8');
const weatherSource=readFileSync(new URL('../src/weather.ts',import.meta.url),'utf8');

assert.ok(precipitationSource.includes('precipitationSampleIntervalSeconds(h)/3600'),'Sprühregen-Plausibilität muss die tatsächliche Intervalllänge berücksichtigen.');
assert.ok(precipitationSource.includes("rate<=.5&&showerRate<.08"),'Sprühregen darf nur bei schwachem stratiformem Niederschlag bestehen bleiben.');
assert.ok(appSource.includes('canonicalPrecipitationTimeline(minutes,hours,now,24)'),'Aktuell und 24-h-Profil brauchen denselben 24-h-Niederschlagshorizont.');

const begin=appSource.indexOf('function precipitationNowSummary('),end=appSource.indexOf('\n}',begin);
assert.ok(begin>=0&&end>begin,'Actual precipitation status function must be present');
const executable=appSource.slice(begin,end+2)+'\nglobalThis.__midPrecipNow=precipitationNowSummary;';
const {transformSync}=await import('esbuild'),vm=await import('node:vm');
const context={canonicalPrecipitationTimeline:()=>({slots:[],periods:[],source:'15-min'}),currentIndex:()=>0,precipitationBeyondTwoHours:()=>''};
vm.runInNewContext(transformSync(executable,{loader:'ts',format:'iife',target:'es2022'}).code,context);
const getPrecip=context.__midPrecipNow;
const empty=getPrecip([],[]);
assert.equal(empty.probability,null,'Absent precipitation timeline must not display 0%.');
assert.equal(empty.probabilityWindow,undefined,'missing forecast slots must not invent a reference interval');
assert.match(empty.summary,/nicht auswertbar/);
const now=Date.now(),slot=(probability)=>({startEpoch:now-60000,endEpoch:now+60000,sample:{probability}});
context.canonicalPrecipitationTimeline=()=>({slots:[slot(null)],periods:[],source:'15-min'});
const missing=getPrecip([],[]);
assert.equal(missing.probability,null,'Missing precipitation probability in an existing interval is unknown, not zero.');
context.canonicalPrecipitationTimeline=()=>({slots:[slot(null),{startEpoch:now+15*60000,endEpoch:now+30*60000,sample:{probability:4}}],periods:[],source:'15-min'});
assert.equal(getPrecip([],[]).probability,null,'Low risk in another hour must never make a missing current hour appear 0% dry.');
context.canonicalPrecipitationTimeline=()=>({slots:[slot(0)],periods:[],source:'15-min'});
const realZero=getPrecip([],[]);
assert.equal(realZero.probability,0,'A genuine zero probability must stay zero.');
assert.equal(realZero.probabilityWindow.startEpoch,slot(0).startEpoch,'visible PoP time window must use the exact nearest canonical slot start');
assert.equal(realZero.probabilityWindow.endEpoch,slot(0).endEpoch,'visible PoP time window must use exact canonical slot end');
assert.ok(appSource.includes('Modellfenster ${localTimeLabel(precipNow.probabilityWindow.startEpoch,timezone)}–${localTimeLabel(precipNow.probabilityWindow.endEpoch,timezone)}'),'current nowcard must expose its actual reference interval on the first information level');
assert.ok(appSource.includes("precipNow.source.startsWith('Radar- und Modellabgleich')"),'radar assimilation must be explicitly distinguished from raw model interval');
for(const genuine of [1,4,5,9,100]){
 context.canonicalPrecipitationTimeline=()=>({slots:[slot(genuine)],periods:[],source:'15-min'});
 assert.equal(getPrecip([],[]).probability,genuine,'Original 1–100% precipitation probability must not be flattened to 0%: '+genuine);
}
context.canonicalPrecipitationTimeline=()=>({slots:[slot(87)],periods:[],source:'15-min'});
assert.equal(getPrecip([],[]).probability,87,'Available high probability must remain unchanged.');
assert.ok(appSource.includes("type PrecipNowResult={probability:number|null"),'Missing PoP must propagate into the explicit UI type.');
assert.ok(appSource.includes("probability===null?'–'"),'Current location header must show a missing marker.');
assert.ok(appSource.includes("probability===null?'–'"),'Current rain card must show a missing marker.');
assert.ok(appSource.includes("Modellwahrscheinlichkeit fehlt; kein Prozentwert verfügbar."),'Radar cannot fabricate a combined model probability when model PoP is missing.');

// The original MID rendering predicate must not coerce missing PoP to a dry forecast.
const lowStart=appSource.indexOf('function confirmedLowPrecipitationProbability(');
const lowEnd=appSource.indexOf('\n}',lowStart);
assert.ok(lowStart>=0&&lowEnd>lowStart,'Original explicit dry-classification predicate missing');
const lowCode=appSource.slice(lowStart,lowEnd+2)+'\nglobalThis.__midIsDry=confirmedLowPrecipitationProbability;';
const lowContext={};
vm.runInNewContext(transformSync(lowCode,{loader:'ts',format:'iife',target:'es2022'}).code,lowContext);
const isDry=lowContext.__midIsDry;
for(const invalid of [null,undefined,Number.NaN,Number.POSITIVE_INFINITY,-1,10,100]){
 assert.equal(isDry(invalid),false,'Missing, invalid or non-low PoP cannot show a dry nowcard: '+String(invalid));
}
for(const knownDry of [0,1,9,9.99]){
 assert.equal(isDry(knownDry),true,'Genuine finite low PoP is a permissible dry classification');
}
assert.ok(appSource.includes('dryNow=confirmedLowPrecipitationProbability(probability)&&!radarSignalDetected(radar)'),'CurrentNowcards must not use JS null<10 coercion');
assert.ok(appSource.includes('periods=timeline.periods.filter')&&appSource.includes('last=periods.at(-1)!'),'Fortsetzungstext muss alle relevanten Niederschlagsphasen statt nur der ersten berücksichtigen.');
assert.ok(radarWorker.includes("rateSource:'missing',dataAvailable:false"),'Fehlende DWD-RV-Zeitschritte müssen explizit als Datenlücke erhalten bleiben.');
assert.ok(radarWorker.includes("hitClass:!available?'missing'"),'Radar-Datenlücke darf nicht als trocken klassifiziert werden.');
assert.ok(appSource.includes("DWD-RV-Datenlücke · keine Trockenmeldung")&&appSource.includes('radar-nowcast-missing'),'Die sichtbare Radar-Zeitachse muss Datenlücken von Trockenphasen unterscheiden.');
assert.ok(forecastFusionSource.includes("type RadarFrameEvidenceClass=RadarHitClass|'missing'"),'Fusion braucht einen eigenen Evidence-Typ für Datenlücken.');
assert.ok(forecastFusionSource.includes("availableFrames=frames.filter((_,index)=>classes[index]!=='missing')"),'Fehlende Radarframes dürfen nicht als auswertbare Evidenz zählen.');
assert.ok(forecastFusionSource.includes("dryFrames.length===availableFrames.length"),'Nur tatsächlich ausgewertete trockene Frames dürfen den Modellniederschlag als trocken korrigieren.');
assert.ok(!forecastFusionSource.includes("dryFrames.length===frames.length"),'Datenlücken dürfen den dry-Radar-Pfad niemals auslösen.');
assert.ok(precipitationSource.includes("!input.observed&&stratiformCode(code)")&&precipitationSource.includes("!input.observed&&showerCode(code)"),'Beobachtete Niederschlagsart darf nicht von nachgelagerter Modell-Charakterheuristik überschrieben werden.');
assert.ok(anchorSource.includes("observedPrecipitationCode=trustedPrecipitationPresentWeather")&&anchorSource.includes("precipitationPhenomenonObserved:observedPrecipitationCode!==undefined"),'Frische vertrauenswürdige Stationsmeldungen müssen als Niederschlagsart-Evidenz in den lokalen Prognoseanker eingehen.');
assert.ok(forecastFusionSource.includes("precipitationPhenomenonObserved:observedPrecipitationCode")&&forecastFusionSource.includes("observed:observedPrecipitationCode"),'Kanonische Stunden- und 15-Minuten-Reihen müssen die Beobachtungsherkunft durchreichen.');
assert.ok(shortTermSource.includes("observed:observedPrecipitationCode")&&shortTermSource.includes("precipitationPhenomenonObserved:observedPrecipitationCode"),'Kurzfristdarstellung muss denselben Beobachtungsvertrag verwenden.');
assert.ok(pollenSource.includes("windowDates=[0,1,2].map(")&&pollenSource.includes("forecastDates=windowDates.slice(0,reach)"),'Pollenflug darf gestrige DWD-Zeilen nicht als heutige Prognose verwenden.');
assert.ok(pollenSource.includes("todayDate=allDates.find(date=>date===todayKey)"),'Heute muss kalendarisch bestimmt werden, nicht über den ersten WFS-Datensatz.');
assert.ok(pollenSource.includes("productUpdatedAt")&&workerCore.includes("productUpdatedAt"),'Pollenanzeige muss den DWD-Produktstand statt nur den Abrufzeitpunkt ausweisen können.');
assert.ok(pollenSource.includes("window.setInterval")&&pollenSource.includes("visibilitychange")&&!pollenSource.includes("fetchedRef.done"),'Pollenflug muss nach App-Resume und während langer PWA-Sitzungen neu geladen werden können.');
assert.ok(pollenSource.includes("if(!data)")&&!pollenSource.includes("if(error||!data)"),'Ein temporärer Pollen-Refreshfehler darf einen bereits geladenen Produktstand nicht ausblenden.');
assert.ok(anchorSource.includes("ageMinutes<=40")&&anchorSource.includes("distanceKm<=20"),'Beobachtete Niederschlagsart muss auf den strengen lokalen Kurzfristanker begrenzt bleiben.');
assert.ok(weatherSource.includes("presentWeatherObservedAt")&&weatherSource.includes("presentWeatherDistance")&&weatherSource.includes("presentWeatherProvider"),'Hyperlokale Aggregation muss Provenienz der beobachteten Wettererscheinung erhalten.');
assert.ok(weatherSource.includes("age<=40")&&weatherSource.includes("meta.distance<=20000"),'Schon die Auswahl der repräsentativen Niederschlagsmeldung muss veraltete oder zu entfernte Meldungen ausschließen.');
assert.ok(appSource.includes("section&&(!area||area==='more'||primaryNavigationAreaForSection(section)===area)"),'Primärbereich muss beim Neustart einen widersprüchlichen alten Untermodulwert überstimmen.');
assert.ok(appSource.includes("!MODERN_FORECAST_MODULES.includes(active as DashboardModuleId)"),'Späte Forecast-Horizon-Ereignisse dürfen Aktuell/Karten/Mehr nicht überschreiben.');

const require=createRequire(import.meta.url),ts=require('typescript-strada');
const transpiled=ts.transpileModule(precipitationSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},fileName:'precipitation.ts'}).outputText;
const temp=mkdtempSync(join(tmpdir(),'mid-precip-character-')),modulePath=join(temp,'precipitation.mjs');writeFileSync(modulePath,transpiled);
try{
 const mod=await import(`${pathToFileURL(modulePath).href}?v=${Date.now()}`);
 const start=Date.UTC(2026,9,1,7,30),end=start+15*60*1000;
 const base={epoch:start,time:'2026-10-01T09:30',precipitationIntervalStartEpoch:start,precipitationIntervalEndEpoch:end,precipitation:.7,rain:.7,showers:0,snowfall:0,probability:98,code:51,temperature:18,dewPoint:17,humidity:97,cloud:100,lowCloud:100,isDay:true};
 const stratiform=mod.precipitationParts(base);
 assert.notEqual(stratiform.type,'drizzle','0,7 mm in 15 min (=2,8 mm/h) darf nicht als Sprühregen fortgeschrieben werden.');
 assert.notEqual(stratiform.intensity,'light','2,8 mm/h darf nicht als leichter Niederschlag klassifiziert werden.');
 const showery=mod.precipitationParts({...base,rain:0,showers:.7,code:51});
 assert.equal(showery.type,'showers','Expliziter Schaueranteil muss einen widersprüchlichen schwachen Sprühregen-Code überstimmen.');
 const observedSignal=mod.reconcileForecastPrecipitation({...base,code:81,rain:.7,showers:0,observed:true,intervalSeconds:15*60});
 assert.equal(observedSignal.code,81,'Beobachteter Schauercode darf trotz älterem stratiformem Modellanteil nicht zu Regen umklassifiziert werden.');
 const observedParts=mod.precipitationParts({...base,code:observedSignal.code,rain:observedSignal.rain,showers:observedSignal.showers,precipitationPhenomenonObserved:true});
 assert.equal(observedParts.type,'showers','Beobachtete Schauerart muss auch in Piktogramm/Text erhalten bleiben.');
 const observedTranspiled=ts.transpileModule(observedWeatherSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},fileName:'observationPresentWeather.ts'}).outputText,observedPath=join(temp,'observationPresentWeather.mjs');
 writeFileSync(observedPath,observedTranspiled);
 const observed=await import(`${pathToFileURL(observedPath).href}?v=${Date.now()}`);
 assert.equal(observed.observedPrecipitationForecastCode('-SHRA'),80,'Leichter beobachteter Regenschauer muss auf ww 80 abgebildet werden.');
 assert.equal(observed.observedPrecipitationForecastCode('SHRA'),81,'Beobachteter Regenschauer muss auf ww 81 abgebildet werden.');
 assert.equal(observed.observedPrecipitationForecastCode('+SHRA'),82,'Starker beobachteter Regenschauer muss auf ww 82 abgebildet werden.');
 assert.equal(observed.observedPrecipitationForecastCode('WW53'),53,'Expliziter SYNOP-ww-Wert muss kontrolliert in den kanonischen Prognosecode übersetzt werden.');
}finally{rmSync(temp,{recursive:true,force:true})}

console.log('MID v0.9.85.133: Radar-Datenlücken, 24-h-Niederschlagsphasen, Intervallintensität, Pollen-Datum und Startnavigation konsistent.');

// DA19-21: original post-fusion code, end time and missing amount are distinct from display.
{
 const {build}=await import('esbuild');
 const bundle=await build({entryPoints:['src/precipitationIntervals.ts'],bundle:true,platform:'node',format:'esm',write:false,logLevel:'silent'});
 const {precipitationPresentationHours,precipitationPresentationMinutes15,precipitationPresentationProvenance}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
 const start=Date.UTC(2026,10,2,8),hour={epoch:start,time:'2026-11-02T08:00',temperature:12,humidity:85,cloud:60,code:2,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,precipitationAvailable:true,probabilityAvailable:true};
 const sampled={...hour,epoch:start+3600000,time:'2026-11-02T09:00',code:65,precipitation:.2,rain:.2,probability:93,weatherSourceLabel:'MID Kurzfristfusion'};
 const shown=precipitationPresentationHours([hour,sampled]),trace=precipitationPresentationProvenance(shown[0]);
 assert.ok(trace);assert.equal(trace.inputCode,65);assert.equal(trace.displayCode,shown[0].code);assert.equal(trace.sourceEndEpoch,start+3600000);assert.equal(trace.startEpoch,start);assert.equal(trace.endEpoch,start+3600000);assert.equal(trace.amountMm,.2);assert.equal(trace.sourceLabel,'MID Kurzfristfusion');
 assert.ok(['retained','derived'].includes(trace.origin));
 const missing=precipitationPresentationHours([hour,{...sampled,precipitationAvailable:false}])[0],missingTrace=precipitationPresentationProvenance(missing);
 assert.equal(missing.precipitationAvailable,false);assert.equal(missingTrace.amountMm,null);assert.equal(missingTrace.origin,'missing');
 const dry=precipitationPresentationHours([hour,{...sampled,code:0,precipitation:0,rain:0,probability:0}])[0],dryTrace=precipitationPresentationProvenance(dry);
 assert.equal(dryTrace.amountMm,0);assert.equal(dryTrace.origin,'dry-sky');
 const gap=precipitationPresentationHours([hour,{...sampled,epoch:start+7200000}])[0],gapTrace=precipitationPresentationProvenance(gap);
 assert.equal(gapTrace.sourceEndEpoch,null);assert.equal(gapTrace.amountMm,null);
 const quarter={...hour,epoch:start+900000,time:'2026-11-02T08:15',precipitation:.03,rain:.03,code:61},quarterShown=precipitationPresentationMinutes15([hour,quarter]);
 assert.equal(precipitationPresentationProvenance(quarterShown[0]).endEpoch,start+900000);
 assert.equal(precipitationPresentationProvenance(quarterShown[0]).amountMm,.03);
 assert.ok(appSource.includes('precipitationPresentationProvenance(hour)')&&appSource.includes('title={weatherProvenance}'));
}
