import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import ts from 'typescript-strada';

// Execute original Worker and canonical Core functions together. Only platform
// boundaries (clock, storage, fetch and the independent direct-upstream path)
// are controlled. No copy of the cache/freshness algorithm is tested here.
const read=(path:string)=>readFileSync(fileURLToPath(new URL('../../'+path,import.meta.url)),'utf8');
const compile=(source:string)=>ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const workerSource=read('src/workerClient.ts');
const coreSource=read('src/weather-src/00-types-models-search.tsfrag');
const coreBegin=coreSource.indexOf('const FORECAST_CORE_CACHE_PREFIX=');
const coreEnd=coreSource.indexOf('const AIR_QUALITY_CACHE_PREFIX=',coreBegin);
if(coreBegin<0||coreEnd<=coreBegin)throw new Error('Canonical Core audit boundary is missing');
const workerCode=compile(workerSource.replace("import {MID_VERSION} from './version';","const MID_VERSION='audit';").replace('import.meta.env','({})'));
const cacheCode=compile(read('src/cachePolicy.ts'));
const spatialCode=compile(read('src/forecastSpatialCacheEvidence.ts'));
const coreCode=compile(coreSource.slice(coreBegin,coreEnd))+'\nexports.workerForecastCore=workerForecastCore;';
const T0=Date.parse('2026-12-13T00:00:00.000Z'),MINUTE=60000,HOUR=3600000;
const LAT=52.52,LON=13.405;
const options={priority:'normal',timeZone:'Europe/Berlin',elevation:35};

function weather(meta:Record<string,unknown>={},elevation=35){
 return{latitude:LAT,longitude:LON,elevation,utc_offset_seconds:3600,timezone:'Europe/Berlin',
  current:{temperature_2m:0,precipitation:0,wind_gusts_10m:155},
  hourly:{time:['2026-12-13T00:00','2026-12-13T01:00','2026-12-13T02:00'],temperature_2m:[0,null,-45.5],precipitation:[0,null,320]},
  daily:{time:['2026-12-13'],precipitation_sum:[320]},
  _mid_source:'original fixture provenance',
  _mid_core_proxy:{provider:'Open-Meteo Best Match',fallback:false,checkedAt:new Date(T0).toISOString(),sourceUpdatedAt:new Date(T0-5*MINUTE).toISOString(),...meta}};
}
function deepFreeze(value:any){if(value&&typeof value==='object'){Object.freeze(value);for(const item of Object.values(value))deepFreeze(item)}return value}
type Handler=(url:string,init:RequestInit)=>Response|Promise<Response>;
function createHarness(){
 const entries=new Map<string,string>(),calls:{url:string;init:RequestInit;at:number}[]=[];
 const state={now:T0,online:true,cooldown:0,handler:((url:string)=>{const params=new URL(url).searchParams,z=params.get('elevation'),timezone=params.get('timezone')==='UTC'?'UTC':'Europe/Berlin';return new Response(JSON.stringify({...weather({},z===null?581:Number(z)),timezone,utc_offset_seconds:timezone==='UTC'?0:3600}),{headers:{'content-type':'application/json'}})}) as Handler};
 class Clock extends Date{constructor(value?:string|number){super(value===undefined?state.now:value)}static now(){return state.now}}
 const storage={getItem:(key:string)=>entries.get(key)??null,setItem:(key:string,value:string)=>entries.set(key,String(value)),removeItem:(key:string)=>entries.delete(key),key:(index:number)=>[...entries.keys()][index]??null,get length(){return entries.size}};
 const context=vm.createContext({Date:Clock,URL,URLSearchParams,Response,Request,Headers,AbortController,AbortSignal,DOMException,Error,TypeError,setTimeout,clearTimeout,localStorage:storage,location:new URL('https://www.midwx.app/'),navigator:{get onLine(){return state.online}},fetch:(url:string,init:RequestInit)=>{calls.push({url:String(url),init,at:state.now});return state.handler(String(url),init)}});
 // CommonJS exports and module.exports must initially refer to the same object.
 const loadModule=(code:string)=>{const exports={};return vm.runInContext('(function(exports,module){'+code+';return module.exports;})',context)(exports,{exports}) as Record<string,any>};
 const worker=loadModule(workerCode),cache=loadModule(cacheCode),spatial=loadModule(spatialCode);
 Object.assign(context,{...cache,...spatial,fetchWorkerJson:worker.fetchWorkerJson,fetchWorkerJsonWithEvidence:worker.fetchWorkerJsonWithEvidence,workerBaseCandidates:worker.workerBaseCandidates,openMeteoCooldownRetryAt:()=>state.cooldown,registerOpenMeteoCooldown:(at:number)=>{state.cooldown=at},OpenMeteoRateLimitError:class extends Error{},guardedOpenMeteoJson:async()=>{throw new Error('Direct upstream unavailable in controlled test')}});
 const core=loadModule(coreCode);
 return{state,entries,calls,context,worker,core,
  now:(value:number)=>{state.now=value},online:(value:boolean)=>{state.online=value},
  respond:(payload:unknown)=>{state.handler=()=>new Response(JSON.stringify(payload),{headers:{'content-type':'application/json'}})},
  fail:()=>{state.handler=()=>Promise.reject(new Error('Controlled upstream failure'))},
  setHandler:(handler:Handler)=>{state.handler=handler},
  entry:()=>{const key=[...entries.keys()].find(key=>key.startsWith('mid:forecast-core:v5:'));return key?JSON.parse(entries.get(key)!):undefined},
  forecast:(signal?:AbortSignal,extra:Record<string,unknown>={})=>core.forecast(LAT,LON,signal,{...options,...extra})};
}
function deferred(){let resolve!:(response:Response)=>void;const promise=new Promise<Response>(accept=>{resolve=accept});return{promise,resolve}}
const response=(payload:unknown)=>new Response(JSON.stringify(payload),{headers:{'content-type':'application/json'}});

