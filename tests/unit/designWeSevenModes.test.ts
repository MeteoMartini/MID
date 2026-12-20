import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import * as ts from 'typescript-strada';
import postcss from 'postcss';
import type {Day,EnsembleDay} from '../../src/weather';
import {SevenDayDesignModes,sevenDayDetailedSeries,type SevenDayView} from '../../src/SevenDayDesignModes';
import {ForecastWorkspace} from '../../src/design-recoding/ForecastWorkspace';
import {forecastRows,forecastSeries} from '../../src/design-recoding/forecastModel';
import {parameterTemperatureTone} from '../../src/temperatureTone';

const source=readFileSync(new URL('../../src/SevenDayDesignModes.tsx',import.meta.url),'utf8');
const cockpit=readFileSync(new URL('../../src/ForecastCockpit.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../../src/midDesignWeSeven.css',import.meta.url),'utf8');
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
const props={days,ensemble,hours:[],unit:'kmh' as const,mode:'standard' as SevenDayView,onModeChange:()=>{},onOpenDay:()=>{}};
describe('MID Design-WE seven-day preserved Skybar + A/B/C implementation',()=>{
 it('parses actual TSX and responsive CSS',()=>{
  const file=ts.createSourceFile('SevenDayDesignModes.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  expect(file.parseDiagnostics.map(problem=>ts.flattenDiagnosticMessageText(problem.messageText,' '))).toEqual([]);
  expect(()=>postcss.parse(css)).not.toThrow();
 });
 it('mounts one shared horizon renderer with the same chart, daily values and supplementary table',()=>{
  const file=ts.createSourceFile('ForecastCockpit.tsx',cockpit,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  let mounts=0;const visit=(node:ts.Node)=>{if(ts.isJsxSelfClosingElement(node)&&node.tagName.getText(file)==='UnifiedForecastHorizon')mounts++;ts.forEachChild(node,visit)};visit(file);
  expect(mounts).toBe(1);expect(cockpit).not.toContain('<LazySevenDayDesignModes');expect(cockpit).not.toContain('<LazyFourteenDayDevelopment');
  const shared=renderToStaticMarkup(createElement(ForecastWorkspace,{days,ensemble,hours:[],unit:'kmh',horizon:7,onHorizonChange:()=>{},source:'Synthetic test'}));
  expect(shared).toContain('data-mid-recoding-forecast="true"');expect(shared).toContain('Diagrammparameter');expect(shared).toContain('Tagesprognosen');expect(shared).toContain('Werte als Tabelle');
  expect(shared).not.toContain('7-Tage-Ansicht wählen');expect(shared).not.toContain('Profi-Informationen');
 });
 it('preserves canonical selected-day details independently of the supplementary table',()=>{
  const shared=renderToStaticMarkup(createElement(ForecastWorkspace,{days,ensemble,hours:[],unit:'kmh',horizon:7,onHorizonChange:()=>{},source:'Synthetic test',expandedDate:days[2].date,renderDayDetail:date=>createElement('p',{'data-canonical-date':date},'CANONICAL HOURS')}));
  expect(shared.match(/aria-expanded="true"/g)?.length).toBe(2); // day and its table shortcut
  expect(shared).toContain('data-canonical-date="'+days[2].date+'"');expect(shared).toContain('CANONICAL HOURS');
  expect(cockpit).toContain('hourlyDetail={cockpitDetails?.sevenDay}');expect(cockpit).toContain('selectedDate===date&&dayHours.length&&hourlyDetail');
  expect(cockpit).toContain('onSelectedDate={openDay}');expect(cockpit).toContain('renderDayDetail={dayDetail}');
 });
 it('renders real compact A day cards with preserved missing-value semantics and accessible details',()=>{
  const standard=renderToStaticMarkup(createElement(SevenDayDesignModes,{...props,mode:'standard',expandedDate:days[2].date,showModeSwitch:false}));
  expect((standard.match(/class="mid-we-seven-daycard/g)||[]).length).toBe(7);
  expect((standard.match(/aria-expanded="true"/g)||[]).length).toBe(1);
  expect(standard).toContain('aria-controls="mid-seven-detail-'+days[2].date+'"');
  expect(standard).toContain('Niederschlag');
  expect(standard).toContain('Sonne');
  expect(standard).not.toContain('NaN');
  expect(css).toContain('.mid-we-seven-daycard');
  expect(css).toContain('@media(max-width:850px)');
 });
 it('renders all three visual modes independently with 44px touch controls',()=>{
  const a=renderToStaticMarkup(createElement(SevenDayDesignModes,{...props,mode:'standard'}));
  const b=renderToStaticMarkup(createElement(SevenDayDesignModes,{...props,mode:'charts'}));
  const c=renderToStaticMarkup(createElement(SevenDayDesignModes,{...props,mode:'table'}));
  expect(a).toContain('data-mid-seven-mode="standard"');
  expect(a).toContain('aria-pressed="true"');
  expect(a).not.toContain('mid-we-seven-charts');
  expect(b).toContain('data-mid-seven-mode="charts"');
  expect((b.match(/<h3>/g)||[]).length).toBe(5);
  expect(b).toContain('daily-accumulation-bar');
  expect(b).toContain('data-signal-series="gust"');
  expect(c).toContain('data-mid-seven-mode="table"');
  expect((c.match(/<tr>/g)||[]).length).toBe(8);
  expect((c.match(/Stundenverlauf für/g)||[]).length).toBe(7);
  expect(c).toContain('–');
  expect(css).toContain('min-height:44px');
  expect(css).toContain(':focus-visible');
  expect(css).toContain('@media(max-width:650px)');
 });
 it('never presents missing rain, probability or sunshine as dry/sunny zero',()=>{
  const model=sevenDayDetailedSeries(days,ensemble,'kn');
  expect(model.precipitation[0].points[2].mean).toBeNull();
  expect(model.probability[0].points[2].mean).toBeNull();
  expect(model.sunshine[0].points[2].mean).toBeNull();
  expect(model.precipitation[0].points[4].mean).toBe(0);
  expect(model.precipitation[0].points[0].mean).toBe(1.2);
 });
 it('honors app-wide optional ECMWF colors in B/C without altering default Tmin/Tmax',()=>{
  const standard=sevenDayDetailedSeries(days,ensemble,'kmh');
  const colored=sevenDayDetailedSeries(days,ensemble,'kmh',true);
  expect(standard.temperature[0].points[0].color).toBeUndefined();
  expect(colored.temperature[0].points[0].color).toMatch(/^rgb\(/);
  expect(colored.temperature[1].points[0].color).toMatch(/^rgb\(/);
  expect(colored.precipitation[0].points[0].color).toBeUndefined();
  const graphical=renderToStaticMarkup(createElement(SevenDayDesignModes,{...props,mode:'charts',ecmwfTemperatureColors:true}));
  expect(graphical).toContain('mid-daily-gradient-');
  expect(graphical).toContain('Tmax · ECMWF-Farbskala');
  // Text uses the contrast-derived tone; chart points above retain the original pigment.
  for(const enabled of [false,true]){
   const table=renderToStaticMarkup(createElement(SevenDayDesignModes,{...props,mode:'table',ecmwfTemperatureColors:enabled}));
   for(const day of days)for(const kind of ['min','max'] as const){
    expect(table).toContain(`class="mid-we-seven-${kind}" style="color:${parameterTemperatureTone(day[kind],kind,enabled).textColor}"`);
   }
  }
  expect(cockpit).toContain('temperatureColors={horizon===14||ecmwfTemperatureColors}');
  const rows=forecastRows(days,ensemble,[],7,'kmh'),original=forecastSeries(rows,'temperature','kmh'),active=forecastSeries(rows,'temperature','kmh',true);
  expect(original.series[0].points[0].color).toBeUndefined();expect(active.series[0].points[0].color).toMatch(/^rgb\(/);
  expect(active.series[0].points.map(point=>point.mean)).toEqual(original.series[0].points.map(point=>point.mean));
 });
 it('uses only true ensemble quantiles and converts wind once',()=>{
  const model=sevenDayDetailedSeries(days,ensemble,'kmh');
  expect(model.temperature[0].points[0].low).toBe(14);
  expect(model.temperature[0].points[0].q25).toBe(15);
  expect(model.temperature[0].points[1].low).toBeNull();
  expect(model.wind[0].points[0].mean).toBeCloseTo(9*1.852);
  expect(model.wind[1].points[0].mean).toBeCloseTo(17*1.852);
  expect(model.wind[1].points[1].low).toBeNull();
 });
});
