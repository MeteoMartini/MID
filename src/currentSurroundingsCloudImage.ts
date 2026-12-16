import {useEffect,useState} from 'react';
import {deferSurroundingsCloudRead} from './surroundingsCloudScheduler';
import {matchesSurroundingsCloudRequest} from './surroundingsCloudOriginalGuard';
import {cloudWeatherRaster,nativeCloudWeatherPair,synopticCloudWeather,loadCloudWeatherField,type CloudWeatherData} from './cloudWeatherData';
import {loadEstablishedSynopticIndex,loadSynopticField,type SynopticFrame,type SynopticModel} from './nativeSynopticFields';
import {loadNativeIndex,loadNativeField,type NativeIndex} from './nativeModelFields';

export type SurroundingsCloudImage={
 url:string;
 bounds:[[number,number],[number,number]];
 model:string;
 run:string;
 validTime:string;
 temporalMethod:'original'|'cloud-linear';
 requestLatitude?:number;
 requestLongitude?:number;
 originalTimes?:[string,string];
 sigwxTime?:string;
};
export type SurroundingsCloudResult={image:SurroundingsCloudImage|null;loading:boolean;unavailable:boolean;times:number[];target:number|undefined};
type CloudInventory={established:Awaited<ReturnType<typeof loadEstablishedSynopticIndex>>|null;native:Awaited<ReturnType<typeof loadNativeIndex>>|null};
const HOUR=3600000,MAX_OFFSET=3*HOUR,MAX_RUN_AGE=24*HOUR;
const MODEL_PRIORITY=['icon-d2','icon-d2-ruc','icon-eu','icon'] as const;

/** Only a verified matching cloud/weather field within a meaningful current-weather window. */
export function admissibleSurroundingsCloudTime(validTime:string,run:string,now:number):boolean{
 const time=Date.parse(validTime),init=Date.parse(run);
 return Number.isFinite(time)&&Number.isFinite(init)&&Number.isFinite(now)&&
  time>=now-MAX_OFFSET&&time<=now+MAX_OFFSET&&
  init<=now+HOUR&&init>=now-MAX_RUN_AGE&&time>=init;
}
export function chooseSurroundingsCloudFrames(
 models:Record<string,SynopticModel>,now:number
):Array<{modelId:string;model:SynopticModel;ref:SynopticFrame;independent:boolean}>{
 const candidates:Array<{modelId:string;model:SynopticModel;ref:SynopticFrame;independent:boolean}>=[];
 for(const modelId of MODEL_PRIORITY){
  const model=models[modelId];
  if(!model)continue;
  const records=[
   ...(model.cloudWeatherFrames??[]).map(ref=>({ref,independent:true})),
   ...model.frames.filter(ref=>ref.cloudWeather===true).map(ref=>({ref,independent:false}))
  ].filter(item=>admissibleSurroundingsCloudTime(item.ref.time,model.run,now))
   .sort((a,b)=>Math.abs(Date.parse(a.ref.time)-now)-Math.abs(Date.parse(b.ref.time)-now));
  if(records[0])candidates.push({modelId,model,ref:records[0].ref,independent:records[0].independent});
 }
 // An exact UTC original outranks an interpolated product from a higher-priority model.
 // Within each class, preserve the established ICON family priority.
 return candidates.sort((a,b)=>Number(Date.parse(b.ref.time)===now)-Number(Date.parse(a.ref.time)===now));
}

/** The highest-priority exact original wins; otherwise preserve established source order. */
export function chooseSurroundingsCloudFrame(models:Record<string,SynopticModel>,now:number){
 return chooseSurroundingsCloudFrames(models,now)[0]??null;
}
function usableAtSite(data:CloudWeatherData,lat:number,lon:number):boolean{
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||data.lats.length<2||data.lons.length<2||
  lat<data.lats[0]||lat>data.lats.at(-1)!||lon<data.lons[0]||lon>data.lons.at(-1)!)return false;
 const row=Math.max(0,Math.min(data.lats.length-1,Math.round((lat-data.lats[0])/(data.lats[1]-data.lats[0]))));
 const col=Math.max(0,Math.min(data.lons.length-1,Math.round((lon-data.lons[0])/(data.lons[1]-data.lons[0]))));
 const idx=row*data.lons.length+col;
 return Number.isFinite(data.cloud[idx])&&Number.isFinite(data.weather[idx]);
}
/** SHA-bound same-run temporal visualization. Only cloud fraction is continuous.
 * WMO 4677 categories are NEVER interpolated; abrupt cloud changes retain an original.
 */
