import {configuredDataProxy} from './CompositeData';
import {buildWorkerUrl} from './workerClient';
import {fetchWithDeadline} from './fetchDeadline';
import {projectionDefinition,radolanGeoreference} from './RadolanRasterSource';
import {MAX_LEAD_MINUTES,ZONE,precipitationZones,zoneAt,type HymecRaster,type PrecipitationZones} from './precipitationTypeZones';

const LATEST='composite_HymecNG_LATEST_000-hd5',MINUTE=60000;
const files=new Map<string,Promise<HymecRaster>>();

const decodeText=(value:unknown)=>(typeof value==='string'?value:ArrayBuffer.isView(value)?new TextDecoder().decode(value as Uint8Array):'').replace(/\0/g,'').trim();
export async function decodeHymec(buffer:ArrayBuffer):Promise<HymecRaster>{
 const {File}=await import('jsfive'),file=new File(buffer,'hymec') as any,data=file.get('dataset1/data1/data'),what=file.get('dataset1/what').attrs,quantity=file.get('dataset1/data1/what').attrs,where=file.get('where'),[height,width]=data.shape,values=data.value;
 const stamp=decodeText(what.enddate)+decodeText(what.endtime),time=Date.UTC(+stamp.slice(0,4),+stamp.slice(4,6)-1,+stamp.slice(6,8),+stamp.slice(8,10),+stamp.slice(10,12));
 if(!/^\d{12}/.test(stamp)||decodeText(quantity.quantity)!=='CLASS'||values.length!==width*height)throw new Error('HymecNG-Datei nicht lesbar');
 return{values,width,height,time,...radolanGeoreference(projectionDefinition(where,buffer),where.attrs??{},width,height,1000,1000)};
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
const fields=new WeakMap<HymecRaster,Map<boolean,PrecipitationZones>>();
/** Das Feld hängt nur an der Messung; die Vorhersagezeit entscheidet allein, ob Graupel/Hagel noch gilt. */
function zonesOf(raster:HymecRaster,lead:number){const current=lead<=5,known=fields.get(raster)??new Map<boolean,PrecipitationZones>();let zones=known.get(current);if(!zones){zones=precipitationZones(raster,lead);known.set(current,zones);fields.set(raster,known)}return{...zones,leadMinutes:lead}}
/** Messung zum Kartentermin; für die Zukunft die jüngste Messung samt Abstand. */
export async function zonesFor(target:number){
 const latest=await load(LATEST,String(Math.floor(Date.now()/MINUTE/2))),lead=Math.round((target-latest.time)/MINUTE);
 if(Date.now()-latest.time>25*MINUTE||lead>MAX_LEAD_MINUTES+10)throw new Error('Keine aktuelle HymecNG-Messung');
 return lead>=0?zonesOf(latest,lead):zonesOf(await load(hymecFileName(Math.round(target/5/MINUTE)*5*MINUTE)),0);
}

export type SitePhaseMeasurement={time:number;zone:number;/** ohne kurzlebigen Graupel oder Hagel, für die Fortschreibung */carried:number};
/** Schnee, Übergang oder Glätte im Umkreis von etwa 50 km um den Ort. */
function coldNearby(zones:PrecipitationZones,latitude:number,longitude:number){
 for(let dy=-50;dy<=50;dy+=5)for(let dx=-50;dx<=50;dx+=5){const zone=zoneAt(zones,latitude+dy/111,longitude+dx/(111*Math.cos(latitude*Math.PI/180)));if(zone>ZONE.rain&&zone!==ZONE.unknown)return true}
 return false;
}
/** Gemessene Art am Ort: jetzt und, nur bei Schnee in der Nähe, vor 30 und 60 min. An 48 h Originaldaten genügt dieser Abstand. */
export async function sitePhaseMeasurements(latitude:number,longitude:number):Promise<SitePhaseMeasurement[]>{
 const latest=await load(LATEST,String(Math.floor(Date.now()/MINUTE/2)));if(Date.now()-latest.time>25*MINUTE)throw new Error('Keine aktuelle HymecNG-Messung');
 const read=(raster:HymecRaster):SitePhaseMeasurement=>({time:raster.time,zone:zoneAt(zonesOf(raster,0),latitude,longitude),carried:zoneAt(zonesOf(raster,30),latitude,longitude)});
 const first=read(latest);if(!first.zone)return[];
 if(first.zone===ZONE.rain&&!coldNearby(zonesOf(latest,0),latitude,longitude))return[first,...[30,60].map(minutes=>({...first,time:latest.time-minutes*MINUTE}))];
 const earlier=await Promise.allSettled([30,60].map(minutes=>load(hymecFileName(latest.time-minutes*MINUTE))));
 return[first,...earlier.flatMap(item=>item.status==='fulfilled'?[read(item.value)]:[])];
}
