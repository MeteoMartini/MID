import type {Hour} from './weather';
import {reconcileCurrentMoisture,dwdHumidityFromDewPoint} from './currentMoistureConsistency';
import {utciFromOutdoorState} from './utci';

/** A thermal forecast adjustment carries existing vapor pressure, up to saturation.
 * It does not change raw evidence, precipitation phase or the model's target height.
 * DWD Band Tech 6.3 supplies the shared water-referenced Magnus functions.
 */
export function forecastTemperatureMoisture(hour:Hour,temperature:number){
 // Reuse the existing coherence boundary: a finite Td alone does not qualify
 // vapor pressure when the original T/RH pair materially contradicts it.
 const original=reconcileCurrentMoisture({temperature:hour.temperature,dewPoint:hour.dewPoint,relativeHumidity:hour.humidity}),originalDew=original.dewPoint;
 const dewPoint=originalDew===undefined?Number.NaN:Math.min(temperature,originalDew);
 const humidity=Number.isFinite(dewPoint)?dwdHumidityFromDewPoint(temperature,dewPoint)??Number.NaN:original.relativeHumidity===0?0:Number.NaN;
 return{dewPoint,humidity};
}

export function adjustForecastTemperature(hour:Hour,temperature:number):Hour{
 if(!Number.isFinite(hour.temperature)||!Number.isFinite(temperature)||temperature===hour.temperature)return hour;
 const {dewPoint,humidity}=forecastTemperatureMoisture(hour,temperature);
 const next:Hour={...hour,temperature,dewPoint,humidity,apparent:Number.isFinite(hour.apparent)?hour.apparent+temperature-hour.temperature:Number.NaN};
 const utci=utciFromOutdoorState({temperatureC:temperature,humidityPercent:humidity,windKnots:hour.wind,cloudPercent:hour.cloud,uvIndex:hour.thermalUv??hour.uvIndex,isDay:hour.isDay,elevationM:hour.elevation??0});
 if(utci)return{...next,apparent:utci.utci,apparentKind:'utci'};
 return hour.apparentKind==='utci'?{...next,apparent:Number.NaN,apparentKind:undefined}:next;
}
