import './RadarPhaseBand.css';
import {useEffect,useMemo,useState} from 'react';
import {canonicalPrecipitationTimeline} from './precipitationIntervals';
import {precipitationParts} from './precipitation';
import {precipitationPhaseVisualKind} from './precipitationPhaseColor';
import {sitePhaseMeasurements,type SitePhaseMeasurement} from './dwdHymecSource';
import {BAND_LABEL,bandSlotText,radarPhaseRuns,radarPhaseSlots,type BandPhase,type ModelPhase} from './radarPhaseTimeline';
import {formatDisplayDateTime} from './timeDisplay';
import type {Hour,Minute15} from './weather';

export type RadarPhaseSite={latitude:number;longitude:number;hours:Hour[];minutes15:Minute15[]};
const KIND:Record<string,BandPhase|undefined>={liquid:'rain',snow:'snow',mixed:'transition',freezing:'freezing'};
/** Ab 10 °C im ganzen Zeitraum ist Schnee ausgeschlossen; dann entfällt der Abruf. */
const WARM=10;
function modelPhases(site:RadarPhaseSite,start:number):ModelPhase[]{
 return canonicalPrecipitationTimeline(site.minutes15,site.hours,start,4).slots.map(slot=>{const type=precipitationParts(slot.sample).type,temperature=Number(slot.sample.temperature);return{start:slot.startEpoch,end:slot.endEpoch,phase:type==='none'?undefined:KIND[precipitationPhaseVisualKind(type)],temperature:Number.isFinite(temperature)?temperature:undefined}});
}
export default function RadarPhaseBand({start,end,wet,site,measured,timezone,onTexts}:{start:number;end:number;wet:number[];site:RadarPhaseSite;measured:boolean;timezone?:string;onTexts:(texts:Map<number,string>)=>void}){
 const model=useMemo(()=>modelPhases(site,start),[site.hours,site.minutes15,start]),temperatures=model.flatMap(item=>item.temperature===undefined?[]:[item.temperature]),coldest=Math.min(...temperatures),warm=temperatures.length>0&&coldest>=WARM,
  [points,setPoints]=useState<SitePhaseMeasurement[]|null>(null),wetKey=wet.join(),latestKey=Math.floor(end/300000);
 useEffect(()=>{if(!measured||warm||!wetKey){setPoints([]);return}let active=true;sitePhaseMeasurements(site.latitude,site.longitude).then(value=>active&&setPoints(value),()=>active&&setPoints([]));return()=>{active=false}},[site.latitude,site.longitude,measured,warm,!wetKey,latestKey]);
 const slots=useMemo(()=>points?radarPhaseSlots(wet,points,warm?[{start,end:end+300000,phase:'rain'}]:model):[],[points,wetKey,model,warm,start,end]),runs=useMemo(()=>radarPhaseRuns(slots),[slots]);
 useEffect(()=>{onTexts(new Map(slots.map(slot=>[slot.start,warm?'Regen':bandSlotText(slot)])))},[slots,warm,onTexts]);
 if(!wet.length)return null;
 if(!points)return <p className="radar-nowcast-coverage-note" role="status">Niederschlagsart wird geladen …</p>;
 const clock=(epoch:number)=>formatDisplayDateTime(epoch,timezone,{hour:'2-digit',minute:'2-digit'}),percent=(epoch:number)=>(epoch-start)/(end-start)*100,latest=points.length?Math.max(...points.map(item=>item.time)):undefined,change=runs.find(run=>run.basis==='change'),shown=new Set(runs.map(run=>run.phase)),winter=['snow','transition'].some(phase=>shown.has(phase as BandPhase));
 const freezing=shown.has('freezing'),runText=(run:(typeof runs)[number])=>run.basis==='change'||(run.basis==='model'&&!warm)?bandSlotText(run):BAND_LABEL[run.phase];
 // Ein Abschnitt trägt seinen Namen selbst, sobald er hineinpasst; die Legende nennt nur den Rest.
 const named=(run:(typeof runs)[number])=>percent(run.end)-percent(run.start)>=({freezing:48,unknown:36,transition:32,ice:34,rain:20,snow:20} as const)[run.phase],unnamed=(Object.keys(BAND_LABEL) as BandPhase[]).filter(phase=>shown.has(phase)&&!runs.some(run=>run.phase===phase&&named(run)));
 const notes=[warm?'':latest!==undefined?`Art: DWD-Messung ${clock(latest)} Uhr, danach am Ort fortgeschrieben.`:measured?'Keine DWD-Messung der Art verfügbar, Angabe aus dem Modell.':'Art aus dem Modell.',change&&`Ab etwa ${clock(change.start)} Uhr erwartet das Modell ${BAND_LABEL[change.expected!]}.`,winter&&'mm = Wasser, nicht cm Schnee.',freezing?'Gefrierender Regen ist ein Modellhinweis, keine amtliche Warnung.':latest!==undefined&&coldest<=1&&'Gefrierenden Regen erkennt das Radar kaum: Glatteiswarnungen beachten.'].filter(Boolean);
 return <div className="radar-phase"><div className="radar-phase-row"><span>Art</span><div role="img" aria-label={`Niederschlagsart: ${runs.map(run=>`${clock(run.start)} bis ${clock(run.end)} Uhr ${runText(run)}`).join('; ')}`}>{runs.map(run=><i key={run.start} className={`phase-${run.phase}${run.basis==='model'&&!warm?' from-model':''}`} style={{left:`${percent(run.start)}%`,width:`${percent(run.end)-percent(run.start)}%`}}>{named(run)&&<b>{BAND_LABEL[run.phase]}</b>}</i>)}</div></div>
  {unnamed.length>0&&<div className="radar-phase-legend">{unnamed.map(phase=><span key={phase}><i aria-hidden="true" className={`phase-${phase}`}/>{BAND_LABEL[phase]}</span>)}</div>}
  {notes.length>0&&<p>{notes.join(' ')}</p>}</div>;
}
