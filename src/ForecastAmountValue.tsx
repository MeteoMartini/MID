import {formatForecastAmount} from './forecastAmountFormat';
import {formatWeatherAmount} from './weatherValueFormat';
import {precipitationTotalDisplay} from './dailyPrecipitationDisplay';
import type {PrecipitationSpan} from './adaptivePrecipitationRanges';
/** Same point forecast for DOM and visible exports; native numeric amounts never change. */
export function ForecastAmountValue({value,parameter='precipitation'}:{value:unknown;parameter?:'precipitation'|'snowfall'}){
 const label=formatForecastAmount(value,parameter),description=label==='–'?'Prognosemenge nicht verfügbar':(parameter==='snowfall'?'Neuschnee':'Niederschlag (Wasseräquivalent)')+': '+label+'; Punktprognose, nur für die Anzeige gerundet; keine Unsicherheitsgrenzen; Modellwert '+formatWeatherAmount(value,parameter);
 return <span data-mid-forecast-amount={parameter} title={description} aria-label={description}>{label}</span>;
}

/** Multi-hour window total. A window of one or two hours stays a single value. */
export function ForecastWindowAmount({value,range,hours}:{value:unknown;range?:PrecipitationSpan;hours:number}){
 if(!range||hours<3)return <ForecastAmountValue value={value}/>;
 const display=precipitationTotalDisplay(value,range,1);
 return <span data-mid-forecast-amount="precipitation" title={display.accessibleLabel} aria-label={display.accessibleLabel}>{display.label}</span>;
}

/** Total water and new snow remain distinct native units; a missing phase is never zero. */
export function ForecastPrecipitationValue({precipitation,snowfall,precipitationAvailable}:{precipitation:unknown;snowfall?:unknown;precipitationAvailable?:boolean}){
 const snow=typeof snowfall==='number'&&Number.isFinite(snowfall)&&snowfall>0;
 return <><ForecastAmountValue value={precipitationAvailable===false?undefined:precipitation}/>{snow&&<> · ❄ <ForecastAmountValue value={snowfall} parameter="snowfall"/></>}</>;
}
