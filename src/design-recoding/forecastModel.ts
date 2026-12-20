import type {Day, EnsembleDay, Hour, Minute15, WindUnit} from '../weather';
import {dayWeatherCharacter, dailyPrecipitationProbabilityTitle, dayPrecipitationAssessment, precipitationDurationDayOverviewLabel, wind} from '../weather';
import {dayPeriodHoursForDate, followingNightHoursForDate} from '../forecastPeriods';
import {periodWeatherVisual} from '../periodWeatherVisual';
import {ecmwfTemperatureColor} from '../temperatureTone';
import {formatWeatherValue} from '../weatherValueFormat';
import {sunshineWholeHoursLabel} from '../sunshineDuration';
import type {SignalPoint, SignalSeries} from '../HorizonSignalChart';
import {dailyPrecipitationDisplay} from '../dailyPrecipitationDisplay';
import {parseAprDistribution} from '../adaptivePrecipitationRanges';

export type ForecastParameter = 'temperature' | 'precipitation' | 'wind' | 'sunshine';
export type ForecastHorizon = 7 | 14;
export type Experience = 'premium' | 'pro';
export const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const nonnegative = (value: unknown) => finite(value) && value >= 0 ? value : null;
const temperature = (value: unknown) => finite(value) ? value : null;
export function forecastDate(date: string, long = false) {
  return new Intl.DateTimeFormat('de-DE', {weekday: long ? 'long' : 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC'}).format(new Date(date + 'T12:00:00Z'));
}
/** A presentation projection of finalized canonical values; no fusion, smoothing or requests. */
export type ForecastContext = {location?: {latitude: number; longitude: number}; timeZone: string; now?: number; minutes15?: Minute15[]};
/** Preserve ensemble-only calendar dates without relabelling a model mean as MID. */
export function forecastCalendarDays(days: Day[], dates: string[]): Day[] {
  const canonical = new Map(days.map(day => [day.date, day]));
  const calendar = [...new Set([...days.map(day => day.date), ...dates.filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)))])].sort();
  return calendar.map(date => canonical.get(date) ?? {date, code: NaN, min: NaN, max: NaN, precipitation: NaN, precipitationAvailable: false, probability: NaN, probabilityAvailable: false, sunshineDuration: null, wind: NaN, gust: NaN, direction: NaN, uvMax: NaN});
}
export function forecastRows(days: Day[], ensemble: EnsembleDay[], hours: Hour[], horizon: ForecastHorizon, unit: WindUnit, context: ForecastContext = {timeZone: 'UTC'}) {
  const byDate = new Map(ensemble.map(day => [day.date, day]));
  return days.slice(0, horizon).map(day => {
    const e = byDate.get(day.date), daylight = dayPeriodHoursForDate(day.date, hours), night = followingNightHoursForDate(day.date, hours);
    const character = dayWeatherCharacter(day, daylight);
    const duration = dayPrecipitationAssessment(day, daylight, context.minutes15 ?? []).durationHours;
    const dayVisual = periodWeatherVisual(daylight, true, character.code, character.label, {preferFallbackCode: true});
    const nightVisual = night.length ? periodWeatherVisual(night, false, character.code, character.label) : null;
    const amount = day.precipitationAvailable === false ? null : nonnegative(day.precipitation);
    const precipitationDisplay = dailyPrecipitationDisplay(day.date, context.location, context.timeZone, amount, e?.precipitationRange, context.now);
    const distribution = precipitationDisplay.kind === 'core' || precipitationDisplay.kind === 'outer' ? parseAprDistribution(e?.precipitationRange) : null;
    const precipitationBounds = distribution ? {...(precipitationDisplay.kind === 'outer' ? {low: distribution.quantiles.p10, high: distribution.quantiles.p90} : {}), q25: distribution.quantiles.p25, q75: distribution.quantiles.p75} : {};
    const probability = day.probabilityAvailable !== false && finite(day.probability) && day.probability >= 0 && day.probability <= 100 ? day.probability : null;
    return {
      date: day.date, character, dayVisual, nightVisual, day, ensemble: e,
      min: temperature(day.min), max: temperature(day.max), amount, probability, precipitationDisplay, precipitationBounds,
      wind: nonnegative(day.wind), gust: nonnegative(day.gust), sunshine: nonnegative(day.sunshineDuration),
      labels: {
        min: formatWeatherValue(day.min, 'temperature', 'overview') + ' °C',
        max: formatWeatherValue(day.max, 'temperature', 'overview') + ' °C',
        amount: precipitationDisplay.amountClass?.label??precipitationDisplay.label,
        duration: precipitationDurationDayOverviewLabel(duration),
        probability: probability === null ? '–' : formatWeatherValue(probability, 'percent') + ' %',
        probabilityDescription: dailyPrecipitationProbabilityTitle(day, hours.filter(hour => hour.time.startsWith(day.date))),
        wind: nonnegative(day.wind) === null ? '–' : wind(day.wind, unit),
        gust: nonnegative(day.gust) === null ? '–' : wind(day.gust, unit),
        sunshine: sunshineWholeHoursLabel(nonnegative(day.sunshineDuration)),
      },
    };
  });
}
export type ForecastRow = ReturnType<typeof forecastRows>[number];

