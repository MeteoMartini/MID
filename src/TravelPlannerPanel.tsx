import {ForecastAmountValue} from './ForecastAmountValue';
import {formatWeatherAmount} from './weatherValueFormat';
import {useEffect,useMemo,useRef,useState,type CSSProperties,type FormEvent} from 'react';
import {AlertTriangle,CalendarRange,CheckCircle2,ChevronRight,CloudRain,Droplets,Info,Pencil,Pin,RefreshCw,Snowflake,Sparkles,Sun,Thermometer,Wind} from 'lucide-react';
import {label,searchLocations,wind,type Location,type WindUnit} from './weather';
import {WeatherPictogram} from './WeatherPictogram';
import {addDays,bestTravelWindows,dateRange,daysBetween,fetchTravelClimatology,fetchTravelWaterClimatology,summarizeTravelPeriod,travelSummaryComplete,travelSummaryCoverageValid,travelReferenceCoverageValid,travelReferenceCoverageText,travelNarrative,travelPeriod,type TravelConstraints,type TravelPreference,type TravelWaterClimatology,type TravelWindowResult} from './travelPlanner';
import {loadTravelForecastFusion} from './travelForecastFusion';
import {isNativeDailyForecastSource} from './travelForecastPeriodEvidence';
import {refreshAllTravel,refreshDueTravel,refreshTravelRecord,travelConstraints,windUnitLabel} from './travelRefresh';
import {whenNetworkIdle} from './backgroundNetwork';
import {usePlannerAutoRefresh} from './usePlannerAutoRefresh';
import {TRAVEL_CENTER_UPDATED_EVENT,buildTravelCenterId,deleteTravelCenterRecord,dueTravelRecords,findSameTravelPlan,markTravelCenterOpened,readTravelCenterRecords,travelAnalysedAt,travelRecordEnded,upsertTravelCenterRecord,type TravelAnalysisSnapshot,type TravelCenterRecord} from './travelCenter';
import {Field,FieldGrid,PlaceField} from './design-recoding/PlannerFields';
import {EvidenceValues} from './design-recoding/Evidence';
import {PlanChoices,PlanDisclosure,PlanNotice,PlanSection,PlanStrip,PlanTag,plannerStyles as s} from './design-recoding/Planner';
import {ModuleHead,ModuleTabs} from './design-recoding/ModuleHead';

type Props={initialLocation:Location;advancedMode:boolean;unit:WindUnit};
type PlannerMode='fixed'|'flexible';
type AnalysisState=TravelAnalysisSnapshot;
type TravelWorkspaceView='overview'|'editor'|'detail';
type ValueEvent={target:{value:string}};
type TravelWaterInfo=TravelWaterClimatology;

const MODE_KEY='mid:travel-planner:mode';
const PREFERENCE_KEY='mid:travel-planner:preference';
const START_KEY='mid:travel-planner:start';
const END_KEY='mid:travel-planner:end';
const TRIP_DAYS_KEY='mid:travel-planner:trip-days';

const PREFERENCES:{id:TravelPreference;label:string;detail:string}[]=[
 {id:'balanced',label:'Ausgewogen',detail:'mild, trocken, sonnig und nicht zu windig'},
 {id:'dry',label:'Möglichst trocken',detail:'wenig Niederschlag und wenige klimatologisch erwartete Regentage'},
 {id:'warm',label:'Möglichst warm',detail:'möglichst hohe erwartete Tageshöchstwerte'},
 {id:'cold',label:'Möglichst kalt',detail:'möglichst niedrige erwartete Tageshöchstwerte'},
 {id:'sunny',label:'Möglichst sonnig',detail:'viele Sonnenstunden und wenig Bewölkung'},
 {id:'snow',label:'Hohe Schneelage',detail:'hohe erwartete Schneelage; Klimatologie bleibt Referenz'},
 {id:'calm',label:'Möglichst windarm',detail:'geringe tägliche Windmaxima'}
];

