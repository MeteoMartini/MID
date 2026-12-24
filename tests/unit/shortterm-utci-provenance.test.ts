import {describe,expect,it} from 'vitest';
import {
 buildShortTermForecast,plausibilizeShortTermThermals,
 shortTermApparentLabel,shortTermApparentValueLabel,shortTermApparentDescription,
 type ShortTermForecastPoint
} from '../../src/ShortTermForecast';
import {shortTermProfileHourlyPoints} from '../../src/ForecastCockpit';
import {applyForecastFusionHours} from '../../src/forecastFusion';
import {utciFromOutdoorState} from '../../src/utci';
import type {Hour,Minute15} from '../../src/weather';

const now=Date.UTC(2026,5,21,12),H=3600000,Q=H/4;
function hour(offset=0,patch:Partial<Hour>={}):Hour{
 const epoch=now+offset*H;
 return {time:new Date(epoch).toISOString(),sourceTime:new Date(epoch).toISOString(),
  sourceUtcOffsetSeconds:0,epoch,timezone:'UTC',elevation:0,
  temperature:25,apparent:28,apparentKind:'provider-fallback',humidity:50,dewPoint:14,
  pressure:1010,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:1,
  wind:10,gust:14,direction:180,cloud:50,lowCloud:20,midCloud:30,highCloud:10,
  uvIndex:5,visibility:20000,cape:0,liftedIndex:0,convectiveInhibition:0,
  sunshineDuration:1800,isDay:true,sunriseEpoch:now-6*H,sunsetEpoch:now+6*H,
  weatherSourceId:'best_match',weatherSourceLabel:'Open-Meteo Best Match',weatherBundleKind:'best-match',
  ...patch};
}
function hours(patch:Partial<Hour>={}){return Array.from({length:27},(_,index)=>hour(index,patch));}
function at(points:ShortTermForecastPoint[],epoch=now){
 const point=points.find(value=>value.epoch===epoch);expect(point,`point at ${new Date(epoch).toISOString()}`).toBeDefined();return point!;
}
function build(input:Hour[],reference=now,minutes:Minute15[]=[],anchor:Parameters<typeof buildShortTermForecast>[4]={active:false}){
 return buildShortTermForecast(minutes,input,'UTC',reference,anchor);
}
function point(offset=0,patch:Partial<ShortTermForecastPoint>={}):ShortTermForecastPoint{
 const base=hour(offset);
 return {...base,id:`test:${base.epoch}`,offsetMinutes:offset*60,offsetLabel:`+${offset*60} min`,
  timeLabel:'12:00',intervalLabel:'15 min',source:'15-min',
  precipitationIntervalStartEpoch:base.epoch,precipitationIntervalEndEpoch:base.epoch+Q,
  weatherLabel:'Wolkig',localAdjustment:0,...patch};
}
function minute(patch:Partial<Minute15>={}):Minute15{
 return {time:new Date(now+Q).toISOString(),epoch:now+Q,timezone:'UTC',
  precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:1,...patch};
}
const invalid=[undefined,null,NaN,Infinity,-Infinity,'','0','5',false,true,{},[]];

