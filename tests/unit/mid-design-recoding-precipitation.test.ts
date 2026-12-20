import {describe, expect, it} from 'vitest';
import {forecastRows, forecastSeries} from '../../src/design-recoding/forecastModel';
import {daySkybarCalendarWindow} from '../../src/daySkybarTimeline';
import type {AprQualifiedDistribution} from '../../src/adaptivePrecipitationRanges';
import type {Day, EnsembleDay} from '../../src/weather';
const now = Date.UTC(2027, 0, 1), location = {latitude:50, longitude:7};
// Synthetic structural evidence exercises the existing resolver, not live provider qualification.
function fixture(date:string): AprQualifiedDistribution {
 return {window:{...daySkybarCalendarWindow(date,'UTC')!,timeZone:'UTC',parameter:'total-water',unit:'mm',locationKey:'50,7'},sourceKind:'native-members',qualityStatus:'valid',groups:['a','b'].map(group=>({group,expectedMembers:5,validMembers:5})),effectiveN:10,quantiles:{p10:0,p25:.26,p50:1,p75:1.26,p90:15},memberMaximum:60,provenance:{qualifiedAtEpoch:now,expiresAtEpoch:now+86400000,runs:['a','b'].map(group=>({modelId:group,group,runId:'synthetic-'+group,fieldId:'precipitation',parameter:'total-water',unit:'mm',sourceRef:'synthetic fixture only',fieldDefinitionRef:'total water mm',initialisationEpoch:now-1000,availableEpoch:now-500,maxAgeMs:86401000}))}};
}
function rows(date:string, evidence?:AprQualifiedDistribution) {
 const day={date,code:2,min:0,max:8,precipitation:3,probability:70,sunshineDuration:0,wind:0,gust:10,direction:0,uvMax:0} as Day;
 const ensemble={date,modelCount:2,memberCount:20,precipitationLow:0,precipitationHigh:999,precipitationRange:evidence} as EnsembleDay;
 return forecastRows([day],[ensemble],[],14,'kn',{location,timeZone:'UTC',now});
}
describe('redesign shares qualified horizon precipitation semantics',()=>{
 it('does not turn model counts or legacy bounds into admitted precipitation bands',()=>{
  const data=rows('2027-01-09');const p=forecastSeries(data,'precipitation','kn').series[0].points[0];
  expect(data[0].labels.amount).toBe('ca. 3 mm');expect(p.mean).toBe(3);expect(p.low).toBeUndefined();expect(p.q25).toBeUndefined();
 });
 it.each(['2027-01-02','2027-01-03','2027-01-08','2027-01-09','2027-01-15'])('keeps chart and labels in the same admitted horizon at %s',date=>{
  const data=rows(date,fixture(date)),p=forecastSeries(data,'precipitation','kn').series[0].points[0];
  expect(p.mean).toBe(3);
  if(date==='2027-01-02'){expect(data[0].precipitationDisplay.kind).toBe('single');expect(p.q25).toBeUndefined();}
  else {expect(p.q25).toBe(.26);expect(p.q75).toBe(1.26);expect(p.low).toBe(date<'2027-01-09'?undefined:0);}
 });
 it('rejects wrong location, parameter, window and stale evidence without losing the point',()=>{
  const e=fixture('2027-01-09');
  for(const bad of [{...e,window:{...e.window,locationKey:'50,8'}},{...e,window:{...e.window,parameter:'snowfall',unit:'cm'}},{...e,window:{...e.window,endEpoch:e.window.endEpoch+3600000}},{...e,sourceKind:'estimated-spread'}]){
   const data=rows('2027-01-09',bad as AprQualifiedDistribution),p=forecastSeries(data,'precipitation','kn').series[0].points[0];
   expect(data[0].labels.amount).toBe('ca. 3 mm');expect(p.mean).toBe(3);expect(p.low).toBeUndefined();expect(p.q25).toBeUndefined();
  }
  const data=rows('2027-01-09',{...e,provenance:{...e.provenance,qualifiedAtEpoch:now+1}});expect(data[0].precipitationDisplay.kind).toBe('single');
 });
});
