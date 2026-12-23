import {useCompositeTimelineSelection} from '../../src/useCompositeTimelineSelection';
import type {CompositeTimelineFrame} from '../../src/CompositeTimeline';
import CurrentSurroundings from '../../src/CurrentSurroundings';
import React from 'react';
import {Map as MapLibreMap} from 'maplibre-gl';
const originalAddSource=MapLibreMap.prototype.addSource;MapLibreMap.prototype.addSource=function(...args:Parameters<typeof originalAddSource>){(window as any).__qaMap=this;return originalAddSource.apply(this,args)};
// Regression fixture: deliver the real initial center event after time selection.
const originalFire=MapLibreMap.prototype.fire;
MapLibreMap.prototype.fire=function(...args:Parameters<typeof originalFire>){
 const qa=window as any,event=args[0];
 if(qa.__qaHoldInitialMoveEnd&&(typeof event==='string'?event:event?.type)==='moveend'){
  qa.__qaReleaseViewport=()=>{qa.__qaHoldInitialMoveEnd=false;originalFire.apply(this,args)};return this;
 }
 return originalFire.apply(this,args);
};
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import MapWorkspacePanel from '../../src/MapWorkspacePanel';
import {MapTimelineRange} from '../../src/MapTimelineControls';
import {useCloudWeatherMap,type CloudWeatherState} from '../../src/CloudSignificantWeather';
import type {SynopticIndex} from '../../src/nativeSynopticFields';
// Real React hook, real SHA-validated synthetic frames, controlled presentation callbacks.
function CloudFrameCallbackHarness(){
 const config=(window as unknown as {__qaCloudConfig:{index:SynopticIndex;base:string;times:number[]}}).__qaCloudConfig;
 const [term,setTerm]=React.useState(0);
 const state=useCloudWeatherMap(true,config.times[term],'icon-d2',0,null,config,true);
 const previous=React.useRef<CloudWeatherState|null>(null);
 return <section aria-label="Cloud frame callback QA">
  <output data-testid="qa-cloud-state">{JSON.stringify({time:state.time,dataTime:state.data?.time,displayed:state.displayedTime??null,ready:state.ready,error:state.error,current:state.nativeDataCurrent})}</output>
  <button onClick={()=>{previous.current=state;setTerm(1)}}>Successor</button>
  <button onClick={()=>{if(state.data)state.markDisplayed(state.data)}}>Current ready</button>
  <button onClick={()=>{const old=previous.current;if(old?.data)old.markDisplayed(old.data)}}>Stale ready</button>
  <button onClick={()=>previous.current?.failNativeFrame('stale failure',false)}>Stale error</button>
  <button onClick={()=>state.failNativeFrame('retained failure',true)}>Retained error</button>
  <button onClick={()=>state.failNativeFrame('lost frame',false)}>Lost error</button>
 </section>;
}
/** QA-only: simulate a model term request whose first acknowledgement is delayed. */
function TimelineSeekHarness(){
 const [index,setIndex]=React.useState(3);
 const [acknowledge,setAcknowledge]=React.useState(false);
 const [requests,setRequests]=React.useState<number[]>([]);
 return <section aria-label="Kontrollierter Kartenzeitachsen-Test">
  <MapTimelineRange className="qa-map-timeline" markerClassName="qa-map-markers"
   index={index} count={5} canAnimate={true} countLabel={null}
   rangeLabel="QA-Zeitschritt wählen" valueText={`Modellgültigkeit ${index}`}
   onSeek={next=>{setRequests(prior=>[...prior,next]);if(acknowledge)setIndex(next)}}/>
  <output data-testid="qa-timeline-index">{index}</output>
  <output data-testid="qa-timeline-requests">{requests.join(',')}</output>
  <button type="button" onClick={()=>{setIndex(2);setAcknowledge(true)}}>Modelllauf wechseln</button>
 </section>;
}

function CanonicalTimelineHarness(){
 const make=(times:number[]):CompositeTimelineFrame[]=>times.map(time=>({time,phase:'forecast',source:'QA original'}));
 const [frames,setFrames]=React.useState(()=>make([100,200,300]));
 const [live,setLive]=React.useState(false);
 const {index,selectIndex,selectTime,requestedTime,missing}=useCompositeTimelineSelection(frames,live,frames.length-1);
 const selected=frames[index];
 const trace=React.useRef<number[]>([]);
 React.useLayoutEffect(()=>{trace.current.push(selected?.time??-1);(window as any).__qaCanonicalCommits=[...trace.current]});
 return <section aria-label="Kanonische UTC-Auswahl">
  <select aria-label="UTC Auswahl" value={selected?.time??''} onChange={event=>{setLive(false);selectTime(Number(event.target.value))}}>{frames.map(frame=><option key={frame.time} value={frame.time}>{frame.time}</option>)}</select>
  <MapTimelineRange className="canonical-range" markerClassName="canonical-markers" index={index} count={frames.length} canAnimate={Boolean(frames.length)} rangeLabel="Kanonischer Zeitindex" valueText={String(selected?.time??'Keine Quelle')} countLabel={null} onSeek={next=>{setLive(false);selectIndex(next)}}/>
  <output data-testid="canonical-state">{JSON.stringify({index,time:selected?.time??null,requested:requestedTime??null,missing,live})}</output>
  <button onClick={()=>setFrames(make([50,100,200,300]))}>Früheren Termin einfügen</button>
  <button onClick={()=>{selectTime(200);setLive(false);setFrames(make([25,50,100,200,300]))}}>Auswahl und Katalog gleichzeitig</button>
  <button onClick={()=>setFrames(make([50,100,300]))}>Gewählten Termin entfernen</button>
  <button onClick={()=>setFrames([])}>Keine Quelldaten</button>
  <button onClick={()=>setFrames(make([50,100,200,300,400]))}>Neue bestätigte Daten</button>
  <button onClick={()=>setLive(true)}>Live aktivieren</button>
 </section>;
}

