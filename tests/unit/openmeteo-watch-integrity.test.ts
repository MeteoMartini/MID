import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {TextEncoder} from 'node:util';
import {applyForecastFusionHours,mosmixContributions,type ForecastFusionResult} from '../../src/forecastFusion';
import type {Hour} from '../../src/weather';
const worker=readFileSync(new URL('../../worker/metar-proxy.js',import.meta.url),'utf8');
const code=worker.replace(/^export \{[^\n]*\};?\s*$/gm,'').replace(/^export default/m,'const midWorkerDefault =');
const api=runInNewContext(code+'\n;({parseForecastFusionModelPayload,repairAuthorityCandidates,independentFusionRows,FORECAST_FUSION_MODELS,weatherBundleIssues,coherentWeatherHours})',{TextEncoder},{timeout:5000});
function fixture(n:number){const h:Record<string,any>={time:Array.from({length:n+2},(_,i)=>new Date(Date.UTC(2026,10,29,i)).toISOString())};for(const [k,v]of Object.entries({temperature_2m:10,dew_point_2m:5,pressure_msl:1010,wind_speed_10m:5,wind_gusts_10m:8,wind_direction_10m:359,precipitation:.3/n,precipitation_probability:100,rain:.3/n,showers:0,snowfall:0,weather_code:61,cloud_cover:100,cloud_cover_low:100,relative_humidity_2m:90,cape:0,lifted_index:0,convective_inhibition:0,sunshine_duration:0,is_day:1}))h[k]=Array(n+2).fill(v);h.precipitation[n]=0;h.rain[n]=0;h.precipitation[n+1]=null;h.rain[n+1]=null;return{utc_offset_seconds:0,timezone:"UTC",daily:{time:["2026-11-29"],temperature_2m_max:[10],temperature_2m_min:[5]},hourly:h};}
const model={id:'knmi_harmonie_europe',apiIds:['knmi_harmonie_arome_europe']};
const parse=(p:ReturnType<typeof fixture>)=>api.parseForecastFusionModelPayload(p,model,'knmi_harmonie_arome_europe');
describe('Open-Meteo watch findings: actual generated Worker paths',()=>{
 it.each([3,6])('retains fractional %sh totals before presentation and trace-rain phase',n=>{
  const rows=parse(fixture(n)).hours;
  expect(rows).toHaveLength(n+2);
  expect(rows.slice(0,n).reduce((s:number,h:any)=>s+h.precipitation,0)).toBeCloseTo(.3,12);
  expect(rows.slice(0,n).reduce((s:number,h:any)=>s+h.rain,0)).toBeCloseTo(.3,12);
  expect(rows[0].precipitation).toBe(.3/n);
  expect(rows[0].code).toBe(61);
  expect(rows[n].precipitation).toBe(0);
  expect(rows[n+1].precipitation).toBeNaN();
  expect(rows[n+1].rain).toBeNaN();
 });
 it('rejects missing, invalid and negative hourly amounts instead of manufacturing zero',()=>{
  for(const missing of [null,undefined,NaN,Infinity,-1,false,'']){
   const p=fixture(3);
   for(const key of ['precipitation','rain','showers','snowfall'])p.hourly[key][0]=missing;
   const row=parse(p).hours[0];
   for(const key of ['precipitation','rain','showers','snowfall'])expect(row[key]).toBeNaN();
   expect(api.weatherBundleIssues(row)).toContain('Niederschlagsmenge fehlt');
  }
 });
 it('passes geographic KNMI bearings through unchanged without a second grid rotation',()=>{
  const p=fixture(6),bearings=[0,90,180,270,359,1,null,0];
  p.hourly.wind_direction_10m=bearings;
  p.hourly.wind_speed_10m[7]=0;
  const rows=parse(p).hours;
  bearings.slice(0,6).forEach((value,index)=>expect(rows[index].direction).toBe(value));
  expect(rows[6].direction).toBeNaN();
  expect(rows[7].wind).toBe(0);
 });
 it('keeps AIFS deterministic consensus but prevents reuse of ensemble PoP as weather repair',()=>{
  const aifs=api.FORECAST_FUSION_MODELS.find((m:any)=>m.id==='ecmwf_aifs');
  expect(aifs.precipitationProbabilitySource).toBe('ecmwf_aifs025_ensemble');
  expect(aifs.precipitationProbabilityIndependenceGroup).toBe('ecmwf-ensemble');
  expect(aifs.weatherRepairEligible).toBe(false);
  expect(api.repairAuthorityCandidates([{...aifs,successful:true}],1,'DE')).toHaveLength(0);
  const rows=api.independentFusionRows([{model:aifs,weight:1,day:{max:10,min:5}}],1);
  expect(rows).toHaveLength(1);
  expect(rows[0].model.id).toBe('ecmwf_aifs');
 });
});

