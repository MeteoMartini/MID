import {formatWeatherAmount} from './weatherValueFormat';
export {compactPrecipitationAmount} from './precipitation';

/** Presentation rounding only. A point forecast must not look like a percentile interval. */
export function formatForecastAmount(value:unknown,parameter:'precipitation'|'snowfall'='precipitation'){
 const label=formatWeatherAmount(value,parameter).replace(/,0 (mm|cm)$/,' $1');
 return typeof value==='number'&&Number.isFinite(value)&&value>=.1?'ca. '+label:label;
}

/** Compact string/SVG consumer; total water and known new snow retain their own units. */
export function formatForecastPrecipitation(point:{precipitation:unknown;snowfall?:unknown;precipitationAvailable?:boolean;precipitationComponentsAvailable?:Partial<Record<'snowfall',boolean>>},explain=false){
 const value=point.precipitationAvailable===false?undefined:point.precipitation;
 const snow=point.precipitationComponentsAvailable?.snowfall!==false&&typeof point.snowfall==='number'&&Number.isFinite(point.snowfall)&&point.snowfall>0;
 const label=formatForecastAmount(value)+(snow?' · ❄ '+formatForecastAmount(point.snowfall,'snowfall'):'');
 if(!explain)return label;
 return label+'; Punktprognose, nur für die Anzeige gerundet; keine Unsicherheitsgrenzen; Gesamtwasser '+(formatWeatherAmount(value,'precipitation')==='–'?'nicht verfügbar':formatWeatherAmount(value,'precipitation'))+(snow?' · Neuschnee '+formatWeatherAmount(point.snowfall,'snowfall'):'');
}