export function interpolateVerifiedSurroundingsCloud(earlier:CloudWeatherData,later:CloudWeatherData,target:number):CloudWeatherData|null{
 const a=Date.parse(earlier.time),b=Date.parse(later.time);
 if(!Number.isFinite(a)||!Number.isFinite(b)||!Number.isFinite(target)||
  !(a<target&&target<b)||b-a>HOUR||b-a<15*60000||
  earlier.run!==later.run||earlier.model!==later.model||
  earlier.lats.length!==later.lats.length||earlier.lons.length!==later.lons.length||
  earlier.cloud.length!==later.cloud.length||earlier.weather.length!==later.weather.length||
  earlier.cloud.length!==earlier.lats.length*earlier.lons.length||
  earlier.lats.some((v,i)=>v!==later.lats[i])||earlier.lons.some((v,i)=>v!==later.lons[i]))return null;
 const ratio=(target-a)/(b-a),nearest=ratio<=.5?earlier:later;
 const cloud=earlier.cloud.map((v,i)=>{
  const next=later.cloud[i];if(v===null||next===null||!Number.isFinite(v)||!Number.isFinite(next))return null;
  if(v<0||v>100||next<0||next>100)return null;
  const w1=earlier.weather[i],w2=later.weather[i];
  if(Math.abs(next-v)>40||(w1!==null&&w2!==null&&w1!==w2))return nearest.cloud[i]??null;
  return Math.max(0,Math.min(100,Math.round((v+(next-v)*ratio)*10)/10));
 });
 return {...nearest,time:new Date(target).toISOString(),cloud,weather:[...nearest.weather]};
}

function displayCloudFrame(data:CloudWeatherData,label:string,lat:number,lon:number,now:number,temporal?:{originalTimes:[string,string];sigwxTime:string}):SurroundingsCloudImage{
 if(Date.parse(data.time)!==now||!admissibleSurroundingsCloudTime(data.time,data.run,now)||!usableAtSite(data,lat,lon))
  throw new Error('Für den gewählten Ort und Zeitpunkt kein verifiziertes Modellfeld verfügbar.');
 const url=cloudWeatherRaster(data,'pseudo');
 if(!url.startsWith('data:image/png'))throw new Error('Modellbild nicht bereit.');
 return {url,bounds:[[data.lats[0],data.lons[0]],[data.lats.at(-1)!,data.lons.at(-1)!]],model:label,run:data.run,validTime:data.time,temporalMethod:temporal?'cloud-linear':'original',...(temporal?temporal:{})};
}
export async function loadVerifiedSurroundingsCloud(lat:number,lon:number,now:number,signal:AbortSignal,inventory?:CloudInventory):Promise<SurroundingsCloudImage>{
 try{
  const established=inventory?inventory.established:await loadEstablishedSynopticIndex(signal);
  if(!established)throw Error('Kein verifizierter Synoptik-Katalog.');
  const {index,base}=established;
  // A time-valid ICON-D2 field may be geographically invalid at the user's site.
  // Try the next SHA-verified model instead of falling back directly to native D2.
  for(const selected of chooseSurroundingsCloudFrames(index.models,now)){
   const {modelId,model,ref,independent}=selected;
   try{
    // A 15-minute selector is not a native 15-minute dataset.
    // Render only exact SHA-bound source frames. Missing slots remain NoData:
    // never create temporal cloud animation or borrow a WMO SigWx category.
    if(Date.parse(ref.time)!==now)continue;
    const exact=independent
     ?await loadCloudWeatherField(base,modelId,model,ref,signal)
     :synopticCloudWeather(await loadSynopticField(base,modelId,model,ref,signal));
    return displayCloudFrame(exact,model.label,lat,lon,now);
   }catch(error){if(signal.aborted)throw error}
  }
 }catch(error){if(signal.aborted)throw error}
 // Retain the established SHA-validated ICON-D2 paired original fields as a fallback.
 const native=inventory?inventory.native:await loadNativeIndex(signal);
 if(!native)throw Error('Kein verifizierter nativer Kartenindex.');
 const {index,base}=native;
 const cloudRefs=index.products.cloud?.frames??[],weatherRefs=index.products.sigwx?.frames??[];
 const paired=cloudRefs.filter(ref=>Date.parse(ref.time)===now&&weatherRefs.some(other=>other.time===ref.time)&&admissibleSurroundingsCloudTime(ref.time,index.run,now))
  .sort((a,b)=>Math.abs(Date.parse(a.time)-now)-Math.abs(Date.parse(b.time)-now));
 const ref=paired[0],weather=ref&&weatherRefs.find(other=>other.time===ref.time);
 if(!ref||!weather)throw new Error('Kein originales Wolken- und SigWx-Feld für genau diesen Termin vorhanden.');
 const [cloudField,weatherField]=await Promise.all([
  loadNativeField(index,base,ref,'cloud',signal),loadNativeField(index,base,weather,'sigwx',signal)
 ]);
 return displayCloudFrame(nativeCloudWeatherPair(cloudField,weatherField),'DWD ICON-D2',lat,lon,now);
}
/** Only catalogue-admitted *paired* original validity times. No time rounding of
 * source references; full quarter-hour coverage is required before using that cadence.
 * The current catalogue schemas admit integer model hours, so hourly is normal.
 * A selected file still requires byte/hash/grid/site verification before display.
 */
