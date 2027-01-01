import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import ts from 'typescript-strada';

// Execute original Worker, shared storage policy, Fusion loader and refresh
// consumer. Only clock, storage and fetch are controlled platform boundaries.
const read=(path:string)=>readFileSync(fileURLToPath(new URL('../../'+path,import.meta.url)),'utf8');
const compile=(source:string)=>ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const fusionSource=read('src/forecastFusion.ts');
const fusionBegin=fusionSource.indexOf('function cacheElevationKey('),fusionEnd=fusionSource.indexOf('function applyForecastFusionDayRows(',fusionBegin);
if(fusionBegin<0||fusionEnd<=fusionBegin)throw new Error('Original Fusion cache/loader boundary is missing');
const fusionConstants=fusionSource.split('\n').filter(line=>/^const (CACHE_PREFIX|FRESH_MS|STALE_MS)=/.test(line)).join('\n');
if(fusionConstants.split('\n').length!==3)throw new Error('Original Fusion cache constants are missing');
const fusionCode=compile(fusionConstants+'\n'+fusionSource.slice(fusionBegin,fusionEnd));
const workerCode=compile(read('src/workerClient.ts').replace("import {MID_VERSION} from './version';","const MID_VERSION='fusion-cache-test';").replace('import.meta.env','({})'));
const cacheCode=compile(read('src/cachePolicy.ts')),refreshCode=compile(read('src/forecastFusionRefresh.ts'));
const T0=Date.parse('2026-12-13T00:00:00.000Z'),MINUTE=60000,HOUR=3600000;
const LAT=52.52,LON=13.405,ELEVATION=35;
const KEY='mid:forecast-fusion:v11:52.52000:13.40500:e35:cDE';

function payload(generatedAt:unknown=new Date(T0).toISOString(),extra:Record<string,unknown>={}){
 return{schema:'mid.forecast-fusion.v1',version:9,generatedAt,active:true,summary:'Original fixture',strategy:'Original strategy',
  sources:[{id:'icon_d2_ruc',initialisationTime:new Date(T0-6*HOUR).toISOString(),availabilityTime:new Date(T0-5*HOUR).toISOString(),runFreshness:6}],
  days:[{date:'2026-12-14',applied:true,confidence:80,max:0,min:-45.5,precipitation:0,wind:12,gust:155}],
  weatherHours:[{epoch:T0+HOUR,precipitation:0,temperature:0,gust:155},{epoch:T0+2*HOUR,precipitation:null},{epoch:T0+3*HOUR,precipitation:320}],...extra};
}
const response=(value:unknown)=>new Response(JSON.stringify(value),{headers:{'content-type':'application/json'}});
function deferred(){let resolve!:(value:Response)=>void,reject!:(reason:Error)=>void;const promise=new Promise<Response>((yes,no)=>{resolve=yes;reject=no});return{promise,resolve,reject}}
type Handler=(url:string,init:RequestInit)=>Response|Promise<Response>;
function createHarness(entries=new Map<string,string>()){
 const calls:{url:string;at:number}[]=[];
 const state={now:T0,handler:(()=>response(payload())) as Handler};
 class Clock extends Date{constructor(value?:string|number){super(value===undefined?state.now:value)}static now(){return state.now}}
 const storage={getItem:(key:string)=>entries.get(key)??null,setItem:(key:string,value:string)=>entries.set(key,String(value)),removeItem:(key:string)=>entries.delete(key),key:(index:number)=>[...entries.keys()][index]??null,get length(){return entries.size}};
 const context=vm.createContext({Date:Clock,URL,URLSearchParams,Response,Request,Headers,AbortController,AbortSignal,DOMException,Error,TypeError,setTimeout,clearTimeout,localStorage:storage,location:new URL('https://www.midwx.app/'),fetch:(url:string,init:RequestInit)=>{calls.push({url:String(url),at:state.now});return state.handler(String(url),init)}});
 const loadModule=(code:string)=>{const exports={};return vm.runInContext('(function(exports,module){'+code+';return module.exports;})',context)(exports,{exports}) as Record<string,any>};
 const worker=loadModule(workerCode),cache=loadModule(cacheCode);
 Object.assign(context,{...cache,fetchWorkerJson:worker.fetchWorkerJson});
 const fusion=loadModule(fusionCode),refresh=loadModule(refreshCode);
 return{state,entries,calls,worker,fusion,refresh,
  now:(value:number)=>{state.now=value},respond:(value:unknown)=>{state.handler=()=>response(value)},
  fail:()=>{state.handler=()=>Promise.reject(new Error('Controlled upstream failure'))},
  setHandler:(handler:Handler)=>{state.handler=handler},
  entry:(key=KEY)=>{const raw=entries.get(key);return raw?JSON.parse(raw):undefined},
  load:(signal?:AbortSignal,forceRefresh=false)=>fusion.loadForecastFusion(LAT,LON,'DE',ELEVATION,signal,forceRefresh)};
}