function storageGet(key:string){try{return localStorage.getItem(key)||''}catch{return''}}
function storageSet(key:string,value:string){try{localStorage.setItem(key,value)}catch{}}
function localToday(){try{const parts=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),get=(type:string)=>parts.find(part=>part.type===type)?.value;return`${get('year')}-${get('month')}-${get('day')}`}catch{return new Date().toISOString().slice(0,10)}}
function validStoredDate(key:string,fallback:string){const value=storageGet(key);return /^\d{4}-\d{2}-\d{2}$/.test(value)?value:fallback}
function validStoredTripDays(fallback:number){const value=Number(storageGet(TRIP_DAYS_KEY));return Number.isFinite(value)?Math.max(2,Math.min(42,Math.round(value))):fallback}
function dateValue(value:string){const match=value.match(/^(\d{4})-(\d{2})-(\d{2})$/);return match?new Date(Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3]),12)):new Date(Number.NaN)}
function formatDate(value:string,withYear=false){const date=dateValue(value);return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('de-DE',{timeZone:'UTC',weekday:'short',day:'2-digit',month:'2-digit',year:withYear?'numeric':undefined}).format(date):value}
function formatPeriod(start:string,end:string){const startYear=start.slice(0,4),endYear=end.slice(0,4);return`${formatDate(start,startYear!==endYear)} – ${formatDate(end,true)}`}
function number(value:number,digits=1){return Number.isFinite(value)?new Intl.NumberFormat('de-DE',{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value):'–'}
function travelWind(value:number,unit:WindUnit){return Number.isFinite(value)?wind(value,unit):'–'}
function destinationLabel(location:Location){return[location.icao?`${location.icao} · ${location.name}`:location.name,location.admin1,location.country].filter(Boolean).join(', ')}
function analysedLabel(at:number){return new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(at)}
function preferenceLabel(value:TravelPreference){return PREFERENCES.find(item=>item.id===value)?.label??value}

export default function TravelPlannerPanel({initialLocation,advancedMode,unit}:Props){
 const renderToday=localToday(),initialStart=addDays(renderToday,30),initialEnd=addDays(initialStart,13),storedStart=validStoredDate(START_KEY,initialStart),storedEndRaw=validStoredDate(END_KEY,initialEnd),storedEnd=daysBetween(storedStart,storedEndRaw)>=0?storedEndRaw:storedStart,[destination,setDestination]=useState<Location>(initialLocation),[destinationSource,setDestinationSource]=useState<'current'|'custom'>('current'),[query,setQuery]=useState(''),[searching,setSearching]=useState(false),[searchError,setSearchError]=useState(''),[searchResults,setSearchResults]=useState<Location[]>([]),[mode,setMode]=useState<PlannerMode>(()=>storageGet(MODE_KEY)==='flexible'?'flexible':'fixed'),[start,setStart]=useState(storedStart),[end,setEnd]=useState(storedEnd),[tripDays,setTripDays]=useState(()=>validStoredTripDays(14)),[alternativeGapDays,setAlternativeGapDays]=useState(()=>validStoredTripDays(14)),[preference,setPreference]=useState<TravelPreference>(()=>PREFERENCES.some(item=>item.id===storageGet(PREFERENCE_KEY))?storageGet(PREFERENCE_KEY) as TravelPreference:'balanced'),[minAvgMax,setMinAvgMax]=useState(''),[maxAvgMax,setMaxAvgMax]=useState(''),[maxWetDays,setMaxWetDays]=useState(''),[minSunHours,setMinSunHours]=useState(''),[maxWind,setMaxWind]=useState(''),[minSnowDepth,setMinSnowDepth]=useState(''),[loading,setLoading]=useState(false),[error,setError]=useState(''),[analysis,setAnalysis]=useState<AnalysisState|null>(null),[activeIndex,setActiveIndex]=useState(0),[waterInfo,setWaterInfo]=useState<TravelWaterInfo|null>(null),[waterError,setWaterError]=useState(''),[savedTrips,setSavedTrips]=useState<TravelCenterRecord[]>(()=>readTravelCenterRecords()),[selectedTripId,setSelectedTripId]=useState<string|null>(null),[workspaceView,setWorkspaceView]=useState<TravelWorkspaceView>(()=>readTravelCenterRecords().length?'overview':'editor'),searchController=useRef<AbortController|null>(null),analysisController=useRef<AbortController|null>(null);
 useEffect(()=>()=>{searchController.current?.abort();analysisController.current?.abort()},[]);
 const selectedTripIdRef=useRef(selectedTripId);selectedTripIdRef.current=selectedTripId;
 const [refreshing,setRefreshing]=useState<string|null>(null),[refreshError,setRefreshError]=useState('');
 /** target: Reise-ID, 'all' auf Anforderung oder 'auto' beim Öffnen. */
 async function refreshTrips(target:string){
  if(target==='auto')await whenNetworkIdle();if(refreshing||target==='auto'&&!dueTravelRecords().length)return;setRefreshing(target);setRefreshError('');
  try{const failed=target==='auto'?(await refreshDueTravel()).failed:target==='all'?(await refreshAllTravel()).failed:Number(!await refreshTravelRecord(target));if(failed&&target!=='auto')setRefreshError(`${failed===1?'Eine Reise konnte':`${failed} Reisen konnten`} nicht aktualisiert werden. Der letzte Stand bleibt erhalten.`)}
  finally{setRefreshing(null)}
 }
 usePlannerAutoRefresh(()=>{void refreshTrips('auto')});
 useEffect(()=>{const sync=()=>{const records=readTravelCenterRecords(),shown=records.find(item=>item.id===selectedTripIdRef.current);setSavedTrips(records);if(shown)setAnalysis(current=>current&&(shown.analysis.analysedAt??0)>(current.analysedAt??0)?shown.analysis:current)};window.addEventListener(TRAVEL_CENTER_UPDATED_EVENT,sync);window.addEventListener('storage',sync);return()=>{window.removeEventListener(TRAVEL_CENTER_UPDATED_EVENT,sync);window.removeEventListener('storage',sync)}},[]);
 const preferenceInfo=PREFERENCES.find(item=>item.id===preference)??PREFERENCES[0],constraints=useMemo<TravelConstraints>(()=>travelConstraints({minAvgMax,maxAvgMax,maxWetDays,minSunHours,maxWind,minSnowDepth},unit),[minAvgMax,maxAvgMax,maxWetDays,minSunHours,maxWind,minSnowDepth,unit]),active=analysis?.windows[activeIndex]??analysis?.windows[0],span=dateRange(start,end).length,minAlternativeGapDays=Math.max(1,Math.ceil(tripDays/2)),snowDepthRequired=mode==='fixed'||(mode==='flexible'&&(preference==='snow'||Number.isFinite(constraints.minSnowDepthCm)));
 useEffect(()=>{if(destinationSource==='current')setDestination(initialLocation)},[destinationSource,initialLocation]);
 useEffect(()=>{storageSet(START_KEY,start)},[start]);
 useEffect(()=>{storageSet(END_KEY,end)},[end]);
 useEffect(()=>{storageSet(TRIP_DAYS_KEY,String(tripDays))},[tripDays]);
 useEffect(()=>{if(daysBetween(start,end)<0)setEnd(start)},[start,end]);
 function updateStart(next:string){setStart(next);if(daysBetween(next,end)<0)setEnd(next)}
 function updateEnd(next:string){setEnd(daysBetween(start,next)<0?start:next)}
 useEffect(()=>{
  if(!analysis||!active){setWaterInfo(null);setWaterError('');return}
  const controller=new AbortController();let cancelled=false;setWaterError('');
  fetchTravelWaterClimatology(destination,active.start,active.end,controller.signal).then(info=>{if(cancelled||controller.signal.aborted)return;setWaterInfo(info);setWaterError('')}).catch(reason=>{if(cancelled||controller.signal.aborted)return;setWaterInfo(null);setWaterError(reason instanceof Error?reason.message:'Historische Wassertemperatur ist vorübergehend nicht verfügbar.')});
  return()=>{cancelled=true;controller.abort()}
 },[analysis,active?.start,active?.end,destination.latitude,destination.longitude,destination.id]);

 async function runSearch(event:FormEvent){event.preventDefault();const value=query.trim();if(value.length<2){setSearchError('Bitte mindestens zwei Zeichen eingeben.');return}searchController.current?.abort();const controller=new AbortController();searchController.current=controller;setSearching(true);setSearchError('');try{const results=await searchLocations(value,controller.signal);setSearchResults(results);if(!results.length)setSearchError('Kein passender Ort gefunden.')}catch(reason){if(!controller.signal.aborted)setSearchError(reason instanceof Error?reason.message:'Ortssuche fehlgeschlagen.')}finally{if(searchController.current===controller&&!controller.signal.aborted)setSearching(false)}}
 function chooseLocation(location:Location,source:'current'|'custom'='custom'){setDestination(location);setDestinationSource(source);setSearchResults([]);setQuery('');setSearchError('')}
 function changeMode(next:PlannerMode){setMode(next);storageSet(MODE_KEY,next);setAnalysis(null);setError('')}
 async function analyse(event:FormEvent){
  event.preventDefault();setError('');setAnalysis(null);setWaterInfo(null);setWaterError('');setActiveIndex(0);
  if(!destination){setError('Bitte zuerst einen Zielort auswählen.');return}
  if(!span||span<1){setError('Der gewählte Zeitraum ist ungültig.');return}
  if(span>120){setError('Der auswertbare Zeitraum ist auf 120 Tage begrenzt.');return}
  if(mode==='flexible'&&(tripDays<2||tripDays>42||tripDays>span)){setError('Die Reisedauer muss zwischen 2 und 42 Tagen liegen und in den Suchzeitraum passen.');return}
  const includeSnowDepth=snowDepthRequired;setLoading(true);storageSet(PREFERENCE_KEY,preference);
  analysisController.current?.abort();const controller=new AbortController();analysisController.current=controller;
  try{
   const climateDataset=await fetchTravelClimatology(destination,includeSnowDepth,controller.signal);if(mode==='flexible'&&preference==='snow'&&!climateDataset.snowDepthIncluded)throw new Error(climateDataset.snowDepthWarning||'Historische Schneehöhe ist derzeit nicht verfügbar; „Hohe Schneelage“ kann deshalb nicht belastbar optimiert werden.');
   const fusion=await loadTravelForecastFusion(destination,climateDataset,start,end,controller.signal).catch(reason=>{if(controller.signal.aborted)throw reason;return{dataset:climateDataset,sourceMode:'Nur Klimatologie' as const,sourceDetail:`Aktuelle Modellquellen konnten nicht vollständig ausgewertet werden; ${climateDataset.source} (${climateDataset.referencePeriod}) bleibt die Basis.`,modelSharePct:0,modelFamilyCount:0,modelCoveredDays:0,modelSources:[] as string[],sourceStatuses:[] as import('./travelForecastFusion').TravelForecastSourceStatus[],warnings:[reason instanceof Error?reason.message:String(reason)]}}),dataset=fusion.dataset;let windows:TravelWindowResult[];
   if(mode==='fixed'){
    const points=travelPeriod(dataset,start,end);if(points.length!==span)throw new Error('Für den gewählten Zeitraum fehlen Tageswerte.');const summary=summarizeTravelPeriod(points);windows=[{start,end,points,summary,score:0,meetsAll:true,unmet:[]}];
   }else{
    const candidates=bestTravelWindows(dataset,start,end,tripDays,preference,constraints,120);windows=[];for(const candidate of candidates){if(windows.some(existing=>Math.abs(daysBetween(existing.start,candidate.start))<alternativeGapDays))continue;windows.push(candidate);if(windows.length>=3)break}
   }
   if(!windows.length)throw new Error('Innerhalb des Suchzeitraums konnte kein für Präferenz und Bedingungen ausreichend belegtes Reisezeitfenster gebildet werden.');let initialWater:TravelWaterInfo|null=null;try{initialWater=await fetchTravelWaterClimatology(destination,windows[0].start,windows[0].end,controller.signal);setWaterError('')}catch(reason){if(controller.signal.aborted)throw reason;setWaterError(reason instanceof Error?reason.message:'Historische Wassertemperatur ist vorübergehend nicht verfügbar.')}setWaterInfo(initialWater);setAnalysis({windows,snowDepthIncluded:dataset.snowDepthIncluded,snowDepthWarning:dataset.snowDepthWarning,referencePeriod:dataset.referencePeriod,source:dataset.source,sourceMode:fusion.sourceMode,sourceDetail:fusion.sourceDetail,modelSharePct:fusion.modelSharePct,modelFamilyCount:fusion.modelFamilyCount,modelCoveredDays:fusion.modelCoveredDays,modelSources:fusion.modelSources,sourceStatuses:fusion.sourceStatuses,sourceWarnings:fusion.warnings,analysedAt:Date.now()});setSelectedTripId(null);setWorkspaceView('detail');
  }catch(reason){if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Klimatologische Auswertung fehlgeschlagen.')}finally{if(analysisController.current===controller&&!controller.signal.aborted)setLoading(false)}
 }
 function applyRecord(record:TravelCenterRecord,view:TravelWorkspaceView){
  setDestination(record.location);setDestinationSource('custom');setMode(record.mode);setStart(record.start);setEnd(record.end);setTripDays(record.tripDays);setAlternativeGapDays(record.alternativeGapDays);setPreference(record.preference);setMinAvgMax(record.constraintInputs.minAvgMax);setMaxAvgMax(record.constraintInputs.maxAvgMax);setMaxWetDays(record.constraintInputs.maxWetDays);setMinSunHours(record.constraintInputs.minSunHours);setMaxWind(record.constraintInputs.maxWind);setMinSnowDepth(record.constraintInputs.minSnowDepth);setAnalysis(record.analysis);setActiveIndex(Math.max(0,Math.min(record.analysis.windows.length-1,record.activeIndex)));setWaterInfo(record.waterInfo);setSelectedTripId(record.id);markTravelCenterOpened(record.id);setWorkspaceView(view);setError('');setWaterError('');
 }
 function pinCurrentTrip(){
  if(!analysis||!active)return;const now=Date.now(),previous=(selectedTripId?savedTrips.find(item=>item.id===selectedTripId):null)??findSameTravelPlan(savedTrips,{location:destination,mode,start,end,tripDays}),id=previous?.id??buildTravelCenterId(destination,active.start,active.end),record:TravelCenterRecord={id,title:destination.name,location:destination,mode,start,end,tripDays,alternativeGapDays,preference,constraintInputs:{minAvgMax,maxAvgMax,maxWetDays,minSunHours,maxWind,minSnowDepth},activeIndex,createdAt:previous?.createdAt??now,updatedAt:now,lastOpenedAt:now,analysis,waterInfo};upsertTravelCenterRecord(record);setSavedTrips(readTravelCenterRecords());setSelectedTripId(id);setWorkspaceView('detail');
 }
 function unpinTrip(record:TravelCenterRecord){deleteTravelCenterRecord(record.id);const records=readTravelCenterRecords();setSavedTrips(records);if(selectedTripId===record.id){setSelectedTripId(null);if(workspaceView!=='editor')setWorkspaceView(records.length?'overview':'editor')}}
 function startNewTrip(){setSelectedTripId(null);setAnalysis(null);setWaterInfo(null);setWaterError('');setError('');setWorkspaceView('editor')}
 const selectedTrip=selectedTripId?savedTrips.find(item=>item.id===selectedTripId)??null:null,activeTrips=savedTrips.filter(record=>!travelRecordEnded(record));
 function refreshSelectedTrip(record:TravelCenterRecord){if(record.activeIndex!==activeIndex)upsertTravelCenterRecord({...record,activeIndex});void refreshTrips(record.id)}
 return <section className={`${s.stack} ${s.root}`}>
  <ModuleHead title="Reisewetter & Reiseplaner" titleHidden description="Geplante Reisen festpinnen, meteorologische Eckdaten vergleichen und bei Bedarf vollständig auswerten." aside="Prognose · Witterung · Klima"/>

  <ModuleTabs label="Reise-Center" active={workspaceView} items={[
   {id:'overview',label:'Übersicht',detail:`${savedTrips.length} festgepinnt`,onSelect:()=>setWorkspaceView(savedTrips.length?'overview':'editor')},
   {id:'editor',label:'Planung',detail:'Anlegen, ändern',onSelect:()=>setWorkspaceView('editor')},
   {id:'detail',label:'Details',detail:'Auswertung',disabled:!analysis||!active,onSelect:()=>{if(analysis&&active)setWorkspaceView('detail')}}
  ]}/>

  {workspaceView==='overview'&&<PlanSection title="Festgepinnte Reisen" note="Eckdaten der letzten Auswertung" aside={<div className={s.actions}><button type="button" className="primary" onClick={startNewTrip}><CalendarRange size={16}/>Neue Reise</button>{activeTrips.length?<button type="button" className="secondary" onClick={()=>void refreshTrips('all')} disabled={Boolean(refreshing)}><RefreshCw className={refreshing?'spin':undefined} size={16}/>{refreshing?'Wird aktualisiert …':'Alle aktualisieren'}</button>:null}</div>}>
   {refreshError&&<div className="error" role="status">{refreshError}</div>}
   {savedTrips.length?<div className={s.cards}>{savedTrips.map(record=>{const window=record.analysis.windows[record.activeIndex]??record.analysis.windows[0],summary=window?.summary;if(!summary)return null;const complete=travelSummaryComplete(summary,record.analysis.snowDepthIncluded)&&travelReferenceCoverageValid(window.points,record.analysis.snowDepthIncluded);return <article key={record.id} className={s.card} data-active={record.id===selectedTripId||undefined}>
    <div className={s.corner}><button type="button" onClick={()=>unpinTrip(record)} aria-label="Reise lösen" title="Reise lösen"><Pin size={18} fill="currentColor"/></button></div>
    <div className={s.title}><strong>{record.title||record.location.name}</strong><small>{formatPeriod(window.start,window.end)} · {record.mode==='flexible'?preferenceLabel(record.preference):'Fester Zeitraum'}</small></div>
    {complete?<EvidenceValues items={[
     {id:'temperature',label:<><Thermometer size={14}/>Höchst / Tiefst</>,value:`${number(summary.avgMax,0)}° / ${number(summary.avgMin,0)}°`},
     {id:'rain',label:<><CloudRain size={14}/>Niederschlag</>,value:formatWeatherAmount(summary.precipitationTotal,'precipitation'),meta:`≈ ${number(summary.wetDaysExpected,0)} Regentage · Klima`},
     {id:'sun',label:<><Sun size={14}/>Sonne/Tag</>,value:`${number(summary.sunshinePerDay)} h`},
     {id:'wind',label:<><Wind size={14}/>Windmaximum</>,value:travelWind(summary.windMaxMean,unit)},
     record.analysis.snowDepthIncluded&&Number.isFinite(summary.snowDepthMean)?{id:'snow',label:<><Snowflake size={14}/>Schneehöhe</>,value:formatWeatherAmount(summary.snowDepthMean,'snowDepth')}:{id:'snow',label:<><Snowflake size={14}/>Schneefall</>,value:`Σ ${formatWeatherAmount(summary.snowfallTotal,'snowfall')}`},
     ...(record.waterInfo?[{id:'water',label:<><Droplets size={14}/>Wasser</>,value:`${number(record.waterInfo.temperature)} °C`}]:[])
    ]}/>:<PlanNotice tone="watch" icon={<AlertTriangle size={16}/>}><strong>Analyse aktualisieren</strong>Abdeckung unvollständig oder nicht geprüft</PlanNotice>}
    <p className={s.source}>Stand {analysedLabel(travelAnalysedAt(record))} · {record.analysis.sourceMode||'Klimatologie'} · {record.analysis.source}</p>
    <div className={s.actions}><button type="button" className="primary" onClick={()=>applyRecord(record,'detail')}>Details <ChevronRight size={16}/></button><button type="button" className="secondary" onClick={()=>applyRecord(record,'editor')}><Pencil size={16}/>Bearbeiten</button>{!travelRecordEnded(record)?<button type="button" className="secondary" onClick={()=>void refreshTrips(record.id)} disabled={Boolean(refreshing)} aria-label={`Reise ${record.title||record.location.name} aktualisieren`} title="Aktualisieren"><RefreshCw className={refreshing===record.id||refreshing==='all'?'spin':undefined} size={16}/></button>:null}</div>
   </article>})}</div>:<div className={s.empty}><CalendarRange size={18}/><span>Noch keine Reise festgepinnt.</span><button type="button" className="primary" onClick={startNewTrip}>Erste Reise planen</button></div>}
  </PlanSection>}

  {workspaceView==='editor'&&<>
  <PlaceField
   caption={destinationSource==='current'?'Aktuell ausgewählter MID-Ort':'Ausgewähltes Reiseziel'}
   name={destinationLabel(destination)}
   detail={`${number(destination.latitude,2)}°, ${number(destination.longitude,2)}°${Number.isFinite(destination.elevation)?` · ${Math.round(Number(destination.elevation))} m ü. NHN`:''}`}
   actions={<button type="button" className="secondary" onClick={()=>chooseLocation(initialLocation,'current')}>Aktueller MID-Ort</button>}
   searchLabel="Anderes Reiseziel suchen" inputLabel="Reiseziel suchen" placeholder="Ort, Region, Reiseziel oder ICAO" resultsLabel="Reiseziele"
   query={query} onQuery={setQuery} onSearch={runSearch} searching={searching} error={searchError} results={searchResults} onChoose={chooseLocation}
  />

  <PlanChoices label="Planungsart" detailed value={mode} onChange={changeMode} options={[
   {id:'fixed',label:'Fester Zeitraum',detail:'Erwartbares Klima anzeigen',icon:<CalendarRange size={18}/>},
   {id:'flexible',label:'Bestes Zeitfenster',detail:'Kürzere Reise im Suchraum finden',icon:<Sparkles size={18}/>}
  ]}/>

  <form className={s.stack} onSubmit={analyse}>
   <FieldGrid><Field label={mode==='fixed'?'Reisebeginn':'Suchzeitraum von'}><input type="date" value={start} onChange={(event:ValueEvent)=>updateStart(event.target.value)}/></Field><Field label={mode==='fixed'?'Reiseende':'Suchzeitraum bis'}><input type="date" value={end} min={start} onChange={(event:ValueEvent)=>updateEnd(event.target.value)}/></Field>{mode==='flexible'&&<><Field label="Gewünschte Reisedauer" unit="Tage"><input type="number" min="2" max="42" value={tripDays} onChange={(event:ValueEvent)=>{const next=Math.max(2,Math.min(42,Number(event.target.value)||2));setTripDays(next);setAlternativeGapDays(next)}}/></Field><Field label="Mindestabstand Alternativen" unit="Tage" hint="Standard: Reisedauer · Minimum: 50 % der Reisedauer"><input type="number" min={minAlternativeGapDays} max="120" value={alternativeGapDays} onChange={(event:ValueEvent)=>setAlternativeGapDays(Math.max(minAlternativeGapDays,Math.min(120,Number(event.target.value)||minAlternativeGapDays)))}/></Field></>}</FieldGrid>
   {mode==='flexible'&&<><Field label="Optimieren für" hint={preferenceInfo.detail}><select value={preference} onChange={(event:ValueEvent)=>setPreference(event.target.value as TravelPreference)}>{PREFERENCES.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></Field>{preference==='snow'&&<PlanNotice icon={<Snowflake size={16}/>}><strong>Schneehöhe ist das Optimierungskriterium</strong>MID lädt dafür die historische Schneehöhe automatisch. Kumulierter Schneefall wird separat zusätzlich ausgewiesen und bestimmt nicht das beste Zeitfenster.</PlanNotice>}</>}
   {mode==='flexible'&&<PlanDisclosure title="Eigene Bedingungen" detail="optional"><FieldGrid><Field label="Mind. Ø Tageshöchstwert" unit="°C"><input inputMode="decimal" value={minAvgMax} onChange={(event:ValueEvent)=>setMinAvgMax(event.target.value)} placeholder="z. B. 24"/></Field><Field label="Max. Ø Tageshöchstwert" unit="°C"><input inputMode="decimal" value={maxAvgMax} onChange={(event:ValueEvent)=>setMaxAvgMax(event.target.value)} placeholder="z. B. 5"/></Field><Field label="Max. erwartete Regentage (Klima)" unit="Tage"><input inputMode="decimal" value={maxWetDays} onChange={(event:ValueEvent)=>setMaxWetDays(event.target.value)} placeholder="z. B. 3"/></Field><Field label="Mind. Sonne pro Tag" unit="h"><input inputMode="decimal" value={minSunHours} onChange={(event:ValueEvent)=>setMinSunHours(event.target.value)} placeholder="z. B. 6"/></Field><Field label="Max. Ø Windmaximum" unit={windUnitLabel(unit)}><input inputMode="decimal" value={maxWind} onChange={(event:ValueEvent)=>setMaxWind(event.target.value)} placeholder={unit==='kn'?'z. B. 15':unit==='kmh'?'z. B. 25':unit==='ms'?'z. B. 7':'z. B. 16'}/></Field><Field label="Mind. Ø Tagesmax.-Schneehöhe" unit="cm"><input type="number" inputMode="numeric" min="0" step="1" value={minSnowDepth} onChange={(event:ValueEvent)=>setMinSnowDepth(event.target.value)} placeholder="z. B. 30"/></Field></FieldGrid><p>Regentage beziehen sich auf die Klimahäufigkeit ≥ 1 mm/Tag, nicht auf aktuelle Modell-PoP. Leere Felder werden nicht berücksichtigt. Bei „Hohe Schneelage“ oder einer Mindestschneehöhe lädt MID automatisch zusätzliche historische Schneehöhendaten.</p></PlanDisclosure>}
   <div className={s.actions}><button type="submit" className="primary" disabled={loading}>{loading?<RefreshCw className="spin" size={17}/>:mode==='flexible'?<Sparkles size={17}/>:<CalendarRange size={17}/>} {loading?'Prognose & Klima werden ausgewertet …':mode==='flexible'?'Bestes Reisezeitfenster finden':'Reisewetter auswerten'}</button></div>
  </form>
  </>}

  {workspaceView!=='overview'&&error&&<div className="error">{error}</div>}
  {workspaceView!=='overview'&&loading&&<PlanNotice icon={<RefreshCw className="spin" size={18}/>}><strong>Prognose, Witterung und Klimareferenz werden zusammengeführt</strong>{snowDepthRequired?'Zusätzlich wird die Schneehöhenreferenz berücksichtigt; Quellen außerhalb ihres gültigen Horizonts werden nicht unnötig geladen.':'MID lädt nur Quellen, deren Prognosehorizont den gewählten Reisezeitraum tatsächlich erreicht.'}</PlanNotice>}

  {workspaceView==='detail'&&analysis&&active&&(!travelSummaryCoverageValid(active.summary,analysis.snowDepthIncluded)||!travelReferenceCoverageValid(active.points,analysis.snowDepthIncluded))&&<PlanSection title={formatPeriod(active.start,active.end)} note="Gespeicherte Reise"><PlanNotice tone="watch" icon={<AlertTriangle size={16}/>}>Die gespeicherte Analyse besitzt noch keinen vollständigen Abdeckungs-, Referenzjahr- und Schwellenwertnachweis. Bitte neu auswerten; Reise und Einstellungen bleiben gespeichert.</PlanNotice><div className={s.actions}><button type="button" className="primary" onClick={()=>setWorkspaceView('editor')}><RefreshCw size={16}/>Analyse aktualisieren</button></div></PlanSection>}
  {workspaceView==='detail'&&analysis&&active&&travelSummaryCoverageValid(active.summary,analysis.snowDepthIncluded)&&travelReferenceCoverageValid(active.points,analysis.snowDepthIncluded)&&<div className={s.stack}>
   <article className={s.card}>
    <div className={s.title} style={{'--corner':0} as CSSProperties}><strong>{formatPeriod(active.start,active.end)}</strong><small>{destinationLabel(destination)} · {active.summary.days} Tage{mode==='flexible'?` · ${preferenceLabel(preference)}`:''}</small></div>
    <div className={s.tags}><PlanTag>{mode==='flexible'?'Empfohlenes Reisefenster':'Erwartbares Reisewetter'}</PlanTag>{mode==='flexible'&&(active.meetsAll?<PlanTag tone="good"><CheckCircle2 size={14}/>Bedingungen erfüllt</PlanTag>:<PlanTag tone="watch"><AlertTriangle size={14}/>Beste Annäherung</PlanTag>)}</div>
    <div className={s.expanded}><p>{travelNarrative(active.summary,preference,analysis.snowDepthIncluded,analysis.sourceMode)}</p>
     {!active.meetsAll&&active.unmet.length>0&&<PlanNotice tone="watch" icon={<AlertTriangle size={16}/>}><strong>Nicht vollständig erfüllt</strong>{active.unmet.join(' · ')}</PlanNotice>}
     <div className={s.actions}>{selectedTrip?<button type="button" className="primary" onClick={()=>refreshSelectedTrip(selectedTrip)} disabled={Boolean(refreshing)||travelRecordEnded(selectedTrip)}><RefreshCw className={refreshing?'spin':undefined} size={16}/>{refreshing?'Wird aktualisiert …':'Reise aktualisieren'}</button>:<button type="button" className="primary" onClick={pinCurrentTrip}><Pin size={16}/>Reise festpinnen</button>}<button type="button" className="secondary" onClick={()=>setWorkspaceView('editor')}><Pencil size={16}/>Planung bearbeiten</button></div>
     {selectedTrip&&<p className={s.source}>Stand {analysedLabel(travelAnalysedAt(selectedTrip))}</p>}
     {refreshError&&<div className="error" role="status">{refreshError}</div>}
    </div>
   </article>
   {mode==='flexible'&&analysis.windows.length>1&&<PlanChoices label="Alternative Reisezeiträume" detailed value={String(activeIndex)} onChange={id=>setActiveIndex(Number(id))} options={analysis.windows.map((window,index)=>({id:String(index),label:formatPeriod(window.start,window.end),detail:index===0?'Beste Wahl':`Alternative ${index}`}))}/>}
   {analysis.snowDepthWarning&&<PlanNotice icon={<Snowflake size={16}/>}>{analysis.snowDepthWarning} Kumulierter Schneefall bleibt separat verfügbar, ersetzt aber keine Schneehöhenbewertung.</PlanNotice>}
   {waterError&&<PlanNotice icon={<Droplets size={16}/>}>{waterError} Die übrige Reiseklimatologie bleibt davon unberührt; MID versucht die SST beim nächsten Abruf erneut.</PlanNotice>}
   {Object.entries(active.summary.coverage??{}).some(([field,row])=>(analysis.snowDepthIncluded||!['snowDepthMean','snowCoverDaysExpected'].includes(field))&&row.valid<row.total)&&<PlanNotice tone="watch" icon={<AlertTriangle size={16}/>}>– bedeutet nicht vollständig belegt. Fehlende Tage werden nicht als 0 gerechnet.</PlanNotice>}
   <EvidenceValues items={[
    {id:'temperature',label:<><Thermometer size={14}/>Temperatur</>,value:`${number(active.summary.avgMax)} / ${number(active.summary.avgMin)} °C`,meta:`Ø Höchst / Tiefst · häufig ${number(active.summary.avgMaxP25)}–${number(active.summary.avgMaxP75)} °C`},
    {id:'precipitation',label:<><CloudRain size={14}/>Niederschlag</>,value:formatWeatherAmount(active.summary.precipitationTotal,'precipitation'),meta:Number.isFinite(active.summary.wetDaysExpected)?`Klima: rund ${Math.round(active.summary.wetDaysExpected)} Tage mit ≥ 1 mm`:'Regentage nicht vollständig belegt'},
    {id:'sunshine',label:<><Sun size={14}/>Sonnenschein</>,value:`${number(active.summary.sunshinePerDay)} h/Tag`,meta:`${number(active.summary.sunshineTotal)} h im Zeitraum`},
    {id:'wind',label:<><Wind size={14}/>Wind</>,value:travelWind(active.summary.windMaxMean,unit),meta:'Ø tägliches Windmaximum'},
    {id:'snow',label:<><Snowflake size={14}/>{mode==='fixed'||analysis.snowDepthIncluded?'Schneelage':'Schneefall'}</>,value:analysis.snowDepthIncluded&&Number.isFinite(active.summary.snowDepthMean)?formatWeatherAmount(active.summary.snowDepthMean,'snowDepth'):mode==='fixed'?'—':`${formatWeatherAmount(active.summary.snowfallTotal,'snowfall')}`,meta:analysis.snowDepthIncluded?`Ø Tagesmax.-Schneehöhe (Stundenwerte)${Number.isFinite(active.summary.snowCoverDaysExpected)?` · ≥ 1 cm etwa ${number(Number(active.summary.snowCoverDaysExpected))} Tage`:''} · Schneefall Σ ${formatWeatherAmount(active.summary.snowfallTotal,'snowfall')}`:mode==='fixed'?`Modellierte Schneehöhe derzeit nicht verfügbar · Schneefall Σ ${formatWeatherAmount(active.summary.snowfallTotal,'snowfall')}`:'kumulierter langjähriger Schneefall im Zeitraum'},
    ...(waterInfo?[{id:'water',label:<><Droplets size={14}/>Wassertemperatur</>,value:`${number(waterInfo.temperature)} °C`,meta:`NOAA-OISST-Mittel für den Reisezeitraum · ${waterInfo.referencePeriod} · nächstes Meeresgitter ${number(waterInfo.gridDistanceKm,0)} km`}]:[])
   ]}/>
   <PlanSection title={analysis.sourceMode==='Nur Klimatologie'?'Typische Bedingungen im Zeitraum':active.points.every(point=>!isNativeDailyForecastSource(point.forecastSource))?'Typische Klimatage, ergänzt um verfügbare Wochen-/Monatstrends':active.points.some(point=>!isNativeDailyForecastSource(point.forecastSource))?(analysis.sourceMode==='Modellprognose + Klima'||analysis.sourceMode==='Prognose + Witterung + Klima'?'Prognosetage und langfristige Klimareferenz getrennt ausgewiesen':'Klimatologie und belegte Trends nach Horizont getrennt'):'Modellgestützte Erwartung mit Klimareferenz'} note={analysis.sourceMode==='Nur Klimatologie'?'KLIMAVERLAUF':active.points.every(point=>!isNativeDailyForecastSource(point.forecastSource))?'KLIMA UND WITTERUNGSTREND':active.points.some(point=>!isNativeDailyForecastSource(point.forecastSource))?(analysis.sourceMode==='Modellprognose + Klima'||analysis.sourceMode==='Prognose + Witterung + Klima'?'PROGNOSE UND KLIMA':'KLIMA UND TREND'):'ERWARTETER VERLAUF'}><PlanStrip label="Tage im Reisezeitraum">{active.points.map(point=>{const longRange=!isNativeDailyForecastSource(point.forecastSource),source=point.forecastSource||'Nur Klimatologie';return <article key={point.date} className={s.slot} aria-label={`${formatDate(point.date)}: ${longRange?'Typischer Klimatag, '+source:source}`}><time>{formatDate(point.date)}</time><span className={s.icon} title={longRange?'Klimatologischer Tageswert statt Tagesprognose':source}>{longRange?<CalendarRange size={20} aria-hidden="true"/>:Number.isFinite(point.weatherCode)?<WeatherPictogram code={point.weatherCode} day title={label(point.weatherCode)}/>:<span className={s.missing} role="img" aria-label="Wetterart nicht belegt">–</span>}</span><strong>{number(point.maxMean,0)}° / {number(point.minMean,0)}°</strong><small title={source}>{longRange?(point.forecastSource?'Trend + Klima':'Nur Klima'):point.forecastSource?'Prognose':'Klima'}</small>{!longRange&&<span title="Prognostizierte Tagesmenge als Mengenklasse; keine Unsicherheitsgrenzen"><CloudRain size={14}/><ForecastAmountValue value={point.precipitationMean}/></span>}<span title="Klimatologische Häufigkeit ≥ 1 mm pro Tag; keine aktuelle Tagesprognose"><CloudRain size={14}/>Klima {number(point.wetProbability,0)} %</span><span title="Sonnenschein"><Sun size={14}/>{number(point.sunshineMeanHours)} h</span>{analysis.snowDepthIncluded&&Number.isFinite(point.snowDepthMean)&&<span title="Schneehöhe"><Snowflake size={14}/>{formatWeatherAmount(point.snowDepthMean,'snowDepth')}</span>}</article>})}</PlanStrip></PlanSection>
   <PlanDisclosure icon={<Info size={18}/>} defaultOpen={advancedMode} title={analysis.sourceMode||'Nur Klimatologie'} detail={analysis.modelCoveredDays?`${analysis.modelCoveredDays} Tage modellgestützt · Ø ${analysis.modelSharePct??0} % aktueller Modellanteil · ${analysis.modelFamilyCount??0} unabhängige Modellfamilien`:`Klimatologische Referenz ${analysis.referencePeriod}`}><p>{analysis.sourceDetail||`Quelle: ${analysis.source} · Referenzperiode ${analysis.referencePeriod}`}</p><p>Historische Referenzjahre: MID verlangt je Feld mindestens 24/30, am 29. Februar 7/8. Keine stille Schaltjahrinterpolation. Tagesmittel aus Tmax/Tmin sind Näherungen. Schneehöhe: Mittel der stündlich ermittelten Tagesmaxima, modelliert; kein kontinuierliches Maximum. Feste API-Zeitbasis, kein historischer Sommerzeitwechsel. Schneehöhe ≥ 1 cm: mindestens ein entsprechender Stundenwert je vollständiger Tagesreihe.</p><p><strong>Geringste Tagesabdeckung je Feld:</strong> {[['Tmax','max'],['Tmin','min'],['T-Mittel','pairedMean'],['Regen','precipitation'],['Sonne','sunshine'],['Wind','wind'],['Schnee','snowfall'],['Wolken','cloud'],...(analysis.snowDepthIncluded?[['Schneehöhe','snowDepth']]:[])].map(([label,field])=>label+': '+travelReferenceCoverageText(active.points,field)).join(' · ')}</p>{analysis.modelSources?.length?<p><strong>Verwendete Modellfamilien:</strong> {analysis.modelSources.join(' · ')}</p>:null}
    {analysis.sourceStatuses?.length?<EvidenceValues items={analysis.sourceStatuses.map(status=>({id:status.id,label:status.state==='used'?'verwendet':status.state==='outside-horizon'?'außerhalb Horizont':'nicht verfügbar',value:status.label,meta:`${status.coverage}${status.parameters.length?` · ${status.parameters.join(', ')}`:''}. ${status.detail}`}))}/>:null}
    {analysis.sourceWarnings?.length?<PlanNotice tone="watch" icon={<AlertTriangle size={16}/>}>{analysis.sourceWarnings.join(' · ')}</PlanNotice>:null}
    <p className={s.source}>Basis: {analysis.source} · Referenzperiode {analysis.referencePeriod}. {advancedMode?'Operationelle Prognosen dominieren nur innerhalb ihres belastbaren Horizonts. Subseasonal-/Seasonal-Anomalien werden gegen modellkonsistente Hindcasts bzw. unabhängige Modellfamilien interpretiert und mit wachsendem Vorlauf zur lokalen Klimatologie hin regularisiert.':'Je weiter der Reisetermin entfernt ist, desto stärker dient die Klimatologie als Referenz statt einer scheinpräzisen Tagesvorhersage.'}</p>
   </PlanDisclosure>
  </div>}
  {workspaceView!=='overview'&&<PlanDisclosure icon={<Info size={18}/>} title="So entsteht die Auswertung" detail="Prognose, Witterung und Klima je nach Vorlauf"><p>MID nutzt für konkrete Reisetermine zuerst die tatsächlich verfügbare Prognoseskala: operationelle Multi-Modell-Ensembles bis etwa Tag 14, danach gedämpfte EC46-Wochenanomalien mit GEFS-Gegenprüfung nur bei belegter nativer Klimavergleichbarkeit und ab Tag 47 nur noch schwach gewichtete Saisonanomalien. Mit wachsendem Vorlauf gewinnt die ERA5-Seamless-Klimatologie 1991–2020 bewusst an Gewicht; nicht verfügbare Parameter bleiben klimatologisch. Dadurch werden Mittelfrist- und Witterungssignale übernommen, ohne für weit entfernte Tage Scheingenauigkeit zu erzeugen. Für Küstenorte bleibt NOAA OISST v2.1 die klimatologische Wassertemperatur-Referenz.</p></PlanDisclosure>}
 </section>;
}
