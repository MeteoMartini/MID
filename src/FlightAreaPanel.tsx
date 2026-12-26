import {useEffect,useMemo,useRef,useState} from 'react';
import {AlertTriangle,RefreshCw} from 'lucide-react';
import {HtmlMarker,ImageQuadLayer,MapFitBounds,MidMapLibre} from './MapLibreCore';
import UnifiedVectorBasemap from './UnifiedVectorBasemap';
import UnifiedVectorReference from './UnifiedVectorReference';
import {loadEstablishedSynopticIndex,type SynopticFrame} from './nativeSynopticFields';
import {COLOUR_STATES,FOG,HAZARD_INFO,SEVERITIES,ceilingText,colourState,conditionCells,flightCell,flightPeriods,flightPicture,gustText,hazardColours,hazardField,hazardLabels,hazardSeverity,icingText,loadFlightHour,loadFlightIcing,weatherText,type FlightHazardId,type FlightHour,type FlightIcing,type FlightPeriodId,type HazardKind} from './flightAreaFields';
import {displayTimeLabel,formatDisplayDateTime} from './timeDisplay';
import {displayChoice,useDisplayPreference} from './useDisplayPreference';
import './flightArea.css';

const HOUR=3_600_000;
const MAPS=[['conditions','Untergrenze & Nebel'],['hazards','Gefahren']] as const;
const HAZARDS:[FlightHazardId,string][]=[['all','Alle'],['thunder','Gewitter'],['icing','Vereisung'],['freezing','Gefrierender Regen'],['gust','Böen']];
type Catalog=Awaited<ReturnType<typeof loadEstablishedSynopticIndex>>;
type Loaded={key:string;hours:FlightHour[];icing:FlightIcing[]};
function Choice<T extends string>({label,value,options,onChange}:{label:string;value:T;options:readonly (readonly [T,string])[];onChange:(value:T)=>void}){
 return <div className="flight-area-choice" role="group" aria-label={label}>{options.map(([id,text])=><button key={id} type="button" aria-pressed={value===id} onClick={()=>onChange(id)}>{text}</button>)}</div>;
}
function Swatch({color,children}:{color:string;children:string}){return <li><i style={{background:color}}/>{children}</li>}
function StateCode({state,none='–'}:{state?:{code:string;color:string;ink:string};none?:string}){return state?<b className="flight-area-code" style={{background:state.color,color:state.ink}}>{state.code}</b>:<>{none}</>}
function useDark(){
 const read=()=>typeof document!=='undefined'&&(document.documentElement.dataset.theme==='dark'||document.documentElement.classList.contains('dark')),[dark,setDark]=useState(read);
 useEffect(()=>{const observer=new MutationObserver(()=>setDark(read()));observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});return()=>observer.disconnect()},[]);return dark;
}

