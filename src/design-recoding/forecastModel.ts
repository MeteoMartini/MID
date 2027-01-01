import {dailyAmountLabel,dailyWindLabel,dailyForecastLead} from '../forecastHorizonPrecision';
import type {Day, EnsembleDay, Hour, WindUnit} from '../weather';
import {dayWeatherCharacter, dailyPrecipitationProbabilityTitle} from '../weather';
import {dayPeriodHoursForDate,followingNightHoursForDate} from '../forecastPeriods';
import {periodWeatherVisual} from '../periodWeatherVisual';
import {formatWeatherValue} from '../weatherValueFormat';
import {sunshineWholeHoursLabel} from '../sunshineDuration';
import {dailyPrecipitationDisplay} from '../dailyPrecipitationDisplay';

export type ForecastParameter = 'temperature' | 'precipitation' | 'probability' | 'wind' | 'sunshine';
export type ForecastHorizon = 7 | 14;
export type Experience = 'premium' | 'pro';
export const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const nonnegative = (value: unknown) => finite(value) && value >= 0 ? value : null;
const temperature = (value: unknown) => finite(value) ? value : null;
export function forecastDate(date: string, long = false) {
  return new Intl.DateTimeFormat('de-DE', {weekday: long ? 'long' : 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC'}).format(new Date(date + 'T12:00:00Z'));
}
/** A presentation projection of finalized canonical values; no fusion, smoothing or requests. */
export type ForecastContext = {location?: {latitude: number; longitude: number}; timeZone: string; now?: number};
export function forecastRows(days: Day[], ensemble: EnsembleDay[], hours: Hour[], horizon: ForecastHorizon, unit: WindUnit, context: ForecastContext = {timeZone: 'UTC'}) {
  const byDate = new Map(ensemble.map(day => [day.date, day]));
  return days.slice(0, horizon).map(day => {
    const lead=dailyForecastLead(day.date,context.timeZone,context.now);
    const e = byDate.get(day.date), character = Number.isFinite(day.code) ? dayWeatherCharacter(day, dayPeriodHoursForDate(day.date, hours)) : {code:NaN,label:'Wetterlage offen',secondary:'',cloudOktas:NaN,precipitationDominant:false};
    const amount = day.precipitationAvailable === false ? null : nonnegative(day.precipitation);
    const precipitationDisplay = dailyPrecipitationDisplay(day.date, context.timeZone, amount, e?.precipitationRange, context.now);
    const probability = day.probabilityAvailable !== false && finite(day.probability) && day.probability >= 0 && day.probability <= 100 ? day.probability : null;
    return {
      date: day.date, lead, character, day, ensemble: e,
      basisLabel: day.weatherSourceId === 'ensemble-fallback' ? 'Ensemble-Mittel (MID-Punktprognose fehlt)' : 'MID-Punktprognose',
      dayVisual: periodWeatherVisual(dayPeriodHoursForDate(day.date,hours),true,character.code,character.label,{preferFallbackCode:true}),
      nightVisual: periodWeatherVisual(followingNightHoursForDate(day.date,hours),false,character.code,character.label),
      min: temperature(day.min), max: temperature(day.max), amount, probability, precipitationDisplay,
      wind: nonnegative(day.wind), gust: nonnegative(day.gust), sunshine: nonnegative(day.sunshineDuration), snowfall:nonnegative(day.snowfall),
      labels: {
        min: formatWeatherValue(day.min, 'temperature', 'overview') + ' °C',
        max: formatWeatherValue(day.max, 'temperature', 'overview') + ' °C',
        amount: precipitationDisplay.label,
        snowfall:dailyAmountLabel(nonnegative(day.snowfall),'snowfall',lead),
        probability: probability === null ? '–' : formatWeatherValue(probability, 'percent') + '\u00a0%',
        probabilityDescription: dailyPrecipitationProbabilityTitle(day, hours.filter(hour => hour.time.startsWith(day.date))),
        wind: dailyWindLabel(nonnegative(day.wind),unit,lead),
        gust: dailyWindLabel(nonnegative(day.gust),unit,lead),
        sunshine: sunshineWholeHoursLabel(nonnegative(day.sunshineDuration)),
      },
    };
  });
}
export type ForecastRow = ReturnType<typeof forecastRows>[number];
