import type {Location} from './weather';
import type {TravelPreference,TravelWaterClimatology,TravelWindowResult} from './travelPlanner';
import type {TravelForecastSourceStatus} from './travelForecastFusion';
import {readDurableStorageValue,writeDurableStorageValue} from './storageSafety';

export type TravelPlannerMode='fixed'|'flexible';
export type TravelAnalysisSnapshot={
 windows:TravelWindowResult[];
 snowDepthIncluded:boolean;
 snowDepthWarning?:string;
 referencePeriod:string;
 source:string;
 /** Optional source-mix metadata; populated by the forecast/climatology fusion when available. */
 sourceMode?:string;
 sourceDetail?:string;
 modelSharePct?:number;
 modelFamilyCount?:number;
 modelCoveredDays?:number;
 modelSources?:string[];
 sourceStatuses?:TravelForecastSourceStatus[];
 sourceWarnings?:string[];
 /** Zeitpunkt der letzten erfolgreichen Auswertung; fehlt bei älteren Einträgen. */
 analysedAt?:number;
};
export type TravelConstraintInputs={
 minAvgMax:string;
 maxAvgMax:string;
 maxWetDays:string;
 minSunHours:string;
 maxWind:string;
 minSnowDepth:string;
};
export type TravelCenterRecord={
 id:string;
 title:string;
 location:Location;
 mode:TravelPlannerMode;
 start:string;
 end:string;
 tripDays:number;
 alternativeGapDays:number;
 preference:TravelPreference;
 constraintInputs:TravelConstraintInputs;
 activeIndex:number;
 createdAt:number;
 updatedAt:number;
 lastOpenedAt:number;
 analysis:TravelAnalysisSnapshot;
 waterInfo:TravelWaterClimatology|null;
};

export const TRAVEL_CENTER_STORAGE_KEY='mid:travel-center:v1';
export const TRAVEL_CENTER_UPDATED_EVENT='mid:travel-center-updated';
const MAX_TRAVEL_CENTER_RECORDS=24;

function isObject(value:unknown):value is Record<string,unknown>{return Boolean(value&&typeof value==='object'&&!Array.isArray(value))}
function finiteNumber(value:unknown,fallback=0){const number=Number(value);return Number.isFinite(number)?number:fallback}
function text(value:unknown){return typeof value==='string'?value:''}
function validDate(value:unknown){const string=text(value);return /^\d{4}-\d{2}-\d{2}$/.test(string)?string:''}
function clampIndex(value:unknown,length:number){return Math.max(0,Math.min(Math.max(0,length-1),Math.round(finiteNumber(value,0))))}

function sanitizeRecord(value:unknown):TravelCenterRecord|null{
 if(!isObject(value)||!isObject(value.location)||!isObject(value.analysis)||!Array.isArray(value.analysis.windows)||!value.analysis.windows.length)return null;
 const location=value.location as unknown as Location,start=validDate(value.start),end=validDate(value.end);if(!start||!end||!text(location.name))return null;
 const preference=text(value.preference) as TravelPreference,mode=value.mode==='flexible'?'flexible':'fixed',analysis=value.analysis as unknown as TravelAnalysisSnapshot,constraintInputs=isObject(value.constraintInputs)?value.constraintInputs:{};
 const createdAt=finiteNumber(value.createdAt,Date.now()),updatedAt=finiteNumber(value.updatedAt,createdAt),lastOpenedAt=finiteNumber(value.lastOpenedAt,updatedAt),id=text(value.id)||`travel-${createdAt}`;
 return{id,title:text(value.title)||text(location.name),location,mode,start,end,tripDays:Math.max(2,Math.min(42,Math.round(finiteNumber(value.tripDays,14)))),alternativeGapDays:Math.max(1,Math.min(120,Math.round(finiteNumber(value.alternativeGapDays,14)))),preference:['balanced','dry','warm','cold','sunny','snow','calm'].includes(preference)?preference:'balanced',constraintInputs:{minAvgMax:text(constraintInputs.minAvgMax),maxAvgMax:text(constraintInputs.maxAvgMax),maxWetDays:text(constraintInputs.maxWetDays),minSunHours:text(constraintInputs.minSunHours),maxWind:text(constraintInputs.maxWind),minSnowDepth:text(constraintInputs.minSnowDepth)},activeIndex:clampIndex(value.activeIndex,analysis.windows.length),createdAt,updatedAt,lastOpenedAt,analysis,waterInfo:isObject(value.waterInfo)?value.waterInfo as unknown as TravelWaterClimatology:null};
}

