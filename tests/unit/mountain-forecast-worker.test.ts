import {test} from 'vitest';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const read=(path:string)=>readFileSync(new URL('../../'+path,import.meta.url),'utf8'),core=read('worker-src/00-core-observations.js');
const cacheSource=core.slice(core.indexOf('const FORECAST_POINT_CACHE_SECONDS='),core.indexOf('function widgetAstronomicalIsDay('));
const H=3600000,NOW=Date.parse('2027-01-02T10:20:00Z'),base=Date.parse('2027-01-02T00:00:00Z');
const row=(i:number,extra:Record<string,unknown>={})=>({time:new Date(base+i*H+H).toISOString().slice(0,16),epoch:base+i*H,temperature:-5,wind:8,gust:20,direction:270,precipitation:.5,rain:0,showers:0,snowfall:.7,probability:60,code:73,cloud:90,lowCloud:70,sunshineDuration:0,isDay:false,sourceId:'best_match',sourceRole:'best-match',...extra});
const fusion=(extra:Record<string,unknown>={}):any=>({schema:'mid.forecast-fusion.v1',version:9,generatedAt:new Date(NOW).toISOString(),active:true,timezone:'Europe/Vienna',weatherHours:Array.from({length:336},(_,i)=>row(i)),
 days:Array.from({length:14},(_,i)=>({date:new Date(base+i*24*H).toISOString().slice(0,10),min:-8,max:-2,wind:10,gust:30,precipitation:4,snowfall:5,probability:80,code:73,weatherSourceId:'best_match',...(i?{}:{sunshineDuration:7200,applied:true})})),
 sources:[{id:'best_match',label:'Open-Meteo Best Match',provider:'Open-Meteo',usedInCanonical:true,usedHours:330,usedDays:14},{id:'gfs',label:'GFS',usedInCanonical:false}],...extra});

function harness({payload=fusion(),status=200,control='public, max-age=1200, stale-while-revalidate=21600',edge=new Map<string,Response>()}:any={}){
 const state:any={now:NOW,runs:0,payload,status,control,puts:0};
 class Clock extends Date{constructor(value?:any){super(value??state.now)}static now(){return state.now}}
 const caches={default:{match:async(key:string)=>edge.get(key)?.clone(),put:async(key:string,value:Response)=>{state.puts++;edge.set(key,value)}}};
 const context:any=vm.createContext({URL,Response,Headers,WeakMap,Map,Date:Clock,caches,WORKER_VERSION:'test',CORS:{'content-type':'application/json','access-control-allow-origin':'*'},
  number:(value:unknown)=>value===null||value===undefined||value===''||!Number.isFinite(Number(value))?undefined:Number(value),directCountryCode:(value:unknown)=>String(value||'').toUpperCase(),
  json:(data:unknown,code=200,headers:Record<string,string>={})=>new Response(JSON.stringify(data),{status:code,headers}),
  forecastFusionResponse:async()=>{state.runs++;if(state.payload instanceof Error)throw state.payload;return new Response(JSON.stringify(state.payload),{status:state.status,headers:{'cache-control':state.control}})}});
 vm.runInContext(cacheSource+read('worker-src/29-mountain-forecast.js'),context);
 const env={};
 return{state,edge,context,env,get:(query:string|undefined='lat=46.9257&lon=10.9297&elevation=3340&country=AT',target=env)=>context.mountainForecastResponse(new URL('https://mid.test/?mode=mountain-forecast&'+query),target)};
}

