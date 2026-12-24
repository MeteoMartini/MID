import {describe,expect,it} from 'vitest';
import {forecastRows,forecastSeries} from '../../src/design-recoding/forecastModel';
import type {PrecipitationSpan} from '../../src/adaptivePrecipitationRanges';
import type {Day,EnsembleDay} from '../../src/weather';
const now=Date.UTC(2027,0,1);
function rows(date:string,precipitationRange?:PrecipitationSpan){
 const day={date,code:2,min:0,max:8,precipitation:3,probability:70,sunshineDuration:0,wind:0,gust:10,direction:0,uvMax:0} as Day;
 const ensemble={date,modelCount:2,memberCount:20,precipitationLow:0,precipitationHigh:999,precipitationRange} as EnsembleDay;
 return forecastRows([day],[ensemble],[],14,'kn',{timeZone:'UTC',now});
}
describe('7/14-day list, table and chart share one precipitation amount',()=>{
 it('does not turn unadmitted ensemble bounds into a range',()=>{
  const data=rows('2027-01-09'),p=forecastSeries(data,'precipitation','kn').series[0].points[0];
  expect(data[0].labels.amount).toBe('ca. 3 mm');expect(p.mean).toBe(3);expect(p.low).toBeUndefined();
 });
 it.each([['2027-01-01','0–8 mm'],['2027-01-05','0–8 mm'],['2027-01-09','0–10 mm']])('uses the same admitted range at %s',(date,label)=>{
  const data=rows(date,{low:.4,high:7.6,members:40,families:3}),p=forecastSeries(data,'precipitation','kn').series[0].points[0];
  expect(data[0].labels.amount).toBe(label);
  // The chart keeps native quantiles and the separate point; only text is rounded.
  expect(p).toMatchObject({mean:3,low:.4,high:7.6,displayValue:'ca. 3 mm'});expect(p.q25).toBeUndefined();
 });
});
