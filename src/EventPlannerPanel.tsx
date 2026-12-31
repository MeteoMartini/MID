import {ForecastWindowAmount} from './ForecastAmountValue';
import {useEffect,useMemo,useRef,useState,type CSSProperties,type FormEvent} from 'react'
import {BellRing,CalendarRange,ChevronDown,ChevronLeft,CloudLightning,CloudRain,Eye,Info,MapPin,Pencil,Plane,RefreshCw,Search,ShieldAlert,ShieldCheck,Snowflake,Star,Sun,Thermometer,Trash2,Wind} from 'lucide-react'
import {WeatherPictogram} from './WeatherPictogram'
import {label,searchLocations,wind,type Hour,type Location,type WindUnit} from './weather'
import {EVENT_CENTER_OPEN_EVENT,EVENT_CENTER_UPDATED_EVENT,buildEventCenterId,compareEventPlanFreshness,compareEventPlans,deleteEventCenterRecord,eventCenterStartEpoch,eventStatusLabel,isEventCenterRecordExpired,markEventCenterOpened,normalizeStoredFlightPlan,readEventCenterRecords,toggleEventCenterFavorite,upsertEventCenterRecord,type EventActivity,type EventCenterRecord,type EventEnvironment,type EventPlan,type EventSummary,type EventTimelinePoint} from './eventCenter'
import {EventSummaryPrecipitationIcon,EventSummaryValues,EventWeatherIcon} from './EventSummaryValues'
import {EvidenceSection,EvidenceValues} from './design-recoding/Evidence'
import {PlanChoices,PlanDisclosure,PlanNotice,PlanSection,PlanStrip,PlanTag,plannerStyles as s} from './design-recoding/Planner'
import type {ForecastFusionResult} from './forecastFusion'
import {precipitationParts} from './precipitation'
import {formatUvi} from './format'
import {AppInfoHint} from './AppInfoPopover'
import {buildEventPlan} from './eventWeatherEngine'
import {usePlannerAutoRefresh} from './usePlannerAutoRefresh'
import {refreshAllEventWeather,refreshEventWeather,refreshStaleEventWeather,type EventWeatherRefreshReason} from './eventWeatherRefresh'
import {MidDisclosure} from './UiPrimitives'
import {sunshineHoursLabel,sunshineMinutesLabel} from './sunshineDuration'
import {normalizeEventFlightHazardSummary} from './eventAviation'
import {buildEventOutfitHint,eventHeatGuidance,eventPrecipitationProbability} from './eventRecommendationPolicy'
import {Field,FieldGrid,PlaceField} from './design-recoding/PlannerFields';
import {ModuleHead,ModuleTabs} from './design-recoding/ModuleHead';

type Props={initialLocation:Location;advancedMode:boolean;unit:WindUnit;canonicalHours?:Hour[];canonicalFusion?:ForecastFusionResult|null;canonicalWeatherTwinApplied?:boolean;backgroundOnly?:boolean}
type ValueEvent={target:{value:string}}

const EVENT_LOCATION_KEY='mid:event-planner:location'
const EVENT_VALUES_KEY='mid:event-planner:values'
const EVENT_SORT_KEY='mid:event-center:sort'
type EventSortMode='chronological'|'favorites'|'updated'|'title'
type EventWorkspaceView='overview'|'editor'|'detail'

type EventRefreshMode='auto'|'manual'|'overview'|'detail'

const ENVIRONMENT_OPTIONS:{id:EventEnvironment;label:string;detail:string}[]=[
 {id:'indoor',label:'Indoor',detail:'Wetter wirkt vor allem auf An- und Abreise'},
 {id:'outdoor',label:'Outdoor',detail:'Bedingungen am Veranstaltungsort stehen im Fokus'},
 {id:'covered',label:'Überdacht',detail:'Teilweise geschützt, Wind und Schlagregen relevant'}
]

const ACTIVITY_OPTIONS:{id:EventActivity;label:string;detail:string}[]=[
 {id:'general',label:'Allgemein',detail:'ohne besondere Schwerpunktsetzung'},
 {id:'running',label:'Laufen',detail:'Temperatur, Regen, Wind und Untergrund'},
 {id:'cycling',label:'Radfahren',detail:'Wind, Nässe und UTCIe Temperatur'},
 {id:'hiking',label:'Wandern',detail:'Regen, Sicht und Wind beachten'},
 {id:'skiing',label:'Skifahren',detail:'Kälte, Wind und winterliche Bedingungen'},
 {id:'climbing',label:'Klettern',detail:'Wind, Niederschlag und Felsfeuchte'},
 {id:'football',label:'Fußball',detail:'Nässe, Wind und Belastungssteuerung'},
 {id:'tennis',label:'Tennis',detail:'Wind und Regen besonders wichtig'},
 {id:'golf',label:'Golf',detail:'Wind, Gewitter und Platznässe'},
 {id:'gym',label:'Gym',detail:'Anreise und Hitze-/Kältekomfort'},
 {id:'yoga',label:'Yoga',detail:'ruhige, milde Bedingungen bevorzugt'},
 {id:'watersports',label:'Wassersport',detail:'Wind und Schauer im Fokus'},
 {id:'city',label:'Stadt / Event',detail:'Outfit, Schirme und Wegezeiten'},
 {id:'concert',label:'Konzert / Bühne',detail:'Publikums- und Aufenthaltskomfort'},
 {id:'flight',label:'Flug',detail:'Sicht, Wolkenuntergrenze, Wind, Gewitter, Vereisung und Turbulenz'}
]

const ACTIVITY_CHOICES=ACTIVITY_OPTIONS.map(option=>option.id==='flight'?{...option,icon:<Plane size={14}/>}:option)

