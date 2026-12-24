import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {transformSync} from 'esbuild';
import {localBackgroundNumber,localBackgroundDeparture,decodeHyperlocalBackgroundRows,decodeHyperlocalBackgroundCache} from '../../src/weather';

const now=Date.UTC(2026,10,28,12),key='model|target|station',ttl=30*60000;
const target={current:{temperature_2m:0,relative_humidity_2m:null,precipitation:0,wind_speed_10m:0,wind_direction_10m:0,cloud_cover:false,is_day:0,pressure_msl:1013}};
const station={current:{temperature_2m:-5,wind_speed_10m:null}};
const rows=decodeHyperlocalBackgroundRows([target,station],2)!;
const record=JSON.parse(JSON.stringify({at:now-1000,sourceKey:key,value:{modelId:'test',modelLabel:'Test',rows}}));
const cache=(r:unknown=record,k=key,n=2,age=ttl,t=now)=>decodeHyperlocalBackgroundCache(r,k,n,age,t);
const read=(path:string)=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');

describe('hyperlocal background NoData and cache migration (#1045)',()=>{
 it.each([null,undefined,'',' ','0',false,true,[],{},NaN,Infinity,-Infinity])('rejects invalid provider scalar %s',value=>{
  expect(localBackgroundNumber(value)).toBeUndefined();
 });
 it.each([0,-5,1.25,1013,360])('keeps finite numeric scalar %s',value=>expect(localBackgroundNumber(value)).toBe(value));
 it.each([[10,10,0],[0,2,-2],[2,0,2],[null,0,NaN],[0,null,NaN],[undefined,5,NaN],[5,NaN,NaN]])('requires both valid residual operands (%s, %s)',(a,b,expected)=>{
  expect(localBackgroundDeparture(a,b)).toBe(expected);
 });
 it('keeps genuine zeros and partial fields independently, without a fabricated temperature or wind',()=>{
  expect(rows[0]).toMatchObject({temperature:0,windSpeed:0,windDirection:0,isDay:0,pressure:1013});
  expect(rows[0].humidity).toBeUndefined();expect(rows[0].cloudCover).toBeUndefined();
  expect(rows[1].temperature).toBe(-5);expect(rows[1].windSpeed).toBeUndefined();
  // current.precipitation covers only 15 minutes and must not enter the hourly station analysis.
  expect(rows[0]).not.toHaveProperty('precipitation');
  expect(decodeHyperlocalBackgroundRows(target,1)).toHaveLength(1);
 });
 it.each([[[target],2],[[target,target],1],[[target,null],2],[[target,{}],2],[[target,{current:[]}],2],[[target,{current:null}],2],[[],0]] as const)('rejects malformed or mis-sized batch %#',(raw,count)=>expect(decodeHyperlocalBackgroundRows(raw,count)).toBeUndefined());
 it('round-trips valid v2 data and accepts the exact TTL boundary',()=>{
  expect(cache()?.value.rows[0].windSpeed).toBe(0);
  expect(cache()?.value.rows[0].humidity).toBeUndefined();
  expect(cache({...record,at:now-ttl})).toBeDefined();
 });
 it.each([{...record,at:null},{...record,at:String(now-1000)},{...record,at:now+1},{...record,at:now-ttl-1},{...record,sourceKey:'other'},{...record,value:{...record.value,rows:[{}]}},{...record,value:{...record.value,rows:[{},null]}},{...record,value:{...record.value,rows:[{windSpeed:null},{}]}},{...record,value:{...record.value,rows:[{temperature:'0'},{}]}},{...record,value:{...record.value,rows:[{windDirection:false},{}]}},{...record,value:{...record.value,rows:[{precipitation:0},{}]}},{...record,value:{...record.value,modelId:''}},{...record,value:{...record.value,modelLabel:null}}])('rejects invalid persisted evidence %#',value=>expect(cache(value)).toBeUndefined());
 it('keeps legacy cache only in bounded eviction, not on the read path; protects scalar and circular residuals',()=>{
  const source=read('src/weather-src/10-observations-specialized.tsfrag');
  expect(source).toContain("const LOCAL_BACKGROUND_STORAGE_PREFIX='mid:hyperlocal-background:v2:'");
  expect(source).toContain("const LOCAL_BACKGROUND_LEGACY_PREFIX='mid:hyperlocal-background:v1:'");
  expect(source).toContain('[LOCAL_BACKGROUND_STORAGE_PREFIX,LOCAL_BACKGROUND_LEGACY_PREFIX],16,LOCAL_BACKGROUND_STALE_MS');
  expect(source).toContain('localBackgroundStorageKey(key))');
  expect(source).toContain('residual:localBackgroundDeparture(observed,base)');
  expect(source).toContain('localBackgroundNumber(target[bgKey])===undefined');
  expect(source).toContain('targetDirection=localBackgroundNumber(target.windDirection)??Number.NaN');
  expect(source).toContain('observed=stationObservationNumber(station.windDirection)');
  expect(source).toContain('rawStored=readStoredLocalBackground(key,Math.min(points.length,18))');
  const fragments=['00-types-models-search.tsfrag','10-observations-specialized.tsfrag','20-mapping-day-character.tsfrag','30-ensemble-climate-hazards.tsfrag'];
  expect(read('src/weather.ts')).toBe(fragments.map(p=>read('src/weather-src/'+p)).join(''));
 });
});