describe('ShortTerm UTCI admission from the public forecast builder',()=>{
 it.each(['temperature','humidity','wind','cloud','uvIndex','elevation'] as const)('does not coerce the original %s into a usable UTCI input',field=>{
  for(const value of invalid){
   const result=at(build(hours({[field]:value} as unknown as Partial<Hour>)));
   expect(result.apparentKind,`${field}: ${String(value)}`).not.toBe('utci');
  }
 });
 it('requires an actual boolean day flag when no astronomical event supports it',()=>{
  for(const isDay of [undefined,null,0,1,'true','false',NaN]){
   expect(at(build(hours({isDay,sunriseEpoch:undefined,sunsetEpoch:undefined} as unknown as Partial<Hour>))).apparentKind).not.toBe('utci');
  }
 });
 it('can establish day/night from actual sunrise and sunset epochs without a provider flag',()=>{
  expect(at(build(hours({isDay:undefined} as unknown as Partial<Hour>))).apparentKind).toBe('utci');
 });
 it('accepts true numeric zeros without interpreting them as missing',()=>{
  const patch={temperature:0,humidity:0,wind:0,cloud:0,uvIndex:0,elevation:0,isDay:false,
   sunriseEpoch:undefined,sunsetEpoch:undefined};
  const result=at(build(hours(patch)));
  expect(result.apparentKind).toBe('utci');expect(Number.isFinite(result.apparent)).toBe(true);
  expect(result.temperature).toBe(0);expect(result.uvIndex).toBe(0);
 });
 it('preserves the unchanged numerical core for complete valid input states',()=>{
  const cases=[
   {temperature:25,humidity:50,wind:10,cloud:50,uvIndex:5,isDay:true,elevation:0},
   {temperature:-8,humidity:80,wind:15,cloud:100,uvIndex:0,isDay:false,elevation:1000},
   {temperature:0,humidity:0,wind:0,cloud:0,uvIndex:0,isDay:false,elevation:0},
   {temperature:40,humidity:35,wind:2,cloud:25,uvIndex:19,isDay:true,elevation:500}
  ];
  for(const sample of cases){
   const result=at(build(hours({...sample,sunriseEpoch:undefined,sunsetEpoch:undefined})));
   const expected=utciFromOutdoorState({temperatureC:sample.temperature,humidityPercent:sample.humidity,
    windKnots:sample.wind,cloudPercent:sample.cloud,uvIndex:sample.uvIndex,isDay:sample.isDay,elevationM:sample.elevation});
   expect(expected).not.toBeNull();expect(result.apparentKind).toBe('utci');
   expect(result.apparent).toBeCloseTo(expected!.utci,10);
  }
 });
 it('rejects unsupported domains instead of quietly clipping them into UTCI',()=>{
  for(const patch of [{temperature:-50.01},{temperature:50.01},{humidity:-.01},{humidity:100.01},
   {wind:-.01},{wind:34},{cloud:-.01},{cloud:100.01},{uvIndex:-.01},
   {elevation:-500.01},{elevation:9000.01},{temperature:50,humidity:50}]){
   expect(at(build(hours(patch))).apparentKind,JSON.stringify(patch)).not.toBe('utci');
  }
 });
 it('does not mutate the incoming canonical Hour records',()=>{
  const input=hours({uvIndex:NaN}),before=structuredClone(input);build(input);expect(input).toEqual(before);
 });
});

describe('ShortTerm UVI support and source boundaries',()=>{
 it('keeps an exact known zero valid even when both neighbouring UVI values are unknown',()=>{
  const result=at(build([hour(-1,{uvIndex:NaN}),hour(0,{uvIndex:0}),hour(1,{uvIndex:NaN})]));
  expect(result.uvIndex).toBe(0);expect(result.apparentKind).toBe('utci');
 });
 it('interpolates two supported adjacent values without modifying the existing proxy physics',()=>{
  const result=at(build([hour(0,{uvIndex:0}),hour(1,{uvIndex:2})],now+H/2),now+H/2);
  expect(result.uvIndex).toBe(1);expect(result.apparentKind).toBe('utci');
  const expected=utciFromOutdoorState({temperatureC:25,humidityPercent:50,windKnots:10,cloudPercent:50,uvIndex:1,isDay:true,elevationM:0});
  expect(result.apparent).toBeCloseTo(expected!.utci,10);
 });
 it('does not fill an unknown immediate endpoint from the other endpoint or a farther valid hour',()=>{
  for(const pair of [[hour(0,{uvIndex:NaN}),hour(1,{uvIndex:5}),hour(2,{uvIndex:5})],
   [hour(0,{uvIndex:5}),hour(1,{uvIndex:NaN}),hour(2,{uvIndex:5})]]){
   const result=at(build(pair,now+H/2),now+H/2);
   expect(result.uvIndex).toBeNaN();expect(result.apparent).toBeNaN();expect(result.apparentKind).toBeUndefined();
  }
 });
 it('does not interpolate across a missing native hour or extend a single sample into the future/past',()=>{
  const cases=[{input:[hour(0),hour(2)],time:now+H},
   {input:[hour(0)],time:now+H/2},{input:[hour(1)],time:now+H/2}];
  for(const sample of cases){const result=at(build(sample.input,sample.time),sample.time);
   expect(result.uvIndex).toBeNaN();expect(result.apparentKind).not.toBe('utci');expect(result.apparent).toBeNaN();}
 });
 it('keeps UTCI in the running hour when only the weather bundle changes its model',()=>{
  // Live finding on v0.9.85.670: fusion replaces weather fields and weatherSourceId, but never the UV index.
  const start=Math.ceil(Date.now()/H)*H+H,raw=[0,1,2].map(index=>hour(0,{time:new Date(start+index*H).toISOString(),epoch:start+index*H,uvIndex:2+index,uvSourceId:'best_match',sunriseEpoch:start-3*H,sunsetEpoch:start+6*H}));
  const day={date:raw[0].time.slice(0,10),code:1,max:27,min:14,sunshineDuration:36000,precipitation:0,probability:0,wind:10,gust:14,direction:180,uvMax:5};
  const fusion={active:true,days:[],sources:[],hours:[],weatherHours:[{time:raw[0].time,epoch:start,precipitation:0,rain:0,showers:0,snowfall:0,probability:5,code:1,cloud:35,lowCloud:10,sourceId:'icon_d2',sourceLabel:'DWD ICON-D2',sourceFamily:'dwd',sourceRole:'rapid-update'}],mosmix:{available:false,applied:false}};
  const fused=applyForecastFusionHours(raw,[day] as never,[day] as never,fusion as never);
  expect(fused[0].weatherSourceId).toBe('icon_d2');expect(fused[1].weatherSourceId).toBe('best_match');
  const result=at(build(fused,start+H/2),start+H/2);
  expect(result.uvIndex).toBe(2.5);expect(result.apparentKind).toBe('utci');
 });
 it('still refuses to interpolate between two different UV sources',()=>{
  const between=at(build([hour(0,{uvSourceId:'best_match'}),hour(1,{uvSourceId:'other_uv'})],now+H/2),now+H/2);
  expect(between.uvIndex).toBeNaN();expect(between.apparentKind).not.toBe('utci');
 });
 it('does not interpolate UVI across different source identifiers',()=>{
  const input=[hour(0),hour(1,{weatherSourceId:'different_model'})];
  const between=at(build(input,now+H/2),now+H/2);
  expect(between.uvIndex).toBeNaN();expect(between.apparentKind).not.toBe('utci');
  expect(at(build(input)).apparentKind).toBe('utci');
 });
 it('rejects duplicate time support instead of selecting whichever conflicting sample comes first',()=>{
  for(const input of [[hour(0,{uvIndex:0}),hour(0,{uvIndex:5}),hour(1)],
   [hour(0,{uvIndex:5}),hour(0,{uvIndex:0}),hour(1)]]){
   expect(at(build(input)).apparentKind).not.toBe('utci');
   expect(at(build(input,now+H/2),now+H/2).apparentKind).not.toBe('utci');
  }
 });
});

