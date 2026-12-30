import {afterEach,describe,expect,it,vi} from 'vitest';
import {applyForecastFusionDays,applyForecastFusionHours,applyHyperlocalForecastHours,reconcileForecastDaysWithHours,blendRadarAtTarget,finalizeForecastHours,finalizeForecastMinute15,type ForecastFusionResult,type ForecastLocalAnchor} from '../../src/forecastFusion';
import {dwdHumidityFromDewPoint} from '../../src/currentMoistureConsistency';
import {utciFromOutdoorState} from '../../src/utci';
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

// #1045: a repaired/rapid-update sky must never borrow missing layer values from
// the old model. Check the real bundle -> finalization -> local-correction path.
describe('canonical cloud bundle layer provenance (#1045)',()=>{
 const input=hour({cloud:100,lowCloud:85,midCloud:90,highCloud:70,code:3,weatherSourceId:'best_match'});
 const repair={...input,cloud:0,lowCloud:0,midCloud:undefined,highCloud:undefined,code:0,sourceId:'icon_global',sourceLabel:'Controlled source',sourceFamily:'dwd',sourceRole:'repair'};
 const best={...repair,sourceId:'best_match',sourceRole:'best-match',cloud:100,lowCloud:85,code:3};
 const cases:[string,Record<string,unknown>,(number|undefined)[]][]=[
  ['clear repair omits layers',repair,[0,0,undefined,undefined]],
  ['all layers omitted',{...repair,lowCloud:undefined},[0,NaN,undefined,undefined]],
  ['partial sky repair',{...repair,cloud:25,lowCloud:20,code:2},[25,20,undefined,undefined]],
  ['explicit zero layers',{...repair,midCloud:0,highCloud:0},[0,0,0,0]],
  ['valid overlapping layers',{...repair,cloud:50,lowCloud:40,midCloud:40,highCloud:35,code:2},[50,40,40,35]],
  ['native divergence retained, invalid range rejected',{...repair,cloud:25,lowCloud:30,midCloud:26,highCloud:-1,code:2},[25,30,26,undefined]],
  // Layer-only fixture from original IFS025 run 2026-07-01T00:00, Cologne +1h.
  // No archived precipitation probability: only the cloud values are original, other fields test controls.
  ['IFS025 layer semantics differ from total',{...repair,sourceId:'ecmwf_ifs025',cloud:68,lowCloud:0,midCloud:41,highCloud:84,code:2},[68,0,41,84]],
  ['null layers not zero',{...repair,cloud:70,lowCloud:null,midCloud:null,highCloud:null,code:2},[70,NaN,undefined,undefined]],
  ['same total different source',{...repair,cloud:100,lowCloud:85,code:3},[100,85,undefined,undefined]],
  ['unchanged best-match sky',best,[100,85,90,70]],
  ['best-match total changed',{...best,cloud:95},[95,85,undefined,undefined]],
  ['best-match low layer changed',{...best,lowCloud:20},[100,20,undefined,undefined]],
  ['best-match mid layer changed',{...best,midCloud:20},[100,85,20,undefined]],
  ['best-match high layer changed',{...best,highCloud:10},[100,85,undefined,10]],
  ['best-match invalid mid layer',{...best,midCloud:-1},[100,85,undefined,undefined]],
  ['best-match NaN mid layer',{...best,midCloud:NaN},[100,85,undefined,undefined]],
  ['best-match out-of-range high layer',{...best,highCloud:101},[100,85,undefined,undefined]],
  ['best-match changed explicit zero',{...best,midCloud:0},[100,85,0,undefined]],
  ['best-match unchanged explicit mid',{...best,midCloud:90},[100,85,90,70]],
  ['best-match unchanged explicit high',{...best,highCloud:70},[100,85,90,70]],
  ['best-match null omitted layers',{...best,midCloud:null,highCloud:null},[100,85,90,70]],
  ['different valid time',{...best,epoch:now+30*minute},[100,85,undefined,undefined]],
  ['RUC changed sky',{...repair,sourceId:'icon_d2_ruc',sourceRole:'rapid-update',cloud:20,lowCloud:5,code:2},[20,5,undefined,undefined]],
  ['RUC explicit layers including known zero',{...repair,sourceId:'icon_d2_ruc',sourceRole:'rapid-update',cloud:35,lowCloud:0,midCloud:20,highCloud:25,code:2},[35,0,20,25]],
  ['RUC EPS probability only',{...best,rucEpsApplied:true,probability:20},[100,85,90,70]],
  ['changed source missing total',{...repair,cloud:null,lowCloud:20,midCloud:30,code:2},[NaN,20,30,undefined]],
  ['incomplete precipitation rejected',{...repair,snowfall:undefined},[100,85,90,70]],
 ];
 it.each(cases)('%s',(_label,weather,expected)=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const fused=applyForecastFusionHours([input],[],[],{active:true,days:[],weatherHours:[weather]} as unknown as ForecastFusionResult);
  const finalized=finalizeForecastHours(fused,[],{observedTemperature:undefined});
  const displayed=applyHyperlocalForecastHours(finalized.hours,undefined,now,fused);
  const sky=(row:Hour)=>[row.cloud,row.lowCloud,row.midCloud,row.highCloud];
  expect(sky(fused[0])).toEqual(expected);expect(sky(displayed[0])).toEqual(expected);
  expect(displayed[0].temperature).toBe(input.temperature);expect(displayed[0].wind).toBe(input.wind);
 });
 it('does not equate two invalid explicit low layers with an unchanged sky',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const old=hour({...input,lowCloud:NaN});
  const result=applyForecastFusionHours([old],[],[],{active:true,days:[],weatherHours:[{...best,lowCloud:NaN}]} as unknown as ForecastFusionResult)[0];
  expect([result.cloud,result.lowCloud,result.midCloud,result.highCloud]).toEqual([100,NaN,undefined,undefined]);
 });
});

