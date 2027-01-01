export const SUNSHINE_QUARTER_HOUR_SECONDS=15*60;
export const SUNSHINE_HOUR_SECONDS=60*60;

export type SunshineDurationSource='minutely_15'|'hourly'|'daily-fallback'|'missing';
export type SunshineDurationQuality='consistent'|'deviating'|'fallback'|'missing';
export type SunshineDurationDiagnostic={
 valueSeconds:number|null;
 source:SunshineDurationSource;
 quality:SunshineDurationQuality;
 daylightSeconds:number;
 hourlySamples:number;
 expectedHourlySamples:number;
 dailyReferenceSeconds:number|null;
 deviationSeconds:number|null;
};

export type SunshineDurationConsistencyReason='night'|'fog'|'opaque-low-cloud'|'stratiform-precipitation';
export type SunshineDurationConsistencyInput={
 valueSeconds:unknown;
 intervalSeconds?:number;
 daylightSeconds?:number;
 isDay?:boolean;
 weatherCode?:unknown;
 precipitation?:unknown;
 rain?:unknown;
 showers?:unknown;
 snowfall?:unknown;
 precipitationProbability?:unknown;
 cloudCover?:unknown;
 lowCloudCover?:unknown;
};
export type SunshineDurationConsistency={
 valueSeconds:number|null;
 rawSeconds:number|null;
 capSeconds:number;
 adjusted:boolean;
 reason?:SunshineDurationConsistencyReason;
};

const sunshineHoursFormatter=new Intl.NumberFormat('de-DE',{minimumFractionDigits:0,maximumFractionDigits:1});

/** Anders als Number(null) behandelt der Sunshine-Contract fehlende Providerwerte nie als meteorologische Null. */
export function finiteSunshineSeconds(value:unknown):number|null{
 if(typeof value==='number')return Number.isFinite(value)?value:null;
 // Allow existing decimal/exponent provider strings, never JS coercion of nonnumeric values.
 if(typeof value!=='string'||!/^(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)$/.test(value.trim()))return null;
 const number=Number(value);return Number.isFinite(number)?number:null;
}

export function boundedSunshineSeconds(value:unknown,maximumSeconds:number):number|null{
 const number=finiteSunshineSeconds(value),cap=Math.max(0,Number(maximumSeconds)||0);
 return number===null?null:Math.min(cap,Math.max(0,number));
}

const STRATIFORM_PRECIPITATION_CODES=new Set([51,53,55,56,57,61,63,65,66,67,68,69,71,73,75,77]);
const SHOWERY_PRECIPITATION_CODES=new Set([80,81,82,83,84,85,86,95,96,97,99]);

/**
 * Letzte appweite Plausibilisierung eines zeitlich aufgelösten Sonnenscheinwerts.
 *
 * Niederschlagswahrscheinlichkeit ist ausdrücklich keine Niederschlagsdauer und
 * begrenzt Sonnenschein deshalb niemals allein. Gekappt werden nur harte
 * Widersprüche: Nacht sowie mehrfach gestützte Nebel-, geschlossene tiefe
 * Bewölkungs- oder stratiforme Niederschlagslagen. Schauer und Gewitter bleiben
 * ausgenommen, weil heller Sonnenschein während eines Schauers möglich ist.
 */
