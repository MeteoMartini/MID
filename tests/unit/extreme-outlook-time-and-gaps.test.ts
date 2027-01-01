import {readFileSync} from 'node:fs';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {buildExtremeOutlookContourSet} from '../../src/extremeOutlookModelledAreas';
import {DWD_WIND_THRESHOLDS_KMH} from '../../src/dwdWarnings';
import {strongestExtremeSignal,type ExtremeWeatherOutlook} from '../../src/extremeWeatherOutlook';

type Row={elevation:number;hourly:Record<string,unknown[]>};
const source=readFileSync(new URL('../../worker-src/25-dach-extreme-outlook.js',import.meta.url),'utf8');
const number=(value:unknown)=>{if(value===null||value===undefined||value==='')return undefined;const parsed=Number(value);return Number.isFinite(parsed)?parsed:undefined};
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
function load(fetchWithDeadline:(url:string)=>Promise<Response>){
 return new Function('number','clamp','fetchWithDeadline','OPEN_METEO_ENSEMBLE','WORKER_VERSION','openMeteoRows','distance',`${source};return{outlook:dachExtremeOutlookData,lapse:dachExtremeLapseRate,nowcast:dachExtremeNowcastThunder,signal:dachExtremeSignal,ruc:dachExtremeRucPeriodForOutlook,support:dachExtremeApplyRucSupport,region:dachExtremeRegion,thresholds:DACH_EXTREME_THRESHOLDS,amounts:dachExtremeAmountLevels,cached:dachShortCachedOutlook}`)(
  number,clamp,fetchWithDeadline,'https://ensemble-api.open-meteo.com/v1/ensemble','test',(data:unknown)=>Array.isArray(data)?data:[data],(a:number,b:number,c:number,d:number)=>Math.hypot(a-c,b-d)*111000);
}
const time=Array.from({length:49},(_,hour)=>new Date(Date.UTC(2026,11,25,13+hour)).toISOString().slice(0,16));
const flat=(value:number,available=49)=>Array.from({length:49},(_,hour)=>hour<available?value:null);
/** ICON-D2-EPS as delivered: 45 of 49 requested hours, the rest is null. */
function ensemble(change:Record<string,unknown[]>={}):Row{
 const zero=['precipitation','precipitation_spread','rain','rain_spread','snowfall','snowfall_spread','cape','cape_spread','convective_inhibition'];
 return{elevation:100,hourly:{time,...Object.fromEntries(zero.map(name=>[name,flat(0,45)])),wind_gusts_10m:flat(20,45),wind_gusts_10m_spread:flat(1,45),temperature_2m:flat(8,45),temperature_2m_spread:flat(1,45),wet_bulb_temperature_2m:flat(7,45),wet_bulb_temperature_2m_spread:flat(1,45),...change}};
}
async function run(row:Row,diagnostic?:Row):Promise<ExtremeWeatherOutlook>{
 const api=load(async url=>{const address=new URL(url),count=(address.searchParams.get('latitude')??'').split(',').length;
  expect(address.pathname.includes('meta')||(address.searchParams.get('elevation')??'').split(',').length===count).toBe(true); // original model height
  if(address.hostname.startsWith('ensemble')&&count&&!address.pathname.includes('meta'))return Response.json(Array.from({length:count},()=>row));
  return diagnostic&&address.pathname.includes('dwd-icon')?Response.json(Array.from({length:count},()=>diagnostic)):Response.json({error:true,reason:'Daily API request limit exceeded'},{status:429})});
 vi.stubGlobal('setTimeout',(callback:()=>void)=>{callback();return 0});
 return api.outlook('full',{});
}
const at=(values:unknown[],hours:Record<number,number>)=>values.map((value,hour)=>hours[hour]??value);
afterEach(()=>vi.unstubAllGlobals());

