import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import * as ts from 'typescript-strada';
import postcss from 'postcss';
import type {Day,EnsembleDay} from '../../src/weather';
import {ForecastWorkspace} from '../../src/design-recoding/ForecastWorkspace';
import {forecastRows} from '../../src/design-recoding/forecastModel';
import {parameterTemperatureTone} from '../../src/temperatureTone';

const source=readFileSync(new URL('../../src/design-recoding/ForecastWorkspace.tsx',import.meta.url),'utf8');
const cockpit=readFileSync(new URL('../../src/ForecastCockpit.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../../src/design-recoding/DesignSystem.module.css',import.meta.url),'utf8');
const days:Day[]=Array.from({length:7},(_,index)=>{
 const date=new Date(Date.UTC(2026,10,2+index)).toISOString().slice(0,10);
 return{date,code:index===2?61:2,max:16+index,min:6+index,precipitation:index===2?Number.NaN:index===4?0:1.2,precipitationAvailable:index!==2,probability:index===2?NaN:30,probabilityAvailable:index!==2,wind:9+index,gust:17+index,direction:250,uvMax:2,sunshineDuration:index===2?null:21600};
});
const ensemble:EnsembleDay[]=[{
 date:days[0].date,maxMean:16,maxLow:14,maxHigh:20,maxQ25:15,maxQ75:18,
 minMean:6,minLow:4,minHigh:9,minQ25:5,minQ75:7,
 precipitationMean:1.3,precipitationLow:0,precipitationHigh:5,precipitationQ25:1,precipitationQ75:3,
 cumulativePrecipitationMean:1.3,cumulativePrecipitationLow:0,cumulativePrecipitationHigh:5,
 cumulativePrecipitationQ25:1,cumulativePrecipitationQ75:3,
 precipitationProbability:35,precipitationProbabilitySignificant:20,precipitationProbabilityWindows:[],
 sunshineDurationMean:21600,sunshineDurationLow:null,sunshineDurationHigh:null,
 windMean:9,windLow:7,windHigh:12,windQ25:8,windQ75:11,
 gustMean:17,gustLow:12,gustHigh:22,gustQ25:15,gustQ75:19,modelCount:3,memberCount:15
}];
const props={days,ensemble,hours:[],unit:'kmh' as const,horizon:7 as const,onHorizonChange:()=>{},onSelectDay:()=>{}};
describe('canonical seven-day workspace replaces dormant A/B/C',()=>{
 it('parses actual production TSX and responsive CSS',()=>{
  const file=ts.createSourceFile('ForecastWorkspace.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  expect(file.parseDiagnostics.map(problem=>ts.flattenDiagnosticMessageText(problem.messageText,' '))).toEqual([]);
  expect(()=>postcss.parse(css)).not.toThrow();
 });
 it('retains the original daily skybar, hourly science and range details in the real mount',()=>{
  const segment=cockpit.slice(cockpit.indexOf('function SevenDayBand('),cockpit.indexOf('function fallbackEnsembleDay('));
  for(const token of ['<ForecastWorkspace days={days}','horizon={7}','renderDayDetail={date=>','<ForecastRangeGuide','hourlyDetail??','<SevenDayCurveOverview','renderDayStrip={date=><ForecastDaySky'])expect(segment).toContain(token);
  expect(segment).not.toContain('LazySevenDayDesignModes');expect(segment).not.toContain('setSevenView');
 });
 it('renders seven actual daily controls with one accessible expanded day and no invented Missing values',()=>{
  const markup=renderToStaticMarkup(createElement(ForecastWorkspace,{...props,expandedDate:days[2].date}));
  expect((markup.match(/data-mid-forecast-day-row="true"/g)||[])).toHaveLength(7);
  expect((markup.match(/data-mid-forecast-day-detail="true"/g)||[])).toHaveLength(1);
  expect(markup).toContain('aria-expanded="true"');expect(markup).toContain('aria-controls=');
  expect(markup).toContain('Niederschlag');expect(markup).toContain('Sonne');expect(markup).not.toContain('NaN');
 });
 it('keeps the actual value table and does not repeat the primary plot as single charts, focus and touch contracts without old mode switches',()=>{
  const compact=renderToStaticMarkup(createElement(ForecastWorkspace,props));
  expect(compact).not.toContain('data-mid-forecast-chart=');expect(compact).not.toContain('data-horizon-signal=');
  expect(compact).toContain('Werte als Tabelle');expect((compact.match(/<tr>/g)||[])).toHaveLength(8);
  expect(compact).toContain('–');expect(css).toContain('min-height:44px');expect(css).toContain(':focus-visible');expect(css).toContain('@media (max-width: 600px)');
 });
 it('preserves rain, probability and sunshine Missing independently from genuine zero',()=>{
  const rows=forecastRows(days,ensemble,[],7,'kn');
  expect([rows[2].amount,rows[2].probability,rows[2].sunshine]).toEqual([null,null,null]);
  expect(rows[4].amount).toBe(0);expect(rows[0].amount).toBe(1.2);
 });
 it('applies optional ECMWF contrast-derived actual daily text without changing canonical values',()=>{
  for(const enabled of [false,true]){
   const markup=renderToStaticMarkup(createElement(ForecastWorkspace,{...props,ecmwfTemperatureColors:enabled}));
   for(const day of days)for(const kind of ['min','max'] as const)expect(markup).toContain(`data-mid-forecast-temperature="${kind}" style="color:${parameterTemperatureTone(day[kind],kind,enabled).textColor}"`);
  }
  expect(cockpit).toContain('ecmwfTemperatureColors={ecmwfTemperatureColors}');
 });
});
