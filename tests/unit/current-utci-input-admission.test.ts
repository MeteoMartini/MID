import {describe,expect,it} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CurrentUtciHighlight} from '../../src/CurrentUtciHighlight';
import {currentUtciFieldEpochs,utciFromCurrentState,type CurrentUtciInput} from '../../src/currentUtci';
import {utciFromHour} from '../../src/utci';
import type {Station,StationFieldSource} from '../../src/weather';

const epoch=Date.UTC(2026,11,12,22,30);
const input=(changes:Partial<CurrentUtciInput>={}):CurrentUtciInput=>({
 temperatureC:25,humidityPercent:50,windSpeed:10,windUnit:'kt',
 cloudPercent:50,cloudIsObserved:false,uvIndex:5,isDay:1,elevationM:0,
 currentEpochMs:epoch,fieldEpochsMs:[epoch,epoch,epoch,epoch],...changes
});
const invalid=[undefined,null,NaN,Infinity,-Infinity,'','0','18',false,true,{},[],new Number(0)];
const numericFields=['temperatureC','humidityPercent','windSpeed','cloudPercent','uvIndex','elevationM','currentEpochMs'] as const;

describe('Current UTCI raw-input admission',()=>{
 it.each(numericFields)('rejects missing and coerced %s before the unchanged core sees them',field=>{
  for(const raw of invalid){
   expect(utciFromCurrentState(input({[field]:raw})),`${field}: ${String(raw)}`).toBeNull();
  }
 });

 it('requires an explicit wind unit, day/night value and cloud provenance flag',()=>{
  for(const windUnit of [...invalid,'m/s','mph','kn','km/h']){
   expect(utciFromCurrentState(input({windUnit}))).toBeNull();
  }
  for(const isDay of [...invalid,-1,0.5,2]){
   expect(utciFromCurrentState(input({isDay}))).toBeNull();
  }
  for(const cloudIsObserved of [undefined,null,0,1,'true'] as unknown as boolean[]){
   expect(utciFromCurrentState(input({cloudIsObserved}))).toBeNull();
  }
 });

 it('preserves actual numeric zero, including zero humidity and epoch zero',()=>{
  const result=utciFromCurrentState(input({temperatureC:0,humidityPercent:0,
   windSpeed:0,cloudPercent:0,uvIndex:0,isDay:0,elevationM:0,
   currentEpochMs:0,fieldEpochsMs:[0,0,0,0]}));
  expect(result).not.toBeNull();
  expect(Number.isFinite(result!.utci)).toBe(true);
  expect(result!.tmrt).toBe(-8);
  expect(result!.windFloorApplied).toBe(true);
  expect(result!.method).toBe('estimated-radiation');
 });

 it('uses the exact international nautical-mile conversion and agrees across kt/kmh',()=>{
  const knots=utciFromCurrentState(input({windSpeed:10,windUnit:'kt'}));
  const kmh=utciFromCurrentState(input({windSpeed:18.52,windUnit:'kmh'}));
  // 10 nautical miles per hour = 18,520 metres per 3,600 seconds.
  const reference=utciFromHour(25,1852/360,50,4,5,true,0);
  expect(knots).not.toBeNull();expect(kmh).not.toBeNull();expect(reference).not.toBeNull();
  expect(knots!.utci).toBe(reference!.utci);
  expect(kmh!.utci).toBeCloseTo(reference!.utci,12);
  expect(knots!.windFloorApplied).toBe(false);
  expect(kmh!.windFloorApplied).toBe(false);
 });

 it('floors only a known nonnegative wind below 0.5 m/s and rejects excessive wind',()=>{
  const boundary=utciFromCurrentState(input({windSpeed:1.8,windUnit:'kmh'}));
  expect(boundary).not.toBeNull();expect(boundary!.windFloorApplied).toBe(false);
  for(const windSpeed of [0,0.9,1.799]){
   const result=utciFromCurrentState(input({windSpeed,windUnit:'kmh'}));
   expect(result).not.toBeNull();expect(result!.windFloorApplied).toBe(true);
   expect(result!.utci).toBe(boundary!.utci);
  }
  expect(utciFromCurrentState(input({windSpeed:-0.001}))).toBeNull();
  expect(utciFromCurrentState(input({windSpeed:61.2,windUnit:'kmh'}))).not.toBeNull();
  expect(utciFromCurrentState(input({windSpeed:61.20001,windUnit:'kmh'}))).toBeNull();
  expect(utciFromCurrentState(input({windSpeed:34,windUnit:'kt'}))).toBeNull();
 });

 it('rejects invalid time evidence in every selected field, without parsing or interpolation',()=>{
  for(let index=0;index<4;index++)for(const raw of invalid){
   const fieldEpochsMs:[unknown,unknown,unknown,unknown]=[epoch,epoch,epoch,epoch];
   fieldEpochsMs[index]=raw;
   expect(utciFromCurrentState(input({fieldEpochsMs}))).toBeNull();
  }
  for(const times of [undefined,null,0,'time',[],[epoch,epoch,epoch]]){
   expect(utciFromCurrentState(input({fieldEpochsMs:times as unknown as CurrentUtciInput['fieldEpochsMs']}))).toBeNull();
  }
  expect(utciFromCurrentState(input({fieldEpochsMs:[epoch,epoch,epoch,epoch,epoch]}))).not.toBeNull();
 });

 it('admits a 30-minute complete time span and rejects any wider span',()=>{
  const thirtyMinutes=30*60*1000;
  expect(utciFromCurrentState(input({fieldEpochsMs:[epoch-thirtyMinutes,epoch,epoch,epoch]}))).not.toBeNull();
  expect(utciFromCurrentState(input({fieldEpochsMs:[epoch-thirtyMinutes-1,epoch,epoch,epoch]}))).toBeNull();
  expect(utciFromCurrentState(input({fieldEpochsMs:[epoch,epoch+thirtyMinutes,epoch,epoch]}))).not.toBeNull();
  expect(utciFromCurrentState(input({fieldEpochsMs:[epoch,epoch+thirtyMinutes+1,epoch,epoch]}))).toBeNull();
  // Each field can be within 30 minutes of Current while the field pair is 60 minutes apart.
  expect(utciFromCurrentState(input({fieldEpochsMs:[epoch-thirtyMinutes,epoch+thirtyMinutes,epoch,epoch]}))).toBeNull();
 });

 it('retains the established observed/model cloud rounding distinction',()=>{
  const night=input({temperatureC:20,uvIndex:0,isDay:0});
  const lowModel=utciFromCurrentState({...night,cloudPercent:1,cloudIsObserved:false});
  const lowObserved=utciFromCurrentState({...night,cloudPercent:1,cloudIsObserved:true});
  const highModel=utciFromCurrentState({...night,cloudPercent:99,cloudIsObserved:false});
  const highObserved=utciFromCurrentState({...night,cloudPercent:99,cloudIsObserved:true});
  expect(lowModel?.tmrt).toBe(12);expect(lowObserved?.tmrt).toBe(13);
  expect(highModel?.tmrt).toBe(20);expect(highObserved?.tmrt).toBe(19);
  for(const cloudPercent of [0,100]){
   expect(utciFromCurrentState({...night,cloudPercent,cloudIsObserved:true})?.utci)
    .toBe(utciFromCurrentState({...night,cloudPercent,cloudIsObserved:false})?.utci);
  }
  expect(utciFromCurrentState(input({cloudPercent:-0.001}))).toBeNull();
  expect(utciFromCurrentState(input({cloudPercent:100.001}))).toBeNull();
 });

 it('enforces input temperature, humidity and vapour-pressure limits without clipping extremes',()=>{
  for(const temperatureC of [-50,50])expect(utciFromCurrentState(input({temperatureC,humidityPercent:1}))).not.toBeNull();
  for(const temperatureC of [-50.001,50.001])expect(utciFromCurrentState(input({temperatureC,humidityPercent:1}))).toBeNull();
  for(const humidityPercent of [0,100])expect(utciFromCurrentState(input({humidityPercent}))).not.toBeNull();
  for(const humidityPercent of [-0.001,100.001])expect(utciFromCurrentState(input({humidityPercent}))).toBeNull();
  // At 50 C, 40% RH remains below 5 kPa; 50% RH exceeds the approximation's domain.
  expect(utciFromCurrentState(input({temperatureC:50,humidityPercent:40}))).not.toBeNull();
  expect(utciFromCurrentState(input({temperatureC:50,humidityPercent:50}))).toBeNull();
  for(const elevationM of [-500,9000])expect(utciFromCurrentState(input({elevationM}))).not.toBeNull();
  for(const elevationM of [-500.001,9000.001])expect(utciFromCurrentState(input({elevationM}))).toBeNull();
 });

 it('keeps large finite UVI available and does not invent an arbitrary UVI ceiling',()=>{
  for(const uvIndex of [0,0.5,0.5001,5,20,50,200]){
   expect(utciFromCurrentState(input({uvIndex}))).not.toBeNull();
  }
  expect(utciFromCurrentState(input({uvIndex:-0.001}))).toBeNull();
 });

 it('preserves the unchanged core for admitted complete meteorological inputs',()=>{
  const cases=[
   {temperatureC:-40,humidityPercent:100,cloudPercent:100,uvIndex:0,isDay:0,elevationM:0},
   {temperatureC:0,humidityPercent:100,cloudPercent:50,uvIndex:0.5,isDay:1,elevationM:500},
   {temperatureC:20,humidityPercent:50,cloudPercent:0,uvIndex:0.5001,isDay:1,elevationM:0},
   {temperatureC:40,humidityPercent:30,cloudPercent:25,uvIndex:8,isDay:1,elevationM:2000},
   {temperatureC:50,humidityPercent:1,cloudPercent:75,uvIndex:0,isDay:0,elevationM:-400}
  ];
  for(const sample of cases){
   const result=utciFromCurrentState(input({...sample,windSpeed:3.6,windUnit:'kmh'}));
   const reference=utciFromHour(sample.temperatureC,1,sample.humidityPercent,sample.cloudPercent/12.5,
    sample.uvIndex,sample.isDay===1,sample.elevationM);
   expect(result).not.toBeNull();expect(reference).not.toBeNull();
   expect(result!.utci).toBe(reference!.utci);expect(result!.tmrt).toBe(reference!.tmrt);
   expect(result!.category).toEqual(reference!.category);
  }
 });

 it('renders rejected input as a neutral provider fallback and labels an actual calm-wind floor',()=>{
  const absentWind=utciFromCurrentState(input({windSpeed:null}));
  const fallback=renderToStaticMarkup(createElement(CurrentUtciHighlight,{
   value:absentWind?.utci??NaN,modelValue:0,windFloorApplied:absentWind?.windFloorApplied
  }));
  expect(fallback).toContain('data-thermal-kind="provider-fallback"');
  expect(fallback).toContain('<span>Gefühlt</span>');expect(fallback).toContain('<strong>0<small>');
  expect(fallback).toContain('<em>Modellwert</em>');expect(fallback).toContain('--current-utci-tone:var(--muted)');
  expect(fallback).not.toContain('Referenzuntergrenze verwendet');
  const calm=utciFromCurrentState(input({windSpeed:0}));
  expect(calm).not.toBeNull();
  const calculated=renderToStaticMarkup(createElement(CurrentUtciHighlight,{
   value:calm!.utci,modelValue:0,windFloorApplied:calm!.windFloorApplied
  }));
  expect(calculated).toContain('data-thermal-kind="utci"');
  expect(calculated).toContain('Bekannter Wind unter 0,5 m/s');
 });
});

