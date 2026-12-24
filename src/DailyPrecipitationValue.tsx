import {dailyAmountLabel,dailyForecastLead} from './forecastHorizonPrecision';
import {dailyPrecipitationDisplay} from './dailyPrecipitationDisplay';
import type {PrecipitationSpan} from './adaptivePrecipitationRanges';
import type {ReactNode} from 'react';

/** Shared app/widget daily total. A model mean without admitted members never becomes a range. */
export function DailyPrecipitationValue({date,timeZone,point,snowfall,evidence,fallbackAmount,fallbackLabel,now,children,probabilityLabel,compact=false}:{date:string;timeZone:string;point:unknown;snowfall?:unknown;evidence?:PrecipitationSpan;fallbackAmount?:unknown;fallbackLabel?:string;now?:number;children?:ReactNode;probabilityLabel?:string;compact?:boolean}){
 const lead=dailyForecastLead(date,timeZone,now),display=dailyPrecipitationDisplay(date,timeZone,point,evidence,now);
 const snowLabel=typeof snowfall==='number'&&Number.isFinite(snowfall)&&snowfall>0?dailyAmountLabel(snowfall,'snowfall',lead):null;
 const substitute=display.label==='–'?dailyAmountLabel(fallbackAmount,'precipitation',lead):display.label;
 // A typed snow value replaces a composite legacy label; unknown water stays unknown.
 const label=substitute!=='–'?substitute:snowLabel?'– mm':fallbackLabel??'–';
 const description=display.label==='–'&&label!=='–'&&label!=='– mm'?'Vorhandener Modellwert '+label+'; MID-Punktprognose und Modellspanne nicht verfügbar':display.accessibleLabel;
 const accessible=description+(snowLabel?'; Neuschnee '+snowLabel:'')+(probabilityLabel?'; Niederschlagswahrscheinlichkeit '+(probabilityLabel==='–'?'nicht verfügbar':probabilityLabel):'');
 return <b title={accessible} aria-label={accessible} data-mid-precipitation-display={display.kind}>{children}{label}{snowLabel&&<> · ❄ {snowLabel}</>}{probabilityLabel&&<> · {probabilityLabel.replace(/\s+%$/,'\u00a0%')}</>}{display.kind==='range'&&!compact&&display.pointLabel!=='–'&&<small> MID-Punktprognose {display.pointLabel}</small>}</b>;
}