/** Bounds require actual ensemble population and ordered finite quantiles. Never estimate from lead time. */
function bounds(e: EnsembleDay | undefined, low: unknown, high: unknown, nonnegativeOnly: boolean, q25?: unknown, q75?: unknown) {
  if (!e || !finite(e.modelCount) || !finite(e.memberCount) || e.modelCount < 1 || e.memberCount < 1 || !finite(low) || !finite(high) || low > high || (nonnegativeOnly && low < 0)) return {};
  const inner = finite(q25) && finite(q75) && low <= q25 && q25 <= q75 && q75 <= high ? {q25, q75} : {};
  return {low, high, ...inner};
}
export function forecastSeries(rows: ForecastRow[], parameter: ForecastParameter, unit: WindUnit, temperatureColors = false): {series: SignalSeries[]; unit: string; bars: boolean} {
  const windFactor = unit === 'kmh' ? 1.852 : unit === 'ms' ? .514444 : unit === 'mph' ? 1.15078 : 1;
  const windLabel = unit === 'kmh' ? 'km/h' : unit === 'ms' ? 'm/s' : unit === 'mph' ? 'mph' : 'kt';
  function series(id: string, label: string, color: string, value: (row: ForecastRow) => number | null, range?: (row: ForecastRow) => {low?: number; high?: number; q25?: number; q75?: number}, factor = 1): SignalSeries {
    return {id, label, color, points: rows.map(row => {
      const mean = value(row), bound = range?.(row) ?? {};
      const point: SignalPoint = {id: row.date, label: forecastDate(row.date), mean: mean === null ? null : mean * factor};
      if (parameter === 'temperature' && temperatureColors && mean !== null) point.color = ecmwfTemperatureColor(mean);
      if (parameter === 'precipitation' && row.precipitationDisplay.amountClass) {
        point.displayValue = row.precipitationDisplay.amountClass.label;
        point.detail = 'Mengenklasse, keine Unsicherheitsgrenzen; Modellwert ' + formatWeatherValue(row.amount, 'precipitation') + ' mm';
      }
      if (finite(bound.low) && finite(bound.high)) {point.low = bound.low * factor; point.high = bound.high * factor;}
      if (finite(bound.q25) && finite(bound.q75)) {point.q25 = bound.q25 * factor; point.q75 = bound.q75 * factor;}
      return point;
    })};
  }
  if (parameter === 'temperature') return {unit: '°C', bars: false, series: [
    series('max', 'Tageshöchstwert · MID', 'var(--param-temperature-max)', row => row.max, row => bounds(row.ensemble, row.ensemble?.maxLow, row.ensemble?.maxHigh, false, row.ensemble?.maxQ25, row.ensemble?.maxQ75)),
    series('min', 'Tagestiefstwert · MID', 'var(--param-temperature-min)', row => row.min, row => bounds(row.ensemble, row.ensemble?.minLow, row.ensemble?.minHigh, false, row.ensemble?.minQ25, row.ensemble?.minQ75)),
  ]};
  if (parameter === 'precipitation') return {unit: 'mm/Tag', bars: true, series: [
    series('amount', 'Niederschlagsmenge · Tagesakkumulation', 'var(--param-precipitation)', row => row.amount, row => row.precipitationBounds),
  ]};
  if (parameter === 'sunshine') return {unit: 'h/Tag', bars: true, series: [series('sun', 'Sonnenscheindauer', 'var(--param-sunshine)', row => row.sunshine === null ? null : row.sunshine / 3600)]};
  return {unit: windLabel, bars: false, series: [
    series('wind', 'Wind', 'var(--param-wind)', row => row.wind, row => bounds(row.ensemble, row.ensemble?.windLow, row.ensemble?.windHigh, true), windFactor),
    series('gust', 'Böen', 'var(--param-gust)', row => row.gust, row => bounds(row.ensemble, row.ensemble?.gustLow, row.ensemble?.gustHigh, true), windFactor),
  ]};
}
