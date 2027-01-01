import {describe,expect,it} from 'vitest';
import {applyHyperlocalForecastHours,hyperlocalTemperatureTrendValues,type ForecastLocalAnchor,type ForecastLocalAnchorField} from '../../src/forecastFusion';
import {dwdHumidityFromDewPoint} from '../../src/currentMoistureConsistency';
import type {Hour} from '../../src/weather';

const now=Date.UTC(2026,10,28,12);
function hour(overrides:Partial<Hour>={}):Hour{
 return {time:new Date(now).toISOString(),epoch:now,timezone:'GMT',temperature:15,apparent:14,humidity:60,dewPoint:7,pressure:1010,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:2,wind:5,gust:9,direction:350,cloud:50,lowCloud:20,solarSine:.5,uvIndex:0,visibility:10000,cape:0,liftedIndex:0,sunshineDuration:null,isDay:true,...overrides};
}
function anchor(key:ForecastLocalAnchorField,value:unknown):ForecastLocalAnchor{
 return {active:true,observed:{[key]:true},[key]:value} as ForecastLocalAnchor;
}
describe('hyperlocal field-specific forecast retention (#1045)',()=>{
 const singleFields=[['humidity',70],['dewPoint',9],['pressure',1015],['gust',13],['direction',10],['lowCloud',35],['wind',0]] as const;
 it.each(singleFields)('retains the independent %s correction',(key,value)=>{
  const base=hour(),input=[base],result=applyHyperlocalForecastHours(input,anchor(key,value),now);
  expect(result).not.toBe(input);
  expect(result[0][key]).toBeCloseTo(value);
  expect(result[0].localAdjustment).toBeGreaterThan(0);
  expect(result[0].temperature).toBe(base.temperature);
 });
 it.each([null,undefined,NaN,Infinity,'',false,'0'])('rejects invalid pressure anchor %s without a synthetic zero',value=>{
  const input=[hour()];expect(applyHyperlocalForecastHours(input,anchor('pressure',value),now)).toBe(input);
 });
 it('does not derive a pressure residual from a missing model reference',()=>{
  const base=hour(),ref=hour({pressure:null as unknown as number});
  expect(applyHyperlocalForecastHours([base],anchor('pressure',1015),now,[ref])[0].pressure).toBe(1010);
 });
 it('preserves a missing target field instead of converting it to a plausible value',()=>{
  const base=hour({pressure:null as unknown as number});
  expect(applyHyperlocalForecastHours([base],anchor('pressure',1015),now,[hour()])[0].pressure).toBeNull();
 });
 it('keeps absent gust missing during an independent humidity correction',()=>{
  const base=hour({gust:null as unknown as number});
  expect(applyHyperlocalForecastHours([base],anchor('humidity',70),now)[0].gust).toBeNull();
 });
 it('uses the shortest circular directional residual across north',()=>{
  const base=hour({direction:359});
  expect(applyHyperlocalForecastHours([base],anchor('direction',1),now)[0].direction).toBeCloseTo(1);
 });
 it('preserves identity with no valid observed evidence',()=>{
  const input=[hour()];expect(applyHyperlocalForecastHours(input,{active:true,observed:{pressure:false},pressure:1020},now)).toBe(input);
 });
 // Contract change #1045: DWD verification replaced the 90-180 min linear horizons by one decay to 12 h.
 const later=(minutes:number,overrides:Partial<Hour>={})=>hour({epoch:now+minutes*60000,time:new Date(now+minutes*60000).toISOString(),...overrides});
 it('ends every state correction at twelve hours',()=>{
  const base=later(720);
  for(const [key,value] of singleFields)expect(applyHyperlocalForecastHours([base],anchor(key,value),now,[hour()])[0]).toBe(base);
 });
 it.each([['humidity',70,60],['dewPoint',9,7],['pressure',1015,1010],['gust',13,9],['wind',9,5]] as const)('fades %s steadily towards the model',(key,value,model)=>{
  const share=(minutes:number)=>(Number(applyHyperlocalForecastHours([later(minutes)],anchor(key,value),now,[hour()])[0][key])-model)/(value-model);
  const shares=[0,60,120,240,480,700].map(share);
  expect(shares[0]).toBeCloseTo(1);
  expect(shares[2]).toBeGreaterThan(.5);
  expect(shares[3]).toBeCloseTo(.335,2);
  for(let index=1;index<shares.length;index++)expect(shares[index]).toBeLessThan(shares[index-1]);
  expect(shares[5]).toBeGreaterThanOrEqual(0);
 });
 it('keeps cloud, low cloud and visibility on their short horizon',()=>{
  const base=later(120);
  for(const [key,value] of [['cloud',90],['lowCloud',70],['visibility',2000]] as const)expect(applyHyperlocalForecastHours([base],anchor(key,value),now,[hour()])[0]).toBe(base);
 });
 it('never shows a cloud layer larger than the corrected total',()=>{
  const layers={cloud:80,lowCloud:70,midCloud:60,highCloud:5};
  const result=applyHyperlocalForecastHours([later(0,layers)],anchor('cloud',10),now,[hour(layers)])[0];
  expect(result.cloud).toBe(10);expect(result.lowCloud).toBe(10);expect(result.midCloud).toBe(10);expect(result.highCloud).toBe(5);
 });
 it('leaves missing cloud layers missing and untouched without a cloud report',()=>{
  const layers={cloud:20,lowCloud:70,midCloud:undefined};
  expect(applyHyperlocalForecastHours([later(0,layers)],anchor('cloud',10),now,[hour(layers)])[0].midCloud).toBeUndefined();
  expect(applyHyperlocalForecastHours([later(0,layers)],anchor('humidity',70),now,[hour(layers)])[0].lowCloud).toBe(70);
 });
 it('never raises the dew point above the temperature',()=>{
  expect(applyHyperlocalForecastHours([later(60,{temperature:8,dewPoint:7.5,humidity:dwdHumidityFromDewPoint(8,7.5)!})],anchor('dewPoint',11),now,[hour()])[0].dewPoint).toBe(8);
 });
 it('keeps a missing dew point missing',()=>{
  const base=hour({dewPoint:null as unknown as number});
  expect(applyHyperlocalForecastHours([base],anchor('humidity',70),now)[0].dewPoint).toBeNull();
 });
});

