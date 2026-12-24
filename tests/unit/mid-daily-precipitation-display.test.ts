import {describe,it,expect,vi} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {dailyPrecipitationDisplay as display} from '../../src/dailyPrecipitationDisplay';
import {DailyPrecipitationValue} from '../../src/DailyPrecipitationValue';
import {Widget} from '../../src/WidgetGenerator';
import type {Day} from '../../src/weather';
import {daySkybarCalendarWindow} from '../../src/daySkybarTimeline';
import type {PrecipitationSpan} from '../../src/adaptivePrecipitationRanges';
import {ForecastAmountValue,ForecastWindowAmount} from '../../src/ForecastAmountValue';
const now=Date.UTC(2027,0,1);
const span=(low:number,high:number):PrecipitationSpan=>({low,high,members:40,families:3});
const html=(props:Record<string,unknown>)=>renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-05',timeZone:'UTC',point:3,now,...props} as Parameters<typeof DailyPrecipitationValue>[0]));
describe('shared daily precipitation amount',()=>{
 it.each([['2027-01-01',false,false],['2027-01-02',true,false],['2027-01-09',true,true]] as const)('rounds a single value by local calendar lead and preserves missing data at %s',(date,future,long)=>{
  for(const [amount,label] of [[0,'0 mm'],[.03,'<0,1 mm'],[.99,'ca. 1 mm'],[2.897,'ca. 3 mm'],[5,'ca. 5 mm'],[112.173,'ca. 112 mm']] as const){
   const result=display(date,'UTC',amount,undefined,now);
   expect(result.label).toBe((amount===.03||amount===.99)&&future?'<1 mm':amount===112.173&&long?'ca. 110 mm':label);expect(result.kind).toBe('single');
  }
  for(const missing of [null,undefined,NaN,Infinity,-1,'3',false])expect(display(date,'UTC',missing,undefined,now)).toMatchObject({label:'–',kind:'unavailable'});
 });
 it.each([['2027-01-01','1–6 mm'],['2027-01-05','1–6 mm'],['2027-01-09','0–10 mm']])('keeps the model width and only rounds more coarsely with lead time at %s',(date,label)=>{
  expect(display(date,'UTC',3,span(1.2,5.6),now)).toMatchObject({kind:'range',label});
 });
 it('follows the actual spread, not the horizon',()=>{
  expect(display('2027-01-05','UTC',12,span(11.8,12.3),now).label).toBe('11–13 mm');
  expect(display('2027-01-05','UTC',12,span(2,31),now).label).toBe('2–31 mm');
 });
 it('always contains the MID point forecast, so no second contradicting amount appears',()=>{
  expect(display('2027-01-05','UTC',15.4,span(.2,5),now)).toMatchObject({label:'0–16 mm',pointLabel:'ca. 15 mm'});
  expect(display('2027-01-05','UTC',0,span(2,9),now).label).toBe('0–9 mm');
 });
 it('does not imply precision below 1 mm and never hides a possible trace',()=>{
  expect(display('2027-01-05','UTC',0,span(0,0),now)).toMatchObject({kind:'single',label:'0 mm'});
  expect(display('2027-01-05','UTC',0,span(0,.6),now).label).toBe('<1 mm');
  expect(display('2027-01-01','UTC',.4,span(0,.6),now).label).toBe('ca. 0,4 mm');
  expect(display('2027-01-05','UTC',0,span(0,12),now).label).toBe('0–12 mm');
 });
 it('does not fabricate a spread from identical member values',()=>expect(display('2027-01-05','UTC',4,span(4,4),now)).toMatchObject({kind:'single',label:'ca. 4 mm'}));
 it('does not cap extremes',()=>expect(display('2027-01-05','UTC',80,span(60.2,238.4),now).label).toBe('60–239 mm'));
 it('explains range, point and open tail to assistive technology',()=>{
  const text=display('2027-01-05','UTC',3,span(0,14),now).accessibleLabel;
  for(const part of ['0–14 mm','MID-Punktprognose ca. 3 mm','P10–P90 von 40 Ensemblemitgliedern','nicht kalibriert','höhere Mengen bleiben möglich'])expect(text).toContain(part);
 });
 it('shows one range in compact places and adds the point only in details',()=>{
  const compact=html({evidence:span(0,14),compact:true}),detail=html({evidence:span(0,14)});
  expect(compact).toContain('>0–14 mm</b>');expect(detail).toContain('0–14 mm<small> MID-Punktprognose ca. 3 mm</small>');
  expect(detail).toContain('data-mid-precipitation-display="range"');
 });
 it('uses the range alone when the point forecast is missing',()=>{
  const output=html({point:null,evidence:span(2,9)});expect(output).toContain('>2–9 mm</b>');expect(output).not.toContain('Punktprognose');
 });
 it('uses the real 23/25-hour local calendar window',()=>{
  for(const [date,hours] of [['2027-03-28',23],['2027-10-31',25]] as const){const w=daySkybarCalendarWindow(date,'Europe/Berlin')!;expect(w.endEpoch-w.startEpoch).toBe(hours*3600000);}
 });
 it('retains the independent precipitation probability',()=>{
  const output=html({evidence:span(0,14),probabilityLabel:'70 %'});expect(output).toContain(' · 70\u00a0%');expect(output).toContain('Niederschlagswahrscheinlichkeit 70 %');
 });
});
describe('hourly values and measurements stay single values',()=>{
 it('has no range input for an hourly amount',()=>{
  const output=renderToStaticMarkup(createElement(ForecastAmountValue,{value:1.24}));expect(output).toContain('>ca. 1 mm<');expect(output).not.toContain('–');
 });
 it.each([[1,'ca. 3 mm'],[2,'ca. 3 mm'],[3,'0–9 mm'],[8,'0–9 mm']])('shows an event window of %s hours as %s',(hours,label)=>{
  expect(renderToStaticMarkup(createElement(ForecastWindowAmount,{value:3,range:span(0,8.2),hours}))).toContain('>'+label+'<');
 });
 it('keeps a missing event amount missing without members',()=>expect(renderToStaticMarkup(createElement(ForecastWindowAmount,{value:null,hours:8}))).toContain('>–<'));
});
describe('missing, legacy and snow amounts',()=>{
 it('uses a rounded fallback amount only when the point forecast is missing',()=>expect(html({date:'2027-01-09',point:null,fallbackLabel:'5 mm',fallbackAmount:4.999})).toContain('>ca. 5 mm<'));
 it('does not describe a Missing Data dash with a unit as an existing model value',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',timeZone:'UTC',point:null,fallbackLabel:'– mm',now}));
  expect(html).toContain('Niederschlagsmenge nicht verfügbar');expect(html).not.toContain('Vorhandener Modellwert');
 });
 it('never promotes a legacy mean or an unknown value to range evidence',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',timeZone:'UTC',point:null,fallbackLabel:'2 mm',now}));
  expect(html).toContain('data-mid-precipitation-display="unavailable"');expect(html).toContain('Vorhandener Modellwert 2 mm');expect(html).not.toContain('P10–P90');
 });
 it('retains known snowfall independently from total water in compact widget output',()=>{
  const props={date:'2027-01-09',timeZone:'UTC',point:4.999,snowfall:5,compact:true,now};
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,props));
  expect(html).toContain('>ca. 5 mm');expect(html).toContain('ca. 5 cm');
  expect(html).toContain('Neuschnee ca. 5 cm');
  expect(html).not.toContain('8–10 mm');
 });
 it('retains a snow trace with missing water, without classifying the missing water or duplicating legacy snow',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',timeZone:'UTC',point:null,snowfall:.03,fallbackLabel:'– mm · ❄ <0,1 cm',now}));
  expect(html).toContain('Niederschlagsmenge nicht verfügbar');
  expect(html.match(/❄/g)).toHaveLength(1);expect(html).toContain('&lt;1 cm');
  expect(html).not.toContain('>0 mm');
 });
 it.each([undefined,null,NaN,Infinity,-1,0,'5',false])('does not invent snowfall for %s',snowfall=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',timeZone:'UTC',point:3,snowfall,now}));
  expect(html).not.toContain('❄');expect(html).not.toContain(' cm');
 });

 it('keeps new snow in the actual compact Widget consumer, independently of missing total water',()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date(now));
  try{
  const days:Day[]=[{date:'2027-01-01',code:71,min:-4,max:1,sunshineDuration:3600,precipitation:4.999,snowfall:5,probability:70,wind:5,gust:10,direction:120,uvMax:1}];
  const render=(day:Day)=>renderToStaticMarkup(createElement(Widget,{loc:{id:1,name:'Synthetic QA',latitude:50,longitude:7},days:[day],hours:[],minutes15:[],unit:'kn',timezone:'UTC',ensemblePanel:null,onEnsembleRequested:()=>{}}));
  const mixed=render(days[0]);expect(mixed).toContain('ca. 5 cm');expect(mixed).toContain('ca. 5 mm');
  const missingWater=render({...days[0],precipitation:NaN,precipitationAvailable:false,snowfall:.03});
  expect(missingWater).toContain('&lt;0,1 cm');expect(missingWater).toContain('Niederschlagsmenge nicht verfügbar');
  const noSnow=render({...days[0],precipitation:0,snowfall:0});expect(noSnow).not.toContain('❄');expect(noSnow).toContain('0 mm');
  }finally{vi.useRealTimers()}
 });

});
