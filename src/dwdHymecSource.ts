import {configuredDataProxy} from './CompositeData';
import {buildWorkerUrl} from './workerClient';
import {fetchWithDeadline} from './fetchDeadline';
import {projectionDefinition,radolanGeoreference} from './RadolanRasterSource';
import {openRadarFile} from './radarFile';
import {MAX_LEAD_MINUTES,zoneAt,zonesAtLead,type HymecRaster,type ZoneCells} from './precipitationTypeZones';

const LATEST='composite_HymecNG_LATEST_000-hd5',MINUTE=60000;
const files=new Map<string,Promise<DecodedHymec>>();

const decodeText=(value:unknown)=>(typeof value==='string'?value:ArrayBuffer.isView(value)?new TextDecoder().decode(value as Uint8Array):'').replace(/\0/g,'').trim();
export type DecodedHymec=Omit<HymecRaster,'values'>&{zones:ZoneCells};
/** Entpacken und Mitteln laufen im Radar-Thread, damit Tippen nie darauf wartet. */
export async function decodeHymec(buffer:ArrayBuffer):Promise<DecodedHymec>{
 const file=await openRadarFile(buffer,/^CLASS$/,'zones'),data=file.get('dataset1/data1/data'),what=file.get('dataset1/what').attrs??{},where=file.get('where'),[height,width]=data.shape??[];
 const stamp=decodeText(what.enddate)+decodeText(what.endtime),time=Date.UTC(+stamp.slice(0,4),+stamp.slice(4,6)-1,+stamp.slice(6,8),+stamp.slice(8,10),+stamp.slice(10,12));
 if(!/^\d{12}/.test(stamp)||!data.zones)throw new Error('HymecNG-Datei nicht lesbar');
 return{zones:data.zones,width,height,time,...radolanGeoreference(projectionDefinition(where,buffer),where.attrs??{},width,height,1000,1000)};
}
function load(name:string,revision=''){
 const key=name+revision;let pending=files.get(key);
 if(!pending){
  pending=fetchWithDeadline(buildWorkerUrl(configuredDataProxy(),'dwd-hymecng-file',{file:name,rev:revision||undefined}).toString(),{},14000,'Niederschlagsart: Zeitlimit überschritten.').then(async response=>{if(!response.ok)throw new Error(`HymecNG HTTP ${response.status}`);return decodeHymec(await response.arrayBuffer())});
  pending.catch(()=>files.delete(key));files.set(key,pending);
  if(files.size>16)files.delete(files.keys().next().value!);
 }
 return pending;
}
export function hymecFileName(time:number){return`composite_HymecNG_${new Date(time).toISOString().slice(0,16).replace(/-|:/g,'').replace('T','_')}_000-hd5`}
/** Das Feld hängt nur an der Messung; die Vorhersagezeit entscheidet allein, ob Graupel/Hagel noch gilt. */
const zonesOf=({zones,...raster}:DecodedHymec,lead:number)=>zonesAtLead(zones,raster,lead);
/** Messung zum Kartentermin; für die Zukunft die jüngste Messung samt Abstand. */
export async function zonesFor(target:number){
 const latest=await load(LATEST,String(Math.floor(Date.now()/MINUTE/2))),lead=Math.round((target-latest.time)/MINUTE);
 if(Date.now()-latest.time>25*MINUTE||lead>MAX_LEAD_MINUTES+10)throw new Error('Keine aktuelle HymecNG-Messung');
 return lead>=0?zonesOf(latest,lead):zonesOf(await load(hymecFileName(Math.round(target/5/MINUTE)*5*MINUTE)),0);
}

export type SitePhaseMeasurement={time:number;zone:number;/** ohne kurzlebigen Graupel oder Hagel, für die Fortschreibung */carried:number};
/** Gemessene Art am Ort: jetzt sowie vor 30 und 60 min. Nur wirklich gelesene Termine gelten als gemessen. */
export async function sitePhaseMeasurements(latitude:number,longitude:number):Promise<SitePhaseMeasurement[]>{
 const latest=await load(LATEST,String(Math.floor(Date.now()/MINUTE/2)));if(Date.now()-latest.time>25*MINUTE)throw new Error('Keine aktuelle HymecNG-Messung');
 const read=(raster:DecodedHymec):SitePhaseMeasurement=>({time:raster.time,zone:zoneAt(zonesOf(raster,0),latitude,longitude),carried:zoneAt(zonesOf(raster,30),latitude,longitude)});
 const first=read(latest);if(!first.zone)return[];
 const earlier=await Promise.allSettled([30,60].map(minutes=>load(hymecFileName(latest.time-minutes*MINUTE))));
 return[first,...earlier.flatMap(item=>item.status==='fulfilled'?[read(item.value)]:[])];
}