describe('ShortTerm interpolation validates each source endpoint before averaging',()=>{
 const invalidEndpoints=[
  ['humidity',-10,50],['humidity',120,50],
  ['cloud',-10,50],['cloud',120,50],['wind',-2,10]
 ] as const;
 it.each(invalidEndpoints)('does not turn unsupported %s %s into a valid half-hour state by averaging with %s',(field,invalid,valid)=>{
  for(const reversed of [false,true]){
   const first=reversed?valid:invalid,last=reversed?invalid:valid;
   const input=[hour(0,{[field]:first}),hour(1,{[field]:last})];
   const middle=at(build(input,now+H/2),now+H/2);
   expect(middle[field],`${first} → ${last} must not manufacture ${(first+last)/2}`).toBeNaN();
   expect(middle.apparent).toBeNaN();expect(middle.apparentKind).toBeUndefined();
   expect(input[0][field]).toBe(first);expect(input[1][field]).toBe(last);
  }
 });
 it('retains an exact valid sample without borrowing its invalid neighbours',()=>{
  for(const [field,invalid,valid] of invalidEndpoints){
   const exact=at(build([hour(-1,{[field]:invalid}),hour(0,{[field]:valid}),hour(1,{[field]:invalid})]));
   expect(exact[field]).toBe(valid);expect(exact.apparentKind).toBe('utci');expect(Number.isFinite(exact.apparent)).toBe(true);
  }
 });
 it('keeps physically possible strong-wind support even when that endpoint alone is outside the UTCI domain',()=>{
  const input=[hour(0,{wind:34}),hour(1,{wind:10})],middle=at(build(input,now+H/2),now+H/2);
  expect(middle.wind).toBe(22);expect(middle.apparentKind).toBe('utci');
  const expected=utciFromOutdoorState({temperatureC:25,humidityPercent:50,windKnots:22,cloudPercent:50,uvIndex:5,isDay:true,elevationM:0});
  expect(expected).not.toBeNull();expect(middle.apparent).toBeCloseTo(expected!.utci,10);
  expect(at(build(input)).apparentKind).not.toBe('utci');expect(input[0].wind).toBe(34);
 });
});

