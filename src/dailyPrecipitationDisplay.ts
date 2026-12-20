import {selectAprDisplay,type AprDisplay,type AprWindow} from './adaptivePrecipitationRanges';
import {formatForecastAmount} from './forecastAmountFormat';
import {daySkybarCalendarWindow} from './daySkybarTimeline';
import {formatWeatherAmount} from './weatherValueFormat';

export type DailyPrecipitationDisplay=AprDisplay&{caption:string;forecastLabel:string};
type Context={latitude:number;longitude:number};
/** The visible point forecast remains independent from admitted model-distribution evidence. */
export function dailyPrecipitationDisplay(date:string,location:Context|undefined,timeZone:string,bestMatch:unknown,evidence?:unknown,now=Date.now()):DailyPrecipitationDisplay{
 return {...resolveDailyPrecipitationDisplay(date,location,timeZone,bestMatch,evidence,now),forecastLabel:formatForecastAmount(bestMatch)};
}
/** Display policy only. The horizon selects existing quantiles, never generates them. */
function resolveDailyPrecipitationDisplay(date:string,location:Context|undefined,timeZone:string,bestMatch:unknown,evidence?:unknown,now=Date.now()):AprDisplay&{caption:string}{
 const pointLabel=formatWeatherAmount(bestMatch,'precipitation');
 const fallback={kind:pointLabel==='–'?'unavailable' as const:'single' as const,label:pointLabel,pointLabel,caption:pointLabel==='–'?'Keine Daten':'Best Match',accessibleLabel:pointLabel==='–'?'Niederschlagsmenge nicht verfügbar':'Best Match '+pointLabel+'; Modellspanne nicht verfügbar'};
 const calendar=Date.parse(date+'T12:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(calendar)||new Date(calendar).toISOString().slice(0,10)!==date)return fallback;
 const window=daySkybarCalendarWindow(date,timeZone);
 if(!window||!Number.isFinite(now)||!location||!Number.isFinite(location.latitude)||!Number.isFinite(location.longitude)||Math.abs(location.latitude)>90||Math.abs(location.longitude)>180)return fallback;
 const expected:AprWindow={...window,parameter:'total-water',unit:'mm',timeZone,locationKey:`${location.latitude},${location.longitude}`};
 const leadHours=(window.startEpoch-now)/3_600_000;
 // Longer horizons require separately qualified weekly/seasonal products.
 if(leadHours>14*24)return fallback;
 const display=selectAprDisplay(expected,bestMatch,evidence,leadHours>7*24,now);
 if(display.kind!=='core'&&display.kind!=='outer')return {...display,caption:fallback.caption};
 if(leadHours<=24&&pointLabel!=='–')return {...display,kind:'single',label:pointLabel,caption:'Best Match',accessibleLabel:'Best Match '+pointLabel+'; zusätzlich '+display.accessibleLabel};
 return {...display,caption:display.kind==='outer'?'Modellspanne P10–P90':'Kernbereich P25–P75'};
}