describe('Strict hourly probability admission in both actual Open-Meteo parser paths',()=>{
 const makePayload=(probability:unknown)=>{
  const p=fixture(6);
  p.hourly.precipitation=Array(8).fill(0);
  p.hourly.rain=Array(8).fill(0);
  p.hourly.weather_code=Array(8).fill(3);
  p.hourly.precipitation_probability=Array(8).fill(probability);
  return p;
 };
 const runSingle=async(p:ReturnType<typeof fixture>)=>{
  // Mock only the transport in a fresh VM; execute the actual single-model parser.
  return await runInNewContext(code+'\n;fetchWithDeadline=async()=>({ok:true,text:async()=>JSON.stringify(payload)});fetchForecastFusionModel(model,52,5,undefined,{},false)',{TextEncoder,URLSearchParams,payload:p,model},{timeout:5000});
 };
 it.each([null,undefined,NaN,Infinity,-Infinity,-1,101,false,true,'0','85',''])('rejects invalid provider PoP %s without creating a dry or certain hour',async value=>{
  const p=makePayload(value);
  const batch=parse(p),single=await runSingle(p);
  expect(batch.successful).toBe(true);
  expect(single.successful).toBe(true);
  expect(batch.hours).toHaveLength(0);
  expect(single.hours).toHaveLength(0);
  expect(batch.weatherBundleReady).toBe(false);
  expect(single.weatherBundleReady).toBe(false);
 });
 it.each([null,undefined,false,true,'',' ','0x10','0b10',[],[0],{},NaN,Infinity,-Infinity])('keeps invalid provider temperatures missing across batch and single model paths: %s',async value=>{
  const p=makePayload(50);
  p.daily.temperature_2m_min=[value as unknown as number];
  p.hourly.temperature_2m[0]=value;
  const batch=parse(p),single=await runSingle(p);
  for(const result of [batch,single]){
   expect(result.successful).toBe(true);
   expect(result.days[0].max).toBe(10);
   expect(result.days[0].min).toBeNaN();
   expect(JSON.parse(JSON.stringify(result.days[0])).min).toBeNull();
  }
  expect(batch.hours[0].temperature).toBeNaN();
 });
 it.each([0,-8,12.5,'0',' -2.5 ','+3e1'])('preserves actual signed temperatures %s across both model paths',async value=>{
  const p=makePayload(50);
  p.daily.temperature_2m_max=[value as unknown as number];
  p.daily.temperature_2m_min=[-10];
  p.hourly.temperature_2m[0]=value;
  const batch=parse(p),single=await runSingle(p),expected=Number(value);
  for(const result of [batch,single]){
   expect(result.days[0].max).toBe(expected);
   expect(result.days[0].min).toBe(-10);
  }
  expect(batch.hours[0].temperature).toBe(expected);
 });
 it.each([0,25.5,85,100])('keeps valid numeric PoP %s and genuine zero precipitation',async value=>{
  const p=makePayload(value);
  for(const result of [parse(p),await runSingle(p)]){
   expect(result.successful).toBe(true);
   expect(result.hours).toHaveLength(8);
   expect(result.hours[0].precipitation).toBe(0);
   expect(result.hours[0].probability).toBe(value);
  }
 });
});