function notify(){try{window.dispatchEvent(new CustomEvent(TRAVEL_CENTER_UPDATED_EVENT))}catch{}}
export function readTravelCenterRecords():TravelCenterRecord[]{try{const raw=readDurableStorageValue(TRAVEL_CENTER_STORAGE_KEY);if(!raw)return[];const parsed=JSON.parse(raw);if(!Array.isArray(parsed))return[];return parsed.map(sanitizeRecord).filter((item):item is TravelCenterRecord=>Boolean(item)).sort((a,b)=>a.start.localeCompare(b.start)||b.updatedAt-a.updatedAt)}catch{return[]}}
export function writeTravelCenterRecords(records:TravelCenterRecord[]){const cleaned=records.map(sanitizeRecord).filter((item):item is TravelCenterRecord=>Boolean(item)).sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,MAX_TRAVEL_CENTER_RECORDS);try{writeDurableStorageValue(TRAVEL_CENTER_STORAGE_KEY,JSON.stringify(cleaned));notify()}catch{}return cleaned}
export function upsertTravelCenterRecord(record:TravelCenterRecord){const current=readTravelCenterRecords(),index=current.findIndex(item=>item.id===record.id),next=index>=0?current.map(item=>item.id===record.id?record:item):[record,...current];return writeTravelCenterRecords(next)}
export function deleteTravelCenterRecord(id:string){return writeTravelCenterRecords(readTravelCenterRecords().filter(item=>item.id!==id))}
export function markTravelCenterOpened(id:string){return writeTravelCenterRecords(readTravelCenterRecords().map(item=>item.id===id?{...item,lastOpenedAt:Date.now()}:item))}
const travelPlaceKey=(location:Location)=>String(location.id||`${Number(location.latitude).toFixed(4)}:${Number(location.longitude).toFixed(4)}`).replace(/[^a-zA-Z0-9_-]/g,'-').slice(0,48);
/** Gleicher Ort, Modus und Zeitraum (flexibel auch gleiche Dauer) ist dieselbe Reise. */
export function findSameTravelPlan(records:TravelCenterRecord[],plan:Pick<TravelCenterRecord,'location'|'mode'|'start'|'end'|'tripDays'>){return records.find(item=>travelPlaceKey(item.location)===travelPlaceKey(plan.location)&&item.mode===plan.mode&&item.start===plan.start&&item.end===plan.end&&(plan.mode==='fixed'||item.tripDays===plan.tripDays))}
export function buildTravelCenterId(location:Location,start:string,end:string){const place=travelPlaceKey(location);return`travel:${place}:${start}:${end}:${Date.now().toString(36)}`}

const HOUR_MS=3600000,DAY_MS=24*HOUR_MS;
function localDay(now:number){const date=new Date(now);return`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`}
export function travelAnalysedAt(record:TravelCenterRecord){return finiteNumber(record.analysis.analysedAt)||record.updatedAt}
/** Reiseende laut ausgewählten Zeitfenstern; der Suchzeitraum einer flexiblen Reise kann länger sein. */
export function travelRecordEnded(record:TravelCenterRecord,now=Date.now()){return record.analysis.windows.every(window=>window.end<localDay(now))}
/** Aktualisierung nach Quellentakt: Mittelfrist 6 h, EC46-Witterung 24 h, Saisontrend 7 Tage. */
export function travelRefreshIntervalMs(record:TravelCenterRecord,now=Date.now()){
 const today=Date.parse(`${localDay(now)}T12:00Z`),lead=Math.min(...record.analysis.windows.filter(window=>window.end>=localDay(now)).map(window=>(Date.parse(`${window.start}T12:00Z`)-today)/DAY_MS));
 return lead<=14?6*HOUR_MS:lead<=46?DAY_MS:7*DAY_MS;
}
export function dueTravelRecords(now=Date.now()){return readTravelCenterRecords().filter(record=>!travelRecordEnded(record,now)&&now-travelAnalysedAt(record)>=travelRefreshIntervalMs(record,now))}
