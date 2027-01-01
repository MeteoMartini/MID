import {ZONE} from './precipitationTypeZones';
import type {SitePhaseMeasurement} from './dwdHymecSource';

export type BandPhase='rain'|'transition'|'snow'|'freezing'|'ice'|'unknown';
/** measured = DWD-Messung zum Termin, carried = am Ort fortgeschrieben, model = Modell, change = Messung fortgeschrieben, aber das Modell erwartet einen Wechsel. */
export type BandSlot={start:number;phase:BandPhase;basis:'measured'|'carried'|'model'|'change';expected?:BandPhase};
export type ModelPhase={start:number;end:number;phase?:BandPhase;temperature?:number};
export type BandRun={start:number;end:number;phase:BandPhase;basis:BandSlot['basis'];expected?:BandPhase};
const PHASE:Record<number,BandPhase>={[ZONE.rain]:'rain',[ZONE.transition]:'transition',[ZONE.snow]:'snow',[ZONE.freezing]:'freezing',[ZONE.ice]:'ice',[ZONE.unknown]:'unknown'};
export const BAND_LABEL:Record<BandPhase,string>={rain:'Regen',transition:'Regen/Schnee',snow:'Schnee',freezing:'gefrierender Regen',ice:'Graupel/Hagel',unknown:'nicht bestimmt'};
const MINUTE=60000;
/** Ab 10 °C ist Schnee ausgeschlossen. Fehlt auch nur eine Temperatur, ist das nicht belegt. */
export const surelyWarm=(model:readonly ModelPhase[])=>model.length>0&&model.every(item=>item.temperature!==undefined&&item.temperature>=10);

/**
 * Niederschlagsart je nassem 5-Minuten-Schritt. Messung geht vor Modell. Das Modell ergänzt nur zweierlei:
 * gefrierenden Regen, den das Radar kaum erkennt, und einen erwarteten Wechsel. Maßstab ist dabei die Änderung
 * im Modell selbst, damit ein dauerhaft falsches Modell die Messung nicht verdrängt.
 */
export function radarPhaseSlots(starts:readonly number[],measurements:readonly SitePhaseMeasurement[],model:readonly ModelPhase[]):BandSlot[]{
 const latest=measurements.reduce<SitePhaseMeasurement|undefined>((best,item)=>!best||item.time>best.time?item:best,undefined);
 const modelAt=(time:number)=>model.find(item=>item.start<=time&&item.end>time)?.phase,modelNow=latest?modelAt(latest.time):undefined;
 return starts.map(start=>{
  const expected=modelAt(start);
  if(expected==='freezing')return{start,phase:'freezing',basis:'model'};
  if(!latest)return{start,phase:expected??'unknown',basis:'model'};
  if(start<=latest.time){
   const near=measurements.reduce((best,item)=>Math.abs(item.time-start)<Math.abs(best.time-start)?item:best);
   return{start,phase:Math.abs(near.time-start)<=20*MINUTE?PHASE[near.zone]??'unknown':'unknown',basis:'measured'};
  }
  const phase=start-latest.time<=125*MINUTE?PHASE[latest.carried]??'unknown':'unknown';
  if(expected&&modelNow&&expected!==modelNow&&expected!==phase)return{start,phase:'transition',basis:'change',expected};
  return{start,phase,basis:'carried'};
 });
}
export function radarPhaseRuns(slots:readonly BandSlot[],step=5*MINUTE):BandRun[]{
 const runs:BandRun[]=[];
 for(const slot of slots){
  const last=runs.at(-1);
  if(last&&last.end===slot.start&&last.phase===slot.phase&&last.expected===slot.expected&&(last.basis==='model')===(slot.basis==='model'))last.end+=step;
  else runs.push({start:slot.start,end:slot.start+step,phase:slot.phase,basis:slot.basis,expected:slot.expected});
 }
 return runs;
}
export const bandSlotText=(slot:{phase:BandPhase;basis:BandSlot['basis'];expected?:BandPhase})=>slot.basis==='change'?`Wechsel zu ${BAND_LABEL[slot.expected!]} möglich (Modell)`:`${BAND_LABEL[slot.phase]}${{measured:' · gemessen',carried:' · fortgeschrieben',model:slot.phase==='unknown'?'':slot.phase==='freezing'?' möglich (Modell)':' (Modell)',change:''}[slot.basis]}`;