describe('extreme outlook: hours, gaps and precipitation type',()=>{
 it('assigns an hourly value to the hour it ends in',async()=>{
  const gust=await run(ensemble({wind_gusts_10m:at(flat(20,45),{0:130,6:130})})),cell=gust.cells[0];
  expect(cell.periods['0-6'].probabilityFields?.wind?.[2]).toBeGreaterThan(90); // hour 5–6
  expect(cell.periods['6-12'].probabilityFields?.wind?.[0]).toBe(0);
  const past=await run(ensemble({wind_gusts_10m:at(flat(20,45),{0:130})}));
  expect(past.cells[0].periods['0-6'].probabilityFields?.wind?.[0]).toBe(0); // before the outlook begins
 });
 it('ends the last period where the model ends and never counts missing hours as zero',async()=>{
  const data=await run(ensemble({rain:flat(3,45),rain_spread:flat(0,45),precipitation:flat(3,45)})),last=data.periods[3];
  expect([last.id,last.endHour,last.label]).toEqual(['24-48',44,'+24–44 h']);
  expect((Date.parse(last.end)-Date.parse(last.start))/3600000).toBe(20);
  expect(data.cells[0].periods['24-48'].probabilityFields?.rain?.[1]).toBe(100); // ≥ 60 mm of 24 h already in 20 h
  const gap=await run(ensemble({wind_gusts_10m:at(flat(20,45),{3:NaN})}));
  expect(gap.cells[0].periods['0-6'].probabilityFields?.wind).toBeUndefined();
  expect(strongestExtremeSignal(gap,'0-6','wind')).toBe('missing');
 });
 it('does not report snow as heavy rain',async()=>{
  const data=await run(ensemble({precipitation:flat(5,45),snowfall:flat(3.5,45)})),fields=data.cells[0].periods['0-6'].probabilityFields;
  expect(fields?.rain).toEqual([0,0,0,0]);expect(fields?.snow?.[2]).toBe(100);
 });
 it('keeps thunderstorm and freezing rain unknown without diagnostics unless they are impossible',async()=>{
  const calm=await run(ensemble());
  expect(calm.cells[0].periods['0-6'].probabilityFields?.thunderstorm).toEqual([0,0,0,0]);
  expect(calm.cells[0].periods['0-6'].probabilityFields?.ice).toEqual([0,0,0,0]);
  const risky=await run(ensemble({cape:flat(1500,45),cape_spread:flat(300,45),rain:flat(1,45),precipitation:flat(1,45),temperature_2m:flat(-2,45),wet_bulb_temperature_2m:flat(-2,45)}));
  expect(risky.cells[0].periods['0-6'].probabilityFields?.thunderstorm).toBeUndefined();
  expect(risky.cells[0].periods['0-6'].probabilityFields?.ice).toBeUndefined();
 });
});
describe('extreme outlook: DWD levels and long totals',()=>{
 it('uses the same rain and snow thresholds as the DWD warning logic of the app',()=>{
  const warnings=readFileSync(new URL('../../src/dwdWarnings.ts',import.meta.url),'utf8'),{rain,snow}=load(async()=>new Response('{}')).thresholds;
  const blocks=['function rainWindowSignals','mountain?[',']:['].map(marker=>{const start=warnings.indexOf(marker);return[...warnings.slice(start,warnings.indexOf('72,l2',start)).matchAll(/hours:(\d+),l2:(\d+),l3:(\d+),l4:(\d+)/g)].map(match=>match.slice(1).map(Number))});
  const table=(levels:Array<Record<string,Record<string,number>>>,key:string,windows:number[])=>windows.map(hours=>[hours,...levels.slice(1).map(level=>level[key][hours])]);
  const official=(rows:number[][],windows:number[])=>rows.filter(row=>windows.includes(row[0]));
  expect(table(rain.levels,'values',rain.windows)).toEqual(official(blocks[0],rain.windows));
  expect(table(snow.levels,'mountainValues',snow.windows)).toEqual(official(blocks[1],snow.windows));
  expect(table(snow.levels,'values',snow.windows)).toEqual(official(blocks[2],snow.windows));
  expect([rain,snow].every(({levels})=>JSON.stringify(levels[0].values)===JSON.stringify(levels[1].values))).toBe(true);
 });
 it('uses the DWD gust levels at every height, also for thunderstorms',()=>{
  const {wind,thunderstorm}=load(async()=>new Response('{}')).thresholds,official=[1,2,3,4].map(level=>DWD_WIND_THRESHOLDS_KMH.find(item=>item.level===level)!.threshold);
  for(const band of wind.terrainBands)expect(band.levels).toEqual(official);
  expect(thunderstorm.companions.gustKmh).toEqual(official);
 });
 it('rates light freezing rain as level 2 and never as level 4',async()=>{
  const cold={temperature_2m:flat(-3,45),wet_bulb_temperature_2m:flat(-4,45)},codes={elevation:100,hourly:{time,weather_code:flat(66),temperature_850hPa:flat(2),temperature_500hPa:flat(-20)}};
  const ice=async(mm:number)=>(await run(ensemble({...cold,rain:flat(mm,45),precipitation:flat(mm,45)}),codes)).cells[0].periods['0-6'].probabilityFields?.ice;
  const light=await ice(.15),heavy=await ice(5);
  expect(light?.slice(2)).not.toEqual([100,100]);expect(light?.[1]).toBeGreaterThan(90);
  expect(heavy?.[2]).toBeGreaterThan(90);expect(heavy?.[3]).toBe(0);
 });
 it('raises a thunderstorm to the level of its gusts or rain, but not gusts without a thunderstorm',async()=>{
  const air={elevation:100,hourly:{time,temperature_850hPa:flat(12),temperature_500hPa:flat(-16),relative_humidity_700hPa:flat(80),wind_speed_850hPa:flat(30),wind_direction_850hPa:flat(200),wind_speed_500hPa:flat(90),wind_direction_500hPa:flat(250),lightning_potential:flat(180),updraft:flat(5),weather_code:flat(95)}};
  const storm=async(cape:number,gust:number,rain=0)=>(await run(ensemble({cape:flat(cape,45),cape_spread:flat(100,45),wind_gusts_10m:flat(gust,45),rain:flat(rain,45),precipitation:flat(rain,45)}),air)).cells[0].periods['0-6'];
  const calm=await storm(700,20),windy=await storm(700,120),wet=await storm(700,20,30);
  expect(calm.probabilityFields!.thunderstorm![2]).toBeLessThan(5);
  expect(windy.probabilityFields!.thunderstorm![2]).toBeGreaterThan(50);expect(windy.hazards.thunderstorm!.metrics.thunderI3Basis).toBe('gust');
  expect(wet.probabilityFields!.thunderstorm![2]).toBeGreaterThan(50);expect(wet.hazards.thunderstorm!.metrics.thunderI3Basis).toBe('rain');
  expect((await storm(0,120)).probabilityFields!.thunderstorm).toEqual([0,0,0,0]);
 });
 it('finds steady rain within the first 24 h without repeating it afterwards',async()=>{
  const steady=(until:number)=>flat(0,45).map((value,hour)=>value!==null&&hour>0&&hour<=until?2.5:value); // 60 mm in 24 h, never 20 mm in 6 h
  const {periods}=(await run(ensemble({rain:steady(24)}))).cells[0],rain=(id:string)=>periods[id].probabilityFields?.rain;
  expect(rain('0-6')).toEqual([0,0,0,0]);expect(rain('6-12')?.[1]).toBe(100);
  expect(rain('12-24')).toEqual([100,100,100,0]);expect(rain('24-48')).toEqual([0,0,0,0]); // ended before
  expect((await run(ensemble({rain:at(flat(0,45),{0:90})}))).cells[0].periods['12-24'].probabilityFields?.rain).toEqual([0,0,0,0]); // fell before now
 });
 it('counts original members where they are available',()=>{
  const api=load(async()=>new Response('{}')),hourly=Object.fromEntries(Array.from({length:40},(_,index)=>[`precipitation_member${String(index).padStart(2,'0')}`,flat(index<6?2.5:0)])); // 6 of 40: 60 mm in 24 h
  const result=api.amounts({hourly},'precipitation',api.thresholds.rain.levels.map((level:{values:Record<string,number>})=>level.values),1,25,24,1);
  expect(result.levelProbabilities).toEqual([15,15,15,0]);expect(result.levelEvidence[2]).toMatchObject({mean:9,window:24,threshold:50});
 });
 it('uses the DWD mountain values for snow above 800 m',async()=>{
  const row=ensemble({snowfall:flat(2,45)}),low=await run(row),high=await run({...row,elevation:900}); // 12 cm in 6 h
  expect(low.cells[0].periods['0-6'].probabilityFields?.snow).toEqual([100,100,100,0]);
  expect(high.cells[0].periods['0-6'].probabilityFields?.snow).toEqual([100,100,0,0]);
 });
});
describe('extreme outlook: shared Worker result',()=>{
 it('answers with the known result and renews it in the background after 30 minutes',async()=>{
  const stored=new Map<string,string>(),waiting:Promise<unknown>[]=[],request=new Request('https://midwx.app/'),minutes=(age:number)=>new Date(Date.now()-age*60000).toISOString();
  vi.stubGlobal('caches',{default:{match:async(key:Request)=>stored.has(key.url)?new Response(stored.get(key.url)):undefined,put:async(key:Request,value:Response)=>{stored.set(key.url,await value.text())}}});
  const row=ensemble(),api=load(async url=>{const address=new URL(url);return address.hostname.startsWith('ensemble')&&!address.pathname.includes('meta')?Response.json(Array.from({length:(address.searchParams.get('latitude')??'').split(',').length},()=>row)):Response.json({error:true},{status:429})}),ctx={waitUntil:(job:Promise<unknown>)=>{waiting.push(job)}},key='https://midwx.app/mid-cache/extreme-short-v7';
  vi.stubGlobal('setTimeout',(callback:()=>void)=>{callback();return 0});
  stored.set(key,JSON.stringify({checkedAt:minutes(40),old:true}));
  expect((await api.cached(request,{},ctx)).old).toBe(true);expect(waiting).toHaveLength(1);await Promise.all(waiting);
  expect(JSON.parse(stored.get(key)!).old).toBeUndefined();
  stored.set(key,JSON.stringify({checkedAt:minutes(58),old:true}));
  expect((await api.cached(request,{},ctx)).old).toBeUndefined();expect(waiting).toHaveLength(1); // too old: compute now
 });
 it('offers a result of up to three hours as a marked interim answer only on request',async()=>{
  let body='',upstream=0;const at=(age:number)=>JSON.stringify({checkedAt:new Date(Date.now()-age*60000).toISOString(),old:true});
  vi.stubGlobal('caches',{default:{match:async()=>new Response(body),put:async()=>{}}});vi.stubGlobal('setTimeout',(callback:()=>void)=>{callback();return 0});
  const row=ensemble(),api=load(async url=>{upstream++;const address=new URL(url);return address.hostname.startsWith('ensemble')&&!address.pathname.includes('meta')?Response.json(Array.from({length:(address.searchParams.get('latitude')??'').split(',').length},()=>row)):Response.json({error:true},{status:429})}),ctx={waitUntil:()=>{}};
  const interim=new Request('https://midwx.app/?mode=dach-extreme-outlook&interim=1'),full=new Request('https://midwx.app/?mode=dach-extreme-outlook');
  body=at(170);expect(await api.cached(interim,{},ctx)).toMatchObject({old:true,interim:true,stale:true});expect(upstream).toBe(0);
  body=at(20);expect((await api.cached(interim,{},ctx)).interim).toBeUndefined();
  body=at(170);expect((await api.cached(full,{},ctx)).old).toBeUndefined();expect(upstream).toBeGreaterThan(0);
  body=at(185);expect((await api.cached(interim,{},ctx)).old).toBeUndefined();
 });
});
describe('extreme outlook: cancelled background renewal',()=>{
 it('starts again once Cloudflare has cancelled an unfinished renewal',async()=>{
  // waitUntil work is dropped 30 s after the response; its promise then never settles.
  let now=Date.UTC(2026,11,25,18);const waiting:unknown[]=[],ctx={waitUntil:(job:unknown)=>{waiting.push(job)}},clock=vi.spyOn(Date,'now').mockImplementation(()=>now);
  vi.stubGlobal('caches',{default:{match:async()=>new Response(JSON.stringify({checkedAt:new Date(now-40*60000).toISOString(),old:true})),put:async()=>{}}});
  const api=load(()=>new Promise<Response>(()=>{})),request=new Request('https://midwx.app/');
  await api.cached(request,{},ctx);now+=20000;await api.cached(request,{},ctx);expect(waiting).toHaveLength(1);
  now+=25000;expect((await api.cached(request,{},ctx)).old).toBe(true);expect(waiting).toHaveLength(2);clock.mockRestore();
 });
});
describe('extreme outlook: map areas',()=>{
 it('keeps an isolated peak at its place, in the list and at full strength',async()=>{
  const data=await run(ensemble()),peak=data.cells.find(cell=>cell.region==='Tirol')!;
  peak.periods['0-6'].probabilityFields!.wind=[100,100,50,0];
  peak.periods['0-6'].hazards.wind={intensity:3,intensityLabel:'',probability:50,probabilityBand:'P2',drivers:[],subhazards:[],metrics:{terrain:'alpine'}};
  const {areas,contours}=buildExtremeOutlookContourSet(data,'0-6','overall'),top=areas[0];
  expect([top.region,top.intensity,top.probability]).toEqual(['Tirol',3,50]);
  expect(strongestExtremeSignal(data,'0-6','overall')).toEqual({intensity:3,probability:50});
  expect(Math.abs(top.latitude-peak.lat)).toBeLessThan(.06);expect(Math.abs(top.longitude-peak.lon)).toBeLessThan(.06);
  expect(contours.length).toBe(3);
 });
});
describe('extreme outlook: diagnostics',()=>{
 const api=load(async()=>new Response('{}'));
 it('uses the hypsometric 850–500-hPa thickness',()=>{expect(api.lapse(2.5,-17.3)).toBeCloseTo(4.8,1);expect(api.lapse(NaN,-17)).toBeNaN()});
 it('lets a KONRAD3D cell raise the field that the map draws',()=>{
  const base=api.signal([60,30,3,0],{},[]),snapshot={available:true,cells:[{latitude:50,longitude:8,severity:3,lightningRate:10}]};
  const next=api.nowcast(base,{lat:50,lon:8},snapshot,'0-6');
  expect(next.probabilities[0]).toBeGreaterThan(60);expect(next.probabilities[1]).toBeGreaterThan(30);expect(next.probabilities[2]).toBe(3);
 });
 it('compares RUC and outlook by valid time and treats CIN 0 as no cap',()=>{
  const period={id:'0-6',startHour:0,endHour:6,start:'2026-12-25T13:00:00Z'},rows={'0-6':{startHour:0,endHour:6},'6-12':{startHour:6,endHour:12},'12-14':{startHour:12,endHour:14}};
  const pick=(run:string,target=period)=>api.ruc({periods:rows},{run},target);
  expect([pick('2026-12-25T12:00').startHour,pick('2026-12-25T12:00').endHour]).toEqual([0,5]);
  expect(pick('2026-12-25T10:00').id).toBe('0-6');expect(pick('2026-12-25T09:00').id).toBe('6-12');
  expect(pick('2026-12-25T10:00',{id:'12-24',startHour:12,endHour:24,start:'2026-12-26T01:00:00Z'})).toBeNull();
  const snapshot=(cinMu:number)=>({cells:[{latitude:50,longitude:8,periods:{'0-6':{startHour:0,endHour:6,source:'native-rapid',capeMu:2000,cinMu,precipitationMm:5}}}]});
  const probability=(cin:number)=>api.support(api.signal([12,6,0,0],{},[]),{lat:50,lon:8},snapshot(cin),period,'thunderstorm').probabilities[0];
  expect(probability(0)).toBe(probability(50));expect(probability(0)).toBeGreaterThan(12);
 });
 it('names regions by land, not by the nearest sea',()=>{expect([api.region(54.2,-2.4),api.region(57.8,13.5),api.region(47,.8),api.region(48.2,7.1)]).toEqual(['Nordengland','Südschweden','Loire-Region','Elsass/Vogesen'])});
});
describe('Open-Meteo guard',()=>{
 it('keeps the ensemble service usable while the forecast quota is exhausted',async()=>{
  vi.resetModules();const calls:string[]=[];
  vi.stubGlobal('fetch',async(url:string)=>{calls.push(new URL(url).hostname);return url.includes('ensemble-api')?new Response('{}'):new Response('{}',{status:429,headers:{'retry-after':'3600'}})});
  const {guardedOpenMeteoFetch}=await import('../../src/openMeteoGuard');
  await expect(guardedOpenMeteoFetch('https://api.open-meteo.com/v1/dwd-icon')).rejects.toThrow();
  expect((await guardedOpenMeteoFetch('https://ensemble-api.open-meteo.com/v1/ensemble')).ok).toBe(true);
  await expect(guardedOpenMeteoFetch('https://api.open-meteo.com/v1/forecast')).rejects.toThrow();
  expect(calls).toEqual(['api.open-meteo.com','ensemble-api.open-meteo.com']);
 });
});
