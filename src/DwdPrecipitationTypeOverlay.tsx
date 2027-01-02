import './DwdPrecipitationType.css';
import {useEffect,useRef,useState} from 'react';
import {ImageQuadLayer,useMidMap,type MidMap} from './MapLibreCore';
import {fetchWithDeadline} from './fetchDeadline';
import {zonesFor} from './dwdHymecSource';
import {drawMark,placeMarks} from './precipitationTypeMarks';
import {ZONE,zoneAt,type PrecipitationZones} from './precipitationTypeZones';

export type DwdPrecipitationTypeState={status:'loading'|'ready'|'error';time?:number;leadMinutes?:number;shown:number[]};
const mercator=(latitude:number)=>Math.log(Math.tan(Math.PI/4+latitude*Math.PI/360))*6378137;
const inverse=(y:number)=>(2*Math.atan(Math.exp(y/6378137))-Math.PI/2)*180/Math.PI;
type View={south:number;north:number;west:number;east:number;width:number;height:number};
const MASK_STEP=3;
/** Fertige Bilder je Ausschnitt, Termin und Messung: Die zweite Runde der Animation lädt nichts mehr. */
const pictures=new Map<string,ReturnType<typeof paint>>(),PICTURE_LIMIT=40;

/** Nur wo das gezeigte Radarbild ein Echo hat, erscheint ein Zeichen. Echos sind beim DWD deckend; die graue Fläche ohne Abdeckung und deren violette Grenze sind durchscheinend. */
export function zoneMask(echo:Uint8ClampedArray,width:number,height:number,view:View,zones:PrecipitationZones){
 const mask=new Uint8Array(width*height),top=mercator(view.north),bottom=mercator(view.south);
 for(let y=0;y<height;y++){const latitude=inverse(top+(bottom-top)*(y+.5)/height);for(let x=0;x<width;x++){const i=(y*width+x)*4;if(echo[i+3]<250)continue;mask[y*width+x]=zoneAt(zones,latitude,view.west+(view.east-view.west)*(x+.5)/width)}}
 return mask;
}
async function echoPixels(wmsUrl:string,time:string,view:View,width:number,height:number,signal:AbortSignal){
 const url=new URL(wmsUrl,location.href),x=(longitude:number)=>longitude*Math.PI/180*6378137;
 for(const[key,value]of Object.entries({service:'WMS',request:'GetMap',version:'1.1.1',layers:'dwd:Radar_rv_product_1x1km_ger',styles:'',format:'image/png',transparent:'true',srs:'EPSG:3857',bbox:[x(view.west),mercator(view.south),x(view.east),mercator(view.north)].map(n=>n.toFixed(1)).join(','),width:String(width),height:String(height),time}))url.searchParams.set(key,value);
 const response=await fetchWithDeadline(url.toString(),{signal},12000,'Radarbild: Zeitlimit überschritten.');if(!response.ok)throw new Error(`Radarbild HTTP ${response.status}`);
 const bitmap=await createImageBitmap(await response.blob()),canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const c=canvas.getContext('2d',{willReadFrequently:true})!;c.drawImage(bitmap,0,0,width,height);return c.getImageData(0,0,width,height).data;
}
function paint(mask:Uint8Array,width:number,height:number,view:View){
 const scale=Math.min(2,window.devicePixelRatio||1),out=document.createElement('canvas');out.width=Math.round(view.width*scale);out.height=Math.round(view.height*scale);
 const target=out.getContext('2d')!,pixels=view.width/((view.east-view.west)*Math.PI/180*6378137);target.scale(scale,scale);
 for(const mark of placeMarks(mask,width,height,MASK_STEP,view.west*Math.PI/180*6378137*pixels,-mercator(view.north)*pixels))drawMark(target,mark.zone,mark.x,mark.y);
 return{url:out.toDataURL('image/png'),shown:[...new Set(mask)].filter(Boolean)};
}
function viewOf(map:MidMap):View{const bounds=map.getBounds(),box=map.getContainer().getBoundingClientRect();return{south:bounds.getSouth(),north:bounds.getNorth(),west:bounds.getWest(),east:bounds.getEast(),width:Math.max(1,Math.round(box.width)),height:Math.max(1,Math.round(box.height))}}

/** Zeichen für Ausschnitt und Termin; fertige Bilder werden wiederverwendet. */
async function typePicture(view:View,target:number,wmsUrl:string,signal:AbortSignal){
 const zones=await zonesFor(target);signal.throwIfAborted();
 const key=JSON.stringify([view,target,zones.raster.time]),ready=pictures.get(key);if(ready)return{...ready,zones};
 const width=Math.ceil(view.width/MASK_STEP),height=Math.ceil(view.height/MASK_STEP),echo=await echoPixels(wmsUrl,new Date(target).toISOString(),view,width,height,signal);signal.throwIfAborted();
 const result=paint(zoneMask(echo,width,height,view,zones),width,height,view);
 pictures.set(key,result);if(pictures.size>PICTURE_LIMIT)pictures.delete(pictures.keys().next().value!);
 return{...result,zones};
}

