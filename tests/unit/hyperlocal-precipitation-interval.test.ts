import {beforeAll,describe,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';

// Executes the shipped analysis itself; only the network answer is controlled.
type Row={precipitation?:number;precipitationMinutes?:number;fieldSources?:Record<string,Array<{stationId?:string}>|undefined>};
type Runtime={hyperlocalAnalysis:(...args:unknown[])=>Promise<Row|null>;robustBlendStations:(rows:unknown[],elevation?:number)=>Row|null};
let runtime:Runtime,requested:string[]=[];
let quarterHour:(index:number)=>number=()=>0;
const observedAt=()=>new Date(Date.now()-5*60000).toISOString();
const station=(index:number,overrides:Record<string,unknown>)=>({name:`Station ${index}`,stationId:`s${index}`,provider:'DWD Open Data',networkClass:'official',latitude:50+index*.03,longitude:7,distance:3500*index,height:100,timestamp:observedAt(),temperature:8,trustFactor:96,...overrides});
const analyse=(rows:unknown[],elevation=100)=>runtime.hyperlocalAnalysis(rows,50,7,elevation,{country_code:'DE'},undefined,true);

beforeAll(async()=>{
 const source=readFileSync(new URL('../../src/weather.ts',import.meta.url),'utf8');
 const built=buildSync({stdin:{contents:`${source}\nexport {hyperlocalAnalysis,robustBlendStations};`,resolveDir:fileURLToPath(new URL('../../src',import.meta.url)),loader:'ts'},bundle:true,format:'esm',platform:'node',write:false,logLevel:'error',define:{'import.meta.env':'{}'}});
 vi.stubGlobal('fetch',async(input:unknown)=>{
  const url=new URL(String(input instanceof Request?input.url:input));
  if(url.pathname!=='/v1/forecast')return new Response('{}',{status:404});
  requested.push(url.searchParams.get('current')??'');
  const count=url.searchParams.get('latitude')!.split(',').length;
  return Response.json(Array.from({length:count},(_,index)=>({current:{time:'2026-12-23T13:15',interval:900,temperature_2m:8,relative_humidity_2m:90,dew_point_2m:6.5,pressure_msl:1010,wind_speed_10m:8,wind_direction_10m:250,wind_gusts_10m:15,visibility:9000,cloud_cover:100,precipitation:quarterHour(index),is_day:1}})));
 });
 runtime=await import(/* @vite-ignore */`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`) as Runtime;
});

describe('station precipitation keeps one accumulation basis (#1045)',()=>{
 it.each([1,4,12,20])('does not dilute steady rain of %s mm/h that station and model agree on',async rate=>{
  quarterHour=()=>rate/4;
  const result=await analyse([station(1,{precipitation:rate,precipitationMinutes:60})],100+rate);
  expect(result?.precipitationMinutes).toBe(60);
  expect(result?.precipitation).toBeCloseTo(rate,6);
 });
 it('never presents rain that only the model has at the target as a station observation',async()=>{
  quarterHour=index=>index===0?1.25:0;
  const result=await analyse([station(1,{precipitation:0,precipitationMinutes:60}),station(2,{precipitation:0,precipitationMinutes:10})],140);
  expect(result?.precipitation).toBe(0);
 });
 it('keeps an observed zero apart from a missing amount',async()=>{
  quarterHour=()=>2;
  expect((await analyse([station(1,{precipitation:0,precipitationMinutes:60})],160))?.precipitation).toBe(0);
  expect((await analyse([station(1,{})],161))?.precipitation).toBeUndefined();
 });
 // KOSTRA-DWD-2010R grid 61/84: 10.4 mm/10 min returns every 2 years, 23.7 mm/10 min every 100 years.
 it.each([[10.4,10],[23.7,10],[29,15],[75,60]])('admits a heavy but real sum of %s mm in %s min as a named observation',async(amount,minutes)=>{
  const result=await analyse([station(1,{precipitation:amount,precipitationMinutes:minutes})],200+amount);
  expect(result?.precipitation).toBeCloseTo(amount*60/minutes,6);
  expect(result?.fieldSources?.precipitation?.map(source=>source.stationId)).toEqual(['s1']);
 });
 it('does not report dry when the nearer of two stations measures a downpour',async()=>{
  const result=await analyse([station(1,{precipitation:23.7,precipitationMinutes:10}),station(2,{precipitation:0,precipitationMinutes:10})],260);
  expect(result?.precipitation).toBeGreaterThan(60);
  expect(result?.precipitation).toBeLessThan(142.2);
 });
 it.each([[5,0],[0,5]])('keeps the best gauge within 5 km (%s mm/10 min) although two farther ones report %s mm',async(near,far)=>{
  const result=await analyse([station(1,{precipitation:near,precipitationMinutes:10}),station(2,{precipitation:far,precipitationMinutes:10}),station(3,{precipitation:far,precipitationMinutes:10})],280+near);
  expect(result?.fieldSources?.precipitation?.map(source=>source.stationId)).toContain('s1');
  expect(result?.precipitation).toBeGreaterThan(0);
  expect(result?.precipitation).toBeLessThan(30);
 });
 it('still rejects an isolated amount when even the best gauge is farther than 5 km',async()=>{
  const result=await analyse([station(2,{precipitation:5,precipitationMinutes:10}),station(3,{precipitation:0,precipitationMinutes:10}),station(4,{precipitation:0,precipitationMinutes:10})],290);
  expect(result?.precipitation).toBe(0);
 });
 it('treats a coding fault as missing, never as rain, zero or a clipped amount',async()=>{
  const fault={precipitation:990,precipitationMinutes:10};
  expect((await analyse([station(1,fault)],270))?.precipitation).toBeUndefined();
  expect((await analyse([station(1,fault),station(2,{})],271))?.precipitation).toBeUndefined();
  expect((await analyse([station(1,fault),station(2,{precipitation:2,precipitationMinutes:10})],272))?.precipitation).toBeCloseTo(12,6);
 });
 it('names the stations that actually supply the amount',async()=>{
  const result=await analyse([station(1,{precipitation:2,precipitationMinutes:60}),station(2,{})],180);
  expect(result?.fieldSources?.precipitation?.map(source=>source.stationId)).toEqual(['s1']);
 });
 it('does not request a model amount that the analysis cannot compare',()=>{
  expect(requested.length).toBeGreaterThan(0);
  for(const fields of requested)expect(fields.split(',')).not.toContain('precipitation');
 });
 it('converts 10-minute and hourly sums before averaging them',()=>{
  const mixed=runtime.robustBlendStations([station(1,{precipitation:1,precipitationMinutes:10}),station(1,{stationId:'b',precipitation:6,precipitationMinutes:60})],100);
  expect(mixed?.precipitation).toBeCloseTo(6,6);
  expect(mixed?.precipitationMinutes).toBe(60);
 });
 it('leaves the interval undefined when no station reports an amount',()=>{
  const dry=runtime.robustBlendStations([station(1,{}),station(2,{})],100);
  expect(dry?.precipitation).toBeUndefined();
  expect(dry?.precipitationMinutes).toBeUndefined();
 });
});
