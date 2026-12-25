import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {applyOperationalNowcastHours,finalizeForecastMinute15,type ForecastFusionRapidMinute15} from '../../src/forecastFusion';
import {precipitationParts} from '../../src/precipitation';
import type {Hour,Minute15,RadarNowcast} from '../../src/weather';

// Provider contract: 1 mm melted water = 0.7 cm snowfall. mm and cm are never summed.
const now=Date.UTC(2026,11,20,11),quarter=900_000,iso=(epoch:number)=>new Date(epoch).toISOString();
const minute=(extra:Partial<Minute15>={})=>({epoch:now+quarter,time:iso(now+quarter),temperature:-3,dewPoint:-4,humidity:92,precipitation:1,rain:0,showers:0,snowfall:.7,probability:90,code:73,cloud:100,lowCloud:90,isDay:true,sunshineDuration:0,...extra}) as Minute15;
const radar=(rate:number):RadarNowcast=>({source:'dwd',provider:'DWD RV',quality:'high',coverage:true,observedAt:iso(now),currentRate:rate,peakRate:rate,radarProbability:95,summary:'fixture',
 nowcastSeries:Array.from({length:37},(_,i)=>({time:iso(now+(i-12)*300_000),intervalStartAt:iso(now+(i-13)*300_000),intervalEndAt:iso(now+(i-12)*300_000),rate,amountMm:rate/12,nearbyRate:rate,dataAvailable:true,hitClass:'site',siteSupport:1,future:i>12}))}) as RadarNowcast;
const water=(row:{rain:number;showers:number;snowfall:number})=>row.rain+row.showers+row.snowfall/.7;
afterEach(()=>vi.useRealTimers());

describe('snowfall in cm and water in mm stay separate units',()=>{
 it('keeps the snow ratio when radar rescales a quarter hour',()=>{
  const row=finalizeForecastMinute15([minute()],[],[],{radar:radar(4),now})[0];
  expect(row.precipitation).toBeGreaterThan(0);
  expect(row.snowfall/row.precipitation).toBeCloseTo(.7,3);
 });
 it('preserves the water balance of mixed precipitation under radar',()=>{
  const row=finalizeForecastMinute15([minute({temperature:1,dewPoint:.3,rain:.5,snowfall:.35,code:68})],[],[],{radar:radar(4),now})[0];
  expect(water(row)).toBeCloseTo(row.precipitation,3);
 });
 it.each([undefined,{rain:0,snowfallWaterEquivalent:1.2}] as const)('converts rapid-update water to snow depth (%o)',phase=>{
  const rapid={time:iso(now+quarter),epoch:now+quarter,precipitation:1.2,nativePrecipitationSeconds:900,...phase} as ForecastFusionRapidMinute15;
  const row=finalizeForecastMinute15([minute()],[],[],{now,rucRapidMinutes15:[rapid]})[0];
  expect(row.precipitation).toBeGreaterThan(1);
  expect(row.snowfall/row.precipitation).toBeCloseTo(.7,3);
 });
 it('keeps hourly snow consistent after the operational nowcast',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const hour={...minute(),epoch:now+3_600_000,time:iso(now+3_600_000),precipitation:2,snowfall:1.4} as unknown as Hour;
  const row=applyOperationalNowcastHours([hour],radar(4))[0];
  expect(row).not.toBe(hour);
  expect(row.snowfall/row.precipitation).toBeCloseTo(.7,3);
 });
});

describe('worker rapid-update fusion uses the same units',()=>{
 const source=readFileSync('worker/metar-proxy.js','utf8').replace(/export default\s*\{/,'const __workerDefault={').replace(/^export \{[^\n]+\};?$/gm,'');
 const context=vm.createContext({console,URL,URLSearchParams,Headers,Request,Response,AbortController,DOMException,TextDecoder,TextEncoder,crypto:globalThis.crypto,setTimeout,clearTimeout,fetch:async()=>{throw new Error('network not expected')}}) as vm.Context&Record<string,unknown>;
 vm.runInContext(source,context,{timeout:5000});
 const start=Math.floor(Date.now()/3_600_000)*3_600_000,base={temperature:-3,dewPoint:-4,pressure:1010,wind:8,gust:13,direction:180,precipitation:1,rain:0,showers:0,snowfall:.7,probability:90,code:73,cloud:100,lowCloud:90,humidity:92,cape:0,liftedIndex:8,convectiveInhibition:0,sunshineDuration:0,isDay:true};
 const rows=(extra={})=>Array.from({length:8},(_,i)=>({...base,...extra,epoch:start+i*3_600_000,time:iso(start+i*3_600_000)}));
 const fuse=(extra={})=>{context.__base=rows(extra);context.__ruc={id:'icon_d2_ruc',successful:true,initialisationTime:iso(start),hours:rows({precipitation:2.5})};return vm.runInContext('applyRucRapidUpdateWeatherHours(__base,[__ruc],null,null)',context) as Array<typeof base&{rucApplied?:boolean}>};
 it.each([{}, {snowfall:0}])('keeps 0.7 cm per mm for pure snow (%o)',extra=>{
  const row=fuse(extra).find(hour=>hour.rucApplied);
  expect(row).toBeDefined();
  expect(row!.snowfall/row!.precipitation).toBeCloseTo(.7,3);
 });
 it('checks component balance in water equivalent',()=>{
  context.__hour={...base,precipitation:1,rain:.5,snowfall:.35,code:68};
  expect(vm.runInContext('weatherBundleIssues(__hour)',context)).not.toContain('Niederschlagsarten widersprechen Gesamtmenge');
  context.__hour={...base,precipitation:1,rain:0,snowfall:1.2};
  expect(vm.runInContext('weatherBundleIssues(__hour)',context)).toContain('Niederschlagsarten widersprechen Gesamtmenge');
 });
});

describe('measured cloud base is given in hundreds of feet',()=>{
 const drizzle={precipitation:.2,rain:.2,showers:0,snowfall:0,code:51,temperature:6,dewPoint:5.5,humidity:96,cloud:100,lowCloud:100};
 it('keeps drizzle under low stratus',()=>expect(precipitationParts({...drizzle,cloudBaseHft:8} as never).type).toBe('drizzle'));
 it('reports rain when the measured cloud base is high',()=>expect(precipitationParts({...drizzle,cloudBaseHft:60} as never).type).toBe('rain'));
});
