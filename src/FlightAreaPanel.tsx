import {useEffect,useMemo,useRef,useState} from 'react';
import {AlertTriangle,ArrowUpDown,CloudHail,CloudLightning,Layers,Plane,RefreshCw,Snowflake,Waves,Wind,type LucideIcon} from 'lucide-react';
import {HtmlMarker,ImageQuadLayer,MapFitBounds,MidMapLibre} from './MapLibreCore';
import UnifiedVectorBasemap from './UnifiedVectorBasemap';
import UnifiedVectorReference from './UnifiedVectorReference';
import {loadEstablishedSynopticIndex,type SynopticFrame} from './nativeSynopticFields';
import {COLOUR_STATES,FOG,HAZARD_INFO,HAZARD_KINDS,SEVERITIES,ceilingText,colourState,conditionCells,flightCell,flightPeriods,flightPicture,hazardAt,hazardColours,hazardField,hazardLabels,loadFlightHour,loadFlightIcing,loadFlightTurbulence,loadedTerms,nearTerms,strongestHazard,termGaps,thunderLabels,weatherText,type FlightData,type FlightHazardId,type HazardKind,type FlightHour,type FlightIcing,type FlightPeriodId,type FlightTurbulence,type HazardAt} from './flightAreaFields';
import {displayTimeLabel,formatDisplayDateTime} from './timeDisplay';
import {displayChoice,useDisplayPreference} from './useDisplayPreference';
import './flightArea.css';

const HOUR=3_600_000;
const MAPS=[['conditions','Untergrenze & Nebel'],['hazards','Gefahren']] as const;
const ICONS:Record<FlightHazardId,LucideIcon>={all:Layers,thunder:CloudLightning,turbulence:Waves,cat:Plane,shear:ArrowUpDown,icing:Snowflake,freezing:CloudHail,gust:Wind};
const NO_DATA:FlightData={hours:[],icing:[],turbulence:[]};
type Catalog=Awaited<ReturnType<typeof loadEstablishedSynopticIndex>>;
type Loaded=FlightData&{key:string;failed:string};type Field=FlightHour|FlightIcing|FlightTurbulence;
function Choice<T extends string>({label,value,options,onChange}:{label:string;value:T;options:readonly (readonly [T,string])[];onChange:(value:T)=>void}){
 return <div className="flight-area-choice" role="group" aria-label={label}>{options.map(([id,text])=><button key={id} type="button" aria-pressed={value===id} onClick={()=>onChange(id)}>{text}</button>)}</div>;
}
function Swatch({color,children}:{color:string;children:string}){return <li><i style={{background:color}}/>{children}</li>}
function StateCode({state,none='–'}:{state?:{code:string;color:string;ink:string};none?:string}){return state?<b className="flight-area-code" style={{background:state.color,color:state.ink}}>{state.code}</b>:<>{none}</>}
/** One hour of the table: all hazards that reach a severity, or value and height of the chosen one. */
function HazardCells({data,hazard,cell,always}:{data:FlightData;hazard:FlightHazardId;cell:number;always:HazardKind[]}){
 if(hazard!=='all'){const at=hazardAt(hazard,data,cell);return <><td><StateCode state={at.severity} none={at.level<0?'–':'keine'}/></td><td>{at.value==='keine'?'–':at.value}</td><td>{at.where||'–'}</td></>}
 const found=HAZARD_KINDS.map(kind=>({kind,at:hazardAt(kind,data,cell)})),active=found.filter(f=>f.at.severity).sort((a,b)=>b.at.level-a.at.level),unknown=found.filter(f=>f.at.level<0),gaps=unknown.filter(f=>!always.includes(f.kind));
 return <td><ul className="flight-hazard-list">{active.map(({kind,at})=><li key={kind}><StateCode state={at.severity}/><span><b>{HAZARD_INFO[kind].name}</b> {at.where||at.value}</span></li>)}{active.length?null:<li>{unknown.length?'keine gefunden':'keine'}</li>}{gaps.length?<li className="flight-hazard-gap">keine Daten: {gaps.map(f=>HAZARD_INFO[f.kind].name).join(', ')}</li>:null}</ul></td>;
}
/** One hazard at the chosen point; pressing it shows only this hazard on the map. */
function HazardTile({id,name,at,detail,pressed,onPress}:{id:FlightHazardId;name:string;at:Pick<HazardAt,'level'|'partial'>;detail:string;pressed:boolean;onPress:()=>void}){
 const Icon=ICONS[id],state=SEVERITIES[at.level-1];
 return <button type="button" className="flight-hazard" aria-pressed={pressed} onClick={onPress}><Icon size={20} aria-hidden="true"/><span className="flight-hazard-name">{name.replace('Windscherung','Wind\u00adscherung')}</span><span className="flight-hazard-now"><StateCode state={state} none={at.level<0?'keine Daten':at.partial?'keine gefunden, Daten lückenhaft':'keine'}/>{state&&detail?<small>{detail}</small>:null}</span></button>;
}
function useDark(){
 const read=()=>typeof document!=='undefined'&&(document.documentElement.dataset.theme==='dark'||document.documentElement.classList.contains('dark')),[dark,setDark]=useState(read);
 useEffect(()=>{const observer=new MutationObserver(()=>setDark(read()));observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});return()=>observer.disconnect()},[]);return dark;
}