export function chooseSurroundingsCloudTimeline(
 models:Record<string,SynopticModel>,native:NativeIndex|null,now:number,rejected:readonly number[]=[]
):number[]{
 if(!Number.isFinite(now))return [];
 const advertised=new Set<number>(),blocked=new Set(rejected);
 const add=(time:string,run:string)=>{
  const epoch=Date.parse(time);
  if(epoch>now&&admissibleSurroundingsCloudTime(time,run,now)&&!blocked.has(epoch))advertised.add(epoch);
 };
 for(const id of MODEL_PRIORITY){
  const model=models[id];
  if(!model)continue;
  for(const ref of model.cloudWeatherFrames??[])add(ref.time,model.run);
  for(const ref of model.frames)if(ref.cloudWeather===true)add(ref.time,model.run);
 }
 if(native){
  const weatherTimes=new Set((native.products.sigwx?.frames??[]).map(ref=>ref.time));
  for(const ref of native.products.cloud?.frames??[])if(weatherTimes.has(ref.time))add(ref.time,native.run);
 }
 const quarter=15*60000,firstQuarter=(Math.floor(now/quarter)+1)*quarter;
 const quarters=Array.from({length:9},(_,i)=>firstQuarter+i*quarter);
 if(quarters.every(time=>advertised.has(time)))return quarters;
 const firstHour=(Math.floor(now/HOUR)+1)*HOUR;
 return Array.from({length:3},(_,i)=>firstHour+i*HOUR).filter(time=>advertised.has(time));
}

export function selectSurroundingsCloudTime(times:readonly number[],requested:number|undefined):number|undefined{
 if(requested!==undefined&&Number.isFinite(requested)){
  if(times.includes(requested))return requested;
  return times.find(time=>time>requested)??times[0];
 }
 return times[0];
}