export default function FlightAreaPanel({lat,lon,timezone}:{lat:number;lon:number;timezone:string}){
 const [catalog,setCatalog]=useState<Catalog|null>(null),[revision,setRevision]=useState(0),[error,setError]=useState(''),[loading,setLoading]=useState(true),[now,setNow]=useState(()=>Date.now());
 const [view,setView]=useDisplayPreference<'conditions'|'hazards'>('FlightAreaPanel.view','conditions',displayChoice('conditions','hazards')),[hazard,setHazard]=useDisplayPreference<FlightHazardId>('FlightAreaPanel.hazard','all',displayChoice<FlightHazardId>('all','thunder','icing','freezing','gust'));
 const [periodId,setPeriodId]=useState<FlightPeriodId>('near'),[hour,setHour]=useState(0),[loaded,setLoaded]=useState<Loaded|null>(null),[point,setPoint]=useState<{lat:number;lon:number}|null>(null),cache=useRef(new Map<string,FlightHour|FlightIcing>()),dark=useDark();
 // The nine-hour windows follow the clock; a new full hour also asks for newer data.
 useEffect(()=>{const timer=window.setTimeout(()=>{setNow(Date.now());setRevision(v=>v+1)},HOUR-Date.now()%HOUR+1000);return()=>window.clearTimeout(timer)},[now]);
 useEffect(()=>{const c=new AbortController();setLoading(true);setError('');void loadEstablishedSynopticIndex(c.signal).then(value=>{if(!c.signal.aborted)setCatalog(value)}).catch(e=>{if(!c.signal.aborted){setError(e instanceof Error?e.message:String(e));setLoading(false)}});return()=>c.abort()},[revision]);
 useEffect(()=>setPoint(null),[lat,lon]);
 const model=catalog?.index.models['icon-d2'],periods=useMemo(()=>flightPeriods(model,now),[model,now]),period=periods.find(p=>p.id===periodId),published=Boolean(model?.flightFrames?.length),key=period?[model!.run,period.id,...period.hours.map(f=>f.sha256),...(view==='hazards'?period.icing.map(f=>f.sha256):[])].join():'';
 useEffect(()=>{
  if(!catalog||!model||!period)return;const c=new AbortController();setLoading(true);setError('');
  const get=async<T extends FlightHour|FlightIcing>(ref:SynopticFrame,load:(ref:SynopticFrame)=>Promise<T>)=>{const known=cache.current.get(ref.sha256) as T|undefined;if(known)return known;const value=await load(ref);cache.current.set(ref.sha256,value);while(cache.current.size>24)cache.current.delete(cache.current.keys().next().value!);return value};
  void Promise.all([Promise.all(period.hours.map(ref=>get(ref,r=>loadFlightHour(catalog.base,model,r,c.signal)))),Promise.all((view==='hazards'?period.icing:[]).map(ref=>get(ref,r=>loadFlightIcing(catalog.base,model,r,c.signal))))])
   .then(([hours,icing])=>{if(!c.signal.aborted)setLoaded({key,hours,icing})}).catch(e=>{if(!c.signal.aborted)setError(e instanceof Error?e.message:String(e))}).finally(()=>{if(!c.signal.aborted)setLoading(false)});
  return()=>c.abort();
 },[catalog,key]);
 const current=loaded?.key===key?loaded:null,time=period&&hour?period.start+hour*HOUR:null;
 const hours=useMemo(()=>current?.hours.filter(h=>time===null||Date.parse(h.time)===time)??[],[current,time]);
 // Icing is available every three hours: a single hour shows the nearest term, at most one hour away.
 const icing=useMemo(()=>current?.icing.filter(f=>time===null||Math.abs(Date.parse(f.time)-time)<=HOUR)??[],[current,time]);
 const grid=hours[0]??icing[0],shown=useMemo(()=>{if(!grid)return null;if(view==='conditions')return {picture:flightPicture(conditionCells(hours),grid),labels:[]};const field=hazardField(hours,icing,hazard);return {picture:flightPicture(hazardColours(field),grid),labels:hazardLabels(field,grid)}},[grid,hours,icing,view,hazard]),picture=shown?.picture??null;
 const clock=(value:number|string,options:Intl.DateTimeFormatOptions={weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})=>formatDisplayDateTime(value,timezone,options);
 const place=point??{lat,lon},cell=current?.hours[0]?flightCell(current.hours[0],place.lat,place.lon):-1,needsIcing=view==='hazards'&&(hazard==='all'||hazard==='icing');
 const missing=period&&current?9-period.hours.length:0,icingMissing=Boolean(current&&needsIcing&&!icing.length);
 const near=(value:string)=>current?.icing.find(f=>Math.abs(Date.parse(f.time)-Date.parse(value))<=HOUR);
 const retry=<button type="button" onClick={()=>setRevision(v=>v+1)}>Erneut laden</button>;
 return <section className="flight-area" aria-label="Fluggebietskarten">
  <Choice label="Karte" value={view} options={MAPS} onChange={setView}/>
  <Choice label="Zeitraum" value={periodId} options={periods.length?periods.map(p=>[p.id,`${clock(p.start)}–${clock(p.end,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}`] as const):[['near','Nächste 9 Stunden'],['later','9 bis 18 Stunden']] as const} onChange={id=>{setPeriodId(id);setHour(0)}}/>
  {view==='hazards'?<Choice label="Gefahr" value={hazard} options={HAZARDS} onChange={setHazard}/>:null}
  <label className="flight-area-time"><span>{time===null?'Ungünstigster Wert im Zeitraum':`Stunde ${clock(time)}`}</span><input type="range" min={0} max={9} value={hour} disabled={!current} aria-label="Stunde im Zeitraum" aria-valuetext={time===null?'gesamter Zeitraum':clock(time)} onChange={e=>setHour(Number(e.target.value))}/><small><span>Gesamt</span><span>+9 h</span></small></label>
  <div className="flight-area-map"><MidMapLibre center={[50.6,8.2]} zoom={4.4} minZoom={3} maxZoom={9} className="flight-area-maplibre" onClick={(latitude,longitude)=>setPoint({lat:latitude,lon:longitude})}>
   <MapFitBounds south={43.6} west={-2.5} north={57.6} east={19} padding={4} maxZoom={6}/>
   <UnifiedVectorBasemap dark={dark} zIndex={-10}/>
   {picture?<ImageQuadLayer id="flight-area" url={picture.url} bounds={picture.bounds} opacity={view==='conditions'?.92:.8} zIndex={10} resampling="nearest"/>:null}
   <UnifiedVectorReference dark={dark}/>
   {shown?.labels.map(l=><HtmlMarker key={`${l.text}-${l.lat}-${l.lon}`} latitude={l.lat} longitude={l.lon} anchor="center" zIndex={2} className="flight-area-name" html={`<span>${l.text}</span>`}/>)}
   <HtmlMarker latitude={place.lat} longitude={place.lon} anchor="center" zIndex={3} html='<span class="flight-area-marker" aria-hidden="true"></span>'/>
  </MidMapLibre>
  {!picture?<div className="flight-area-state" role="status">{loading?<><RefreshCw className="spin" size={20}/><span>Modellfelder werden geladen …</span></>:<><AlertTriangle size={20}/><strong>Keine Karte verfügbar</strong><span>{error||(!published?'Der Datendienst hat für diesen Modelllauf noch keine Flugwetterfelder veröffentlicht.':'Für diesen Zeitraum fehlen die Modellfelder.')} Das ist keine Entwarnung.</span>{retry}</>}</div>:null}</div>
  {picture&&error?<p className="flight-area-note" role="alert"><AlertTriangle size={16}/>{error} Der bisherige Stand bleibt sichtbar. {retry}</p>:null}
  {picture&&(missing>0||icingMissing)?<p className="flight-area-note" role="status"><AlertTriangle size={16}/>{[missing>0?`${missing} von 9 Stunden fehlen.`:'',icingMissing?'Vereisungsdaten fehlen.':''].filter(Boolean).join(' ')} Fehlende Daten sind keine Entwarnung.</p>:null}
  <ul className="flight-area-legend" aria-label="Legende">{view==='conditions'?<><li className="flight-area-legend-title">Farben nach Colour State, nur aus Untergrenze und Nebel</li>{[...COLOUR_STATES].reverse().map(s=><Swatch key={s.code} color={s.color}>{`${s.code} ${s.label}`}</Swatch>)}<Swatch color={FOG.swatch}>{FOG.label}</Swatch></>:<>
   {SEVERITIES.map((s,i)=><Swatch key={s.code} color={s.color}>{`${s.code} ${['leicht','mäßig','stark'][i]}`}</Swatch>)}</>}
   <li><i className="flight-area-missing"/>keine Daten</li>{view==='hazards'?(Object.keys(HAZARD_INFO) as HazardKind[]).filter(kind=>hazard==='all'||hazard===kind).map(kind=><li key={kind} className="flight-area-legend-limits">{HAZARD_INFO[kind].legend}</li>):null}</ul>
  {current&&cell>=0?<section className="flight-area-point"><h4>{point?`Kartenpunkt ${place.lat.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})}° N, ${place.lon.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})}° O`:'Gewählter Ort'} <small>{displayTimeLabel()}</small></h4><table><thead><tr><th scope="col">Zeit</th>{view==='conditions'?<><th scope="col">Stufe</th><th scope="col">Untergrenze</th><th scope="col">Wetter</th></>:<><th scope="col">Böen kt</th><th scope="col">Wetter</th><th scope="col">Vereisung ft MSL</th></>}</tr></thead>
   <tbody>{current.hours.map(h=><tr key={h.time} className={time===Date.parse(h.time)?'active':''}><th scope="row">{clock(h.time,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}</th>{view==='conditions'?<><td><StateCode state={colourState(h.ceiling[cell],h.weather[cell])}/></td><td>{ceilingText(h.ceiling[cell])}</td><td>{weatherText(h.weather[cell])}</td></>:<><td className="flight-area-gust"><StateCode state={hazardSeverity('gust',h.gust[cell])} none=""/> {gustText(h.gust[cell])}</td><td><StateCode state={hazardSeverity('thunder',h.weather[cell])??hazardSeverity('freezing',h.weather[cell])} none=""/> {weatherText(h.weather[cell])}</td><td><StateCode state={hazardSeverity('icing',near(h.time)?.water[cell])} none=""/> {icingText(near(h.time),cell)}</td></>}</tr>)}</tbody></table>
   {point?<button type="button" onClick={()=>setPoint(null)}>Zurück zum gewählten Ort</button>:<small>Karte antippen für einen anderen Punkt.</small>}</section>:null}
  <p className="flight-area-source">{view==='conditions'?'Hauptwolkenuntergrenze über Grund und Wetter aus dem Modell, Grenzwerte wie beim militärischen Colour State. Dieser verlangt auch die Sichtweite; der DWD stellt sie seit 30.11.2026 nicht mehr offen bereit. Der tatsächliche Zustand kann deshalb schlechter sein, etwa bei Dunst, Regen oder Schnee.':'LGT, MOD und SEV sind aus dem Modell abgeleitet; wie stark Vereisung wirkt, hängt vom Luftfahrzeug und der Tropfengröße ab. Gewitter schließen starke Vereisung und Turbulenz ein. Vereisung: unterkühltes Wolkenwasser, alle 3 Stunden, bis 24.500 ft; zwischen Unter- und Obergrenze können Lücken liegen. Böen: Höchstwert der Stunde davor, kein Maß für Turbulenz. Turbulenz in der Höhe, Gebirgswellen und Jetstream sind nicht enthalten.'} Eigene MID-Übersicht, keine amtliche Flugwetterberatung, kein gemeldeter Colour State und kein GAFOR. {model?`DWD ICON-D2, Lauf ${clock(model.run)} · CC BY 4.0. `:''}Kartenbasis: OpenFreeMap, © OpenMapTiles, © OpenStreetMap-Mitwirkende.</p>
 </section>;
}
