import {formatWeatherAmount} from './weatherValueFormat';
import {dailyAmountLabel,dailyForecastLead,dailyRangeLabel} from './forecastHorizonPrecision';
import {parseAprDistribution} from './adaptivePrecipitationRanges';
import {selectAprDisplay,type AprDisplay,type AprWindow} from './adaptivePrecipitationRanges';
import {daySkybarCalendarWindow} from './daySkybarTimeline';

export type DailyPrecipitationDisplay=AprDisplay&{caption:string;forecastLabel:string};
type Context={latitude:number;longitude:number};
/** The visible point forecast remains independent from admitted model-distribution evidence. */
export function dailyPrecipitationDisplay(date:string,location:Context|undefined,timeZone:string,bestMatch:unknown,evidence?:unknown,now=Date.now()):DailyPrecipitationDisplay{
 const display=resolveDailyPrecipitationDisplay(date,location,timeZone,bestMatch,evidence,now),lead=dailyForecastLead(date,timeZone,now);
 if(lead<1)return {...display,forecastLabel:dailyAmountLabel(bestMatch,'precipitation',lead)};
 const forecastLabel=dailyAmountLabel(bestMatch,'precipitation',lead);
 // Reuse only independently admitted distribution fields, including short-range details.
 const distribution=display.medianLabel?parseAprDistribution(evidence):null;
 if(!distribution)return {...display,forecastLabel,label:forecastLabel,accessibleLabel:forecastLabel==='–'?'Niederschlagsmenge nicht verfügbar':'Best Match '+forecastLabel+'; Modellspanne nicht verfügbar'};
 const q=distribution.quantiles,amount=(value:unknown)=>dailyAmountLabel(value,'precipitation',lead);
 const core=dailyRangeLabel(q.p25,q.p75,'precipitation',lead);
 const outerLabel=display.outerLabel?dailyRangeLabel(q.p10,q.p90,'precipitation',lead):undefined;
 const label=display.kind==='outer'?outerLabel!:display.kind==='core'?core:forecastLabel;
 const medianLabel=amount(q.p50),extremeLabel=display.extremeLabel?'Höchster zugelassener Modellmember: '+amount(distribution.memberMaximum):undefined;
 // A wet-tail threshold is an exact event definition, not a rounded forecast amount.
 const tailLabel=display.tailLabel;
 const rangeDescription=(display.kind==='outer'?'Erweiterte Modellspanne P10–P90 ':'Modell-Kernbereich P25–P75 ')+(display.kind==='outer'?outerLabel:core)+(q.p25===q.p75?'; Kernbereich fällt zusammen':'')+'; Anzeige nach außen gerundet; Median '+medianLabel+'; Best Match '+forecastLabel+(outerLabel?'; erweiterte Modellspanne '+outerLabel:'')+(tailLabel?'; '+tailLabel:'')+(extremeLabel?'; '+extremeLabel:'')+'; unkalibrierte Modellverteilung, keine garantierten Grenzen';
 return {...display,label,forecastLabel,medianLabel,outerLabel,extremeLabel,accessibleLabel:(display.kind==='single'?'Best Match '+forecastLabel+'; zusätzlich ':'')+rangeDescription};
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