export function reconcileSunshineDuration(input:SunshineDurationConsistencyInput):SunshineDurationConsistency{
 const intervalSeconds=Math.max(60,Number(input.intervalSeconds)||SUNSHINE_HOUR_SECONDS),rawSeconds=boundedSunshineSeconds(input.valueSeconds,intervalSeconds),explicitDaylight=finiteSunshineSeconds(input.daylightSeconds),solarCap=explicitDaylight===null?(input.isDay===false?0:intervalSeconds):Math.max(0,Math.min(intervalSeconds,explicitDaylight));
 if(rawSeconds===null)return{valueSeconds:null,rawSeconds:null,capSeconds:solarCap,adjusted:false};
 const finish=(capSeconds:number,reason?:SunshineDurationConsistencyReason):SunshineDurationConsistency=>{const cap=Math.max(0,Math.min(intervalSeconds,capSeconds)),valueSeconds=Math.min(rawSeconds,cap);return{valueSeconds,rawSeconds,capSeconds:cap,adjusted:valueSeconds<rawSeconds-.5,reason:valueSeconds<rawSeconds-.5?reason:undefined}};
 if(solarCap<=0)return finish(0,'night');
 const code=Math.round(Number(input.weatherCode)),cloud=finiteSunshineSeconds(input.cloudCover),lowCloud=finiteSunshineSeconds(input.lowCloudCover),probability=finiteSunshineSeconds(input.precipitationProbability),precipitation=Math.max(0,Number(input.precipitation)||0),rain=Math.max(0,Number(input.rain)||0),showers=Math.max(0,Number(input.showers)||0),snowfall=Math.max(0,Number(input.snowfall)||0),wetAmount=Math.max(precipitation,rain+showers,snowfall),showery=SHOWERY_PRECIPITATION_CODES.has(code)||showers>=Math.max(.05,rain*.65);
 const fog=[45,48].includes(code)&&(Number(cloud)>=82||Number(lowCloud)>=72);
 if(fog)return finish(solarCap/12,'fog');
 const opaqueLowCloud=(code===3&&Number(cloud)>=88)||(Number(cloud)>=96&&Number(lowCloud)>=88);
 if(opaqueLowCloud)return finish(solarCap/12,'opaque-low-cloud');
 const probabilitySupportsWetSignal=probability===null||probability>=30,skySupportsStratiform=Number(cloud)>=75||Number(lowCloud)>=65||wetAmount>=.3;
 if(!showery&&STRATIFORM_PRECIPITATION_CODES.has(code)&&wetAmount>=.05&&probabilitySupportsWetSignal&&skySupportsStratiform){
  const strongOrOpaque=wetAmount>=1||Number(cloud)>=95||Number(lowCloud)>=90||[55,57,65,67,69,75].includes(code);
  return finish(solarCap/(strongOrOpaque?12:6),'stratiform-precipitation');
 }
 return finish(solarCap);
}

export function coherentSunshineDurationSeconds(input:SunshineDurationConsistencyInput){return reconcileSunshineDuration(input).valueSeconds}

/** Local stamps carry their date: 00:00 to 00:00 is 24 h in polar day (next date) and 0 h in polar night (same date). */
export function daylightSecondsFromLocalTimes(sunrise?:string|null,sunset?:string|null,fallbackSeconds=12*SUNSHINE_HOUR_SECONDS){
 const seconds=(value?:string|null)=>/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(value??''))?Date.parse(String(value).slice(0,19).padEnd(19,':00')+'Z')/1000:Number.NaN,duration=seconds(sunset)-seconds(sunrise),day=24*SUNSHINE_HOUR_SECONDS;
 if(Number.isFinite(duration)&&Math.abs(duration)<=day)return duration<0?duration+day:duration;
 return Number.isFinite(fallbackSeconds)?Math.max(0,fallbackSeconds):12*SUNSHINE_HOUR_SECONDS;
}

/** End-stamped native quarters must tile (hourEnd - 1 h, hourEnd] exactly.
 * Duplicate, missing or off-grid endpoints cannot replace a known hourly sum. */
export function sunshineQuarterValuesForHour(hourEnd:number,samples:readonly {epoch:number;value:unknown}[]):unknown[]{
 if(!Number.isFinite(hourEnd))return[];
 const quarterMs=SUNSHINE_QUARTER_HOUR_SECONDS*1000,start=hourEnd-SUNSHINE_HOUR_SECONDS*1000;
 const selected=samples.filter(sample=>Number.isFinite(sample.epoch)&&sample.epoch>start&&sample.epoch<=hourEnd).sort((a,b)=>a.epoch-b.epoch);
 if(selected.length!==4||selected.some((sample,index)=>sample.epoch!==start+(index+1)*quarterMs))return[];
 return selected.map(sample=>sample.value);
}

/** Vier vollständige 15-Minuten-Werte haben Vorrang vor dem Stundenfeld; jeder Einzelwert bleibt auf 900 s begrenzt. */
export function canonicalSunshineHourSeconds(hourValue:unknown,quarterValues:unknown[]=[]):number|null{
 if(quarterValues.length===4){
  const quarters=quarterValues.map(value=>boundedSunshineSeconds(value,SUNSHINE_QUARTER_HOUR_SECONDS)).filter((value):value is number=>value!==null);
  if(quarters.length===4)return Math.min(SUNSHINE_HOUR_SECONDS,quarters.reduce((sum,value)=>sum+value,0));
 }
 return boundedSunshineSeconds(hourValue,SUNSHINE_HOUR_SECONDS);
}

