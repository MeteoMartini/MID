import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {finalizeForecastMinute15,nativePhaseMix} from '../../src/forecastFusion';
import {precipitationParts,reconcileForecastPrecipitation} from '../../src/precipitation';

const source=readFileSync('worker-src/00-core-observations.js','utf8');
const pick=(name:string)=>{const found=source.match(new RegExp('^function '+name+'\\([^\\n]*\\}$|^function '+name+'\\([^\\n]*\\{[\\s\\S]*?^\\}','m'))?.[0];if(!found)throw Error('missing '+name);return found};
const worker=new Function([pick('number'),pick('rucNativePhaseMix'),pick('applyRucNativePhaseHours')].join('\n')+';return {rucNativePhaseMix,applyRucNativePhaseHours};')() as {rucNativePhaseMix:(...v:unknown[])=>any;applyRucNativePhaseHours:(hours:any[],rows:any[],specialist?:any)=>any[]};

const end=Date.parse('2027-01-01T15:00:00Z');
// DWD ICON-D2-RUC 07 UTC at Niederkassel, 16 local: rain 0.83 mm, graupel 0.13 mm, 2.2 °C.
const quarters=(rain:number,snow:number,graupel:number)=>[45,30,15,0].map(m=>({epoch:end-m*60000,rain:rain/4,snowfallWaterEquivalent:snow/4,graupelWaterEquivalent:graupel/4}));
const hour=(extra:Record<string,unknown>={})=>({epoch:end,precipitation:.87,rain:.87,showers:0,snowfall:0,code:61,temperature:2.2,probability:90,rucApplied:true,...extra});
const apply=(h:any,rows:any[])=>worker.applyRucNativePhaseHours([h],rows)[0];

describe('native ICON-D2-RUC precipitation phase reaches the hourly forecast',()=>{
 it('turns the Niederkassel rain hour with graupel into sleet without changing the amount',()=>{
  const out=apply(hour(),quarters(.83,0,.13));
  expect(out.code).toBe(69);
  expect(out.precipitation).toBe(.87);
  expect(out.snowfall).toBeCloseTo(.87*(.13/.96)*.7,6);
  expect(out.rain).toBeCloseTo(.87*(.83/.96),6);
  expect(precipitationParts(out).type).toBe('sleet');
  expect(precipitationParts(out).label).toContain('Schneeregen');
 });
 it('keeps showers showery',()=>{
  const out=apply(hour({code:80,rain:0,showers:.87}),quarters(.83,0,.13));
  expect(out.code).toBe(84);
  expect(out.rain).toBe(0);
  expect(out.showers).toBeCloseTo(.87*(.83/.96),6);
 });
 it('reports snow when hardly any water is liquid',()=>{
  const out=apply(hour({temperature:0}),quarters(0,.9,0));
  expect(out.code).toBe(73);
  expect(out.rain).toBe(0);
  expect(out.snowfall).toBeCloseTo(.87*.7,6);
 });
 it.each([
  ['graupel prevails in mild air',hour({temperature:3.2}),quarters(1.42,0,.22)],
  ['a quarter is missing',hour(),quarters(.83,0,.13).slice(1)],
  ['graupel is unknown',hour(),quarters(.83,0,.13).map(row=>({...row,graupelWaterEquivalent:undefined}))],
  ['less than a tenth is frozen',hour(),quarters(1,0,.05)],
  ['thunderstorm code',hour({code:95}),quarters(.83,0,.13)],
  ['freezing rain code',hour({code:66,temperature:-1}),quarters(.83,0,.13)],
  ['liquid water in supercooled air',hour({temperature:-3}),quarters(.5,.5,0)],
  ['the fused forecast is dry',hour({precipitation:0,rain:0,code:3}),quarters(.83,0,.13)],
 ])('leaves the hour unchanged when %s',(_,input,rows)=>{
  expect(apply(input,rows)).toEqual(input);
 });
 it('uses the same rule in the app and in the worker',()=>{
  for(const rain of [0,.02,.5,1.4])for(const snow of [0,.1,.6])for(const graupel of [0,.13,.7,NaN])for(const temperature of [-3,-1,2.2,3,3.5,NaN]){
   expect(worker.rucNativePhaseMix(rain,snow,graupel,temperature)).toEqual(nativePhaseMix(rain,snow,graupel,temperature));
  }
 });
 it('counts graupel as snow in the quarter-hour nowcast too',()=>{
  const now=end-3600000,row={time:'2027-01-01T15:00:00',epoch:end,precipitation:.24,rain:.24,showers:0,snowfall:0,probability:90,code:61,temperature:2.2,cloud:100,lowCloud:90,isDay:true};
  const sample={epoch:end,source:'DWD ICON-D2-RUC',nativePrecipitationSeconds:900,precipitation:.24,rain:.21,snowfallWaterEquivalent:0,graupelWaterEquivalent:.03};
  const out=finalizeForecastMinute15([row] as any,[],[{time:row.time,epoch:end,temperature:2.2,cloud:100,lowCloud:90}] as any,{now,rucRapidMinutes15:[sample] as any})[0];
  expect([68,69]).toContain(out.code);
  expect(out.snowfall).toBeGreaterThan(0);
  expect(precipitationParts(out as any).type).toBe('sleet');
 });
 it('survives the consistency check of the app',()=>{
  const fused=apply(hour({cloud:100,humidity:95}),quarters(.83,0,.13));
  const signal=reconcileForecastPrecipitation({...fused,isDay:true,leadHours:5} as any);
  expect(signal.code).toBe(69);
  expect(precipitationParts({...fused,...signal} as any).type).toBe('sleet');
 });
 const hourly=(frozen:unknown,graupel:unknown)=>({time:['2027-01-01T14:00','2027-01-01T15:00'],frozen_precipitation_share:[null,frozen],graupel_precipitation_share:[null,graupel]});
 const late=(extra:any,specialist:any,rows:any[]=[])=>worker.applyRucNativePhaseHours([hour(extra)],rows,specialist)[0];
 it('uses the hourly phase shares after the six quarter-hour hours',()=>{
  const out=late({},hourly(13.5,13.5));
  expect(out.code).toBe(69);
  expect(out.precipitation).toBe(.87);
  expect(out.snowfall).toBeCloseTo(.87*.135*.7,6);
  expect(late({temperature:0},hourly(100,0)).code).toBe(73);
 });
 it('prefers the quarter hours and never invents a phase',()=>{
  expect(late({},hourly(50,0),quarters(.83,0,.13)).snowfall).toBeCloseTo(.87*(.13/.96)*.7,6);
  for(const specialist of [undefined,{},hourly(null,null),hourly(13.5,null),hourly(5,5),hourly(101,0),hourly(20,30)])expect(late({},specialist).code).toBe(61);
  expect(late({temperature:3.4},hourly(13.5,13.5)).code).toBe(61);
 });
 it('ignores a run that no longer supports the hour',()=>{
  expect(late({rucApplied:undefined},hourly(50,0),quarters(.83,0,.13)).code).toBe(61);
 });
});