describe('shared fusion state boundaries',()=>{
 it.each([null,undefined,NaN])('keeps missing Td %s missing when temperature and RH anchors act together',missing=>{
  const input=hour({temperature:10,dewPoint:missing as unknown as number,humidity:dwdHumidityFromDewPoint(10,0)!});
  const output=applyHyperlocalForecastHours([input],{active:true,observed:{temperature:true,humidity:true},temperature:2,temperatureObservedAt:now,humidity:70},now)[0];
  expect(output.temperature).toBe(2);expect(output.humidity).toBe(70);expect(Object.is(output.dewPoint,missing)).toBe(true);
 });
 it('uses the same qualified dew-point reference for residual and target',()=>{
  const input=hour({temperature:10,dewPoint:8,humidity:dwdHumidityFromDewPoint(10,0)!});
  const output=applyHyperlocalForecastHours([input],{active:true,observed:{dewPoint:true},dewPoint:4},now)[0];
  expect(output.dewPoint).toBeCloseTo(4,8);expect(output.humidity).toBeCloseTo(dwdHumidityFromDewPoint(10,4)!,8);
 });
 it('carries vapor pressure when only the observed temperature changes',()=>{
  const input=hour({temperature:10,dewPoint:0,humidity:dwdHumidityFromDewPoint(10,0)!});
  const output=applyHyperlocalForecastHours([input],{active:true,observed:{temperature:true},temperature:2,temperatureObservedAt:now},now)[0];
  expect(output.temperature).toBe(2);expect(output.dewPoint).toBe(0);
  expect(output.humidity).toBeCloseTo(dwdHumidityFromDewPoint(2,0)!,8);
 });
 it('applies the dew-point residual before saturation at a corrected cold temperature',()=>{
  const input=hour({temperature:10,dewPoint:8,humidity:dwdHumidityFromDewPoint(10,8)!});
  const output=applyHyperlocalForecastHours([input],{active:true,observed:{temperature:true,dewPoint:true},temperature:2,temperatureObservedAt:now,dewPoint:0},now)[0];
  expect(output.temperature).toBe(2);expect(output.dewPoint).toBe(0);
  expect(output.humidity).toBeCloseTo(dwdHumidityFromDewPoint(2,0)!,8);
 });
 it('keeps an explicitly inactive weather bundle out of the canonical hours',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);const input=[hour()];
  const bundle={...input[0],precipitation:2,rain:2,probability:85,code:61,sourceId:'icon_d2',sourceLabel:'Controlled source',sourceFamily:'dwd',sourceRole:'repair'};
  expect(applyForecastFusionHours(input,[],[],{active:false,days:[],weatherHours:[bundle]} as unknown as ForecastFusionResult)).toBe(input);
 });
 it.each([undefined,NaN,Infinity,'80',101])('rejects unqualified daily confidence %s',confidence=>{
  const input=[{...day,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:2} as Day];
  const fusion={active:true,days:[{...input[0],max:30,min:20,applied:true,confidence}]} as unknown as ForecastFusionResult;
  expect(applyForecastFusionDays(input,fusion)).toBe(input);
 });
 it('recomputes UTCI when a weather-only bundle changes radiation inputs',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const input=hour({temperature:30,humidity:55,wind:5,cloud:100,uvIndex:8,isDay:true,apparentKind:'utci'});
  const calc=(h:Hour)=>utciFromOutdoorState({temperatureC:h.temperature,humidityPercent:h.humidity,windKnots:h.wind,cloudPercent:h.cloud,uvIndex:h.uvIndex,isDay:h.isDay,elevationM:0})!.utci;
  input.apparent=calc(input);
  const bundle={...input,cloud:0,lowCloud:0,code:0,sourceId:'icon_d2',sourceLabel:'Controlled source',sourceFamily:'dwd',sourceRole:'repair'};
  const output=applyForecastFusionHours([input],[],[],{active:true,days:[],weatherHours:[bundle]} as unknown as ForecastFusionResult)[0];
  expect(output.cloud).toBe(0);expect(output.apparent).toBeCloseTo(calc(output),8);
  expect(input.cloud).toBe(100);
 });
});