describe('Combined ICON response ownership and Open-Meteo amount integrity',()=>{
 const icon={id:'icon_d2',apiIds:['icon_d2','dwd_icon_d2']};
 const suffix=(section:Record<string,any>,id:string)=>Object.fromEntries(Object.entries(section).map(([key,value])=>[key==='time'?key:key+'_'+id,value]));
 it.each([3,6])('retains the %sh total and missing components in an owned suffixed response',n=>{
  const p=fixture(n),id='dwd_icon_d2';
  const input={...p,hourly:suffix(p.hourly,id),daily:suffix(p.daily,id)};
  const parsed=api.parseForecastFusionModelPayload(input,icon,id,true);
  expect(parsed.successful).toBe(true);
  expect(parsed.hours).toHaveLength(n+2);
  expect(parsed.hours.slice(0,n).reduce((sum:number,h:any)=>sum+h.precipitation,0)).toBeCloseTo(.3,12);
  expect(parsed.hours.slice(0,n).reduce((sum:number,h:any)=>sum+h.rain,0)).toBeCloseTo(.3,12);
  expect(parsed.hours[n].precipitation).toBe(0);
  expect(parsed.hours[n+1].precipitation).toBeNaN();
  expect(parsed.hours[n+1].rain).toBeNaN();
  expect(api.weatherBundleIssues(parsed.hours[n+1])).toContain('Niederschlagsmenge fehlt');
 });
 it('rejects a foreign precipitation owner instead of treating it as genuine ICON data',()=>{
  const p=fixture(3),id='dwd_icon_d2',hourly=suffix(p.hourly,id);
  hourly['precipitation_other_'+id]=hourly['precipitation_'+id];
  delete hourly['precipitation_'+id];
  expect(api.parseForecastFusionModelPayload({...p,hourly,daily:suffix(p.daily,id)},icon,id,true).successful).toBe(false);
 });
});


describe('Worker to canonical forecast: incomplete weather bundle admission',()=>{
 const epoch=Date.now()+3600000,time=new Date(epoch).toISOString();
 const valid={epoch,time,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:3,cloud:100,sunshineDuration:0,sourceId:'best_match',sourceLabel:'Best Match',sourceFamily:'best'};
 const base={epoch,time,precipitation:2,rain:2,showers:0,snowfall:0,probability:85,code:61,cloud:90,lowCloud:80,humidity:90,isDay:true,sunshineDuration:0,weatherSourceId:'local-original',precipitationAvailable:true,probabilityAvailable:true} as Hour;
 const anchor=(hour:unknown)=>({id:'best_match',label:'Best Match',family:'best',anchor:true,hours:[hour]});
 const consume=(row:unknown,hour:Hour=base)=>applyForecastFusionHours([hour],[],[],{active:true,weatherHours:[JSON.parse(JSON.stringify(row))]} as ForecastFusionResult)[0];
 it.each(['precipitation','rain','showers','snowfall'])('does not publish an incomplete %s bundle or overwrite the canonical base',field=>{
  for(const missing of [null,undefined,NaN,Infinity,-1,false,'','0']){
   const row={...valid,[field]:missing};
   expect(api.coherentWeatherHours([],anchor(row),'DE')).toEqual([]);
   expect(consume(row)).toBe(base);
   const unavailable={...base,precipitationAvailable:false,probabilityAvailable:false};
   expect(consume(row,unavailable)).toBe(unavailable);
  }
 });
 it.each(['probability','code'])('rejects invalid %s at the consumer boundary',field=>{
  for(const missing of [null,undefined,NaN,Infinity,-1,false,'','0',101])expect(consume({...valid,[field]:missing})).toBe(base);
 });
 it('retains a complete repair and genuine zero, including recovered availability',()=>{
  const result={id:'ecmwf_ifs',label:'IFS',family:'ecmwf',maxDays:15,tier:2,hours:[valid]};
  const repaired=api.coherentWeatherHours([result],anchor({...valid,precipitation:NaN}),'DE');
  expect(repaired).toHaveLength(1);
  expect(repaired[0].sourceId).toBe('ecmwf_ifs');
  const hour=consume(repaired[0],{...base,precipitationAvailable:false,probabilityAvailable:false});
  expect(hour.precipitation).toBe(0);expect(hour.precipitationAvailable).toBe(true);expect(hour.probabilityAvailable).toBe(true);expect(hour.precipitationComponentsAvailable).toEqual({rain:true,showers:true,snowfall:true});
  expect(hour.weatherSourceId).toBe('ecmwf_ifs');
 });
});

