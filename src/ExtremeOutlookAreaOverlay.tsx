import {Fragment,memo,useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {CanvasOverlay,HtmlMarker,registerMapLayerOrder,unregisterMapLayerOrder,useMidMap,type MidMap} from './MapLibreCore';
import {drawExtremeOutlookContours} from './extremeOutlookAreaCanvas';
import {requiresExtremeOutlookCanvasFallback} from './extremeOutlookRenderHealth';
import {buildExtremeOutlookContourGeoJson} from './extremeOutlookAreaGeoJson';
import {buildExtremeOutlookContourSet} from './extremeOutlookModelledAreas';
import {EXTREME_HAZARDS,EXTREME_INTENSITY_COLORS,type ExtremeHazardId,type ExtremeWeatherOutlook} from './extremeWeatherOutlook';

const SOURCE_ID='extreme-outlook-contours-source';
const HATCH_SOURCE_ID='extreme-outlook-hatch-source';
const LAYER_IDS=['extreme-outlook-contours-fill','extreme-outlook-contours-hatch','extreme-outlook-contours-casing','extreme-outlook-contours-outline'] as const;
const HATCH_IMAGE_ID='extreme-outlook-probability-hatch';
function escapeHtml(value:unknown){return String(value??'').replace(/[&<>'"]/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[character]||character))}
function hazardLabel(hazard:Exclude<ExtremeHazardId,'overall'>){return EXTREME_HAZARDS.find(item=>item.id===hazard)?.label??hazard}

function hatchImage(){
 const size=8,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)if((x+y)%8<=1){const offset=(y*size+x)*4;data[offset]=255;data[offset+1]=255;data[offset+2]=255;data[offset+3]=185}
 return{width:size,height:size,data};
}

function ExtremeOutlookAreaOverlay({data,periodId,hazard}:{data:ExtremeWeatherOutlook;periodId:string;hazard:ExtremeHazardId}){
 const map=useMidMap(),contourSet=useMemo(()=>buildExtremeOutlookContourSet(data,periodId,hazard),[data,periodId,hazard]),{contours,hatchContours,areas}=contourSet;
 const geojson=useMemo(()=>buildExtremeOutlookContourGeoJson(contours),[contours]);
 const hatchGeojson=useMemo(()=>buildExtremeOutlookContourGeoJson(hatchContours),[hatchContours]);

 const [fallback,setFallbackState]=useState(false);
 const fallbackRef=useRef(false);
 const drawFallback=useCallback((activeMap:MidMap,canvas:HTMLCanvasElement)=>drawExtremeOutlookContours(activeMap,canvas,contours,hatchContours),[contours,hatchContours]);
 useEffect(()=>{
  if(!map)return;
  let active=true;
  // Reload evidence belongs to the source that faulted; idle and other sources cannot clear it.
  const requiredSources=new Set(hatchContours.length?[SOURCE_ID,HATCH_SOURCE_ID]:[SOURCE_ID]);
  const sourceFaults=new Map<string,'faulted'|'loading'|'content'>();
  // Opacity zero remains queryable in MapLibre; visibility:none would prevent recovery checks.
  // Keep the intended paint only for the exact layer that we suppressed ourselves.
  const suppressedPaint=new Map<string,{layer:ReturnType<MidMap['getLayer']>;opacity:unknown;restore:()=>void}>();
  const nativeOpacity=(id:string)=>{
   const current=map.getPaintProperty(id,'fill-opacity'),saved=suppressedPaint.get(id);
   return saved&&saved.layer===map.getLayer(id)&&current===0?saved.opacity:current;
  };
  const setFallback=(next:boolean)=>{
   if(!active)return;
   if(!next&&!suppressedPaint.size){fallbackRef.current=false;setFallbackState(false);return}
   for(let index=0;index<LAYER_IDS.length;index++){
    const id=LAYER_IDS[index];
    const saved=suppressedPaint.get(id),layer=map.getLayer(id);
    if(saved&&saved.layer!==layer)suppressedPaint.delete(id);
    if(!next){if(saved&&saved.layer===layer)saved.restore();suppressedPaint.delete(id);continue}
    if(!layer)continue;
    const property=index<2?'fill-opacity':'line-opacity',opacity=map.getPaintProperty(id,property) as Parameters<typeof map.setPaintProperty<'fill-opacity'>>[2];
    if(suppressedPaint.has(id)&&opacity===0)continue;
    suppressedPaint.set(id,{layer,opacity,restore:()=>{
     if(map.getLayer(id)===layer&&map.getPaintProperty(id,property)===0)map.setPaintProperty(id,property,opacity);
    }});
    map.setPaintProperty(id,property,0);
   }
   fallbackRef.current=next;
   setFallbackState(next);
  };
  const polygonCount=geojson.features.filter(feature=>feature.geometry.coordinates.some(polygon=>polygon.some(ring=>ring.length>=4))).length;
  const hatchPolygonCount=hatchGeojson.features.filter(feature=>feature.geometry.coordinates.some(polygon=>polygon.some(ring=>ring.length>=4))).length;
  let watchdog:ReturnType<typeof setTimeout>|undefined;
  const errorHandler=(event:{sourceId?:string;error?:{message?:string}})=>{
   if(!active)return;
   const message=String(event.error?.message??'');
   if(event.sourceId){if(!requiredSources.has(event.sourceId))return;sourceFaults.set(event.sourceId,'faulted')}
   else if(/geojson.{0,60}worker|worker.{0,60}geojson/i.test(message)){for(const id of requiredSources)sourceFaults.set(id,'faulted')}
   else return;
   setFallback(contours.length>0);
  };
  const nativeVisible=()=>{
   if(!contours.length)return true;
   const hasFillLayer=Boolean(map.getLayer(LAYER_IDS[0]));
   const fillOpacity=hasFillLayer?nativeOpacity(LAYER_IDS[0]):undefined;
   const fillStyleVisible=hasFillLayer&&map.getLayoutProperty(LAYER_IDS[0],'visibility')!=='none'&&!(typeof fillOpacity==='number'&&fillOpacity<=0);
   const hasSource=Boolean(map.getSource(SOURCE_ID));
   const sourceLoaded=hasSource&&map.isSourceLoaded(SOURCE_ID);
   const mapCanvas=map.getCanvas();
   const labelInView=areas.some(area=>{
    const point=map.project([area.longitude,area.latitude]);
    return Number.isFinite(point.x)&&Number.isFinite(point.y)&&point.x>=0&&point.y>=0&&point.x<=mapCanvas.clientWidth&&point.y<=mapCanvas.clientHeight;
   });
   const renderedFeatureCount=hasFillLayer&&sourceLoaded&&labelInView?map.queryRenderedFeatures({layers:[LAYER_IDS[0]]}).length:0;
   let hatch;
   if(hatchContours.length){
    const hasLayer=Boolean(map.getLayer(LAYER_IDS[1])),opacity=hasLayer?nativeOpacity(LAYER_IDS[1]):undefined;
    const styleVisible=hasLayer&&map.getLayoutProperty(LAYER_IDS[1],'visibility')!=='none'&&!(typeof opacity==='number'&&(!Number.isFinite(opacity)||opacity<=0));
    const hasPattern=hasLayer&&map.getPaintProperty(LAYER_IDS[1],'fill-pattern')===HATCH_IMAGE_ID&&map.hasImage(HATCH_IMAGE_ID);
    const hasSource=Boolean(map.getSource(HATCH_SOURCE_ID));
    hatch={contourCount:hatchContours.length,polygonCount:hatchPolygonCount,hasLayer,styleVisible,hasPattern,hasSource,sourceLoaded:hasSource&&map.isSourceLoaded(HATCH_SOURCE_ID)};
   }
   return !requiresExtremeOutlookCanvasFallback({contourCount:contours.length,polygonCount,hasFillLayer,fillStyleVisible,hasSource,sourceLoaded,labelInView,renderedFeatureCount,hatch});
  };
  const verify=()=>{
   if(!active)return;
   if(sourceFaults.size){setFallback(contours.length>0);return}
   try{setFallback(!nativeVisible())}catch{setFallback(contours.length>0)}
  };
  const sourceHandler=(event:{sourceId?:string;type?:string;sourceDataType?:string})=>{
   const id=event.sourceId;
   if(!active||!id||!sourceFaults.has(id))return;
   try{
    if(event.type==='sourcedataabort'){sourceFaults.set(id,'faulted');return}
    // Tile completion/visibility events can be caused by our own opacity change.
    // Only a new successful GeoJSON content load proves recovery of the faulted source.
    if(event.type==='sourcedataloading'){sourceFaults.set(id,'loading');return}
    if(event.sourceDataType==='content'&&sourceFaults.get(id)==='loading')sourceFaults.set(id,'content');
    if(sourceFaults.get(id)==='content'&&map.isSourceLoaded(id)){sourceFaults.delete(id);verify()}
   }catch{setFallback(contours.length>0)}
  };
  map.on('error',errorHandler);
  map.on('idle',verify);
  map.on('sourcedata',sourceHandler);
  map.on('sourcedataloading',sourceHandler);
  map.on('sourcedataabort',sourceHandler);
  try{
   if(!map.hasImage(HATCH_IMAGE_ID))map.addImage(HATCH_IMAGE_ID,hatchImage(),{pixelRatio:1});
   if(map.getSource(SOURCE_ID))(map.getSource(SOURCE_ID) as any).setData(geojson);else map.addSource(SOURCE_ID,{type:'geojson',data:geojson});
   if(map.getSource(HATCH_SOURCE_ID))(map.getSource(HATCH_SOURCE_ID) as any).setData(hatchGeojson);else map.addSource(HATCH_SOURCE_ID,{type:'geojson',data:hatchGeojson});
   const layers:any[]=[
    {id:LAYER_IDS[0],type:'fill',source:SOURCE_ID,paint:{'fill-color':['get','color'],'fill-opacity':['min',.66,['*',['get','opacity'],.86]],'fill-opacity-transition':{duration:0,delay:0}}},
    {id:LAYER_IDS[1],type:'fill',source:HATCH_SOURCE_ID,paint:{'fill-pattern':HATCH_IMAGE_ID,'fill-opacity':.58,'fill-opacity-transition':{duration:0,delay:0}}},
    {id:LAYER_IDS[2],type:'line',source:SOURCE_ID,paint:{'line-color':'rgba(255,255,255,.9)','line-width':3.4,'line-opacity-transition':{duration:0,delay:0}}},
    {id:LAYER_IDS[3],type:'line',source:SOURCE_ID,paint:{'line-color':['get','color'],'line-width':1.45,'line-opacity-transition':{duration:0,delay:0}}}
   ];
   layers.forEach((layer,index)=>{if(map.getLayer(layer.id))map.removeLayer(layer.id);map.addLayer(layer);registerMapLayerOrder(map,layer.id,8+index/100)});
   if(!contours.length)setFallback(false);
   else{if(fallbackRef.current)setFallback(true);watchdog=setTimeout(verify,3500)}
  }catch{
   if(contours.length)setFallback(true);
  }
  return()=>{
   active=false;
   if(watchdog!==undefined)clearTimeout(watchdog);
   map.off('idle',verify);
   map.off('error',errorHandler);
   map.off('sourcedata',sourceHandler);
   map.off('sourcedataloading',sourceHandler);
   map.off('sourcedataabort',sourceHandler);
   try{
    for(const id of [...LAYER_IDS].reverse()){unregisterMapLayerOrder(map,id);if(map.getLayer(id))map.removeLayer(id)}
    if(map.getSource(HATCH_SOURCE_ID))map.removeSource(HATCH_SOURCE_ID);
    if(map.getSource(SOURCE_ID))map.removeSource(SOURCE_ID);
   }catch{}
  };
 },[map,geojson,hatchGeojson,contours,hatchContours,areas]);

 return <Fragment>{fallback&&contours.length>0?<CanvasOverlay id="extreme-outlook-native-fallback" zIndex={12} events={['render','resize','moveend','zoomend']} render={drawFallback}/>:null}{fallback&&contours.length>0?<div className="extreme-map-layer-fallback-status" role="status" style={{position:'absolute',zIndex:39,left:10,top:12,maxWidth:'min(360px,calc(100% - 20px))',padding:'7px 10px',border:'1px solid #d39c24',borderRadius:9,background:'rgba(255,249,229,.96)',color:'#493a14',fontSize:10,fontWeight:700,lineHeight:1.35,pointerEvents:'none',boxShadow:'0 2px 10px rgba(18,31,45,.16)'}}> Gefahrenflächen: georeferenzierte Ersatzdarstellung · native Kartenebene vorübergehend nicht verfügbar</div>:null}{areas.map(area=><HtmlMarker key={area.id} latitude={area.latitude} longitude={area.longitude} className="extreme-map-label" anchor="center" html={`<span style="background:${EXTREME_INTENSITY_COLORS[area.intensity]};color:${area.intensity<=2?'#17202a':'#ffffff'}"><b>I${area.intensity}</b><small>${area.probability}%</small></span>`} popupHtml={`<strong>${escapeHtml(area.region)}</strong><br/>${escapeHtml(hazardLabel(area.signal.hazard))}<br/>I${area.intensity} · <b>${area.probability} %</b>`} zIndex={35}/>)}</Fragment>;
}

export default memo(ExtremeOutlookAreaOverlay);
