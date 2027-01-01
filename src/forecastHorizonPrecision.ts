import {daySkybarCalendarWindow} from './daySkybarTimeline';
import {formatForecastAmount} from './forecastAmountFormat';
import {aprRangeLabel} from './adaptivePrecipitationRanges';
import {wind,type WindUnit} from './weather';

/** Display policy, not an uncertainty model. Unknown lead uses conservative daily precision. */
export function dailyForecastLead(date:string,timeZone:string,now=Date.now()){
 const parsed=Date.parse(date+'T00:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed)||new Date(parsed).toISOString().slice(0,10)!==date)return Infinity;
 const window=daySkybarCalendarWindow(date,timeZone);
 if(!window||!Number.isFinite(now))return Infinity;
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const part=(type:string)=>parts.find(p=>p.type===type)?.value;
 const today=Date.UTC(Number(part('year')),Number(part('month'))-1,Number(part('day')));
 return Math.max(0,(Date.parse(date+'T00:00:00Z')-today)/86400000);
}
const valid=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=0;
export function dailyAmountLabel(value:unknown,parameter:'precipitation'|'snowfall',lead:number){
 if(!valid(value))return '–';
 if(lead<1)return formatForecastAmount(value,parameter);
 const unit=parameter==='snowfall'?'cm':'mm';
 if(value===0)return '0 '+unit;
 if(value<1)return '<1 '+unit;
 const step=lead>=7&&value>=5?5:1;
 return Math.max(step,Math.round(value/step)*step)+' '+unit;
}
/** Whole units through day ten: differences below 5 kt are verified there. See MID_WIND_RESOLUTION_2026_12_25.md. */
export const WHOLE_WIND_UNIT_DAYS=10;
export function dailyWindLabel(knots:unknown,unit:WindUnit,lead:number){
 if(!valid(knots))return '–';
 if(lead<WHOLE_WIND_UNIT_DAYS)return wind(knots,unit);
 const factor=unit==='kmh'?1.852:unit==='ms'?.514444:unit==='mph'?1.15078:1;
 const suffix=unit==='kmh'?'km/h':unit==='ms'?'m/s':unit==='mph'?'mph':'kt';
 const value=knots*factor,step=unit==='kmh'?10:unit==='ms'?2:5;
 return value===0?'0 '+suffix:value<step?'<'+step+' '+suffix:Math.round(value/step)*step+' '+suffix;
}
/** Actual range endpoints are rounded outwards; never manufactured from a point. */
export function dailyRangeLabel(low:unknown,high:unknown,parameter:'precipitation'|'snowfall'|'wind',lead:number,unit:WindUnit='kn'){
 if(!valid(low)||!valid(high)||low>high)return '–';
 if(lead<1){
  if(parameter!=='wind')return aprRangeLabel(low,high,parameter==='snowfall'?'snowfall':'total-water')??'–';
  const first=wind(low,unit),last=wind(high,unit);
  return first===last?first:first+' bis '+last;
 }
 // A collapsed native distribution never becomes a display-created interval.
 if(low===high)return parameter==='wind'?dailyWindLabel(low,unit,lead):dailyAmountLabel(low,parameter,lead);
 const factor=parameter==='wind'?(unit==='kmh'?1.852:unit==='ms'?.514444:unit==='mph'?1.15078:1):1;
 const a=low*factor,b=high*factor;
 const step=parameter==='wind'?lead<WHOLE_WIND_UNIT_DAYS?1:(unit==='kmh'?10:unit==='ms'?2:5):lead>=7&&b>=5?5:1;
 const suffix=parameter==='wind'?(unit==='kmh'?'km/h':unit==='ms'?'m/s':unit==='mph'?'mph':'kt'):parameter==='snowfall'?'cm':'mm';
 if(b===0)return '0 '+suffix;
 if(b<step)return '<'+step+' '+suffix;
 return Math.floor(a/step)*step+'–'+Math.ceil(b/step)*step+' '+suffix;
}
