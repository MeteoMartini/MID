import {useMemo,useState,type ReactNode} from 'react';
import {AlertTriangle,Cloud,Clock3,Eye,MapPin,Plane,RefreshCw,Snowflake,Umbrella,Wind,Zap} from 'lucide-react';
import {fetchWorkerJson} from './workerClient';
import {displayInputFromUtc,displayTimeLabel,formatDisplayDateTime,utcInputFromDisplay} from './timeDisplay';
import {altitudeInputFromFlightLevel,compass,flightLevelFromAltitudeInput,formatSelectedAltitudeLabel,hazardRuns,hazardTransitionWindow,flightProfileValue,formatAltitudeBand,nearestRegion,normalizeFlightLevel,officialCoverage,officialSignals,routeOverview,timeBoundRoute,routeTimeAtFraction,runWhere,verticalHazardDetail,verticalHazardRuns,type CrossSectionData,type HazardRun,type Severity} from './flightRouteBriefing';
import {Field,FieldGrid} from './design-recoding/PlannerFields';
import {EvidenceValues} from './design-recoding/Evidence';
import {PlanDisclosure,PlanNotice,PlanSection,PlanTag,plannerStyles as plan} from './design-recoding/Planner';
import s from './design-recoding/Aviation.module.css';

const ROUTE_KEY='mid:flightCrossSection:route';
const MODEL_KEY='mid:flightCrossSection:model';
const FL_KEY='mid:flightCrossSection:flightLevel';
const SAMPLES_KEY='mid:flightCrossSection:samples';
const START_KEY='mid:flightCrossSection:start';
const END_KEY='mid:flightCrossSection:end';
const CORRIDOR_KEY='mid:flightCrossSection:corridorKm';
const ALTITUDE_MODE_KEY='mid:flightCrossSection:altitudeMode';

type ModelOption={id:string;label:string;detail:string};
type AltitudeMode='fl'|'agl';
const MODELS:ModelOption[]=[
 {id:'best_match',label:'Best Match',detail:'ortsabhängig optimierte Modellwahl'},
 {id:'dwd_icon_eu',label:'DWD ICON-EU',detail:'Europa · hohe räumliche Auflösung'},
 {id:'ecmwf_ifs',label:'ECMWF IFS',detail:'global · robuste synoptische Entwicklung'},
 {id:'ncep_gfs025',label:'NOAA GFS 0,25°',detail:'global · lange Vorhersage'},
 {id:'dwd_icon',label:'DWD ICON Global',detail:'global · DWD-Modell'}
];