export function useSurroundingsCloudImage(enabled:boolean,lat:number,lon:number,now:number,requestedTime?:number):SurroundingsCloudResult{
 const catalogueKey=enabled&&Number.isFinite(now)&&Number.isFinite(lat)&&Number.isFinite(lon)
  ?JSON.stringify([lat,lon,Math.floor(now/HOUR)]):'';
 const [catalogue,setCatalogue]=useState<{key:string;inventory:CloudInventory|null}>();
 const [rejected,setRejected]=useState<{key:string;times:number[]}>({key:'',times:[]});
 const [result,setResult]=useState<{key:string;image:SurroundingsCloudImage|null;loading:boolean;unavailable:boolean}>({key:'',image:null,loading:enabled,unavailable:false});
 // One bounded metadata discovery per active location/hour, not per slider tick.
 // Keep independent provider failure isolated; no eager raster download.
 useEffect(()=>{
  if(!catalogueKey){setCatalogue(undefined);setRejected({key:'',times:[]});setResult({key:'',image:null,loading:false,unavailable:false});return}
  const controller=new AbortController();
  // Each inventory can complete independently; a stalled fallback must not
  // erase an already validated established catalogue on the shared deadline.
  let established:CloudInventory['established']=null,native:CloudInventory['native']=null;
  const finish=()=>{
   if(!controller.signal.aborted)setCatalogue({key:catalogueKey,inventory:established||native?{established,native}:null});
  };
  const timeout=window.setTimeout(()=>{finish();controller.abort()},18000);
  const a=loadEstablishedSynopticIndex(controller.signal).then(value=>{if(!controller.signal.aborted)established=value});
  const b=loadNativeIndex(controller.signal).then(value=>{if(!controller.signal.aborted)native=value});
  void Promise.allSettled([a,b]).then(finish).finally(()=>window.clearTimeout(timeout));
  return()=>{window.clearTimeout(timeout);controller.abort()};
 },[catalogueKey]);
 const inventory=catalogueKey&&catalogue&&catalogue.key===catalogueKey?catalogue.inventory:undefined;
 const blocked=rejected.key===catalogueKey?rejected.times:[];
 const times=inventory?chooseSurroundingsCloudTimeline(inventory.established?.index.models??{},inventory.native?.index??null,now,blocked):[];
 const target=selectSurroundingsCloudTime(times,requestedTime);
 const requestKey=target!==undefined&&inventory?JSON.stringify([catalogueKey,target]):'';
 useEffect(()=>{
  if(!requestKey||!inventory||target===undefined)return;
  const controller=new AbortController();
  const validPrevious=(image:SurroundingsCloudImage)=>matchesSurroundingsCloudRequest(image,lat,lon,target)&&admissibleSurroundingsCloudTime(image.validTime,image.run,target);
  setResult(previous=>previous.image&&Date.parse(previous.image.validTime)===target&&admissibleSurroundingsCloudTime(previous.image.validTime,previous.image.run,target)&&validPrevious(previous.image)
   ?{...previous,key:requestKey,loading:true,unavailable:false}
   :{key:requestKey,image:null,loading:true,unavailable:false});
  const fail=()=>setResult(previous=>previous.key===requestKey&&previous.image&&validPrevious(previous.image)
   ?{...previous,loading:false,unavailable:true}:{key:requestKey,image:null,loading:false,unavailable:true});
  let requestTimeout:number|undefined;
  const cancelPending=deferSurroundingsCloudRead(()=>{
   if(controller.signal.aborted)return;
   requestTimeout=window.setTimeout(()=>{
    if(!controller.signal.aborted){fail();controller.abort()}
   },18000);
   void loadVerifiedSurroundingsCloud(lat,lon,target,controller.signal,inventory).then(image=>{
    if(controller.signal.aborted)return;
    const next={...image,requestLatitude:lat,requestLongitude:lon};
    setResult(previous=>{
     // Identical bytes and provenance reuse the image identity. A successful
     // refresh must not wait for a new GPU acknowledgement if MapLibre's
     // unchanged image dependencies intentionally skip a second upload.
     const old=previous.image,same=old&&validPrevious(old)&&old.model===next.model&&old.run===next.run&&old.validTime===next.validTime&&
      old.temporalMethod===next.temporalMethod&&old.url===next.url&&
      old.bounds[0][0]===next.bounds[0][0]&&old.bounds[0][1]===next.bounds[0][1]&&old.bounds[1][0]===next.bounds[1][0]&&old.bounds[1][1]===next.bounds[1][1];
     return {key:requestKey,image:same?old:next,loading:false,unavailable:false};
    });
   }).catch(()=>{if(!controller.signal.aborted)fail()})
    .finally(()=>{if(requestTimeout!==undefined)window.clearTimeout(requestTimeout)});
  });
  return()=>{
   cancelPending();
   if(requestTimeout!==undefined)window.clearTimeout(requestTimeout);
   controller.abort();
  };
 },[requestKey,inventory,lat,lon,target]);
 // A catalogue reference is not local coverage. Reject a failed selection once
 // for this catalogue/location, then navigate to another available original.
 // A still-valid identical original can remain visible during a failed refresh.
 useEffect(()=>{
  if(requestKey&&result.key===requestKey&&result.unavailable&&!result.image&&target!==undefined){
   setRejected(previous=>previous.key===catalogueKey&&previous.times.includes(target)?previous:
    {key:catalogueKey,times:[...(previous.key===catalogueKey?previous.times:[]),target]});
  }
 },[requestKey,result.key,result.unavailable,result.image,target,catalogueKey]);
 const active=result.key===requestKey&&Boolean(requestKey);
 const image=enabled&&target!==undefined&&result.image&&matchesSurroundingsCloudRequest(result.image,lat,lon,target)&&admissibleSurroundingsCloudTime(result.image.validTime,result.image.run,now)?result.image:null;
 return {image,loading:enabled&&(inventory===undefined||target!==undefined&&(!active||result.loading)),
  unavailable:enabled&&(inventory===null||Boolean(inventory&&!times.length)||active&&result.unavailable),times,target};
}
