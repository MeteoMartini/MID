import {dailyPrecipitationDisplay} from './dailyPrecipitationDisplay';

/** Shared app/widget amount. A point or legacy model mean never becomes range evidence. */
export function DailyPrecipitationValue({date,location,timeZone,point,evidence,fallbackLabel,now}:{date:string;location?:{latitude:number;longitude:number};timeZone:string;point:unknown;evidence?:unknown;fallbackLabel?:string;now?:number}){
 const display=dailyPrecipitationDisplay(date,location,timeZone,point,evidence,now);
 const range=display.kind==='core'||display.kind==='outer';
 const label=range?display.label:fallbackLabel??display.label;
 const description=display.kind==='unavailable'&&fallbackLabel&&fallbackLabel!=='–'?'Vorhandener Modellwert '+fallbackLabel+'; Best Match und qualifizierte Modellspanne nicht verfügbar':display.accessibleLabel;
 return <b title={description} aria-label={description} data-mid-precipitation-display={display.kind}><span>{label}</span>{range&&<small>{display.caption}</small>}</b>;
}
