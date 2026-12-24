import {dailyAmountLabel,dailyForecastLead,dailyRangeLabel} from './forecastHorizonPrecision';
import type {PrecipitationSpan} from './adaptivePrecipitationRanges';

export type PrecipitationTotalDisplay={kind:'range'|'single'|'unavailable';label:string;pointLabel:string;accessibleLabel:string};
const amount=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=0;

/**
 * One visible amount for a forecast day or a multi-hour window (#1147).
 * The range spans the ensemble P10–P90 and the MID point forecast, so the page never shows two
 * competing intervals. Its width follows the actual model spread; the lead time only controls
 * rounding. Single hours, measurements and rates keep their single values and never come here.
 */
export function precipitationTotalDisplay(point:unknown,span:PrecipitationSpan|undefined,lead:number):PrecipitationTotalDisplay{
 const pointLabel=dailyAmountLabel(point,'precipitation',lead),known=amount(point);
 if(!span)return {kind:known?'single':'unavailable',label:pointLabel,pointLabel,accessibleLabel:known?'Niederschlag '+pointLabel+'; Einzelwert, Modellspanne nicht verfügbar':'Niederschlagsmenge nicht verfügbar'};
 const low=known?Math.min(point,span.low):span.low,high=known?Math.max(point,span.high):span.high;
 // Below 1 mm a range would only imply precision that daily totals do not have.
 const label=high>=1?dailyRangeLabel(low,high,'precipitation',Math.max(1,lead)):known&&point>0?pointLabel:high>0?'<1 mm':'0 mm';
 return {kind:high>=1&&low<high?'range':'single',label,pointLabel,accessibleLabel:'Niederschlag '+label+(known?'; MID-Punktprognose '+pointLabel:'')+`; Spanne aus P10–P90 von ${span.members} Ensemblemitgliedern${known?' und MID-Punktprognose':''}, gerundet und nicht kalibriert; seltenere höhere Mengen bleiben möglich`};
}
export function dailyPrecipitationDisplay(date:string,timeZone:string,point:unknown,span?:PrecipitationSpan,now=Date.now()){
 return precipitationTotalDisplay(point,span,dailyForecastLead(date,timeZone,now));
}
