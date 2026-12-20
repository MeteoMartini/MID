export {compactPrecipitationAmount} from './precipitation';

import {aprAmountClass} from './adaptivePrecipitationRanges';
/** Prognostic interval amounts only. Measurements, rates and climate retain their own formatters. */
export function forecastAmountClass(value:unknown,parameter:'precipitation'|'snowfall'='precipitation'){
 return aprAmountClass(value,parameter==='snowfall'?'snowfall':'total-water');
}
export function formatForecastAmount(value:unknown,parameter:'precipitation'|'snowfall'='precipitation'){
 return forecastAmountClass(value,parameter)?.label??'–';
}
