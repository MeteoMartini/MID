import {mapHours,type Weather,type Hour,type EnsembleDay,type Location,type OfficialAlert} from './weather';
import {officialWarningReceiptCurrent,OFFICIAL_WARNING_MAX_CONFIRMED_AGE_MS} from './officialWarningRefresh';
export type CompareProfile='dry'|'outdoor'|'mild';
export type PlaceForecast={id:string;label:string;location:Location;weather?:Weather;ensemble?:EnsembleDay[];alerts?:OfficialAlert[];warningReceivedAt?:number;warningSource?:string;warningLoading?:boolean;warningError?:string;error?:string;loading?:boolean;fetchedAt?:number};
export type ComparisonRow={place:PlaceForecast;distance:number;hours:Hour[];coverage:number;complete:boolean;stale:boolean;dryHours:number;dryStart?:number;suitable:number;rain:number|null;probability:number|null;gust:number|null;min:number|null;max:number|null;spread:number|null;warnings:OfficialAlert[];priority:number;change:boolean};

// Reuse exactly the point and administrative identity of the officialWarnings query.
// A renamed or relocated favorite must never inherit another point's warning receipt.
export function placeWarningIdentity(location:Location){
 return JSON.stringify([location.latitude,location.longitude,location.country_code,location.name,location.admin1,location.admin2]);
}
export function preparePlaceForecast(favorite:{id:string;alias:string;location:Location},previous:PlaceForecast[]):PlaceForecast{
 const f=favorite,old=previous.find(p=>p.id===f.id&&placeWarningIdentity(p.location)===placeWarningIdentity(f.location));
 return {id:f.id,label:f.alias||f.location.name,location:f.location,loading:true,warningLoading:true,
  alerts:old?.alerts,warningReceivedAt:old?.warningReceivedAt,warningSource:old?.warningSource};
}
export function applyPlaceWarningResult(place:PlaceForecast,value:{alerts:OfficialAlert[];provider?:string;coverage?:string;receivedAt:number},now:number):PlaceForecast{
 const source=value.provider?.trim()||value.coverage?.trim()||'';
 // The official adapter rejects incomplete feeds; independently preserve the last
 // positive result if the returned transport identity or receipt is not current.
 if(!source||source.toUpperCase()==='CAP'||!officialWarningReceiptCurrent(value.receivedAt,now))
  return {...place,warningLoading:false,warningError:'Amtliche Warnlage nicht bestätigt'};
 if(officialWarningReceiptCurrent(place.warningReceivedAt,now)&&value.receivedAt<place.warningReceivedAt)
  return {...place,warningLoading:false,warningError:undefined}; // a cache hit cannot replace newer valid evidence
 return {...place,alerts:value.alerts,warningSource:source,warningReceivedAt:value.receivedAt,warningLoading:false,warningError:undefined};
}
export function placeWarningStatus(place:PlaceForecast,now:number,online:boolean):'confirmed'|'checking'|'unconfirmed'{
 if(!online||place.warningError)return 'unconfirmed';
 if(place.warningLoading)return 'checking';
 return place.warningSource&&officialWarningReceiptCurrent(place.warningReceivedAt,now)?'confirmed':'unconfirmed';
}
export function nextPlaceWarningExpiry(places:PlaceForecast[],now:number):number|undefined{
 let delay:number|undefined;
 for(const p of places)if(officialWarningReceiptCurrent(p.warningReceivedAt,now)){
  const remaining=OFFICIAL_WARNING_MAX_CONFIRMED_AGE_MS-(now-p.warningReceivedAt);
  delay=delay===undefined?remaining:Math.min(delay,remaining);
 }
 return delay;
}
// CAP validity is independent of the next full forecast hour.
function warningTimes(a:OfficialAlert){
 return {onset:Date.parse(a.onset||a.effective||''),expires:Date.parse(a.expires||'')};
}
export function placeWarningValidity(a:OfficialAlert,now:number):'active'|'upcoming'|'unknown'{
 const {onset,expires}=warningTimes(a);
 if(!Number.isFinite(onset)||!Number.isFinite(expires)||expires<=onset||expires<=now)return 'unknown';
 return onset>now?'upcoming':'active';
}
export function nextPlaceWarningTransition(places:PlaceForecast[],now:number):number|undefined{
 let delay=nextPlaceWarningExpiry(places,now);
 for(const p of places)for(const a of p.alerts??[]){
  const {onset,expires}=warningTimes(a);
  for(const boundary of [onset,expires])if(Number.isFinite(boundary)&&boundary>now)
   delay=delay===undefined?boundary-now:Math.min(delay,boundary-now);
 }
 return delay;
}
export function projectPlaceWarnings(row:ComparisonRow,now:number,windowEnd:number):ComparisonRow{
 const end=Math.max(windowEnd,now+1);
 const warnings=(row.place.alerts??[]).filter(a=>{
  const {onset,expires}=warningTimes(a);
  return (!Number.isFinite(expires)||expires>now)&&(!Number.isFinite(onset)||onset<end);
 });
 const priority=warnings.length?Math.max(...warnings.map(a=>({yellow:3,orange:4,red:5,purple:6,unknown:3}[a.level]))):!row.complete?2:row.spread!==null&&row.spread>=4||row.change?1:0;
 return {...row,warnings,priority};
}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
export function distanceKm(a:Location,b:Location){const r=Math.PI/180,d=(b.latitude-a.latitude)*r,l=(b.longitude-a.longitude)*r,q=Math.sin(d/2)**2+Math.cos(a.latitude*r)*Math.cos(b.latitude*r)*Math.sin(l/2)**2;return 6371*2*Math.atan2(Math.sqrt(q),Math.sqrt(Math.max(0,1-q)))}
/** Mengen und Wahrscheinlichkeiten gelten für die Stunde vor ihrem Zeitstempel. Hier steht jede Zeile für die folgende Stunde, wie in der Stundenprognose. Fehlendes bleibt NaN. */
export function comparisonHours(w:Weather){
 const rows=mapHours(w),byEpoch=new Map(rows.map(h=>[h.epoch,h])),rawIndex=new Map((w.hourly.time as string[]).map((time,i)=>[time,i]));
 const probabilityKnown=!w._mid_core_proxy?.fallback&&w._mid_core_proxy?.precipitationProbabilityAvailable!==false;
 return rows.map(h=>{
  const end=byEpoch.get(h.epoch+3600000);
  return{...h,precipitation:end?.precipitationAvailable?end.precipitation:NaN,probability:probabilityKnown&&end?.probabilityAvailable?end.probability:NaN,gust:finite(w.hourly.wind_gusts_10m?.[rawIndex.get(h.sourceTime??'')??-1])?h.gust:NaN};
 });
}
export function comparePlace(place:PlaceForecast,origin:Location,start:number,count:number,profile:CompareProfile='dry'):ComparisonRow{
 const source=place.weather?comparisonHours(place.weather):[],slots=Array.from({length:count},(_,i)=>source.find(h=>h.epoch===start+i*3600000)),hours=slots.filter((h):h is Hour=>Boolean(h)),valid=slots.filter(h=>h&&[h.temperature,h.gust,h.precipitation,h.probability].every(finite)).length;
 const stale=Boolean(place.weather?._mid_core_proxy?.stale)||(place.weather?._mid_core_proxy?.ageMs??0)>3*3600000;
 let longest=0,run=0,dryStart:number|undefined,bestStart:number|undefined,suitable=0;
 for(const h of slots){const dry=Boolean(h&&finite(h.precipitation)&&h.precipitation<.1&&finite(h.probability)&&h.probability<=30);if(dry){if(!run)dryStart=h!.epoch;run++;if(run>longest){longest=run;bestStart=dryStart}}else run=0;if(h&&dry&&finite(h.gust)&&h.gust<=20&&finite(h.temperature)&&h.temperature>=8&&h.temperature<=26)suitable++}
 const aggregate=(key:'precipitation'|'probability'|'gust'|'temperature',mode:'sum'|'max'|'min')=>slots.every(h=>h&&finite(h[key]))?mode==='sum'?hours.reduce((a,h)=>a+h[key],0):Math[mode](...hours.map(h=>h[key])):null;
 const rain=aggregate('precipitation','sum'),probability=aggregate('probability','max'),gust=aggregate('gust','max'),min=aggregate('temperature','min'),max=aggregate('temperature','max');
 const ensHours=place.ensemble?.flatMap(d=>d.temperatureHours??[]).filter(h=>h.epoch>=start&&h.epoch<start+count*3600000&&h.memberCount>=2&&finite(h.p25)&&finite(h.p75)&&h.p75>=h.p25)??[];
 const spread=ensHours.length===count&&new Set(ensHours.map(h=>h.epoch)).size===count?Math.max(...ensHours.map(h=>h.p75-h.p25)):null;
 const complete=valid===count&&!stale,change=hours.some((h,i)=>i>0&&finite(h.temperature)&&finite(hours[i-1].temperature)&&Math.abs(h.temperature-hours[i-1].temperature)>=3)||Boolean(probability!==null&&probability>=60);
 return projectPlaceWarnings({place,distance:distanceKm(origin,place.location),hours,coverage:valid,complete,stale,dryHours:longest,dryStart:bestStart,suitable:profile==='mild'?slots.filter(h=>h&&finite(h.temperature)&&h.temperature>=15&&h.temperature<=25&&finite(h.precipitation)&&h.precipitation<.1&&finite(h.probability)&&h.probability<=30).length:suitable,rain,probability,gust,min,max,spread,warnings:[],priority:0,change},start,start+count*3600000);
}
export function rankPlaces(rows:ComparisonRow[],profile:CompareProfile){return [...rows].sort((a,b)=>Number(b.complete)-Number(a.complete)||(a.complete&&b.complete?(profile==='dry'?b.dryHours-a.dryHours:b.suitable-a.suitable)||(a.rain??Infinity)-(b.rain??Infinity):0)||a.distance-b.distance||a.place.label.localeCompare(b.place.label,'de'))}

