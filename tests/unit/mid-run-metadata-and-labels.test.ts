import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript-strada';
import {describe,expect,it,vi} from 'vitest';
import {canonicalPrecipitationTimeline} from '../../src/precipitationIntervals';
import {precipitationParts} from '../../src/precipitation';
import {clockWithDayLabel} from '../../src/timeDisplay';
// @ts-expect-error shipped JavaScript bundle without declarations
import worker from '../../worker.js';

const read=(path:string)=>readFileSync(new URL(`../../${path}`,import.meta.url),'utf8');
const between=(source:string,start:string,end:string)=>{const from=source.indexOf(start),to=source.indexOf(end,from+start.length);if(from<0||to<0)throw new Error(`Fehlt: ${start}`);return source.slice(from,to)};

describe('Modelllauf: stillgelegte Verzeichnisse gelten nicht als aktueller Lauf',()=>{
 const core=read('worker-src/00-core-observations.js');
 const code=[between(core,'const OPEN_METEO_META_ALIASES=','\nasync function openMeteoModelMeta('),between(core,'function fusionFreshnessFactor(','\nfunction geosphereAromeRunAdmissible(').split('\n').filter(line=>!line.startsWith('//')).join('\n')].join('\n');
 const hours=(age:number)=>Math.floor((Date.now()-age*3600000)/1000);
 function run(model:object,directories:Record<string,number>){
  const asked:string[]=[],context={URL,Date,Number,Math,Set,String,WORKER_VERSION:'test',forecastFusionFreshnessCache:new Map(),number:(value:unknown)=>value===null||value===undefined||value===''?undefined:Number(value),clamp:(value:number,low:number,high:number)=>Math.max(low,Math.min(high,value)),
   fetchWithDeadline:async(url:string)=>{const id=url.split('/data/')[1].split('/')[0];asked.push(id);return id in directories?{ok:true,json:async()=>({last_run_initialisation_time:hours(directories[id]),update_interval_seconds:43200})}:{ok:false}}};
  return{asked,result:runInNewContext(`${code};forecastFusionFreshness`,context)(model) as Promise<{factor:number;initialisationTime?:string}>};
 }
 it('liest GEM Global aus dem laufenden Verzeichnis',async()=>{
  const model=runInNewContext(`(${core.match(/\{id:'gem_global',[^\n]*\}/)![0]})`),{asked,result}=run(model,{cmc_gem_gdps:5100,cmc_gem_gdps_15km:9}),value=await result;
  expect(asked).toEqual(['cmc_gem_gdps_15km']);expect(value.factor).toBeGreaterThan(.9);expect(Date.now()-Date.parse(value.initialisationTime!)).toBeLessThan(10*3600000);
 });
 it('sucht nach einem alten Lauf weiter und nutzt ihn nur als letzten Beleg',async()=>{
  const model={id:'x',apiIds:['alt','neu'],updateHours:12};
  expect((await run(model,{alt:5000,neu:8}).result).factor).toBeGreaterThan(.9);
  const only=await run(model,{alt:5000}).result;expect(only.factor).toBeLessThan(.6);expect(Date.now()-Date.parse(only.initialisationTime!)).toBeGreaterThan(4000*3600000);
 });
 it.each([['cmc_gem_gdps','cmc_gem_gdps_15km'],['cmc_gem_rdps','cmc_gem_rdps_10km'],['ncep_gfs_global','ncep_gfs013'],['meteofrance_arpege_world','meteofrance_arpege_world025'],['meteofrance_arome_france','meteofrance_arome_france0025'],['meteofrance_arome_france_15min','meteofrance_arome_france0025_15min']])('beantwortet die Statusabfrage der App für %s aus %s',async(requested,directory)=>{
  const asked:string[]=[];vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=String(input instanceof Request?input.url:input);asked.push(url.split('/data/')[1]?.split('/')[0]);return Response.json({last_run_initialisation_time:hours(6),update_interval_seconds:21600})}));
  try{const response=await worker.fetch(new Request(`https://mid.test/?mode=model-meta&kind=forecast&model=${requested}`),{},{waitUntil(){}});expect(response.status).toBe(200);expect(asked).toEqual([directory]);expect((await response.json() as any)._mid_requested_model).toBe(requested)}finally{vi.unstubAllGlobals()}
 });
});

