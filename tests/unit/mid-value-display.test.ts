import {describe,it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {formatForecastAmount,formatForecastPrecipitation} from '../../src/forecastAmountFormat';
import {formatWeatherAmount} from '../../src/weatherValueFormat';
import {precipitationAmountLabel} from '../../src/precipitation';
import {aprRangeLabel} from '../../src/adaptivePrecipitationRanges';
import {dailyAmountLabel,dailyRangeLabel,dailyWindLabel} from '../../src/forecastHorizonPrecision';
import {WindPair} from '../../src/design-recoding/WindPair';
import {FourteenDayDevelopment} from '../../src/FourteenDayDevelopment';
import {EnsembleScenarioClusters,roundedWindContext} from '../../src/EnsemblePanel';

/** User decision 24.12.2026: plain values, whole centimetres of new snow, one daily wind resolution. */
describe('rain amounts',()=>{
 it.each([[.04,'<0,1 mm'],[.36,'0,4 mm'],[1.4,'1 mm'],[12.6,'13 mm'],[0,'0 mm'],[undefined,'–']])('shows the hourly or radar amount %s as %s',(value,label)=>
  expect(formatForecastAmount(value)).toBe(label));
 it.each([0,1,5,9])('shows a daily total without a model range plainly at lead %s',lead=>expect(dailyAmountLabel(3.2,'precipitation',lead)).toBe('3 mm'));
});

describe('new snow',()=>{
 const cases=[[0,'0 cm'],[.04,'<1 cm'],[.99,'<1 cm'],[1,'1 cm'],[2.4,'2 cm'],[3.7,'4 cm'],[12.8,'13 cm'],[-1,'–'],[NaN,'–']] as const;
 it.each(cases)('shows %s cm as %s in every formatter',(value,label)=>{
  expect(formatWeatherAmount(value,'snowfall')).toBe(label);
  expect(formatWeatherAmount(value,'snowfall','overview')).toBe(label);
  expect(formatForecastAmount(value,'snowfall')).toBe(label);
 });
 it('keeps water and snow apart in combined labels',()=>{
  expect(precipitationAmountLabel({precipitation:.4,snowfall:.42})).toBe('0,4 mm · ❄ <1 cm');
  expect(formatForecastPrecipitation({precipitation:2.6,snowfall:2.6})).toBe('3 mm · ❄ 3 cm');
 });
 it('rounds model ranges outward to whole centimetres',()=>{
  expect(aprRangeLabel(.4,3.2,'snowfall')).toBe('0–4 cm');
  expect(aprRangeLabel(0,.4,'snowfall')).toBe('<1 cm');
  expect(aprRangeLabel(.2,.6,'snowfall')).toBe('<1 cm');
  expect(aprRangeLabel(.4,3.2,'total-water')).toBe('0,4–4 mm');
 });
});

describe('daily wind',()=>{
 it.each([['kn','23 kt'],['kmh','43 km/h'],['ms','12 m/s'],['mph','27 mph']] as const)('keeps whole units in %s through day ten',(unit,label)=>{
  for(const lead of [0,1,6,9]){
   expect(dailyWindLabel(23.4,unit,lead)).toBe(label);
   expect(dailyRangeLabel(23.4,23.4,'wind',lead,unit)).toBe(label);
  }
 });
 it.each([['kn','25 kt'],['kmh','40 km/h'],['ms','12 m/s'],['mph','25 mph']] as const)('coarsens %s from day eleven and for an unknown lead',(unit,label)=>{
  for(const lead of [10,13,Infinity]){
   expect(dailyWindLabel(23.4,unit,lead)).toBe(label);
   expect(dailyRangeLabel(23.4,23.4,'wind',lead,unit)).toBe(label);
  }
 });
 it('rounds model ranges outward with the same resolution',()=>{
  expect(dailyRangeLabel(8.1,16.2,'wind',9,'kn')).toBe('8–17 kt');
  expect(dailyRangeLabel(8.1,16.2,'wind',10,'kn')).toBe('5–20 kt');
 });
 it('does not lift a hazard gust above a warning threshold by rounding',()=>{
  expect(roundedWindContext(31*1.852,'kn',9)).toBe('31 kt');
  expect(roundedWindContext(57.4,'kmh',9)).toBe('57 km/h');
  expect(roundedWindContext(57.4,'kn',10)).toBe('35 kt');
  expect(roundedWindContext(NaN,'kn',5)).toBe('');
 });
 it('uses the daily resolution in the fourteen-day day tiles',()=>{
  const row={date:'2099-01-05',bestWind:11.6,bestGust:23.4,bestMin:1,bestMax:5,bestPrecipitation:0,windLow:8.1,windHigh:16.2,gustLow:18.1,gustHigh:31.2,ensembleAvailable:true,weatherLabel:'Bedeckt',regimeText:'',assessment:{}};
  const html=renderToStaticMarkup(createElement(FourteenDayDevelopment,{series:[row] as never,unit:'kn',timezone:'UTC'}));
  expect(html).toContain('10 kt · 25 kt');expect(html).not.toContain('23 kt');
 });
 it('shows scenario gusts in the selected unit',()=>{
  const cluster=(id:string,gust:number)=>({id,label:id,probability:50,memberCount:10,modelCount:2,summary:'',modelLabels:[],points:[{date:'2099-01-05',min:1,max:5,precipitation:0,gust}]});
  const html=renderToStaticMarkup(createElement(EnsembleScenarioClusters,{scenarios:[cluster('a',23.4),cluster('b',40)] as never,unit:'kmh',open:true,onToggle:()=>{}}));
  expect(html).toContain('40 km/h');expect(html).toContain('Böen +31 km/h');expect(html).not.toMatch(/\d kt/);
 });
 it('names gusts in words next to the measured mean wind',()=>{
  const html=renderToStaticMarkup(createElement(WindPair,{speed:12.4,gust:24.6,direction:270,unit:'kn'}));
  expect(html).toContain('12 kt');expect(html).toContain('Böen 25 kt');expect(html).not.toContain('·');
 });
});
