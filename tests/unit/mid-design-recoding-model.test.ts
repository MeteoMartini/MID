import {HorizonSignalChart} from '../../src/HorizonSignalChart';
import {describe, expect, it} from 'vitest';
import {forecastCalendarDays, forecastRows, forecastSeries} from '../../src/design-recoding/forecastModel';
import type {Day, EnsembleDay, Hour} from '../../src/weather';
import {ecmwfTemperatureColor} from '../../src/temperatureTone';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ExperienceSettings, ForecastWorkspace} from '../../src/design-recoding/ForecastWorkspace';
const day = (patch: Partial<Day> = {}): Day => ({date: '2026-12-20', code: 2, min: 0, max: 8, precipitation: 0, probability: 0, sunshineDuration: 0, wind: 0, gust: 10, direction: 0, uvMax: 0, ...patch});
const ensemble = (patch: Partial<EnsembleDay> = {}) => ({date: '2026-12-20', modelCount: 2, memberCount: 20, minLow: -2, minHigh: 3, maxLow: 6, maxHigh: 11, ...patch}) as EnsembleDay;
describe('shared premium/pro forecast projection', () => {
  it('retains ensemble-only calendar dates as gaps without replacing canonical MID values', () => {
    const source=day({max:13.173,precipitation:4.215});const calendar=forecastCalendarDays([source],['2026-12-20','2026-12-21','invalid']);
    expect(calendar).toHaveLength(2);expect(calendar[0]).toBe(source);expect(calendar[1].date).toBe('2026-12-21');
    expect(Number.isNaN(calendar[1].max)).toBe(true);expect(calendar[1].precipitationAvailable).toBe(false);expect(calendar[1].sunshineDuration).toBeNull();
    const rows=forecastRows(calendar,[],[],14,'kn');expect(rows[0].amount).toBe(4.215);expect(rows[1].amount).toBeNull();expect(rows[1].probability).toBeNull();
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
    expect(forecastSeries([row], 'temperature', 'kn').series.every(series => series.points[0].mean === null)).toBe(true);
  });
  it('honors explicit availability flags even when a numeric fallback is present', () => {
    const [row] = forecastRows([day({precipitation: 1, precipitationAvailable: false, probability: 75, probabilityAvailable: false})], [], [], 7, 'kn');
    expect(row.amount).toBeNull(); expect(row.probability).toBeNull();
  });
  it('does not smooth genuine extremes or round stored values', () => {
    const source = day({max: 44.137, precipitation: 112.173});
    const rows = forecastRows([source], [], [], 7, 'kn');
    expect(rows[0].max).toBe(44.137); expect(rows[0].amount).toBe(112.173);
    expect(forecastSeries(rows, 'precipitation', 'kn').series[0].points[0].mean).toBe(112.173);
    expect(source.max).toBe(44.137);
  });
  it('uses the same values for the first seven days at both horizons', () => {
    const days = Array.from({length: 14}, (_, index) => day({date: `2026-12-${String(17 + index).padStart(2, '0')}`, max: index}));
    const seven = forecastRows(days, [], [], 7, 'kn'), fourteen = forecastRows(days, [], [], 14, 'kn');
    expect(seven).toEqual(fourteen.slice(0, 7)); expect(fourteen).toHaveLength(14);
  });
  it('requires an actual ensemble population for range marks', () => {
    for (const e of [undefined, ensemble({modelCount: 0}), ensemble({memberCount: 0}), ensemble({modelCount: NaN}), ensemble({maxLow: 12, maxHigh: 3})]) {
      const rows = forecastRows([day()], e ? [e] : [], [], 7, 'kn');
      expect(forecastSeries(rows, 'temperature', 'kn').series[0].points[0].low).toBeUndefined();
    }
  });
  it('matches genuine bounds by date and never substitutes an ensemble mean for MID', () => {
    const e = ensemble({maxMean: 10});
    const rows = forecastRows([day({max: 8})], [e], [], 7, 'kn');
    expect(forecastSeries(rows, 'temperature', 'kn').series[0].points[0]).toMatchObject({mean: 8, low: 6, high: 11});
    const otherDate = forecastRows([day({date: '2026-12-21'})], [e], [], 7, 'kn');
    expect(forecastSeries(otherDate, 'temperature', 'kn').series[0].points[0].low).toBeUndefined();
  });
  it('does not conflate precipitation amount and probability', () => {
    const rows = forecastRows([day({precipitation: .1, probability: 85})], [], [], 7, 'kn');
    expect(forecastSeries(rows, 'precipitation', 'kn')).toMatchObject({unit: 'mm/Tag', bars: true, series: [{points: [{mean: .1}]}]});
    expect(rows[0].labels.probability).toBe('85 %');
  });
  it('converts both wind and gusts before display without changing their source', () => {
    const source = day({wind: 10, gust: 20});
    const rows = forecastRows([source], [], [], 7, 'kmh');
    const curve = forecastSeries(rows, 'wind', 'kmh');
    expect(curve.series[0].points[0].mean).toBeCloseTo(18.52);
    expect(curve.series[1].points[0].mean).toBeCloseTo(37.04);
    expect(source.wind).toBe(10);
  });
  it('rejects negative amounts and out-of-range probabilities', () => {
    const [row] = forecastRows([day({precipitation: -1, probability: 110, wind: -2})], [], [], 7, 'kn');
    expect([row.amount, row.probability, row.wind]).toEqual([null, null, null]);
  });
  it('keeps the following night across midnight and leaves absent night data unavailable', () => {
    expect(forecastRows([day()], [], [], 7, 'kn')[0].nightVisual).toBeNull();
    const hours = ['2026-12-20T20:00', '2026-12-21T02:00'].map(time => ({time, epoch: Date.parse(time + ':00Z'), timezone: 'UTC', isDay: false, code: 0, cloud: 0, lowCloud: 0, midCloud: 0, highCloud: 0, precipitation: 0, rain: 0, showers: 0, snowfall: 0, probability: 0})) as Hour[];
    const [row] = forecastRows([day({code: 3})], [], hours, 7, 'kn');
    expect(row.dayVisual.code).toBe(3);
    expect(row.nightVisual?.code).toBe(0);
    expect(hours.map(hour => hour.time)).toEqual(['2026-12-20T20:00', '2026-12-21T02:00']);
  });
  it('preserves the selected ECMWF palette on the actual unrounded temperature points', () => {
    const rows = forecastRows([day({max: 44.137, min: -30.73})], [], [], 7, 'kn');
    const colored = forecastSeries(rows, 'temperature', 'kn', true);
    expect(colored.series[0].points[0]).toMatchObject({mean: 44.137, color: ecmwfTemperatureColor(44.137)});
    expect(colored.series[1].points[0]).toMatchObject({mean: -30.73, color: ecmwfTemperatureColor(-30.73)});
    expect(forecastSeries(rows, 'temperature', 'kn').series[0].points[0].color).toBeUndefined();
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
  it('uses the admitted shared amount consumer and retains a separate day-status slot', () => {
    const markup = renderToStaticMarkup(createElement(ForecastWorkspace, {...props, renderDaySupplement: date => createElement('span', null, 'Teststatus ' + date)}));
    expect(markup).toContain('Mengenklasse: 0 mm; keine Unsicherheitsgrenzen');
    expect(markup).toContain('Teststatus 2026-12-20');
    expect(markup).not.toContain('Nacht:');
  });
  it('lets canonical parent selection open exactly the requested day details', () => {
    const markup = renderToStaticMarkup(createElement(ForecastWorkspace, {...props, expandedDate: '2026-12-20', onExpandedDateChange: () => {}, renderDayDetail: date => createElement('p', null, 'Kanonischer Stundenverlauf ' + date)}));
    expect(markup).toContain('Kanonischer Stundenverlauf 2026-12-20');
    expect(markup).toContain('aria-expanded="true"');
    expect(markup.match(/Kanonischer Stundenverlauf/g)).toHaveLength(1);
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


describe('real inner ensemble intervals', () => {
  it('preserves ordered P25/P75 inside P10/P90', () => {
    const rows = forecastRows([day()], [ensemble({maxQ25:7, maxQ75:9})], [], 7, 'kn');
    expect(forecastSeries(rows, 'temperature', 'kn').series[0].points[0]).toMatchObject({low:6, q25:7, q75:9, high:11});
  });
  it('rejects reversed or outlying inner quantiles without altering outer data', () => {
    for (const patch of [{maxQ25:9,maxQ75:7},{maxQ25:5,maxQ75:9},{maxQ25:7,maxQ75:12}]) {
      const rows = forecastRows([day()], [ensemble(patch)], [], 7, 'kn');
      const point = forecastSeries(rows,'temperature','kn').series[0].points[0];
      expect(point.low).toBe(6); expect(point.q25).toBeUndefined(); expect(point.q75).toBeUndefined();
    }
  });
});


describe('fixed amount class in a scientific chart',()=>{
 it('retains the raw mean and true range while describing the mean by its amount class',()=>{
  const source=day({precipitation:4.215});const series=forecastSeries(forecastRows([source],[],[],7,'kn'),'precipitation','kn');
  expect(series.series[0].points[0]).toMatchObject({mean:4.215,displayValue:'3–5 mm'});
  const markup=renderToStaticMarkup(createElement(HorizonSignalChart,{unit:'mm/Tag',formatValue:String,series:[{id:'p',label:'Tagesmenge',color:'blue',points:[{id:'d',label:'Tag',mean:4.215,low:1.1,high:8.3,displayValue:'3–5 mm'}]}]}));
  expect(markup).toContain('Tag: 3–5 mm');expect(markup).toContain('P10–P90 1.1 bis 8.3 mm/Tag');
  expect(markup).not.toContain('P10–P90 1–3');expect(source.precipitation).toBe(4.215);
 });
});
