import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {TextEncoder} from 'node:util';
import {applyForecastFusionHours,type ForecastFusionResult} from '../../src/forecastFusion';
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

describe('GeoSphere C-LAEF in the actual generated Worker fusion fetch',()=>{
 const HOUR=3600000;
 async function run(ageHours:number|null){
  const urls:string[]=[],days=['2026-12-26','2026-12-27','2026-12-28'],daily={time:days,temperature_2m_max:[4,5,null],temperature_2m_min:[-3,-2,null],wind_speed_10m_max:[9,8,null],wind_gusts_10m_max:[21,19,null],precipitation_sum:[1.2,null,null],weather_code:[73,3,null]};
  const fetch=async(input:unknown)=>{const url=String((input as {url?:string})?.url??input);urls.push(url);
   if(url.includes('/static/meta.json'))return ageHours===null?new Response('{}',{status:404}):Response.json({last_run_initialisation_time:Math.floor((Date.now()-ageHours*HOUR)/1000),update_interval_seconds:10800});
   return Response.json({timezone:'Europe/Vienna',utc_offset_seconds:3600,daily,hourly:{time:['2026-12-26T00:00'],temperature_2m:[1]}})};
  const worker=runInNewContext(code+'\n;({fetchForecastFusionModels,forecastFusionSelection,fusionWeightFactors,independentFusionRows})',{TextEncoder,fetch,URL,URLSearchParams,Response,Request,Headers,AbortController,setTimeout,clearTimeout},{timeout:5000});
  const model=worker.forecastFusionSelection(47.27,11.39,'AT').find((m:any)=>m.id==='geosphere_claef');
  return{worker,urls,result:(await worker.fetchForecastFusionModels([model],47.27,11.39,590,{})).results[0]};
 }
 it('admits a confirmed run in its own three-day request and keeps missing values missing',async()=>{
  const{result,urls,worker}=await run(6),request=new URL(urls.find(url=>url.includes('/v1/forecast'))!);
  expect(request.searchParams.get('models')).toBe('geosphere_claef_austria');
  expect(request.searchParams.get('forecast_days')).toBe('3');
  expect(result.successful).toBe(true);expect(result.initialisationTime).toBeTruthy();
  expect(result.days).toHaveLength(2);
  expect(result.days[1].precipitation).toBeNaN();
  expect(result.hours).toHaveLength(0);
  const at=(horizon:number)=>worker.independentFusionRows([{model:result,weight:1,day:result.days[0]}],horizon).length;
  expect([1,2,3].map(at)).toEqual([1,1,0]);
  const icon={tier:1,countries:['AT'],resolutionKm:2,runFreshness:1},context={lat:47.27,lon:11.39,country:'AT',regime:'winter'};
  expect(worker.fusionWeightFactors({...result,runFreshness:1},1,context).weight).toBeLessThan(worker.fusionWeightFactors(icon,1,context).weight);
 });
 it.each([[13],[null]])('drops the whole contribution when the original run is %s h old or unknown',async age=>{
  const{result}=await run(age as number|null);
  expect(result.successful).toBe(false);expect(result.days).toHaveLength(0);expect(result.hours).toHaveLength(0);
  expect(result.reason).toContain('Original-Modelllauf nicht bestätigt');
 });
});
