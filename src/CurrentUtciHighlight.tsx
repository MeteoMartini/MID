import type {CSSProperties} from 'react';
import {utciCategory} from './utci';

/** Presentation only: canonical UTCI and the provider apparent temperature are distinct. */
export function CurrentUtciHighlight({value,modelValue,windFloorApplied=false}:{value:number;modelValue?:number;windFloorApplied?:boolean}){
 const available=Number.isFinite(value),fallback=!available&&typeof modelValue==='number'&&Number.isFinite(modelValue);
 const category=available?utciCategory(value):null,displayValue=available?value:fallback?modelValue:undefined;
 return <div className="current-utci-highlight" data-thermal-kind={available?'utci':fallback?'provider-fallback':'unavailable'} style={{'--current-utci-tone':category?.color??'var(--muted)'} as CSSProperties} title={available?`Universal Thermal Climate Index: thermisches Empfinden aus Temperatur, Feuchte, Wind und geschätzter Strahlung.${windFloorApplied?' Bekannter Wind unter 0,5 m/s: UTCI-Referenzuntergrenze verwendet.':''}`:fallback?'Vom Wetterdienst berechnete Gefühlstemperatur; UTCI nicht verfügbar.':'UTCI nicht verfügbar.'}>
  <span>{fallback?'Gefühlt':'UTCI'}</span><strong>{typeof displayValue==='number'?Math.round(displayValue):'–'}<small> °C</small></strong><em>{category?.shortLabel??(fallback?'Modellwert':'nicht verfügbar')}</em>
 </div>;
}
