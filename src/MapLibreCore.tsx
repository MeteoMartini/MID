import {Fragment,createContext,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {rasterTileRetryDelayMs} from './mapLayerRecovery';
import {loadMidTile,midTileUrl,MID_TILE_PROTOCOL} from './mapTileLoader';
import {createMapLayerOrderScheduler} from './mapLayerOrderScheduler';
import {abandonMissingQuadFade} from './mapQuadFadeLiveness';
import {createMapCanvasRedrawScheduler,mapCanvasCrossfadeBackingSize,shouldCrossfadeMapCanvas,withCanvasFadeRollback,restoreCanvasFromSnapshot} from './mapCanvasCrossfadePolicy';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './mapPopupTheme.css';
import './MapAvailability.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type {MapRendererStatus} from './mapRendererReadiness';
import {observeMapLifecycle} from './mapGpuLifecycle';
import './mapControlsDark.css';

// MapLibre GL JS 6 is ESM-only. Vite must emit its module worker as a
// self-contained asset; without this boundary raster/HTML layers can mount
// while worker-backed GeoJSON polygons silently remain empty in production.
maplibregl.setWorkerUrl(maplibreWorkerUrl);
maplibregl.addProtocol(MID_TILE_PROTOCOL,loadMidTile);

export type MidMap=maplibregl.Map;
type MapContextValue={map:MidMap|null;loaded:boolean};
const MapContext=createContext<MapContextValue>({map:null,loaded:false});
export function useMidMap(){return useContext(MapContext).map}
export function useMidMapState(){return useContext(MapContext)}

const EMPTY_STYLE:maplibregl.StyleSpecification={version:8,sources:{},layers:[{id:'mid-map-background',type:'background',paint:{'background-color':'#dfe7ec'}}]};
function readMapCamera(map:MidMap|null):maplibregl.CameraOptions|null{
 try{return map?{center:map.getCenter().toArray(),zoom:map.getZoom(),bearing:map.getBearing(),pitch:map.getPitch()}:null}catch{return null}
}

export function MidMapLibre({center,zoom,minZoom=2,maxZoom=14,className,scrollZoom=false,interactive=true,attributionControl=true,navigationControl=true,onClick,onZoomStart,onZoomEnd,onMoveEnd,onStatus,children}:{center:[number,number];zoom:number;minZoom?:number;maxZoom?:number;className?:string;scrollZoom?:boolean;interactive?:boolean;attributionControl?:boolean;navigationControl?:boolean;onClick?:(latitude:number,longitude:number)=>void;onZoomStart?:()=>void;onZoomEnd?:()=>void;onMoveEnd?:()=>void;onStatus?:(status:MapRendererStatus)=>void;children?:ReactNode}){
 const containerRef=useRef<HTMLDivElement|null>(null),mapRef=useRef<MidMap|null>(null),[loaded,setLoaded]=useState(false),[mapError,setMapError]=useState<string|null>(null),[attempt,setAttempt]=useState(0),statusRef=useRef(onStatus),interactiveRef=useRef(interactive);
 statusRef.current=onStatus;interactiveRef.current=interactive;
 const retryCamera=useRef<maplibregl.CameraOptions|null>(null);
 const [styleRevision,setStyleRevision]=useState(0),[released,setReleased]=useState(false);
 useEffect(()=>{const container=containerRef.current;return container?observeMapLifecycle(container,{
  release:()=>{
   if(!mapRef.current||container.contains(document.activeElement))return false;
   // Fixed views are fitted again by their own bounds; only a moved map has a camera to keep.
   if(interactiveRef.current)retryCamera.current=readMapCamera(mapRef.current);
   setMapError(null);setReleased(true);return true;
  },
  resume:()=>setReleased(false)
 }):undefined},[]);
 useEffect(()=>{
  const container=containerRef.current;if(!container)return;
  statusRef.current?.('loading');
  if(released)return;
  try{
  const map=new maplibregl.Map({container,style:EMPTY_STYLE,center:[center[1],center[0]],zoom,...retryCamera.current,minZoom,maxZoom,attributionControl:false,interactive,scrollZoom,dragRotate:false,pitchWithRotate:false,fadeDuration:0,validateStyle:false,locale:{'NavigationControl.ZoomIn':'Vergrößern','NavigationControl.ZoomOut':'Verkleinern'}});
  mapRef.current=map;map.touchZoomRotate.disableRotation();map.touchPitch.disable();
  if(attributionControl)map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-right');
  // On a narrow map the credits are read first, then fold into the info button and free the map.
  const foldCredits=window.setTimeout(()=>{const credits=container.querySelector('.maplibregl-ctrl-attrib');if(credits&&container.clientWidth<=640){credits.removeAttribute('open');credits.classList.remove('maplibregl-compact-show')}},6000);
  if(navigationControl)map.addControl(new maplibregl.NavigationControl({showCompass:false,visualizePitch:false}),'top-right');
  let active=true,recovering=false,restored=false,restoreStyleLoaded=false;
  const lostLayers=new Set<string>();
  const handleLoad=()=>{if(!active||recovering)return;setMapError(null);setLoaded(true);statusRef.current?.('ready')},handleClick=(event:maplibregl.MapMouseEvent)=>onClick?.(event.lngLat.lat,event.lngLat.lng);
  const handleContextLost=(event:maplibregl.MapContextEvent)=>{
   if(!active)return;
   event.originalEvent.preventDefault();
   if(!recovering)retryCamera.current=readMapCamera(map);
   for(const id of orderedLayers.get(map)?.keys()??[])lostLayers.add(id);
   recovering=true;restored=false;restoreStyleLoaded=false;setLoaded(false);setMapError('WebGL-Kontext verloren');statusRef.current?.('error');
  };
  const handleContextRestored=()=>{if(active&&recovering){restored=true;statusRef.current?.('loading');completeRestore()}};
  const completeRestore=()=>{
   if(!active||!recovering||!restored||!restoreStyleLoaded)return;
   restored=false;restoreStyleLoaded=false;
   try{
    // MapLibre snapshots before the loss notification. React cleanup cannot
    // remove those copies from a destroyed style. Retire only our old layers
    // and now-unreferenced sources before their effects recreate them.
    const sources=new Set<string>();
    for(const id of lostLayers){const layer=map.getLayer(id);if(layer&&'source' in layer&&typeof layer.source==='string')sources.add(layer.source);if(layer)map.removeLayer(id)}
    for(const id of sources)if(map.getSource(id)&&!map.getStyle().layers.some(layer=>'source' in layer&&layer.source===id))map.removeSource(id);
    lostLayers.clear();recovering=false;
    // Also remount when React batches loss/restore into one loaded=true commit.
    setStyleRevision(value=>value+1);handleLoad();
   }catch(error){setMapError(error instanceof Error?error.message:'Karte konnte nicht wiederhergestellt werden');statusRef.current?.('error')}
  };
  // Either event may arrive first. Only the pair since the last loss can
  // retire snapshot copies and remount this map's React layers exactly once.
  const handleStyleLoad=()=>{if(active&&recovering){restoreStyleLoaded=true;completeRestore()}};
  const handleGpuError=(event:maplibregl.ErrorEvent)=>{const failure=event.error;if(failure&&/GPUInitializationError|WebGL context lost|WebGL is not supported|Failed to create WebGL/i.test(String(failure)+': '+String(failure.message))){setLoaded(false);setMapError(failure.message);statusRef.current?.('error')}};
  map.on('load',handleLoad);map.on('error',handleGpuError);map.on('webglcontextlost',handleContextLost);map.on('webglcontextrestored',handleContextRestored);map.on('style.load',handleStyleLoad);if(onClick)map.on('click',handleClick);if(onZoomStart)map.on('zoomstart',onZoomStart);if(onZoomEnd)map.on('zoomend',onZoomEnd);if(onMoveEnd)map.on('moveend',onMoveEnd);
  // MapLibre owns the throttled container ResizeObserver (trackResize defaults
  // to true), including CSS hide/show. map.remove() disconnects it.
  return()=>{active=false;window.clearTimeout(foldCredits);map.off('load',handleLoad);map.off('webglcontextlost',handleContextLost);map.off('webglcontextrestored',handleContextRestored);map.off('style.load',handleStyleLoad);map.off('error',handleGpuError);setLoaded(false);mapRef.current=null;map.remove()};
  }catch(error){try{mapRef.current?.remove()}catch{}container.replaceChildren();mapRef.current=null;setLoaded(false);setMapError(error instanceof Error?error.message:'Karte konnte nicht gestartet werden');statusRef.current?.('error')}
 },[attempt,released]);
 // Child centering/bounds effects also run on a new map. Replay the explicit
 // user's retry camera after those mount effects, once; later navigation wins.
 useEffect(()=>{const map=mapRef.current,camera=retryCamera.current;if(!loaded||!map||!camera)return;retryCamera.current=null;map.jumpTo(camera)},[loaded,styleRevision]);
 useEffect(()=>{retryCamera.current=null;const map=mapRef.current;if(!map)return;const current=map.getCenter();if(Math.abs(current.lat-center[0])>.00005||Math.abs(current.lng-center[1])>.00005)map.jumpTo({center:[center[1],center[0]]})},[center[0],center[1]]);
 useEffect(()=>{const map=mapRef.current;if(!map)return;if(scrollZoom)map.scrollZoom.enable();else map.scrollZoom.disable()},[scrollZoom]);
 const value=useMemo(()=>({map:mapRef.current,loaded}),[loaded]);
 return <MapContext.Provider value={value}><div ref={containerRef} className={className}>{mapError&&<div className="map-availability-error" role="status"><strong>Interaktive Karte nicht verfügbar</strong><p>{/(?:context.*lost|kontext.*verloren)/i.test(mapError)?"Die Grafikverbindung wurde unterbrochen. Starten Sie die Karte erneut.":/WebGL is not supported/i.test(mapError)?"Dieser Browser stellt die benötigte Grafikunterstützung nicht bereit.":"Die Karte konnte auf diesem Gerät nicht gestartet werden."} Die übrigen MID-Ansichten bleiben verfügbar.</p><button type="button" onClick={()=>{retryCamera.current=readMapCamera(mapRef.current);setMapError(null);setAttempt(value=>value+1)}}>Karte erneut starten</button></div>}</div>{loaded?<Fragment key={styleRevision}>{children}</Fragment>:null}</MapContext.Provider>;
}

export function MapCenter({latitude,longitude,zoom,fly=false,revision=0}:{latitude:number;longitude:number;zoom?:number;fly?:boolean;revision?:number}){const map=useMidMap();useEffect(()=>{if(!map)return;const options={center:[longitude,latitude] as [number,number],...(zoom!==undefined?{zoom}:{})};if(fly)map.flyTo({...options,duration:650});else map.jumpTo(options)},[map,latitude,longitude,zoom,fly,revision]);return null}
export function MapFitBounds({south,west,north,east,maxZoom,padding=22}:{south:number;west:number;north:number;east:number;maxZoom?:number;padding?:number}){const map=useMidMap();useEffect(()=>{if(!map)return;map.fitBounds([[west,south],[east,north]],{padding,...(maxZoom!==undefined?{maxZoom}:{}),duration:0})},[map,south,west,north,east,maxZoom,padding]);return null}

function safeId(value:string){return value.replace(/[^a-zA-Z0-9_-]/g,'_')}
const orderedLayers=new WeakMap<MidMap,Map<string,number>>();
const scheduleLayerOrder=createMapLayerOrderScheduler<MidMap>();
function applyLayerOrder(map:MidMap){const registry=orderedLayers.get(map);if(!registry)return;const ordered=[...registry.entries()].filter(([id])=>Boolean(map.getLayer(id))).sort((a,b)=>a[1]-b[1]);for(const [id] of ordered){try{map.moveLayer(id)}catch{}}}
export function registerMapLayerOrder(map:MidMap,id:string,zIndex=0){let registry=orderedLayers.get(map);if(!registry){registry=new Map();orderedLayers.set(map,registry)}registry.set(id,zIndex);scheduleLayerOrder(map,()=>applyLayerOrder(map))}
export function unregisterMapLayerOrder(map:MidMap,id:string){const registry=orderedLayers.get(map);registry?.delete(id);if(registry&&!registry.size)orderedLayers.delete(map)}
export function wmsTileUrl(base:string,params:Record<string,string|number|boolean|undefined>){
 const [path,query='']=base.split('?'),search=new URLSearchParams(query),version=String(params.version??'1.1.1');
 search.set('service','WMS');search.set('request','GetMap');search.set('version',version);search.set('layers',String(params.layers??''));search.set('styles',String(params.styles??''));search.set('format',String(params.format??'image/png'));search.set('transparent',String(params.transparent??true));search.set('width','256');search.set('height','256');search.set(version.startsWith('1.3')?'crs':'srs','EPSG:3857');search.set('bbox','{bbox-epsg-3857}');
 for(const [key,value] of Object.entries(params)){if(value===undefined||['version','layers','styles','format','transparent','tiled'].includes(key))continue;search.set(key,value===true?'true':value===false?'false':String(value))}
 return `${path}?${search.toString().replace('%7Bbbox-epsg-3857%7D','{bbox-epsg-3857}')}`;
}

export type RasterTone={saturation?:number;contrast?:number;brightnessMin?:number;brightnessMax?:number;hueRotate?:number};
const clampRasterTone=(value:number,minimum:number,maximum:number)=>Math.max(minimum,Math.min(maximum,value));
export function RasterTileLayer({id,url,opacity=1,minZoom=0,maxZoom=22,tileSize=256,attribution,zIndex=0,tone,resampling='linear',readinessKey,onReady,onError}:{id:string;url:string;opacity?:number;minZoom?:number;maxZoom?:number;tileSize?:number;attribution?:string;zIndex?:number;tone?:RasterTone;resampling?:'linear'|'nearest';readinessKey?:string;onReady?:()=>void;onError?:(message?:string)=>void}){
 const callbacks=useRef({onReady,onError,readinessKey});callbacks.current={onReady,onError,readinessKey};
 const replayReady=useRef<(()=>void)|null>(null);
 const map=useMidMap(),sourceId=`${safeId(id)}-source`,layerId=`${safeId(id)}-layer`;
 const retryState=useRef({url:'',attempts:0}),[retryRevision,setRetryRevision]=useState(0);
 useEffect(()=>{
  if(!map||!url)return;
  if(retryState.current.url!==url)retryState.current={url,attempts:0};
  let active=true,ready=false,failed=false,retryTimer=0,watchdog=0,startedAt=Date.now(),readyKey:string|undefined;
  const scheduleRetry=(message:string)=>{
   if(!active||failed)return;
   failed=true;callbacks.current.onError?.(message);
   const delay=rasterTileRetryDelayMs(retryState.current.attempts);
   if(delay===null)return;
   retryState.current.attempts+=1;
   retryTimer=window.setTimeout(()=>{if(active)setRetryRevision(value=>value+1)},delay);
  };
  const errorHandler=(event:maplibregl.ErrorEvent)=>{
   const source=(event as unknown as {sourceId?:string}).sourceId;
   if(source===sourceId)scheduleRetry(event.error?.message||'Kartenkachel konnte nicht geladen werden.');
  };
  const idleHandler=()=>{
   if(!active||(ready&&readyKey===callbacks.current.readinessKey)||failed||!map.getLayer(layerId)||!map.isSourceLoaded(sourceId))return;
   ready=true;readyKey=callbacks.current.readinessKey;retryState.current.attempts=0;
   window.clearTimeout(watchdog);callbacks.current.onReady?.();
  };
  // A new consumer context may reuse this same verified source instance.
  // Replay its acknowledgement without rebuilding tiles or the retained frame.
  replayReady.current=idleHandler;
  const resume=()=>{
   if(document.visibilityState!=='visible'||!active)return;
   idleHandler();
   // Suspended tabs may skip the watchdog entirely; recover after foregrounding.
   if(!ready&&!failed&&Date.now()-startedAt>=20_000)scheduleRetry('Kartenkachel wurde nach Rückkehr zur App nicht geladen.');
  };
  try{
   if(map.getLayer(layerId))map.removeLayer(layerId);
   if(map.getSource(sourceId))map.removeSource(sourceId);
   // Retry only changes the HTTP cache key, never a meteorological validity time.
   const retryUrl=retryRevision&&retryState.current.attempts?url+(url.includes('?')?'&':'?')+'_mid_tile_attempt='+retryRevision:url;
   map.addSource(sourceId,{type:'raster',tiles:[midTileUrl(retryUrl)],tileSize,minzoom:minZoom,maxzoom:maxZoom,attribution});
   map.addLayer({id:layerId,type:'raster',source:sourceId,paint:{'raster-opacity':Math.max(0,Math.min(1,opacity)),'raster-fade-duration':0,'raster-opacity-transition':{duration:350,delay:0},'raster-resampling':resampling,...(tone?.saturation!==undefined?{'raster-saturation':clampRasterTone(tone.saturation,-1,1)}:{}),...(tone?.contrast!==undefined?{'raster-contrast':clampRasterTone(tone.contrast,-1,1)}:{}),...(tone?.brightnessMin!==undefined?{'raster-brightness-min':clampRasterTone(tone.brightnessMin,0,1)}:{}),...(tone?.brightnessMax!==undefined?{'raster-brightness-max':clampRasterTone(tone.brightnessMax,0,1)}:{}),...(tone?.hueRotate!==undefined?{'raster-hue-rotate':clampRasterTone(tone.hueRotate,0,360)}:{})}});
   registerMapLayerOrder(map,layerId,zIndex);
   map.on('error',errorHandler);map.on('idle',idleHandler);map.on('sourcedata',idleHandler);
   document.addEventListener('visibilitychange',resume);window.addEventListener('focus',resume);
   watchdog=window.setTimeout(()=>{if(active&&!ready&&!failed&&document.visibilityState==='visible')scheduleRetry('Kartenkachel: Zeitüberschreitung nach 20 Sekunden.')},20_000);
   queueMicrotask(idleHandler);
  }catch(error){scheduleRetry(error instanceof Error?error.message:String(error))}
  return()=>{
   active=false;replayReady.current=null;window.clearTimeout(retryTimer);window.clearTimeout(watchdog);
   map.off('error',errorHandler);map.off('idle',idleHandler);map.off('sourcedata',idleHandler);
   document.removeEventListener('visibilitychange',resume);window.removeEventListener('focus',resume);
   unregisterMapLayerOrder(map,layerId);
   try{if(map.getLayer(layerId))map.removeLayer(layerId);if(map.getSource(sourceId))map.removeSource(sourceId)}catch{}
  };
 },[map,id,url,minZoom,maxZoom,tileSize,attribution,zIndex,resampling,tone?.saturation,tone?.contrast,tone?.brightnessMin,tone?.brightnessMax,tone?.hueRotate,retryRevision]);
 useEffect(()=>{replayReady.current?.()},[readinessKey]);
 useEffect(()=>{if(map?.getLayer(layerId))map.setPaintProperty(layerId,'raster-opacity',Math.max(0,Math.min(1,opacity)))},[map,layerId,opacity]);return null;
}
export function WmsTileLayer({id,baseUrl,params,opacity=1,attribution,zIndex=0,tone,resampling='linear',readinessKey,onReady,onError}:{id:string;baseUrl:string;params:Record<string,string|number|boolean|undefined>;opacity?:number;attribution?:string;zIndex?:number;tone?:RasterTone;resampling?:'linear'|'nearest';readinessKey?:string;onReady?:()=>void;onError?:(message?:string)=>void}){const url=useMemo(()=>wmsTileUrl(baseUrl,params),[baseUrl,JSON.stringify(params)]);return <RasterTileLayer id={id} url={url} opacity={opacity} attribution={attribution} zIndex={zIndex} tone={tone} resampling={resampling} readinessKey={readinessKey} onReady={onReady} onError={onError}/>}

export type MidGeoLayer={id:string;type:'line'|'fill'|'circle'|'symbol';minzoom?:number;maxzoom?:number;paint?:Record<string,unknown>;layout?:Record<string,unknown>;filter?:unknown};
export type MidVectorTileLayer={id:string;type:'line'|'fill'|'circle'|'symbol';sourceLayer:string;minzoom?:number;maxzoom?:number;paint?:Record<string,unknown>;layout?:Record<string,unknown>;filter?:unknown};
export function VectorTileLayers({id,url,layers,zIndex=0,glyphsUrl}:{id:string;url:string;layers:MidVectorTileLayer[];zIndex?:number;glyphsUrl?:string}){const map=useMidMap(),sourceId=`${safeId(id)}-source`;
 // Keep the source (and its pending TileJSON/tile requests) alive when only
 // reference-layer visibility or styling changes.
 useEffect(()=>{
  if(!map||!url)return;
  try{if(glyphsUrl&&map.getGlyphs()!==glyphsUrl)map.setGlyphs(glyphsUrl);if(!map.getSource(sourceId)){const template=/\{z\}.*\{x\}.*\{y\}/.test(url);if(template)map.addSource(sourceId,{type:'vector',tiles:[url],minzoom:0,maxzoom:14});else map.addSource(sourceId,{type:'vector',url})}}catch{}
  return()=>{try{for(const layer of map.getStyle()?.layers??[])if('source' in layer&&layer.source===sourceId){unregisterMapLayerOrder(map,layer.id);if(map.getLayer(layer.id))map.removeLayer(layer.id)}if(map.getSource(sourceId))map.removeSource(sourceId)}catch{}};
 },[map,sourceId,url,glyphsUrl]);
 useEffect(()=>{
  if(!map||!url)return;
  const layerIds=layers.map(spec=>`${safeId(id)}-${safeId(spec.id)}`);
  try{for(const spec of layers){const layerId=`${safeId(id)}-${safeId(spec.id)}`;if(map.getLayer(layerId))map.removeLayer(layerId);map.addLayer({id:layerId,type:spec.type,source:sourceId,'source-layer':spec.sourceLayer,...(spec.minzoom!==undefined?{minzoom:spec.minzoom}:{}),...(spec.maxzoom!==undefined?{maxzoom:spec.maxzoom}:{}),...(spec.paint?{paint:spec.paint as any}:{}),...(spec.layout?{layout:spec.layout as any}:{}),...(spec.filter?{filter:spec.filter as any}:{})} as maplibregl.AddLayerObject);registerMapLayerOrder(map,layerId,zIndex+layers.indexOf(spec)/1000)}}catch{}
  return()=>{try{layerIds.forEach(layerId=>{unregisterMapLayerOrder(map,layerId);if(map.getLayer(layerId))map.removeLayer(layerId)})}catch{}};
 },[map,id,sourceId,url,JSON.stringify(layers),zIndex,glyphsUrl]);return null}
/** Names the origin of a field MID draws itself; image sources carry no attribution of their own. */
export function MapSourceCredit({text}:{text:string}){
 return <GeoJsonLayers key={text} id="map-source-credit" data={NO_FEATURES} attribution={text} layers={CREDIT_LAYERS}/>;
}
const NO_FEATURES={type:'FeatureCollection',features:[]},CREDIT_LAYERS:MidGeoLayer[]=[{id:'anchor',type:'circle',paint:{'circle-opacity':0}} as MidGeoLayer];
export function GeoJsonLayers({id,data,layers,hoverProperty,attribution,zIndex=0}:{id:string;data:any;layers:MidGeoLayer[];hoverProperty?:string;attribution?:string;zIndex?:number}){
 const map=useMidMap(),sourceId=`${safeId(id)}-source`;
 useEffect(()=>{
  if(!map)return;
  const layerIds=layers.map(spec=>`${safeId(id)}-${safeId(spec.id)}`);
  const popup=hoverProperty?new maplibregl.Popup({closeButton:true,closeOnClick:false,offset:8,maxWidth:'320px',className:'mid-themed-popup'}):null;
  const handlers:Array<{layerId:string;move:(event:maplibregl.MapLayerMouseEvent)=>void;leave:()=>void;click:(event:maplibregl.MapLayerMouseEvent)=>void}>=[];
  let pinned=false;
  const onPopupClose=()=>{pinned=false};
  popup?.on('close',onPopupClose);
  try{
   if(!map.getSource(sourceId))map.addSource(sourceId,{type:'geojson',data,...(attribution?{attribution}:{})});
   else(map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(data);
   for(const spec of layers){
    const layerId=`${safeId(id)}-${safeId(spec.id)}`;
    if(map.getLayer(layerId))map.removeLayer(layerId);
    map.addLayer({id:layerId,type:spec.type,source:sourceId,...(spec.minzoom!==undefined?{minzoom:spec.minzoom}:{}),...(spec.maxzoom!==undefined?{maxzoom:spec.maxzoom}:{}),...(spec.paint?{paint:spec.paint as any}:{}),...(spec.layout?{layout:spec.layout as any}:{}),...(spec.filter?{filter:spec.filter as any}:{})} as maplibregl.AddLayerObject);
    registerMapLayerOrder(map,layerId,zIndex+layers.indexOf(spec)/1000);
    if(!popup)continue;
    const show=(event:maplibregl.MapLayerMouseEvent)=>{
     const value=event.features?.[0]?.properties?.[hoverProperty!];
     if(value===undefined||value===null)return;
     popup.setLngLat(event.lngLat).setHTML(String(value)).addTo(map);
    };
    const move=(event:maplibregl.MapLayerMouseEvent)=>{if(pinned)return;map.getCanvas().style.cursor='pointer';show(event)};
    const leave=()=>{map.getCanvas().style.cursor='';if(!pinned)popup.remove()};
    const click=(event:maplibregl.MapLayerMouseEvent)=>{show(event);pinned=popup.isOpen()};
    map.on('mousemove',layerId,move);
    map.on('mouseleave',layerId,leave);
    map.on('click',layerId,click);
    handlers.push({layerId,move,leave,click});
   }
  }catch{}
  return()=>{
   popup?.off('close',onPopupClose);
   popup?.remove();
   for(const {layerId,move,leave,click} of handlers){
    map.off('mousemove',layerId,move);
    map.off('mouseleave',layerId,leave);
    map.off('click',layerId,click);
   }
   try{
    for(const layerId of layerIds){unregisterMapLayerOrder(map,layerId);if(map.getLayer(layerId))map.removeLayer(layerId)}
    if(map.getSource(sourceId))map.removeSource(sourceId);
   }catch{}
  };
 },[map,id,sourceId,data,JSON.stringify(layers),hoverProperty,zIndex]);
 return null;
}

export function HtmlMarker({latitude,longitude,html,className='',anchor='bottom',offset=[0,0],popupHtml,onClick,zIndex}:{latitude:number;longitude:number;html:string;className?:string;anchor?:maplibregl.PositionAnchor;offset?:[number,number];popupHtml?:string;onClick?:()=>void;zIndex?:number}){const map=useMidMap();useEffect(()=>{if(!map)return;const el=document.createElement('div');el.className=className;el.innerHTML=html;
 // Native buttons synthesize one click for Enter/Space. Prevent the same
 // keypress from also reaching MapLibre's marker popup handler and toggling twice.
 const buttons=el.querySelectorAll('button');
 const nativeButtonKeypress=(event:KeyboardEvent)=>{if(popupHtml&&(event.code==='Enter'||event.code==='Space'))event.stopPropagation()};
 for(const button of buttons)button.addEventListener('keypress',nativeButtonKeypress);
 if(zIndex!==undefined)el.style.zIndex=String(zIndex);if(onClick)el.addEventListener('click',onClick);const marker=new maplibregl.Marker({element:el,anchor,offset}).setLngLat([longitude,latitude]);if(popupHtml)marker.setPopup(new maplibregl.Popup({offset:12,maxWidth:'330px',className:'mid-themed-popup'}).setHTML(popupHtml));marker.addTo(map);
 const nativeButtonClick=(event:MouseEvent)=>{if(popupHtml&&event.detail===0&&event.target instanceof Element&&event.target.closest('button')){event.stopPropagation();marker.togglePopup()}};
 el.addEventListener('click',nativeButtonClick);
 return()=>{el.removeEventListener('click',nativeButtonClick);for(const button of buttons)button.removeEventListener('keypress',nativeButtonKeypress);if(onClick)el.removeEventListener('click',onClick);marker.remove()}},[map,latitude,longitude,html,className,anchor,offset[0],offset[1],popupHtml,onClick,zIndex]);return null}

export function CanvasOverlay({id,opacity=1,zIndex=5,render,events=['moveend','zoomend','resize'] as const}:{id:string;opacity?:number;zIndex?:number;render:(map:MidMap,canvas:HTMLCanvasElement)=>void;events?:readonly ('moveend'|'zoomend'|'resize'|'render')[]}){
 const map=useMidMap(),canvasRef=useRef<HTMLCanvasElement|null>(null),renderRef=useRef(render),opacityRef=useRef(opacity);renderRef.current=render;opacityRef.current=opacity;
 useEffect(()=>{if(!map)return;
  const canvas=document.createElement('canvas');canvasRef.current=canvas;
  canvas.className=`mid-maplibre-canvas ${safeId(id)}`;
  Object.assign(canvas.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:String(zIndex),opacity:String(opacityRef.current)});
  map.getCanvasContainer().appendChild(canvas);
  // Hidden-tab MapLibre events must not queue cosmetic redraw work.
  // Upon return, redraw the latest in-memory overlay exactly once.
  const scheduler=createMapCanvasRedrawScheduler(
   ()=>renderRef.current(map,canvas),
   callback=>requestAnimationFrame(callback),
   handle=>cancelAnimationFrame(handle),
   ()=>document.visibilityState==='visible'
  );
  const redraw=()=>scheduler.request();
  const onVisibility=()=>scheduler.visibilityChange(document.visibilityState==='visible');
  for(const event of events)map.on(event,redraw);
  document.addEventListener('visibilitychange',onVisibility);
  return()=>{
   document.removeEventListener('visibilitychange',onVisibility);
   scheduler.dispose();
   for(const event of events)map.off(event,redraw);
   canvas.remove();canvasRef.current=null
  };
 },[map,id,zIndex,events.join('|')]);
 useEffect(()=>{const canvas=canvasRef.current;if(!map||!canvas)return;
  // Data/prop refreshes also reach this effect while the tab is hidden.
  // The visibility scheduler above will paint renderRef.current on return;
  // avoid a redundant background draw or a stale meteorological canvas.
  if(document.visibilityState!=='visible'){
   canvas.style.transition='none';
   canvas.style.opacity=String(Math.max(0,Math.min(1,opacityRef.current)));
   return;
  }
  // A cosmetic fade must not clone a multi-megapixel canvas on mobile,
  // during backgrounding or for users who request reduced motion.
  const saveData=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData===true;
  // MapLibre has an actual device-pixel backing store. An untouched overlay
  // starts at the HTML default 300x150 and would understate retina-map cost.
  const backing=mapCanvasCrossfadeBackingSize(canvas,map.getCanvas());
  const animate=shouldCrossfadeMapCanvas({
   width:backing?.width??0,height:backing?.height??0,
   visible:document.visibilityState==='visible',
   reducedMotion:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true,
   saveData
  });
  if(!animate){
   render(map,canvas);
   canvas.style.transition='none';
   canvas.style.opacity=String(Math.max(0,Math.min(1,opacityRef.current)));
   return;
  }
  const old=document.createElement('canvas');old.width=canvas.width;old.height=canvas.height;
  old.style.cssText=canvas.style.cssText;old.getContext('2d')?.drawImage(canvas,0,0);
  canvas.before(old);
  let raf=0,timer=0,settled=false;
  // Hidden tabs may throttle RAF while allowing cleanup timers to advance.
  // Complete an already painted frame atomically: no transparent flash on return.
  function finishFade(){
   if(settled)return;
   settled=true;
   document.removeEventListener('visibilitychange',onVisibility);
   cancelAnimationFrame(raf);window.clearTimeout(timer);old.remove();
   // TypeScript must re-check this captured DOM ref inside the delayed
   // callback; React's outer effect guard does not narrow future closures.
   if(canvas){
    canvas.style.transition='none';
    canvas.style.opacity=String(Math.max(0,Math.min(1,opacityRef.current)));
   }
  }
  function onVisibility(){if(document.visibilityState!=='visible')finishFade()}
  // Rendering or scheduling can fail after the previous image is inserted.
  // Always dispose that temporary image and restore the canvas before rethrow.
  withCanvasFadeRollback(()=>{
   render(map,canvas);canvas.style.transition='none';canvas.style.opacity='0';
   raf=requestAnimationFrame(()=>{
    if(settled)return;
    canvas.style.transition='opacity 350ms linear';old.style.transition='opacity 350ms linear';
    canvas.style.opacity=String(opacityRef.current);old.style.opacity='0';
   });
   timer=window.setTimeout(finishFade,380);
   document.addEventListener('visibilitychange',onVisibility);
   if(document.visibilityState!=='visible')finishFade();
  },()=>{
   // The failed renderer may have cleared/resized canvas: restore previous
   // actual pixels before finishFade destroys the only snapshot.
   try{restoreCanvasFromSnapshot(canvas,old)}finally{finishFade()}
  });
  return finishFade
 },[map,render]);
 useEffect(()=>{if(canvasRef.current)canvasRef.current.style.opacity=String(Math.max(0,Math.min(1,opacity)))},[opacity]);return null;
}

export function ImageQuadLayer({id,url,bounds,opacity=1,zIndex=0,resampling='linear',frameKey,onReady,onError}:{id:string;url:string;bounds:[[number,number],[number,number]];opacity?:number;zIndex?:number;resampling?:'linear'|'nearest';frameKey?:string;onReady?:()=>void;onError?:(message:string)=>void}){
 const map=useMidMap(),south=bounds[0][0],west=bounds[0][1],north=bounds[1][0],east=bounds[1][1],errorRef=useRef(onError),opacityRef=useRef(opacity),sequence=useRef(0),animation=useRef(0),fading=useRef(false),frames=useRef<{source:string;layer:string;weight:number}[]>([]);errorRef.current=onError;opacityRef.current=opacity;
 const remove=(frame:{source:string;layer:string})=>{if(!map)return;unregisterMapLayerOrder(map,frame.layer);try{if(map.getLayer(frame.layer))map.removeLayer(frame.layer);if(map.getSource(frame.source))map.removeSource(frame.source)}catch{}};
 useEffect(()=>()=>{cancelAnimationFrame(animation.current);fading.current=false;for(const frame of frames.current)remove(frame);frames.current=[]},[map,id]);
 useEffect(()=>{
  if(!map||!url)return;
  let active=true,failed=false,timer=0,watchdog=0,imageWatchdog=0;
  let staged:{source:string;layer:string}|null=null;
  let readiness:(()=>void)|null=null,sourceError:((event:maplibregl.ErrorEvent)=>void)|null=null;
  const generation=++sequence.current,image=new Image();
  // Capture this URL's ready callback; a newer selected term must not relabel an older fade.
  const onDisplayed=onReady;
  const releaseStaging=()=>{
   if(readiness){map.off('render',readiness);readiness=null}
   if(sourceError){map.off('error',sourceError);sourceError=null}
   window.clearTimeout(watchdog);
   if(staged){remove(staged);staged=null}
  };
  const fail=()=>{if(!active||failed)return;failed=true;window.clearTimeout(imageWatchdog);releaseStaging();errorRef.current?.('Das Kartenbild konnte nicht geladen werden. Der bisherige Stand bleibt sichtbar.')};
  const promote=()=>{
   if(!active||failed||!staged)return;
   const {source,layer}=staged;staged=null;
   if(readiness){map.off('render',readiness);readiness=null}
   if(sourceError){map.off('error',sourceError);sourceError=null}
   window.clearTimeout(watchdog);
   const previous=frames.current.at(-1),next={source,layer,weight:.001};
   frames.current=previous?[previous,next]:[next];
   const start=performance.now(),duration=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:350;
   fading.current=true;
   const abandonFade=()=>{
    const abandoned=abandonMissingQuadFade(fading,frames,remove);
    // Never attribute an obsolete frame failure to a newer selected term.
    if(abandoned.abandoned&&active)errorRef.current?.('Das Kartenbild konnte nicht angezeigt werden.');
   };
   const fade=(now:number)=>{
    try{
     // A style/GPU rebuild may remove the layer between paint frames.
     // Never leave fading.current latched: the next image would poll forever.
     if(!map.getLayer(layer)){abandonFade();return}
     const t=duration?Math.max(0,Math.min(1,(now-start)/duration)):1;
     next.weight=t;map.setPaintProperty(layer,'raster-opacity',t*opacityRef.current);
     if(previous&&map.getLayer(previous.layer)){previous.weight=1-t;map.setPaintProperty(previous.layer,'raster-opacity',(1-t)*opacityRef.current)}
     if(t<1){animation.current=requestAnimationFrame(fade);return}
     if(previous)remove(previous);frames.current=[next];fading.current=false;
    }catch{
     // A lost renderer/style is NOT evidence of missing radar or dry weather.
     // Do not call onReady or mark an original time as successfully painted.
     abandonFade();return;
    }
    // Consumer exceptions are not renderer failures; preserve their original propagation.
    onDisplayed?.();
   };
   animation.current=requestAnimationFrame(fade);
  };
  const install=()=>{
   if(!active||failed)return;
   // Wall time can pass while RAF is throttled. Wait for the actual prior
   // fade completion so its callback cannot overwrite a newer frame list.
   if(fading.current){timer=window.setTimeout(install,20);return;}
   const source=`${safeId(id)}-source-${generation}`,layer=`${safeId(id)}-layer-${generation}`;
   try{
    // The previous raster stays fully opaque while the successor is decoded,
    // uploaded and actually rendered. A loaded HTML image is not a ready GPU tile.
    map.addSource(source,{type:'image',coordinates:[[west,north],[east,north],[east,south],[west,south]]});
    (map.getSource(source) as maplibregl.ImageSource).updateImage({image});
    map.addLayer({id:layer,type:'raster',source,paint:{'raster-opacity':.001,'raster-fade-duration':0,'raster-resampling':resampling}});
    registerMapLayerOrder(map,layer,zIndex+.0001);
    staged={source,layer};
    // MapLibre fires render after its painter pass. Only then may an already
    // source-loaded image replace the old frame; the 0.1% staging paint
    // makes the first texture upload eligible without showing an empty layer.
    readiness=()=>{if(active&&staged&&map.getLayer(layer)&&map.isSourceLoaded(source))promote()};
    sourceError=(event)=>{if((event as unknown as {sourceId?:string}).sourceId===source)fail()};
    map.on('render',readiness);map.on('error',sourceError);
    watchdog=window.setTimeout(fail,15000);
    map.triggerRepaint();
   }catch{releaseStaging();remove({source,layer});fail()}
  };
  // Bound the network/decode phase as well as GPU staging. A late image
  // after timeout must never acknowledge a frame that was already rejected.
  image.onload=()=>{window.clearTimeout(imageWatchdog);if(active&&!failed)install()};
  // Native Apps laden Radar und Satellit von einer fremden Adresse. Ohne CORS-Anforderung lehnt WebGL das Bild ab.
  if(/^https?:/i.test(url))image.crossOrigin='anonymous';
  image.onerror=fail;imageWatchdog=window.setTimeout(fail,15000);image.src=url;
  return()=>{active=false;window.clearTimeout(timer);window.clearTimeout(imageWatchdog);image.onload=null;image.onerror=null;releaseStaging();if(!frames.current.some(frame=>frame.source===`${safeId(id)}-source-${generation}`))image.removeAttribute('src')};
 },[map,id,url,frameKey,south,west,north,east,zIndex,resampling]);
 useEffect(()=>{for(const frame of frames.current)if(map?.getLayer(frame.layer))map.setPaintProperty(frame.layer,'raster-opacity',frame.weight*Math.max(0,Math.min(1,opacity)))},[map,opacity]);return null;
}