import {MidMapLibre,ImageQuadLayer,useMidMap} from '../../src/MapLibreCore';
function CaptureImageQaMap(){const map=useMidMap();React.useEffect(()=>{if(map)(window as any).__qaMap=map},[map]);return null}
/** Production image layer with an intentionally held network image. */
function ImageDecodeDeadlineHarness(){
 const [retry,setRetry]=React.useState(0);
 const [events,setEvents]=React.useState<string[]>([]);
 const url=retry?'/__qa-image-good.png':'/__qa-image-hold.png';
 return <><MidMapLibre center={[50.82,7.14]} zoom={7} className="current-surroundings-map" navigationControl={false}>
  <CaptureImageQaMap/><ImageQuadLayer key={retry} id="qa-held-image" url={url} bounds={[[50,6],[52,8]]}
   onReady={()=>setEvents(old=>[...old,'ready:'+url])} onError={()=>setEvents(old=>[...old,'error:'+url])}/>
 </MidMapLibre><output data-testid="qa-image-events">{JSON.stringify(events)}</output>
 <button onClick={()=>setRetry(value=>value+1)}>Bild erneut laden</button></>;
}
/** Two production maps in one long page, as in the scrolling app layout. */
function MapLifecycleHarness({real}:{real:boolean}){
 const [events,setEvents]=React.useState<string[]>([]);
 const far=<div style={{height:4200}}/>;
 if(real)return <><div data-qa-map="compact"><CurrentSurroundings lat={50.82} lon={7.14} timezone="Europe/Berlin" name="Niederkassel-Rheidt am Rhein" temperature={8} temperatureTime={now} onOpen={()=>{}}/></div>{far}<div data-qa-map="large"><MapWorkspacePanel lat={50.82} lon={7.14} timezone="Europe/Berlin" locationName="Niederkassel" analysis={null} thunder={null} isDay actualLocation={false} focusMode={false} unit="kmh" favorites={[]}/></div></>;
 return <><div data-qa-map="compact"><MidMapLibre center={[50.82,7.14]} zoom={7} className="current-surroundings-map" onStatus={status=>setEvents(old=>[...old,status])}>
  <CaptureImageQaMap/><ImageQuadLayer id="qa-lifecycle" url="/__qa-image-good.png" bounds={[[50,6],[52,8]]} onReady={()=>setEvents(old=>[...old,'painted'])}/>
 </MidMapLibre></div><output data-testid="qa-lifecycle-events">{JSON.stringify(events)}</output>{far}
 <div data-qa-map="large"><MidMapLibre center={[50.82,7.14]} zoom={6} className="current-surroundings-map">{null}</MidMapLibre></div></>;
}
/** Actual production component, with synchronous cleanup under test control. */
function OperaCleanupHarness(){
 const [mounted,setMounted]=React.useState(true);
 (window as any).__qaOperaCleanup=(action:string)=>flushSync(()=>{
  if(action==='unmount'){setMounted(false);return}
  const label=action==='mode'?'Wolken + Wetter':'Wetterbilder erneut laden';
  const button=Array.from(document.querySelectorAll('button')).find(node=>node.textContent?.trim()===label);
  if(!button)throw Error('Missing cleanup action '+action);
  button.click();
 });
 return mounted?<CurrentSurroundings lat={50.82} lon={7.14} timezone="Europe/Berlin" name="Niederkassel-Rheidt am Rhein" temperature={8} temperatureTime={now} onOpen={()=>{}}/>
  :<button onClick={()=>setMounted(true)}>Umfeld erneut anzeigen</button>;
}
import '../../src/styles.css';
import '../../src/midPresentation.css';
document.documentElement.dataset.midDesign=new URLSearchParams(location.search).get('design')||'next';
document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
const now=new Date(Math.floor(Date.now()/3600000)*3600000).toISOString();
createRoot(document.getElementById('root')!).render(new URLSearchParams(location.search).has('canonical-selection-probe')
 ? <CanonicalTimelineHarness/>
 : new URLSearchParams(location.search).has('opera-cleanup-probe')
 ? <OperaCleanupHarness/>
 : new URLSearchParams(location.search).has('map-lifecycle-probe')
 ? <MapLifecycleHarness real={new URLSearchParams(location.search).has('real')}/>
 : new URLSearchParams(location.search).has('image-decode-probe')
 ? <ImageDecodeDeadlineHarness/>
 : new URLSearchParams(location.search).has('cloud-callback-probe')
 ? <CloudFrameCallbackHarness/>
 : new URLSearchParams(location.search).has('timeline-probe')
 ? <TimelineSeekHarness/>
 : new URLSearchParams(location.search).has('surroundings')
 ? <CurrentSurroundings lat={50.82} lon={7.14} timezone="Europe/Berlin" name="Niederkassel-Rheidt am Rhein" temperature={8} temperatureTime={now} onOpen={(time,bounds)=>{document.body.dataset.surroundingsHandoff=JSON.stringify({time,bounds})}}/>
 : <MapWorkspacePanel lat={50.82} lon={7.14} timezone="Europe/Berlin" locationName="Niederkassel" analysis={{source:'dwd',observedAt:now,timeline:[now]} as any} thunder={null} isDay actualLocation={false} focusMode unit="kmh" favorites={[{id:'nk',name:'Niederkassel-Rheidt',latitude:50.82,longitude:7.14},{id:'outside',name:'Kürecik',latitude:38.35,longitude:38.79}]}/>);
