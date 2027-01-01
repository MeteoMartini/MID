import './DwdPrecipitationType.css';
import {useEffect,useState} from 'react';
import {ImageQuadLayer,useMidMap,type MidMap} from './MapLibreCore';
import {fetchWithDeadline} from './fetchDeadline';
import {zonesFor} from './dwdHymecSource';
import {ZONE,zoneAt,type PrecipitationZones} from './precipitationTypeZones';

export type DwdPrecipitationTypeState={status:'loading'|'ready'|'error';time?:number;leadMinutes?:number;shown:number[]};
type Context=CanvasRenderingContext2D;
/** Muster statt Farbe: Die Radarfarbe zeigt weiter allein die Stärke. */
function tile(zone:number,scale:number){
 const size=zone===ZONE.unknown?30:zone===ZONE.ice?16:12,canvas=document.createElement('canvas');canvas.width=canvas.height=Math.round(size*scale);
 const c=canvas.getContext('2d')!;c.scale(canvas.width/size,canvas.height/size);c.lineCap='round';c.lineJoin='round';
 const both=(draw:(c:Context)=>void,dark:string,light:number,line:number)=>{c.strokeStyle='#fff';c.lineWidth=light;draw(c);c.strokeStyle=dark;c.lineWidth=line;draw(c)};
 const diagonal=(up:boolean)=>(d:Context)=>{d.beginPath();for(const shift of[-size,0,size]){d.moveTo(shift-2,up?size+2:-2);d.lineTo(shift+size+2,up?-2:size+2)}d.stroke()};
 if(zone===ZONE.snow)for(const[x,y]of[[3,3],[9,9]]){c.beginPath();c.arc(x,y,2,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle='#14293b';c.lineWidth=1;c.stroke()}
 else if(zone===ZONE.transition)both(diagonal(true),'#14293b',3,1.3);
 else if(zone===ZONE.freezing){both(diagonal(true),'#b3001b',3,1.6);both(diagonal(false),'#b3001b',3,1.6)}
 else if(zone===ZONE.ice)both(d=>{d.beginPath();d.moveTo(8,3);d.lineTo(13,12);d.lineTo(3,12);d.closePath();d.stroke()},'#14293b',4,1.6);
 else{c.font='700 12px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#fff';c.lineWidth=3;c.strokeText('?',15,15);c.fillStyle='#14293b';c.fillText('?',15,15)}
 return canvas;
}
const mercator=(latitude:number)=>Math.log(Math.tan(Math.PI/4+latitude*Math.PI/360))*6378137;
const inverse=(y:number)=>(2*Math.atan(Math.exp(y/6378137))-Math.PI/2)*180/Math.PI;
type View={south:number;north:number;west:number;east:number;width:number;height:number};
const MASK_STEP=3;

/** Nur wo das gezeigte Radarbild ein Echo hat, erscheint ein Muster. Echos sind beim DWD deckend; die graue Fläche ohne Abdeckung und deren violette Grenze sind durchscheinend. */
export function zoneMask(echo:Uint8ClampedArray,width:number,height:number,view:View,zones:PrecipitationZones){
 const mask=new Uint8Array(width*height),top=mercator(view.north),bottom=mercator(view.south);
 for(let y=0;y<height;y++){const latitude=inverse(top+(bottom-top)*(y+.5)/height);for(let x=0;x<width;x++){const i=(y*width+x)*4;if(echo[i+3]<250)continue;mask[y*width+x]=zoneAt(zones,latitude,view.west+(view.east-view.west)*(x+.5)/width)}}
 return mask;
}
async function echoPixels(wmsUrl:string,layer:string,time:string,view:View,width:number,height:number,signal:AbortSignal){
 const url=new URL(wmsUrl,location.href),x=(longitude:number)=>longitude*Math.PI/180*6378137;
 for(const[key,value]of Object.entries({service:'WMS',request:'GetMap',version:'1.1.1',layers:layer,styles:'',format:'image/png',transparent:'true',srs:'EPSG:3857',bbox:[x(view.west),mercator(view.south),x(view.east),mercator(view.north)].map(n=>n.toFixed(1)).join(','),width:String(width),height:String(height),time}))url.searchParams.set(key,value);
 const response=await fetchWithDeadline(url.toString(),{signal},12000,'Radarbild: Zeitlimit überschritten.');if(!response.ok)throw new Error(`Radarbild HTTP ${response.status}`);
 const bitmap=await createImageBitmap(await response.blob()),canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const c=canvas.getContext('2d',{willReadFrequently:true})!;c.drawImage(bitmap,0,0,width,height);return c.getImageData(0,0,width,height).data;
}
function paint(mask:Uint8Array,width:number,height:number,view:View){
 const scale=Math.min(2,window.devicePixelRatio||1),out=document.createElement('canvas');out.width=Math.round(view.width*scale);out.height=Math.round(view.height*scale);
 const target=out.getContext('2d')!,shown=[...new Set(mask)].filter(zone=>zone>ZONE.rain).sort();
 for(const zone of shown){
  const stencil=document.createElement('canvas');stencil.width=width;stencil.height=height;const s=stencil.getContext('2d')!,image=s.createImageData(width,height);
  for(let i=0;i<mask.length;i++)if(mask[i]===zone)image.data[i*4+3]=255;s.putImageData(image,0,0);
  const layer=document.createElement('canvas');layer.width=out.width;layer.height=out.height;const c=layer.getContext('2d')!;c.fillStyle=c.createPattern(tile(zone,scale),'repeat')!;c.fillRect(0,0,layer.width,layer.height);c.globalCompositeOperation='destination-in';c.drawImage(stencil,0,0,layer.width,layer.height);
  target.drawImage(layer,0,0);
 }
 return{url:out.toDataURL('image/png'),shown:[...new Set(mask)].filter(Boolean)};
}
function viewOf(map:MidMap):View{const bounds=map.getBounds(),box=map.getContainer().getBoundingClientRect();return{south:bounds.getSouth(),north:bounds.getNorth(),west:bounds.getWest(),east:bounds.getEast(),width:Math.max(1,Math.round(box.width)),height:Math.max(1,Math.round(box.height))}}

export default function DwdPrecipitationTypeOverlay({targetMs,wmsUrl,layer,opacity=.9,onState}:{targetMs:number;wmsUrl:string;layer:string;opacity?:number;onState?:(state:DwdPrecipitationTypeState)=>void}){
 const map=useMidMap(),[revision,setRevision]=useState(0),[picture,setPicture]=useState<{url:string;bounds:[[number,number],[number,number]];target:number}|null>(null);
 useEffect(()=>{if(!map)return;const moved=()=>setRevision(value=>value+1);map.on('moveend',moved);map.on('resize',moved);return()=>{map.off('moveend',moved);map.off('resize',moved)}},[map]);
 useEffect(()=>{
  if(!map)return;const controller=new AbortController();
  const timer=window.setTimeout(async()=>{
   onState?.({status:'loading',shown:[]});
   try{
    const view=viewOf(map),width=Math.ceil(view.width/MASK_STEP),height=Math.ceil(view.height/MASK_STEP);
    const[zones,echo]=await Promise.all([zonesFor(targetMs),echoPixels(wmsUrl,layer,new Date(targetMs).toISOString(),view,width,height,controller.signal)]);
    if(controller.signal.aborted)return;
    const result=paint(zoneMask(echo,width,height,view,zones),width,height,view);
    setPicture({url:result.url,bounds:[[view.south,view.west],[view.north,view.east]],target:targetMs});
    onState?.({status:'ready',time:zones.raster.time,leadMinutes:zones.leadMinutes,shown:result.shown});
   }catch{if(!controller.signal.aborted){setPicture(null);onState?.({status:'error',shown:[]})}}
  },180);
  return()=>{window.clearTimeout(timer);controller.abort()};
 },[map,revision,targetMs,wmsUrl,layer,onState]);
 // Ein Muster gilt nur für seinen Termin und bleibt nie auf einem anderen Radarbild stehen.
 return picture&&picture.target===targetMs?<ImageQuadLayer key={targetMs} id="dwd-precipitation-type" url={picture.url} bounds={picture.bounds} opacity={opacity} zIndex={365}/>:null;
}

const LABELS:[number,string][]=[[ZONE.transition,'Übergang Regen/Schnee'],[ZONE.snow,'überwiegend Schnee'],[ZONE.freezing,'gefrierender Regen'],[ZONE.ice,'Graupel/Hagel'],[ZONE.unknown,'nicht bestimmt']];
export function DwdPrecipitationTypeNote({state,formatTime}:{state:DwdPrecipitationTypeState;formatTime:(epoch:number)=>string}){
 if(state.status==='loading')return <small className="source composite-source-note" role="status">Niederschlagsart wird geladen …</small>;
 if(state.status==='error')return <small className="source warning" role="status">Niederschlagsart derzeit nicht verfügbar. Die Radarstärke bleibt sichtbar.</small>;
 const patterns=LABELS.filter(([zone])=>state.shown.includes(zone)),lead=state.leadMinutes??0;
 return <div className="source dwd-precipitation-type-note"><div className="dwd-precipitation-type-legend">{state.shown.includes(ZONE.rain)&&<span>ohne Muster: Regen</span>}{patterns.map(([zone,label])=><span key={zone}><i aria-hidden="true" style={{backgroundImage:`url(${tile(zone,2).toDataURL()})`,backgroundSize:zone===ZONE.unknown?30:zone===ZONE.ice?16:12}}/>{label}</span>)}{!state.shown.length&&<span>Kein Niederschlag im Ausschnitt</span>}</div><small>{lead>5?`Art gemessen um ${formatTime(state.time!)}, am Ort fortgeschrieben. Nur das Radarecho zieht weiter.`:`Gemessen um ${formatTime(state.time!)} · DWD HymecNG, auf etwa 10 km gemittelt.`} Gefrierender Regen wird dabei meist nicht erkannt: Bei Frost amtliche Glatteiswarnungen beachten.</small></div>;
}
