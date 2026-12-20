import {dailyPrecipitationDisplay} from './dailyPrecipitationDisplay';
import type {ReactNode} from 'react';

/** Shared app/widget amount. A point or legacy model mean never becomes range evidence. */
export function DailyPrecipitationValue({date,location,timeZone,point,evidence,fallbackLabel,now,children,probabilityLabel,compact=false}:{date:string;location?:{latitude:number;longitude:number};timeZone:string;point:unknown;evidence?:unknown;fallbackLabel?:string;now?:number;children?:ReactNode;probabilityLabel?:string;compact?:boolean}){
 const display=dailyPrecipitationDisplay(date,location,timeZone,point,evidence,now);
 const range=display.kind==='core'||display.kind==='outer';
 const label=range?display.label:fallbackLabel??display.label;
 const description=display.kind==='unavailable'&&fallbackLabel&&/^<?\d+(?:,\d+)?\s*(?:mm|cm)$/.test(fallbackLabel)?'Vorhandener Modellwert '+fallbackLabel+'; Best Match und qualifizierte Modellspanne nicht verfügbar':display.accessibleLabel;
 const accessible=description+(probabilityLabel?'; Niederschlagswahrscheinlichkeit '+(probabilityLabel==='–'?'nicht verfügbar':probabilityLabel):'');
 return <b title={accessible} aria-label={accessible} data-mid-precipitation-display={display.kind}>{children}{label}{probabilityLabel&&<> · {probabilityLabel}</>}{range&&!compact&&<small> {display.caption}</small>}</b>;
}
