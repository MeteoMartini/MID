import {ZONE} from './precipitationTypeZones';
import type {SitePhaseMeasurement} from './dwdHymecSource';

export type BandPhase='rain'|'transition'|'snow'|'freezing'|'ice'|'unknown';
/** measured = DWD-Messung zum Termin, carried = am Ort fortgeschrieben, model = Vorhersage. */
export type BandSlot={start:number;phase:BandPhase;basis:'measured'|'carried'|'model'};
export type ModelPhase={start:number;end:number;phase?:BandPhase;temperature?:number};
export type BandRun={start:number;end:number;phase:BandPhase};
const PHASE:Record<number,BandPhase>={[ZONE.rain]:'rain',[ZONE.transition]:'transition',[ZONE.snow]:'snow',[ZONE.freezing]:'freezing',[ZONE.ice]:'ice',[ZONE.unknown]:'unknown'};
export const BAND_LABEL:Record<BandPhase,string>={rain:'Regen',transition:'Regen/Schnee',snow:'Schnee',freezing:'gefrierender Regen',ice:'Graupel/Hagel',unknown:'nicht bestimmt'};
const MINUTE=60000;
/** Ab 10 °C ist Schnee ausgeschlossen. Fehlt auch nur eine Temperatur, ist das nicht belegt. */
export const surelyWarm=(model:readonly ModelPhase[])=>model.length>0&&model.every(item=>item.temperature!==undefined&&item.temperature>=10);

/**
 * Niederschlagsart je nassem 5-Minuten-Schritt: bis zur letzten Messung das Radar, danach die Vorhersage. Sie traf die
 * gemeldete Art an 2116 Stationsmeldungen nach 2 h häufiger als die fortgeschriebene Messung (77 gegen 71 %), und
 * Diagramm und Vorhersagekarten zeigen so dasselbe. Die Messung gilt nur weiter, wo die Vorhersage keine Art kennt.
 */
export function radarPhaseSlots(starts:readonly number[],measurements:readonly SitePhaseMeasurement[],model:readonly ModelPhase[]):BandSlot[]{
 const latest=measurements.reduce<SitePhaseMeasurement|undefined>((best,item)=>!best||item.time>best.time?item:best,undefined);
 const modelAt=(time:number)=>model.find(item=>item.start<=time&&item.end>time)?.phase;
 return starts.map(start=>{
  const expected=modelAt(start);
  if(expected==='freezing')return{start,phase:'freezing',basis:'model'};
  if(!latest)return{start,phase:expected??'unknown',basis:'model'};
  if(start<=latest.time){
   const near=measurements.reduce((best,item)=>Math.abs(item.time-start)<Math.abs(best.time-start)?item:best);
   return{start,phase:Math.abs(near.time-start)<=20*MINUTE?PHASE[near.zone]??'unknown':'unknown',basis:'measured'};
  }
  if(expected)return{start,phase:expected,basis:'model'};
  const phase=start-latest.time<=125*MINUTE?PHASE[latest.carried]??'unknown':'unknown';
  return{start,phase,basis:'carried'};
 });
}
export function radarPhaseRuns(slots:readonly BandSlot[],step=5*MINUTE):BandRun[]{
 const runs:BandRun[]=[];
 for(const slot of slots){
  const last=runs.at(-1);
  if(last&&last.end===slot.start&&last.phase===slot.phase)last.end+=step;
  else runs.push({start:slot.start,end:slot.start+step,phase:slot.phase});
 }
 return runs;
}
export const bandSlotText=(slot:{phase:BandPhase;basis:BandSlot['basis']})=>`${BAND_LABEL[slot.phase]}${{measured:' · gemessen',carried:' · fortgeschrieben',model:slot.phase==='unknown'?'':slot.phase==='freezing'?' möglich (Vorhersage)':' · Vorhersage'}[slot.basis]}`;
