import {beforeAll,beforeEach,describe,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';

// Executes the shipped analysis itself; only the network answer is controlled.
type Row={temperature?:number;humidity?:number;dewPoint?:number;pressure?:number;localCorrection?:number;analysisMethod?:string};
type Runtime={hyperlocalAnalysis:(...args:unknown[])=>Promise<Row|null>};
let runtime:Runtime,background:Record<string,number>={};
const observedAt=()=>new Date(Date.now()-5*60000).toISOString();
const station=(index:number,overrides:Record<string,unknown>)=>({name:`Station ${index}`,stationId:`s${index}`,provider:'DWD Open Data',networkClass:'official',latitude:50+index*.03,longitude:7,distance:3500*index,height:100,timestamp:observedAt(),temperature:8,trustFactor:96,...overrides});
const analyse=(rows:unknown[],elevation=100,latitude=50)=>runtime.hyperlocalAnalysis(rows,latitude,7,elevation,{country_code:'DE'},undefined,true);

beforeAll(async()=>{
 const source=readFileSync(new URL('../../src/weather.ts',import.meta.url),'utf8');
 const built=buildSync({stdin:{contents:`${source}\nexport {hyperlocalAnalysis};`,resolveDir:fileURLToPath(new URL('../../src',import.meta.url)),loader:'ts'},bundle:true,format:'esm',platform:'node',write:false,logLevel:'error',define:{'import.meta.env':'{}'}});
 vi.stubGlobal('fetch',async(input:unknown)=>{
  const url=new URL(String(input instanceof Request?input.url:input));
  if(url.pathname!=='/v1/forecast')return new Response('{}',{status:404});
  const count=url.searchParams.get('latitude')!.split(',').length;
  return Response.json(Array.from({length:count},()=>({current:{time:'2026-12-23T13:15',interval:900,temperature_2m:8,relative_humidity_2m:90,dew_point_2m:6.5,pressure_msl:1010,wind_speed_10m:8,wind_direction_10m:250,wind_gusts_10m:15,visibility:9000,cloud_cover:100,is_day:1,...background}})));
 });
 runtime=await import(/* @vite-ignore */`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`) as Runtime;
});

// Model background everywhere: 8 °C, 90 %, dew point 6.5 °C. Distinct elevations avoid the analysis cache.
const minutesAgo=(minutes:number)=>new Date(Date.now()-minutes*60000).toISOString();
beforeEach(()=>{background={}});

describe('station departures act according to their evidence (#1045)',()=>{
 it('takes over most of a departure that a fresh comparable station 3.5 km away measures',async()=>{
  const result=await analyse([station(1,{temperature:11,humidity:78,dewPoint:7.3})],101);
  expect(result?.temperature).toBeGreaterThan(10);
  expect(result?.temperature).toBeLessThan(11);
 });
 it('lets the correction fade towards zero with age and distance',async()=>{
  const correction=async(distance:number,age:number,elevation:number)=>Math.abs((await analyse([station(1,{temperature:11,distance,timestamp:minutesAgo(age)})],elevation))?.localCorrection??0);
  const fresh=await correction(10000,5,102),older=await correction(10000,45,103),old=await correction(10000,72,104),far=await correction(42000,5,105);
  expect(fresh).toBeGreaterThan(1.5);
  expect(older).toBeLessThan(fresh);
  expect(old).toBeLessThan(.15);
  expect(far).toBeLessThan(.15);
 });
 it('does not carry a valley temperature or humidity to a summit without a comparable station',async()=>{
  const result=await analyse([station(1,{temperature:-4,humidity:100,pressure:1012,pressureReference:'QFF'}),station(2,{temperature:-4,humidity:100})],1500);
  expect(result?.pressure).toBeDefined();
  expect(result?.temperature).toBeUndefined();
  expect(result?.humidity).toBeUndefined();
 });
 it('uses the comparable station and ignores the valley one',async()=>{
  const result=await analyse([station(1,{temperature:-4}),station(2,{temperature:10,height:1400})],1501);
  expect(result?.temperature).toBeGreaterThan(8);
  expect(result?.temperature).toBeLessThanOrEqual(10.1);
 });
 it('keeps the cautious response in a stable night',async()=>{
  const rows=[station(1,{temperature:3,distance:14000}),station(2,{temperature:7.5,distance:15000}),station(3,{temperature:4,distance:16000})];
  background={is_day:0,wind_speed_10m:1,wind_gusts_10m:2,cloud_cover:0};
  const night=await analyse(rows,106);
  expect(night?.analysisMethod).toContain('stabile Nacht');
  background={};
  const day=await analyse(rows,107,50.02);
  expect(Math.abs(night?.localCorrection??0)).toBeLessThan(Math.abs(day?.localCorrection??0));
 });
});