export default function DwdPrecipitationTypeOverlay({targetMs,nextMs,wmsUrl,opacity=.9,onState}:{targetMs:number;/** nächster Termin der laufenden Wiedergabe */nextMs?:number;wmsUrl:string;opacity?:number;onState?:(state:DwdPrecipitationTypeState)=>void}){
 const map=useMidMap(),shown=useRef<number[]>([]),paintedRevision=useRef(0),[revision,setRevision]=useState(0),[picture,setPicture]=useState<{url:string;bounds:[[number,number],[number,number]];target:number}|null>(null);
 useEffect(()=>{if(!map)return;const moved=()=>setRevision(value=>value+1);map.on('moveend',moved);map.on('resize',moved);return()=>{map.off('moveend',moved);map.off('resize',moved)}},[map]);
 useEffect(()=>{
  if(!map)return;const controller=new AbortController();
  // Kurzes Laden bleibt ohne Meldung, und die Legende bleibt stehen: Sonst flackert der Text bei jedem Bild der Wiedergabe.
  const notice=window.setTimeout(()=>onState?.({status:'loading',shown:shown.current}),900);
  // Nur nach einer Kartenbewegung kurz warten, ob sie weitergeht.
  const timer=window.setTimeout(async()=>{
   try{
    const view=viewOf(map),result=await typePicture(view,targetMs,wmsUrl,controller.signal);
    paintedRevision.current=revision;shown.current=result.shown;
    setPicture({url:result.url,bounds:[[view.south,view.west],[view.north,view.east]],target:targetMs});
    onState?.({status:'ready',time:result.zones.raster.time,leadMinutes:result.zones.leadMinutes,shown:result.shown});
   }catch{if(!controller.signal.aborted){setPicture(null);shown.current=[];onState?.({status:'error',shown:[]})}}
   finally{window.clearTimeout(notice)}
  },revision===paintedRevision.current?0:180);
  return()=>{window.clearTimeout(timer);window.clearTimeout(notice);controller.abort()};
 },[map,revision,targetMs,wmsUrl,onState]);
 const painted=picture?.target===targetMs;
 useEffect(()=>{
  if(!map||!painted||nextMs===undefined)return;const controller=new AbortController();
  void typePicture(viewOf(map),nextMs,wmsUrl,controller.signal).catch(()=>{});
  return()=>controller.abort();
 },[map,painted,nextMs,wmsUrl]);
 // Ein Bild gilt nur für seinen Termin und bleibt nie auf einem anderen Radarbild stehen.
 return painted?<ImageQuadLayer key={targetMs} id="dwd-precipitation-type" url={picture.url} bounds={picture.bounds} opacity={opacity} zIndex={365}/>:null;
}

const LABELS:[number,string][]=[[ZONE.transition,'Regen/Schnee'],[ZONE.snow,'überwiegend Schnee'],[ZONE.freezing,'gefrierender Regen'],[ZONE.ice,'Graupel/Hagel'],[ZONE.unknown,'nicht bestimmt']];
const swatches=new Map<number,string>();
function swatch(zone:number){
 const ready=swatches.get(zone);if(ready)return ready;
 const canvas=document.createElement('canvas');canvas.width=90;canvas.height=72;const c=canvas.getContext('2d')!;c.scale(3,3);drawMark(c,zone,15,12);
 const url=canvas.toDataURL('image/png');swatches.set(zone,url);return url;
}
/** Regen, Übergang und Schnee stehen immer da; Seltenes nur, wenn es im Ausschnitt vorkommt. */
export function DwdPrecipitationTypeLegend({shown}:{shown:number[]}){
 return <div className="dwd-precipitation-type-legend" role="group" aria-label="Zeichen der Niederschlagsart"><span><i aria-hidden="true"/>Regen (ohne Zeichen)</span>{LABELS.filter(([zone])=>zone===ZONE.transition||zone===ZONE.snow||shown.includes(zone)).map(([zone,label])=><span key={zone}><i aria-hidden="true" style={{backgroundImage:`url(${swatch(zone)})`}}/>{label}</span>)}</div>;
}
export function DwdPrecipitationTypeNote({state,formatTime}:{state:DwdPrecipitationTypeState;formatTime:(epoch:number)=>string}){
 if(state.status==='error')return <small className="source warning" role="status">Niederschlagsart derzeit nicht verfügbar. Die Radarstärke bleibt sichtbar.</small>;
 const lead=state.leadMinutes??0;
 return <div className="source dwd-precipitation-type-note"><DwdPrecipitationTypeLegend shown={state.shown}/><small>{state.status==='loading'?<span role="status">Niederschlagsart wird geladen …</span>:!state.shown.length?'Kein Niederschlag im Ausschnitt.':lead>5?`Art gemessen ${formatTime(state.time!)} Uhr, am Ort fortgeschrieben`:`Art gemessen ${formatTime(state.time!)} Uhr`} · DWD HymecNG, 10-km-Mittel. Gefrierender Regen wird meist nicht erkannt: amtliche Glatteiswarnungen beachten.</small></div>;
}