export function canonicalSunshineDaySeconds(options:{hourValues:unknown[];dailyValue?:unknown;daylightSeconds:number;minimumExpectedHours?:number}):SunshineDurationDiagnostic{
 const daylightSeconds=Math.max(0,Number(options.daylightSeconds)||0),expectedHourlySamples=options.hourValues.length,hourly=options.hourValues.map(value=>boundedSunshineSeconds(value,SUNSHINE_HOUR_SECONDS)),validHourly=hourly.filter((value):value is number=>value!==null),minimumExpectedHours=Math.max(1,Math.round(options.minimumExpectedHours??18)),completeHourlyDay=expectedHourlySamples>=minimumExpectedHours&&validHourly.length===expectedHourlySamples,dailyReferenceSeconds=boundedSunshineSeconds(options.dailyValue,daylightSeconds),hourlySeconds=completeHourlyDay?Math.min(daylightSeconds,validHourly.reduce((sum,value)=>sum+value,0)):null,deviationSeconds=hourlySeconds!==null&&dailyReferenceSeconds!==null?hourlySeconds-dailyReferenceSeconds:null;
 if(hourlySeconds!==null){const tolerance=Math.max(30*60,daylightSeconds*.12),quality:SunshineDurationQuality=deviationSeconds!==null&&Math.abs(deviationSeconds)>tolerance?'deviating':'consistent';return{valueSeconds:hourlySeconds,source:'hourly',quality,daylightSeconds,hourlySamples:validHourly.length,expectedHourlySamples,dailyReferenceSeconds,deviationSeconds}}
 if(dailyReferenceSeconds!==null)return{valueSeconds:dailyReferenceSeconds,source:'daily-fallback',quality:'fallback',daylightSeconds,hourlySamples:validHourly.length,expectedHourlySamples,dailyReferenceSeconds,deviationSeconds:null};
 return{valueSeconds:null,source:'missing',quality:'missing',daylightSeconds,hourlySamples:validHourly.length,expectedHourlySamples,dailyReferenceSeconds:null,deviationSeconds:null};
}

export function sunshineMinutesValue(seconds:unknown,maximumMinutes=60){
 const cap=Math.max(0,Math.round(Number(maximumMinutes)||0)),value=boundedSunshineSeconds(seconds,cap*60);return value===null?'–':String(Math.max(0,Math.min(cap,Math.round(value/60))));
}
export function sunshineMinutesLabel(seconds:unknown,maximumMinutes=60){const value=sunshineMinutesValue(seconds,maximumMinutes);return value==='–'?value:`${value} min`}
export function sunshineHoursValue(seconds:unknown){const value=finiteSunshineSeconds(seconds);return value===null?'–':sunshineHoursFormatter.format(Math.max(0,value)/SUNSHINE_HOUR_SECONDS)}
export function sunshineHoursLabel(seconds:unknown){const value=sunshineHoursValue(seconds);return value==='–'?value:`${value} h`}
export function sunshineWholeHoursValue(seconds:unknown){const value=finiteSunshineSeconds(seconds);return value===null?'–':String(Math.max(0,Math.round(value/SUNSHINE_HOUR_SECONDS)))}
export function sunshineWholeHoursLabel(seconds:unknown){const value=sunshineWholeHoursValue(seconds);return value==='–'?value:`${value} h`}

/** Model sunshine belongs to its original sky state. Local sky changes invalidate it,
 * rather than inventing observed sunshine from a cloud complement. One okta is
 * the tolerance; untouched model durations remain independent of cloud cover. */
export function sunshineAfterSkyCorrection(value:unknown,modelCloud:unknown,finalCloud:unknown){
 const original=finiteSunshineSeconds(modelCloud),corrected=finiteSunshineSeconds(finalCloud);
 return original!==null&&corrected!==null&&Math.abs(original-corrected)>=12.5?null:finiteSunshineSeconds(value);
}