test('product echoes the exact point, names units and keeps interval ends of the fusion',async()=>{
 const response=await harness().get(),p=await response.json();
 assert.equal(response.status,200);assert.deepEqual([p.schema,p.version,p.status],['mid.mountain-forecast.v1',1,'ok']);
 assert.deepEqual(p.point,{lat:46.9257,lon:10.9297,elevation:3340});assert.equal(p.timezone,'Europe/Vienna');
 assert.deepEqual([p.units.temperature,p.units.wind,p.units.gust,p.units.precipitation,p.units.snowfall],['°C','kn','kn','mm','cm']);
 assert.equal(Date.parse(p.validUntil)-Date.parse(p.generatedAt),30*60000);
 assert.ok(p.hours.every((h:any,i:number)=>!i||h.epoch-p.hours[i-1].epoch===H));assert.ok(p.hours.at(-1).epoch>=NOW+191*H,'seven local days must be covered');
 assert.equal(p.days.length,14,'travel planning reads the second week');assert.deepEqual([p.days[0].sunshineDuration,p.days[0].applied,p.days[1].sunshineDuration,p.days[1].applied],[7200,true,null,false]);assert.deepEqual(p.basis.sources.map((s:any)=>s.id),['best_match']);
 assert.ok(JSON.stringify(p).length<90000);
});
test('missing values stay null, real zeros stay zero, partial hours are marked',async()=>{
 const payload=fusion();payload.weatherHours[12]=row(12,{snowfall:0,wind:0,probability:undefined,gust:NaN});
 payload.weatherHours[13]=row(13,{snowfall:0,precipitationComponentsAvailable:{snowfall:false}});
 payload.weatherFallbackHours=[row(14,{sourceRole:'partial',precipitation:0,precipitationAvailable:false})];payload.weatherHours.splice(14,1);
 const p=await(await harness({payload}).get()).json(),at=(i:number)=>p.hours.find((h:any)=>h.epoch===base+i*H);
 assert.deepEqual([at(12).snowfall,at(12).wind,at(12).probability,at(12).gust],[0,0,null,null]);
 assert.equal(at(13).snowfall,null);assert.deepEqual([at(14).complete,at(14).precipitation,at(14).snowfall],[false,null,.7]);
});
test('temperature stays referenced to the requested height when RUC without surface height was blended',async()=>{
 const payload=fusion();payload.weatherHours[12]=row(12,{temperature:-3.2,baseTemperature:-6.1,rucApplied:true,sourceId:'icon_d2_ruc',gust:33});
 const hour=(await(await harness({payload}).get()).json()).hours.find((h:any)=>h.epoch===base+12*H);
 assert.equal(hour.temperature,-6.1);assert.equal(hour.gust,33);assert.equal(hour.sourceId,'icon_d2_ruc');
 payload.weatherHours[12].baseTemperature=undefined;
 assert.equal((await(await harness({payload}).get()).json()).hours.find((h:any)=>h.epoch===base+12*H).temperature,null);
});
test('failures name their cause and are never cached',async()=>{
 for(const query of ['lat=46.9&lon=10.9','lat=91&lon=10&elevation=5','lat=46.9&lon=x&elevation=5','lat=46.9&lon=10.9&elevation=9900']){const r=await harness().get(query);assert.equal(r.status,400);assert.equal((await r.json()).reason,'invalid-request')}
 const h=harness({payload:fusion({active:false,weatherHours:[],days:[]}),control:'no-store'});let r=await h.get();
 assert.equal(r.status,503);assert.equal(r.headers.get('retry-after'),'60');assert.deepEqual(await r.json(),{schema:'mid.mountain-forecast.v1',version:1,status:'unavailable',reason:'forecast-unavailable'});
 h.state.payload=new Error('secret upstream detail');r=await h.get();assert.equal(r.status,503);const text=await r.text();assert.match(text,/upstream-error/);assert.doesNotMatch(text,/secret/);
 assert.equal(h.state.puts,0);h.state.payload=fusion();h.state.control='public, max-age=1200';assert.equal((await h.get()).status,200);
});
test('degraded fusion is declared and kept only for its own short lifetime',async()=>{
 const h=harness({payload:fusion({degraded:true}),control:'public, max-age=60'});
 assert.equal((await(await h.get()).json()).status,'degraded');h.state.now+=59000;await h.get();assert.equal(h.state.runs,1);h.state.now+=1000;await h.get();assert.equal(h.state.runs,2);
});
test('one computation serves ten minutes, its age reduces the remaining lifetime',async()=>{
 const h=harness();assert.match((await h.get()).headers.get('cache-control'),/^public, max-age=1200/);
 h.state.now+=300000;assert.match((await h.get()).headers.get('cache-control'),/^public, max-age=900, stale/);assert.equal(h.state.runs,1);
 const other={};assert.match((await h.get(undefined,other)).headers.get('cache-control'),/max-age=900/);assert.equal(h.state.runs,1,'a second isolate reads the edge cache');
 h.state.now+=300000;await h.get();assert.equal(h.state.runs,2);
});
test('height, place, country and forced refresh never share a stored forecast',async()=>{
 const h=harness();await h.get();
 for(const query of ['lat=46.9257&lon=10.9297&elevation=2970&country=AT','lat=46.9258&lon=10.9297&elevation=3340&country=AT','lat=46.9257&lon=10.9297&elevation=3340&country=IT'])await h.get(query);
 assert.equal(h.state.runs,4);const puts=h.state.puts;
 h.state.control='no-store';await h.get('lat=46.9257&lon=10.9297&elevation=3340&country=AT&refresh=1');assert.equal(h.state.runs,5);assert.equal(h.state.puts,puts);
});
test('a broken edge cache does not hide the forecast',async()=>{
 const h=harness();h.context.caches.default.match=async()=>{throw Error('offline')};h.context.caches.default.put=async()=>{throw Error('offline')};assert.equal((await h.get()).status,200);
});
