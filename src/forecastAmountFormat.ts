import {formatWeatherAmount} from './weatherValueFormat';
export {compactPrecipitationAmount} from './precipitation';

import {aprAmountClass} from './adaptivePrecipitationRanges';
/** Prognostic interval amounts only. Measurements, rates and climate retain their own formatters. */
export function forecastAmountClass(value:unknown,parameter:'precipitation'|'snowfall'='precipitation'){
 return aprAmountClass(value,parameter==='snowfall'?'snowfall':'total-water');
}
export function formatForecastAmount(value:unknown,parameter:'precipitation'|'snowfall'='precipitation'){
 return forecastAmountClass(value,parameter)?.label??'–';
}

/** Compact string/SVG consumer of the same unrounded, phase-preserving classes. */
export function formatForecastPrecipitation(point:{precipitation:unknown;snowfall?:unknown;precipitationAvailable?:boolean;precipitationComponentsAvailable?:Partial<Record<'snowfall',boolean>>},explain=false){
 const value=point.precipitationAvailable===false?undefined:point.precipitation;
 const snow=point.precipitationComponentsAvailable?.snowfall!==false&&typeof point.snowfall==='number'&&Number.isFinite(point.snowfall)&&point.snowfall>0;
 const label=formatForecastAmount(value)+(snow?' · ❄ '+formatForecastAmount(point.snowfall,'snowfall'):'');
 if(!explain)return label;
 const model=forecastAmountClass(value)?formatWeatherAmount(value,'precipitation'):'Gesamtwasser nicht verfügbar';
 return label+'; Mengenklasse, keine Unsicherheitsgrenzen; Modellwert '+model+(snow?' · Neuschnee '+formatWeatherAmount(point.snowfall,'snowfall'):'');
}