// Catch repeated MOSMIX influence, discarded fallback or stale thermal state in
// the actual day -> hour -> displayed-day chain, without a second test engine.
describe('central MOSMIX uses one correction route per hourly parameter',()=>{
 const date='2026-12-21',epoch=Date.UTC(2026,11,21,6);
 const base={...day,date,max:10,min:2,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:2} as Day;
 const model={...base,applied:true,confidence:80,mosmixApplied:false};
 const packet=(target:Record<string,unknown>={},overrides:Record<string,unknown>={})=>({
  active:true,modelDays:[model],days:[{...model,max:10.52,min:2.52,wind:11.24,gust:22.48,mosmixApplied:true}],
  hours:[{time:iso(epoch),epoch,temperature:7,wind:12,gust:24,...target}],
  mosmix:{available:true,applied:true,quality:1},...overrides,
 } as unknown as ForecastFusionResult);
 const run=(fusion=packet(),input=hour({time:iso(epoch),epoch,temperature:6}))=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const days=applyForecastFusionDays([base],fusion,[input]);
  return applyForecastFusionHours([input],[base],days,fusion)[0];
 };
 it.each([0,1,1.9,2,4])('preserves the hourly temperature for unchanged daily extrema (span %s K)',span=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const b={...base,min:10,max:10+span},inputs=[0,.5,1].map(fraction=>hour({time:iso(epoch),epoch,temperature:10+span*fraction}));
  for(const wind of [b.wind,12]){
   const f=packet({}, {hours:[],days:[{...model,...b,wind}]});
   const outputs=applyForecastFusionHours(inputs,[b],applyForecastFusionDays([b],f,inputs),f);
   outputs.forEach((row,i)=>{
    expect(row.temperature).toBe(inputs[i].temperature);
    expect(row.wind).toBeCloseTo(wind,10);
    expect(row.dewPoint).toBe(inputs[i].dewPoint);
   });
  }
 });
 it('does not compress an unchanged narrow model day before applying hourly MOSMIX once',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const b={...base,min:10,max:11},input=hour({time:iso(epoch),epoch,temperature:10});
  const f=packet({temperature:11},{modelDays:[{...model,...b}],days:[{...model,...b,min:10.52,max:11.52,mosmixApplied:true}]});
  const result=applyForecastFusionHours([input],[b],applyForecastFusionDays([b],f,[input]),f)[0];
  expect(result.temperature).toBeCloseTo(10.38,10);
 });
 it('does not reapply MOSMIX already present in daily extrema or wind',()=>{
  const output=run();
  expect(output.temperature).toBeCloseTo(6.38,10);
  expect(output.wind).toBeCloseTo(10.4408,10);
  expect(output.gust).toBeCloseTo(20.8816,10);
 });
 it('does not modify an inactive forecast or allocate an unchanged hour array',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const input=[hour({time:iso(epoch),epoch,temperature:6})];
  expect(applyForecastFusionHours(input,[base],[base])).toBe(input);
 });
 it('does not treat an entirely missing MOSMIX hour as a correction',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const input=[hour({time:iso(epoch),epoch,temperature:6})];
  const f=packet({temperature:NaN,wind:NaN,gust:NaN});
  expect(applyForecastFusionHours(input,[base],[base],f)).toBe(input);
 });
 it('retains the independent model-day consensus before a single hourly correction',()=>{
  const f=packet({}, {modelDays:[{...model,max:11,min:3}],days:[{...model,max:11.52,min:3.52,mosmixApplied:true}]});
  expect(run(f).temperature).toBeCloseTo(7,10);
 });
 it.each([
  [{temperature:NaN},6.52,10.4408,20.8816],
  [{wind:NaN},6.38,11.24,20.8816],
  [{gust:NaN},6.38,10.4408,22.48],
  [{temperature:null,wind:'12',gust:-1},6.52,11.24,22.48],
 ])('keeps daily fallback independently for unavailable targets %j',(target,t,w,g)=>{
  const output=run(packet(target));
  expect(output.temperature).toBeCloseTo(t as number,10);
  expect(output.wind).toBeCloseTo(w as number,10);
  expect(output.gust).toBeCloseTo(g as number,10);
 });
 it('does not infer a MOSMIX-free daily correction when modelDays are absent',()=>{
  expect(run(packet({}, {modelDays:undefined})).temperature).toBeCloseTo(6.38,10);
 });
 it('rejects low-confidence or malformed model days instead of feeding their extrema into hours',()=>{
  for(const row of [{...model,confidence:47,max:15,min:7},{...model,max:NaN},{...model,applied:false,max:15,min:7}]){
   expect(run(packet({}, {modelDays:[row]})).temperature).toBeCloseTo(6.38,10);
  }
 });
 it('keeps the qualified daily fallback below hourly quality and beyond its horizon',()=>{
  expect(run(packet({}, {mosmix:{available:true,applied:true,quality:.41}})).temperature).toBeCloseTo(6.52,10);
  const late=Date.UTC(2026,11,28,8),input=hour({time:iso(late),epoch:late,temperature:6});
  const f=packet({time:iso(late),epoch:late},{modelDays:[{...model,date:'2026-12-28'}],days:[{...model,date:'2026-12-28',max:10.52,min:2.52,mosmixApplied:true}]});
  const b={...base,date:'2026-12-28'};vi.useFakeTimers();vi.setSystemTime(now);
  expect(applyForecastFusionHours([input],[b],applyForecastFusionDays([b],f),f)[0].temperature).toBeCloseTo(6.52,10);
 });
 it('keeps adjacent-day model interpolation free of neighboring daily MOSMIX',()=>{
  const at=Date.UTC(2026,11,21,0),input=hour({time:iso(at),epoch:at,temperature:6});
  const b=[{...base,date:'2026-12-20'},base],m=[{...model,date:'2026-12-20',max:11,min:3},{...model,max:11,min:3}];
  const f=packet({time:iso(at),epoch:at,temperature:8},{modelDays:m,days:m.map(d=>({...d,max:d.max+.52,min:d.min+.52,mosmixApplied:true}))});
  vi.useFakeTimers();vi.setSystemTime(now);
  expect(applyForecastFusionHours([input],b,applyForecastFusionDays(b,f),f)[0].temperature).toBeCloseTo(7.38,10);
 });
 it('interpolates continuously into a producer day without qualified model correction',()=>{
  const at=Date.UTC(2026,11,21),inputs=[hour({time:iso(at-60000),epoch:at-60000,temperature:6}),hour({time:iso(at),epoch:at,temperature:6})];
  const b=[{...base,date:'2026-12-20'},base],m=[{...model,date:'2026-12-20',max:11,min:3},{...model,applied:false,confidence:60}];
  const f=packet({time:iso(at),epoch:at,temperature:6},{modelDays:m,days:m.map(d=>({...d,applied:true,max:d.max+.52,min:d.min+.52,mosmixApplied:true}))});
  vi.useFakeTimers();vi.setSystemTime(now);
  const result=applyForecastFusionHours(inputs,b,applyForecastFusionDays(b,f),f);
  expect(result[0].temperature).toBeCloseTo(6.310430555555555,10);
  expect(result[1].temperature).toBeCloseTo(6.31,10);
 });
 it.each([4,8,-2])('keeps vapor pressure and UTCI coherent after daily correction to %s C',temperature=>{
  const input=hour({time:iso(epoch),epoch,temperature:6,dewPoint:5.5,humidity:dwdHumidityFromDewPoint(6,5.5)!});
  const output=run(packet({}, {hours:[],days:[{...model,max:temperature+4,min:temperature-4}]}),input);
  expect(output.temperature).toBeCloseTo(temperature,10);
  expect(output.dewPoint).toBeCloseTo(Math.min(temperature,5.5),10);
  expect(output.humidity).toBeCloseTo(dwdHumidityFromDewPoint(temperature,Math.min(temperature,5.5))!,8);
  expect(output.apparent).toBeCloseTo(utciFromOutdoorState({temperatureC:temperature,humidityPercent:output.humidity,windKnots:output.wind,cloudPercent:output.cloud,uvIndex:output.uvIndex,isDay:output.isDay,elevationM:0})!.utci,8);
 });
 it('preserves missing moisture, independent gusts and original input',()=>{
  const input=hour({time:iso(epoch),epoch,temperature:6,dewPoint:NaN,humidity:NaN,wind:NaN,gust:25});
  const before=structuredClone(input),output=run(packet({}, {hours:[]}),input);
  expect(output.dewPoint).toBeNaN();expect(output.humidity).toBeNaN();expect(output.wind).toBeNaN();expect(output.gust).toBeGreaterThan(0);
  expect(input).toEqual(before);
 });
 it('retains independently known dew point when a wind correction has no temperature evidence',()=>{
  const output=run(packet({}, {hours:[]}),hour({time:iso(epoch),epoch,temperature:NaN,dewPoint:5,humidity:NaN}));
  expect(output.temperature).toBeNaN();expect(output.dewPoint).toBe(5);expect(output.humidity).toBeNaN();
  expect(output.wind).toBeCloseTo(11.24,10);
 });
 it('aggregates final hourly extrema and leaves the weather bundle unchanged',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const f=packet(),input=hour({time:iso(epoch),epoch,temperature:6,precipitation:.3,rain:.3,probability:40,code:61});
  const days=applyForecastFusionDays([base],f),hours=applyForecastFusionHours([input],[base],days,f);
  const displayed=reconcileForecastDaysWithHours(days,hours)[0];
  expect(hours[0].precipitation).toBe(.3);expect(hours[0].rain).toBe(.3);expect(hours[0].probability).toBe(40);expect(hours[0].code).toBe(61);
  expect(displayed.max).toBeGreaterThanOrEqual(hours[0].temperature);expect(displayed.min).toBeLessThanOrEqual(hours[0].temperature);
 });
 it('derives full-day extrema from the final once-corrected hours including the end stamp',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);
  const start=Date.UTC(2026,11,21),inputs=Array.from({length:25},(_,i)=>hour({time:iso(start+i*3600000),epoch:start+i*3600000,temperature:6,timezone:'UTC'}));
  const f=packet({}, {hours:inputs.map(h=>({time:h.time,epoch:h.epoch,temperature:7,wind:12,gust:24}))});
  const days=applyForecastFusionDays([base],f,inputs),outputs=applyForecastFusionHours(inputs,[base],days,f),displayed=reconcileForecastDaysWithHours(days,outputs)[0];
  expect(displayed.max).toBeCloseTo(6.38,10);expect(displayed.min).toBeCloseTo(6.38,10);expect(displayed.precipitation).toBe(0);
 });
});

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


