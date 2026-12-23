import {beforeAll,describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';
import {utciFromOutdoorState,type UtciOutdoorState} from '../../src/utci';
import {applyHyperlocalForecastHours,type ForecastLocalAnchor} from '../../src/forecastFusion';
import type {Hour} from '../../src/weather';

const KT=1852/3600;
const state:UtciOutdoorState={temperatureC:20,windKnots:10,humidityPercent:50,cloudPercent:50,uvIndex:2,isDay:true,elevationM:100};
const outdoor=(change:Record<string,unknown>)=>utciFromOutdoorState({...state,...change} as UtciOutdoorState);

describe('UTCI admits only its published domain and real inputs (#1045)',()=>{
 it.each(['temperatureC','windKnots','humidityPercent','cloudPercent','uvIndex'])('never replaces a missing %s',field=>{
  for(const value of [null,undefined,Number.NaN,'','5',true])expect(outdoor({[field]:value})).toBeNull();
 });
 it.each([
  ['temperature below -50 °C',{temperatureC:-50.1}],['temperature above 50 °C',{temperatureC:50.1,humidityPercent:5}],
  ['wind above 17 m/s',{windKnots:17.01/KT}],['negative wind',{windKnots:-1}],
  ['humidity above 100 %',{humidityPercent:101}],['negative UV index',{uvIndex:-1}],
  ['vapour pressure above 5 kPa',{temperatureC:38,humidityPercent:85}],['unknown day state',{isDay:undefined}],
 ])('rejects %s',(_,change)=>expect(outdoor(change)).toBeNull());
 it('keeps the exact limits, real calm and real zeros',()=>{
  expect(outdoor({windKnots:17/KT})?.utci).toBeTypeOf('number');
  expect(outdoor({temperatureC:-50})?.utci).toBeTypeOf('number');
  expect(outdoor({windKnots:0})?.utci).toBeCloseTo(outdoor({windKnots:.5/KT})!.utci,3);
  expect(outdoor({cloudPercent:0,uvIndex:0,elevationM:undefined})?.utci).toBeTypeOf('number');
 });
});

type Built<T>={exposed:T};
async function exposed<T>(file:string,name:string):Promise<T>{
 const source=readFileSync(new URL(`../../src/${file}`,import.meta.url),'utf8');
 const built=buildSync({stdin:{contents:`${source}\nexport const exposed=${name};`,resolveDir:fileURLToPath(new URL('../../src',import.meta.url)),loader:'ts'},bundle:true,format:'esm',platform:'node',write:false,logLevel:'error',define:{'import.meta.env':'{}'}});
 return (await import(/* @vite-ignore */`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`) as Built<T>).exposed;
}

describe('forecast fusion never relabels a rejected hour as UTCI',()=>{
 let canonical:(hour:Hour)=>Hour;
 beforeAll(async()=>{canonical=await exposed('forecastFusion.ts','withCanonicalUtci')});
 const hour=(change:Partial<Hour>)=>({temperature:5,wind:10,humidity:80,cloud:100,uvIndex:0,isDay:true,elevation:100,apparent:-5,apparentKind:'provider-fallback',...change}) as Hour;
 it('keeps the provider value in a storm above the wind limit',()=>expect(canonical(hour({wind:50}))).toMatchObject({apparent:-5,apparentKind:'provider-fallback'}));
 it.each([{wind:50},{cloud:Number.NaN},{temperature:38,humidity:85}])('drops a stale UTCI when the changed state is not admissible %#',change=>{
  const result=canonical(hour({...change,apparentKind:'utci'}));
  expect(result.apparent).toBeNaN();expect(result.apparentKind).toBeUndefined();
 });
 it('does not present air temperature as felt temperature after the local correction',()=>{
  const now=Date.UTC(2026,11,23,12),row=hour({epoch:now,time:'2026-12-23T12:00',cloud:Number.NaN,apparent:Number.NaN,apparentKind:undefined,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:3});
  const [result]=applyHyperlocalForecastHours([row],{active:true,sourceLabel:'Test',observed:{temperature:true},temperature:8,temperatureObservedAt:now} as ForecastLocalAnchor,now);
  expect(result.temperature).toBeGreaterThan(5);
  expect(result.apparent).toBeNaN();
 });
 it('still calculates an admissible hour',()=>{
  const result=canonical(hour({}));
  expect(result.apparentKind).toBe('utci');expect(result.apparent).toBeLessThan(-5);
 });
});

describe('mountain UTCI keeps missing inputs missing',()=>{
 type Mountain={hourly:Record<string,Array<number|null>>};
 let withUtci:(weather:unknown)=>Mountain;
 beforeAll(async()=>{withUtci=await exposed('mountainSports.ts','mountainWeatherWithUtci')});
 const base:Record<string,number|null>={temperature_2m:-10,wind_speed_10m:15,relative_humidity_2m:80,cloud_cover:100,uv_index:0,is_day:1,apparent_temperature:-19};
 const at=(change:Record<string,number|null>)=>withUtci({elevation:2500,latitude:47,longitude:11,timezone:'GMT',utc_offset_seconds:0,current:{},hourly:{time:['2026-12-23T12:00'],...Object.fromEntries(Object.entries({...base,...change}).map(([key,value])=>[key,[value]]))}}).hourly.apparent_temperature[0];
 it('leaves complete input unchanged',()=>expect(at({})).toBeCloseTo(-35.03,2));
 it.each(['temperature_2m','wind_speed_10m','relative_humidity_2m','cloud_cover','is_day'])('returns no UTCI without %s and never the differently defined provider value',key=>expect(at({[key]:null})).toBeNull());
 it('needs the UV index by day but not at night',()=>{
  expect(at({uv_index:null})).toBeNull();
  expect(at({uv_index:null,is_day:0})).toBeCloseTo(at({uv_index:0,is_day:0})!,6);
 });
 it('keeps storm hours assessable with the wind limited to the UTCI domain',()=>{
  expect(at({wind_speed_10m:60})).toBeCloseTo(at({wind_speed_10m:17/KT})!,1);
  expect(at({wind_speed_10m:60})!).toBeLessThan(at({wind_speed_10m:15})!);
 });
});