describe('Reparaturstunde und Glatteis',()=>{
 const epoch=Date.now()+144*3600e3;
 const glaze={time:'x',epoch,temperature:-1,precipitation:1.5,rain:1.5,showers:0,snowfall:0,probability:70,code:66,cloud:98,lowCloud:95,humidity:97,cape:0,sunshineDuration:0,isDay:true};
 const repair=(id:string,donor:Record<string,unknown>,basis:Record<string,unknown>={})=>{
  const {tier,maxDays}=api.FORECAST_FUSION_MODELS.find((model:any)=>model.id===id);
  return api.coherentWeatherHours([{id,label:id,family:id,tier,maxDays,hours:[{...glaze,code:61,...donor}]}],{id:'best_match',label:'Best Match',hours:[{...glaze,sunshineDuration:NaN,...basis}]},'DE')[0];
 };
 it.each([56,57,66,67])('ein Modell ohne Glatteisfeld löscht den Glatteiscode %s nicht',code=>{
  const hour=repair('ecmwf_ifs',{},{code});
  expect(hour.sourceId).toBe('ecmwf_ifs');
  expect(hour.code).toBe(code);
  expect(hour.repairReason).toContain('Glatteis');
 });
 it('ein Modell mit eigenem Glatteisfeld behält sein Urteil',()=>{
  for(const id of ['icon_global','gfs'])expect(repair(id,{}).code).toBe(61);
 });
 it('Schnee, Trockenheit, Gewitter, Plusgrade und fehlende Temperatur der Ersatzstunde bleiben maßgeblich',()=>{
  expect(repair('ecmwf_ifs',{code:73,rain:0,snowfall:1.05}).code).toBe(73);
  expect(repair('ecmwf_ifs',{code:3,rain:0,precipitation:0}).code).toBe(3);
  expect(repair('ecmwf_ifs',{code:95}).code).toBe(95);
  expect(repair('ecmwf_ifs',{temperature:3}).code).toBe(61);
  expect(repair('ecmwf_ifs',{temperature:NaN}).code).toBe(61);
 });
 it('der erhaltene Code erreicht die App-Stunde',()=>{
  const time=new Date(epoch).toISOString(),base={...glaze,time,dewPoint:-1.4,precipitationAvailable:true,probabilityAvailable:true} as unknown as Hour;
  const shown=(row:unknown)=>applyForecastFusionHours([base],[],[],{active:true,weatherHours:[JSON.parse(JSON.stringify(row))]} as ForecastFusionResult)[0].code;
  const hour={...repair('ecmwf_ifs',{}),time};
  expect(shown(hour)).toBe(66);
  expect(shown({...hour,code:61})).toBe(61);
 });
 it('ohne Glatteis im Basismodell entsteht keines',()=>{
  expect(repair('ecmwf_ifs',{},{code:63}).code).toBe(61);
 });
});

