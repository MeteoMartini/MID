import {describe,it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {DailyPrecipitationValue} from '../../src/DailyPrecipitationValue';
import {ForecastRangeGuide} from '../../src/ForecastRangeGuide';
import {formatForecastAmount} from '../../src/forecastAmountFormat';
import type {EnsembleDay} from '../../src/weather';

const ensemble=Object.freeze({date:'2027-01-02',memberCount:10,modelCount:2,precipitationLow:0,precipitationHigh:10,precipitationQ25:.26,precipitationQ75:5.26,precipitationMedian:2} as EnsembleDay);
describe('point forecast versus model comparison',()=>{
 it('does not present a fixed bin as a second forecast interval',()=>{
  const html=renderToStaticMarkup(createElement(DailyPrecipitationValue,{date:'2027-01-02',timeZone:'UTC',point:15.4,probabilityLabel:'73 %'}));
  expect(html).toContain('ca. 15 mm');expect(html).not.toContain('10–20 mm');
  expect(html).toContain('Einzelwert');expect(html).not.toContain('P25–P75');
  expect(html).toContain('73\u00a0%');
 });
 it('names the separate total-water distribution and leaves its native values unchanged',()=>{
  const html=renderToStaticMarkup(createElement(ForecastRangeGuide,{day:ensemble,days:[ensemble],temperature:15,compact:true}));
  expect(html).toContain('Modellvergleich');expect(html).toContain('Niederschlag');expect(html).toContain('Modellkern P25–P75');
  expect(html).toContain('Niederschlag: P10–P90');expect(html).toContain('Median 2 mm');
  expect(ensemble.precipitationQ25).toBe(.26);expect(ensemble.precipitationQ75).toBe(5.26);
  expect(html).not.toContain('ca. 15');
 });
 it('rounds visible precipitation bounds outward while preserving native geometry',()=>{
  const html=renderToStaticMarkup(createElement(ForecastRangeGuide,{day:ensemble,days:[ensemble],temperature:15,compact:true}));
  expect(html).toContain('>0–10 mm<');expect(html).toContain('P25–P75 0,2–6 mm');
  expect(html).toContain('--range-core-start:2.6%');expect(html).toContain('--range-core-width:50%');
 });
 it('preserves a true zero, positive trace, missing and an uncapped extreme',()=>{
  expect([0,.03,null,112.173].map(value=>formatForecastAmount(value))).toEqual(['0 mm','<0,1 mm','–','ca. 112 mm']);
 });
});