// Compile the actual canonical function bodies with a controlled clock, storage
// decoder and network adapter. Do not duplicate the cache implementation in tests.
type TestBackgroundValue={modelId:string;modelLabel:string;rows:Array<{temperature?:number;windSpeed?:number}>};
type TestBackgroundEntry={at:number;value:TestBackgroundValue};
function cacheRuntime(){
 const source=read('src/weather-src/10-observations-specialized.tsfrag');
 const prefixes=['const localBackgroundCache=','function localBackgroundCacheAgeValid(','function rememberLocalBackground(','const LOCAL_BACKGROUND_FRESH_MS=','const LOCAL_BACKGROUND_STALE_MS=','async function localBackground('];
 const body=prefixes.map(prefix=>{
  const lines=source.split('\n').filter(line=>line.startsWith(prefix));
  expect(lines).toHaveLength(1);return lines[0];
 }).join('\n');
 const code=transformSync(body,{loader:'ts',target:'es2022'}).code;
 let time=now,calls=0;
 const persisted=new Map<string,unknown>();
 const value=(temperature:number):TestBackgroundValue=>({modelId:'test',modelLabel:'Test',rows:[{temperature,windSpeed:0}]});
 let network=async()=>{throw new Error('offline') as Error;};
 let fetchRows:()=>Promise<TestBackgroundValue['rows']>=network;
 const runtime=new Function('Date','hyperlocalBackgroundModelCandidates','localBackgroundKey','readStoredLocalBackground','fetchLocalBackground','hyperlocalBackgroundModelLabel','writeStoredLocalBackground',code+'\nreturn {localBackground,localBackgroundCache};')(
  {now:()=>time},()=>['test'],(points:Array<{lat:number}>)=>String(points[0].lat),
  (k:string,n:number)=>decodeHyperlocalBackgroundCache(persisted.get(k),k,n,ttl,time)??null,
  async()=>{calls++;return fetchRows();},()=> 'Test',
  (k:string,v:TestBackgroundValue,at:number)=>persisted.set(k,{at,sourceKey:k,value:v})
 ) as {localBackground:(points:Array<{lat:number;lon:number}>,context?:unknown,signal?:AbortSignal)=>Promise<TestBackgroundValue>;localBackgroundCache:Map<string,TestBackgroundEntry>};
 return {memory:runtime.localBackgroundCache,value,seed:(id:number,at:number,t:number)=>persisted.set(String(id),{at,sourceKey:String(id),value:value(t)}),
  clock:(t:number)=>{time=t;},fetch:(fn:()=>Promise<TestBackgroundValue['rows']>)=>{fetchRows=fn;},
  calls:()=>calls,get:(id=0,signal?:AbortSignal)=>runtime.localBackground([{lat:id,lon:0}],undefined,signal)};
}
describe('hyperlocal background runtime clock and bounded cache (#1045)',()=>{
 it('rejects future memory and retains valid persistent data; rejects future persisted data with valid memory',async()=>{
  const r=cacheRuntime();
  r.memory.set('0',{at:now+1,value:r.value(99)});r.seed(0,now-1,0);
  expect((await r.get()).rows[0]).toEqual({temperature:0,windSpeed:0});
  expect(r.memory.get('0')?.at).toBe(now-1);
  r.memory.set('1',{at:now,value:r.value(1)});r.seed(1,now+1,99);
  expect((await r.get(1)).rows[0].temperature).toBe(1);expect(r.calls()).toBe(0);
  r.memory.set('2',{at:now+1,value:r.value(99)});r.seed(2,now+1,99);
  await expect(r.get(2)).rejects.toThrow('offline');expect(r.memory.has('2')).toBe(false);
 });
 it.each([[-1,false,false],[0,true,true],[300000,true,true],[300001,true,false],[1800000,true,false],[1800001,false,false]] as const)('checks exact freshness and stale bounds at age %s ms',async(age,accepted,fresh)=>{
  const r=cacheRuntime();r.memory.set('0',{at:now-age,value:r.value(0)});
  if(accepted)expect((await r.get()).rows[0].temperature).toBe(0);
  else await expect(r.get()).rejects.toThrow('offline');
  expect(r.calls()).toBe(fresh?0:1);
 });
 it.each([-1,1800001])('rechecks fallback age after the clock changes during a failed request (%s)',async(age)=>{
  const r=cacheRuntime(),at=now-360000;r.memory.set('0',{at,value:r.value(0)});
  r.fetch(async()=>{r.clock(at+age);throw new Error('network failed');});
  await expect(r.get()).rejects.toThrow('network failed');
 });
 it('bounds every successful restore and fetch to 24 entries, evicting the oldest',async()=>{
  const r=cacheRuntime();
  for(let i=0;i<100;i++){r.seed(i,now-1000+i,i);expect((await r.get(i)).rows[0].temperature).toBe(i);expect(r.memory.size).toBeLessThanOrEqual(24);}
  expect([...r.memory.keys()]).toEqual(Array.from({length:24},(_,i)=>String(i+76)));expect(r.calls()).toBe(0);
  r.fetch(async()=>[{temperature:0}]);
  for(let i=100;i<140;i++){r.clock(now+i);await r.get(i);expect(r.memory.size).toBeLessThanOrEqual(24);}
  expect([...r.memory.keys()]).toEqual(Array.from({length:24},(_,i)=>String(i+116)));expect(r.calls()).toBe(40);
 });
 it('does not use a stale fallback for an aborted network request',async()=>{
  const r=cacheRuntime();r.memory.set('0',{at:now-360000,value:r.value(0)});
  const controller=new AbortController();controller.abort();r.fetch(async()=>{throw new Error('aborted');});
  await expect(r.get(0,controller.signal)).rejects.toThrow('aborted');
 });
});
