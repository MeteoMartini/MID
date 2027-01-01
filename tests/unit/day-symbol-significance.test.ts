import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {type Day,type Hour} from '../../src/weather';
import {reconcileForecastDaysWithHours} from '../../src/forecastFusion';
import {mostSignificantHour} from '../../src/hourlySymbolCode';

const date='2026-12-25',start=Date.UTC(2026,11,25);
const hour=(index:number,patch:Partial<Hour>={}):Hour=>({time:new Date(start+index*3600000).toISOString().slice(0,16),epoch:start+index*3600000,timezone:'UTC',temperature:-1,apparent:-4,humidity:96,dewPoint:-1.5,pressure:1010,precipitation:0,rain:0,showers:0,snowfall:0,probability:10,code:3,wind:5,gust:9,direction:90,cloud:100,lowCloud:100,midCloud:80,highCloud:50,uvIndex:0,visibility:8000,cape:0,sunshineDuration:0,isDay:index>=7&&index<16,...patch}) as Hour;
const day={date,code:3,max:0,min:-3,sunrise:`${date}T07:00`,sunset:`${date}T16:00`,sunshineDuration:0,precipitation:0,probability:0,wind:5,gust:9,direction:90,uvMax:0} as Day;
const dayCode=(patches:Record<number,Partial<Hour>>)=>reconcileForecastDaysWithHours([day],Array.from({length:32},(_,index)=>hour(index,patches[index])))[0]!.code;
const snow=(code:number,amount:number)=>({code,precipitation:amount,snowfall:amount*.7,probability:90});
const rain=(code:number,amount:number)=>({code,precipitation:amount,rain:amount,probability:90,temperature:5,dewPoint:4});
const shower=(code:number,amount:number)=>({code,precipitation:amount,showers:amount,probability:90,temperature:5,dewPoint:4});

describe('day symbol follows the same significance as the hourly symbols',()=>{
 beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(start-6*3600000)});
 afterEach(()=>{vi.useRealTimers()});
 it('a slight snow shower does not hide heavy snowfall',()=>expect(dayCode({9:snow(75,7),10:snow(75,7),14:snow(85,.2)})).toBe(75));
 it('a brief moderate shower does not hide heavy rain',()=>expect(dayCode({9:rain(65,9),10:rain(65,9),14:shower(81,.4)})).toBe(65));
 it('a violent shower still leads slight rain',()=>expect(dayCode({9:rain(61,.5),14:shower(82,12)})).toBe(82));
 it.each([89,90])('retains explicit hail code %i rather than ordinary rain in a complete calendar day',code=>
  expect(dayCode({9:rain(61,.5),14:shower(code,.3)})).toBe(code));
 it('retains ice pellets rather than ordinary rain in a complete calendar day',()=>
  expect(dayCode({9:rain(61,.5),14:{code:79,precipitation:.3,probability:90}})).toBe(79));
 it.each([87,88,93,94])('retains supported wintry code %i rather than slight rain without reclassifying the phase',code=>
  expect(dayCode({9:rain(61,.5),14:{code,precipitation:.3,probability:90}})).toBe(code));
 it('keeps a thunderstorm ahead of hail without thunder',()=>
  expect(dayCode({9:shower(96,2),14:shower(90,2)})).toBe(96));
 it('does not turn a dry hail code into a wet day',()=>
  expect(dayCode({14:{code:89,probability:10}})).toBe(3));
 it.each([
  [50,45],[52,51],[54,53],[58,55],[59,61],[60,55],[62,61],[64,63],
  [70,61],[72,71],[74,73],[76,45],[78,45],[79,61],[87,61],[88,61],
  [89,65],[90,65],[91,45],[92,61],[93,61],[94,61],
 ] as const)('grouped hourly symbol retains WMO code %i over less-significant %i',(preferred,other)=>{
  expect(mostSignificantHour([other,preferred],code=>code)).toBe(preferred);
  expect(mostSignificantHour([preferred,other],code=>code)).toBe(preferred);
 });
 it('keeps an unknown code below a known weather code',()=>
  expect(mostSignificantHour([123,61],code=>code)).toBe(61));

});
