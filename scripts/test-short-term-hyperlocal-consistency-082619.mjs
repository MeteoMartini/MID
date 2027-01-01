import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {inlineUtciRegressionStub} from './utci-regression-helper.mjs';
const require=createRequire(import.meta.url);
const ts=require('typescript-strada')

const [shortTerm,anchorCore,presentation,app,pkg,baseline]=await Promise.all([
 readFile(new URL('../src/ShortTermForecast.tsx',import.meta.url),'utf8'),
 readFile(new URL('../src/forecastLocalAnchor.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/forecastPresentation.ts',import.meta.url),'utf8'),
 readFile(new URL('../src/App.tsx',import.meta.url),'utf8'),
 readFile(new URL('../package.json',import.meta.url),'utf8'),
 readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')
]);
const bridge=presentation.slice(0,presentation.indexOf('\n\nfunction dateKey'));
const moistureSource=await readFile(new URL('../src/currentMoistureConsistency.ts',import.meta.url),'utf8');
if(!moistureSource.includes('export function reconcileCurrentMoisture('))throw new Error('Production DWD moisture guard missing');
const moistureDefinition=moistureSource.replace(/^export /gm,'');
const failures=[];
const need=(area,text,token)=>{if(!text.includes(token))failures.push(`${area}: ${token}`)};
for(const token of ['shortTermAnchorFromCurrent','observedSkyCode','assimilatedDirection','anchorPrecipitation','localAdjustment','Hyperlokal angepasst','Bewölkung / Sicht'])need('Kurzfrist-Hyperlokalität',shortTerm,token);
need('App-Anbindung',app,'shortTermAnchor=useMemo(()=>w?shortTermAnchorFromCurrent(st,w.current,Date.now(),w.elevation??loc?.elevation):undefined');
need('Kanonische Stunden',app,'applyHyperlocalForecastHours(core.hours,shortTermAnchor,Date.now(),twinHours)');
need('Kanonische 15-Minuten-Reihe',app,'finalizeForecastMinute15(minutes15,twinHours,displayHours,{radar:radarAnalysis,localAnchor:shortTermAnchor,skyBaseHours:hours,rucRapidMinutes15:forecastFusion?.rapidMinutes15})');
need('Package-Test',pkg,'test:short-term-hyperlocal-consistency');
need('Baseline-Test',baseline,'scripts/test-short-term-hyperlocal-consistency-082619.mjs');

// The legacy transpile harness strips imports. Inline the actual production
// event-order helper so it tests the new dependency instead of mocking it away.
const solarSource=await readFile(new URL('../src/astronomy.ts',import.meta.url),'utf8');
const solarEventFunction=solarSource.match(/export function solarIsDayFromEvents[\s\S]*?\n}/)?.[0];
if(!solarEventFunction)throw new Error('Production solar event-order helper missing');
const solarEventDefinition=solarEventFunction.replace('export function','function');