describe('local calendar wind direction requires a nonzero resolved vector',()=>{
 const start=Date.UTC(2026,11,21),step=3600000;
 const rebuild=(sample:(index:number)=>Partial<Hour>)=>{
  const rows=Array.from({length:25},(_,i)=>hour({time:iso(start+i*step),epoch:start+i*step,timezone:'UTC',...sample(i)}));
  return reconcileForecastDaysWithHours([{...day,date:'2026-12-21',direction:123,providerDayWindow:{startEpoch:start,endEpoch:start+24*step,aligned:false}}],rows)[0];
 };
 it('does not invent north when calm',()=>{
  const result=rebuild(()=>({wind:0,direction:0}));
  expect(result.wind).toBe(0);
  expect(result.direction).toBeNaN();
 });
 it('leaves direction undefined if equal opposite flows cancel',()=>{
  expect(rebuild(i=>({wind:10,direction:i<12?90:270})).direction).toBeNaN();
 });
 it('ignores a direction missing at exactly zero wind, but not during flow',()=>{
  expect(rebuild(i=>i<12?{wind:0,direction:NaN}:{wind:10,direction:270}).direction).toBeCloseTo(270);
  expect(rebuild(i=>i<12?{wind:10,direction:NaN}:{wind:10,direction:270}).direction).toBeNaN();
 });
 it('combines directions across 360 degrees',()=>{
  expect(rebuild(i=>({wind:10,direction:i<12?350:10})).direction).toBeCloseTo(0);
 });
});