describe('MOSMIX field origin, complete days and field-wise model weights (#422)',()=>{
 const HOUR=3600000,start=Date.UTC(2026,11,31,12);
 const weather=(fallback?:Record<string,unknown>)=>Array.from({length:60},(_,i)=>({timestamp:new Date(start+i*HOUR).toISOString(),source_id:1,temperature:i<20?-i:5,dew_point:-20,pressure_msl:1000,wind_speed:18.52,wind_gust_speed:37.04,precipitation:0,precipitation_probability:0,...(fallback?{fallback_source_ids:fallback}:{})}));
 const sources=[{id:1,observation_type:'forecast',station_name:'GIPFEL',height:2960,distance:400},{id:2,observation_type:'forecast',station_name:'TAL',height:800,distance:7800},{id:3,observation_type:'historical',station_name:'MESSUNG',height:2960,distance:100}];
 class Clock extends Date{constructor(...args:any[]){if(args.length)super(...(args as [number]));else super(start)}static now(){return start}}
 const worker=runInNewContext(code+'\n;({fetchMosmixForecast,forecastFusionResponse})',{TextEncoder,URL,URLSearchParams,Response,Request,Headers,AbortController,DOMException,Intl,setTimeout,clearTimeout,Date:Clock,fetch:async(input:any)=>String(input?.url??input).includes('brightsky')?Response.json(current):new Response('',{status:404})},{timeout:5000});
 let current:unknown;
 const load=async(fallback?:Record<string,unknown>)=>{current={sources,weather:weather(fallback)};return worker.fetchMosmixForecast(47.42,10.98,2960,'DE')};
 it('leaves primary values untouched and takes daily extremes only from complete days',async()=>{
  const plain=await load();
  expect(plain.hours[0]).toMatchObject({temperature:0,pressure:1000});expect(plain.hours[0].fieldQuality).toBeUndefined();expect(plain.fieldFallbacks).toBeUndefined();
  expect(plain.days.map((day:any)=>day.date)).not.toContain('2026-12-31');
 });
 it('gives substitute values the suitability of their own point',async()=>{
  const result=await load({pressure_msl:2,temperature:null});
  expect(result.hours[0].pressure).toBe(1000);
  expect(result.hours[0].fieldQuality.pressure).toBeLessThan(result.quality);
  expect(result.fieldFallbacks).toEqual([expect.objectContaining({field:'pressure',stationName:'TAL',stationElevation:800,hours:60})]);
 });
 it.each([['valley wind on a summit',{wind_speed:2,wind_gust_speed:2},['wind','gust']],['unknown point',{pressure_msl:99},['pressure']],['observation instead of forecast',{dew_point:3},['dewPoint']]])('keeps %s missing instead of blending it',async(_,fallback,fields)=>{
  const result=await load(fallback as Record<string,unknown>);
  for(const field of fields as string[])expect(result.hours[0][field]).toBeUndefined();
  expect(result.hours[0].temperature).toBe(0);expect(result.hours[1].precipitation).toBe(0);
 });
 it('discloses only shares that the correction really applies',()=>{
  const now=start,row=(i:number,extra:object)=>({time:'',epoch:now+i*HOUR,temperature:1,wind:0,gust:Number.NaN,...extra});
  const fusion={active:true,mosmix:{available:true,applied:true,quality:.9},hours:[row(1,{pressure:1000,fieldQuality:{pressure:.5}}),row(20,{})],weatherHours:[{epoch:now+20*HOUR,mosmixPrecipitationWeight:.115}]} as unknown as ForecastFusionResult;
  const shares=mosmixContributions(fusion,24,now);
  expect(shares.temperature).toEqual({hours:2,min:expect.closeTo(.162,6),max:expect.closeTo(.342,6)});
  expect(shares.wind?.hours).toBe(2);expect(shares.gust).toBeUndefined();expect(shares.dewPoint).toBeUndefined();
  expect(shares.pressure?.max).toBeCloseTo(.18*.35*.5,8);expect(shares.precipitation).toEqual({hours:1,min:.115,max:.115});
  expect(mosmixContributions({...fusion,active:false},24,now)).toEqual({});
 });
 it('does not let a model without gusts dilute its group or count as a contributor',async()=>{
  const date=['2027-01-01','2027-01-02'],daily=(gust:number|null)=>({time:date,temperature_2m_max:[5,5],temperature_2m_min:[1,1],wind_speed_10m_max:[gust===null?null:10,10],wind_gusts_10m_max:[gust,gust],precipitation_sum:[0,0],precipitation_probability_max:[0,0],weather_code:[3,3],sunshine_duration:[0,0]});
  const respond=(withAifs:boolean)=>async(input:any)=>{const url=new URL(String(input?.url??input)),id=url.searchParams.get('models')||'';if(!url.pathname.includes('/v1/forecast')||id.includes(','))return new Response('{}',{status:503});
   const gust=({best_match:20,ecmwf_ifs:40,ecmwf_aifs025_single:null,gfs_seamless:40,gfs_global:40,icon_global:40,dwd_icon:40} as Record<string,number|null>)[id];
   if(gust===undefined||id.includes('aifs')&&!withAifs)return new Response('{}',{status:400});
   return Response.json({timezone:'America/New_York',utc_offset_seconds:0,daily:daily(gust),hourly:{time:[]}})};
  const run=async(withAifs:boolean)=>{const w=runInNewContext(code+'\n;({forecastFusionResponse})',{TextEncoder,URL,URLSearchParams,Response,Request,Headers,AbortController,DOMException,Intl,setTimeout,clearTimeout,Date:Clock,fetch:respond(withAifs)},{timeout:5000});return(await w.forecastFusionResponse(new URL('https://x/?lat=40.7&lon=-74&country=US'),{})).json()};
  const without=await run(false),including=await run(true),contributors=including.diagnostics.weightingByDate[0].contributors,aifs=contributors.find((row:any)=>row.id==='ecmwf_aifs');
  expect(without.diagnostics.weightingByDate[0].changed).toContain('gust');
  expect(aifs).toMatchObject({windWeight:0,gustWeight:0});expect(aifs.normalizedWeight).toBeGreaterThan(0);
  expect(including.modelDays[0].gust).toBeCloseTo(without.modelDays[0].gust,1);
  expect(including.sources.find((row:any)=>row.id==='ecmwf_aifs')).toMatchObject({usedInCanonical:false,usedDays:0});
  expect(including.sources.find((row:any)=>row.id==='ecmwf_ifs').usedDays).toBeGreaterThan(0);
 });
});