describe('Niederschlagsende am Rand des Vorhersagefensters',()=>{
 const NOW=Date.parse('2026-12-24T21:53:00Z'),START=Date.parse('2026-12-24T21:00:00Z'),app=read('src/App.tsx');
 const code=ts.transpileModule(between(app,'function precipitationNowSummary(','\ntype PrecipNowResult'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 function summary(wetHours:number,total=30){
  vi.useFakeTimers({toFake:['Date'],now:NOW});
  try{const hours=Array.from({length:total},(_,index)=>{const wet=index<=wetHours;return{time:new Date(START+(index)*3600000).toISOString().slice(0,16),epoch:START+index*3600000,timezone:'Europe/Berlin',precipitation:wet?1:0,rain:wet?1:0,showers:0,snowfall:0,probability:wet?90:0,probabilityAvailable:true,precipitationAvailable:true,code:wet?61:3,temperature:6,cloud:100}});
   return runInNewContext(`${code};precipitationNowSummary`,{Date,Math,Number,Set,canonicalPrecipitationTimeline,precipitationParts,precipMeta:{rain:{label:'Regen'}},clockWithDayLabel,currentIndex:()=>0,precipitationBeyondTwoHours:()=>''})([],hours,'Europe/Berlin').summary as string}
  finally{vi.useRealTimers()}
 }
 it('nennt ein echtes Ende ohne Einschränkung',()=>{const text=summary(5);expect(text).toMatch(/voraussichtlich bis (?!mindestens)/)});
 it('gibt das Fensterende nicht als Regenende aus',()=>{expect(summary(40,48)).toContain('voraussichtlich bis mindestens morgen')});
 it('gilt auch, wenn die Daten vor dem Fenster enden',()=>{expect(summary(12,10)).toContain('bis mindestens')});
 it('nennt bei Trockenheit den tatsächlich geprüften Zeitraum',()=>{expect(summary(-1,48)).toContain('in den nächsten 24 Stunden');expect(summary(-1,10)).toMatch(/in den nächsten [789] Stunden/)});
});

describe('Natives Widget benennt gefährliche Wettercodes',()=>{
 it.each([[56,'Gefrierender Sprühregen'],[57,'Gefrierender Sprühregen'],[66,'Gefrierender Regen'],[67,'Gefrierender Regen'],[68,'Schneeregen'],[69,'Schneeregen'],[83,'Schneeregenschauer'],[84,'Schneeregenschauer'],[97,'Gewitter'],[61,'Regen'],[51,'Sprühregen'],[95,'Gewitter']])('Code %i: %s',async(code,condition)=>{
  const showery=code>=80&&code<90,rain=showery?0:2,showers=showery?2:0;
  const hourly:Record<string,unknown[]>={time:['2026-12-24T22:00','2026-12-24T23:00'],weather_code:[code,code],precipitation:[2,2],precipitation_probability:[90,90],rain:[rain,rain],showers:[showers,showers],snowfall:[0,0],cloud_cover:[100,100],temperature_2m:[-1,-1],is_day:[0,0]};
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=new URL(String(input instanceof Request?input.url:input));if(url.searchParams.get('forecast_hours')==='13')return Response.json({current:{time:'2026-12-24T22:00',weather_code:code,precipitation:2,rain,showers},hourly,daily:{time:[]}});throw new TypeError('Ausfall')}));
  try{const response=await worker.fetch(new Request('https://mid.test/?mode=native-widget-feed&lat=47.6&lon=10.4'),{},{waitUntil(){}}),body=await response.json() as any;
   expect(body.hourly[0]).toMatchObject({weatherCode:code,condition});expect(body.current.condition).toBe(condition)}finally{vi.unstubAllGlobals()}
 });
});

describe('Tageswetter des nativen Widgets bei Glatteis (#1045)',()=>{
 const day=async(dailyCode:number,hours:Array<[number,number,number,number]>)=>{
  const time=hours.map((_,index)=>`2026-12-24T${String(8+index).padStart(2,'0')}:00`),pick=(index:number)=>hours.map(row=>row[index]);
  const hourly:Record<string,unknown[]>={time,weather_code:pick(0),precipitation:pick(1),precipitation_probability:pick(2),rain:pick(1),showers:hours.map(()=>0),snowfall:hours.map(()=>0),cloud_cover:hours.map(()=>100),temperature_2m:pick(3),is_day:hours.map(()=>1)};
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=new URL(String(input instanceof Request?input.url:input));if(url.searchParams.get('forecast_hours')==='13')return Response.json({current:{time:'2026-12-24T08:00',weather_code:3,precipitation:0},hourly,daily:{time:['2026-12-24','2026-12-25'],weather_code:[dailyCode,dailyCode],precipitation_sum:[4,4],precipitation_probability_max:[90,90],rain_sum:[0,0],showers_sum:[0,0],snowfall_sum:[2,2],temperature_2m_max:[1,1],temperature_2m_min:[-2,-2]}});throw new TypeError('Ausfall')}));
  try{const response=await worker.fetch(new Request('https://mid.test/?mode=native-widget-feed&lat=47.6&lon=10.4'),{},{waitUntil(){}});return((await response.json()) as any).daily.map((row:any)=>row.condition)}finally{vi.unstubAllGlobals()}
 };
 it('gefrierender Regen bestimmt nur den betroffenen Tag',async()=>{const [today,tomorrow]=await day(73,[[3,0,10,-1],[66,.2,60,-1]]);expect(today).toBe('Gefrierender Regen');expect(tomorrow).toBe('Schnee')});
 it('Gewitter geht vor',async()=>expect((await day(95,[[66,.2,60,-1]]))[0]).toBe('Gewitter'));
 it('ohne Menge und unter 30 % bleibt der Tagescode',async()=>expect((await day(73,[[66,0,20,-1]]))[0]).toBe('Schnee'));
 it('klar milde Luft löst kein Glatteis aus',async()=>expect((await day(73,[[66,.2,60,6]]))[0]).toBe('Schnee'));
});
