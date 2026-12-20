import {dailyPrecipitationDisplay} from './dailyPrecipitationDisplay';
import {aprAmountClass} from './adaptivePrecipitationRanges';
import type {ReactNode} from 'react';

/** Shared app/widget amount. A point or legacy model mean never becomes range evidence. */
export function DailyPrecipitationValue({date,location,timeZone,point,evidence,fallbackAmount,fallbackLabel,now,children,probabilityLabel,compact=false}:{date:string;location?:{latitude:number;longitude:number};timeZone:string;point:unknown;evidence?:unknown;fallbackAmount?:unknown;fallbackLabel?:string;now?:number;children?:ReactNode;probabilityLabel?:string;compact?:boolean}){
 const display=dailyPrecipitationDisplay(date,location,timeZone,point,evidence,now);
 const range=display.kind==='core'||display.kind==='outer';
 const amountClass=display.amountClass??aprAmountClass(fallbackAmount,'total-water');
 const label=amountClass?.label??(range?display.label:fallbackLabel??display.label);
 const modelDescription=display.kind==='unavailable'&&fallbackLabel&&/^<?\d+(?:,\d+)?\s*(?:mm|cm)$/.test(fallbackLabel)?'Vorhandener Modellwert '+fallbackLabel+'; Best Match und qualifizierte Modellspanne nicht verfügbar':display.accessibleLabel;
 const description=(amountClass?amountClass.accessibleLabel+'; keine Unsicherheitsgrenzen; ':'')+modelDescription;
 const accessible=description+(probabilityLabel?'; Niederschlagswahrscheinlichkeit '+(probabilityLabel==='–'?'nicht verfügbar':probabilityLabel):'');
 return <b title={accessible} aria-label={accessible} data-mid-precipitation-display={display.kind} data-mid-amount-class={amountClass?'true':undefined}>{children}{label}{probabilityLabel&&<> · {probabilityLabel}</>}{range&&!compact&&<small> Modellspanne {display.label}</small>}</b>;
}