describe('hyperlocal temperature time support (#1045)',()=>{
 const h=3600000,half=h/2;
 const at=(epoch:number,temperature:number)=>hour({epoch,time:new Date(epoch).toISOString(),temperature});
 const pair=[at(now,10),at(now+h,14)];
 const temperatureAnchor=(temperatureObservedAt:unknown):ForecastLocalAnchor=>({active:true,observed:{temperature:true},temperature:12,temperatureObservedAt:temperatureObservedAt as number});
 it('uses the actual observation epoch between adjacent hours',()=>{
  expect(hyperlocalTemperatureTrendValues(pair,13,now+half)).toEqual([11,15]);
 });
 it('does not extrapolate a single neighbouring model hour',()=>{
  expect(hyperlocalTemperatureTrendValues(pair,12,now+half,[pair[0]])).toEqual([10,14]);
 });
 it('does not bridge an absent native hour',()=>{
  expect(hyperlocalTemperatureTrendValues(pair,13,now+h,[at(now,10),at(now+2*h,14)])).toEqual([10,14]);
 });
 it('does not bypass missing immediate support via a farther valid hour',()=>{
  expect(hyperlocalTemperatureTrendValues(pair,12,now+half,[pair[0],at(now+h,null as unknown as number),at(now+2*h,14)])).toEqual([10,14]);
 });
 it('rejects duplicate time support instead of arbitrarily selecting a conflicting value',()=>{
  expect(hyperlocalTemperatureTrendValues(pair,12,now,[pair[0],at(now,15),pair[1]])).toEqual([10,14]);
 });
 it('preserves actual missing targets and real zero reference',()=>{
  expect(hyperlocalTemperatureTrendValues([at(now,null as unknown as number),pair[1]],9,now,pair)).toEqual([null,13]);
  expect(hyperlocalTemperatureTrendValues([at(now,0)],1,now)).toEqual([1]);
 });
 it.each([null,undefined,'0','',false,NaN,Infinity])('does not coerce missing temperature input %s',value=>{
  expect(hyperlocalTemperatureTrendValues(pair,value as number,now)).toEqual([10,14]);
  expect(hyperlocalTemperatureTrendValues(pair,12,now,[at(now,value as number)])).toEqual([10,14]);
 });
 it.each([undefined,null,'0','',false,NaN,Infinity,now+1,now-2*h-1])('does not invent a current observation time for %s',value=>{
  expect(applyHyperlocalForecastHours(pair,temperatureAnchor(value),now)).toBe(pair);
 });
 it('keeps an exact, real, recent temperature anchor usable',()=>{
  const result=applyHyperlocalForecastHours(pair,temperatureAnchor(now),now);
  expect(result[0].temperature).toBe(12);
 });
 it('does not fabricate a missing target temperature or invalidate apparent temperature during independent correction',()=>{
  const base=hour({temperature:null as unknown as number,apparent:13});
  const result=applyHyperlocalForecastHours([base],anchor('pressure',1015),now,[hour()]);
  expect(result[0].temperature).toBeNull();
  expect(result[0].apparent).toBe(13);
  expect(result[0].pressure).toBeCloseTo(1015);
 });
});