describe('Supply of the forecast fusion under quota limits and outside regional grids (#422)',()=>{
 const start=Date.UTC(2027,0,1,0),date=['2027-01-01','2027-01-02'];
 const daily={time:date,temperature_2m_max:[5,5],temperature_2m_min:[1,1],wind_speed_10m_max:[10,10],wind_gusts_10m_max:[20,20],precipitation_sum:[0,0],precipitation_probability_max:[0,0],weather_code:[3,3]};
 const harness=(batch:(attempt:number)=>Response,single:(id:string)=>Response=()=>Response.json({timezone:'Europe/Berlin',utc_offset_seconds:3600,daily,hourly:{time:[]}}))=>{
  let now=start,attempts=0;const forecasts:string[]=[],metadata:string[]=[];
  class Clock extends Date{constructor(...args:any[]){if(args.length)super(...(args as [number]));else super(now)}static now(){return now}}
  // Waiting advances the controlled clock; request deadlines never fire.
  const setTimer=(callback:()=>void,delay=0)=>{if(delay<=8200&&delay!==2500&&delay!==7000&&delay!==8000){now+=delay;queueMicrotask(callback)}return 0};
  const worker=runInNewContext(code+'\n;({forecastFusionResponse,forecastFusionSelection,fusionModelApplies,FORECAST_FUSION_MODELS})',{TextEncoder,TextDecoder,URL,URLSearchParams,Response,Request,Headers,AbortController,DOMException,Intl,setTimeout:setTimer,clearTimeout:()=>{},queueMicrotask,Date:Clock,fetch:async(input:any)=>{
   const url=new URL(String(input?.url??input)),ids=url.searchParams.get('models')||'';
   if(url.pathname.endsWith('/meta.json')){metadata.push(url.pathname.split('/')[2]);return Response.json({last_run_initialisation_time:start/1000-6*3600,last_run_availability_time:start/1000-3*3600,update_interval_seconds:21600})}
   if(!url.hostname.endsWith('open-meteo.com')||!url.pathname.includes('/v1/forecast'))return new Response('{}',{status:503});
   forecasts.push(ids);return ids.includes(',')?batch(++attempts):single(ids);
  }},{timeout:5000}) as any;
  return{worker,forecasts,metadata,run:async()=>{const response=await worker.forecastFusionResponse(new URL('https://x/?mode=forecast-fusion&lat=50.81&lon=7.03&country=DE&elevation=55'),{});return{cache:response.headers.get('cache-control'),body:await response.json()}}};
 };
 const limited=()=>Response.json({error:true,reason:'Minutely API request limit exceeded.'},{status:429});
 const complete=(ids:string[])=>Response.json({timezone:'Europe/Berlin',utc_offset_seconds:3600,daily:Object.assign({time:date},...ids.flatMap(id=>Object.entries(daily).filter(([key])=>key!=='time').map(([key,values])=>({[`${key}_${id}`]:values})))),hourly:{time:[]}});
 it('waits out a short limit once and then delivers every model',async()=>{
  const h=harness(attempt=>attempt===1?limited():complete(h.forecasts.at(-1)!.split(',')));const{cache,body}=await h.run();
  expect(h.forecasts.filter(ids=>ids.includes(','))).toHaveLength(2);
  expect(body.degraded).toBeUndefined();expect(cache).toContain('max-age=1200');
  expect(body.sources.filter((row:any)=>row.successful).length).toBeGreaterThan(10);
 });
 it('does not answer an exhausted quota with one request per model and marks the result',async()=>{
  const h=harness(limited,()=>limited());const{cache,body}=await h.run();
  expect(h.forecasts.length).toBeLessThanOrEqual(3);expect(body.degraded).toBe(true);
  expect(cache).toBe('public, max-age=60');
  expect(body.sources.every((row:any)=>!row.successful)).toBe(true);
 });
 it('still isolates a rejected batch model by model without calling it degraded',async()=>{
  const h=harness(()=>Response.json({error:true,reason:'bad model'},{status:400}));const{body}=await h.run();
  expect(h.forecasts.filter(ids=>!ids.includes(',')).length).toBeGreaterThan(10);expect(body.degraded).toBeUndefined();
  expect(body.sources.find((row:any)=>row.id==='ecmwf_ifs').successful).toBe(true);
 });
 it('looks up the run of every delivering model',async()=>{
  const h=harness(()=>complete(h.forecasts.at(-1)!.split(',')));const{body}=await h.run();
  const delivering=body.sources.filter((row:any)=>row.successful&&row.id!=='best_match');
  expect(delivering.length).toBeGreaterThan(12);
  expect(delivering.filter((row:any)=>!row.initialisationTime).map((row:any)=>row.id)).toEqual([]);
  expect(h.metadata.length).toBeLessThan(30);expect(h.metadata).toContain('meteofrance_arome_france_hd');
 });
 it('uses AROME with daily values and the published MET Nordic id',()=>{
  const ids=(id:string)=>[...harness(limited).worker.FORECAST_FUSION_MODELS.find((row:any)=>row.id===id).apiIds];
  expect(ids('meteofrance_arome')).toEqual(['meteofrance_arome_seamless','meteofrance_arome_france']);expect(ids('metno_nordic')).toEqual(['metno_nordic']);
 });
 // Measured against the forecast API on 2027-01-01.
 it.each([['icon_d2',[[50.81,7.03],[47.27,11.39],[53.55,10]],[[52.23,21],[47.5,19.04],[48.39,-4.49]]],['knmi_harmonie',[[52.37,4.9],[50.81,7.03]],[[48.14,11.58],[48.85,2.35]]],['chmi_aladin_cz',[[50.08,14.44]],[[48.14,11.58],[48.21,16.37],[47.5,19.04]]],['chmi_aladin_ce',[[50.81,7.03],[44.43,26.1]],[[53.35,-6.26],[59.9,10.75],[38.7,-9.1]]],['knmi_harmonie_europe',[[48.21,16.37],[59.9,10.75]],[[44.43,26.1]]],['hrrr',[[40.71,-74.01]],[[53.5,-113.5]]]] as [string,number[][],number[][]][])('asks %s only inside its grid',(id,inside,outside)=>{
  const{worker}=harness(limited),model=worker.FORECAST_FUSION_MODELS.find((row:any)=>row.id===id),applies=([lat,lon]:number[])=>worker.fusionModelApplies(model,lat,lon,'');
  expect(inside.map(applies)).toEqual(inside.map(()=>true));expect(outside.map(applies)).toEqual(outside.map(()=>false));
 });
});