export const PLACE_SORT_OPTIONS=[['settings','Reihenfolge der Einstellungen'],['name','Ortsname A–Z'],['warnings','Warnlage zuerst'],['temperatureAsc','Temperatur: kühl zuerst'],['temperatureDesc','Temperatur: warm zuerst'],['rain','Niederschlagsmenge: wenig zuerst'],['gust','Böen: schwach zuerst'],['distance','Entfernung: nah zuerst']] as const;
export type PlaceSort=typeof PLACE_SORT_OPTIONS[number][0];
export function sortPlaceOverview(rows:ComparisonRow[],sort:PlaceSort):ComparisonRow[]{
 if(sort==='settings')return [...rows];
 const indexed=rows.map((row,index)=>({row,index}));
 const metric=(r:ComparisonRow)=>sort==='temperatureAsc'||sort==='temperatureDesc'?r.max:sort==='rain'?r.rain:sort==='gust'?r.gust:r.distance;
 return indexed.sort((a,b)=>{
  const x=a.row,y=b.row;
  if(sort==='name')return x.place.label.localeCompare(y.place.label,'de',{numeric:true,sensitivity:'base'})||a.index-b.index;
  if(sort==='warnings')return y.priority-x.priority||a.index-b.index;
  const xv=metric(x),yv=metric(y),validX=xv!==null&&Number.isFinite(xv)&&!x.stale&&!x.place.error&&!x.place.loading,validY=yv!==null&&Number.isFinite(yv)&&!y.stale&&!y.place.error&&!y.place.loading;
  return Number(validY)-Number(validX)||(validX&&validY?(sort==='temperatureDesc'?-1:1)*(xv!-yv!):0)||a.index-b.index;
 }).map(item=>item.row);
}
