import {CloudLightning,CloudRain,Snowflake,Sun,Thermometer,Wind} from 'lucide-react';
import {ForecastWindowAmount} from './ForecastAmountValue';
import {WeatherPictogram} from './WeatherPictogram';
import {EventFeasibilityDot} from './EventFeasibilityDot';
import {plannerStyles as s} from './design-recoding/Planner';
import {eventPrecipitationProbability} from './eventRecommendationPolicy';
import {formatDecimal,formatUvi} from './format';
import {label,wind,type WindUnit} from './weather';
import type {EventPlan,EventSummary} from './eventCenter';

const present=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value);
/** Missing values never become zero and never carry a unit. */
export function eventValueWithUnit(value:unknown,unit:string,digits=0){return present(value)?`${formatDecimal(value,digits,digits)}${unit}`:'nicht verfügbar'}

export function EventSummaryPrecipitationIcon({summary,size=14}:{summary:EventSummary;size?:number}){const text=`${summary.precipitationTypeLabel||''} ${summary.weatherLabel||''}`.toLocaleLowerCase('de-DE'),code=Number(summary.weatherCode);if(/gewitter/.test(text)||[95,96,97,98,99].includes(code))return <CloudLightning size={size}/>;if(/schnee|graupel|hagel|eisnadeln|eiskörner/.test(text)||[71,73,75,76,77,78,79,85,86,87,88,89,90,93,94].includes(code))return <Snowflake size={size}/>;return <CloudRain size={size}/>}

/** Weather of a saved event with its central assessment as an overlay.
 * Without a valid code there is no symbol: code 0 would read as clear sky. */
export function EventWeatherIcon({plan}:{plan:EventPlan|null|undefined}){
 const summary=plan?.summary,code=summary?.weatherCode;
 return <span className={s.visual}>{summary&&present(code)?<WeatherPictogram code={code} intensity={summary.weatherIntensity} phenomenon={summary.weatherPhenomenon} day={summary.isDay!==false} title={summary.weatherLabel||label(code)}/>:<span className={s.missing} role="img" aria-label={summary?'Wetterlage nicht verfügbar':'Noch keine Wetteranalyse'}>–</span>}<EventFeasibilityDot plan={plan}/></span>;
}

/** Key figures of a saved event, identical in the planner overview and the bell. */
export function EventSummaryValues({plan,unit}:{plan:EventPlan|null|undefined;unit:WindUnit}){
 const summary=plan?.summary;
 if(!summary)return <span className={s.keys} data-empty="">Noch keine Wetteranalyse</span>;
 return <span className={s.keys} aria-label="Meteorologische Eckdaten">
  <span title="Temperatur"><Thermometer size={14} aria-hidden="true"/>{eventValueWithUnit(summary.temperatureAvg,' °C')}</span>
  <span title={summary.precipitationTypeLabel||'Niederschlag'}><EventSummaryPrecipitationIcon summary={summary}/>{eventValueWithUnit(eventPrecipitationProbability(summary),' %')} · <ForecastWindowAmount value={summary.precipitationTotal} range={summary.precipitationRange} hours={summary.hours}/></span>
  <span title="Wind · Böen"><Wind size={14} aria-hidden="true"/>{wind(summary.windMax??Number.NaN,unit)} · G {wind(summary.gustMax??Number.NaN,unit)}</span>
  {present(summary.uvMax)?<span title="Maximaler UV-Index"><Sun size={14} aria-hidden="true"/>UVI {formatUvi(summary.uvMax)}</span>:null}
 </span>;
}