function storageGet(key:string,fallback:string){try{return localStorage.getItem(key)??fallback}catch{return fallback}}
function storageSet(key:string,value:string){try{localStorage.setItem(key,value)}catch{}}
function utcInput(date:Date){return date.toISOString().slice(0,16)}
function initialStart(){const saved=storageGet(START_KEY,'');if(saved)return saved;const date=new Date();date.setUTCMinutes(0,0,0);date.setUTCHours(date.getUTCHours()+1);return utcInput(date)}
function initialEnd(start:string){const saved=storageGet(END_KEY,'');if(saved)return saved;const date=new Date(`${start}:00Z`);date.setUTCHours(date.getUTCHours()+2);return utcInput(date)}
function parseUtcInput(value:string){const parsed=Date.parse(`${value}:00Z`);return Number.isFinite(parsed)?new Date(parsed).toISOString():''}
function routeCodes(value:string){const upper=value.toUpperCase(),explicit=[...upper.matchAll(/\b[A-Z]{4}\b/g)].map(match=>match[0]);return explicit.length?explicit:upper.split(/[^A-Z0-9]+/).map(item=>item.trim()).filter(Boolean)}
function initialFlightLevel(){const stored=Number(storageGet(FL_KEY,'100'));return normalizeFlightLevel(Number.isFinite(stored)?Math.max(0,Math.min(550,stored)):100)}
function initialAltitudeMode(level:number):AltitudeMode{const stored=storageGet(ALTITUDE_MODE_KEY,'');if(stored==='agl'&&level<50)return'agl';if(stored==='fl'&&level>=50)return'fl';return level<50?'agl':'fl'}
function timeLabel(value:string){return formatDisplayDateTime(value,undefined,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}
function dateTimeLabel(value:string){return formatDisplayDateTime(value,undefined,{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}
function hazardIcon(kind:HazardRun['kind']|'cloud'){const Icon=kind==='icing'?Snowflake:kind==='turbulence'||kind==='wind'?Wind:kind==='convection'?Zap:kind==='visibility'?Eye:kind==='precipitation'?Umbrella:Cloud;return <Icon size={18} aria-hidden="true"/>}
/** Time labels already carry their zone (LT/UTC); a span names it once. */
function timeSpan(from:string,to:string){const a=timeLabel(from),b=timeLabel(to),zone=b.match(/ \S+$/)?.[0]??'';return a===b?b:`${zone&&a.endsWith(zone)?a.slice(0,-zone.length):a}–${b}`}
function hazardTimeWindow(data:CrossSectionData,run:Pick<HazardRun,'startIndex'|'endIndex'>){const timing=hazardTransitionWindow(data,run),entry=timing.fromRouteStart?'ab Start':timeSpan(timing.entryFrom,timing.entryTo),exit=timing.toRouteEnd?'bis Landung':timeSpan(timing.exitFrom,timing.exitTo);return`Eintritt ${entry} · Austritt ${exit}`}
type Finding={id:string;icon:ReactNode;label:string;severity:Severity;detail:string;where:string;when:string;source?:string};
/** One list for model diagnostics, vertical profile and official signals: what, how serious, where and when. */
function Findings({title,note,items,clear}:{title:string;note:string;items:readonly Finding[];clear?:{title:string;detail:string;open?:boolean}}){
 return <PlanSection title={title} level={6} note={note}>
  {clear?<PlanNotice tone={clear.open?'watch':'info'} icon={clear.open?<AlertTriangle size={18} aria-hidden="true"/>:<Plane size={18} aria-hidden="true"/>}><strong>{clear.title}</strong>{clear.detail}</PlanNotice>:null}
  {items.length?<ul className={s.list}>{items.map(item=><li key={item.id}><PlanNotice tone={item.severity} icon={item.icon}><div className={s.finding}><strong>{item.label}</strong><PlanTag tone={item.severity}>{item.severity==='caution'?'kritisch':'beachten'}</PlanTag></div><p>{item.detail}</p><div className={s.meta}><span><MapPin size={14} aria-hidden="true"/>{item.where}</span><span><Clock3 size={14} aria-hidden="true"/>{item.when}</span>{item.source?<span>{item.source}</span>:null}</div></PlanNotice></li>)}</ul>:null}
 </PlanSection>;
}

export default function CrossSectionPanel(){
 const initialLevel=initialFlightLevel(),initialMode=initialAltitudeMode(initialLevel),[start,setStart]=useState(initialStart),[end,setEnd]=useState(()=>initialEnd(initialStart())),[route,setRoute]=useState(()=>storageGet(ROUTE_KEY,'EDDG_EDDF')),[flightLevel,setFlightLevel]=useState(initialLevel),[altitudeMode,setAltitudeMode]=useState<AltitudeMode>(initialMode),[altitudeInput,setAltitudeInput]=useState(()=>altitudeInputFromFlightLevel(initialMode,initialLevel)),[model,setModel]=useState(()=>storageGet(MODEL_KEY,'best_match')),[samples,setSamples]=useState(()=>Math.max(17,Math.min(49,Number(storageGet(SAMPLES_KEY,'25'))||25))),[corridorKm,setCorridorKm]=useState(()=>Math.max(20,Math.min(120,Number(storageGet(CORRIDOR_KEY,'40'))||40))),[loading,setLoading]=useState(false),[error,setError]=useState(''),[data,setData]=useState<CrossSectionData|null>(null);
 const codes=routeCodes(route),validRoute=codes.length>=2&&codes.length<=8&&codes.every(code=>/^[A-Z]{4}$/.test(code)),modelOption=MODELS.find(item=>item.id===model)??MODELS[0],runs=useMemo(()=>data?hazardRuns(data):[],[data]),verticalRuns=useMemo(()=>data?verticalHazardRuns(data):[],[data]),official=useMemo(()=>data?officialSignals(data):[],[data]),coverage=useMemo(()=>data?officialCoverage(data):null,[data]),overview=useMemo(()=>data?routeOverview(data,runs):null,[data,runs]);
 function resolvedAltitude(){const raw=String(altitudeInput).trim();if(!raw)return null;const numeric=Number(raw.replace(',','.'));return flightLevelFromAltitudeInput(altitudeMode,numeric)}
 function commitAltitude(){const resolved=resolvedAltitude();if(resolved===null){setAltitudeInput(altitudeInputFromFlightLevel(altitudeMode,flightLevel));return flightLevel}setFlightLevel(resolved);setAltitudeInput(altitudeInputFromFlightLevel(altitudeMode,resolved));return resolved}
 function changeAltitudeMode(next:AltitudeMode){const current=resolvedAltitude()??flightLevel,nextLevel=next==='agl'?Math.min(49,current):Math.max(50,current);setAltitudeMode(next);setFlightLevel(nextLevel);setAltitudeInput(altitudeInputFromFlightLevel(next,nextLevel));storageSet(ALTITUDE_MODE_KEY,next)}
 async function generate(){
  const startIso=parseUtcInput(start),endIso=parseUtcInput(end);if(!validRoute){setError('Bitte 2 bis 8 gültige ICAO-Kennungen mit Leerzeichen, Bindestrich oder Unterstrich eingeben.');return}if(!startIso||!endIso||Date.parse(endIso)<Date.parse(startIso)){setError('Start- und Landezeit müssen gültig sein; die Landung darf nicht vor dem Start liegen.');return}
  const resolvedFlightLevel=resolvedAltitude();if(resolvedFlightLevel===null){setError('Bitte eine gültige Flughöhe eingeben.');return}const normalizedFlightLevel=normalizeFlightLevel(resolvedFlightLevel);setFlightLevel(normalizedFlightLevel);setAltitudeInput(altitudeInputFromFlightLevel(altitudeMode,normalizedFlightLevel));setLoading(true);setError('');storageSet(ROUTE_KEY,codes.join('_'));storageSet(MODEL_KEY,model);storageSet(FL_KEY,String(normalizedFlightLevel));storageSet(ALTITUDE_MODE_KEY,altitudeMode);storageSet(SAMPLES_KEY,String(samples));storageSet(CORRIDOR_KEY,String(corridorKm));storageSet(START_KEY,start);storageSet(END_KEY,end);
  try{const response=await fetchWorkerJson<CrossSectionData>('flight-cross-section',{route:codes.join('_'),start:startIso,end:endIso,flight_level:normalizedFlightLevel,model,samples,corridor_km:Math.round(corridorKm)},{purpose:'meteogram',timeoutMs:62000});/* Die Stufe wird erst hier ausgewertet; der Datendienst gibt für den Boden (0) fälschlich FL100 zurück. */setData(timeBoundRoute({...response,flightLevel:normalizedFlightLevel}));setFlightLevel(normalizedFlightLevel)}catch(reason){setError(reason instanceof Error?reason.message:String(reason))}finally{setLoading(false)}
 }
 const runFindings=(list:readonly (HazardRun|ReturnType<typeof verticalHazardRuns>[number])[],prefix:string,detail:(run:never)=>string):Finding[]=>data?list.map((run,index)=>({id:`${prefix}-${run.kind}-${run.startIndex}-${index}`,icon:hazardIcon(run.kind),label:run.label,severity:run.severity,detail:detail(run as never),where:runWhere(data,run),when:hazardTimeWindow(data,run)})):[];
 const missingOfficial=coverage?.missingSources.length?` Ohne Antwort: ${coverage.missingSources.join(', ')}.`:'';
 return <section className={plan.stack} data-mid-view="route-briefing">
  <p className={plan.source}>Gefahren entlang der Route, am gewählten Flugniveau und passend zu Start- und Landezeit. Quellen: Modellprofil und ICAO-Produkte.</p>
  <form className={s.form} onSubmit={event=>{event.preventDefault();void generate()}}>
   <Field label="Route · Location Indicators" hint="2–8 Orte in Flugrichtung; ICAO-Codes werden direkt erkannt, Codes in Kombination mit Flughafennamen ebenfalls."><input value={route} onChange={event=>setRoute(event.target.value.toUpperCase())} placeholder="EDDG EDDL EDDF" autoCapitalize="characters" spellCheck={false}/></Field>
   <div className={s.times}>
    <Field label={`Start · ${displayTimeLabel()}`}><input type="datetime-local" value={displayInputFromUtc(start)} onChange={event=>setStart(utcInputFromDisplay(event.target.value))} step="300"/></Field>
    <Field label={`Landung · ${displayTimeLabel()}`}><input type="datetime-local" value={displayInputFromUtc(end)} onChange={event=>setEnd(utcInputFromDisplay(event.target.value))} step="300"/></Field>
    <Field label="Flughöhe" hint={altitudeMode==='agl'?'0–4900 ft AGL · Eingabe in 100-ft-Schritten. Ab 5000 ft bitte FL wählen.':'FL050–FL550 · Eingabe in FL; beim Verlassen auf Zehner gerundet.'}><div className={s.altitude}><select value={altitudeMode} onChange={event=>changeAltitudeMode(event.target.value as AltitudeMode)} aria-label="Höheneinheit"><option value="fl">FL</option><option value="agl">ft AGL</option></select><input type="number" inputMode="numeric" min={altitudeMode==='agl'?0:50} max={altitudeMode==='agl'?4900:550} step={altitudeMode==='agl'?100:10} value={altitudeInput} onChange={event=>setAltitudeInput(event.target.value)} onBlur={commitAltitude} aria-label={altitudeMode==='agl'?'Flughöhe in Fuß über Grund':'Flight Level'}/></div></Field>
   </div>
   <PlanDisclosure title="Modell und Analyseraum" detail={`${modelOption.label} · ${samples} Streckenpunkte · ${corridorKm} km Korridor`}><FieldGrid>
    <Field label="Modell" hint={modelOption.detail}><select value={model} onChange={event=>setModel(event.target.value)}>{MODELS.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></Field>
    <Field label="Streckendichte" hint="Mehr Punkte erhöhen Orts- und Zeitauflösung."><select value={samples} onChange={event=>setSamples(Number(event.target.value))}><option value="17">17 · schnell</option><option value="25">25 · ausgewogen</option><option value="33">33 · detailliert</option><option value="41">41 · hoch</option><option value="49">49 · maximal</option></select></Field>
    <Field label="Analysekorridor" hint="Breiter Korridor reduziert falsche Ortsgenauigkeit und erfasst Gefahren neben der Ideallinie."><select value={corridorKm} onChange={event=>setCorridorKm(Number(event.target.value))}><option value="20">20 km · ±10 km</option><option value="40">40 km · ±20 km</option><option value="60">60 km · ±30 km</option><option value="80">80 km · ±40 km</option><option value="120">120 km · ±60 km</option></select></Field>
   </FieldGrid></PlanDisclosure>
   <button type="submit" className="primary" disabled={loading||!validRoute}>{loading?<RefreshCw className="spin" size={16}/>:<Plane size={16}/>} {loading?'Strecke wird analysiert …':'Streckenbriefing erstellen'}</button>
  </form>
  <PlanNotice tone="watch" icon={<AlertTriangle size={18} aria-hidden="true"/>}>Automatisiertes Screening aus Druckniveaumodellen plus verfügbaren ICAO-Flugwetterprodukten. Kein Ersatz für ein vorgeschriebenes amtliches Flugwetterbriefing.</PlanNotice>
  {error?<PlanNotice tone="caution" icon={<AlertTriangle size={18} aria-hidden="true"/>}><span role="alert">{error}</span></PlanNotice>:null}
  {data&&overview&&coverage?<>
   <PlanSection title={data.route.replaceAll('_',' → ')} note={`${Math.round(data.totalDistanceKm)} km · ${formatSelectedAltitudeLabel(data.flightLevel)} · ${dateTimeLabel(data.startTime)} → ${dateTimeLabel(data.endTime)} · ${data.modelLabel}`} aside={<PlanTag tone={overview.danger?'caution':overview.watch||overview.missingProfile?'watch':'info'}>{overview.danger?`${overview.danger} kritisch`:overview.watch?`${overview.watch} beachten`:overview.missingProfile?'Profil unvollständig · keine Entwarnung':'keine markante Modellgefahr'}</PlanTag>}>
    <EvidenceValues className={s.values} items={[
     {id:'findings',label:'Modellhinweise',value:`${overview.danger} kritisch · ${overview.watch} beachten`,tone:overview.danger?'caution':overview.watch?'watch':undefined},
     {id:'wind',label:'Höhenwind',value:overview.missingProfile||overview.maxWind===null?'unvollständig':`max. ${Math.round(overview.maxWind)} kt`},
     {id:'cloud',label:'Bewölkung am Flugniveau',value:overview.missingProfile||overview.meanCloud===null?'unvollständig':`Ø ${Math.round(overview.meanCloud)} %`},
     {id:'freezing',label:'Nullgradniveau',value:overview.freezingMin===null?'–':formatAltitudeBand(overview.freezingMin,overview.freezingMax??overview.freezingMin)}
    ]}/>
    {overview.missingProfile&&(overview.danger||overview.watch)?<PlanNotice tone="watch" icon={<AlertTriangle size={18} aria-hidden="true"/>}><strong>Profil unvollständig</strong>Weitere Gefahren sind auf der Strecke nicht ausgeschlossen.</PlanNotice>:null}
   </PlanSection>
   <Findings title="Gefahren am gewählten Flugniveau" note="Modelldiagnostik · Wann und in welchem größeren Raum ist etwas zu erwarten?" items={runFindings(runs,'level',(run:HazardRun)=>run.detail)} clear={runs.length?undefined:{open:overview.missingProfile,title:overview.missingProfile?'Profil unvollständig – Gefahren nicht vollständig beurteilbar.':'Keine markante Modellgefahr am gewählten Flugprofil.',detail:'Amtliche Meldungen und lokale Start-/Landebedingungen trotzdem separat prüfen.'}}/>
   <Findings title="Vertikalprofil" note="Bewölkung, Vereisung, Turbulenz, Konvektion und Wind über die Höhe" items={runFindings(verticalRuns,'vertical',(run:ReturnType<typeof verticalHazardRuns>[number])=>verticalHazardDetail(run,data.corridorKm??corridorKm))} clear={verticalRuns.length?undefined:{open:overview.missingVertical,title:overview.missingVertical?'Profildaten unvollständig – vertikale Gefahren nicht vollständig beurteilbar.':'Keine markante vertikale Modellschicht im Streckenkorridor.',detail:'Dünne oder modellseitig nicht aufgelöste Schichten bleiben möglich; amtliches Briefing prüfen.'}}/>
   <Findings title="Amtliche und operative Signale" note="Route, Start und Ziel" items={official.map(({checkpoint,signal},index)=>{const region=nearestRegion(data,checkpoint.fraction),place=region?.label?`Raum ${region.label} · ${checkpoint.label}`:checkpoint.label;return{id:`${checkpoint.id}-${signal.kind}-${index}`,icon:<AlertTriangle size={18} aria-hidden="true"/>,label:signal.label,severity:signal.level==='caution'?'caution':'watch',detail:signal.detail,where:`${place} · etwa km ${Math.round(checkpoint.distanceKm/10)*10}`,when:`${timeLabel(routeTimeAtFraction(data,checkpoint.fraction))}`,source:signal.source}})} clear={coverage.state==='none'?{open:true,title:'Amtliche Quellen nicht erreichbar – keine Entwarnung.',detail:`Für diese Strecke liegt keine amtliche Prüfung vor. Bitte das amtliche Flugwetterbriefing nutzen.${missingOfficial}`}:coverage.state==='partial'?{open:true,title:'Amtliche Prüfung unvollständig – keine Entwarnung.',detail:`${coverage.unchecked.length?`Nicht geprüft: ${coverage.unchecked.join(', ')}.`:'Nicht alle Quellen haben geantwortet.'}${missingOfficial}`}:official.length?undefined:{title:'Keine markanten amtlichen Signale an den geprüften Streckenpunkten.',detail:'Verfügbare Quellen wurden für Start, En-route und Ziel geprüft; Zugänge können regional unterschiedlich sein.'}}/>
   <PlanSection title="Streckenpunkte" level={6} note={`Überflugzeit und Wind in ${formatSelectedAltitudeLabel(data.flightLevel)}`}><EvidenceValues className={s.values} items={data.waypoints.map((waypoint,index)=>{const point=data.points.reduce((best,row)=>Math.abs(row.fraction-waypoint.fraction)<Math.abs(best.fraction-waypoint.fraction)?row:best,data.points[0]),speed=flightProfileValue(point,data.flightLevel,'windSpeed'),direction=flightProfileValue(point,data.flightLevel,'windDirection');return{id:`${waypoint.id}-${index}`,label:`${waypoint.id} · km ${Math.round(waypoint.distanceKm)}`,value:speed===null?'Wind –':`${compass(direction)} / ${Math.round(speed)} kt`,meta:`${timeLabel(routeTimeAtFraction(data,waypoint.fraction))} · ${waypoint.name||'Flugplatz'}`}})}/></PlanSection>
   <p className={plan.source}>Quelle: {data.source}. Gefahren werden bewusst räumlich zusammengefasst: größere Städte/Gebiete und ein {Math.round(data.corridorKm??corridorKm)} km breiter Korridor statt punktgenauer Scheingenauigkeit.</p>
  </>:null}
  {!data&&!loading&&!error?<div className={plan.empty}><Plane size={24} aria-hidden="true"/><span>Route, Zeit und Flughöhe festlegen. MID untersucht die Strecke in Flugrichtung und nennt relevante Gefahren mit Ort und erwartetem Zeitfenster.</span></div>:null}
 </section>;
}