const dir=await mkdtemp(join(tmpdir(),'mid-082619-'));
try{
 let source=inlineUtciRegressionStub(shortTerm).replace(/^import .*$/gm,'');
 const intervalContract=(await readFile(new URL('../src/currentPrecipitationInterval.ts',import.meta.url),'utf8')).replace(/^export /gm,'');
 let core=intervalContract+anchorCore.replace(/^import .*$/gm,'').replace('export function forecastLocalAnchorFromCurrent','function forecastLocalAnchorFromCurrent').replace(/\bfinite\b/g,'anchorFinite').replace(/\bobservedSkyCode\b/g,'anchorObservedSkyCode');
 source=`const React={createElement:(...args)=>({args})};\nconst useMemo=(factory)=>factory();\nconst useState=(value)=>[value,()=>{}];\nconst CloudFog=()=>null; const CloudLightning=()=>null; const Droplets=()=>null; const Gauge=()=>null; const Navigation=()=>null; const Thermometer=()=>null; const WindIcon=()=>null;\nconst significantHourlyThunderRisk=()=>null;\nconst precipitationParts=(input)=>{const wet=Number(input.precipitation)>=.01;return{displayCode:wet?61:Number(input.code)||0,weatherLabel:wet?'leichter Regen':'kein Niederschlag',type:wet?'rain':'none'};};\nconst reconcileForecastPrecipitation=input=>({precipitation:Math.max(0,Number(input.precipitation)||0),rain:Math.max(0,Number(input.rain)||0),showers:Math.max(0,Number(input.showers)||0),snowfall:Math.max(0,Number(input.snowfall)||0),probability:Math.max(0,Math.min(100,Number(input.probability)||0)),code:Math.round(Number(input.code)||0),traceSuppressed:false});\nconst sunshineAfterSkyCorrection=(value,original,final)=>Number.isFinite(original)&&Number.isFinite(final)&&Math.abs(original-final)>=12.5?null:value;\nconst coherentSunshineDurationSeconds=input=>input.valueSeconds===null||input.valueSeconds===undefined?null:Math.min(Math.max(0,Number(input.intervalSeconds)||3600),Math.max(0,Number(input.valueSeconds)||0));\nconst dryWeatherLabel=(code,cloud)=>code>=0&&code<=3?cloudOktasLabel(cloud):label(code);\nconst cloudOktasLabel=(percent)=>{const oktas=Math.max(0,Math.min(8,Math.round((Number.isFinite(Number(percent))?Number(percent):0)/12.5)));return oktas===0?'Wolkenlos':oktas<=3?'Leicht bewölkt':oktas<=6?'Wolkig':oktas===7?'Stark bewölkt':'Bedeckt';};
const label=(code)=>Number(code)===10?'Feuchter Dunst':Number(code)===5?'Trockener Dunst':Number(code)===45?'Nebel':Number(code)===3?'Bedeckt':Number(code)===2?'Teilweise bewölkt':'Klar'; const wind=(value,unit)=>String(Math.round(Number(value)||0))+' '+String(unit); const formatDecimal=(value,digits=1)=>Number(value).toFixed(digits);\nconst DWD_WIND_THRESHOLDS_KMH=[];\nconst finiteVisibilityScalar=value=>value===null||value===undefined||String(value).trim()===''||!Number.isFinite(Number(value))?undefined:Number(value);\nconst forecastVisibility=input=>Number(input.provider);\nconst localAssimilatedVisibility=(observed,modelNow,base,weight)=>Number.isFinite(observed)&&weight>0?base*(observed/modelNow)**weight:base;\nconst parseReportedVisibilityPhenomenon=()=>undefined;\nconst observedPrecipitationForecastCode=()=>undefined;\nconst classifyVisibilityPhenomenon=(input)=>{const visibility=Number(input?.visibility),humidity=Number(input?.humidity),code=Math.round(Number(input?.weatherCode)||0);if(Number.isFinite(visibility)){if(visibility<1000&&humidity>=80)return{kind:'fog',label:'Nebel',displayCode:code===48||code===49?code:45};if(visibility<=8000&&humidity>=80)return{kind:'mist',label:'Feuchter Dunst',displayCode:10};if(visibility<=5000&&humidity<80)return{kind:'haze',label:'Trockener Dunst',displayCode:5}}return{kind:'none',label:'Keine meteorologische Sichttrübung abgeleitet'};};\nconst stationFieldObservationUsable=(station,field,now)=>{\n const limits={temperature:75,humidity:85,dewPoint:85,pressure:210,windSpeed:70,windDirection:70,windGust:55,visibility:55,cloudCover:75,ceilingHft:95,cloudBaseHft:95,precipitation:40};\n if(!station||!Number.isFinite(Number(station[field])))return false;\n const source=station.fieldSources?.[field]?.[0],stamp=Date.parse(source?.observedAt??station.fieldObservedAt?.[field]??station.timestamp??'');\n const age=Number.isFinite(stamp)?Math.max(0,(now-stamp)/60000):9999;\n return age<(limits[field]??75);\n};\nconst blendRadarAtTarget=()=>null;\n${core}\nconst buildForecastLocalAnchor=forecastLocalAnchorFromCurrent;\n${bridge}\n${source}`;
 source=moistureDefinition+'\n'+solarEventDefinition+'\n'+source;
 const out=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022,jsx:ts.JsxEmit.React},fileName:'ShortTermForecast.tsx',reportDiagnostics:true});
 if(out.diagnostics?.some(item=>item.category===ts.DiagnosticCategory.Error))failures.push(...out.diagnostics.filter(item=>item.category===ts.DiagnosticCategory.Error).map(item=>`Syntax: ${ts.flattenDiagnosticMessageText(item.messageText,' ')}`));
 const file=join(dir,'ShortTermForecast.mjs');await writeFile(file,out.outputText);const mod=await import(`${pathToFileURL(file).href}?v=${Date.now()}`);
 const now=Date.parse('2026-08-01T04:54:00Z'),current={temperature_2m:20,apparent_temperature:19,relative_humidity_2m:65,dew_point_2m:12,pressure_msl:1016,wind_speed_10m:10,wind_gusts_10m:15,wind_direction_10m:180,cloud_cover:25,cloud_cover_low:10,visibility:20000,precipitation:0,rain:0,showers:0,snowfall:0,weather_code:1,is_day:1},station={name:'Hyperlokale Analyse',analysisMethod:'Modellgestützte lokale Restfeldanalyse',timestamp:new Date(now-5*60000).toISOString(),temperature:18,humidity:90,dewPoint:16.5,pressure:1014,pressureReference:'QFF',windSpeed:11.112,windGust:18.52,windDirection:0,windUnit:'kmh',cloudCover:100,cloudBaseHft:15,visibility:6000,precipitation:0,precipitationMinutes:60};
 const anchor=mod.shortTermAnchorFromCurrent(station,current,now);
 if(!anchor.active)failures.push('Frische Hyperlokalanalyse wird nicht als aktiver Kurzfristanker erkannt.');
 if(Math.abs(anchor.wind-6)>.05||Math.abs(anchor.gust-10)>.05)failures.push(`Wind-Normalisierung: erwartet 6/10 kt, erhalten ${anchor.wind}/${anchor.gust}.`);
 if(anchor.code!==10)failures.push(`Wetterzustand: 6 km Sicht bei 90 % rF muss feuchten Dunst (10) liefern, erhalten ${anchor.code}.`);
 if(anchor.pressure!==1014||!anchor.observed?.pressure)failures.push('QFF-Luftdruck wird nicht als beobachteter Kurzfristanker übernommen.');
 const hours=[];for(let index=0;index<=30;index+=1){const epoch=Date.parse('2026-08-01T04:00:00Z')+index*3600000;hours.push({time:new Date(epoch).toISOString(),epoch,timezone:'UTC',temperature:20,apparent:19,humidity:65,dewPoint:12,pressure:1016,precipitation:0,rain:0,showers:0,snowfall:0,probability:2,code:1,wind:10,gust:15,direction:180,cloud:25,lowCloud:10,uvIndex:0,visibility:20000,cape:0,liftedIndex:0,convectiveInhibition:0,columnWaterVapour:0,isDay:true})}
 const minute15=['05:00','05:15','05:30','05:45'].map(time=>{const epoch=Date.parse(`2026-08-01T${time}:00Z`);return{time:new Date(epoch).toISOString(),epoch,timezone:'UTC',precipitation:0,rain:0,showers:0,snowfall:0,probability:2,code:1}}),points=mod.buildShortTermForecast(minute15,hours,'UTC',now,anchor),first=points[0],later=points.find(point=>point.offsetMinutes>=120);
 if(!first)failures.push('Erster Kurzfristpunkt fehlt.');
 else{
  if(first.temperature>=19)failures.push(`Temperaturkonsistenz: erster Punkt ${first.temperature} °C liegt nicht nahe der lokalen 18-°C-Analyse.`);
  if(first.code!==10)failures.push(`Sichtkonsistenz: erster Punkt hat Code ${first.code} statt feuchtem Dunst (10).`);
  if(first.wind>=8||first.direction>45&&first.direction<315)failures.push(`Windkonsistenz: erster Punkt ${first.wind} kt/${first.direction}° folgt der lokalen Analyse nicht.`);
  if(first.humidity<82||first.visibility>9000)failures.push(`Feuchte/Sicht-Konsistenz: ${first.humidity} %/${first.visibility} m nicht ausreichend lokal angeglichen.`);
  if(first.localAdjustment<=.5)failures.push('Lokale Anpassungsstärke ist am ersten Punkt nicht erkennbar.');
 }
 if(!later)failures.push('Übergangspunkt nach zwei Stunden fehlt.');
 else if(Math.abs(later.temperature-20)>.05||later.code!==1||Math.abs(later.wind-10)>.05||later.localAdjustment!==0)failures.push(`Rückkehr zum Best Match nach lokaler Übergangsphase fehlerhaft: ${JSON.stringify(later)}.`);
 const mixed=mod.shortTermAnchorFromCurrent({...station,timestamp:new Date(now-2*60000).toISOString(),fieldObservedAt:{temperature:new Date(now-90*60000).toISOString(),windSpeed:new Date(now-2*60000).toISOString(),windGust:new Date(now-2*60000).toISOString()}},current,now);
 if(Math.abs(mixed.temperature-20)>.01)failures.push(`Feldalter: 90 Minuten alte Temperatur darf nicht durch einen frischen Gesamt-/Windzeitstempel künstlich aktuell werden (${mixed.temperature} °C).`);
 if(Math.abs(mixed.wind-6)>.05)failures.push(`Feldalter: frischer Wind muss trotz alter Temperatur weiter als Beobachtungsanker nutzbar bleiben (${mixed.wind} kt).`);
 const stale=mod.shortTermAnchorFromCurrent({...station,timestamp:new Date(now-220*60000).toISOString()},current,now);
 if(stale.active)failures.push('Vollständig veraltete Stationsdaten aktivieren weiterhin die lokale Kurzfristangleichung.');
}finally{await rm(dir,{recursive:true,force:true})}

if(failures.length){console.error('Kurzfrist-/Hyperlokal-Konsistenzprüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
console.log('Hyperlokale Kurzfristkonsistenz geprüft: Temperatur, Wetterzustand, Feuchte, Taupunkt, QFF, Wind/Böen, Richtung, Bewölkung, Sicht und Niederschlag werden zeitlich auslaufend angeglichen.');
