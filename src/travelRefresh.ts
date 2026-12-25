import type {WindUnit} from './weather';
import {dueTravelRecords,readTravelCenterRecords,travelRecordEnded,upsertTravelCenterRecord,type TravelCenterRecord,type TravelConstraintInputs} from './travelCenter';
import {loadTravelForecastFusion} from './travelForecastFusion';
import {bestTravelWindows,dateRange,fetchTravelClimatology,summarizeTravelPeriod,travelPeriod,type TravelClimateDataset,type TravelConstraints,type TravelWindowResult} from './travelPlanner';

const REFRESH_TIMEOUT_MS=90_000,AUTO_BATCH_LIMIT=2,AUTO_RETRY_AFTER_MS=30*60_000;
const running=new Map<string,Promise<boolean>>(),autoAttempts=new Map<string,number>();
export type TravelRefreshResult={requested:number;refreshed:number;failed:number};

function optionalNumber(value:string){if(!value.trim())return undefined;const parsed=Number(value.replace(',','.'));return Number.isFinite(parsed)?parsed:undefined}
export function windUnitLabel(unit:WindUnit){return unit==='kn'?'kt':unit==='kmh'?'km/h':unit==='ms'?'m/s':'mph'}
function windInputToKnots(value:number|undefined,unit:WindUnit){if(value===undefined)return undefined;return unit==='kmh'?value/1.852:unit==='ms'?value/0.514444:unit==='mph'?value/1.15078:value}
export function travelConstraints(inputs:TravelConstraintInputs,unit:WindUnit):TravelConstraints{
 const windLimit=optionalNumber(inputs.maxWind),snowDepthLimit=optionalNumber(inputs.minSnowDepth);
 return{minAvgMax:optionalNumber(inputs.minAvgMax),maxAvgMax:optionalNumber(inputs.maxAvgMax),maxWetDays:optionalNumber(inputs.maxWetDays),minSunHoursPerDay:optionalNumber(inputs.minSunHours),maxWindKt:windInputToKnots(windLimit,unit),maxWindLabel:windLimit===undefined?undefined:`${windLimit.toLocaleString('de-DE',{maximumFractionDigits:1})} ${windUnitLabel(unit)}`,minSnowDepthCm:snowDepthLimit===undefined?undefined:Math.max(0,Math.round(Number(snowDepthLimit)))};
}
function storedWindUnit():WindUnit{try{const value=localStorage.getItem('windUnit');return value==='kmh'||value==='ms'||value==='mph'?value:'kn'}catch{return'kn'}}
function localToday(){const date=new Date();return`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`}

/** Für vergangene Reisetage gibt es keine neue Prognose; ihr letzter Stand bleibt, statt auf Klimatologie zurückzufallen. */
function keepPastDays(dataset:TravelClimateDataset,windows:TravelWindowResult[],today:string):TravelClimateDataset{
 const days={...dataset.days};for(const window of windows)for(const {date,...day} of window.points)if(date<today)days[date.slice(5)]=day;
 return{...dataset,days};
}
/** Die gewählten Zeitfenster bleiben fest; nur ihre Wetterwerte und Bedingungen werden neu berechnet. */
export function reassessTravelWindow(record:TravelCenterRecord,dataset:TravelClimateDataset,window:TravelWindowResult,constraints:TravelConstraints):TravelWindowResult|null{
 const length=dateRange(window.start,window.end).length;
 if(record.mode==='flexible')return bestTravelWindows(dataset,window.start,window.end,length,record.preference,constraints,1)[0]??null;
 const points=travelPeriod(dataset,window.start,window.end);return points.length===length&&length>0?{...window,points,summary:summarizeTravelPeriod(points)}:null;
}

async function execute(id:string,forceFresh:boolean){
 const record=readTravelCenterRecords().find(item=>item.id===id);if(!record||travelRecordEnded(record))return false;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(new DOMException('Reise-Aktualisierung überschritt das Zeitlimit','TimeoutError')),REFRESH_TIMEOUT_MS);
 try{
  const previous=record.analysis,start=previous.windows.map(window=>window.start).sort()[0]!,end=previous.windows.map(window=>window.end).sort().at(-1)!,constraints=travelConstraints(record.constraintInputs,storedWindUnit()),snow=previous.snowDepthIncluded||record.mode==='fixed'||record.preference==='snow'||constraints.minSnowDepthCm!==undefined;
  const climate=await fetchTravelClimatology(record.location,snow,controller.signal),fusion=await loadTravelForecastFusion(record.location,climate,start,end,controller.signal,forceFresh);
  // Ausfall einer Quelle darf einen besseren gespeicherten Stand nicht ersetzen.
  if(previous.snowDepthIncluded&&!fusion.dataset.snowDepthIncluded||Number(previous.modelCoveredDays)>0&&!fusion.modelCoveredDays)return false;
  const dataset=keepPastDays(fusion.dataset,previous.windows,localToday()),windows=previous.windows.map(window=>reassessTravelWindow(record,dataset,window,constraints));
  if(controller.signal.aborted||windows.some(window=>!window))return false;
  const latest=readTravelCenterRecords().find(item=>item.id===id);if(!latest||latest.updatedAt!==record.updatedAt)return false;
  const analysedAt=Date.now();upsertTravelCenterRecord({...latest,analysis:{...previous,windows:windows as TravelWindowResult[],snowDepthIncluded:dataset.snowDepthIncluded,snowDepthWarning:dataset.snowDepthWarning,referencePeriod:dataset.referencePeriod,source:dataset.source,sourceMode:fusion.sourceMode,sourceDetail:fusion.sourceDetail,modelSharePct:fusion.modelSharePct,modelFamilyCount:fusion.modelFamilyCount,modelCoveredDays:fusion.modelCoveredDays,modelSources:fusion.modelSources,sourceStatuses:fusion.sourceStatuses,sourceWarnings:fusion.warnings,analysedAt}});
  return readTravelCenterRecords().find(item=>item.id===id)?.analysis.analysedAt===analysedAt;
 }catch{return false}finally{clearTimeout(timer)}
}
/** Auf Anforderung werden Prognose-Zwischenspeicher umgangen; die Automatik nutzt sie. */
export function refreshTravelRecord(id:string,forceFresh=true){
 const active=running.get(id);if(active)return active;
 const task=execute(id,forceFresh).finally(()=>{running.delete(id)});running.set(id,task);return task;
}
async function refreshSerial(records:TravelCenterRecord[],forceFresh:boolean):Promise<TravelRefreshResult>{
 let refreshed=0;for(const record of records)if(await refreshTravelRecord(record.id,forceFresh))refreshed++;
 return{requested:records.length,refreshed,failed:records.length-refreshed};
}
export function refreshAllTravel(){return refreshSerial(readTravelCenterRecords().filter(record=>!travelRecordEnded(record)),true)}
/** Automatik: höchstens zwei fällige Reisen je Lauf; Fehlversuche pausieren 30 Minuten. */
export function refreshDueTravel(){
 const now=Date.now(),records=dueTravelRecords(now).filter(record=>{const at=autoAttempts.get(record.id)??0;return now-at>=AUTO_RETRY_AFTER_MS||at>now}).slice(0,AUTO_BATCH_LIMIT);
 for(const record of records)autoAttempts.set(record.id,now);
 return refreshSerial(records,false);
}
