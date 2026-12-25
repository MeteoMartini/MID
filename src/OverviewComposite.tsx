import {useEffect,useMemo,useRef,useState} from 'react';
import {adaptiveContourLayers} from './adaptiveModelContours';
import {pressureCenterGroup} from './modelPressureCenters';
import {nativeScalarLines,scalarLineFeatures} from './nativeScalarAnnotations';
import {TemporalMapFrame,type TemporalMapFrameData,type TemporalMapGroup} from './TemporalMapFrame';
import {nearestUnifiedFrame} from './unifiedMapCatalog';
import ModelMapProbe from './ModelMapProbe';
import {ecmwfTemperatureColor} from './temperatureTone';
import {displayBoolean,useDisplayPreference} from './useDisplayPreference';
import {intervalText,loadOverviewField,overviewAt,overviewRaster,overviewRows,PHASE_LABELS,PHASE_STOPS,SNOW_FREE,SNOW_GROUND_STOPS,thicknessColor,THUNDER_COLOR,type OverviewField} from './iconOverviewFields';
import {overviewFrames,type OverviewMapId} from './iconOverviewCatalog';
import type {useSynopticCatalog} from './SynopticComposite';
import type {WindUnit} from './weather';
import './overviewComposite.css';

const GUST_FROM=50; // km/h
export function useOverviewComposite(map:OverviewMapId|null,target:number,modelId:string,catalog:ReturnType<typeof useSynopticCatalog>,unit:WindUnit){
 const loaded=map?catalog.catalog:null,model=loaded?.index.models[modelId],frames=useMemo(()=>overviewFrames(model,modelId),[model,modelId]),ref=nearestUnifiedFrame(frames,target);
 const [field,setField]=useState<OverviewField|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(''),[shown,setShown]=useState<{key:string;run:string;time:string;model:string;map:string}|null>(null),cache=useRef(new Map<string,OverviewField>());
 const [isobars,setIsobars]=useDisplayPreference('OverviewComposite.isobars',true,displayBoolean),[thickness,setThickness]=useDisplayPreference('OverviewComposite.thickness',true,displayBoolean),[gusts,setGusts]=useDisplayPreference('OverviewComposite.gusts',false,displayBoolean);
 useEffect(()=>{
  const c=new AbortController();setError('');setLoading(false);setField(previous=>map&&previous?.model===modelId&&previous.run===model?.run?previous:null);
  if(!loaded||!model||!ref)return()=>c.abort();
  const keep=(sha:string,value:OverviewField)=>{cache.current.set(sha,value);while(cache.current.size>4)cache.current.delete(cache.current.keys().next().value!)};
  // The next term is prepared once the selected one is there, for playback without a pause.
  const ahead=()=>{const next=frames[frames.indexOf(ref)+1];if(next&&!cache.current.has(next.sha256))void loadOverviewField(loaded.base,modelId,model,next,c.signal).then(value=>{if(!c.signal.aborted)keep(next.sha256,value)}).catch(()=>{})};
  const cached=cache.current.get(ref.sha256);if(cached){setField(cached);ahead();return()=>c.abort()}
  setLoading(true);
  void loadOverviewField(loaded.base,modelId,model,ref,c.signal).then(value=>{if(c.signal.aborted)return;keep(ref.sha256,value);setField(value);ahead()}).catch(e=>{if(!c.signal.aborted)setError(e instanceof Error?e.message:String(e))}).finally(()=>{if(!c.signal.aborted)setLoading(false)});
  return()=>c.abort();
 },[loaded,model,modelId,ref?.sha256,map]);
 const picture=useMemo(()=>field&&map?overviewRaster(field,map):null,[field,map]);
 const gustLines=useMemo(()=>field&&map==='sommer-gewitter'&&gusts?nativeScalarLines({kind:'gust',unit:'km/h',time:field.time,scale:1,lats:field.lats,lons:field.lons,values:field.gust.map(v=>v===null?NaN:v)},unit).filter(line=>line.level>=GUST_FROM):[],[field,map,gusts,unit]);
 const frame=useMemo<TemporalMapFrameData|null>(()=>{
  if(!field||!map||!picture)return null;const groups:TemporalMapGroup[]=[];
  if(map==='winter-berge'&&thickness)groups.push({id:'thickness',data:{...field.thickness,features:field.thickness.features.map(f=>({...f,properties:{...f.properties,color:thicknessColor(f.properties.level),detail:`Schichtdicke 500–1000 hPa · ${f.properties.level} dam`}}))},hoverProperty:'detail',zIndex:670,layers:[
   {id:'casing',type:'line',paint:{'line-color':'#fff','line-width':3.6,'line-opacity':.35}},{id:'line',type:'line',paint:{'line-color':['get','color'],'line-width':2.4,'line-opacity':1,'line-dasharray':[5,1.2]}},
   {id:'label',type:'symbol',layout:{'symbol-placement':'line','symbol-spacing':260,'text-field':['get','label'],'text-size':12,'text-font':['Noto Sans Regular']},paint:{'text-color':['get','color'],'text-halo-color':'#fff','text-halo-width':1.6,'text-opacity':1}}]});
  if(gustLines.length)groups.push({id:'gusts',data:scalarLineFeatures(gustLines),hoverProperty:'label',zIndex:672,layers:[{id:'line',type:'line',paint:{'line-color':'#5b1a6e','line-width':1.5,'line-opacity':.9,'line-dasharray':[2,1.4]}},{id:'label',type:'symbol',layout:{'symbol-placement':'line','symbol-spacing':240,'text-field':['get','label'],'text-size':11,'text-font':['Noto Sans Regular']},paint:{'text-color':'#5b1a6e','text-halo-color':'#fff','text-halo-width':1.4,'text-opacity':1}}]});
  const centers=pressureCenterGroup(field.centers);
  if(isobars)groups.push({id:'isobars',data:field.pressure,hoverProperty:'label',zIndex:680,layers:adaptiveContourLayers('pressure','#17212b',.9,{width:1.15,halo:'rgba(255,255,255,.5)'})},{...centers,layers:centers.layers.map(layer=>({...layer,layout:{...layer.layout,'text-size':24},paint:{...layer.paint,'text-color':'#0d1a27','text-halo-width':2.4}}))});
  return {key:JSON.stringify([field.model,field.run,field.time,map,isobars,thickness,gustLines.length?unit:'']),raster:{url:picture.url,bounds:picture.bounds,resampling:'nearest',zIndex:300},groups};
 },[field,map,picture,isobars,thickness,gustLines,unit]);
 return {map,frames,ref,field,model,loading,error,frame,ready:Boolean(frame&&frame.key===shown?.key&&field?.time===ref?.time),
  // The term on screen, which may still be the previous one while the next picture is prepared.
  displayedTime:shown&&shown.model===modelId&&shown.map===map?shown.time:undefined,displayedRun:shown&&shown.model===modelId&&shown.map===map?shown.run:undefined,
  markShown:(key:string)=>{if(field&&map)setShown({key,run:field.run,time:field.time,model:field.model,map})},failFrame:setError,isobars,setIsobars,thickness,setThickness,gusts,setGusts,unit};
}
export type OverviewState=ReturnType<typeof useOverviewComposite>;
export function OverviewCompositeLayers({state,opacity,modelLabel}:{state:OverviewState;opacity:number;modelLabel:string}){
 const {field,map}=state;if(!map)return null;
 // This map brings its own ground, so the shared opacity setting starts stronger here.
 const strength=1-(1-opacity)**2;
 return <><TemporalMapFrame key={`${field?.model??''}-${map}`} id="overview-composite" frame={state.frame} opacity={strength} onReady={()=>{if(state.frame)state.markShown(state.frame.key)}} onError={message=>state.failFrame(message)}/>
  {field&&overviewRows(null,map,state.unit).map(({label},i)=><ModelMapProbe<string> key={label} label={label} unit="" source={`${modelLabel} · Originalwert der nächsten Rasterzelle`} enabled contextKey={`${field.run}:${field.time}:${map}:${state.unit}`} sample={(lat,lon)=>{const point=overviewAt(field,lat,lon);return point?overviewRows(point,map,state.unit)[i].text:null}} format={value=>value??'–'}/>)}</>;
}
export function OverviewCompositeControls({state}:{state:OverviewState}){
 const options:[string,boolean,(value:boolean)=>void][]=[['Isobaren mit Hoch- und Tiefzentren',state.isobars,state.setIsobars],state.map==='winter-berge'?['Schichtdicke 500–1000 hPa',state.thickness,state.setThickness]:[`Böen-Linien ab ${GUST_FROM} km/h`,state.gusts,state.setGusts]];
 return <>{options.map(([label,checked,change])=><label key={label} className="unified-check overview-check"><input type="checkbox" checked={checked} onChange={e=>change(e.target.checked)}/>{label}</label>)}</>;
}
const css=(stops:[number,string][])=>`linear-gradient(90deg,${stops.map(([,color],i)=>`${color} ${i/(stops.length-1)*100}%`).join(',')})`;
function Scale({label,unit,stops,ticks}:{label:string;unit:string;stops:[number,string][];ticks:number[]}){
 // Equal spacing per colour stop: small amounts stay readable next to extreme ones.
 return <div className="overview-scale"><span>{label} <small>{unit}</small></span><i style={{background:css(stops)}}/><div aria-hidden="true">{ticks.map(value=><small key={value} style={{left:`${stops.findIndex(([v])=>v===value)/(stops.length-1)*100}%`}}>{String(value).replace('.',',')}</small>)}</div></div>;
}
export function OverviewCompositeLegend({state}:{state:OverviewState}){
 const {map,field}=state;if(!map)return null;const winter=map==='winter-berge';
 return <section className="overview-legend" aria-label={winter?'Legende Winterübersicht':'Legende Sommerübersicht'}>
  {([1,2,3,4] as const).map(p=><Scale key={p} label={PHASE_LABELS[p]} unit="mm/h" stops={PHASE_STOPS[p]} ticks={p===1?[.1,3,10,50]:[.1,3,30]}/>)}
  {winter?<Scale label="Schneehöhe" unit="cm" stops={SNOW_GROUND_STOPS} ticks={[1,15,50,300]}/>:<Scale label="Temperatur 2 m" unit="°C" stops={[-20,-10,0,10,20,30,40].map(v=>[v,ecmwfTemperatureColor(v)])} ticks={[-20,0,20,40]}/>}
  <ul>{winter?<li><i style={{background:SNOW_FREE}}/>Schneefrei</li>:<li><i className="overview-cloud"/>Wolken: je heller, desto dichter</li>}<li><i style={{border:`2px solid ${THUNDER_COLOR}`}}/>Gewitter im Modell</li>{winter&&state.thickness&&<li><i className="overview-line" style={{borderColor:thicknessColor(546)}}/>Schichtdicke in dam, blau = kalt, orange = warm</li>}</ul>
  <p>{field?`Niederschlag: ${intervalText(field.intervalHours)}, Schnee als Wasseräquivalent. `:''}Gefrierender Regen und Gewitter: Modellwetter der Stunde vor dem Termin. Eiskörner gibt ICON nicht gesondert aus. Modellprognose, keine amtliche Warnung. DWD Open Data · CC BY 4.0.</p>
 </section>;
}
