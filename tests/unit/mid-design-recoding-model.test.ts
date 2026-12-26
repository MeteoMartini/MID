import {WindPair} from '../../src/design-recoding/WindPair';
import {describe, expect, it} from 'vitest';
import {forecastRows} from '../../src/design-recoding/forecastModel';
import type {Day, EnsembleDay} from '../../src/weather';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ExperienceSettings, ForecastWorkspace} from '../../src/design-recoding/ForecastWorkspace';
const day = (patch: Partial<Day> = {}): Day => ({date: '2026-12-20', code: 2, min: 0, max: 8, precipitation: 0, probability: 0, sunshineDuration: 0, wind: 0, gust: 10, direction: 0, uvMax: 0, ...patch});
const ensemble = (patch: Partial<EnsembleDay> = {}) => ({date: '2026-12-20', modelCount: 2, memberCount: 20, minLow: -2, minHigh: 3, maxLow: 6, maxHigh: 11, ...patch}) as EnsembleDay;
describe('shared premium/pro forecast projection', () => {

  it('keeps probability independent from the amount and from missing values', () => {
    const [row] = forecastRows([day({probability: 85, precipitation: .1})], [ensemble()], [], 7, 'kn');
    expect(row.probability).toBe(85); expect(row.amount).toBe(.1);
    for (const patch of [{probability:0}, {probability:NaN}, {probability:110}, {probability:65,probabilityAvailable:false}])
      expect(forecastRows([day(patch)],[],[],14,'kn')[0].probability).toBe(patch.probability===0?0:null);
  });
  it('keeps the original primary plot above the day list without repeated single charts in both detail levels', () => {
    for(const horizon of [7,14] as const)for(const experience of ['premium','pro'] as const){
      const markup=renderToStaticMarkup(createElement(ForecastWorkspace,{days:[day()],ensemble:[],hours:[],unit:'kn',horizon,experience,onHorizonChange:()=>{},source:'Synthetic',renderPrimaryChart:()=>createElement('p',{'data-original-plot':true},'Original plots')}));
      expect(markup).toContain('data-original-plot=');expect(markup.indexOf('data-original-plot=')).toBeLessThan(markup.indexOf('data-mid-forecast-day-row='));expect(markup).not.toContain('data-mid-forecast-chart=');expect(markup).not.toContain('data-horizon-signal=');expect(markup).toContain('Werte als Tabelle');
      expect(markup).not.toContain('mid-we-seven-switch');expect(markup).not.toContain('mid-we-fourteen-switch');
    }
  });

  it('rounds the amount only in its label', () => {
    const [row]=forecastRows([day({precipitation:4.215})],[],[],7,'kn');
    expect(row.amount).toBe(4.215);expect(row.labels.amount).toContain('4 mm');
  });
  it('keeps ensemble fallback provenance explicit in the row, chart and table', () => {
    const source=day({weatherSourceId:'ensemble-fallback',weatherSourceLabel:'Ensemble-Mittel',max:12.713,precipitation:8.6,snowfall:3.7});
    const rows=forecastRows([source],[],[],14,'kn');
    expect(rows[0].basisLabel).toBe('Ensemble-Mittel (MID-Punktprognose fehlt)');expect(rows[0].max).toBe(12.713);
    const markup=renderToStaticMarkup(createElement(ForecastWorkspace,{days:[source],ensemble:[],hours:[],unit:'kn',horizon:14,onHorizonChange:()=>{},source:'Synthetic test'}));
    expect(markup).toContain('data-mid-forecast-basis="ensemble"');expect(markup).toContain('<th scope="col">Neuschnee</th>');expect(markup).toContain('4 cm');
  });
  it('honors an initially controlled canonical detail without creating separate data', () => {
    const source=day({precipitation:2.17});
    const markup=renderToStaticMarkup(createElement(ForecastWorkspace,{days:[source],ensemble:[],hours:[],unit:'kn',horizon:7,onHorizonChange:()=>{},expandedDate:source.date,renderDayDetail:date=>createElement('p',{'data-canonical-day':date},'Canonical hours'),source:'Synthetic test'}));
    expect(markup).toContain('data-canonical-day="2026-12-20"');expect(markup).toContain('aria-expanded="true"');
  });
  it('retains real zero values independently of missing measurements', () => {
    const [row] = forecastRows([day()], [], [], 7, 'kn');
    expect(row.min).toBe(0); expect(row.amount).toBe(0); expect(row.probability).toBe(0);
    expect(row.wind).toBe(0); expect(row.gust).toBe(10); expect(row.sunshine).toBe(0);
  });
  it('rejects null, strings and nonfinite numbers without manufacturing zero', () => {
    const source = day({min: null as unknown as number, max: '8' as unknown as number, precipitation: NaN, probability: NaN, wind: null as unknown as number, sunshineDuration: null});
    const [row] = forecastRows([source], [], [], 7, 'kn');
    expect([row.min, row.max, row.amount, row.probability, row.wind, row.sunshine]).toEqual([null, null, null, null, null, null]);
    expect(row.labels.amount).toBe('–'); expect(row.labels.probability).toBe('–');
  });
  it('honors explicit availability flags even when a numeric fallback is present', () => {
    const [row] = forecastRows([day({precipitation: 1, precipitationAvailable: false, probability: 75, probabilityAvailable: false})], [], [], 7, 'kn');
    expect(row.amount).toBeNull(); expect(row.probability).toBeNull();
  });
  it('does not smooth genuine extremes or round stored values', () => {
    const source = day({max: 44.137, precipitation: 112.173});
    const rows = forecastRows([source], [], [], 7, 'kn');
    expect(rows[0].max).toBe(44.137); expect(rows[0].amount).toBe(112.173);
    expect(source.max).toBe(44.137);
  });
  it('uses the same values for the first seven days at both horizons', () => {
    const days = Array.from({length: 14}, (_, index) => day({date: `2026-12-${String(17 + index).padStart(2, '0')}`, max: index}));
    const seven = forecastRows(days, [], [], 7, 'kn'), fourteen = forecastRows(days, [], [], 14, 'kn');
    expect(seven).toEqual(fourteen.slice(0, 7)); expect(fourteen).toHaveLength(14);
  });
  it('does not conflate precipitation amount and probability', () => {
    const rows = forecastRows([day({precipitation: .1, probability: 85})], [], [], 7, 'kn');
    expect(rows[0].amount).toBe(.1);
    expect(rows[0].labels.probability).toBe('85\u00a0%');
  });
  it('converts both wind and gusts before display without changing their source', () => {
    const source = day({wind: 10, gust: 20});
    const rows = forecastRows([source], [], [], 7, 'kmh');
    expect(rows[0].labels.wind).toContain('19 km/h'); expect(rows[0].labels.gust).toContain('37 km/h');
    expect(source.wind).toBe(10);
  });
  it('does not manufacture a cloudy symbol when an ensemble-only day has no weather code', () => {
    const [row] = forecastRows([day({code: NaN})], [], [], 14, 'kn');
    expect(Number.isNaN(row.character.code)).toBe(true);
    expect(row.character.label).toBe('Wetterlage offen');
  });
  it('separates snow depth in cm from precipitation water in mm and retains missing snow',()=>{
    const [row,missing]=forecastRows([day({precipitation:2,snowfall:4}),day({date:'2026-12-21',snowfall:undefined})],[],[],14,'kn');
    expect(row.labels.amount).toContain('mm');expect(row.labels.snowfall).toContain('cm');
    expect(row.snowfall).toBe(4);expect(missing.snowfall).toBeNull();expect(missing.labels.snowfall).toBe('–');
  });
  it('keeps canonical UV maxima associated with their actual day', () => {
    const rows = forecastRows([day({uvMax: 1}),day({date:'2026-12-21',uvMax: 4})], [], [], 14, 'kn');
    expect(rows.map(row=>[row.date,row.day.uvMax])).toEqual([['2026-12-20',1],['2026-12-21',4]]);
  });
  it('rejects negative amounts and out-of-range probabilities', () => {
    const [row] = forecastRows([day({precipitation: -1, probability: 110, wind: -2})], [], [], 7, 'kn');
    expect([row.amount, row.probability, row.wind]).toEqual([null, null, null]);
  });
});