describe('canonical UTCI input admission during hyperlocal correction (#1045)',()=>{
 const required=['temperature','wind','humidity','cloud','solarSine'] as const;
 const invalid=[null,undefined,'0','',false,NaN,Infinity,-Infinity];
 for(const field of required)it.each(invalid)('does not derive UTCI with missing '+field+' (%s)',value=>{
  const base=hour({[field]:value,apparent:13,apparentKind:undefined} as unknown as Partial<Hour>);
  const result=applyHyperlocalForecastHours([base],anchor('pressure',1015),now,[hour()])[0];
  expect(Object.is(result[field],value)).toBe(true);
  expect(result.apparent).toBe(13);
  expect(result.apparentKind).toBe(base.apparentKind);
  expect(result.pressure).toBeCloseTo(1015);
 });
 it('preserves the provider apparent value when the sun height is impossible',()=>{
  const base=hour({solarSine:-2,apparent:13,apparentKind:undefined});
  const result=applyHyperlocalForecastHours([base],anchor('pressure',1015),now,[hour()])[0];
  expect(result.solarSine).toBe(-2);expect(result.apparent).toBe(13);expect(result.apparentKind).toBe(base.apparentKind);
 });
 it('retains existing finite base bounds without inventing a missing field',()=>{
  const base=hour({humidity:110,lowCloud:-2,gust:null as unknown as number});
  const result=applyHyperlocalForecastHours([base],anchor('pressure',1015),now,[hour()])[0];
  expect(result.humidity).toBe(100);expect(result.lowCloud).toBe(0);expect(result.gust).toBeNull();
  const missingRef=hour({humidity:null as unknown as number});
  expect(applyHyperlocalForecastHours([base],anchor('humidity',70),now,[missingRef])[0].humidity).toBe(100);
 });
 it('continues computing UTCI with genuine numeric zero temperature, calm wind and clear sky',()=>{
  const base=hour({temperature:0,wind:0,cloud:0,humidity:60,apparent:13});
  const result=applyHyperlocalForecastHours([base],anchor('pressure',1015),now,[hour()])[0];
  expect(result.temperature).toBe(0);expect(result.wind).toBe(0);expect(result.cloud).toBe(0);
  expect(result.apparentKind).toBe('utci');expect(Number.isFinite(result.apparent)).toBe(true);expect(result.apparent).not.toBe(13);
 });
});