describe('ShortTerm fallback is an unchanged value with its own provenance',()=>{
 it.each(['provider-fallback',undefined] as const)('preserves exact incoming zero with kind %s without inventing UTCI provenance',apparentKind=>{
  const result=at(build(hours({uvIndex:NaN,apparent:0,apparentKind})));
  expect(result.apparent).toBe(0);expect(result.apparentKind).toBe(apparentKind);
  expect(shortTermApparentLabel(result)).toBe('Gefühlt');
  expect(shortTermApparentValueLabel(result)).toMatch(/^0\s*°(?:C)?$/);
 });
 it('does not accept coercible or missing fallback values',()=>{
  for(const apparent of invalid){const result=at(build(hours({uvIndex:NaN,apparent} as unknown as Partial<Hour>)));
   expect(result.apparent).toBeNaN();expect(result.apparentKind).toBeUndefined();}
 });
 it('does not reuse stale UTCI when recomputation lacks required input',()=>{
  const result=at(build(hours({uvIndex:NaN,apparent:33,apparentKind:'utci'})));
  expect(result.apparent).toBeNaN();expect(result.apparentKind).toBeUndefined();
 });
 it('never averages a provider fallback with UTCI or another provider value',()=>{
  for(const apparentKind of ['provider-fallback','utci',undefined] as const){
   const input=[hour(0,{uvIndex:NaN,apparent:-20}),hour(1,{uvIndex:NaN,apparent:50,apparentKind})];
   const result=at(build(input,now+H/2),now+H/2);
   expect(result.apparent).toBeNaN();expect(result.apparentKind).toBeUndefined();
  }
 });
 it('recomputes valid UTCI rather than blending incompatible incoming apparent metrics',()=>{
  const result=at(build([hour(0,{apparent:-70,apparentKind:'provider-fallback'}),hour(1,{apparent:70,apparentKind:'utci'})],now+H/2),now+H/2);
  const complete=at(build(hours()));expect(result.apparentKind).toBe('utci');expect(result.apparent).toBe(complete.apparent);
 });
 it('discards the fallback when a current temperature anchor changes the thermal state',()=>{
  const result=at(build(hours({uvIndex:NaN}),now,[],{active:true,observed:{temperature:true},temperature:30,temperatureObservedAt:now}));
  expect(result.temperature).not.toBe(25);expect(result.apparent).toBeNaN();expect(result.apparentKind).toBeUndefined();
 });
 it.each([{temperature:30},{humidity:80},{wind:15},{cloud:100}])('discards the fallback after a native quarter-hour thermal replacement %s',patch=>{
  const result=at(build(hours({uvIndex:NaN}),now,[minute(patch)]));
  expect(result.apparent).toBeNaN();expect(result.apparentKind).toBeUndefined();
 });
 it('does not treat coercible quarter/anchor values as proof that the original state was unchanged',()=>{
  for(const patch of [{temperature:'25'},{humidity:'50'},{wind:'10'},{cloud:'50'}]){
   const result=at(build(hours({uvIndex:NaN}),now,[minute(patch as unknown as Partial<Minute15>)]));
   expect(result.apparent).toBeNaN();expect(result.apparentKind).toBeUndefined();
  }
  const anchor={active:true,observed:{temperature:true},temperature:'25',temperatureObservedAt:now} as unknown as Parameters<typeof buildShortTermForecast>[4];
  expect(at(build(hours({uvIndex:NaN}),now,[],anchor)).apparent).toBeNaN();
 });
 it('preserves an exact fallback through an unrelated precipitation-only update',()=>{
  const result=at(build(hours({uvIndex:NaN,apparent:0}),now,[minute({precipitation:1,rain:1,probability:80,code:61})]));
  expect(result.apparent).toBe(0);expect(result.apparentKind).toBe('provider-fallback');expect(result.precipitation).toBeGreaterThan(0);
 });
});