describe('Current UTCI exposed field-time provenance',()=>{
 const modelOnly={temperature:false,humidity:false,windSpeed:false,cloudCover:false};
 const selectedTemperature={...modelOnly,temperature:true};
 const stamp=new Date(epoch).toISOString();
 const row=(observedAt:unknown,weight=1):StationFieldSource=>({
  provider:'Controlled test source',stationName:'Controlled test station',
  observedAt:observedAt as string,weight
 });
 const station=(changes:Partial<Station>={}):Station=>({name:'Controlled station',timestamp:stamp,...changes});

 it('uses the model instant for unselected fields and ignores irrelevant station metadata',()=>{
  const unrelated=station({timestamp:'not an instant',fieldObservedAt:{temperature:'2026-02-30T00:00:00Z'},
   fieldSources:{humidity:[row(undefined)]}});
  expect(currentUtciFieldEpochs(unrelated,modelOnly,epoch)).toEqual([epoch,epoch,epoch,epoch]);
  expect(currentUtciFieldEpochs(null,modelOnly,0)).toEqual([0,0,0,0]);
  for(const modelEpoch of invalid)expect(currentUtciFieldEpochs(unrelated,modelOnly,modelEpoch)).toBeNull();
  expect(currentUtciFieldEpochs(null,selectedTemperature,epoch)).toBeNull();
 });

 it('checks every available contributor irrespective of order or rounded display weight',()=>{
  const older=epoch-31*60*1000,oldRow=row(new Date(older).toISOString(),0),freshRow=row(stamp,1);
  for(const rows of [[oldRow,freshRow],[freshRow,oldRow]]){
   const times=currentUtciFieldEpochs(station({fieldSources:{temperature:rows}}),selectedTemperature,epoch);
   expect(times?.slice().sort((a,b)=>a-b)).toEqual([older,epoch,epoch,epoch,epoch]);
   expect(utciFromCurrentState(input({fieldEpochsMs:times}))).toBeNull();
  }
  const permitted=epoch-30*60*1000;
  const times=currentUtciFieldEpochs(station({fieldSources:{temperature:[row(stamp),row(new Date(permitted).toISOString(),0)]}}),selectedTemperature,epoch);
  expect(utciFromCurrentState(input({fieldEpochsMs:times}))).not.toBeNull();
 });

 it('includes explicit field time alongside source rows but ignores the generic timestamp when field evidence exists',()=>{
  const older=epoch-31*60*1000;
  const conflict=station({timestamp:stamp,fieldSources:{temperature:[row(stamp)]},
   fieldObservedAt:{temperature:new Date(older).toISOString()}});
  const times=currentUtciFieldEpochs(conflict,selectedTemperature,epoch);
  expect(times).toContain(older);
  expect(utciFromCurrentState(input({fieldEpochsMs:times}))).toBeNull();
  const genericUnrelated=station({timestamp:'2026-02-30T00:00:00Z',fieldSources:{temperature:[row(stamp)]},
   fieldObservedAt:{humidity:'invalid unused humidity time'}});
  expect(currentUtciFieldEpochs(genericUnrelated,selectedTemperature,epoch)).toEqual([epoch,epoch,epoch,epoch]);
 });

 it('uses field time before generic station time when source rows are absent',()=>{
  expect(currentUtciFieldEpochs(station({timestamp:'invalid generic time',fieldObservedAt:{temperature:stamp}}),selectedTemperature,epoch))
   .toEqual([epoch,epoch,epoch,epoch]);
  expect(currentUtciFieldEpochs(station({fieldSources:{temperature:[]}}),selectedTemperature,epoch))
   .toEqual([epoch,epoch,epoch,epoch]);
  const allObserved={temperature:true,humidity:true,windSpeed:true,cloudCover:true};
  expect(currentUtciFieldEpochs(station(),allObserved,undefined)).toEqual([epoch,epoch,epoch,epoch]);
 });

 it('rejects missing or invalid timestamps in any source, including a zero-weight row',()=>{
  const badTimes=[...invalid,'2026-02-30T22:30:00Z','2026-12-12T22:30:00',
   '2026-12-12T99:30:00Z','2026-12-12T22:30:00+99:00'];
  for(const field of ['temperature','humidity','windSpeed','cloudCover'] as const){
   const selected={...modelOnly,[field]:true};
   for(const bad of badTimes){
    const sources=station({fieldSources:{[field]:[row(stamp),row(bad,0)]},fieldObservedAt:{[field]:stamp}});
    expect(currentUtciFieldEpochs(sources,selected,epoch),`${field}: ${String(bad)}`).toBeNull();
   }
  }
 });

 it('rejects an explicitly invalid field timestamp instead of replacing it with a fresh generic time',()=>{
  const badTimes=[null,'','2026-02-30T22:30:00Z','2026-12-12T22:30:00','2026-12-12T99:30:00Z'];
  for(const observedAt of badTimes){
   for(const fieldSources of [undefined,{temperature:[row(stamp)]}]){
    const source=station({fieldSources,fieldObservedAt:{temperature:observedAt as string}});
    expect(currentUtciFieldEpochs(source,selectedTemperature,epoch),String(observedAt)).toBeNull();
   }
  }
 });

 it('normalizes explicit offsets as instants while rejecting unzoned wall-clock guesses',()=>{
  const sameInstant=station({fieldSources:{temperature:[row('2026-12-12T23:30:00+01:00'),row(stamp)]}});
  expect(currentUtciFieldEpochs(sameInstant,selectedTemperature,epoch)).toEqual([epoch,epoch,epoch,epoch,epoch]);
  const wallClock=station({fieldSources:{temperature:[row('2026-12-12T23:30:00')]}});
  expect(currentUtciFieldEpochs(wallClock,selectedTemperature,epoch)).toBeNull();
 });
});

// The current thermal value must expose the same explanation to keyboard/touch.
describe('Current thermal explanation access',()=>{
 it('offers a named dialog trigger for UTCI, provider fallback and unavailable data',()=>{
  for(const [props,label] of [[{value:23},'UTCI erklären'],[{value:NaN,modelValue:0},'Gefühlstemperatur erklären'],[{value:NaN},'UTCI erklären']] as const){
   const html=renderToStaticMarkup(createElement(CurrentUtciHighlight,props));
   expect(html).toContain('aria-label="'+label+'"');
   expect(html).toContain('aria-expanded="false"');
   expect(html).toContain('aria-haspopup="dialog"');
   expect(html).toContain('width:44px;height:44px');
  }
 });
});
