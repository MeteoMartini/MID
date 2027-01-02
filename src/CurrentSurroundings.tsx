import {useDarkTheme} from './useDarkTheme';
import {Fragment,Suspense,lazy,useCallback,useEffect,useId,useMemo,useRef,useState} from 'react';
import {compositeWmsProxy,loadCompositeTimes,loadOperaRaster,openFreeMapVectorTileProxy,openFreeMapGlyphProxy,type CompositeProductTimes,type WmsProvider} from './CompositeData';
import {formatWeatherValue} from "./weatherValueFormat";
import {ecmwfTemperatureColor} from "./temperatureTone";
import {useSurroundingsCloudImage,type SurroundingsCloudImage} from "./currentSurroundingsCloudImage";
import {heldSatelliteFrame} from './CompositeTimeline';
import {radarOriginalForStep,sourceOriginalTimes,surroundingsRadarTarget,selectVerifiedSurroundingsRadarFrame,selectVerifiedSurroundingsOperaFrame,SURROUNDINGS_RADAR_MIN_STEP,SURROUNDINGS_RADAR_MAX_STEP} from './surroundingsRadarTimeline';
import {useDisplayPreference,displayBoolean,displayChoice} from './useDisplayPreference';
import {PRECIPITATION_TYPE_COLORS,radarDbzColor,RADAR_NO_DATA_RGBA} from './radarColorTables';
import {loadModelMapGeography,type ModelMapGeography} from './modelMapGeography';
import {browserExternalWeatherFallbackAllowed} from './workerClient';
import {MidMapLibre,ImageQuadLayer,HtmlMarker,MapFitBounds,useMidMap} from './MapLibreCore';
import {VectorReferenceLayer} from './MapLibreLegacyCompat';
import UnifiedVectorBasemap from './UnifiedVectorBasemap';
import {compositeReferenceLayers} from './mapReferenceLayers';
import {chooseSurroundingsCities,citiesFromMapFeatures,type SurroundingsCityCandidate} from './surroundingsCitySelection';
import {loadSurroundingsTemperatures} from './currentSurroundingsTemperature';
import {currentSurroundingsTemperature,type SurroundingsTemperatureRequest} from './surroundingsTemperatureDisplay';
import {observeSurroundingsVisibleClock} from './surroundingsVisibleClock';
import {surroundingsRasterExtent,type SurroundingsRasterExtent} from './surroundingsRasterExtent';
import {useHeldMapFrame,type HeldMapFrame} from './heldMapFrame';
import {readUnifiedMapSettings} from './unifiedMapCatalog';
import type {MapRendererStatus} from './mapRendererReadiness';
import type {DwdPrecipitationTypeState} from './DwdPrecipitationTypeOverlay';
import './CurrentSurroundings.css';

const LazyDwdPrecipitationTypeOverlay=lazy(()=>import('./DwdPrecipitationTypeOverlay'));
const LazyDwdPrecipitationTypeNote=lazy(()=>import('./DwdPrecipitationTypeOverlay').then(module=>({default:module.DwdPrecipitationTypeNote})));

export type SurroundingsBounds={west:number;south:number;east:number;north:number};

type Props={lat:number;lon:number;name:string;timezone:string;temperature:number;temperatureTime:string;onOpen:(time:number|undefined,bounds:SurroundingsBounds)=>void};
const rvLayer='dwd:Radar_rv_product_1x1km_ger';
// Mirror UnifiedVectorBasemap's proxied, consent-gated vector source policy.
const DIRECT_VECTOR_TILES='https://tiles.openfreemap.org/planet/latest/{z}/{x}/{y}.pbf';
const DIRECT_VECTOR_GLYPHS='https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
const surroundingReference={countries:true,regions:true,cities:true,water:true,roads:true};
function mapSafe(value:string){return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c))}
function MapCityInventory({onChange}:{onChange:(values:SurroundingsCityCandidate[])=>void}){
 const map=useMidMap();
 useEffect(()=>{if(!map)return;
  const collect=()=>{try{if(!map.getSource('unified-vector-base-source'))return;const cities=citiesFromMapFeatures(map.querySourceFeatures('unified-vector-base-source',{sourceLayer:'place'}));if(cities.length)onChange(cities)}catch{/* Never fabricate geographic inventory. */}};
  // Re-evaluate once tiles settle; sourcedata fires per tile and would trigger redundant model requests.
  map.on('idle',collect);collect();
  return()=>{map.off('idle',collect)};
 },[map,onChange]);
 return null;
}

function imageUrl(provider:WmsProvider,layer:string,time:number,extent:SurroundingsRasterExtent){
 const proxy=compositeWmsProxy(provider);
 if(!proxy)return '';
 const url=new URL(proxy,window.location.href);
 const parameters={service:'WMS',request:'GetMap',version:'1.1.1',srs:'EPSG:3857',layers:layer,format:'image/png',transparent:'true',bbox:extent.bbox,width:String(extent.width),height:String(extent.height),time:new Date(time).toISOString()};
 for(const [key,value] of Object.entries(parameters))url.searchParams.set(key,value);
 return url.href;
}

export function CurrentSurroundingsEntry({location,current,timezone,onOpen}:{
 location:{latitude:number;longitude:number;name:string};
 current:{temperature_2m?:unknown;time?:unknown};
 timezone:string;
 onOpen:(request:{lat:number;lon:number;time?:number;bounds:SurroundingsBounds;id:number})=>void;
}){
 const {latitude:lat,longitude:lon,name}=location;
 return <CurrentSurroundings key={`${lat}:${lon}`} lat={lat} lon={lon} name={name} timezone={timezone}
  temperature={typeof current.temperature_2m==='number'?current.temperature_2m:NaN}
  temperatureTime={String(current.time??'')} onOpen={(time,bounds)=>onOpen({lat,lon,time,bounds,id:Date.now()})}/>;
}

