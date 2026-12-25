/** Open-Meteo `current`: Niederschlag ist die Rückwärtssumme über `interval` Sekunden, meist 900. */
export function currentModelIntervalMinutes(interval:unknown){
 const seconds=typeof interval==='number'?interval:Number.NaN;
 return Number.isFinite(seconds)&&seconds>=60&&seconds<=6*3600?seconds/60:60;
}
type CurrentPrecipitation={interval?:unknown;precipitation?:unknown;rain?:unknown;showers?:unknown;snowfall?:unknown};
const amountOf=(value:unknown)=>{const number=value===null||value===undefined||value===''?Number.NaN:Number(value);return Number.isFinite(number)?Math.max(0,number):0};
/** Überträgt die Modellaufteilung (Regen/Schauer mm, Schnee cm) auf die angezeigte Menge und deren Zeitraum. */
export function currentPrecipitationComponents(current:CurrentPrecipitation,shownAmount:number,shownMinutes:number){
 const model=amountOf(current.precipitation),scale=model>.001&&Number.isFinite(shownAmount)?Math.max(0,shownAmount)/model:shownMinutes/currentModelIntervalMinutes(current.interval);
 return{rain:amountOf(current.rain)*scale,showers:amountOf(current.showers)*scale,snowfall:amountOf(current.snowfall)*scale};
}
/** Trockenes, frisches Standortradar beendet modellierten Regen, Schnee und Schauer im aktuellen Zustand.
 * Sprühregen und gefrierender Niederschlag bleiben, weil Radar sie übersehen kann. */
export function dryRadarCurrentCode(code:number,cloudPercent:number,radarDry:boolean){
 const detectable=code>=60&&code<=99&&code!==66&&code!==67;
 if(!radarDry||!detectable||!Number.isFinite(cloudPercent))return code;
 return cloudPercent<6.25?0:cloudPercent<43.75?1:cloudPercent<81.25?2:3;
}