describe('MID worker response acquisition evidence and cache boundaries',()=>{
 it('keeps network, fresh-cache and stale-if-error evidence separate without mutating earlier results',async()=>{
  const h=createHarness(),opts={maxAgeMs:MINUTE,staleIfErrorMs:HOUR};
  const network=await h.worker.fetchWorkerJsonWithEvidence('evidence',{},opts);
  expect(network.cache).toBe('network');expect(network.receivedAt).toBe(T0);
  const original=JSON.stringify(network.data);
  h.now(T0+MINUTE);
  const fresh=await h.worker.fetchWorkerJsonWithEvidence('evidence',{},opts);
  expect(fresh.cache).toBe('fresh-cache');expect(fresh.receivedAt).toBe(T0);expect(fresh.data).toBe(network.data);expect(h.calls).toHaveLength(1);
  h.now(T0+MINUTE+1);h.fail();
  const stale=await h.worker.fetchWorkerJsonWithEvidence('evidence',{},opts);
  expect(stale.cache).toBe('stale-if-error');expect(stale.receivedAt).toBe(T0);expect(stale.data).toBe(network.data);
  expect(network.cache).toBe('network');expect(fresh.cache).toBe('fresh-cache');expect(JSON.stringify(network.data)).toBe(original);
  h.now(T0+HOUR+1);
  await expect(h.worker.fetchWorkerJsonWithEvidence('evidence',{},opts)).rejects.toThrow();
 });

 it('coalesces payload-only and evidence callers while preserving the original provider JSON',async()=>{
  const h=createHarness(),pending=deferred(),opts={maxAgeMs:MINUTE,staleIfErrorMs:HOUR};h.setHandler(()=>pending.promise);
  const first=h.worker.fetchWorkerJsonWithEvidence('joined',{b:2,a:1},opts),second=h.worker.fetchWorkerJsonWithEvidence('joined',{a:1,b:2},opts),legacy=h.worker.fetchWorkerJson('joined',{a:1,b:2},opts);
  expect(first).toBe(second);expect(h.calls).toHaveLength(1);
  h.now(T0+1200);pending.resolve(response(weather()));
  const [a,b,data]=await Promise.all([first,second,legacy]);
  expect(a).toBe(b);expect(data).toBe(a.data);expect(a.receivedAt).toBe(T0+1200);
  expect(data).not.toHaveProperty('receivedAt');expect(data).not.toHaveProperty('cache');expect(data.current.precipitation).toBe(0);
 });

 for(const staleOnly of [false,true])it(`rejects clock-rollback cache data in the ${staleOnly?'stale':'fresh'} path`,async()=>{
  const h=createHarness(),opts={maxAgeMs:staleOnly?0:MINUTE,staleIfErrorMs:10*MINUTE};h.now(T0+HOUR);
  const first=await h.worker.fetchWorkerJsonWithEvidence('rollback',{},opts);expect(first.receivedAt).toBe(T0+HOUR);
  h.now(T0);h.fail();
  await expect(h.worker.fetchWorkerJsonWithEvidence('rollback',{},opts)).rejects.toThrow();expect(h.calls).toHaveLength(2);
 });

 it('accepts a genuinely new successful response after rollback with its own receipt time',async()=>{
  const h=createHarness(),opts={maxAgeMs:MINUTE,staleIfErrorMs:HOUR};h.now(T0+HOUR);
  const old=await h.worker.fetchWorkerJsonWithEvidence('rollback-new',{},opts);h.now(T0);
  h.respond({...weather(),marker:'new network'});
  const next=await h.worker.fetchWorkerJsonWithEvidence('rollback-new',{},opts);
  expect(next.cache).toBe('network');expect(next.receivedAt).toBe(T0);expect(next.data).not.toBe(old.data);expect(next.data.marker).toBe('new network');expect(h.calls).toHaveLength(2);
 });

 for(const invalid of [NaN,Infinity,-1,'60000'])it(`does not turn invalid TTL ${String(invalid)} into an unlimited cache`,async()=>{
  const h=createHarness();await h.worker.fetchWorkerJsonWithEvidence('invalid-ttl',{}, {maxAgeMs:MINUTE,staleIfErrorMs:HOUR});h.fail();
  await expect(h.worker.fetchWorkerJsonWithEvidence('invalid-ttl',{}, {maxAgeMs:invalid,staleIfErrorMs:invalid})).rejects.toThrow();
 });

 it('isolates caller-owned AbortSignals without canceling a separate consumer',async()=>{
  const h=createHarness(),a=new AbortController(),b=new AbortController(),pending:ReturnType<typeof deferred>[]=[];
  h.setHandler((_url,init)=>{const item=deferred();pending.push(item);return new Promise<Response>((resolve,reject)=>{init.signal?.addEventListener('abort',()=>reject(init.signal?.reason),{once:true});item.promise.then(resolve,reject)})});
  const requestA=h.worker.fetchWorkerJsonWithEvidence('abort-isolation',{}, {signal:a.signal,maxAgeMs:MINUTE}),requestB=h.worker.fetchWorkerJsonWithEvidence('abort-isolation',{}, {signal:b.signal,maxAgeMs:MINUTE});
  expect(h.calls).toHaveLength(2);const reason=new DOMException('caller A stopped','AbortError');const rejected=expect(requestA).rejects.toBe(reason);a.abort(reason);await rejected;
  pending[1].resolve(response(weather()));const accepted=await requestB;
  expect(accepted.cache).toBe('network');expect(accepted.data.current.precipitation).toBe(0);expect(b.signal.aborted).toBe(false);
 });

 it('rejects an already-aborted warm-cache read in both public Worker APIs',async()=>{
  const h=createHarness(),opts={maxAgeMs:MINUTE,staleIfErrorMs:HOUR};await h.worker.fetchWorkerJsonWithEvidence('abort-warm',{},opts);
  const abort=new AbortController(),reason=new DOMException('stopped before cache read','AbortError');abort.abort(reason);
  await expect(h.worker.fetchWorkerJsonWithEvidence('abort-warm',{}, {...opts,signal:abort.signal})).rejects.toBe(reason);
  await expect(h.worker.fetchWorkerJson('abort-warm',{}, {...opts,signal:abort.signal})).rejects.toBe(reason);
  expect(h.calls).toHaveLength(1);
 });
});