export default function CurrentSurroundings(props:Props){
 const {lat,lon,name,timezone,temperature,temperatureTime,onOpen}=props;
 const heading=useId();
 const [mode,setMode]=useDisplayPreference('CurrentSurroundings.mode','cloud',displayChoice('cloud','radar'));
 const [radarStep,setRadarStep]=useState(0);
 const [requestedCloudTime,setRequestedCloudTime]=useState<number>();
 const [catalog,setCatalog]=useState<CompositeProductTimes>();
 const [failed,setFailed]=useState(false);
 const [radarRetry,setRadarRetry]=useState(0);
 const [radarPaint,setRadarPaint]=useState<string>();
 const [satellitePaint,setSatellitePaint]=useState<string>();
 const [loaded,setLoaded]=useState<{url:string;time:number;kind:'Beobachtung'|'Nowcast'}>();
 const [now,setNow]=useState(Date.now);
 const cloudForecast=useSurroundingsCloudImage(mode==='cloud',lat,lon,now,requestedCloudTime);
 const cloudTarget=cloudForecast.target??NaN;
 const cloudStep=Math.max(0,cloudForecast.times.indexOf(cloudTarget));
 // Only an acknowledged image may expose its validity or matching temperature.
 const [rendererStatus,setRendererStatus]=useState<MapRendererStatus>('loading');
 const [cloudPaintRetry,setCloudPaintRetry]=useState(0);
 const [cloudPaint,setCloudPaint]=useState<{image:SurroundingsCloudImage;status:'ready'|'error'}>();
 const cloudImageRef=useRef(cloudForecast.image);cloudImageRef.current=cloudForecast.image;
 const cloudPaintStatus=cloudPaint&&cloudPaint.image===cloudForecast.image?cloudPaint.status:undefined;
 useEffect(()=>{if(!cloudForecast.image)setCloudPaint(undefined)},[cloudForecast.image]);
 const cloudLayer=useHeldMapFrame(useMemo<HeldMapFrame|undefined>(()=>mode==='cloud'&&cloudForecast.image&&cloudPaintStatus!=='error'?{
  key:JSON.stringify([cloudForecast.image.model,cloudForecast.image.run,cloudForecast.image.validTime,'pseudo']),url:cloudForecast.image.url,
  bounds:cloudForecast.image.bounds,time:Date.parse(cloudForecast.image.validTime),label:cloudForecast.image.model,modelId:cloudForecast.image.modelId,run:cloudForecast.image.run
 }:undefined,[mode,cloudForecast.image,cloudPaintStatus]),mode==='cloud'&&cloudForecast.loading,now);
 // Same PseudoSat appearance as the main map, including the opacity chosen there.
 const [pseudoOpacity]=useState(()=>readUnifiedMapSettings().opacity/100);
 const cloudDisplayTime=rendererStatus==='ready'&&cloudForecast.image&&cloudPaintStatus==='ready'?Date.parse(cloudForecast.image.validTime):undefined;
 const cloudRelativeMinutes=cloudDisplayTime===undefined?undefined:Math.round((cloudDisplayTime-now)/60000);
 const cloudRelativeLabel=cloudRelativeMinutes===undefined?'':cloudRelativeMinutes<0?'vor '+Math.abs(cloudRelativeMinutes)+' min':cloudRelativeMinutes>0?'in '+cloudRelativeMinutes+' min':'Jetzt';
 const [opera,setOpera]=useState<{url:string;time:number;requestKey:string}>();
 const [operaGaps,setOperaGaps]=useState('');
 const [operaFinished,setOperaFinished]=useState(false);
 // A decoded DWD image without any echo around the place: neither a failure nor proof of dry weather.
 const [echoFree,setEchoFree]=useState('');
 const [imageError,setImageError]=useState('');
 const [cloudError,setCloudError]=useState('');
 const [showPhase,setShowPhase]=useDisplayPreference('CurrentSurroundings.precipitationType',false,displayBoolean);
 const [dwdPhaseState,setDwdPhaseState]=useState<DwdPrecipitationTypeState>({status:'loading',shown:[]});
 const [phaseImage,setPhaseImage]=useState<{url?:string;time:number;requestKey:string}>();
 const [phaseLoading,setPhaseLoading]=useState(false);
 const [mapCities,setMapCities]=useState<SurroundingsCityCandidate[]>([]);
 const [mapViewport,setMapViewport]=useState<{width:number;height:number}|null>(null);
 const mapFigureRef=useRef<HTMLElement|null>(null);
 const darkMap=useDarkTheme();
 useEffect(()=>{
  const element=mapFigureRef.current;
  if(!element)return;
  const measure=()=>{
   const width=Math.round(element.clientWidth),height=Math.round(element.clientHeight);
   if(width<1||height<1)return;
   setMapViewport(previous=>previous&&Math.abs(previous.width-width)<3&&Math.abs(previous.height-height)<3?previous:{width,height});
  };
  measure();
  // The extent identifies image requests: follow a finished resize, not every step of it.
  let timer=0;
  const update=()=>{window.clearTimeout(timer);timer=window.setTimeout(measure,160)};
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(update):null;
  observer?.observe(element);
  window.addEventListener('resize',update);
  return()=>{window.clearTimeout(timer);observer?.disconnect();window.removeEventListener('resize',update)};
 },[]);
 useEffect(()=>{
  if(mode!=='radar')return;
  const controller=new AbortController();
  let loading=false;
  const refresh=()=>{
   if(loading||document.visibilityState==='hidden')return;
   loading=true;
   void loadCompositeTimes(lat,lon,controller.signal).then(data=>{
    if(!controller.signal.aborted){setCatalog(data);setFailed(false)}
   }).catch(()=>{if(!controller.signal.aborted)setFailed(true)}).finally(()=>{loading=false});
  };
  refresh();
  const timer=window.setInterval(refresh,5*60000);
  document.addEventListener('visibilitychange',refresh);
  return ()=>{
   controller.abort();
   window.clearInterval(timer);
   document.removeEventListener('visibilitychange',refresh);
  };
 },[lat,lon,mode,radarRetry]);
 // Clock drives target-time labels only while the document is visible.
 // Foreground resume reads actual wall time immediately; no synthetic source frame.
 useEffect(()=>observeSurroundingsVisibleClock(document,setNow),[]);
 // Same admission bounds as the DWD RV point service. An empty WMS image
 // inside these bounds still needs the independent OPERA check.
 const dwdArea=lat>=47&&lat<=55.3&&lon>=5.4&&lon<=15.7;
 const radarTarget=surroundingsRadarTarget(now,radarStep);
 const radarOriginal=radarOriginalForStep(catalog,now,radarStep,dwdArea);
 const target=radarOriginal?.time;
 const radarAtNow=radarStep===0;
 const west=Math.max(-180,Math.min(177.2,lon-1.4)),south=Math.max(-85,Math.min(83.7,lat-.65));
 const east=west+2.8,north=south+1.3;
 const extent=useMemo(()=>surroundingsRasterExtent({west,south,east,north},mapViewport),[west,south,east,north,mapViewport]);
 // Request identity includes the exact selected location and the visible raster extent.
 const operaRequestKey=JSON.stringify([lat,lon,extent?.bbox,extent?.width,extent?.height]);
 const [geography,setGeography]=useState<ModelMapGeography>();
 useEffect(()=>{
  let active=true;
  void loadModelMapGeography().then(value=>{if(active)setGeography(value)}).catch(()=>{});
  return ()=>{active=false};
 },[]);
 // Coordinates come from actual named settlements, not screen-grid reference points.
 const nearbyCities=useMemo(()=>mapViewport?chooseSurroundingsCities([
  ...mapCities,...(geography?.places??[]).map(place=>({name:place.name,lat:place.lat,lon:place.lon,population:place.population,rank:place.minZoom,origin:'natural-earth' as const}))
 ],{lat,lon},{west,south,east,north},4,mapViewport):[],[mapCities,geography,lat,lon,west,south,east,north,mapViewport]);
 const imageBounds=useMemo(()=>extent&&[[extent.bounds.south,extent.bounds.west],[extent.bounds.north,extent.bounds.east]] as [[number,number],[number,number]],[extent]);
 const mapReferences=useMemo(()=>compositeReferenceLayers(.93,surroundingReference),[darkMap]);
 const directVectorAllowed=browserExternalWeatherFallbackAllowed();
 const referenceTileUrl=openFreeMapVectorTileProxy()||(directVectorAllowed?DIRECT_VECTOR_TILES:'');
 const referenceGlyphsUrl=openFreeMapGlyphProxy()||(directVectorAllowed?DIRECT_VECTOR_GLYPHS:'');
 const updateMapCities=useCallback((next:SurroundingsCityCandidate[])=>setMapCities(previous=>{
  const signature=(places:SurroundingsCityCandidate[])=>places.map(p=>`${p.name}:${p.lat.toFixed(3)}:${p.lon.toFixed(3)}`).sort().join('|');
  return signature(previous)===signature(next)?previous:next;
 }),[]);
 useEffect(()=>{setImageError('');setCloudError('');setRadarPaint(undefined);setSatellitePaint(undefined)},[radarRetry]);
 const radar=mode!=='radar'||target===undefined||!extent?'':imageUrl('dwd',rvLayer,target,extent);
 const satellite=catalog?.satelliteRgbProduct??catalog?.satelliteIrProduct;
 const satelliteFrame=heldSatelliteFrame(sourceOriginalTimes(satellite?.times).map(time=>({time:time/1000})),radarTarget/1000,now/1000);
 const satelliteTime=satelliteFrame&&satelliteFrame.time*1000;
 const clouds=mode==='radar'&&satellite&&satelliteTime!==undefined&&extent?imageUrl(satellite.provider,satellite.layer,satelliteTime,extent):'';
 // Reuse the same IANA-zone formatters while the surroundings map rerenders.
 // Original timestamps and DST behavior remain unchanged; formatting is presentation only.
 const clockFormat=useMemo(()=>new Intl.DateTimeFormat('de-DE',{hour:'2-digit',minute:'2-digit',timeZone:timezone}),[timezone]);
 const datedClockFormat=useMemo(()=>new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:timezone}),[timezone]);
 const clock=(time:number)=>clockFormat.format(time);
 const datedClock=(time:number)=>datedClockFormat.format(time);
 const cloudPendingText=Number.isFinite(cloudTarget)?`${datedClock(cloudTarget)} Uhr · ${cloudPaintStatus==='error'?'Kartenbild nicht darstellbar':cloudForecast.unavailable&&!cloudForecast.image?'Originaltermin nicht bestätigt':'Originaltermin wird geprüft …'}`:cloudForecast.loading?'Originaltermine werden geprüft …':'Keine verfügbaren Originaltermine bestätigt';
 useEffect(()=>{
  if(mode!=='radar'||!radar||target===undefined||!extent)return;
  const img=new Image();
 // Das sichtbare Radarbild geht den Hintergrundreihen vor.
 img.fetchPriority='high';
  let active=true;
  const deadline=window.setTimeout(()=>{if(active){active=false;setImageError(radar);img.removeAttribute('src')}},18000);
  img.crossOrigin='anonymous';
  img.onload=()=>{
   if(!active)return;
   window.clearTimeout(deadline);
   const canvas=document.createElement('canvas');
   canvas.width=img.naturalWidth;
   canvas.height=img.naturalHeight;
   const context=canvas.getContext('2d',{willReadFrequently:true});
   try{
    if(context&&canvas.width&&canvas.height){
     context.drawImage(img,0,0);
     const visible=(data:Uint8ClampedArray)=>data.some((value,index)=>index%4===3&&value>0);
     const echoes=visible(context.getImageData(0,0,canvas.width,canvas.height).data);
     if(echoes)setLoaded({url:radar,time:target,kind:radarOriginal!.kind});
     // Distant echoes must not vouch for the selected place: test the focus area only.
     const {left,top,right,bottom}=extent.focus,x=Math.floor(left*canvas.width),y=Math.floor(top*canvas.height);
     const focusWidth=Math.max(1,Math.ceil(right*canvas.width)-x),focusHeight=Math.max(1,Math.ceil(bottom*canvas.height)-y);
     setEchoFree(echoes&&visible(context.getImageData(x,y,focusWidth,focusHeight).data)?'':radar);
     return;
    }
   }catch{/* A frame with unreadable pixels cannot establish coverage. */}
   setImageError(radar);
  };
  img.onerror=()=>{if(active){window.clearTimeout(deadline);setImageError(radar)}};
  img.src=radar;
  return ()=>{active=false;window.clearTimeout(deadline);img.onload=null;img.onerror=null;img.removeAttribute('src')};
 },[radar,target,mode,radarOriginal?.kind,radarRetry,extent]);
 const needsOpera=mode==='radar'&&radarAtNow&&Boolean(extent)&&Boolean(showPhase&&(!dwdArea||dwdPhaseState.status==='error')||(catalog&&!radar)||failed||(radar&&(imageError===radar||echoFree===radar)));
 // biome-ignore lint/correctness/useExhaustiveDependencies: A refreshed composite catalog intentionally revalidates OPERA availability even when location/radar mode remain unchanged.
 useEffect(()=>{
  if(!needsOpera||!extent)return;
  const {bounds:visible,focus,latitudeAt,width,height}=extent;
  const controller=new AbortController();
  const deadline=window.setTimeout(()=>{if(!controller.signal.aborted){setOperaFinished(true);setPhaseLoading(false);controller.abort()}},18000);
  setOperaFinished(false);
  setPhaseImage(undefined);
  setPhaseLoading(showPhase);
  async function load(){
   const metadata=await loadOperaRaster(lat,lon,controller.signal);
   const reference=Date.now();
   const frame=metadata.frames.filter(item=>{
    const time=Date.parse(item.time);
    return time>=reference-45*60000&&time<=reference+90000;
   }).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))[0];
   if(!frame)return;
   const {loadOperaRasterData,createOperaRasterPointSampler}=await import('./OperaRasterSource');
   const raster=await loadOperaRasterData(frame.fileUrl,controller.signal);
   if(controller.signal.aborted)return;
   const canvas=document.createElement('canvas');
   canvas.width=width;canvas.height=height;
   const context=canvas.getContext('2d');
   if(!context)return;
   const samplePoint=createOperaRasterPointSampler(raster);
   const longitudeAt=(x:number)=>visible.west+x*(visible.east-visible.west)/canvas.width;
   const image=context.createImageData(canvas.width,canvas.height);
   const gapCanvas=document.createElement('canvas');gapCanvas.width=width;gapCanvas.height=height;
   const gapContext=gapCanvas.getContext('2d'),gapImage=gapContext?.createImageData(width,height);
   let covered=false,gaps=false;
   for(let y=0;y<canvas.height;y++){
    const row=(y+.5)/canvas.height,rowLatitude=latitudeAt(row),focusRow=row>=focus.top&&row<=focus.bottom;
    for(let x=0;x<canvas.width;x++){
     const point=samplePoint(rowLatitude,longitudeAt(x+.5)),column=(x+.5)/canvas.width;
     covered ||= point.covered&&focusRow&&column>=focus.left&&column<=focus.right;
     if(!point.covered){gaps=true;gapImage?.data.set(RADAR_NO_DATA_RGBA,(y*canvas.width+x)*4)}
     else if(point.dbz!==undefined)image.data.set(radarDbzColor(point.dbz),(y*canvas.width+x)*4);
    }
   }
   if(!covered)return;
   if(gaps&&gapContext&&gapImage)gapContext.putImageData(gapImage,0,0);
   context.putImageData(image,0,0);
   if(gaps)context.drawImage(gapCanvas,0,0);
   const time=Date.parse(frame.time);
   setOpera({url:canvas.toDataURL(),time,requestKey:operaRequestKey});
   setOperaGaps(gaps?operaRequestKey:'');
   if(!showPhase)return;
   const [{loadWeatherPhaseGrid},{buildPhaseDisplay,paintPhaseRaster}]=await Promise.all([
    import('./WeatherMapsData'),import('./RadarModelPrecipTypeOverlay')
   ]);
   const grid=await loadWeatherPhaseGrid(lat,lon,frame.time,controller.signal);
   const modelTime=Date.parse(grid.frame?.time??'');
   if(controller.signal.aborted||grid.error||grid.stale||!Number.isFinite(modelTime)||Math.abs(modelTime-time)>20*60000||(grid.modelAgeHours??0)>16)return;
   const phase=buildPhaseDisplay(grid,raster);
   if(phase.colors.size)paintPhaseRaster(context,raster,grid,phase,(x,y)=>({
    lat:latitudeAt(y/canvas.height),
    lng:longitudeAt(x)
   }));
   if(phase.colors.size&&gaps)context.drawImage(gapCanvas,0,0);
   setPhaseImage({url:phase.colors.size?canvas.toDataURL():undefined,time,requestKey:operaRequestKey});
  }
  void load().catch(()=>{}).finally(()=>{window.clearTimeout(deadline);if(!controller.signal.aborted){setOperaFinished(true);setPhaseLoading(false)}});
  return ()=>{window.clearTimeout(deadline);controller.abort();setOperaFinished(false)};
 },[needsOpera,showPhase,lat,lon,extent,operaRequestKey,catalog?.checkedAt,radarRetry]);
 const displayedOpera=needsOpera?selectVerifiedSurroundingsOperaFrame(opera,operaRequestKey,now):undefined;
 const displayedRadar=mode==='radar'?selectVerifiedSurroundingsRadarFrame(loaded,radar,radarOriginal):undefined;
 const displayedPhase=showPhase&&displayedOpera&&phaseImage?.requestKey===operaRequestKey&&phaseImage?.time===displayedOpera.time?phaseImage:undefined;
 const radarImage=displayedPhase?.url??(displayedOpera??displayedRadar)?.url;
 const radarPaintKey=radarImage?JSON.stringify([operaRequestKey,radarImage,displayedOpera?.time??displayedRadar?.time,radarRetry]):'';
 const radarPaintKeyRef=useRef(radarPaintKey);radarPaintKeyRef.current=radarPaintKey;
 const satellitePaintKey=clouds?JSON.stringify([clouds,radarRetry]):'';
 const satellitePaintKeyRef=useRef(satellitePaintKey);satellitePaintKeyRef.current=satellitePaintKey;
 const radarPainted=rendererStatus==='ready'&&Boolean(radarPaintKey)&&radarPaint===radarPaintKey;
 const satellitePainted=rendererStatus==='ready'&&Boolean(satellitePaintKey)&&satellitePaint===satellitePaintKey;
 const displayTime=radarPainted?(displayedOpera?.time??displayedRadar?.time):undefined;
 const temperatureTarget=mode==='cloud'?(cloudForecast.image?cloudTarget:NaN):radarTarget;
 const displayedRadarSource=displayedOpera??displayedRadar;
 const radarPending=mode==='radar'&&(!catalog&&!failed||Boolean(radar)&&imageError!==radar&&echoFree!==radar&&!displayedRadar||needsOpera&&!operaFinished);
 const radarEchoFree=mode==='radar'&&Boolean(radar&&radarOriginal)&&echoFree===radar&&!radarPending;
 const radarLayer=useHeldMapFrame(useMemo<HeldMapFrame|undefined>(()=>mode==='radar'&&radarImage&&imageBounds&&displayedRadarSource?{
  key:radarPaintKey,url:radarImage,bounds:imageBounds,time:displayedRadarSource.time,label:displayedOpera?'EUMETNET OPERA · Beobachtung':`DWD-Radar · ${displayedRadar!.kind}`
 }:undefined,[mode,radarPaintKey,imageBounds]),radarPending);
 // In Deutschland dieselbe DWD-Messung und dieselben Zeichen wie in der Wetterkarte; sonst OPERA mit Modell.
 const dwdProxy=compositeWmsProxy('dwd'),dwdPhaseTime=showPhase&&dwdArea&&dwdProxy&&displayedRadar&&!displayedOpera&&radarLayer.frame?.key===radarPaintKey?displayedRadar.time:undefined;
 const visibleClouds=Boolean(clouds&&cloudError!==clouds);
 // The last observed picture stays below the nowcast. Only without one does the model PseudoSat step in, labelled as model.
 const pseudoNeeded=mode==='radar'&&radarStep>0&&Boolean(catalog||failed)&&!visibleClouds;
 const pseudo=useSurroundingsCloudImage(pseudoNeeded,lat,lon,now,radarTarget,true);
 const pseudoImage=pseudoNeeded?pseudo.image:null;
 const backdropNext=useMemo<HeldMapFrame|undefined>(()=>visibleClouds&&imageBounds&&satelliteTime!==undefined
  ?{key:satellitePaintKey,url:clouds,bounds:imageBounds,time:satelliteTime,label:`Satellit · ${satellite?.provider==='dwd'?'DWD':'EUMETSAT'}`}
  :pseudoImage?{key:JSON.stringify(['pseudo',pseudoImage.model,pseudoImage.run,pseudoImage.validTime]),url:pseudoImage.url,bounds:pseudoImage.bounds,time:Date.parse(pseudoImage.validTime),label:`PseudoSat · Modellprognose ${pseudoImage.model}`,modelId:pseudoImage.modelId,run:pseudoImage.run}
  :undefined,[visibleClouds,satellitePaintKey,imageBounds,pseudoImage]);
 const backdropLayer=useHeldMapFrame(backdropNext,pseudoNeeded&&pseudo.loading,now);
 const backdropIsModel=Boolean(backdropNext&&!visibleClouds)||Boolean(!backdropNext&&backdropLayer.frame?.label.startsWith('PseudoSat'));
 const siteId=`site:${lat.toFixed(5)}:${lon.toFixed(5)}`;
 const temperaturePlaces=useMemo(()=>[...nearbyCities,{id:siteId,lat,lon}], [nearbyCities,siteId,lat,lon]);
 const temperaturePlacesKey=useMemo(
  ()=>temperaturePlaces.map(place=>`${place.id}:${place.lat.toFixed(5)}:${place.lon.toFixed(5)}`).join('|'),
  [temperaturePlaces]
 );
 const temperatureInterpolate=false; // Current cloud slots are exact hourly originals.
 const [temperatureRequest,setTemperatureRequest]=useState<SurroundingsTemperatureRequest>();
 useEffect(()=>{
  if((mode==='radar'&&!radarAtNow)||!temperaturePlaces.length||!Number.isFinite(temperatureTarget)){setTemperatureRequest(undefined);return;}
  const controller=new AbortController();
  // One bounded forecast request for up to four real places; entirely independent of radar.
  // Bind the response to its requested time/places/method: the provider's validTime
  // may be the same for multiple quarter-hour selections and cannot act as a request key.
  const requested={targetTime:temperatureTarget,placesKey:temperaturePlacesKey,interpolate:temperatureInterpolate};
  void loadSurroundingsTemperatures(temperaturePlaces,temperatureTarget,controller.signal,temperatureInterpolate)
   .then(result=>{if(!controller.signal.aborted)setTemperatureRequest({...requested,snapshot:result})})
   .catch(()=>{if(!controller.signal.aborted)setTemperatureRequest({...requested,snapshot:undefined})});
  return ()=>controller.abort();
 },[radarAtNow,mode,temperatureTarget,temperaturePlaces,temperaturePlacesKey,temperatureInterpolate,nearbyCities.length]);
 const temperatureCandidate=currentSurroundingsTemperature(temperatureRequest,temperatureTarget,temperaturePlacesKey,temperatureInterpolate);
 const temperatureGrid=mode==='radar'&&!radarAtNow||mode==='cloud'&&(rendererStatus!=='ready'||cloudPaintStatus!=='ready'||temperatureCandidate?.validTime!==temperatureTarget)?undefined:temperatureCandidate;
 // Markers belong to the visible image: the old values stay with the held image.
 const heldTemperatures=useRef(temperatureGrid);
 if(temperatureGrid)heldTemperatures.current=temperatureGrid;
 const temperatures=temperatureGrid?.values;
 const shown={temperatures:temperatures??(mode==='cloud'&&cloudLayer.held&&heldTemperatures.current?.validTime===cloudLayer.held.time?heldTemperatures.current.values:undefined)};
 const forecastSiteTemperature=mode==='cloud'?shown.temperatures?.[siteId]:undefined;
 const displaySiteTemperature=mode==='cloud'?forecastSiteTemperature:radarAtNow&&Number.isFinite(temperature)?temperature:undefined;
 return <section className="card current-surroundings" aria-labelledby={heading}>
  <header><h2 id={heading}>Wetter im Umfeld</h2><button type="button" onClick={()=>onOpen(mode==='cloud'?cloudDisplayTime:mode==='radar'?displayTime:undefined,{west,south,east,north})}>Karte öffnen</button></header>
  <div className="current-surroundings-display-modes" role="group" aria-label="Kartendarstellung wählen">
   <button type="button" aria-pressed={mode==='cloud'} onClick={()=>setMode('cloud')}>Wolken + Wetter</button>
   <button type="button" aria-pressed={mode==='radar'} onClick={()=>setMode('radar')}>Radar / Satellit</button>
  </div>
  {mode==='cloud'&&<div className="current-surroundings-cloud-timeline" role="group" aria-label="Wolken und SigWx: verfügbare Stundenoriginale bis +6 Stunden">
   <button type="button" aria-label="Wolkenprognose vorheriger Originaltermin" disabled={!cloudForecast.times.length||cloudStep===0} onClick={()=>setRequestedCloudTime(cloudForecast.times[cloudStep-1])}>Zurück</button>
   <input type="range" min={0} max={Math.max(0,cloudForecast.times.length-1)} step={1} value={cloudStep} disabled={cloudForecast.times.length<2}
    aria-label={`Wolkenprognose: ${cloudDisplayTime===undefined?cloudPendingText:datedClock(cloudDisplayTime)+' Uhr'}`}
    aria-valuetext={cloudDisplayTime===undefined?cloudPendingText:`${cloudRelativeLabel} · ${datedClock(cloudDisplayTime)} Uhr`}
    onChange={event=>setRequestedCloudTime(cloudForecast.times[Number(event.target.value)])}/>
   <button type="button" aria-label="Wolkenprognose nächster Originaltermin" disabled={!cloudForecast.times.length||cloudStep===cloudForecast.times.length-1} onClick={()=>setRequestedCloudTime(cloudForecast.times[cloudStep+1])}>Weiter</button>
   <output aria-live="polite" className="current-surroundings-time-readout">{cloudDisplayTime!==undefined?`${cloudRelativeLabel} · ${datedClock(cloudDisplayTime)} Uhr`:cloudPendingText}</output>
   {(cloudForecast.retry||cloudPaintStatus==='error')&&<button type="button" className="current-surroundings-retry" onClick={cloudForecast.retry??(()=>{setCloudPaint(undefined);setCloudPaintRetry(value=>value+1)})}>Erneut versuchen</button>}
  </div>}
  {mode==='radar'&&<>
   <div className="current-surroundings-cloud-timeline" role="group" aria-label="Radar und Satellit: Originaltermine in 15-Minuten-Schritten">
    <button type="button" aria-label="Radar und Satellit 15 Minuten zurück" disabled={radarStep===SURROUNDINGS_RADAR_MIN_STEP} onClick={()=>setRadarStep(v=>Math.max(SURROUNDINGS_RADAR_MIN_STEP,v-1))}>−15 min</button>
    <input type="range" min={SURROUNDINGS_RADAR_MIN_STEP} max={SURROUNDINGS_RADAR_MAX_STEP} step={1} value={radarStep}
     aria-label={`Radar/Satellit: ${radarStep===0?'Jetzt':radarStep>0?`in ${radarStep*15} Minuten`:`vor ${-radarStep*15} Minuten`} · Ziel ${datedClock(radarTarget)} Uhr`}
     aria-valuetext={`${datedClock(radarTarget)} Uhr · ${radarOriginal?`${radarOriginal.kind} ${datedClock(radarOriginal.time)} Uhr`:'kein belegtes Radaroriginal'}`}
     onChange={event=>setRadarStep(Math.max(SURROUNDINGS_RADAR_MIN_STEP,Math.min(SURROUNDINGS_RADAR_MAX_STEP,Number(event.target.value))))}/>
    <button type="button" aria-label="Radar und Satellit 15 Minuten vor" disabled={radarStep===SURROUNDINGS_RADAR_MAX_STEP} onClick={()=>setRadarStep(v=>Math.min(SURROUNDINGS_RADAR_MAX_STEP,v+1))}>+15 min</button>
    <output aria-live="polite" className="current-surroundings-time-readout">{radarStep===0?'Jetzt':radarStep>0?`in ${radarStep*15} min`:`vor ${-radarStep*15} min`} · {datedClock(radarTarget)} Uhr</output>
   </div>
   <div className="current-surroundings-controls">
    {(failed||imageError===radar&&Boolean(radar)||cloudError===clouds&&Boolean(clouds)||needsOpera&&operaFinished&&!radarImage&&!radarEchoFree)&&<button type="button" onClick={()=>setRadarRetry(value=>value+1)}>Wetterbilder erneut laden</button>}
    <button type="button" aria-pressed={radarAtNow} onClick={()=>setRadarStep(0)}>Jetzt</button>
    <button type="button" aria-pressed={showPhase} disabled={!radarAtNow&&!dwdArea} onClick={()=>setShowPhase(!showPhase)}>Niederschlagsart</button>
   </div>
  </>}
  <figure ref={mapFigureRef} className="current-surroundings-map" aria-label={`Wetterbild um ${name}: MID-Kartenbasis und Temperaturen an benannten Orten`}>
   <MidMapLibre center={[lat,lon]} zoom={7} scrollZoom={false} interactive={false} navigationControl={false} className="current-surroundings-maplibre" onStatus={status=>{setRendererStatus(status);if(status!=='ready'){setCloudPaint(undefined);setRadarPaint(undefined);setSatellitePaint(undefined);cloudLayer.acknowledge(undefined);radarLayer.acknowledge(undefined);backdropLayer.acknowledge(undefined)}}}>
    {/* A resize keeps MapLibre's old zoom; refit so camera and raster extent stay identical. */}
    <Fragment key={mapViewport?`${mapViewport.width}x${mapViewport.height}`:'initial'}><MapFitBounds south={south} west={west} north={north} east={east} padding={8} maxZoom={7}/></Fragment>
    <UnifiedVectorBasemap dark={darkMap} cloudContrast={cloudLayer.current||Boolean(cloudLayer.held)||backdropIsModel}/>
    {cloudLayer.frame&&<ImageQuadLayer id="surroundings-model-cloud-weather" url={cloudLayer.frame.url} bounds={cloudLayer.frame.bounds} opacity={pseudoOpacity}
     resampling="nearest" zIndex={270} key={JSON.stringify([cloudPaintRetry,cloudLayer.frame.modelId,cloudLayer.frame.run])} frameKey={cloudLayer.frame.key}
     onReady={()=>{const image=cloudForecast.image;if(image&&cloudImageRef.current===image){setCloudPaint({image,status:'ready'});cloudLayer.acknowledge(cloudLayer.frame)}}}
     onError={()=>{const image=cloudForecast.image;if(image&&cloudImageRef.current===image)setCloudPaint({image,status:'error'})}}/>}
    {backdropLayer.frame&&<ImageQuadLayer id="surroundings-clouds" url={backdropLayer.frame.url} bounds={backdropLayer.frame.bounds} opacity={backdropIsModel?pseudoOpacity:1}
     resampling={backdropIsModel?'nearest':'linear'} zIndex={220} key={JSON.stringify([backdropLayer.frame.modelId,backdropLayer.frame.run])} frameKey={backdropLayer.frame.key}
     onReady={()=>{backdropLayer.acknowledge(backdropLayer.frame);if(satellitePaintKeyRef.current===satellitePaintKey)setSatellitePaint(satellitePaintKey)}}
     onError={()=>{if(clouds&&satellitePaintKeyRef.current===satellitePaintKey){setSatellitePaint(undefined);setCloudError(clouds)}}}/>}
    {radarLayer.frame&&<ImageQuadLayer id="surroundings-radar" url={radarLayer.frame.url} bounds={radarLayer.frame.bounds} zIndex={360} frameKey={radarLayer.frame.key}
     onReady={()=>{radarLayer.acknowledge(radarLayer.frame);if(radarPaintKeyRef.current===radarPaintKey)setRadarPaint(radarPaintKey)}}
     onError={()=>{if(radarPaintKeyRef.current===radarPaintKey){setRadarPaint(undefined);setImageError(radar)}}}/>}
    {dwdPhaseTime!==undefined&&<Suspense fallback={null}><LazyDwdPrecipitationTypeOverlay targetMs={dwdPhaseTime} wmsUrl={dwdProxy} onState={setDwdPhaseState}/></Suspense>}
    <VectorReferenceLayer url={referenceTileUrl} glyphsUrl={referenceGlyphsUrl} layers={mapReferences} zIndex={790}/>
    <MapCityInventory onChange={updateMapCities}/>
    {nearbyCities.map((place,index)=>{
     const value=shown.temperatures?.[place.id];if(value===undefined)return null;
     const degrees=formatWeatherValue(value,'temperature','overview');
     return <HtmlMarker key={place.id} latitude={place.lat} longitude={place.lon} anchor="bottom" zIndex={850+index}
      className={`current-surroundings-city-marker priority-${index}`}
      html={`<span class="current-surroundings-city-value" role="img" aria-label="${mapSafe(place.name)}: ${degrees} Grad Celsius, Open-Meteo Best Match"><strong style="color:${ecmwfTemperatureColor(value)}">${degrees}°</strong></span>`}/>;
    })}
    <HtmlMarker latitude={lat} longitude={lon} anchor="center" className="current-surroundings-center-marker" zIndex={920}
     html={`<span class="current-surroundings-center-dot" role="img" aria-label="Gewählter Ort: ${mapSafe(name)}${displaySiteTemperature!==undefined?`, ${formatWeatherValue(displaySiteTemperature!,'temperature','overview')} Grad Celsius`:''}">${displaySiteTemperature!==undefined?`<strong style="color:${ecmwfTemperatureColor(displaySiteTemperature!)}">${formatWeatherValue(displaySiteTemperature!,'temperature','overview')}°</strong>`:''}</span>`}/>
   </MidMapLibre>
   <figcaption className="current-surroundings-map-caption">Standort: {name}</figcaption>
  </figure>
  {dwdPhaseTime!==undefined&&<Suspense fallback={null}><LazyDwdPrecipitationTypeNote state={dwdPhaseState} formatTime={clock}/></Suspense>}
  <div role="status" aria-live="polite" className="current-surroundings-data-status">{rendererStatus==='error'?<span>Karte nicht darstellbar. Bitte die Karte erneut starten; Wetterdaten und Darstellung werden getrennt geprüft.</span>:mode==='cloud'
   ?cloudForecast.image&&cloudPaintStatus==='ready'?<><strong>Modellprognose · {cloudForecast.image.model} · PseudoSat + SigWx</strong>
     <span>Gültig {datedClock(Date.parse(cloudForecast.image.validTime))} Uhr · INIT {datedClock(Date.parse(cloudForecast.image.run))} Uhr · keine Beobachtung</span>
     <small>Stundenoriginal · ohne zeitliche Wetterinterpolation</small>
     {cloudForecast.loading&&<small>Neuer Modellstand wird geprüft.</small>}
     {cloudForecast.unavailable&&<small>Aktualisierung nicht erreichbar; letzter gültiger Bildstand.</small>}
    </>
    :<span>{cloudPaintStatus==='error'?'Verifiziertes Modellbild konnte nicht dargestellt werden; keine Aussage zur Wetterdatenverfügbarkeit.':cloudForecast.loading||cloudForecast.image?'Verifiziertes PseudoSat-/SigWx-Modellbild wird geladen …':'Kein gültiges Wolken-/SigWx-Modellbild für Ort und Termin; keine Satellitenbeobachtung oder Entwarnung.'}{cloudLayer.held&&<small> Noch sichtbar: {cloudLayer.held.label}, gültig {datedClock(cloudLayer.held.time)} Uhr{cloudLayer.held.run&&<> · INIT {datedClock(Date.parse(cloudLayer.held.run))} Uhr</>}.</small>}</span>
   :<><span>{radarPainted&&displayedOpera?<>EUMETNET OPERA · Beobachtung {clock(displayedOpera.time)} Uhr</>:needsOpera&&!operaFinished&&!displayedRadar?'Europäisches Radar wird geladen …':radarPainted&&displayedRadar?<>DWD-Radar · {displayedRadar.kind} {clock(displayedRadar.time)} Uhr{displayedRadar.url!==radar?((!radar||imageError===radar)?' · neuer Termin nicht verfügbar':' · neuer Termin lädt'):''}</>:radarEchoFree&&!radarImage?<>DWD-Radar · {radarOriginal!.kind} {clock(radarOriginal!.time)} Uhr · keine Echos dargestellt, Abdeckung nicht bestätigt</>:radarStep!==0&&(!radar||target===undefined)?'Kein originales Radar-/Nowcast-Bild für diesen 15-Minuten-Termin':failed||catalog&&!radar||imageError&&imageError===radar?'Radarbild nicht verfügbar':radarImage?'Radarbild wird dargestellt …':'Wetterbild wird geladen …'}</span>
    {radarEchoFree&&radarPainted&&!displayedOpera&&<small>Um den Ort keine Echos dargestellt; Abdeckung nicht bestätigt.</small>}
    {radarPainted&&displayedOpera&&operaGaps===operaRequestKey&&<small>Graue Flächen: keine Radardaten.</small>}
    {radarLayer.held&&<small>Noch sichtbar: {radarLayer.held.label} {datedClock(radarLayer.held.time)} Uhr.</small>}
    {backdropLayer.held&&<small>Noch sichtbar: {backdropLayer.held.label} · {datedClock(backdropLayer.held.time)} Uhr{backdropLayer.held.run&&<> · INIT {datedClock(Date.parse(backdropLayer.held.run))} Uhr</>}.</small>}
    {backdropIsModel&&backdropLayer.current&&<small>{backdropLayer.frame!.label} · {datedClock(backdropLayer.frame!.time)} Uhr{backdropLayer.frame!.run&&<> · INIT {datedClock(Date.parse(backdropLayer.frame!.run))} Uhr</>} · keine Beobachtung</small>}
    {visibleClouds&&satellitePainted&&satelliteTime!==undefined&&<small>Satellit · {satellite?.provider==='dwd'?'DWD':'EUMETSAT'} · {datedClock(satelliteTime)} Uhr{radarTarget-satelliteTime>7.5*60000?' · letztes verfügbares Bild':''}</small>}
    {failed&&<small>Radaraktualisierung nicht erreichbar; angezeigte Originalzeiten bleiben maßgeblich.</small>}
    {clouds&&cloudError===clouds&&<small>Satellitenbild nicht verfügbar.</small>}
   </>}</div>
  <details className="current-surroundings-sources">
   <summary>Quellen und Datenstand</summary>
   <p>Kartengrundlage · MID-Kartenbereich, OpenFreeMap / OpenStreetMap; Orte Natural Earth und Kartenkacheln</p>
   {mode==='cloud'&&rendererStatus==='ready'&&cloudForecast.image&&cloudPaintStatus==='ready'&&<p>Wolken + SigWx · dieselbe schematische PseudoSat-Rasterdarstellung wie im MID-Kartenbereich; Modell {cloudForecast.image.model}, INIT {datedClock(Date.parse(cloudForecast.image.run))} Uhr, Bild gültig {datedClock(Date.parse(cloudForecast.image.validTime))} Uhr.
    Original-Modelltermin ohne zeitliche Interpolation; letzte volle UTC-Stunde bis +6 Stunden, ausschließlich vorhandene Stundenoriginale.
    {' '}Kein Satellitenbild und keine amtliche Warnung; Datenlücken bleiben NoData.</p>}
  {mode==='radar'&&visibleClouds&&satellitePainted&&satelliteTime!==undefined&&<p>Bewölkung · {satellite?.provider==='dwd'?'DWD':'EUMETSAT'} · Originalbeobachtung {datedClock(satelliteTime)} Uhr · Radar-/Satellitentermine getrennt</p>}
  {mode==='radar'&&backdropIsModel&&backdropLayer.current&&pseudoImage&&<p>Bewölkung · schematisches PseudoSat-Bild aus {pseudoImage.model}, INIT {datedClock(Date.parse(pseudoImage.run))} Uhr, gültig {datedClock(Date.parse(pseudoImage.validTime))} Uhr. Es steht hier, weil kein aktuelles Satellitenbild vorliegt, und zeigt nur Wolken; Niederschlag stammt allein aus dem Radar-Nowcast.</p>}
  {mode==='radar'&&radarAtNow&&Number.isFinite(temperature)&&temperatureTime&&<p>Temperatur am gewählten Ort · {temperatureTime.slice(11,16)} Uhr</p>}
  {(mode==='cloud'||radarAtNow)&&(temperatureGrid&&temperatures&&Object.keys(temperatures).length
   ?<p>Umfeldtemperaturen · {temperatureGrid.source} {temperatureGrid.modelLabel} · {temperatureGrid.temporalMethod==='linear'&&temperatureGrid.sourceTimes
     ?<>aus Stundenoriginalen {clock(temperatureGrid.sourceTimes[0])}/{clock(temperatureGrid.sourceTimes[1])} Uhr interpoliert · Ziel {datedClock(temperatureGrid.validTime)}</>
     :<>Originaltermin {datedClock(temperatureGrid.validTime)}</>} · {temperatureGrid.available}/{temperatureGrid.requested} Orte · einzelner Modelllauf nicht ausgewiesen</p>
   :<p>Umfeldtemperaturen · Kein zeitlich und räumlich belegtes Temperaturfeld verfügbar</p>)}
  </details>
  {mode==='radar'&&radarAtNow&&showPhase&&dwdPhaseTime===undefined&&(displayedPhase?.url&&radarPainted
   ?<p>Radar + Modellphase · {([
    ['rain','Regen'],['mixed','Schneeregen'],['snow','Schnee'],['freezing','Gefrierend'],
    ['graupel','Graupel'],['hail','Hagel / Graupel'],['uncertain','Phase offen']
   ] as const).map(([type,label])=><span key={type} className="current-surroundings-phase"><span aria-hidden="true" style={{color:PRECIPITATION_TYPE_COLORS[type]}}>● </span>{label}</span>)}</p>
   :<p role="status">{phaseLoading?'Niederschlagsart wird geprüft …':'Niederschlagsart für diesen Ausschnitt nicht belegt.'}</p>)}
 </section>;
}
