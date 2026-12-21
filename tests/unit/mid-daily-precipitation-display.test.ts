import {describe,it,expect,vi} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {dailyPrecipitationDisplay as display} from '../../src/dailyPrecipitationDisplay';
import {DailyPrecipitationValue} from '../../src/DailyPrecipitationValue';
import {Widget} from '../../src/WidgetGenerator';
import type {Day} from '../../src/weather';
import {daySkybarCalendarWindow} from '../../src/daySkybarTimeline';
import type {AprQualifiedDistribution} from '../../src/adaptivePrecipitationRanges';
const now=Date.UTC(2027,0,1),location={latitude:50,longitude:7};
function fixture(date:string,zone='UTC'):AprQualifiedDistribution{
 return {window:{...daySkybarCalendarWindow(date,zone)!,timeZone:zone,parameter:'total-water',unit:'mm',locationKey:'50,7'},sourceKind:'native-members',qualityStatus:'valid',groups:['a','b'].map(group=>({group,expectedMembers:5,validMembers:5})),effectiveN:10,quantiles:{p10:0,p25:.26,p50:1,p75:1.26,p90:15},memberMaximum:60,provenance:{qualifiedAtEpoch:now,expiresAtEpoch:now+86400000,runs:['a','b'].map(group=>({modelId:group,group,runId:'synthetic-'+group,fieldId:'precipitation',parameter:'total-water',unit:'mm',sourceRef:'synthetic fixture only',fieldDefinitionRef:'total water mm',initialisationEpoch:now-1000,availableEpoch:now-500,maxAgeMs:86401000}))}};
}
describe('shared daily precipitation horizon policy',()=>{
 it.each([['2027-01-01',false,false],['2027-01-02',true,false],['2027-01-03',true,false],['2027-01-09',true,true],['2027-01-16',true,true]] as const)('rounds point labels by local calendar lead while preserving missing data at %s',(date,future,long)=>{
  for(const [amount,label] of [[0,'0 mm'],[.03,'<0,1 mm'],[.99,'ca. 1 mm'],[2.897,'ca. 3 mm'],[4.999,'ca. 5 mm'],[5,'ca. 5 mm'],[112.173,'ca. 112 mm']] as const){
   const result=display(date,location,'UTC',amount,fixture(date),now);
   expect(result.forecastLabel).toBe((amount===.03||amount===.99)&&future?'<1 mm':amount===112.173&&long?'ca. 110 mm':label);
  }
  for(const missing of [null,undefined,NaN,Infinity,-1,'3',false])expect(display(date,location,'UTC',missing,undefined,now).forecastLabel).toBe('–');
 });
 it('renders a point as primary while retaining genuine model bounds independently',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',location,timeZone:'UTC',point:4.215,evidence:fixture('2027-01-09'),now}));
  expect(html).toContain('data-mid-amount-point="true"');expect(html).toContain('>ca. 4 mm<');
  expect(html).toContain('Punktprognose ca. 4 mm; nur für die Anzeige gerundet; keine Unsicherheitsgrenzen');
  expect(html).toContain('Modellvergleich · Modellspanne P10–P90: 0–15 mm');expect(html).toContain('Höchster zugelassener Modellmember: ca. 60 mm');
 });
 it('does not classify a rounded legacy label without a valid raw amount',()=>{
  const props={date:'2027-01-09',location,timeZone:'UTC',point:null,fallbackLabel:'5 mm',now};
  expect(renderToStaticMarkup(createElement(DailyPrecipitationValue,props))).not.toContain('data-mid-amount-point');
  expect(renderToStaticMarkup(createElement(DailyPrecipitationValue,{...props,fallbackAmount:4.999}))).toContain('>ca. 5 mm<');
 });
 it.each([['2027-01-02','single','ca. 3 mm'],['2027-01-03','core','0–2 mm'],['2027-01-08','core','0–2 mm'],['2027-01-09','outer','0–15 mm'],['2027-01-16','single','ca. 3 mm']])('selects admitted existing quantiles at %s',(date,kind,label)=>{
  const result=display(date,location,'UTC',3,fixture(date),now);expect(result.kind).toBe(kind);expect(result.label).toBe(label);
 });
 it('does not inflate a fixed distribution with lead time',()=>{
  const early=display('2027-01-03',location,'UTC',3,fixture('2027-01-03'),now),late=display('2027-01-09',location,'UTC',3,fixture('2027-01-09'),now);
  expect(early.outerLabel).toBe(late.outerLabel);expect(late.extremeLabel).toContain('60 mm');
 });
 it('keeps the short-range point and exposes the admitted range in its accessible description',()=>{
  const result=display('2027-01-02',location,'UTC',3,fixture('2027-01-02'),now);expect(result.kind).toBe('single');expect(result.accessibleLabel).toContain('zusätzlich Modell-Kernbereich');
 });
 it.each([undefined,null,{}, {quantiles:{p25:1,p75:3}}])('keeps the actual point when source admission is absent (%s)',evidence=>{
  expect(display('2027-01-03',location,'UTC',.03,evidence,now).label).toBe('<1 mm');expect(display('2027-01-03',location,'UTC',null,evidence,now).label).toBe('–');
 });
 it('rejects a stale, wrong-location, phase, window or pseudo-member distribution',()=>{
  const e=fixture('2027-01-03');
  for(const bad of [{...e,sourceKind:'estimated-spread'},{...e,window:{...e.window,locationKey:'50,8'}},{...e,window:{...e.window,parameter:'snowfall',unit:'cm'}},{...e,window:{...e.window,endEpoch:e.window.endEpoch+3600000}}])expect(display('2027-01-03',location,'UTC',3,bad,now).kind).toBe('single');
  expect(display('2027-01-03',location,'UTC',3,e,e.provenance.expiresAtEpoch).kind).toBe('single');
 });
 it('uses the real 23/25-hour local calendar window',()=>{
  for(const [date,hours] of [['2027-03-28',23],['2027-10-31',25]] as const){const w=daySkybarCalendarWindow(date,'Europe/Berlin')!;expect(w.endEpoch-w.startEpoch).toBe(hours*3600000);}
 });
 it('retains admitted extreme and exact wet-tail event definitions when rounding future display amounts',()=>{
  const evidence={...fixture('2027-01-09'),wetTail:{threshold:.2,weightedFraction:.1}};
  const result=display('2027-01-09',location,'UTC',13.71,evidence,now);
  expect(result.forecastLabel).toBe('ca. 15 mm');expect(result.tailLabel).toBe('10 % Modellgewicht über 0,2 mm');
  expect(result.accessibleLabel).toContain(result.tailLabel!);expect(result.accessibleLabel).toContain('Höchster zugelassener Modellmember: ca. 60 mm');
  expect(evidence.quantiles.p25).toBe(.26);expect(evidence.memberMaximum).toBe(60);
 });
 it('never fabricates a spread from identical qualified endpoints',()=>{
  const e=fixture('2027-01-03');e.quantiles={p10:1.2,p25:1.2,p50:1.2,p75:1.2,p90:1.2};
  const result=display('2027-01-03',location,'UTC',1.2,e,now);
  expect(result.kind).toBe('core');expect(result.label).toBe('ca. 1 mm');expect(result.accessibleLabel).toContain('Kernbereich fällt zusammen');
 });
 it('does not silently reinterpret invalid calendar dates as another day',()=>{
  expect(display('2027-02-31',location,'UTC',3,fixture('2027-03-03'),now).kind).toBe('single');
 });
 it('renders the actual shared React consumer with an explicit range name and independent point',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',location,timeZone:'UTC',point:3,evidence:fixture('2027-01-09'),now}));
  expect(html).toContain('data-mid-precipitation-display="outer"');expect(html).toContain('Modellspanne P10–P90');expect(html).toContain('0–15 mm');expect(html).toContain('Best Match ca. 3 mm');expect(html).toContain('60 mm');
 });
 it('retains the independent precipitation probability for admitted ranges',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',location,timeZone:'UTC',point:3,evidence:fixture('2027-01-09'),probabilityLabel:'70 %',now}));
  expect(html).toContain('0–15 mm');expect(html).toContain(' · 70\u00a0%');expect(html).toContain('Niederschlagswahrscheinlichkeit 70 %');
 });
 it('does not describe a Missing Data dash with a unit as an existing model value',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',location,timeZone:'UTC',point:null,fallbackLabel:'– mm',now}));
  expect(html).toContain('Niederschlagsmenge nicht verfügbar');expect(html).not.toContain('Vorhandener Modellwert');
 });
 it('never promotes a legacy mean or an unknown value to range evidence',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',location,timeZone:'UTC',point:null,fallbackLabel:'2 mm',now}));
  expect(html).toContain('data-mid-precipitation-display="unavailable"');expect(html).toContain('Vorhandener Modellwert 2 mm');expect(html).not.toContain('P10–P90');
 });
 it('retains known snowfall independently from total water in compact widget output',()=>{
  const props={date:'2027-01-09',location,timeZone:'UTC',point:4.999,snowfall:5,compact:true,now};
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,props));
  expect(html).toContain('>ca. 5 mm');expect(html).toContain('ca. 5 cm');
  expect(html).toContain('Neuschnee ca. 5 cm');
  expect(html).not.toContain('8–10 mm');
 });
 it('retains a snow trace with missing water, without classifying the missing water or duplicating legacy snow',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',location,timeZone:'UTC',point:null,snowfall:.03,fallbackLabel:'– mm · ❄ <0,1 cm',now}));
  expect(html).not.toContain('data-mid-amount-point');expect(html).toContain('Niederschlagsmenge nicht verfügbar');
  expect(html.match(/❄/g)).toHaveLength(1);expect(html).toContain('&lt;1 cm');
  expect(html).not.toContain('>0 mm');
 });
 it.each([undefined,null,NaN,Infinity,-1,0,'5',false])('does not invent snowfall for %s',snowfall=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-09',location,timeZone:'UTC',point:3,snowfall,now}));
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
