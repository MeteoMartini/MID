import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import vm from 'node:vm';

const temp=await mkdtemp(join(tmpdir(),'mid-missing-day-'));
try{
 const output=join(temp,'adapter.cjs');
 await build({stdin:{contents:"export{forecast,mapHours,mapDays,dailyPrecipitationProbabilityCompact}from'./src/weather';export{precipitationAmountLabel}from'./src/precipitation';export{widgetCurveDailyPrecipitation}from'./src/widgetCurveDailySummary';export{buildSevenDayForecastSummary}from'./src/SevenDayForecastSummary';export{applyForecastFusionDays,reconcileForecastDaysWithHours}from'./src/forecastFusion';export{daySkybarCalendarWindow}from'./src/daySkybarTimeline';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',outfile:output,define:{'import.meta.env':'{}'},logLevel:'silent'});
 const{forecast,buildSevenDayForecastSummary:summary,mapHours,mapDays,precipitationAmountLabel:label,dailyPrecipitationProbabilityCompact:pop,widgetCurveDailyPrecipitation:widget,applyForecastFusionDays:applyFusion,reconcileForecastDaysWithHours:reconcile,daySkybarCalendarWindow:calendar}=createRequire(import.meta.url)(output);
 const fixture=value=>({latitude:50,longitude:7,elevation:60,timezone:'Europe/Berlin',utc_offset_seconds:7200,hourly:{time:[],precipitation_probability:[]},daily:{time:['2026-10-18'],weather_code:[63],temperature_2m_max:[15],temperature_2m_min:[7],precipitation_sum:[value],precipitation_probability_max:[null],wind_speed_10m_max:[10],wind_gusts_10m_max:[20],wind_direction_10m_dominant:[180],uv_index_max:[1]}});
 for(const missing of[null,undefined,'',' ',false,true,NaN,Infinity,-1,'0']){
  const day=mapDays(fixture(missing))[0];
  assert.equal(day.precipitationAvailable,false,`availability: ${String(missing)}`);
  assert(Number.isNaN(day.precipitation),'unknown is distinct from genuine zero');
  assert.equal(day.code,63,'missing quantity must not turn weather code dry');
  assert.equal(day.rain,undefined);assert.equal(day.showers,undefined);assert.equal(day.snowfall,undefined);
  assert.equal(label(day),'– mm');assert.equal(pop(day),'–%');
  const cached=JSON.parse(JSON.stringify(day));
  assert.equal(label(cached),'– mm','JSON null roundtrip preserves missing quantity');
  assert.equal(widget(cached).amount,'– mm');assert.equal(widget(cached).probability,'–%');
 }
 const dry=mapDays(fixture(0))[0];assert.equal(dry.precipitationAvailable,true);assert.equal(dry.precipitation,0);assert.equal(label(dry),'0 mm');
 const wet=mapDays(fixture(5))[0];assert.equal(wet.precipitation,5,'unavailable probability must not damp a known quantity');assert.equal(wet.probabilityAvailable,false);
 const missingDay=mapDays(fixture(null))[0],fusedRow={date:missingDay.date,max:15,min:7,precipitation:null,rain:null,showers:null,snowfall:null,confidence:90,applied:true,code:61};
 assert.equal(applyFusion([missingDay],{active:true,days:[fusedRow]})[0],missingDay,'fused null must not turn into zero');
 const accepted=applyFusion([missingDay],{active:true,days:[{...fusedRow,precipitation:5}]})[0];
 assert.equal(accepted.precipitation,5);assert.equal(accepted.precipitationAvailable,true);assert.equal(accepted.rain,undefined);assert.equal(accepted.snowfall,undefined);
 for(const field of ['max','min'])for(const unavailable of [null,undefined,false,true,'',' ','0',NaN,Infinity,-Infinity]){
  const incomplete={...fusedRow,precipitation:5,[field]:unavailable};
  assert.equal(applyFusion([missingDay],{active:true,days:[incomplete]})[0],missingDay,'invalid fused temperature must not overwrite the base');
  assert.equal(applyFusion([missingDay],{active:true,days:[JSON.parse(JSON.stringify(incomplete))]})[0],missingDay,'serialized null must not become freezing');
 }
 const freezing=applyFusion([missingDay],{active:true,days:[{...fusedRow,max:0,min:-8,precipitation:5}]})[0];assert.equal(freezing.max,0);assert.equal(freezing.min,-8);
 const hourlyPayload=fixture(null);hourlyPayload.hourly=new Proxy({time:['2026-10-18T01:00'],temperature_2m:[10],relative_humidity_2m:[80],dew_point_2m:[7],precipitation:[null],precipitation_probability:[null],rain:[null],showers:[0],snowfall:[0]}, {get:(target,key)=>key in target?target[key]:[0]});
 const missingHour=mapHours(hourlyPayload)[0];assert.equal(missingHour.precipitationAvailable,false);assert.equal(missingHour.probabilityAvailable,false);assert.equal(missingHour.precipitationComponentsAvailable.rain,false);assert.equal(missingHour.precipitationComponentsAvailable.snowfall,true);
 const snowy=fixture(null);snowy.daily.rain_sum=[1];snowy.daily.showers_sum=[2];snowy.daily.snowfall_sum=[3];
 const snowDay=mapDays(snowy)[0];assert.equal(snowDay.precipitationAvailable,false);assert.equal(label(snowDay),'– mm · ❄ 3 cm','independent known snowfall must survive missing water equivalent');assert.equal(label({...snowDay,snowfall:3.2}),'– mm · ❄ 3,2 cm','retain meaningful tenths of snowfall');assert.equal(label({...snowDay,snowfall:.03}),'– mm · ❄ <0,1 cm','positive snowfall trace must remain visible');
 for(const [date,count]of[['2026-10-18',24],['2026-03-29',23],['2026-10-25',25]]){
  const window=calendar(date,'Europe/Berlin'),base={...mapDays(fixture(null))[0],date},raw=Array.from({length:count+1},(_,i)=>{
   const epoch=window.startEpoch+i*3600000,parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(epoch)).replace(' ','T');
   return{epoch,time:parts,timezone:'Europe/Berlin',temperature:12,precipitation:1,precipitationAvailable:i!==0,rain:1,showers:0,snowfall:0,probability:0,probabilityAvailable:false,code:61,cloud:100,wind:5,gust:10,isDay:true,sunshineDuration:null};
  });
  const restored=reconcile([base],raw)[0];assert.equal(restored.precipitationAvailable,true);assert.equal(restored.precipitation,count,`complete ${count}h total, regardless of unavailable probability`);assert.equal(restored.probabilityAvailable,false);assert.equal(pop(restored),'–%');
  const missingComponent=reconcile([base],raw.map((h,i)=>i===3?{...h,rain:0,precipitationComponentsAvailable:{rain:false,showers:true,snowfall:true}}:h))[0];
  assert.equal(missingComponent.precipitation,count);assert.equal(missingComponent.rain,undefined,'known water equivalent does not make an unknown rain component zero');
  const masked=raw.map((h,i)=>i===3?{...h,precipitation:0,precipitationAvailable:false}:h),partial=reconcile([base],masked)[0];
  assert.equal(partial.precipitationAvailable,false);assert.equal(label(partial),'– mm','incomplete masked hours must not synthesize a dry provider day');
 }
 const source=await readFile('worker-src/00-core-observations.js','utf8');
 const start=source.indexOf('function fusionDailyPrecipitation('),end=source.indexOf('\n}',start)+2;
 assert(start>=0&&end>start);
 // Execute the actual Worker adapter. Missing probability bypasses reconciliation;
 // any accidental attempt to synthesize a total must fail this fixture.
 const context={number:value=>value===null||value===undefined||value===''?NaN:Number(value),clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),reconcileForecastPrecipitation:()=>{throw new Error('unexpected reconciliation of missing source')}};
 vm.createContext(context);vm.runInContext(source.slice(start,end)+';this.run=fusionDailyPrecipitation;',context);
 for(const missing of[null,undefined,'',false,NaN,-1,'0']){
  const row=context.run(missing,null,63,1,2,3,12);assert(Number.isNaN(row.precipitation),'Worker must not sum rain mm and snow cm');assert.equal(row.snowfall,3);
 }
 assert.equal(context.run(0,null,3,0,0,0,12).precipitation,0);
 const widgetStart=source.indexOf('function nativeWidgetDailyPrecipitation('),widgetEnd=source.indexOf('\n}',widgetStart)+2;
 assert(widgetStart>=0&&widgetEnd>widgetStart);
 vm.runInContext(source.slice(widgetStart,widgetEnd)+';this.widget=nativeWidgetDailyPrecipitation;',context);
 const wire=JSON.parse(JSON.stringify(context.widget(null,null,63,1,2,3,12)));
 assert.equal(wire.precipitationAvailable,false);assert.equal(wire.probabilityAvailable,false);
 assert.equal(typeof wire.precipitationSum,'number','v1 nonoptional numeric Swift decoder remains compatible');
 assert.equal(typeof wire.precipitationProbabilityMax,'number');assert.equal(wire.code,63);
 assert.equal(context.widget(0,null,3,0,0,0,12).precipitationAvailable,true,'known zero differs from masked wire placeholder');
 assert.equal(context.widget(null,null,null,null,null,null,12).code,3,'native numeric weather-code decoder remains valid when an optional code is absent');
 const swift=await readFile('ios/App/MIDWidgets/MIDWidget.swift','utf8'),snapshot=await readFile('ios/App/MIDWidgets/MIDWidgetSnapshot.swift','utf8');
 assert(swift.includes('day.precipitationProbabilityLabel'),'native daily UI must use the availability-aware label');
 assert(!swift.includes('Int(day.precipitationProbabilityMax.rounded())'),'native daily UI must not bypass bounded formatting');
 assert(snapshot.includes('MIDWidgetSnapshot.probabilityLabel(precipitationProbabilityMax, probabilityAvailable: probabilityAvailable)'),'native day must use the shared probability formatter');
 assert(snapshot.includes('let precipitationAvailable: Bool?')&&snapshot.includes('let probabilityAvailable: Bool?'),'old cached snapshots may omit additive masks');

 // Exercise the actual native hourly adapter and existing reconciliation, not a
 // copy of the proposed formula. The daily contract and source helper stay intact.
 const coreStart=source.indexOf('function number('),coreEnd=source.indexOf('\nfunction distance(',coreStart);
 const popStart=source.indexOf('function fusionHourlyProbability('),popEnd=source.indexOf('\nfunction fusionDailyPrecipitation(',popStart);
 const hourStart=source.indexOf('function nativeWidgetHourlyPrecipitation('),hourEnd=source.indexOf('\nasync function nativeWidgetFeed(',hourStart);
 assert(coreStart>=0&&coreEnd>coreStart&&popStart>=0&&popEnd>popStart&&hourStart>=0&&hourEnd>hourStart);
 // Load the actual shared clamp from its canonical Worker shard; a partial VM
 // extraction otherwise omits this production dependency of the sunshine adapter.
 const radarSource=await readFile('worker-src/10-radar-nowcast.js','utf8');
 const clampFunctions=radarSource.match(/^function clamp\([^\n]+\}$/gm);
 assert.equal(clampFunctions?.length,1,'canonical Worker clamp must be unique');
 const clampSource=clampFunctions[0];
 for(const aggregate of ['worker.js','worker/metar-proxy.js']){
  const code=await readFile(aggregate,'utf8');
  assert.equal(code.split(clampSource).length,2,'canonical clamp must appear exactly once in '+aggregate);
 }
 const hourContext={};vm.createContext(hourContext);
 vm.runInContext(clampSource+'\n'+source.slice(coreStart,coreEnd)+'\n'+source.slice(popStart,popEnd)+'\n'+source.slice(hourStart,hourEnd)+';this.hour=nativeWidgetHourlyPrecipitation;this.original=reconcileForecastPrecipitation;',hourContext);
 const wetContext={rain:5,showers:0,snowfall:0,leadHours:1};
 const invalid=[null,undefined,'',' ',false,true,'0','50',[],{},NaN,Infinity,-Infinity,-1,101];
 for(const value of invalid){
  const row=hourContext.hour(5,value,63,100,wetContext);
  assert.equal(row.precipitation,5);assert.equal(row.rain,5);assert.equal(row.code,63);
  assert.equal(row.probabilityAvailable,false);assert.equal(row.precipitationProbability,0);assert(Number.isNaN(row.probability));
  assert.equal(row.traceSuppressed,false);
 }
 for(const value of [0,70]){
  const masked=hourContext.hour(5,value,63,100,wetContext,{probabilityAvailable:false});
  assert.equal(masked.precipitation,5);assert.equal(masked.code,63);assert.equal(masked.probabilityAvailable,false);
 }
 for(const value of [0,2,5,10,50,100]){
  const legacy=hourContext.original(5,value,63,100,wetContext),row=hourContext.hour(5,value,63,100,wetContext);
  for(const key of ['precipitation','rain','showers','snowfall','probability','code','traceSuppressed'])assert.equal(row[key],legacy[key],'known reconciliation '+key);
  assert.equal(row.probabilityAvailable,true);assert.equal(row.precipitationProbability,value);
 }
 for(const raw of [null,undefined,false,'0',-1,NaN,Infinity])for(const value of [0,75]){
  const row=hourContext.hour(raw,value,63,100,{rain:2,showers:null,snowfall:3});
  const wire=JSON.parse(JSON.stringify(row));
  assert.equal(wire.precipitation,null);assert.equal(wire.precipitationAvailable,false);
  assert.equal(wire.rain,2);assert.equal(wire.showers,null);assert.equal(wire.snowfall,3);
  assert.equal(wire.probabilityAvailable,true);assert.equal(wire.precipitationProbability,value);assert.equal(wire.code,63);
 }
 const maskedAmount=hourContext.hour(5,70,63,100,wetContext,{precipitationAvailable:false,precipitationComponentsAvailable:{rain:false}});
 assert(Number.isNaN(maskedAmount.precipitation)&&Number.isNaN(maskedAmount.rain));
 assert.equal(maskedAmount.code,63);assert.equal(maskedAmount.precipitationProbability,70);
 const knownZero=hourContext.hour(0,0,3,100,{rain:0,showers:0,snowfall:0});
 assert.equal(knownZero.precipitationAvailable,true);assert.equal(knownZero.precipitationProbability,0);assert.equal(knownZero.probabilityAvailable,true);
 // Sunshine raw-value admission: only finite numeric values or explicit decimal
 // legacy strings. Missingness must survive even a night/coherence cap.
 const sunStart=source.indexOf('function widgetSunshineSeconds('),sunEnd=source.indexOf('\nfunction widgetWeatherDescriptor(',sunStart);
 assert(sunStart>=0&&sunEnd>sunStart);
 vm.runInContext(source.slice(sunStart,sunEnd)+';this.sunRaw=widgetSunshineSeconds;this.sunCoherent=coherentWidgetSunshineSeconds;',hourContext);
 for(const [value,expected] of [[null,null],[undefined,null],['',null],[' ',null],['\t\n',null],[false,null],[true,null],[[],null],[[0],null],[[5],null],[{},null],[NaN,null],[Infinity,null],[-Infinity,null],['NaN',null],['Infinity',null],['0x10',null],['0b10',null],['0o10',null],['1,5',null],['1 2',null],[0,0],[1,1],[900,900],[3600,3600],[4000,3600],[-1,0],['0',0],[' 0 ',0],['-0',0],['.5',.5],['1.',1],['1e2',100],['+2.5e+2',250],['1e999',null]]){
  assert.equal(hourContext.sunRaw(value,3600),expected);
  assert.equal(hourContext.sunCoherent(value,3600,{isDay:true,code:0}),expected);
  assert.equal(hourContext.sunCoherent(value,3600,{isDay:false,code:0}),expected===null?null:0);
  assert.equal(hourContext.sunCoherent(value,3600,{isDay:true,daylightSeconds:1800,code:0}),expected===null?null:Math.min(expected,1800));
 }
 assert.equal(hourContext.sunCoherent(3600,3600,{isDay:true,code:61,precipitation:.1,rain:.1,probability:66,cloud:80,lowCloud:80}),600);
 assert.equal(hourContext.sunCoherent(3600,3600,{isDay:true,code:80,precipitation:.1,showers:.1,probability:66,cloud:80,lowCloud:80}),3600);
 for(const aggregate of ['worker.js','worker/metar-proxy.js']){
  const code=await readFile(aggregate,'utf8');
  assert.equal(code.split(source.slice(sunStart,sunEnd)).length,2,'canonical widget sunshine functions must appear exactly once in '+aggregate);
 }
 const hourSchema=JSON.parse(await readFile('native/apple/widget-feed-v1.schema.json','utf8')).properties.hourly.items.properties;
 assert.equal(hourSchema.probabilityAvailable.type,'boolean');assert.equal(hourSchema.precipitationProbability.maximum,100);
 assert(swift.includes('snapshot.hourly.first?.precipitationProbabilityLabel ?? "–"'),'native view must use the availability-aware label');
 assert(snapshot.includes('MIDWidgetSnapshot.probabilityLabel(precipitationProbability, probabilityAvailable: probabilityAvailable)'),'native hour must use the shared probability formatter');
 assert(snapshot.includes('probabilityAvailable == true || precipitationProbability > 0'),'legacy unmarked zero must remain ambiguous for both periods');
 assert(snapshot.includes('precipitationProbability.isFinite, (0...100).contains(precipitationProbability)')&&snapshot.includes('probabilityAvailable != false'),'shared formatter must guard range, finiteness and explicit missing marker before integer conversion');
 const daySchema=JSON.parse(await readFile('native/apple/widget-feed-v1.schema.json','utf8')).properties.daily.items.properties;
 assert.equal(daySchema.probabilityAvailable.type,'boolean');assert.equal(daySchema.precipitationProbabilityMax.maximum,100);assert.equal(daySchema.precipitationProbabilityMax.minimum,0);
 assert(daySchema.probabilityAvailable.description.includes('unmarked legacy zero'),'daily legacy ambiguity documented');
 const nativeClient=await readFile('src/nativeWidget.ts','utf8');
 assert(nativeClient.includes('precipitationProbability:number;probabilityAvailable?:boolean;'),'TS wire contract retains optional availability');
 const tempStart=source.indexOf('function nativeWidgetTemperatureValue('),tempEnd=source.indexOf('\nfunction widgetWindUnit(',tempStart);
 assert(tempStart>=0&&tempEnd>tempStart,'temperature parser must be independently testable');
 vm.runInContext(source.slice(tempStart,tempEnd)+';this.widgetTemp=nativeWidgetTemperatureValue;',hourContext);
 for(const value of [null,undefined,false,true,[],[1],{},'', ' ', '0x10','0b10','0o10',NaN,Infinity,-Infinity,'1e999']){
  assert.equal(hourContext.widgetTemp(value),null);assert.equal(hourContext.widgetTemp(value,-7),-7);assert.equal(hourContext.widgetTemp(value,0),0);
 }
 for(const [value,expected] of [[0,0],[-8,-8],[23.4,23.4],['0',0],[' -2.5 ',-2.5],['+3e1',30]]){
  assert.equal(hourContext.widgetTemp(value),expected);assert.equal(hourContext.widgetTemp(value,-7),expected);
 }
 assert(swift.includes('snapshot.current.temperatureLabel'),'current widget renders availability-aware temperature');
 assert(snapshot.includes('Int(exactly: value.rounded())'),'temperature conversion must not trap on extreme finite input');

 const cockpit=await readFile('src/ForecastCockpit.tsx','utf8'),uiOutput=join(temp,'cockpit.cjs');
 await build({stdin:{contents:cockpit+`\nimport{renderToPipeableStream}from'react-dom/server';import{PassThrough}from'node:stream';export function renderMissingDay(days){return new Promise((resolve,reject)=>{let html='';const output=new PassThrough();output.on('data',data=>html+=data);output.on('end',()=>resolve(html));const stream=renderToPipeableStream(<FourteenDayHorizon ensemble={[]} days={days} hours={[]} scenarios={[]} climate={[]} selectedDate={days[0].date} onSelectedDate={()=>{}} loading={false} unit="kn" advancedMode={false} confidenceDisplayMode="compact" timezone="Europe/Berlin" location={{id:1,name:'Fixture',latitude:50,longitude:7}}/>,{onAllReady(){stream.pipe(output)},onError:reject});});}`,loader:'tsx',resolveDir:join(process.cwd(),'src')},bundle:true,platform:'node',format:'cjs',outfile:uiOutput,jsx:'automatic',loader:{'.css':'empty'},define:{'import.meta.env':'{}'},logLevel:'silent'});
 const ui=createRequire(import.meta.url)(uiOutput),html=await ui.renderMissingDay([JSON.parse(JSON.stringify(missingDay))]);
 assert(html.includes('data-mid-precipitation-display="unavailable"')&&html.includes('>–<'),'real fourteen-day rendering must show unavailable amounts and neutral placeholders');
 assert(!html.includes('NaN'),'real forecast rendering must not emit NaN for unavailable precipitation');
 assert.match(summary([missingDay],[]),/regnerisch/,'summary must preserve a valid provider rain code when amount is missing');
 assert.match(summary([{...missingDay,code:71}],[]),/Schnee/,'summary must preserve independent provider snow code');
 assert(!summary([{...missingDay,code:3}],[]).includes('trocken'),'unknown totals must not become an unsupported dry summary');
 assert(summary([dry],[]).includes('trocken'),'a real known zero remains available to dry-weather interpretation');
 const weatherSource=await readFile('src/weather.ts','utf8'),prefix=weatherSource.match(/const FORECAST_CORE_CACHE_PREFIX='([^']+)'/)[1];
 const cachedWeather={...fixture(null),current:{},_mid_core_proxy:{fallback:false,provider:'Open-Meteo'}},storage=new Map([[`${prefix}50.000:7.000:eauto:tzauto`,JSON.stringify({time:Date.now(),value:cachedWeather,origin:{lat:50,lon:7},timeBasis:'acquired-v1'})]]);
 const priorStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),priorFetch=globalThis.fetch;let fetches=0;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value)),removeItem:key=>storage.delete(key),key:index=>[...storage.keys()][index]??null,get length(){return storage.size}}});
 globalThis.fetch=async()=>{fetches++;throw new Error('cache fixture must not request network')};
 try{
  const restored=await forecast(50,7);assert.equal(restored._mid_core_proxy.upstreamReason,'fresh-local-cache');assert.equal(fetches,0);
  assert.equal(restored.daily.precipitation_sum[0],null,'raw weather cache must preserve provider missingness');
  assert.equal(label(mapDays(restored)[0]),'– mm','actual cached forecast adapter must not turn null into a dry day');
 }finally{if(priorStorage)Object.defineProperty(globalThis,'localStorage',priorStorage);else delete globalThis.localStorage;globalThis.fetch=priorFetch}
 console.log('MID .287: strict missing vs zero, independent snow cm, 23/24/25h masks, actual cache, fusion, summary, React rendering and Worker/widget contracts passed. Release gates and physical device evidence remain separate.');
}finally{await rm(temp,{recursive:true,force:true})}
