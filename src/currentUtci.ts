import {analysedCloudOktas} from './currentConditions';
import {explicitIsoInstant} from './explicitIsoInstant';
import {stationCalendarDateValid} from './stationFieldEvidence';
import {utciFromHour,vaporPressureKpa} from './utci';
import type {Station} from './weather';

/** Raw selected Current fields. Never pass Number(raw) for wind, cloud or UVI. */
export type CurrentUtciInput={
 temperatureC:unknown;
 humidityPercent:unknown;
 windSpeed:unknown;
 windUnit:unknown;
 cloudPercent:unknown;
 cloudIsObserved:boolean;
 uvIndex:unknown;
 isDay:unknown;
 elevationM:unknown;
 currentEpochMs:unknown;
 /** At least one exposed validity time for each of temperature, RH, wind and cloud. */
 fieldEpochsMs:readonly unknown[]|null;
};

const MAX_FIELD_SKEW_MS=30*60*1000;
function finite(value:unknown):value is number{return typeof value==='number'&&Number.isFinite(value)}
function within(value:unknown,min:number,max:number):value is number{return finite(value)&&value>=min&&value<=max}

/** Admit the original provider timestamp before the existing offset-aware parser. */
export function currentUtciProviderTimeValid(value:unknown):value is string{
 return typeof value==='string'&&value===value.trim()&&
  /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:[zZ]|[+-](?:[01]\d|2[0-3]):?[0-5]\d)?$/.test(value)&&
  stationCalendarDateValid(value);
}

type CurrentUtciField='temperature'|'humidity'|'windSpeed'|'cloudCover';
const CURRENT_UTCI_FIELDS:CurrentUtciField[]=['temperature','humidity','windSpeed','cloudCover'];
function stationEpoch(value:unknown):number|undefined{
 const epoch=typeof value==='string'&&stationCalendarDateValid(value)?explicitIsoInstant(value):undefined;
 return finite(epoch)?epoch:undefined;
}
/**
 * Check every exposed source time, not just the first (weight-sorted) row.
 * These bounded display lists do not constitute a complete contributor ledger.
 * A generic station timestamp is only a fallback when field evidence is absent.
 */
export function currentUtciFieldEpochs(station:Station|null,selected:Record<CurrentUtciField,boolean>,modelEpoch:unknown):number[]|null{
 const epochs:number[]=[];
 for(const field of CURRENT_UTCI_FIELDS){
  if(!selected[field]){if(!finite(modelEpoch))return null;epochs.push(modelEpoch);continue}
  const rows=station?.fieldSources?.[field],observedAt=station?.fieldObservedAt?.[field];
  if(rows!==undefined&&!Array.isArray(rows))return null;
  const rawTimes:unknown[]=rows?.length?rows.map(row=>row?.observedAt):[observedAt!==undefined?observedAt:station?.timestamp];
  if(rows?.length&&observedAt!==undefined)rawTimes.push(observedAt);
  for(const raw of rawTimes){const epoch=stationEpoch(raw);if(epoch===undefined)return null;epochs.push(epoch)}
 }
 return epochs;
}

/**
 * Current-only admission around the unchanged UTCI implementation. The 30-minute
 * field-coherence policy follows Current moisture reconciliation; it is a MID
 * admission policy, not a UTCI standard or permission to interpolate inputs.
 * UVI and day/night belong to currentEpochMs in the same provider response.
 * Known calm uses the existing 0.5 m/s reference floor; unknown wind never does.
 * Elevation bounds follow MID's supported surface-weather location domain.
 */
export function utciFromCurrentState(input:CurrentUtciInput){
 if(!within(input.temperatureC,-50,50)||!within(input.humidityPercent,0,100)||
    !within(input.windSpeed,0,Infinity)||(input.windUnit!=='kt'&&input.windUnit!=='kmh')||
    !within(input.cloudPercent,0,100)||typeof input.cloudIsObserved!=='boolean'||
    !within(input.uvIndex,0,Infinity)||(input.isDay!==0&&input.isDay!==1)||
    !within(input.elevationM,-500,9000))return null;
 if(!Array.isArray(input.fieldEpochsMs)||input.fieldEpochsMs.length<4)return null;
 const epochs=[input.currentEpochMs,...input.fieldEpochsMs];
 if(!epochs.every(finite)||Math.max(...epochs)-Math.min(...epochs)>MAX_FIELD_SKEW_MS)return null;
 const actualWindMs=input.windUnit==='kt'?input.windSpeed*1852/3600:input.windSpeed/3.6;
 if(actualWindMs>17||vaporPressureKpa(input.temperatureC,input.humidityPercent)>5)return null;
 const cloudOktas=input.cloudIsObserved?analysedCloudOktas(input.cloudPercent):Math.round(input.cloudPercent/12.5);
 const result=utciFromHour(input.temperatureC,Math.max(.5,actualWindMs),input.humidityPercent,
   cloudOktas,input.uvIndex,input.isDay===1,input.elevationM);
 if(!result||result.tmrt-input.temperatureC< -30||result.tmrt-input.temperatureC>70)return null;
 return{...result,method:'estimated-radiation' as const,windFloorApplied:actualWindMs<.5};
}
