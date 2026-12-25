import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync,readdirSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {EventSummaryValues,EventWeatherIcon,eventValueWithUnit} from '../../src/EventSummaryValues';
import {PlanChoices,PlanDisclosure} from '../../src/design-recoding/Planner';
import type {EventPlan} from '../../src/eventCenter';

const plan=(summary:object,status='watch')=>({summary:{temperatureAvg:0,precipitationProbabilitySource:'ensemble-members-dwd-event',precipitationProbabilityRelevant:0,precipitationTotal:0,windMax:0,gustMax:0,uvMax:null,weatherCode:61,...summary},advice:{status}}) as unknown as EventPlan;
const icon=(value:EventPlan|null)=>renderToStaticMarkup(createElement(EventWeatherIcon,{plan:value}));
const values=(value:EventPlan|null)=>renderToStaticMarkup(createElement(EventSummaryValues,{plan:value,unit:'kn'}));

describe('planner parts',()=>{
 it('never shows a clear-sky symbol for missing weather',()=>{
  expect(icon(null)).toContain('Noch keine Wetteranalyse');
  expect(icon(plan({weatherCode:null}))).toContain('Wetterlage nicht verfügbar');
  for(const html of [icon(null),icon(plan({weatherCode:null}))])expect(html).not.toContain('<svg');
  expect(icon(plan({weatherCode:0}))).toContain('<svg');
 });
 it('labels the assessment and keeps an unanalysed event neutral',()=>{
  expect(icon(null)).toContain('data-tone="unknown"');
  expect(icon(plan({},'caution'))).toMatch(/data-tone="caution"[^>]*aria-label="Wetterbewertung: Deutlich beeinträchtigt"/);
 });
 it('separates a real zero from a missing value',()=>{
  expect(eventValueWithUnit(0,' %')).toBe('0 %');
  for(const missing of [null,undefined,'',false,Number.NaN])expect(eventValueWithUnit(missing,' %')).toBe('nicht verfügbar');
  expect(values(plan({}))).toContain('0 %');
  expect(values(plan({}))).not.toContain('UVI');
 });
 it('never substitutes the highest single hour for the period probability',()=>{
  const html=values(plan({precipitationProbabilityRelevant:null,precipitationProbabilityMax:90}));
  expect(html).not.toContain('90 %');expect(html).toContain('nicht verfügbar');
 });
 it('exposes the selected option and keeps extra depth closed',()=>{
  const html=renderToStaticMarkup(createElement(PlanChoices<'a'|'b'>,{label:'Rahmen',value:'a',options:[{id:'a',label:'A'},{id:'b',label:'B'}],onChange:()=>{}}));
  expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(renderToStaticMarkup(createElement(PlanDisclosure,{title:'Mehr',children:'x'}))).not.toContain(' open');
 });
 it('has no second style owner',()=>{
  const source=new URL('../../src/',import.meta.url),files=[...readdirSync(source).filter(file=>/^(?:mid|v078).*\.css$/.test(file)),...readdirSync(new URL('styles-src/',source)).filter(file=>file.endsWith('.css')).map(file=>'styles-src/'+file)];
  for(const file of files)expect(readFileSync(new URL(file,source),'utf8'),file).not.toMatch(/\.(?:travel-(?!planner-gate)|event-(?:guide|metrics-grid|guidance|flight|feasibility|center-(?:card|shelf|header-(?:popover|entry))))/);
 });
});