describe('MID Fusion generation age across Worker and persistent cache',()=>{
 it('keeps country-dependent source selection separate in memory and persistent cache',async()=>{
  const h=createHarness();h.respond(payload(undefined,{marker:'DE policy'}));await h.load();
  h.respond(payload(undefined,{marker:'automatic policy'}));
  const next=await h.fusion.loadForecastFusion(LAT,LON,undefined,ELEVATION);
  expect(next.marker).toBe('automatic policy');expect(h.calls).toHaveLength(2);
 });
 it('keeps a complete forecast when the next answer has transient model gaps',async()=>{
  const h=createHarness();h.respond(payload(undefined,{marker:'complete'}));await h.load();
  h.now(T0+HOUR);h.respond(payload(new Date(T0+HOUR).toISOString(),{marker:'gaps',degraded:true}));
  expect((await h.load()).marker).toBe('complete');expect(h.entry().value.marker).toBe('complete');
  h.respond(payload(new Date(T0+HOUR).toISOString(),{marker:'recovered'}));
  expect((await h.load()).marker).toBe('recovered');expect(h.entry().value.marker).toBe('recovered');
 });
 it('shows an incomplete first answer but asks again instead of treating it as fresh',async()=>{
  const h=createHarness();h.respond(payload(undefined,{marker:'gaps',degraded:true}));
  expect((await h.load()).marker).toBe('gaps');expect(h.entry()).toBeUndefined();
  h.now(T0+MINUTE);h.respond(payload(undefined,{marker:'complete'}));
  expect((await h.load()).marker).toBe('complete');expect(h.calls).toHaveLength(2);
 });
 it('does not reuse a fresh fusion from another point inside the old 0.05 degree cell',async()=>{
  const h=createHarness();h.respond(payload(undefined,{marker:'first point'}));
  await h.fusion.loadForecastFusion(50.8201,7.1401,'DE',55);
  h.respond(payload(undefined,{marker:'second point'}));
  const next=await h.fusion.loadForecastFusion(50.8101,7.1599,'DE',55);
  expect(next.marker).toBe('second point');expect(h.calls).toHaveLength(2);
 });
 it('does not renew the eight-hour budget at 7h59 or apply the expired result through the active refresh consumer',async()=>{
  const h=createHarness();await h.load();h.now(T0+8*HOUR-MINUTE);h.fail();
  const stale=await h.load();expect(stale.generatedAt).toBe(new Date(T0).toISOString());expect(h.entry().at).toBe(T0);
  h.now(T0+8*HOUR+MINUTE);expect(await h.load()).toBeNull();
  let scheduled=()=>{};const applied:unknown[]=[];
  const loop=h.refresh.createForecastFusionRefresh({load:()=>h.load(),apply:(value:unknown)=>applied.push(value),available:()=>true,setTimer:(callback:()=>void)=>{scheduled=callback;return 1},clearTimer:()=>{}});
  loop.resume(0);scheduled();await new Promise<void>(resolve=>setImmediate(resolve));loop.stop();
  expect(applied).toEqual([]);expect(h.entry().at).toBe(T0);
 });

 for(const delta of [0,1])it(`respects the original eight-hour fallback boundary at +${delta}ms`,async()=>{
  const h=createHarness();await h.load();h.fail();h.now(T0+8*HOUR+delta);
  const result=await h.load();if(delta===0){expect(result.generatedAt).toBe(new Date(T0).toISOString());expect(h.entry().at).toBe(T0)}else expect(result).toBeNull();
 });

 it('uses the original server generation when an older HTTP payload is newly received',async()=>{
  const h=createHarness();h.now(T0+6*HOUR);const received=await h.load();
  expect(received.generatedAt).toBe(new Date(T0).toISOString());expect(h.entry().at).toBe(T0);expect(h.calls).toHaveLength(1);
  h.fail();h.now(T0+8*HOUR+1);expect(await h.load()).toBeNull();
 });

 it('rejects an already expired server payload even on a successful new HTTP response',async()=>{
  const h=createHarness();h.now(T0+8*HOUR+1);
  expect(await h.load()).toBeNull();expect(h.entry()).toBeUndefined();expect(h.calls).toHaveLength(1);
 });

 it('retains a valid young legacy v10 snapshot without needing network access',async()=>{
  const h=createHarness();h.now(T0+20*MINUTE);h.entries.set(KEY,JSON.stringify({at:h.state.now,value:payload()}));h.fail();
  const restored=await h.load();expect(restored.cached).toBe(true);expect(restored.generatedAt).toBe(new Date(T0).toISOString());expect(h.calls).toHaveLength(0);
 });

 it('rejects a legacy v10 snapshot whose new write time hides expired generation',async()=>{
  const h=createHarness();h.now(T0+8*HOUR+1);h.entries.set(KEY,JSON.stringify({at:h.state.now,value:payload()}));h.fail();
  expect(await h.load()).toBeNull();expect(h.calls).toHaveLength(1);
 });

 it('tries network before falling back to a legacy snapshot older than the fresh window',async()=>{
  const h=createHarness();h.now(T0+40*MINUTE);h.entries.set(KEY,JSON.stringify({at:h.state.now,value:payload()}));h.fail();
  const stale=await h.load();expect(stale.cached).toBe(true);expect(stale.generatedAt).toBe(new Date(T0).toISOString());expect(h.calls).toHaveLength(1);
 });

 for(const delta of [-1,0,1])it(`keeps the existing 35-minute fresh boundary at ${delta>=0?'+':''}${delta}ms`,async()=>{
  const h=createHarness();await h.load();h.now(T0+35*MINUTE+delta);h.respond(payload(new Date(h.state.now).toISOString(),{marker:'new network'}));
  const result=await h.load();expect(h.calls).toHaveLength(delta>0?2:1);expect(result.marker).toBe(delta>0?'new network':undefined);
 });

 it('rejects pre-aborted requests before returning a fresh persistent snapshot',async()=>{
  const h=createHarness();await h.load();const stored=h.entries.get(KEY),controller=new AbortController(),reason=new DOMException('caller stopped','AbortError');controller.abort(reason);
  await expect(h.load(controller.signal)).rejects.toBe(reason);expect(h.calls).toHaveLength(1);expect(h.entries.get(KEY)).toBe(stored);
 });

 it('rechecks abort after a fulfilled Worker cache promise before persisting its payload',async()=>{
  const h=createHarness();await h.worker.fetchWorkerJson('forecast-fusion',{}, {cacheKey:'forecast-fusion:'+KEY,maxAgeMs:35*MINUTE,staleIfErrorMs:8*HOUR});
  const controller=new AbortController(),reason=new DOMException('stopped after fulfilled Worker read','AbortError'),pending=h.load(controller.signal);controller.abort(reason);
  await expect(pending).rejects.toBe(reason);expect(h.entry()).toBeUndefined();expect(h.calls).toHaveLength(1);
 });

 it('evaluates a generation produced during the request using the receipt-time clock',async()=>{
  const h=createHarness(),pending=deferred();h.setHandler(()=>pending.promise);const request=h.load();
  h.now(T0+MINUTE);pending.resolve(response(payload(new Date(T0+MINUTE/2).toISOString())));
  const result=await request;expect(result.generatedAt).toBe(new Date(T0+MINUTE/2).toISOString());expect(h.entry().at).toBe(T0+MINUTE/2);
 });

 it('rechecks expiry when the failed request crosses the original eight-hour boundary',async()=>{
  const h=createHarness();await h.load();h.now(T0+8*HOUR-1);const pending=deferred();h.setHandler(()=>pending.promise);const request=h.load();
  h.now(T0+8*HOUR+1);pending.reject(new Error('failure after expiry'));expect(await request).toBeNull();
 });

 it('rejects invalid, future, zoneless and impossible generation timestamps without writing a cache',async()=>{
  const invalid=[null,42,'','not a date','2026-12-13T00:00:00','2026-02-30T00:00:00Z','2026-12-13T00:00:00.0001Z','2026-12-13T00:00:00+24:00','2026-12-12T24:00:00Z',new Date(T0+1).toISOString()];
  for(const generatedAt of invalid){const h=createHarness();
   // Keep Date.parse's normalized March 2 inside the age budget: rejection must
   // come from calendar validation, not from an already expired generation.
   if(generatedAt==='2026-02-30T00:00:00Z')h.now(Date.parse('2026-03-02T00:00:00Z'));
   h.respond(payload(generatedAt));expect(await h.load(),String(generatedAt)).toBeNull();expect(h.entry(),String(generatedAt)).toBeUndefined();
  }
  const missing=createHarness(),withoutTimestamp:any=payload();delete withoutTimestamp.generatedAt;missing.respond(withoutTimestamp);expect(await missing.load()).toBeNull();expect(missing.entry()).toBeUndefined();
 });

 it('accepts equivalent explicit ISO offsets and one-to-three-digit fractions',async()=>{
  const samples:[string,number][]=[['2026-12-13T00:00:00Z',T0],['2026-12-13T01:00:00+01:00',T0],['2026-12-12T19:00:00-05:00',T0],['2026-12-13T00:00:00.1Z',T0+100],['2026-12-13T00:00:00.10Z',T0+100],['2026-12-13T00:00:00.100Z',T0+100]];
  for(const[generatedAt,expected]of samples){const h=createHarness();h.now(T0+1000);h.respond(payload(generatedAt));expect((await h.load()).generatedAt).toBe(generatedAt);expect(h.entry().at).toBe(expected)}
 });

 it('preserves zero, missing data, extremes, model initialization and earlier returned provider objects',async()=>{
  const h=createHarness(),source=payload(),serialized=JSON.stringify(source);h.respond(source);const network=await h.load(),before=JSON.stringify(network);
  h.now(T0+40*MINUTE);h.fail();const stale=await h.load();
  expect(JSON.stringify(source)).toBe(serialized);expect(JSON.stringify(network)).toBe(before);expect(JSON.stringify(stale)).toBe(before);
  expect(stale.weatherHours.map((hour:any)=>hour.precipitation)).toEqual([0,null,320]);expect(stale.days[0].gust).toBe(155);expect(stale.days[0].max).toBe(0);
  expect(stale.sources).toEqual(source.sources);expect(stale.sources[0].initialisationTime).toBe(new Date(T0-6*HOUR).toISOString());expect(h.entry().at).toBe(T0);
 });

 it('does not make data from the future reusable after clock rollback',async()=>{
  const h=createHarness();await h.load();h.now(T0-1);h.fail();expect(await h.load()).toBeNull();
 });

 it('keeps a younger other location when persisting an older admissible generation',async()=>{
  const h=createHarness(),otherKey='mid:forecast-fusion:v11:50.00000:7.00000:e100:cDE';h.now(T0+7*HOUR);
  const other=JSON.stringify({at:T0+6*HOUR,value:payload(new Date(T0+6*HOUR).toISOString(),{marker:'younger other location'})});h.entries.set(otherKey,other);
  await h.load();expect(h.entry().at).toBe(T0);expect(h.entries.get(otherKey)).toBe(other);
 });

 it('rereads a newer parallel persistent fill after awaiting a failed request',async()=>{
  const h=createHarness();h.entries.set(KEY,JSON.stringify({at:T0,value:payload()}));h.now(T0+40*MINUTE);
  const failed=deferred();h.setHandler(()=>failed.promise);const first=h.load(new AbortController().signal);
  // Another tab has independent Worker memory and the same persistent storage.
  // Its original loader publishes a newer result while the first tab awaits.
  const other=createHarness(h.entries);other.now(T0+41*MINUTE);other.respond(payload(new Date(other.state.now).toISOString(),{marker:'parallel new generation'}));await other.load();
  h.now(T0+41*MINUTE+1000);failed.reject(new Error('delayed failure'));
  const result=await first;expect(result.marker).toBe('parallel new generation');expect(result.cached).toBe(true);expect(h.entry().at).toBe(T0+41*MINUTE);
  expect(h.calls).toHaveLength(1);expect(other.calls).toHaveLength(1);
 });

 it('retains a valid old snapshot if a successful response has unverifiable generation',async()=>{
  const h=createHarness();await h.load();h.now(T0+40*MINUTE);h.respond(payload('2026-12-13T00:00:00'));
  const restored=await h.load();expect(restored.cached).toBe(true);expect(restored.generatedAt).toBe(new Date(T0).toISOString());expect(h.entry().at).toBe(T0);
 });

 it('replaces generation time only after a genuinely new successful forced response',async()=>{
  const h=createHarness();await h.load();h.now(T0+MINUTE);h.respond(payload(new Date(h.state.now).toISOString(),{marker:'genuine replacement'}));
  const next=await h.load(undefined,true);expect(next.marker).toBe('genuine replacement');expect(h.entry().at).toBe(T0+MINUTE);expect(h.calls).toHaveLength(2);
 });
});