describe('MID original Worker → Core → persistent cache acquisition age',()=>{
 it('replaces an unmarked legacy v5 write timestamp with a newly acquired online result',async()=>{
  const h=createHarness(),key='mid:forecast-core:v5:52.520:13.405:e35:tzEurope%2FBerlin';
  // Before the fix a stale Worker fallback was persisted at t0+10m even
  // though its unchanged provider payload was acquired at t0. The v5 prefix
  // alone therefore cannot certify the meaning of this stored timestamp.
  h.entries.set(key,JSON.stringify({time:T0+10*MINUTE,value:weather({cached:false,stale:false,ageMs:0,checkedAt:new Date(T0).toISOString()}),origin:{lat:LAT,lon:LON}}));
  h.now(T0+11*MINUTE);h.respond({...weather({checkedAt:new Date(T0+11*MINUTE).toISOString()}),marker:'verified post-upgrade acquisition'});
  const current=await h.forecast();
  expect(h.calls).toHaveLength(1);expect(current.marker).toBe('verified post-upgrade acquisition');expect(current._mid_core_proxy.ageMs).toBe(0);
  expect(h.entry().time).toBe(T0+11*MINUTE);expect(h.entry().timeBasis).toBe('acquired-v1');
 });

 it('does not present an unmarked legacy v5 timestamp as valid offline or warm-start acquisition evidence',async()=>{
  const h=createHarness(),key='mid:forecast-core:v5:52.520:13.405:e35:tzEurope%2FBerlin';
  h.entries.set(key,JSON.stringify({time:T0+10*MINUTE,value:weather({cached:false,stale:false,ageMs:0,checkedAt:new Date(T0).toISOString()}),origin:{lat:LAT,lon:LON}}));
  h.now(T0+11*MINUTE);h.online(false);h.fail();
  await expect(h.forecast()).rejects.toThrow(/Offline/);
  expect(h.core.instantCachedCoreForecast(LAT,LON,options)).toBeNull();expect(h.calls).toHaveLength(0);
 });

 it('does not rejuvenate the reproduced t0 → 10min failure → 11min snapshot',async()=>{
  const h=createHarness(),first=await h.forecast();expect(h.entry().time).toBe(T0);
  h.now(T0+10*MINUTE);h.fail();const fallback=await h.forecast();
  expect(fallback._mid_core_proxy.stale).toBe(true);expect(fallback._mid_core_proxy.ageMs).toBe(10*MINUTE);expect(h.entry().time).toBe(T0);
  h.now(T0+11*MINUTE);const again=await h.forecast();
  expect(again._mid_core_proxy.stale).toBe(true);expect(again._mid_core_proxy.ageMs).toBe(11*MINUTE);expect(h.entry().time).toBe(T0);
  expect(again._mid_core_proxy.upstreamReason).not.toBe('fresh-local-cache');expect(first._mid_core_proxy.ageMs).toBe(0);
  expect(again.hourly).toEqual(first.hourly);expect(again.current).toEqual(first.current);
 });

 it('does not extend the original 18-hour budget after a late stale fallback',async()=>{
  const h=createHarness();await h.forecast();h.now(T0+18*HOUR-MINUTE);h.fail();
  const last=await h.forecast();expect(last._mid_core_proxy.ageMs).toBe(18*HOUR-MINUTE);expect(h.entry().time).toBe(T0);
  h.online(false);h.now(T0+18*HOUR+1);await expect(h.forecast()).rejects.toThrow(/Offline/);
  h.now(T0+36*HOUR-2*MINUTE);await expect(h.forecast()).rejects.toThrow(/Offline/);
 });

 it('preserves server stale age through both cache layers without adding it twice',async()=>{
  const h=createHarness(),source=weather({cached:true,stale:true,ageMs:6*HOUR,checkedAt:new Date(T0-6*HOUR).toISOString()});h.respond(source);
  const initial=await h.forecast();expect(initial._mid_core_proxy.ageMs).toBe(6*HOUR);expect(h.entry().time).toBe(T0-6*HOUR);
  h.now(T0+MINUTE);const memory=await h.forecast();expect(h.calls).toHaveLength(1);
  expect(memory._mid_core_proxy.stale).toBe(true);expect(memory._mid_core_proxy.ageMs).toBe(6*HOUR+MINUTE);expect(h.entry().time).toBe(T0-6*HOUR);
  h.online(false);h.now(T0+2*MINUTE);const persisted=await h.forecast();
  expect(persisted._mid_core_proxy.stale).toBe(true);expect(persisted._mid_core_proxy.ageMs).toBe(6*HOUR+2*MINUTE);expect(persisted._mid_core_proxy.checkedAt).toBe(source._mid_core_proxy.checkedAt);expect(persisted._mid_core_proxy.sourceUpdatedAt).toBe(source._mid_core_proxy.sourceUpdatedAt);
 });

 for(const delta of [-1,0,1])it(`respects the 8-minute fresh boundary at ${delta>=0?'+':''}${delta}ms`,async()=>{
  const h=createHarness();await h.forecast();h.online(false);h.now(T0+8*MINUTE+delta);
  const value=await h.forecast();expect(value._mid_core_proxy.ageMs).toBe(8*MINUTE+delta);expect(value._mid_core_proxy.stale).toBe(delta>0);expect(h.calls).toHaveLength(1);
 });

 for(const delta of [-1,0,1])it(`respects the original 18-hour expiry at ${delta>=0?'+':''}${delta}ms`,async()=>{
  const h=createHarness();await h.forecast();h.online(false);h.now(T0+18*HOUR+delta);
  if(delta>0)await expect(h.forecast()).rejects.toThrow(/Offline/);else{const value=await h.forecast();expect(value._mid_core_proxy.ageMs).toBe(18*HOUR+delta);expect(value._mid_core_proxy.stale).toBe(true)}
 });

 it('accounts for upstream age at the 18-hour expiry boundary',async()=>{
  const h=createHarness();h.respond(weather({cached:true,stale:true,ageMs:6*HOUR}));await h.forecast();h.online(false);h.now(T0+12*HOUR);
  expect((await h.forecast())._mid_core_proxy.ageMs).toBe(18*HOUR);
  h.now(T0+12*HOUR+1);await expect(h.forecast()).rejects.toThrow(/Offline/);
 });

 it('resets age only after a genuinely successful new response, including forceFresh',async()=>{
  const h=createHarness();await h.forecast();h.now(T0+MINUTE);h.respond({...weather(),marker:'replacement'});
  const next=await h.forecast(undefined,{forceFresh:true});expect(next.marker).toBe('replacement');expect(next._mid_core_proxy.ageMs).toBe(0);expect(next._mid_core_proxy.stale).toBe(false);expect(h.entry().time).toBe(T0+MINUTE);expect(h.calls).toHaveLength(2);
 });

 it('replaces a stale result with a fresh successful response without rewriting earlier evidence',async()=>{
  const h=createHarness(),network=await h.forecast();h.now(T0+10*MINUTE);h.fail();const stale=await h.forecast();
  const originalNetwork=JSON.stringify(network),originalStale=JSON.stringify(stale);h.now(T0+11*MINUTE);
  h.respond({...weather({checkedAt:new Date(T0+11*MINUTE).toISOString()}),marker:'new successful acquisition'});
  const fresh=await h.forecast();expect(fresh.marker).toBe('new successful acquisition');expect(fresh._mid_core_proxy.stale).toBe(false);expect(fresh._mid_core_proxy.cached).toBe(false);expect(fresh._mid_core_proxy.ageMs).toBe(0);expect(h.entry().time).toBe(T0+11*MINUTE);
  expect(JSON.stringify(network)).toBe(originalNetwork);expect(JSON.stringify(stale)).toBe(originalStale);
 });

 it('rechecks the local expiry after the failed request crosses the 18-hour boundary',async()=>{
  const h=createHarness();await h.forecast();h.now(T0+18*HOUR-1);
  h.setHandler(()=>{h.now(T0+18*HOUR+1);return Promise.reject(new Error('Failure arrived beyond original expiry'))});
  await expect(h.forecast()).rejects.toThrow();expect(h.state.now).toBe(T0+18*HOUR+1);
 });

 it('rechecks local acquisition provenance after clock rollback during the failed request',async()=>{
  const h=createHarness();await h.forecast();h.now(T0+10*MINUTE);
  h.setHandler(()=>{h.now(T0-1);return Promise.reject(new Error('Failure arrived after clock rollback'))});
  await expect(h.forecast()).rejects.toThrow();expect(h.state.now).toBe(T0-1);
 });

 it('marks a forced-refresh failure stale even while the old acquisition is younger than 8 minutes',async()=>{
  const h=createHarness();await h.forecast();h.now(T0+MINUTE);h.fail();
  const result=await h.forecast(undefined,{forceFresh:true});expect(result._mid_core_proxy.stale).toBe(true);expect(result._mid_core_proxy.ageMs).toBe(MINUTE);expect(h.entry().time).toBe(T0);
  h.online(false);h.now(T0+MINUTE+1);expect((await h.forecast())._mid_core_proxy.stale).toBe(true);
 });

 it('leaves provider values, source provenance and the cached provider object unchanged',async()=>{
  const h=createHarness(),key='forecast-core:v5:52.52000:13.40500:e35:tzEurope%2FBerlin';
  const original=await h.worker.fetchWorkerJsonWithEvidence('forecast-core',{lat:'52.52000',lon:'13.40500',timezone:'Europe/Berlin',elevation:35}, {cacheKey:key,maxAgeMs:2*MINUTE,staleIfErrorMs:18*HOUR});const serialized=JSON.stringify(original.data);deepFreeze(original.data);
  h.now(T0+MINUTE);const value=await h.forecast();
  expect(JSON.stringify(original.data)).toBe(serialized);expect(value).not.toBe(original.data);expect(value._mid_core_proxy).not.toBe(original.data._mid_core_proxy);
  expect(value.current).toEqual(original.data.current);expect(value.hourly).toEqual(original.data.hourly);expect(value.daily).toEqual(original.data.daily);
  expect(value.hourly.precipitation).toEqual([0,null,320]);expect(value.current.wind_gusts_10m).toBe(155);expect(value._mid_source).toBe(original.data._mid_source);expect(value._mid_core_proxy.sourceUpdatedAt).toBe(original.data._mid_core_proxy.sourceUpdatedAt);
  expect(value).not.toHaveProperty('receivedAt');expect(value).not.toHaveProperty('cache');expect(h.entry().time).toBe(T0);expect(h.calls).toHaveLength(1);
 });

 for(const [label,meta] of Object.entries({negative:{ageMs:-1},null:{ageMs:null},numericString:{ageMs:'60000'},nan:{ageMs:NaN},infinite:{ageMs:Infinity},expired:{ageMs:18*HOUR+1},cachedWithoutAge:{cached:true},staleWithoutAge:{stale:true}}))it(`rejects unverifiable server acquisition metadata: ${label}`,async()=>{
  const h=createHarness();Object.assign(h.context,{fetchWorkerJsonWithEvidence:async()=>({data:weather(meta),receivedAt:T0,cache:'network'})});
  const result=await h.core.workerForecastCore(LAT,LON,undefined,false,options);expect(result).toBeNull();expect(h.entry()).toBeUndefined();
 });

 it('retains the existing upstream 429 cooldown when a stale response is still admissible',async()=>{
  const h=createHarness();h.respond(weather({cached:true,stale:true,ageMs:MINUTE,upstreamStatus:429,upstreamReason:'rate limited'}));
  const result=await h.forecast();expect(result._mid_core_proxy.stale).toBe(true);expect(result._mid_core_proxy.upstreamStatus).toBe(429);expect(h.state.cooldown).toBe(T0+30000);
 });

 it('keeps exact request coordinates, timezones and elevation dimensions independent',async()=>{
  const h=createHarness();await h.core.forecast(52.5201,LON,undefined,options);await h.core.forecast(52.5204,LON,undefined,options);await h.core.forecast(52.5204,LON,undefined,{...options,timeZone:'UTC'});await h.core.forecast(52.5204,LON,undefined,{...options,elevation:200});
  expect(h.calls).toHaveLength(4);expect(h.calls.map(item=>new URL(item.url).searchParams.get('lat'))).toEqual(['52.52010','52.52040','52.52040','52.52040']);
 });

 for(const offline of [false,true])it(`rejects an already-aborted Core request before ${offline?'offline':'fresh'} local-cache return`,async()=>{
  const h=createHarness();await h.forecast();h.online(!offline);const controller=new AbortController(),reason=new DOMException('forecast cancelled','AbortError');controller.abort(reason);
  await expect(h.forecast(controller.signal)).rejects.toBe(reason);expect(h.calls).toHaveLength(1);
 });

 for(const z of [undefined,null,'35',false,581])it(`rejects source height ${String(z)} for explicit 35 m in response and prior cache`,async()=>{
  const h=createHarness(),wrong={...weather(),elevation:z},key='mid:forecast-core:v5:52.520:13.405:e35:tzEurope%2FBerlin';
  h.entries.set(key,JSON.stringify({time:T0,value:wrong,origin:{lat:LAT,lon:LON},timeBasis:'acquired-v1'}));
  expect(h.core.instantCachedCoreForecast(LAT,LON,options)).toBeNull();h.respond(wrong);
  await expect(h.forecast()).rejects.toThrow();expect(h.entry().value.elevation).not.toBe(35);
 });
 it('keeps qualified stale 35 m if a newly returned source is at the wrong altitude',async()=>{
  const h=createHarness();await h.forecast();h.now(T0+10*MINUTE);h.respond(weather({},581));
  const result=await h.forecast(undefined,{forceFresh:true});
  expect(result.elevation).toBe(35);expect(result._mid_core_proxy.stale).toBe(true);expect(h.entry().time).toBe(T0);
 });
 for(const z of [null,false,'',' ','35',0,-32,35,undefined])it(`strictly serializes runtime height ${String(z)}`,async()=>{
  const h=createHarness();await h.forecast(undefined,{elevation:z});
  expect(new URL(h.calls[0].url).searchParams.get('elevation')).toBe(typeof z==='number'?String(z):null);
 });

 it.each([
  {timezone:'UTC',utc_offset_seconds:0},{timezone:'Africa/Algiers'},
  {timezone:'Pacific/Auckland'},{timezone:undefined},{timezone:null},{timezone:42},{timezone:'invalid/zone'},
  ...[undefined,null,'3600',NaN,Infinity,3600.5,86400].map(utc_offset_seconds=>({utc_offset_seconds}))
 ])('rejects incompatible or malformed source time identity %j in live and old local cache',async(extra)=>{
  const h=createHarness(),wrong={...weather(),...extra},key='mid:forecast-core:v5:52.520:13.405:e35:tzEurope%2FBerlin';
  h.entries.set(key,JSON.stringify({time:T0,value:wrong,origin:{lat:LAT,lon:LON},timeBasis:'acquired-v1'}));
  expect(h.core.instantCachedCoreForecast(LAT,LON,options)).toBeNull();
  const before=h.entries.get(key);h.respond(wrong);await expect(h.forecast()).rejects.toThrow();expect(h.entries.get(key)).toBe(before);
 });
 it('retains the qualified original zone on an invalid refreshed payload',async()=>{
  const h=createHarness();await h.forecast();h.now(T0+10*MINUTE);h.respond({...weather(),timezone:'Africa/Algiers'});
  const result=await h.forecast(undefined,{forceFresh:true});expect(result.timezone).toBe('Europe/Berlin');expect(result._mid_core_proxy.stale).toBe(true);expect(h.entry().time).toBe(T0);
 });

 it('rejects incorrect direct source time identity instead of displaying it or caching it',async()=>{
  const h=createHarness();h.fail();Object.assign(h.context,{guardedOpenMeteoJson:async()=>({...weather(),timezone:'Africa/Algiers'})});
  await expect(h.forecast(undefined,{priority:'foreground',forceFresh:true})).rejects.toThrow();expect(h.entry()).toBeUndefined();
 });
 it('admits UTC aliases and retains requested and returned identities separately',async()=>{
  const h=createHarness();h.respond({...weather(),timezone:'Etc/UTC',utc_offset_seconds:0});
  const opts={...options,timeZone:'UTC'};const value=await h.forecast(undefined,opts);expect(value.timezone).toBe('Etc/UTC');expect(h.core.instantCachedCoreForecast(LAT,LON,opts).timezone).toBe('Etc/UTC');
 });
 it('preserves the canonical generated weather mirror',()=>{
  const fragments=['00-types-models-search.tsfrag','10-observations-specialized.tsfrag','20-mapping-day-character.tsfrag','30-ensemble-climate-hazards.tsfrag'];
  expect(read('src/weather.ts')).toBe(fragments.map(path=>read('src/weather-src/'+path)).join(''));
 });
});