function storageGet(key:string){try{return localStorage.getItem(key)||''}catch{return''}}
function storageSet(key:string,value:string){try{localStorage.setItem(key,value)}catch{}}
function storedLocation(){try{const parsed=JSON.parse(storageGet(EVENT_LOCATION_KEY)) as Location;return Number.isFinite(parsed?.latitude)&&Number.isFinite(parsed?.longitude)?parsed:null}catch{return null}}
function localToday(timezone?:string){try{const parts=new Intl.DateTimeFormat('en-CA',{...(timezone?{timeZone:timezone}:{}),year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),get=(type:string)=>parts.find(part=>part.type===type)?.value;return`${get('year')}-${get('month')}-${get('day')}`}catch{return new Date().toISOString().slice(0,10)}}
function addDays(value:string,days:number){const match=value.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!match)return value;const date=new Date(Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3]),12));date.setUTCDate(date.getUTCDate()+days);return date.toISOString().slice(0,10)}
function formatNumber(value:number|null|undefined,digits=0){if(value==null||!Number.isFinite(Number(value)))return'–';return new Intl.NumberFormat('de-DE',{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(Number(value))}
function eventSunshineLabel(seconds:number|null|undefined){return sunshineHoursLabel(seconds)}
function formatDate(value:string){const date=new Date(`${value}T12:00:00Z`);return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'}).format(date):value}
function formatClock(value:string){return value.slice(0,5)}
function destinationLabel(location:Location){return[location.icao?`${location.icao} · ${location.name}`:location.name,location.admin1,location.country].filter(Boolean).join(', ')}
function modelStamp(value?:string){if(!value)return'–';const date=new Date(value);return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(date):value}
function parseStoredValues(){try{return JSON.parse(storageGet(EVENT_VALUES_KEY)||'{}') as Partial<{title:string;date:string;startTime:string;endTime:string;environment:EventEnvironment;activity:EventActivity}>}catch{return{}}}
function storedSortMode():EventSortMode{const value=storageGet(EVENT_SORT_KEY);return value==='favorites'||value==='updated'||value==='title'?value:'chronological'}
function sortEvents(records:EventCenterRecord[],mode:EventSortMode,now=Date.now()){const chronological=(a:EventCenterRecord,b:EventCenterRecord)=>eventCenterStartEpoch(a)-eventCenterStartEpoch(b)||(b.updatedAt||0)-(a.updatedAt||0);return [...records].sort((a,b)=>{const aExpired=isEventCenterRecordExpired(a,now),bExpired=isEventCenterRecordExpired(b,now);if(aExpired!==bExpired)return aExpired?1:-1;if(mode==='favorites'&&a.isFavorite!==b.isFavorite)return a.isFavorite?-1:1;if(mode==='updated')return(b.updatedAt||0)-(a.updatedAt||0)||chronological(a,b);if(mode==='title')return(a.title||a.location.name).localeCompare(b.title||b.location.name,'de-DE',{sensitivity:'base'})||chronological(a,b);if(aExpired&&bExpired)return eventCenterStartEpoch(b)-eventCenterStartEpoch(a)||(b.updatedAt||0)-(a.updatedAt||0);return chronological(a,b)})}
function environmentLabel(value:EventEnvironment){return ENVIRONMENT_OPTIONS.find(item=>item.id===value)?.label??value}
function activityLabel(value:EventActivity){return ACTIVITY_OPTIONS.find(item=>item.id===value)?.label??value}
function eventWeatherPart(point:EventTimelinePoint){
 const present=[point.weatherCode,point.precipitation,point.rain,point.showers,point.snowfall].some(value=>typeof value==='number'&&Number.isFinite(value)&&value>=0);
 if(!present)return null;
 return precipitationParts({time:point.time,precipitation:point.precipitation??Number.NaN,rain:point.rain??Number.NaN,showers:point.showers??Number.NaN,snowfall:point.snowfall??Number.NaN,probability:point.precipitationProbability??Number.NaN,code:point.weatherCode??Number.NaN,temperature:point.temperature??undefined,humidity:point.humidity??undefined,cloud:point.cloud??undefined,lowCloud:point.lowCloud??undefined,cape:point.cape??undefined,liftedIndex:point.liftedIndex??undefined,convectiveInhibition:point.convectiveInhibition??undefined,sunshineDuration:point.sunshineDuration??undefined,isDay:point.isDay});
}
function eventProbabilityLabel(value:number|null|undefined):string{
 return typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100?`${formatNumber(value)} %`:'nicht verfügbar';
}
function eventTemperatureLabel(value:number|null|undefined):string{
 return typeof value==='number'&&Number.isFinite(value)?`${formatNumber(value)}°`:'Temperatur nicht verfügbar';
}
function eventTimelineWeatherLabel(point:EventTimelinePoint):string{
 return point.weatherLabel||(typeof point.weatherCode==='number'&&Number.isFinite(point.weatherCode)?label(point.weatherCode):'Wetterlage nicht verfügbar');
}
function EventTimelinePrecipitationProbability({point}:{point:EventTimelinePoint}){const type=eventWeatherPart(point)?.type,title=type==='snow'||type==='snowGrains'||type==='snowStars'||type==='iceCrystals'||type==='icePellets'||type==='snowShowers'||type==='graupelShowers'||type==='hailShowers'?'Wahrscheinlichkeit festen Niederschlags':type==='sleet'||type==='sleetShowers'||type==='wintryAfterThunder'?'Wahrscheinlichkeit winterlichen/gemischten Niederschlags':type==='thunderstorm'||type==='thunderstormHail'?'Gewitter-/Niederschlagswahrscheinlichkeit':type==='freezingRain'||type==='freezingDrizzle'?'Wahrscheinlichkeit gefrierenden Niederschlags':'Niederschlagswahrscheinlichkeit',icon=type==='snow'||type==='snowGrains'||type==='snowStars'||type==='iceCrystals'||type==='icePellets'||type==='snowShowers'||type==='graupelShowers'||type==='hailShowers'||type==='sleet'||type==='sleetShowers'||type==='wintryAfterThunder'?<Snowflake size={14}/>:type==='thunderstorm'||type==='thunderstormHail'?<CloudLightning size={14}/>:<CloudRain size={14}/>;return <span title={title} aria-label={`${title}: ${eventProbabilityLabel(point.precipitationProbability)}`}>{icon}<b>{eventProbabilityLabel(point.precipitationProbability)}</b></span>}
function eventPrecipProbability(summary:EventSummary){return eventPrecipitationProbability(summary)}
function eventPrecipLabel(summary:EventSummary){const base=summary.precipitationTypeLabel||'Niederschlag';return summary.precipitationProbabilitySource==='hourly-window-average-fallback'?`${base} · Stunden-PoP-Mittel`:base}

function buildOutfitHint(summary:EventSummary,environment:EventEnvironment,activity:EventActivity){
 if(activity==='flight'){const flight=normalizeEventFlightHazardSummary(summary.flightHazards);if(!flight||!Array.isArray(flight.officialSignals)||flight.officialEvidenceState!=='current'||(flight.officialValidUntil??0)<Date.now()||flight.assessmentComplete!==true)return'Flugwetterdaten erneut prüfen';const active=flight.items.filter(item=>item.level!=='none').map(item=>item.label);return active.length?`Prüfschwerpunkte: ${active.slice(0,3).join(' · ')}`:'Keine markante Flugwetter-Einschränkung im Screening'}
 return buildEventOutfitHint(summary,environment,activity)
}
function buildTimingHint(summary:EventSummary,activity:EventActivity,environment:EventEnvironment){
 if(activity==='flight'){const level=normalizeEventFlightHazardSummary(summary.flightHazards)?.overall;return level==='caution'?'Flugwetterprodukte vor Durchführung zwingend neu prüfen':level==='watch'?'Flugwetterlage vor Abflug gezielt verifizieren':'METAR/TAF vor Abflug aktualisieren'}
 if(summary.coverageComplete===false)return'Datengrundlage unvollständig; vor dem Termin erneut aktualisieren'
 if((eventPrecipProbability(summary)??0)>=75)return'Zeitreserve und geeigneten Witterungsschutz vorsehen'
 if((summary.windMax??0)>=18||(summary.gustMax??0)>=28)return'Exponierte Bereiche und windempfindliche Aufbauten besonders berücksichtigen'
 const heat=eventHeatGuidance(summary,environment,activity);if(heat)return heat.behavior
 return'nach aktuellem Stand keine markante wetterbedingte Einschränkung'
}
function eventCompactRange(record:EventCenterRecord){return`${formatDate(record.date)} · ${formatClock(record.startTime)}–${formatClock(record.endTime)}`}
function aviationVisibility(value:number|null|undefined){if(value===null||value===undefined)return'–';const n=Number(value);if(!Number.isFinite(n))return'–';if(n<1000)return`${Math.max(50,Math.round(n/50)*50)} m`;if(n<10000)return`${new Intl.NumberFormat('de-DE',{minimumFractionDigits:n<3000?1:0,maximumFractionDigits:1}).format(n/1000)} km`;return'≥ 10 km'}
function aviationCeiling(value:number|null|undefined){if(value===null||value===undefined)return'–';const n=Number(value);if(!Number.isFinite(n))return'–';if(n<100)return'unter 100 ft AGL';return`${Math.round(n/100)*100} ft AGL`} 
function flightHazardDetail(item:{id:string;detail:string;source?:string;value?:number;unit?:'kt'|'m'|'ft';official?:true;assessmentComplete?:boolean;level?:string},summary:EventSummary,unit:WindUnit){if(!item.official&&item.assessmentComplete!==true&&item.level==='none'&&item.value==null)return item.detail;const hazards=normalizeEventFlightHazardSummary(summary.flightHazards);if(item.id==='wind'){const gust=item.unit==='kt'&&Number.isFinite(item.value)?Number(item.value):hazards?.gustMaxKt??summary.gustMax;if(gust==null)return item.detail||'nicht verfügbar';const formatted=wind(gust,unit);return item.source?item.detail.replace(/Böen\s+\d+(?:[.,]\d+)?\s*kt/i,`Böen ${formatted}`):`bis ${formatted}`}if(item.id==='visibility'){const value=item.unit==='m'&&Number.isFinite(item.value)?Number(item.value):hazards?.visibilityMinM??summary.visibilityMin;return item.source&&item.value==null?item.detail:aviationVisibility(value)}if(item.id==='ceiling'){if(item.official&&item.source)return `${item.detail} · ${item.source}`;const value=item.unit==='ft'&&Number.isFinite(item.value)?Number(item.value):hazards?.ceilingMinFt;return item.source&&item.value==null?item.detail:value==null?'nicht belastbar':`min. ca. ${aviationCeiling(value)}`}return item.detail}
function eventStamp(at:number){return new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(at)}

export default function EventPlannerPanel({initialLocation,advancedMode,unit,canonicalHours=[],canonicalFusion=null,canonicalWeatherTwinApplied=false,backgroundOnly=false}:Props){
 const stored=useMemo(()=>parseStoredValues(),[])
 const [destination,setDestination]=useState<Location>(()=>storedLocation()??initialLocation)
 const [query,setQuery]=useState('')
 const [searching,setSearching]=useState(false)
 const [searchError,setSearchError]=useState('')
 const [searchResults,setSearchResults]=useState<Location[]>([])
 const [title,setTitle]=useState(stored.title||'')
 const [date,setDate]=useState(stored.date||localToday(destination.timezone))
 const [startTime,setStartTime]=useState(stored.startTime||'10:00')
 const [endTime,setEndTime]=useState(stored.endTime||'13:00')
 const [environment,setEnvironment]=useState<EventEnvironment>(ENVIRONMENT_OPTIONS.some(item=>item.id===stored.environment)?stored.environment as EventEnvironment:'outdoor')
 const [activity,setActivity]=useState<EventActivity>(ACTIVITY_OPTIONS.some(item=>item.id===stored.activity)?stored.activity as EventActivity:'general')
 const [loading,setLoading]=useState(false)
 const [error,setError]=useState('')
 const [storedPlan,setPlan]=useState<EventPlan|null>(null)
 const [savedEvents,setSavedEvents]=useState<EventCenterRecord[]>(()=>readEventCenterRecords())
 const [sortMode,setSortMode]=useState<EventSortMode>(()=>storedSortMode())
 const [selectedRecordId,setSelectedRecordId]=useState('')
 const [editingRecordId,setEditingRecordId]=useState('')
 const [refreshingIds,setRefreshingIds]=useState<string[]>([])
 const [bulkRefreshing,setBulkRefreshing]=useState(false)
 const [eventClock,setEventClock]=useState(()=>Date.now())
 const plan=useMemo(()=>normalizeStoredFlightPlan(storedPlan),[storedPlan,eventClock])
 const [workspaceView,setWorkspaceView]=useState<EventWorkspaceView>(()=>readEventCenterRecords().length?'overview':'editor')
 const [locationSearchOpen,setLocationSearchOpen]=useState(false)
 const savedEventsRef=useRef(savedEvents)
 const selectedRecordIdRef=useRef(selectedRecordId)
 const editingRecordIdRef=useRef(editingRecordId)
 const searchController=useRef<AbortController|null>(null)
 const searchDebounce=useRef(0)
 const analysisController=useRef<AbortController|null>(null)
 const forecastWindowHint=`Vorhersage aktuell bis ${formatDate(addDays(localToday(destination.timezone),13))}`
 const currentEventId=buildEventCenterId(destination,date,startTime,title.trim()||destination.name)
 const selectedRecord=savedEvents.find(item=>item.id===selectedRecordId)||null
 const editingRecord=savedEvents.find(item=>item.id===editingRecordId)||null
 const currentSavedRecord=editingRecord||(selectedRecord?.id===currentEventId?selectedRecord:null)||savedEvents.find(item=>item.id===currentEventId)||null
 const displayedEvents=useMemo(()=>sortEvents(savedEvents,sortMode,eventClock),[savedEvents,sortMode,eventClock])
 const expiredEvents=useMemo(()=>savedEvents.filter(item=>isEventCenterRecordExpired(item,eventClock)),[savedEvents,eventClock])
 const activeEvents=useMemo(()=>savedEvents.filter(item=>!isEventCenterRecordExpired(item,eventClock)),[savedEvents,eventClock])

 useEffect(()=>()=>{window.clearTimeout(searchDebounce.current);searchController.current?.abort();analysisController.current?.abort()},[])
 useEffect(()=>{const timer=window.setInterval(()=>setEventClock(Date.now()),60_000);return()=>window.clearInterval(timer)},[])
 useEffect(()=>{savedEventsRef.current=savedEvents},[savedEvents])
 usePlannerAutoRefresh(()=>{if(!backgroundOnly)void refreshStaleEventWeather()})
 useEffect(()=>{selectedRecordIdRef.current=selectedRecordId},[selectedRecordId])
 useEffect(()=>{editingRecordIdRef.current=editingRecordId},[editingRecordId])
 useEffect(()=>{const current=plan?.summary.flightHazards,normalized=normalizeEventFlightHazardSummary(current);if(!current||!normalized||current.ceilingMinFt===normalized.ceilingMinFt)return;setPlan(value=>value?{...value,summary:{...value.summary,flightHazards:normalized}}:value)},[plan])
 useEffect(()=>{storageSet(EVENT_VALUES_KEY,JSON.stringify({title,date,startTime,endTime,environment,activity}))},[title,date,startTime,endTime,environment,activity])
 useEffect(()=>{storageSet(EVENT_SORT_KEY,sortMode)},[sortMode])
 useEffect(()=>{if(plan||storedLocation())return;setDestination(initialLocation)},[initialLocation,plan])
 useEffect(()=>{
  const sync=()=>{const records=readEventCenterRecords();setSavedEvents(records);if(!backgroundOnly){const activeId=editingRecordIdRef.current||selectedRecordIdRef.current,active=activeId?records.find(item=>item.id===activeId):null;if(active?.plan)setPlan(current=>!current||compareEventPlanFreshness(active.plan,current)>=0?active.plan:current)}}
  const openSaved=(event:Event)=>{if(backgroundOnly)return;const detail=(event as CustomEvent<{id?:string}>).detail,id=String(detail?.id||'');if(!id)return;const record=readEventCenterRecords().find(item=>item.id===id);if(record)loadRecord(record,record.plan?'detail':'editor')}
  window.addEventListener(EVENT_CENTER_UPDATED_EVENT,sync)
  if(!backgroundOnly)window.addEventListener(EVENT_CENTER_OPEN_EVENT,openSaved as EventListener)
  window.addEventListener('storage',sync)
  return()=>{window.removeEventListener(EVENT_CENTER_UPDATED_EVENT,sync);if(!backgroundOnly)window.removeEventListener(EVENT_CENTER_OPEN_EVENT,openSaved as EventListener);window.removeEventListener('storage',sync)}
 },[backgroundOnly])
 useEffect(()=>{
  window.clearTimeout(searchDebounce.current)
  searchController.current?.abort()
  if(!locationSearchOpen){setSearching(false);return}
  const value=query.trim()
  if(value.length<2){setSearching(false);setSearchResults([]);setSearchError('');return}
  const debounceMs=/^\d{2,8}$/.test(value)?45:80
  searchDebounce.current=window.setTimeout(()=>{searchDebounce.current=0;void executeLocationSearch(value)},debounceMs)
  return()=>window.clearTimeout(searchDebounce.current)
 },[query,locationSearchOpen])

 async function executeLocationSearch(value:string){
  searchController.current?.abort()
  const controller=new AbortController()
  searchController.current=controller
  setSearching(true)
  setSearchError('')
  try{
   const results=await searchLocations(value,controller.signal)
   if(searchController.current!==controller||controller.signal.aborted)return
   setSearchResults(results)
   if(!results.length)setSearchError('Kein passender Ort oder POI gefunden.')
  }catch(reason){if(!controller.signal.aborted&&searchController.current===controller)setSearchError(reason instanceof Error?reason.message:'Ortssuche fehlgeschlagen.')}
  finally{if(searchController.current===controller&&!controller.signal.aborted)setSearching(false)}
 }
 function runSearch(event:FormEvent){
  event.preventDefault()
  window.clearTimeout(searchDebounce.current);searchDebounce.current=0
  const value=query.trim()
  if(value.length<2){searchController.current?.abort();setSearching(false);setSearchResults([]);setSearchError('Bitte mindestens zwei Zeichen eingeben.');return}
  void executeLocationSearch(value)
 }
 function chooseLocation(location:Location){window.clearTimeout(searchDebounce.current);searchController.current?.abort();setSearching(false);setDestination(location);setSearchResults([]);setQuery('');setSearchError('');storageSet(EVENT_LOCATION_KEY,JSON.stringify(location))}
 async function buildPlan(location:Location,eventDate:string,eventStartTime:string,eventEndTime:string,eventEnvironment:EventEnvironment,eventActivity:EventActivity,eventTitle:string,signal:AbortSignal,forceFresh=false){
  return buildEventPlan({location,eventDate,eventStartTime,eventEndTime,eventEnvironment,eventActivity,eventTitle,signal,forceFresh,canonical:{initialLocation,hours:canonicalHours,fusion:canonicalFusion,weatherTwinApplied:canonicalWeatherTwinApplied}})
 }
 function validateInputs(location:Location|null,eventDate:string,eventStartTime:string,eventEndTime:string){
  if(!location){setError('Bitte zuerst einen Ort auswählen.');return false}
  if(!eventDate||!eventStartTime||!eventEndTime){setError('Bitte Datum sowie Start- und Endzeit angeben.');return false}
  if(eventStartTime===eventEndTime){setError('Start und Ende müssen verschieden sein.');return false}if(eventDate>addDays(localToday(destination.timezone),13)){setError('Der Event-Planer wertet die nächsten 14 Tage aus. Für spätere Termine bitte näher am Termin erneut prüfen.');return false}
  return true
 }
 function savePlanRecord(nextPlan:EventPlan,forceFavorite?:boolean){
  const id=editingRecordId||currentSavedRecord?.id||buildEventCenterId(nextPlan.location,nextPlan.date,nextPlan.startTime,nextPlan.title||nextPlan.location.name)
  const previous=readEventCenterRecords().find(item=>item.id===id)??savedEvents.find(item=>item.id===id)??null
  const change=compareEventPlans(previous?.plan,nextPlan)
  const isFavorite=forceFavorite??previous?.isFavorite??Boolean(currentSavedRecord?.isFavorite),favoriteChanged=previous?previous.isFavorite!==isFavorite:false
  const record:EventCenterRecord={
   id,
   title:nextPlan.title.trim()||nextPlan.location.name,
   location:nextPlan.location,
   date:nextPlan.date,
   startTime:nextPlan.startTime,
   endTime:nextPlan.endTime,
   environment:nextPlan.environment,
   activity:nextPlan.activity,
   isFavorite,
   favoriteUpdatedAt:favoriteChanged||(!previous&&isFavorite)?Date.now():previous?.favoriteUpdatedAt,
   createdAt:previous?.createdAt??Date.now(),
   updatedAt:Date.now(),
   lastOpenedAt:Date.now(),
   plan:nextPlan,
   change
  }
  const records=upsertEventCenterRecord(record)
  savedEventsRef.current=records
  setSavedEvents(records)
  setSelectedRecordId(record.id)
  if(editingRecordId)setEditingRecordId(record.id)
  return record
 }
 async function analyseEvent(event?:FormEvent,silent=false,forceFresh=false){
  event?.preventDefault()
  setError('')
  if(!validateInputs(destination,date,startTime,endTime))return
  if(forceFresh&&currentSavedRecord){
   setLoading(true)
   try{
    const result=await refreshEventWeather(currentSavedRecord.id,{reason:'detail'})
    const latest=readEventCenterRecords().find(item=>item.id===currentSavedRecord.id)
    if(result.refreshed>0&&latest?.plan){setPlan(latest.plan);setSavedEvents(readEventCenterRecords());setSelectedRecordId(latest.id);if(!silent)setWorkspaceView('detail')}
    else if(!silent)setError('Event-Wetter konnte nicht dauerhaft aktualisiert werden. Bitte Verbindung und Datenquellen prüfen.')
   }finally{setLoading(false)}
   return
  }
  if(!silent)setPlan(null)
  analysisController.current?.abort()
  const controller=new AbortController();analysisController.current=controller;setLoading(true)
  try{const nextPlan=await buildPlan(destination,date,startTime,endTime,environment,activity,title,controller.signal,forceFresh);setPlan(nextPlan);if(currentSavedRecord)savePlanRecord(nextPlan);if(!silent)setWorkspaceView('detail')}
  catch(reason){if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Event-Auswertung fehlgeschlagen.')}
  finally{if(analysisController.current===controller){if(!controller.signal.aborted)setLoading(false);analysisController.current=null}}
 }
 function refreshReason(mode:EventRefreshMode):EventWeatherRefreshReason{return mode==='detail'?'detail':mode==='overview'?'overview':mode==='manual'?'header':'auto-stale'}
 async function refreshStoredEvent(record:EventCenterRecord,markAsFavoritePass=false,silentFailure=false,mode:EventRefreshMode='manual'){
  setRefreshingIds(current=>current.includes(record.id)?current:[...current,record.id])
  try{
   if(markAsFavoritePass&&!record.isFavorite)toggleEventCenterFavorite(record.id)
   const result=await refreshEventWeather(record.id,{reason:refreshReason(mode)}),records=readEventCenterRecords(),latest=records.find(item=>item.id===record.id)
   savedEventsRef.current=records;setSavedEvents(records)
   if(latest?.plan&&!backgroundOnly&&(selectedRecordId===record.id||currentEventId===record.id)){setPlan(latest.plan);setSelectedRecordId(record.id)}
   if(result.refreshed<1&&!silentFailure)setError('Gespeichertes Event konnte nicht dauerhaft aktualisiert werden.')
   return result.refreshed>0
  }finally{setRefreshingIds(current=>current.filter(id=>id!==record.id))}
 }
 async function refreshStoredEvents(favoritesOnly=false,silentFailure=false,mode:EventRefreshMode='manual'){
  if(!silentFailure)setError('')
  setBulkRefreshing(true)
  try{
   const result=await refreshAllEventWeather({reason:refreshReason(mode),favoritesOnly}),records=readEventCenterRecords()
   savedEventsRef.current=records;setSavedEvents(records)
   if(result.failed>0&&!silentFailure)setError(`${result.failed} Event${result.failed===1?'':'s'} konnte${result.failed===1?'':'n'} nicht dauerhaft aktualisiert werden.`)
   return result.refreshed
  }finally{setBulkRefreshing(false)}
 }
 function loadRecord(record:EventCenterRecord,target:EventWorkspaceView='detail'){
  chooseLocation(record.location)
  setTitle(record.title)
  setDate(record.date)
  setStartTime(record.startTime)
  setEndTime(record.endTime)
  setEnvironment(record.environment)
  setActivity(record.activity)
  setPlan(record.plan)
  setSelectedRecordId(record.id)
  setEditingRecordId(record.id)
  setLocationSearchOpen(false)
  setWorkspaceView(target)
  markEventCenterOpened(record.id)
 }
 function startNewEvent(){
  setEditingRecordId('')
  setSelectedRecordId('')
  setPlan(null)
  setError('')
  setTitle('')
  setLocationSearchOpen(false)
  setWorkspaceView('editor')
 }
 function saveCurrentPlan(asFavorite=false){
  if(!storedPlan){setError('Bitte zuerst eine Event-Auswertung erzeugen.');return}
  const saved=savePlanRecord(storedPlan,asFavorite?true:undefined)
  setSavedEvents(readEventCenterRecords())
  setSelectedRecordId(saved.id)
 }
 function removeRecord(record:EventCenterRecord){
  deleteEventCenterRecord(record.id)
  if(selectedRecordId===record.id)setSelectedRecordId('')
  if(editingRecordId===record.id)setEditingRecordId('')
  if(currentSavedRecord?.id===record.id)setPlan(null)
  setSavedEvents(readEventCenterRecords())
 }
 function toggleFavorite(record:EventCenterRecord){toggleEventCenterFavorite(record.id);setSavedEvents(readEventCenterRecords())}

 if(backgroundOnly)return null

 const selectedEnvironment=ENVIRONMENT_OPTIONS.find(item=>item.id===environment)??ENVIRONMENT_OPTIONS[0]
 const selectedActivity=ACTIVITY_OPTIONS.find(item=>item.id===activity)??ACTIVITY_OPTIONS[0]
 const latestRuns=plan?.modelInfo?.runs?.slice(0,4)??[]
 const currentTitle=plan?.title?.trim()||title.trim()||'Geplantes Event'
 const outfitHint=plan?buildOutfitHint(plan.summary,plan.environment,plan.activity):''
 const timingHint=plan?buildTimingHint(plan.summary,plan.activity,plan.environment):''
 const lastUpdateText=plan?eventStamp(plan.refreshedAt):''
 const favoriteEvents=savedEvents.filter(item=>item.isFavorite)
 const activeFavoriteEvents=favoriteEvents.filter(item=>!isEventCenterRecordExpired(item,eventClock))
 const detailExpired=Boolean(currentSavedRecord&&isEventCenterRecordExpired(currentSavedRecord,eventClock))
 const renderedFlightHazards=normalizeEventFlightHazardSummary(plan?.summary.flightHazards)
 const officialExpired=!renderedFlightHazards||!['current','partial'].includes(renderedFlightHazards.officialEvidenceState??'')||(renderedFlightHazards.officialValidUntil??0)<Date.now()
 const historicSource=(source:{id:string})=>officialExpired&&source.id!=='model-profile'&&source.id!=='dwd-ruc-ceiling';
 const checkedSourceLabel=(source:{id:string;detail?:string})=>historicSource(source)?'zuvor geprüft':source.detail?'nicht vollständig geprüft':'geprüft';
 const historicOfficial=(item:{official?:true;source?:string})=>officialExpired&&Boolean(item.official||item.source&&renderedFlightHazards?.sources?.some(source=>source.label===item.source&&source.id!=='model-profile'&&source.id!=='dwd-ruc-ceiling'));

 return <section className={`${s.stack} ${s.root}`}>
  <ModuleHead title="Events & Aktivitäten" titleHidden level={4} description="Termin anlegen, Wetterlage erfassen und relevante Hinweise schnell abrufen." aside={<>{forecastWindowHint}<AppInfoHint label="Informationen zum Eventplaner" touchTargetSize={44} width={390}><strong>Eventplaner</strong><p>MID verwendet dieselben plausibilisierten Wetterpfade, Einheiten und Qualitätsregeln wie die übrige App. Gespeicherte Events werden nur bei relevanten Wetteränderungen hervorgehoben; ein neuer Modelllauf allein erzeugt keine Warnmarkierung.</p><p>Event-Favoriten sind vollständig unabhängig von den normalen Ortsfavoriten. Derselbe Ort kann gleichzeitig Ortsfavorit und Event-Favorit sein; das Ändern des einen Status verändert den anderen nicht.</p><p>Flugwetter-Hazards sind automatisierte MID-Diagnosen und keine amtliche Flugwetterberatung.</p></AppInfoHint></>}/>

  <ModuleTabs label="Eventplaner-Bereiche" active={workspaceView} items={[
   {id:'overview',label:'Übersicht',detail:`${savedEvents.length} gespeichert`,onSelect:()=>setWorkspaceView('overview')},
   {id:'editor',label:editingRecordId?'Bearbeiten':'Neu planen',detail:editingRecordId?'Event anpassen':'Aktivität anlegen',onSelect:()=>{if(workspaceView!=='editor'&&editingRecordId)setWorkspaceView('editor');else if(workspaceView!=='editor')startNewEvent()}},
   {id:'detail',label:'Details & Rat',detail:plan?'Auswertung öffnen':'nach Wettercheck',disabled:!plan,onSelect:()=>{if(plan)setWorkspaceView('detail')}}
  ]}/>

  {workspaceView==='overview'&&<PlanSection title="Gespeicherte Events" note={`${activeEvents.length} aktiv${expiredEvents.length?` · ${expiredEvents.length} abgelaufen`:''} · ${favoriteEvents.length} Favorit${favoriteEvents.length===1?'':'en'}`} aside={<div className={s.actions}><button type="button" className="primary" onClick={startNewEvent}><CalendarRange size={16}/>Neues Event</button><AppInfoHint label="Informationen zum Event-Center" touchTargetSize={44}><strong>Event-Center</strong><p>Standardmäßig chronologisch. Die Karten zeigen Termin, Ort und meteorologische Eckdaten. Aufklappen liefert eine Kurzbewertung; „Details & Ratschläge“ öffnet die vollständige Auswertung.</p></AppInfoHint></div>}>
   {savedEvents.length?<><div className={s.actions}><Field label="Sortierung"><select value={sortMode} onChange={(event:ValueEvent)=>setSortMode(event.target.value as EventSortMode)} aria-label="Events sortieren"><option value="chronological">Chronologisch</option><option value="favorites">Favoriten zuerst</option><option value="updated">Zuletzt geändert</option><option value="title">Titel A–Z</option></select></Field><button type="button" className="secondary" onClick={()=>void refreshStoredEvents(false,false,'overview')} disabled={bulkRefreshing||!activeEvents.length}><RefreshCw className={bulkRefreshing?'spin':undefined} size={16}/>Alle aktualisieren</button>{activeFavoriteEvents.length&&activeFavoriteEvents.length<activeEvents.length?<button type="button" className="secondary" onClick={()=>void refreshStoredEvents(true,false,'overview')} disabled={bulkRefreshing}><RefreshCw className={bulkRefreshing?'spin':undefined} size={16}/>Nur Favoriten</button>:null}</div>
   <div className={s.cards}>{displayedEvents.map(record=>{const active=record.id===selectedRecordId||record.id===currentSavedRecord?.id,recordPlan=normalizeStoredFlightPlan(record.plan),refreshing=refreshingIds.includes(record.id),expired=isEventCenterRecordExpired(record,eventClock),changed=record.change&&(record.change.level==='major'||record.change.level==='minor')?record.change:null;return <article key={record.id} className={s.card} data-active={active||undefined} data-muted={expired||undefined} style={expired?{'--corner':2} as CSSProperties:undefined}>
    <div className={s.corner}><button type="button" aria-pressed={record.isFavorite} onClick={()=>toggleFavorite(record)} aria-label="Event-Favorit" title={record.isFavorite?'Event-Favorit entfernen':'Als Event-Favorit markieren'}><Star size={18} fill={record.isFavorite?'currentColor':'none'}/></button>{expired?<button type="button" onClick={()=>removeRecord(record)} aria-label="Abgelaufenes Event entfernen" title="Abgelaufenes Event entfernen"><Trash2 size={18}/></button>:null}</div>
    <MidDisclosure className={s.disclosure} summary={<>
      <span className={s.title}><strong>{record.title||record.location.name}</strong><small>{eventCompactRange(record)} · {record.location.name}</small><small>{recordPlan?`Stand ${eventStamp(recordPlan.refreshedAt)}`:'Noch nicht ausgewertet'}</small></span>
      <span className={s.tags}>{expired?<PlanTag>Abgelaufen</PlanTag>:null}{changed&&!expired?<PlanTag tone={changed.level==='major'?'caution':'watch'}>{changed.badge}</PlanTag>:null}<PlanTag>{environmentLabel(record.environment)}</PlanTag><PlanTag>{activityLabel(record.activity)}</PlanTag></span>
      <span className={s.summary}><EventWeatherIcon plan={recordPlan}/><EventSummaryValues plan={recordPlan} unit={unit}/><ChevronDown data-chevron="" size={18} aria-hidden="true"/></span>
     </>}>
     <div className={s.expanded}>
      <p><strong>{recordPlan?.advice.headline||'Noch keine Analyse'}</strong>{recordPlan?.advice.summary||destinationLabel(record.location)}</p>
      {changed?<PlanNotice tone={changed.level==='major'?'caution':'watch'} icon={<BellRing size={16}/>}>{changed.summary}</PlanNotice>:null}
      <div className={s.actions}><button type="button" className="primary" onClick={()=>loadRecord(record,'detail')} disabled={!recordPlan}><ShieldCheck size={16}/>Details & Ratschläge</button><button type="button" className="secondary" onClick={()=>loadRecord(record,'editor')}><Pencil size={16}/>Bearbeiten</button>{!expired?<button type="button" className="secondary" onClick={()=>void refreshStoredEvent(record,false,false,'overview')} disabled={refreshing} aria-label="Event aktualisieren" title="Aktualisieren"><RefreshCw className={refreshing?'spin':undefined} size={16}/></button>:null}<button type="button" className="secondary danger-lite" onClick={()=>removeRecord(record)} aria-label="Event löschen" title="Löschen"><Trash2 size={16}/></button></div>
     </div>
    </MidDisclosure>
   </article>})}</div></>:<div className={s.empty}><CalendarRange size={18}/><span>Noch keine Events gespeichert.</span><button type="button" className="primary" onClick={startNewEvent}>Erstes Event anlegen</button></div>}
  </PlanSection>}

  {workspaceView==='editor'&&<div className={s.stack}>
   <PlaceField
    caption="Event-Ort" name={destinationLabel(destination)} detail={`${selectedEnvironment.label} · ${selectedActivity.label}`}
    actions={<><button type="button" className="secondary" aria-expanded={locationSearchOpen} onClick={()=>setLocationSearchOpen(value=>!value)}><Search size={16}/>{locationSearchOpen?'Suche schließen':'Ort ändern'}</button><button type="button" className="secondary" onClick={()=>{chooseLocation(initialLocation);setLocationSearchOpen(false)}} aria-label="MID-Ort übernehmen" title="MID-Ort"><MapPin size={16}/></button></>}
    searchOpen={locationSearchOpen} autoFocus searchLabel="Anderen Ort suchen" inputLabel="Event-Ort suchen" placeholder="Ort, PLZ, ICAO oder POI" resultsLabel="Event-Orte"
    query={query} onQuery={setQuery} onSearch={runSearch} searching={searching} error={searchError} results={searchResults} onChoose={location=>{chooseLocation(location);setLocationSearchOpen(false)}}
   />

   <form className={s.stack} onSubmit={analyseEvent}>
    {editingRecordId?<div className={s.actions}><button type="button" className="secondary" onClick={()=>plan?setWorkspaceView('detail'):setWorkspaceView('overview')}><ChevronLeft size={16}/>Abbrechen</button></div>:null}
    <FieldGrid>
     <Field label="Event / Anlass" wide><input value={title} onChange={(event:ValueEvent)=>setTitle(event.target.value)} placeholder="z. B. Spiel, Ausflug, Flug"/></Field>
     <Field label="Datum"><input type="date" min={localToday(destination.timezone)} max={addDays(localToday(destination.timezone),13)} value={date} onChange={(event:ValueEvent)=>setDate(event.target.value)}/></Field>
     <Field label="Beginn"><input type="time" step="900" value={startTime} onChange={(event:ValueEvent)=>setStartTime(event.target.value)}/></Field>
     <Field label="Ende"><input type="time" step="900" value={endTime} onChange={(event:ValueEvent)=>setEndTime(event.target.value)}/></Field>
    </FieldGrid>
    <PlanChoices label="Rahmen" value={environment} options={ENVIRONMENT_OPTIONS} onChange={setEnvironment}/>
    <PlanChoices label="Aktivität" value={activity} options={ACTIVITY_CHOICES} onChange={setActivity}/>
    <div className={s.actions}><button type="submit" className="primary" disabled={loading}>{loading?<RefreshCw className="spin" size={17}/>:<CalendarRange size={17}/>} {loading?'Wird geprüft …':editingRecordId?'Änderungen prüfen':'Wetter prüfen'}</button><AppInfoHint label="Informationen zur automatischen Aktualisierung" width={340} touchTargetSize={44}><strong>Automatische Aktualisierung</strong><p>Gespeicherte aktive Events werden beim Öffnen des Planers und etwa stündlich neu bewertet, solange MID geöffnet ist. „Aktualisieren“ lädt sofort neue Daten. Die Glocke reagiert nur auf deutlich veränderte meteorologische Eckdaten, nicht auf jeden neuen Modelllauf.</p></AppInfoHint></div>
   </form>
  </div>}

  {error&&<div className="error">{error}</div>}
  {loading&&<PlanNotice icon={<RefreshCw className="spin" size={18}/>}><strong>Analyse läuft</strong>{activity==='flight'?'Wetter, amtliche Flugwetterprodukte und Druckniveau-Hazards werden geprüft.':'Stundenwerte und relevante Wetterfaktoren werden geprüft.'}</PlanNotice>}

  {workspaceView==='detail'&&plan&&<div className={s.stack}>
   <article className={s.card} data-event-result={plan.advice.status}>
    <div className={s.title} style={{'--corner':0} as CSSProperties}><strong>{currentTitle}</strong><small>{formatDate(plan.date)} · {formatClock(plan.startTime)}–{formatClock(plan.endTime)} · {destinationLabel(plan.location)}</small></div>
    <div className={s.tags}>{detailExpired?<PlanTag>Abgelaufen · historischer Wettercheck</PlanTag>:<PlanTag tone={plan.advice.status}>{plan.advice.status==='good'?<ShieldCheck size={14}/>:<ShieldAlert size={14}/>}{eventStatusLabel(plan.advice.status)}</PlanTag>}<PlanTag>{environmentLabel(plan.environment)}</PlanTag><PlanTag>{activityLabel(plan.activity)}</PlanTag></div>
    <div className={s.weather}><EventWeatherIcon plan={plan}/><div><strong>{eventTemperatureLabel(plan.summary.temperatureAvg)}</strong><small>{plan.summary.weatherLabel||(plan.summary.weatherCode!=null?label(plan.summary.weatherCode):'Wetterlage nicht verfügbar')}</small></div></div>
    <div className={s.expanded}><p><strong>{plan.advice.headline}</strong>{plan.advice.summary}</p><p>{outfitHint}</p>
     {!detailExpired&&currentSavedRecord?.change&&(currentSavedRecord.change.level==='major'||currentSavedRecord.change.level==='minor')?<PlanNotice tone={currentSavedRecord.change.level==='major'?'caution':'watch'} icon={<BellRing size={16}/>}>{currentSavedRecord.change.summary}</PlanNotice>:null}
     <PlanNotice icon={<Info size={16}/>}>{timingHint}</PlanNotice>
     <div className={s.actions}>{detailExpired&&currentSavedRecord?<button type="button" className="secondary danger-lite" onClick={()=>{removeRecord(currentSavedRecord);setWorkspaceView('overview')}}><Trash2 size={16}/>Event entfernen</button>:<button type="button" className="secondary" onClick={()=>currentSavedRecord?void analyseEvent(undefined,true,true):saveCurrentPlan(false)} disabled={loading}>{currentSavedRecord?<RefreshCw className={loading?'spin':undefined} size={16}/>:<CalendarRange size={16}/>}{currentSavedRecord?(loading?'Aktualisiere …':'Event aktualisieren'):'Event speichern'}</button>}{currentSavedRecord?<button type="button" className="secondary" onClick={()=>toggleFavorite(currentSavedRecord)}><Star size={16} fill={currentSavedRecord.isFavorite?'currentColor':'none'}/>{currentSavedRecord.isFavorite?'Event-Favorit entfernen':'Event-Favorit'}</button>:<button type="button" className="secondary" onClick={()=>saveCurrentPlan(true)}><Star size={16}/>Als Event-Favorit speichern</button>}</div>
     <p className={s.source}>Stand {lastUpdateText}</p>
    </div>
   </article>

   <EvidenceValues items={[
    {id:'temperature',label:<><Thermometer size={14}/>Temperatur</>,value:`${formatNumber(plan.summary.temperatureAvg)} °C`,meta:`${formatNumber(plan.summary.temperatureMin)}–${formatNumber(plan.summary.temperatureMax)} °C · UTCI Ø ${formatNumber(plan.summary.apparentAvg)} °C`},
    {id:'precipitation',label:<><EventSummaryPrecipitationIcon summary={plan.summary}/>{eventPrecipLabel(plan.summary)}</>,value:eventProbabilityLabel(eventPrecipProbability(plan.summary)),meta:<><ForecastWindowAmount value={plan.summary.precipitationTotal} range={plan.summary.precipitationRange} hours={plan.summary.hours}/>{plan.summary.precipitationProbabilitySource==='ensemble-members-dwd-event'&&plan.summary.precipitationProbabilitySignificant!=null?` · >5 mm ${formatNumber(plan.summary.precipitationProbabilitySignificant)} %`:''}</>},
    {id:'wind',label:<><Wind size={14}/>Wind</>,value:wind(plan.summary.windMax??Number.NaN,unit),meta:`Böen ${wind(plan.summary.gustMax??Number.NaN,unit)}`},
    ...(plan.activity==='flight'?[
     {id:'visibility',label:<><Plane size={14}/>Sicht</>,value:aviationVisibility(renderedFlightHazards?.visibilityMinM??plan.summary.visibilityMin)},
     {id:'ceiling',label:<><Plane size={14}/>Wolkenuntergrenze</>,value:aviationCeiling(renderedFlightHazards?.ceilingMinFt)}
    ]:[
     {id:'uvi',label:<><Sun size={14}/>UV-Index</>,value:formatUvi(plan.summary.uvMax??Number.NaN)},
     {id:'sunshine',label:<><Sun size={14}/>Sonnenscheindauer</>,value:eventSunshineLabel(plan.summary.sunshineDurationTotal)},
     {id:'visibility',label:<><Eye size={14}/>Sicht</>,value:plan.summary.visibilityMin!=null?`${formatNumber(plan.summary.visibilityMin/1000,1)} km`:'–',meta:'Minimum'}
    ])
   ]}/>

   <PlanSection title="Wetterbedingte Hinweise und Maßnahmen"><div className={s.columns}><div><strong>Lagehinweise</strong><ul>{plan.advice.tips.map(item=><li key={item}>{item}</li>)}</ul></div><div><strong>Empfohlene Maßnahmen</strong><ul>{plan.advice.behavior.map(item=><li key={item}>{item}</li>)}</ul></div></div></PlanSection>

   {plan.activity==='flight'&&renderedFlightHazards?<EvidenceSection icon={<Plane size={18}/>} title="Flugwetter-Screening" description="Automatisierte MID-Diagnose, keine amtliche Flugwetterberatung" aside={<AppInfoHint label="Informationen zum Flugwetter-Screening" width={430} touchTargetSize={44}><strong>Quellen & Priorität</strong><p>MID priorisiert standort- und zeitbezogene ICAO-SIGMET und TAF; bei Nahterminen kommen METAR/SPECI und PIREP/AIREP hinzu. Mit autorisiertem WIFS-Zugang werden die maschinenlesbaren WAFS-SIGWX-Daten von WAFC London und WAFC Washington ausgewertet – also die Datenbasis der Significant-Weather-Charts. Nationale Wetterdienste fließen über den ICAO-Austausch ein; freigegebene Open-Data-Produkte werden, wo verfügbar, zusätzlich direkt genutzt (derzeit u. a. KNMI AIRMET/SIGMET). Die MID-Druckniveaudiagnose ergänzt diese amtlichen Quellen.</p>{renderedFlightHazards.sources?.length?<ul>{renderedFlightHazards.sources.map(source=><li key={source.id}><b>{source.label}</b>: {source.status==='used'?(historicSource(source)?'zuvor verwendet':'verwendet'):source.status==='available'?checkedSourceLabel(source):source.status==='not-configured'?'Zugang nicht eingerichtet':'derzeit nicht erreichbar'}{source.detail?` · ${source.detail}`:''}</li>)}</ul>:null}<p>Direkt zugangsbeschränkte oder nicht zur Weiterverarbeitung freigegebene nationale SWC-/Spezialprodukte werden nicht automatisiert aus Webseiten extrahiert.</p><p>Kein Ersatz für ein vorgeschriebenes amtliches Flugwetterbriefing.</p></AppInfoHint>}>{renderedFlightHazards.available?<EvidenceValues items={renderedFlightHazards.items.map(item=>({id:item.id,label:item.label,value:historicOfficial(item)?(item.level==='caution'?'zuvor kritisch':item.level==='watch'?'zuvor beachten':'historisch'):item.level==='caution'?'kritisch':item.level==='watch'?'beachten':item.assessmentComplete===true?'unauffällig':'nicht beurteilbar',meta:(historicOfficial(item)?'Historisch · ':'')+flightHazardDetail(item,plan.summary,unit)+(!item.official&&item.assessmentComplete!==true&&item.value!=null?' · Abdeckung unvollständig':''),tone:historicOfficial(item)||item.level==='none'?undefined:item.level}))}/>:<p>{renderedFlightHazards.note||'Flugprofildaten derzeit nicht verfügbar.'}</p>}{renderedFlightHazards.freezingLevelMin!=null?<p>Nullgradgrenze im Zeitfenster: ca. {Math.round(renderedFlightHazards.freezingLevelMin/50)*50} m</p>:null}{renderedFlightHazards.officialSignals?.filter(signal=>!renderedFlightHazards.items.some(item=>item.official&&item.id===signal.kind&&item.source===signal.source&&item.detail===signal.detail)).map((signal,index)=><p key={`${signal.kind}:${signal.source}:${index}`}>{officialExpired?'Historischer amtlicher Hinweis':'Amtlicher Hinweis'} · {signal.detail} · {signal.source}</p>)}{renderedFlightHazards.previousOfficialSignals?.map((signal,index)=><p key={`historisch:${signal.kind}:${signal.source}:${index}`}>Veralteter amtlicher Hinweis · {signal.detail} · {signal.source}</p>)}{officialExpired?<p>Amtliche Quellenherkunft oder Aktualität nicht vollständig bestätigt. Gezeigte amtliche Altwerte sind keine aktuelle Beurteilung. Flugwetterprodukte erneut abrufen.</p>:renderedFlightHazards.officialEvidenceState==='partial'?<p>Nicht alle amtlichen Quellen aktuell verfügbar. Vorhandene amtliche Hinweise beachten; vollständige Flugwetterprodukte prüfen.</p>:null}</EvidenceSection>:null}

   <PlanSection title="Stündlicher Verlauf" aside={<AppInfoHint label="Informationen zum Stundenverlauf" width={390} touchTargetSize={44}><strong>Stündlicher Verlauf</strong><p>{advancedMode?'Best Match, unabhängige Modellfamilien und MID-Plausibilisierung; bei Nahterminen zusätzlich Nowcast. Die große Niederschlagswahrscheinlichkeit wird über das gesamte Eventfenster ausgewertet: bevorzugt aus Ensemble-Membern über die im Zeitraum aufsummierte Niederschlagsmenge; falls diese Auswertung nicht verfügbar ist, als zeitgewichtetes Mittel aller überlappenden Stundenwahrscheinlichkeiten – niemals nur als höchste Einzelstunde. Die Prozentwerte in den Karten gelten für das jeweils angegebene Stundenintervall; Open-Meteo weist Niederschlag und Sonnenscheindauer als Werte der vorangehenden Stunde aus, der Wettercode gilt dagegen für den Zeitpunkt am Stundenende. MID schneidet die Intervalle exakt auf Start und Ende des Events zu und lässt einen Wettercode am Intervallrand nicht rückwirkend eine trockene Stunde als Regenstunde erscheinen.':'Dieselbe plausibilisierte Stundenprognose wie in der übrigen App. Die große Niederschlagswahrscheinlichkeit gilt für den gesamten Eventzeitraum; die Karten zeigen nur die tatsächlich überlappenden Stundenintervalle.'}</p></AppInfoHint>}><PlanStrip label="Stündlicher Verlauf im Eventzeitraum">{plan.timeline.map(point=><article key={`${point.periodLabel||point.time}:${point.time}`} className={s.slot}><time>{point.periodLabel||point.time}</time><span className={s.icon}>{typeof point.weatherCode==='number'&&Number.isFinite(point.weatherCode)?<WeatherPictogram code={point.weatherCode} intensity={point.weatherIntensity} phenomenon={point.weatherPhenomenon} day={point.isDay!==false} title={eventTimelineWeatherLabel(point)}/>:<span className={s.missing} role="img" aria-label="Wettercode nicht verfügbar">–</span>}</span><strong>{eventTemperatureLabel(point.temperature)}</strong><small>{eventTimelineWeatherLabel(point)}</small><EventTimelinePrecipitationProbability point={point}/><span title="Wind und Böen" aria-label={`Wind ${wind(point.wind??Number.NaN,unit)}, Böen ${wind(point.gust??Number.NaN,unit)}`}><Wind size={14} aria-hidden="true"/>{wind(point.wind??Number.NaN,unit)} · G {wind(point.gust??Number.NaN,unit)}</span><span title="Sonnenscheindauer" aria-label={`Sonnenscheindauer ${sunshineMinutesLabel(point.sunshineDuration,point.durationMinutes??60)}`}><Sun size={14} aria-hidden="true"/>{sunshineMinutesLabel(point.sunshineDuration,point.durationMinutes??60)}</span></article>)}</PlanStrip></PlanSection>

   <PlanDisclosure icon={<Info size={18}/>} title="Daten & Modellstand" detail={`Stand ${lastUpdateText}`}>
    {plan.modelInfo?.summary?<p>{plan.modelInfo.summary}</p>:null}
    {latestRuns.length?<EvidenceValues items={latestRuns.map(run=>({id:`${run.id}:${run.initialisationTime}`,label:'Modelllauf',value:run.label,meta:<>Init {modelStamp(run.initialisationTime)} · verfügbar {modelStamp(run.availabilityTime||run.initialisationTime)}</>}))}/>:null}
    <p className={s.source}>Quelle: {plan.source}. {plan.summary.modelFamilyCount?`${plan.summary.modelFamilyCount} unabhängige Modellgruppen geprüft. `:''}{plan.summary.rapidCycleUsed?'Rapid-Cycle-Läufe einbezogen. ':''}{advancedMode?'Varianten derselben Modellfamilie werden nicht mehrfach gewichtet.':''}</p>
   </PlanDisclosure>
  </div>}
 </section>
}