export default function FlightAreaPanel({lat,lon,timezone}:{lat:number;lon:number;timezone:string}){
 const [catalog,setCatalog]=useState<Catalog|null>(null),[revision,setRevision]=useState(0),[error,setError]=useState(''),[loading,setLoading]=useState(true),[now,setNow]=useState(()=>Date.now());
 const [view,setView]=useDisplayPreference<'conditions'|'hazards'>('FlightAreaPanel.view','conditions',displayChoice('conditions','hazards')),[hazard,setHazard]=useDisplayPreference<FlightHazardId>('FlightAreaPanel.hazard','all',displayChoice<FlightHazardId>('all',...HAZARD_KINDS));
 const [periodId,setPeriodId]=useState<FlightPeriodId>('near'),[hour,setHour]=useState(0),[loaded,setLoaded]=useState<Loaded|null>(null),[point,setPoint]=useState<{lat:number;lon:number}|null>(null),cache=useRef(new Map<string,Field>()),dark=useDark();
 // The nine-hour windows follow the clock; a new full hour also asks for newer data.
 useEffect(()=>{const timer=window.setTimeout(()=>{setNow(Date.now());setRevision(v=>v+1)},HOUR-Date.now()%HOUR+1000);return()=>window.clearTimeout(timer)},[now]);
 useEffect(()=>{const c=new AbortController();setLoading(true);setError('');void loadEstablishedSynopticIndex(c.signal).then(value=>{if(!c.signal.aborted)setCatalog(value)}).catch(e=>{if(!c.signal.aborted){setError(e instanceof Error?e.message:String(e));setLoading(false)}});return()=>c.abort()},[revision]);
 useEffect(()=>setPoint(null),[lat,lon]);
 const model=catalog?.index.models['icon-d2'],periods=useMemo(()=>flightPeriods(model,now),[model,now]),period=periods.find(p=>p.id===periodId),published=Boolean(model?.flightFrames?.length),key=period?[model!.run,period.id,...period.hours.map(f=>f.sha256),...(view==='hazards'?[...period.icing,...period.turbulence].map(f=>f.sha256):[])].join():'';
 useEffect(()=>{
  if(!catalog||!model||!period)return;const c=new AbortController();setLoading(true);setError('');
  const get=async<T extends Field>(ref:SynopticFrame,load:(ref:SynopticFrame)=>Promise<T>)=>{const known=cache.current.get(ref.sha256) as T|undefined;if(known)return known;const value=await load(ref);cache.current.set(ref.sha256,value);while(cache.current.size>32)cache.current.delete(cache.current.keys().next().value!);return value};
  void Promise.all([loadedTerms(period.hours,ref=>get(ref,r=>loadFlightHour(catalog.base,model,r,c.signal))),loadedTerms(view==='hazards'?period.icing:[],ref=>get(ref,r=>loadFlightIcing(catalog.base,model,r,c.signal))),loadedTerms(view==='hazards'?period.turbulence:[],ref=>get(ref,r=>loadFlightTurbulence(catalog.base,model,r,c.signal)))])
   .then(([hours,icing,turbulence])=>{if(c.signal.aborted)return;const failed=[...hours.errors,...icing.errors,...turbulence.errors][0]??'';if(failed&&!hours.values.length)setError(failed);else setLoaded({key,hours:hours.values,icing:icing.values,turbulence:turbulence.values,failed});setLoading(false)});
  return()=>c.abort();
 },[catalog,key]);
 const current=loaded?.key===key?loaded:null,time=period&&hour?period.start+hour*HOUR:null;
 // Layers are available every three hours: a single hour shows the nearest term, at most one hour away.
 const {hours,icing,turbulence}=useMemo(()=>!current||time===null?current??NO_DATA:{hours:current.hours.filter(h=>Date.parse(h.time)===time),icing:nearTerms(current.icing,time),turbulence:nearTerms(current.turbulence,time)},[current,time]);
 const grid=hours[0]??icing[0]??turbulence[0],shown=useMemo(()=>{if(!grid)return null;if(view==='conditions')return {picture:flightPicture(conditionCells(hours),grid),labels:[]};const field=hazardField(hours,icing,hazard,turbulence);return {picture:flightPicture(hazardColours(field),grid),labels:hazardLabels(field,grid,6,hazard==='all'||hazard==='thunder'?thunderLabels(hours,grid):[])}},[grid,hours,icing,turbulence,view,hazard]),picture=shown?.picture??null;
 const clock=(value:number|string,options:Intl.DateTimeFormatOptions={weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})=>formatDisplayDateTime(value,timezone,options);
 const place=point??{lat,lon},cell=grid?flightCell(grid,place.lat,place.lon):-1,wants=(...kinds:FlightHazardId[])=>view==='hazards'&&(hazard==='all'||kinds.includes(hazard));
 // Every hour of the shown time counts: a period with one icing term is not a period without icing.
 const times=time!==null?[time]:period?Array.from({length:9},(_,i)=>period.start+(i+1)*HOUR):[],lacking=termGaps({hours,icing,turbulence},times),lack=(name:string,count:number)=>!count?'':count===times.length?`${name}: keine Daten.`:`${name}: ${count} von ${times.length} Stunden ohne Daten.`;
 const gaps=current?[lack('Wetter, Böen und Untergrenze',lacking.hours),wants('icing')?lack('Vereisung',lacking.icing):'',wants('turbulence','cat','shear')?lack('Turbulenz, CAT und Windscherung',lacking.turbulence):''].filter(Boolean).join(' '):'';
 const atHour=(h:FlightHour):FlightData=>({hours:[h],icing:nearTerms(current?.icing??[],Date.parse(h.time)),turbulence:nearTerms(current?.turbulence??[],Date.parse(h.time))});
 const here:FlightData={hours,icing,turbulence,gaps:lacking},total=strongestHazard(here,cell),placeName=point?`Kartenpunkt ${place.lat.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})}° N, ${place.lon.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})}° O`:'Gewählter Ort';
 const retry=<button type="button" onClick={()=>setRevision(v=>v+1)}>Erneut laden</button>;
 // A gap that lasts the whole period is said once below the table, not in every row.
 const always=current&&cell>=0?HAZARD_KINDS.filter(kind=>current.hours.every(h=>hazardAt(kind,atHour(h),cell).level<0)):[];
 return <section className="flight-area" aria-label="Fluggebietskarten">
  <Choice label="Karte" value={view} options={MAPS} onChange={setView}/>
  <Choice label="Zeitraum" value={periodId} options={periods.length?periods.map(p=>[p.id,`${clock(p.start)}–${clock(p.end,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}`] as const):[['near','Nächste 9 Stunden'],['later','9 bis 18 Stunden']] as const} onChange={id=>{setPeriodId(id);setHour(0)}}/>
  <label className="flight-area-time"><span>{time===null?'Ungünstigster Wert im Zeitraum':`Stunde ${clock(time)}`}</span><input type="range" min={0} max={9} value={hour} disabled={!current} aria-label="Stunde im Zeitraum" aria-valuetext={time===null?'gesamter Zeitraum':clock(time)} onChange={e=>setHour(Number(e.target.value))}/><small><span>Gesamt</span><span>+9 h</span></small></label>
  {view==='hazards'?<div className="flight-hazards" role="group" aria-label={`Gefahren, ${placeName}`}><p>{placeName}: stärkste Stufe {time===null?'im Zeitraum':'dieser Stunde'}. Antippen zeigt nur diese Gefahr.</p>
   <HazardTile id="all" name="Alle Gefahren" at={{level:current?total.level:-1,partial:total.missing}} detail="" pressed={hazard==='all'} onPress={()=>setHazard('all')}/>
   {HAZARD_KINDS.map(kind=>{const at=hazardAt(kind,here,cell);return <HazardTile key={kind} id={kind} name={HAZARD_INFO[kind].name} at={at} detail={at.where||at.value} pressed={hazard===kind} onPress={()=>setHazard(kind)}/>})}</div>:null}
  <div className="flight-area-map"><MidMapLibre center={[50.6,8.2]} zoom={4.4} minZoom={3} maxZoom={9} className="flight-area-maplibre" onClick={(latitude,longitude)=>setPoint({lat:latitude,lon:longitude})}>
   <MapFitBounds south={43.6} west={-2.5} north={57.6} east={19} padding={4} maxZoom={6}/>
   <UnifiedVectorBasemap dark={dark} zIndex={-10}/>
   {picture?<ImageQuadLayer id="flight-area" url={picture.url} bounds={picture.bounds} opacity={view==='conditions'?.92:.8} zIndex={10} resampling="nearest"/>:null}
   <UnifiedVectorReference dark={dark}/>
   {shown?.labels.map(l=><HtmlMarker key={`${l.text}-${l.lat}-${l.lon}`} latitude={l.lat} longitude={l.lon} anchor={l.above?'bottom':'center'} zIndex={2} className="flight-area-name" html={`<span${l.above?' class="flight-area-above"':''}>${l.text.replace(' · ','<br>')}</span>`}/>)}
   <HtmlMarker latitude={place.lat} longitude={place.lon} anchor="center" zIndex={3} html='<span class="flight-area-marker" aria-hidden="true"></span>'/>
  </MidMapLibre>
  {!picture?<div className="flight-area-state" role="status">{loading?<><RefreshCw className="spin" size={20}/><span>Modellfelder werden geladen …</span></>:<><AlertTriangle size={20}/><strong>Keine Karte verfügbar</strong><span>{error||(!published?'Der Datendienst hat für diesen Modelllauf noch keine Flugwetterfelder veröffentlicht.':'Für diesen Zeitraum fehlen die Modellfelder.')} Das ist keine Entwarnung.</span>{retry}</>}</div>:null}</div>
  {picture&&error?<p className="flight-area-note" role="alert"><AlertTriangle size={16}/>{error} Der bisherige Stand bleibt sichtbar. {retry}</p>:null}
  {picture&&gaps?<p className="flight-area-note" role="status"><AlertTriangle size={16}/>{gaps} Fehlende Daten sind keine Entwarnung. {current?.failed?retry:null}</p>:null}
  <ul className="flight-area-legend" aria-label="Legende">{view==='conditions'?<><li className="flight-area-legend-title">Farben nach Colour State, nur aus Untergrenze und Nebel</li>{[...COLOUR_STATES].reverse().map(s=><Swatch key={s.code} color={s.color}>{`${s.code} ${s.label}`}</Swatch>)}<Swatch color={FOG.swatch}>{FOG.label}</Swatch></>:<>
   {SEVERITIES.map((s,i)=><Swatch key={s.code} color={s.color}>{`${s.code} ${['leicht','mäßig','stark'][i]}`}</Swatch>)}</>}
   <li><i className="flight-area-missing"/>keine Daten</li>{view==='hazards'&&hazard!=='all'?<li className="flight-area-legend-limits">{HAZARD_INFO[hazard].legend}</li>:null}{view==='hazards'&&hazard==='all'?<li className="flight-area-legend-limits"><details><summary>Kürzel und Grenzwerte</summary>{HAZARD_KINDS.map(kind=><p key={kind}>{HAZARD_INFO[kind].legend}</p>)}</details></li>:null}</ul>
  {current&&cell>=0?<section className="flight-area-point"><h4>{placeName} <small>{displayTimeLabel()}</small></h4><table><thead><tr><th scope="col">Zeit</th>{view==='conditions'?<><th scope="col">Stufe</th><th scope="col">Untergrenze</th><th scope="col">Wetter</th></>:hazard==='all'?<th scope="col">Gefahren, Höhen über Meer</th>:<><th scope="col">Stufe</th><th scope="col">Wert</th><th scope="col">Höhe</th></>}</tr></thead>
   <tbody>{Array.from({length:9},(_,n)=>period!.start+(n+1)*HOUR).map(epoch=>{const h=current.hours.find(v=>Date.parse(v.time)===epoch);return <tr key={epoch} className={time===epoch?'active':''}><th scope="row">{clock(epoch,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}</th>{!h?<td colSpan={3}>keine Daten</td>:view==='conditions'?<><td><StateCode state={colourState(h.ceiling[cell],h.weather[cell])}/></td><td>{ceilingText(h.ceiling[cell])}</td><td>{weatherText(h.weather[cell])}</td></>:<HazardCells data={atHour(h)} hazard={hazard} cell={cell} always={always}/>}</tr>})}</tbody></table>
   {view==='hazards'&&hazard==='all'&&always.length?<small>Im ganzen Zeitraum keine Daten: {always.map(kind=>HAZARD_INFO[kind].name).join(', ')}.</small>:null}
   {point?<button type="button" onClick={()=>setPoint(null)}>Zurück zum gewählten Ort</button>:<small>Karte antippen für einen anderen Punkt.</small>}</section>:null}
  <p className="flight-area-source">{view==='conditions'?'Hauptwolkenuntergrenze über Grund und Wetter aus dem Modell, Grenzwerte wie beim militärischen Colour State. Dieser verlangt auch die Sichtweite; der DWD stellt sie seit 30.11.2026 nicht mehr offen bereit. Der tatsächliche Zustand kann deshalb schlechter sein, etwa bei Dunst, Regen oder Schnee.':'LGT, MOD und SEV sind aus dem Modell abgeleitet; wie stark eine Gefahr wirkt, hängt vom Luftfahrzeug ab. Turbulenz als EDR, dem ICAO-Maß: bis rund 16.000 ft aus der Turbulenzenergie des Modells, von FL180 bis FL390 (CAT) aus Windscherung und Verformung an Jetstream und Fronten, geeicht an Reanalyse und Flugzeugmessungen. Gebirgswellen sind nicht eigens erfasst. Gewitter schließen starke Vereisung und Turbulenz ein; „Echo“ ist die Höhe des 18-dBZ-Radarechos im Modell, die Wolke reicht höher. Vereisung: unterkühltes Wolkenwasser bis 24.500 ft. Turbulenz, Scherung und Vereisung alle 3 Stunden; zwischen Unter- und Obergrenze können Lücken liegen. Böen: Höchstwert der Stunde davor. Nicht mit Pilotenmeldungen verglichen.'} Eigene MID-Übersicht, keine amtliche Flugwetterberatung, kein gemeldeter Colour State und kein GAFOR. {model?`DWD ICON-D2, Lauf ${clock(model.run)} · CC BY 4.0. `:''}Kartenbasis: OpenFreeMap, © OpenMapTiles, © OpenStreetMap-Mitwirkende.</p>
 </section>;
}
