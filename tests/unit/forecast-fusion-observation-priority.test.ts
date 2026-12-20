import {afterEach,describe,expect,it,vi} from 'vitest';
import {applyForecastFusionHours,blendRadarAtTarget,finalizeForecastMinute15,type ForecastFusionResult,type ForecastLocalAnchor} from '../../src/forecastFusion';
import type {Day,Hour,Minute15,RadarNowcast} from '../../src/weather';

const now=Date.UTC(2026,11,20,6),minute=60_000;
const iso=(epoch:number)=>new Date(epoch).toISOString();
const day={date:'2026-12-20',max:12,min:4,wind:10,gust:20} as Day;
const hour=(overrides:Partial<Hour>={}):Hour=>({
 time:iso(now),epoch:now,temperature:8,apparent:7,humidity:70,dewPoint:3,
 pressure:1010,wind:10,gust:20,direction:350,cloud:50,lowCloud:20,
 precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:2,
 uvIndex:0,isDay:true,sunshineDuration:0,...overrides,
} as Hour);
const quarter=(lead=15,overrides:Partial<Minute15>={}):Minute15=>({
 time:iso(now+lead*minute),epoch:now+lead*minute,temperature:8,humidity:70,
 precipitation:.3,rain:.3,showers:0,snowfall:0,probability:40,
 code:61,cloud:50,lowCloud:20,isDay:true,sunshineDuration:0,...overrides,
} as Minute15);
const station:ForecastLocalAnchor={active:true,observed:{precipitation:true},precipitation:4,precipitationMinutes:60,code:61};
function radar(rate=0):RadarNowcast{
 return{source:'dwd',provider:'DWD RV',quality:'high',coverage:true,
  observedAt:iso(now),currentRate:rate,peakRate:rate,radarProbability:rate?95:0,summary:'Original-slot fixture',
  nowcastSeries:Array.from({length:24},(_,i)=>({
   time:iso(now+(i+1)*5*minute),intervalStartAt:iso(now+i*5*minute),intervalEndAt:iso(now+(i+1)*5*minute),
   future:true,rate,amountMm:rate*5/60,nearbyRate:rate,hitClass:rate?'site':'dry',siteSupport:rate?1:0,dataAvailable:true,
  })),
 };
}
const final=(row:Minute15,source?:RadarNowcast,anchor?:ForecastLocalAnchor)=>finalizeForecastMinute15([row],[],[],{now,radar:source,localAnchor:anchor})[0];
afterEach(()=>vi.useRealTimers());

describe('canonical hourly fusion preserves independent known gusts (#1045)',()=>{
 it.each([0,20,155])('retains a known gust %s with missing mean wind through MOSMIX',gust=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const input=hour({wind:NaN,gust});
  const fusion={active:true,hours:[{time:iso(now),epoch:now,temperature:8,wind:NaN,gust}],
   mosmix:{available:true,applied:true,quality:.8}} as ForecastFusionResult;
  const result=applyForecastFusionHours([input],[day],[day],fusion)[0];
  expect(result.wind).toBeNaN();expect(result.gust).toBe(gust);
 });
 it('retains a gust through the daily adjustment without inventing mean wind',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const result=applyForecastFusionHours([hour({wind:NaN})],[day],[{...day,gust:24}])[0];
  expect(result.wind).toBeNaN();expect(result.gust).toBeCloseTo(24);
 });
 it('keeps a missing gust missing when mean wind is known',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const fusion={active:true,hours:[{time:iso(now),epoch:now,temperature:8,wind:10,gust:NaN}],
   mosmix:{available:true,applied:true,quality:.8}} as ForecastFusionResult;
  const result=applyForecastFusionHours([hour({gust:NaN})],[day],[day],fusion)[0];
  expect(result.wind).toBe(10);expect(result.gust).toBeNaN();
 });
 it('keeps the existing physical pair rule for two known wind values',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const result=applyForecastFusionHours([hour({wind:30,gust:20})],[day],[{...day,max:13}])[0];
  expect(result.gust).toBeGreaterThanOrEqual(result.wind);
 });
});

describe('canonical quarter-hour radar priority over previous station accumulation (#1045)',()=>{
 it.each([15,30])('does not rewet a qualified dry radar window at +%s minutes',lead=>{
  const row=quarter(lead),before=structuredClone(row),dry=radar();
  const withoutStation=final(row,dry),withStation=final(row,dry,station);
  expect(withoutStation.precipitation).toBe(0);
  expect(withStation.precipitation).toBe(0);
  expect(withStation.rain).toBe(0);expect(withStation.showers).toBe(0);expect(withStation.snowfall).toBe(0);
  expect(withStation.probability).toBeLessThan(10);
  expect(withStation.code).toBe(withoutStation.code);expect(row).toEqual(before);
 });
 it('applies the canonical wet radar blend after the station contribution exactly once',()=>{
  const row=quarter(),wet=radar(2.4),local=final(row,undefined,station);
  wet.quality='medium';
  const expected=blendRadarAtTarget({radar:wet,targetEpoch:row.epoch,intervalMinutes:15,modelAmount:local.precipitation,modelProbability:local.probability,now})!;
  const withStation=final(row,wet,station);
  expect(withStation.probability).toBeCloseTo(expected.probability,10);
  expect(withStation.precipitation).toBeCloseTo(expected.amount,10);
 });
 it.each(['absent','outside-coverage','model','missing-slots'] as const)('retains the independent station fallback with radar %s',mode=>{
  const row=quarter(),source=mode==='absent'?undefined:radar();
  if(source&&mode==='outside-coverage')source.coverage=false;
  if(source&&mode==='model')source.source='model';
  if(source&&mode==='missing-slots')source.nowcastSeries=source.nowcastSeries!.map(f=>({...f,dataAvailable:false,hitClass:'missing'}));
  expect(final(row,source,station).precipitation).toBeGreaterThan(final(row,source).precipitation);
 });
 it('does not revive an inactive or explicitly unobserved precipitation anchor',()=>{
  const row=quarter(),expected=final(row);
  expect(final(row,undefined,{...station,active:false})).toEqual(expected);
  expect(final(row,undefined,{...station,observed:{precipitation:false}})).toEqual(expected);
 });
 it('preserves known dry zero station input without manufacturing wet evidence',()=>{
  const row=quarter(15,{precipitation:0,rain:0,code:2,probability:0});
  expect(final(row,undefined,{...station,precipitation:0})).toEqual(final(row));
 });
 it('does not mutate original radar or station evidence',()=>{
  const source=radar(),before=structuredClone(source),anchor=structuredClone(station);
  final(quarter(),source,anchor);
  expect(source).toEqual(before);expect(anchor).toEqual(station);
 });
});