describe('ShortTerm thermal plausibility never fabricates a replacement index',()=>{
 it('does not revive a rejected raw quarter-hour wind after the temperature plausibility pass',()=>{
  const support=(middleWind:unknown)=>[25,26.5,25].map((temperature,index)=>{
   const epoch=now+(index+1)*Q;
   return minute({epoch,time:new Date(epoch).toISOString(),temperature,
    ...(index===1?{wind:middleWind as number}:{})});
  });
  for(const wind of [-1,false]){
   const middle=at(build(hours(),now,support(wind)),now+Q);
   expect(middle.temperature).toBe(25);expect(middle.thermalPlausibilityAdjusted).toBe(true);
   expect(middle.apparent,`raw wind ${String(wind)} must remain inadmissible after the second pass`).toBeNaN();
   expect(middle.apparentKind).toBeUndefined();
  }
  const actualCalm=at(build(hours(),now,support(0)),now+Q);
  expect(actualCalm.temperature).toBe(25);expect(actualCalm.apparentKind).toBe('utci');
  expect(Number.isFinite(actualCalm.apparent)).toBe(true);
 });
 it('clears apparent and its kind when changing temperature without sufficient UTCI input',()=>{
  const input=[point(0,{temperature:25}),point(.25,{temperature:26.5,uvIndex:NaN,apparent:30,apparentKind:'utci'}),point(.5,{temperature:25})];
  const result=plausibilizeShortTermThermals(input);
  expect(result[1].temperature).toBe(25);expect(result[1].thermalPlausibilityAdjusted).toBe(true);
  expect(result[1].apparent).toBeNaN();expect(result[1].apparentKind).toBeUndefined();
  expect(input[1].temperature).toBe(26.5);expect(input[1].apparent).toBe(30);
 });
 it('recomputes the documented valid state after a permitted small isolated change',()=>{
  const result=plausibilizeShortTermThermals([point(0),point(.25,{temperature:26.5}),point(.5)]);
  expect(result[1].temperature).toBe(25);expect(result[1].apparentKind).toBe('utci');
  expect(result[1].apparent).toBeCloseTo(at(build(hours())).apparent,10);
 });
 it('retains the existing protection against smoothing large thermal extremes',()=>{
  for(const temperature of [10,40]){const extreme=point(.25,{temperature,apparent:temperature+7,apparentKind:'utci'});
   const result=plausibilizeShortTermThermals([point(0),extreme,point(.5)]);
   expect(result[1].temperature).toBe(temperature);expect(result[1].apparent).toBe(temperature+7);expect(result[1].apparentKind).toBe('utci');}
 });
});

describe('Profile aggregation and labels retain the metric identity',()=>{
 it.each(['utci','provider-fallback',undefined] as const)('retains the snapshot value and kind %s during quarter-hour aggregation',apparentKind=>{
  const first=point(0,{apparent:0,apparentKind}),later=point(.25,{apparent:47,apparentKind:'utci'});
  const result=shortTermProfileHourlyPoints([], [first,later], 'UTC', now);
  expect(result[0].apparent).toBe(0);expect(result[0].apparentKind).toBe(apparentKind);
 });
 it.each(['utci','provider-fallback',undefined] as const)('propagates kind %s when there is no adjusted forecast',apparentKind=>{
  const result=shortTermProfileHourlyPoints(hours({apparent:0,apparentKind}),[],'UTC',now);
  expect(result.length).toBeGreaterThan(0);expect(result[0].apparent).toBe(0);expect(result[0].apparentKind).toBe(apparentKind);
 });
 it('does not revive a missing first snapshot from another metric in the same interval',()=>{
  const result=shortTermProfileHourlyPoints([], [point(0,{apparent:NaN,apparentKind:undefined}),point(.25,{apparent:47,apparentKind:'utci'})], 'UTC', now);
  expect(result[0].apparent).toBeNaN();expect(result[0].apparentKind).toBeUndefined();
 });
 it('only calls a finite tagged value UTCI and exposes provider/unknown provenance',()=>{
  const own={apparent:0,apparentKind:'utci' as const},provider={apparent:0,apparentKind:'provider-fallback' as const},unknown={apparent:0};
  expect(shortTermApparentLabel(own)).toBe('UTCI');expect(shortTermApparentValueLabel(own)).toMatch(/^0\s*°(?:C)?$/);
  expect(shortTermApparentLabel(provider)).toBe('Gefühlt');expect(shortTermApparentDescription(provider)).toMatch(/Anbieter|Modell/i);
  expect(shortTermApparentLabel(unknown)).toBe('Gefühlt');expect(shortTermApparentDescription(unknown)).toMatch(/unbekannt|nicht ausgewiesen/i);
  for(const apparent of invalid){const missing={apparent,apparentKind:'utci'} as unknown as typeof own;
   expect(shortTermApparentLabel(missing)).not.toBe('UTCI');expect(shortTermApparentValueLabel(missing)).not.toMatch(/NaN|Infinity|undefined|^0\s*°/);}
 });
});
