import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {dayWeatherCharacter,type Day,type Hour} from '../../src/weather';
import {reconcileForecastDaysWithHours} from '../../src/forecastFusion';
import {periodWeatherVisual} from '../../src/periodWeatherVisual';
import {compactSevenDayConditionLabel} from '../../src/forecastDayLabel';
import {freezingPrecipitationSamples} from '../../src/precipitation';

const date='2026-12-25',start=Date.UTC(2026,11,25);
const hour=(index:number,patch:Partial<Hour>={}):Hour=>({time:new Date(start+index*3600000).toISOString().slice(0,16),epoch:start+index*3600000,timezone:'UTC',temperature:-1,apparent:-4,humidity:96,dewPoint:-1.5,pressure:1010,precipitation:0,rain:0,showers:0,snowfall:0,probability:10,code:3,wind:5,gust:9,direction:90,cloud:100,lowCloud:100,midCloud:80,highCloud:50,uvIndex:0,visibility:8000,cape:0,sunshineDuration:0,isDay:index>=7&&index<16,...patch}) as Hour;
const day={date,code:3,max:0,min:-3,sunrise:`${date}T07:00`,sunset:`${date}T16:00`,sunshineDuration:0,precipitation:0,probability:0,wind:5,gust:9,direction:90,uvMax:0} as Day;
const hours=(patches:Record<number,Partial<Hour>>)=>Array.from({length:32},(_,index)=>hour(index,patches[index]));
const span=(from:number,to:number,patch:Partial<Hour>)=>Object.fromEntries(Array.from({length:to-from},(_,index)=>[from+index,patch]));
const snow={code:73,precipitation:1,snowfall:.7,probability:90},rain={code:63,precipitation:2,rain:2,probability:90,temperature:2,dewPoint:1.5};
const glaze=(code:number,amount=.1)=>({code,precipitation:amount,rain:amount,probability:60});
const character=(list:Hour[])=>dayWeatherCharacter(day,list);
const night=(list:Hour[])=>periodWeatherVisual(list.filter(item=>!item.isDay),false,3,'Bedeckt').code;

describe('freezing precipitation stays visible in day and night symbols',()=>{
 beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(start-6*3600000)});
 afterEach(()=>{vi.useRealTimers()});
 it.each([56,57,66,67])('keeps one short hour of code %i above a long snowfall',code=>{
  const list=hours({...span(8,15,snow),9:glaze(code,.2)}),result=character(list);
  expect([56,57,66,67]).toContain(result.code);
  expect(result.label).toMatch(/^Gefrierender/);expect(result.secondary).toBe('Sonst Schnee');expect(result.precipitationDominant).toBe(true);
  expect(compactSevenDayConditionLabel(day,list)).toBe('Gefr. Regen');
 });
 it('keeps it above long moderate rain',()=>expect(character(hours({...span(9,15,rain),8:glaze(66)}))).toMatchObject({code:66,secondary:'Sonst Regen'}));
 it('keeps the sky text when the rest of the day is dry',()=>expect(character(hours({8:glaze(66)}))).toMatchObject({code:66,label:'Gefrierender Regen morgens',secondary:'Bedeckt'}));
 it('keeps it in the night symbol, even beside snow',()=>expect(night(hours({...span(17,23,snow),18:glaze(66)}))).toBe(66));
 it.each([[66,71],[56,61],[57,63],[67,75]])('ranks code %i above %i in the reconciled day code',(freezing,other)=>{
  const other1=[71,75].includes(other)?{...snow,code:other}:{...rain,code:other,temperature:.5,dewPoint:0};
  // Anbieterstunden tragen die Menge der Vorstunde.
  expect([56,57,66,67]).toContain(reconcileForecastDaysWithHours([day],hours({...span(9,15,other1),18:glaze(freezing,.3)}))[0]!.code);
 });
 it('keeps a trace that the cloudy hours already supported',()=>expect(reconcileForecastDaysWithHours([day],hours({9:{...glaze(66,.03),rain:0}}))[0]!.code).toBe(66));
 it('lets thunderstorms go first',()=>{
  const list=hours({...span(9,15,{code:95,precipitation:3,showers:3,probability:90,cape:900,temperature:5,dewPoint:4}),8:glaze(66)});
  expect(character(list).code).toBe(95);expect(reconcileForecastDaysWithHours([day],list)[0]!.code).toBe(95);
 });
 it('ignores warm false codes and signals without amount or probability',()=>{
  expect(freezingPrecipitationSamples([hour(9,{...glaze(66),temperature:6,dewPoint:5,humidity:93})])).toHaveLength(0);
  expect(freezingPrecipitationSamples([hour(9,{code:66,precipitation:0,probability:20})])).toHaveLength(0);
  expect(freezingPrecipitationSamples([hour(9,{code:66,precipitation:0,probability:30})])).toHaveLength(1);
 });
 it('leaves days without a freezing signal alone',()=>{
  expect(character(hours(span(8,15,snow)))).toMatchObject({secondary:'',precipitationDominant:true});
  expect(character(hours(span(8,15,snow))).label).not.toMatch(/efrierend/);
  expect(character(hours({})).code).toBe(3);
 });
});
