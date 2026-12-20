import {describe,it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {formatForecastAmount,formatForecastPrecipitation} from '../../src/forecastAmountFormat';
import {ForecastAmountValue,ForecastPrecipitationValue} from '../../src/ForecastAmountValue';
import {formatWeatherAmount} from '../../src/weatherValueFormat';

describe('shared forecast accumulation point labels',()=>{
 it.each(['precipitation','snowfall'] as const)('rounds only the visible %s point without fabricating a range',parameter=>{
  const unit=parameter==='snowfall'?'cm':'mm';
  const cases=parameter==='snowfall'?[[0,'0'],[.001,'<0,1'],[.1,'ca. 0,1'],[.999,'ca. 1'],[1,'ca. 1'],[2.897,'ca. 2,9'],[3,'ca. 3'],[4.999,'ca. 5'],[5,'ca. 5'],[10,'ca. 10'],[20,'ca. 20'],[1000,'ca. 1000']]:[[0,'0'],[.001,'<0,1'],[.1,'ca. 0,1'],[.999,'ca. 1'],[1,'ca. 1'],[2.897,'ca. 3'],[3,'ca. 3'],[4.999,'ca. 5'],[5,'ca. 5'],[10,'ca. 10'],[20,'ca. 20'],[1000,'ca. 1000']];
  for(const [input,label] of cases){
   expect(formatForecastAmount(input,parameter)).toBe(label+' '+unit);
   const html=renderToStaticMarkup(createElement(ForecastAmountValue,{value:input,parameter}));
   expect(html).toContain(renderToStaticMarkup(createElement('span',null,label+' '+unit)).slice(6,-7));expect(html).toContain('Punktprognose');expect(html).toContain('keine Unsicherheitsgrenzen');
  }
 });
 it.each([null,undefined,NaN,Infinity,-1,false,'4',''])('keeps missing/non-numeric %s missing',value=>{
 expect(formatForecastAmount(value)).toBe('–');
  const html=renderToStaticMarkup(createElement(ForecastAmountValue,{value}));
  expect(html).toContain('Prognosemenge nicht verfügbar');expect(html).not.toContain('0 mm');expect(html).not.toContain('Modellwert');
 });
 it('retains total-water mm and independently available new-snow cm in short term',()=>{
  const html=renderToStaticMarkup(createElement(ForecastPrecipitationValue,{precipitation:4.215,snowfall:12.81}));
  expect(html).toContain('ca. 4 mm');expect(html).toContain('ca. 13 cm');expect(html).toContain('❄');
 });
 it('does not drop available snow when total water is missing or unavailable',()=>{
  const html=renderToStaticMarkup(createElement(ForecastPrecipitationValue,{precipitation:4.215,precipitationAvailable:false,snowfall:2.8}));
  expect(html).toContain('ca. 2,8 cm');expect(html).not.toContain('ca. 4 mm');expect(html).toContain('Prognosemenge nicht verfügbar');
 });
 it('does not create snow for a missing phase or change existing measurements/rates',()=>{
  const html=renderToStaticMarkup(createElement(ForecastPrecipitationValue,{precipitation:0,snowfall:null}));
  expect(html).toContain('0 mm');expect(html).not.toContain('❄');expect(html).not.toContain(' cm');
  expect(formatWeatherAmount(4.215,'snowDepth')).toBe('4 cm');expect(formatWeatherAmount(.04,'snowDepth')).toBe('<1 cm');
  expect(formatWeatherAmount(4.215,'precipitationRate')).toBe('4,2 mm/h');
 });
});


describe('compound forecast strings and SVG labels',()=>{
 it('keeps real zero, traces, rounded points and available snow without water',()=>{
  expect(formatForecastPrecipitation({precipitation:0})).toBe('0 mm');
  expect(formatForecastPrecipitation({precipitation:.001})).toBe('<0,1 mm');
  expect(formatForecastPrecipitation({precipitation:4.999,snowfall:12.81})).toBe('ca. 5 mm · ❄ ca. 13 cm');
  expect(formatForecastPrecipitation({precipitation:5,snowfall:0})).toBe('ca. 5 mm');
  expect(formatForecastPrecipitation({precipitation:4.999,precipitationAvailable:false,snowfall:2.8})).toBe('– · ❄ ca. 2,8 cm');
  expect(formatForecastPrecipitation({precipitation:NaN,snowfall:2.8,precipitationComponentsAvailable:{snowfall:false}})).toBe('–');
 });
 it('names the rounded point separately from uncertainty and the supplementary model value',()=>{
  const label=formatForecastPrecipitation({precipitation:2.897,snowfall:12.81},true);
  expect(label).toContain('ca. 3 mm');expect(label).toContain('keine Unsicherheitsgrenzen');expect(label).toContain('Gesamtwasser 3 mm');expect(label).toContain('Neuschnee 13 cm');
  expect(formatForecastPrecipitation({precipitation:null,snowfall:2.8},true)).toContain('Gesamtwasser nicht verfügbar');
 });
});