describe('shared forecast structure (server markup, not browser acceptance)', () => {
  const props = {days: [day()], ensemble: [], hours: [], unit: 'kn' as const, horizon: 7 as const, onHorizonChange: () => {}, source: 'Test source'};
  it('defaults to Premium with one forecast and an accessible table alternative', () => {
    const markup = renderToStaticMarkup(createElement(ForecastWorkspace, props));
    expect(markup).toContain('Die nächsten 7 Tage');
    expect(markup.match(/data-mid-recoding-forecast=/g)).toHaveLength(1);
    expect(markup).toContain('Werte als Tabelle');
    expect(markup).toContain('scope="col"');
    expect(markup).not.toContain('Profi-Informationen');
    expect(markup).not.toContain('Übersicht</button>');
    expect(markup).not.toContain('Diagramme</button>');
  });
  it('adds professional context without duplicating the forecast', () => {
    const markup = renderToStaticMarkup(createElement(ForecastWorkspace, {...props, experience: 'pro'}));
    expect(markup).toContain('Profi-Informationen');
    expect(markup.match(/data-mid-recoding-forecast=/g)).toHaveLength(1);
    expect(markup).toContain('keine Trefferwahrscheinlichkeit');
  });
  it('exposes loading and unavailable states without invented zero weather', () => {
    const markup = renderToStaticMarkup(createElement(ForecastWorkspace, {...props, days: [], loading: true}));
    expect(markup).toContain('Prognose wird geladen');
    expect(markup).not.toContain('<tbody>');
  });
  it('uses named radio choices for the single experience preference', () => {
    const markup = renderToStaticMarkup(createElement(ExperienceSettings, {value: 'premium', onChange: () => {}}));
    expect(markup).toContain('type="radio"');
    const selected = [...markup.matchAll(/<input\b[^>]*>/g)].filter(match => /\bchecked(?:[=\s>])/.test(match[0]));
    expect(selected).toHaveLength(1);
    expect(selected[0][0]).toContain('value="premium"');
    expect(markup).toContain('Profi-Ansicht');
  });
});

describe('shared current wind and gust display',()=>{
 it.each([['kn','10 kt','20 kt'],['kmh','19 km/h','37 km/h'],['ms','5 m/s','10 m/s'],['mph','12 mph','23 mph']] as const)('preserves canonical current values in %s',(unit,speedLabel,gustLabel)=>{
  const props=Object.freeze({speed:10,gust:20,direction:0,unit});
  const markup=renderToStaticMarkup(createElement(WindPair,props));
  expect(markup).toContain(speedLabel);expect(markup).toContain(gustLabel);expect(markup).toContain('Böen ');
  expect(props).toEqual({speed:10,gust:20,direction:0,unit});
 });
 it('keeps real calm distinct from missing wind and gusts',()=>{
  const calm=renderToStaticMarkup(createElement(WindPair,{speed:0,gust:0,direction:NaN,unit:'kn'}));
  const missing=renderToStaticMarkup(createElement(WindPair,{speed:NaN,gust:NaN,direction:NaN,unit:'kn'}));
  expect(calm.match(/0 kt/g)).toHaveLength(2);expect(missing).not.toContain('0 kt');expect(missing.match(/–/g)?.length).toBeGreaterThanOrEqual(2);
 });
});
