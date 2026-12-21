import {dailyAmountLabel,dailyForecastLead} from './forecastHorizonPrecision';
import {dailyPrecipitationDisplay} from './dailyPrecipitationDisplay';
import type {ReactNode} from 'react';

/** Shared app/widget amount. A point or legacy model mean never becomes range evidence. */
export function DailyPrecipitationValue({date,location,timeZone,point,snowfall,evidence,fallbackAmount,fallbackLabel,now,children,probabilityLabel,compact=false}:{date:string;location?:{latitude:number;longitude:number};timeZone:string;point:unknown;snowfall?:unknown;evidence?:unknown;fallbackAmount?:unknown;fallbackLabel?:string;now?:number;children?:ReactNode;probabilityLabel?:string;compact?:boolean}){
 const lead=dailyForecastLead(date,timeZone,now);
 const display=dailyPrecipitationDisplay(date,location,timeZone,point,evidence,now);
 const range=display.kind==='core'||display.kind==='outer';
 const primary=display.forecastLabel==='–'?dailyAmountLabel(fallbackAmount,'precipitation',lead):display.forecastLabel;
 const snowLabel=typeof snowfall==='number'&&Number.isFinite(snowfall)&&snowfall>0?dailyAmountLabel(snowfall,'snowfall',lead):null;
 // A typed snow value replaces a composite legacy label; unknown water stays unknown.
 const label=primary!=='–'?primary:range?'Modellspanne '+display.label:snowLabel?'– mm':fallbackLabel??display.label;
 const modelDescription=display.kind==='unavailable'&&fallbackLabel&&/^<?\d+(?:,\d+)?\s*(?:mm|cm)$/.test(fallbackLabel)?'Vorhandener Modellwert '+fallbackLabel+'; Best Match und qualifizierte Modellspanne nicht verfügbar':display.accessibleLabel;
 const description=(primary!=='–'?'Punktprognose '+primary+'; nur für die Anzeige gerundet; keine Unsicherheitsgrenzen; ':'')+modelDescription;
 const accessible=description+(snowLabel?'; Neuschnee '+snowLabel:'')+(probabilityLabel?'; Niederschlagswahrscheinlichkeit '+(probabilityLabel==='–'?'nicht verfügbar':probabilityLabel):'');
 return <b title={accessible} aria-label={accessible} data-mid-precipitation-display={display.kind} data-mid-amount-point={primary!=='–'?'true':undefined}>{children}{label}{snowLabel&&<> · ❄ {snowLabel}</>}{probabilityLabel&&<> · {probabilityLabel.replace(/\s+%$/,'\u00a0%')}</>}{range&&!compact&&primary!=='–'&&<small> Modellvergleich · {display.caption}: {display.label}</small>}</b>;
}
