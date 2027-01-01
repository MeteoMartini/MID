import {useCallback,useEffect,useState,type CSSProperties} from 'react';
import {AlertTriangle,Clock3,Info,RefreshCw} from 'lucide-react';
import {fetchVentilationAdvice,readVentilationAssistantSettings,type VentilationAdvice,type VentilationAssistantSettings} from './ventilationAssistant';
import {EvidenceValues} from './design-recoding/Evidence';
import {PlanNotice,PlanTag,plannerStyles as s,type PlanTone} from './design-recoding/Planner';
import {formatDecimal} from './format';
import {ModuleHead} from './design-recoding/ModuleHead';

function tone(status:string):PlanTone|undefined{return status==='open'?'good':status==='later'?'watch':undefined}
function statusLabel(status:string){return status==='open'?'Jetzt lüften':status==='later'?'Später lüften':status==='not-needed'?'Derzeit nicht nötig':'Kein gutes Fenster'}
export function VentilationAssistantPanel(){
 const[settings,setSettings]=useState<VentilationAssistantSettings>(()=>readVentilationAssistantSettings()),[advice,setAdvice]=useState<VentilationAdvice|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState('');
 useEffect(()=>{const update=(event:Event)=>setSettings((event as CustomEvent<VentilationAssistantSettings>).detail||readVentilationAssistantSettings());window.addEventListener('mid:ventilation-settings',update);return()=>window.removeEventListener('mid:ventilation-settings',update)},[]);
 const refresh=useCallback(async()=>{if(!settings.enabled){setAdvice(null);setError('');return}setLoading(true);setError('');try{setAdvice(await fetchVentilationAdvice(settings))}catch(reason){setAdvice(null);setError(reason instanceof Error?reason.message:String(reason))}finally{setLoading(false)}},[settings]);
 useEffect(()=>{void refresh();if(!settings.enabled)return;const timer=window.setInterval(()=>void refresh(),10*60*1000),visible=()=>{if(document.visibilityState==='visible')void refresh()};document.addEventListener('visibilitychange',visible);return()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',visible)}},[refresh,settings.enabled]);
 return <section className={`${s.stack} ${s.root}`}><ModuleHead title="Lüftungsfenster" level={4} actions={settings.enabled?<button type="button" onClick={()=>void refresh()} disabled={loading} title="Lüftungsfenster neu berechnen" aria-label="Lüftungsfenster neu berechnen"><RefreshCw size={16} className={loading?'spin':undefined}/></button>:undefined}/>{!settings.enabled?<PlanNotice icon={<Info size={16}/>}><strong>Noch nicht aktiviert</strong>Mit Netatmo-Räumen zeigt MID, wann Lüften Feuchte und CO₂ am besten senkt.<button type="button" className={s.noticeAction} onClick={()=>window.dispatchEvent(new CustomEvent('mid:open-settings',{detail:{section:'quality'}}))}>Räume einrichten</button></PlanNotice>:error?<PlanNotice tone="watch" icon={<AlertTriangle size={16}/>}><strong>Lüftungsanalyse nicht verfügbar</strong>{error}</PlanNotice>:loading&&!advice?<PlanNotice icon={<RefreshCw size={16} className="spin"/>}>Innenraumsensoren und Wetterfenster werden geprüft …</PlanNotice>:advice?.rooms?.length?<div className={s.cards}>{advice.rooms.map(room=><article key={room.roomId} className={s.card}>
  <div className={s.title} style={{'--corner':0} as CSSProperties}><strong>{room.name}</strong></div>
  <div className={s.tags}><PlanTag tone={tone(room.status)}>{statusLabel(room.status)}</PlanTag>{room.startLabel&&room.durationMinutes?<PlanTag><Clock3 size={14}/>{room.startLabel} · {room.durationMinutes} min</PlanTag>:null}</div>
  <div className={s.expanded}><p>{room.summary}</p></div>
  <EvidenceValues items={([['indoor','Innen',room.temperature,' °C',1],['humidity','Raumfeuchte',room.humidity,' % rF',0],['co2','CO₂',room.co2,' ppm',0],['outdoor','Außen',room.outdoorTemperature,' °C',1]] as const).filter(([,,value])=>Number.isFinite(value)).map(([id,label,value,unit,digits])=>({id,label,value:`${formatDecimal(Number(value),digits)}${unit}`}))}/>
  {room.reasons?.length?<p className={s.source}>{room.reasons.slice(0,3).join(' · ')}</p>:null}
 </article>)}</div>:<PlanNotice icon={<Info size={16}/>}><strong>Keine Räume aktiv</strong>Aktiviere mindestens einen erkannten Innenraumsensor in den Einstellungen.</PlanNotice>}{advice?.generatedAt?<p className={s.source}>Berechnet {new Date(advice.generatedAt).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})} · Empfehlung, keine automatische Fenstersteuerung</p>:null}</section>
}
