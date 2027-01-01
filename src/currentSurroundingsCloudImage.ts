import {useEffect,useMemo,useState} from 'react';
import {MID_MAP_CACHE_MAX_BYTES} from './verifiedMapFrameCache';
import {deferSurroundingsCloudRead} from './surroundingsCloudScheduler';
import {matchesSurroundingsCloudRequest,isSurroundingsCloudRunFresh} from './surroundingsCloudOriginalGuard';
import {cloudWeatherRaster,nativeCloudWeatherPair,synopticCloudWeather,loadCloudWeatherField,type CloudWeatherData} from './cloudWeatherData';
import {loadEstablishedSynopticIndex,loadSynopticIndex,loadSynopticField,type SynopticFrame,type SynopticModel} from './nativeSynopticFields';
import {loadRucSynopticIndex} from './rucSynopticFields';
import {loadNativeIndex,loadNativeField,type NativeIndex} from './nativeModelFields';

export type SurroundingsCloudImage={
 url:string;
 bounds:[[number,number],[number,number]];
 model:string;
 modelId:string;
 run:string;
 validTime:string;
 temporalMethod:'original'|'cloud-linear';
 requestLatitude?:number;
 requestLongitude?:number;
 originalTimes?:[string,string];
 sigwxTime?:string;
};
export type SurroundingsCloudResult={image:SurroundingsCloudImage|null;loading:boolean;unavailable:boolean;times:number[];target:number|undefined;retry?:()=>void};
/** Local prepared images only. The caller scopes this cache to a freshly read
 * catalogue and location; it never supplies model metadata or speculative data. */
export function createSurroundingsCloudImageCache(){
 const images=new Map<number,SurroundingsCloudImage>();
 const remember=(image:SurroundingsCloudImage)=>{
  const time=Date.parse(image.validTime);images.delete(time);
  if(!Number.isFinite(time)||image.url.length*2>MID_MAP_CACHE_MAX_BYTES)return;
  images.set(time,image);
  const bytes=()=>Array.from(images.values()).reduce((sum,value)=>sum+value.url.length*2,0);
  while(images.size>3||bytes()>MID_MAP_CACHE_MAX_BYTES)images.delete(images.keys().next().value!);
 };
 return {remember,get:(time:number)=>images.get(time)};
}
// Current admitted catalogues are hourly. Higher cadence requires a separately
// qualified native paired inventory; do not infer it from temperature or radar.
export const SURROUNDINGS_CLOUD_HORIZON_HOURS=6;
type CloudInventory={established:Awaited<ReturnType<typeof loadSynopticIndex>>|null;native:Awaited<ReturnType<typeof loadNativeIndex>>|null};
const HOUR=3600000,MAX_OFFSET=3*HOUR;
const MODEL_PRIORITY=['icon-d2-ruc','icon-d2','icon-eu','icon'] as const;

/** Only a verified matching cloud/weather field within a meaningful current-weather window. */
export function admissibleSurroundingsCloudTime(validTime:string,run:string,now:number,referenceNow=now,modelId?:string):boolean{
 const time=Date.parse(validTime),init=Date.parse(run);
 return Number.isFinite(time)&&Number.isFinite(init)&&Number.isFinite(now)&&Number.isFinite(referenceNow)&&
  time>=now-MAX_OFFSET&&time<=now+MAX_OFFSET&&
  isSurroundingsCloudRunFresh(modelId,run,referenceNow)&&time>=init;
}
export function chooseSurroundingsCloudFrames(
 models:Record<string,SynopticModel>,now:number,referenceNow=now
):Array<{modelId:string;model:SynopticModel;ref:SynopticFrame;independent:boolean}>{
 const candidates:Array<{modelId:string;model:SynopticModel;ref:SynopticFrame;independent:boolean}>=[];
 for(const modelId of MODEL_PRIORITY){
  const model=models[modelId];
  if(!model)continue;
  const records=[
   ...(model.cloudWeatherFrames??[]).map(ref=>({ref,independent:true})),
   ...model.frames.filter(ref=>ref.cloudWeather===true).map(ref=>({ref,independent:false}))
  ].filter(item=>admissibleSurroundingsCloudTime(item.ref.time,model.run,now,referenceNow,modelId))
   .sort((a,b)=>Math.abs(Date.parse(a.ref.time)-now)-Math.abs(Date.parse(b.ref.time)-now));
  for(const record of records.filter(item=>Date.parse(item.ref.time)===now))candidates.push({modelId,model,...record});
  if(records[0]&&!records.some(item=>Date.parse(item.ref.time)===now))candidates.push({modelId,model,...records[0]});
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

function displayCloudFrame(data:CloudWeatherData,label:string,lat:number,lon:number,now:number,referenceNow:number,cloudsOnly=false):SurroundingsCloudImage{
 if(Date.parse(data.time)!==now||!admissibleSurroundingsCloudTime(data.time,data.run,now,referenceNow,data.model)||!usableAtSite(data,lat,lon))
  throw new Error('Für den gewählten Ort und Zeitpunkt kein verifiziertes Modellfeld verfügbar.');
 // Below a radar nowcast only the cloud cover is wanted: model weather colours
 // must not read as a second, competing precipitation source.
 if(cloudsOnly)data={...data,weather:data.weather.map(()=>null)};
 const url=cloudWeatherRaster(data,'pseudo');
 if(!url.startsWith('data:image/png'))throw new Error('Modellbild nicht bereit.');
 return {url,bounds:[[data.lats[0],data.lons[0]],[data.lats.at(-1)!,data.lons.at(-1)!]],model:label,modelId:data.model,run:data.run,validTime:data.time,temporalMethod:'original'};
}
const SURROUNDINGS_CLOUD_READ_TIMEOUT_MS=18000;

export async function loadVerifiedSurroundingsCloud(lat:number,lon:number,now:number,signal:AbortSignal,inventory?:CloudInventory,referenceNow=now,cloudsOnly=false):Promise<SurroundingsCloudImage>{
 if(signal.aborted)throw signal.reason??Error('Abruf abgebrochen.');
 const deadline=performance.now()+SURROUNDINGS_CLOUD_READ_TIMEOUT_MS;
 const nativePairAt=(native:CloudInventory['native'])=>{
  if(!native)return null;
  const {index,base}=native;
  const cloudRefs=index.products.cloud?.frames??[],weatherRefs=index.products.sigwx?.frames??[];
  const ref=cloudRefs.find(ref=>Date.parse(ref.time)===now&&weatherRefs.some(other=>other.time===ref.time)&&admissibleSurroundingsCloudTime(ref.time,index.run,now,referenceNow));
  const weather=ref&&weatherRefs.find(other=>other.time===ref.time);
  return ref&&weather?{index,base,ref,weather}:null;
 };
 const knownNative=inventory?nativePairAt(inventory.native):null;
 let remainingAttempts=inventory?Number(Boolean(knownNative)):1;
 // Reserve time for each remaining exact, admitted alternative inside the
 // existing shared deadline. No overlapping provider downloads; abort only
 // this attempt on expiry. A real request abort must cancel the whole chain.
 const attempt=async<T>(work:(childSignal:AbortSignal)=>Promise<T>,preferredRuc=false):Promise<T>=>{
  if(signal.aborted)throw signal.reason??Error('Abruf abgebrochen.');
  const slots=Math.max(1,remainingAttempts--),remaining=deadline-performance.now();
  // RUC composites are substantially larger than standalone cloud/SigWx
  // records. When alternatives exist, reserve half for the fallback chain
  // and give the preferred RUC at least half, rather than starving it as
  // more (smaller) alternatives become available.
  const budget=remaining*(preferredRuc?Math.max(.5,1/slots):1/slots);
  if(budget<=0)throw Error('Modellfeld-Abruffrist überschritten.');
  const controller=new AbortController(),child=controller.signal;
  const abort=()=>controller.abort(signal.reason);
  const timeout=setTimeout(()=>controller.abort(new DOMException('Modellfeld-Abruffrist überschritten.','TimeoutError')),budget);
  signal.addEventListener('abort',abort,{once:true});
  try{
   if(signal.aborted)abort();
   if(child.aborted)throw child.reason;
   const stopped=new Promise<never>((_,reject)=>child.addEventListener('abort',()=>reject(child.reason),{once:true}));
   const value=await Promise.race([stopped,work(child)]);
   if(child.aborted)throw child.reason;
   return value;
  }finally{
   clearTimeout(timeout);signal.removeEventListener('abort',abort);
   // Also cancel a still-pending native partner after its peer rejects.
   controller.abort();
  }
 };
 let nativeTried=false;
 const nativeFallback=async()=>{
  nativeTried=true;
  if(inventory&&!knownNative)throw Error('Kein originales Wolken- und SigWx-Feld für genau diesen Termin vorhanden.');
  return attempt(async signal=>{
   const paired=inventory?knownNative:nativePairAt(await loadNativeIndex(signal));
   if(signal.aborted)throw signal.reason??Error('Abruf abgebrochen.');
   if(!paired)throw Error('Kein originales Wolken- und SigWx-Feld für genau diesen Termin vorhanden.');
   const {index,base,ref,weather}=paired;
   const [cloudField,weatherField]=await Promise.all([
    loadNativeField(index,base,ref,'cloud',signal),loadNativeField(index,base,weather,'sigwx',signal)
   ]);
   if(signal.aborted)throw signal.reason??Error('Abruf abgebrochen.');
   return displayCloudFrame(nativeCloudWeatherPair(cloudField,weatherField),'DWD ICON-D2',lat,lon,now,referenceNow,cloudsOnly);
  });
 };
 try{
  const established=inventory?inventory.established:await loadSynopticIndex(signal);
  if(!established)throw Error('Kein verifizierter Synoptik-Katalog.');
  const {index,base}=established;
  const candidates=chooseSurroundingsCloudFrames(index.models,now,referenceNow);
  remainingAttempts+=candidates.filter(selected=>Date.parse(selected.ref.time)===now).length;
  // A time-valid ICON-D2 field may be geographically invalid at the user's site.
  for(const selected of candidates){
   const {modelId,model,ref,independent}=selected;
   // A 15-minute selector is not a native 15-minute dataset.
   // Render only exact SHA-bound source frames.
   if(Date.parse(ref.time)!==now)continue;
   // Exact native ICON-D2 precedes the coarser regional/global alternatives.
   if(!nativeTried&&(modelId==='icon-eu'||modelId==='icon')){
    try{return await nativeFallback()}catch(error){if(signal.aborted)throw error}
   }
   try{
    return await attempt(async signal=>{
     const exact=independent
      ?await loadCloudWeatherField(base,modelId,model,ref,signal)
      :synopticCloudWeather(await loadSynopticField(base,modelId,model,ref,signal));
     if(signal.aborted)throw signal.reason??Error('Abruf abgebrochen.');
     return displayCloudFrame(exact,model.label,lat,lon,now,referenceNow,cloudsOnly);
    },modelId==='icon-d2-ruc');
   }catch(error){if(signal.aborted)throw error}
  }
 }catch(error){if(signal.aborted)throw error}
 if(!nativeTried)return nativeFallback();
 throw Error('Kein verifiziertes Wolken- und SigWx-Original für Ort und Termin vorhanden.');
}
/** Hourly original candidates, inclusive current UTC hour through +06.
 * Current verified catalogue schemas do not admit subhourly paired fields.
 * A catalogue candidate is not yet a locally verified raster. */
export function chooseSurroundingsCloudTimeline(
 models:Record<string,SynopticModel>,native:NativeIndex|null,now:number,rejected:readonly number[]=[]
):number[]{
 if(!Number.isFinite(now))return [];
 const start=Math.floor(now/HOUR)*HOUR,end=start+SURROUNDINGS_CLOUD_HORIZON_HOURS*HOUR;
 const advertised=new Set<number>(),blocked=new Set(rejected);
 const add=(time:string,run:string,modelId?:string)=>{
  const epoch=Date.parse(time);
  if(epoch>=start&&epoch<=end&&epoch%HOUR===0&&admissibleSurroundingsCloudTime(time,run,epoch,now,modelId)&&!blocked.has(epoch))advertised.add(epoch);
 };
 for(const id of MODEL_PRIORITY){
  const model=models[id];
  if(!model)continue;
  for(const ref of model.cloudWeatherFrames??[])add(ref.time,model.run,id);
  for(const ref of model.frames)if(ref.cloudWeather===true)add(ref.time,model.run,id);
 }
 if(native){
  const weatherTimes=new Set((native.products.sigwx?.frames??[]).map(ref=>ref.time));
  for(const ref of native.products.cloud?.frames??[])if(weatherTimes.has(ref.time))add(ref.time,native.run);
 }
 return Array.from({length:SURROUNDINGS_CLOUD_HORIZON_HOURS+1},(_,i)=>start+i*HOUR).filter(time=>advertised.has(time));
}

export function selectSurroundingsCloudTime(times:readonly number[],requested:number|undefined):number|undefined{
 if(requested!==undefined&&Number.isFinite(requested)){
  if(times.includes(requested))return requested;
  return times.find(time=>time>requested)??times[0];
 }
 return times[0];
}

/** Background for a radar term: nearest real original within the main map's
 * 90-minute tolerance (nearestUnifiedTime). Its own validity is always shown. */
export function nearestSurroundingsCloudTime(times:readonly number[],requested:number|undefined):number|undefined{
 if(requested===undefined||!Number.isFinite(requested))return undefined;
 const nearest=[...times].sort((a,b)=>Math.abs(a-requested)-Math.abs(b-requested)||a-b)[0];
 return nearest!==undefined&&Math.abs(nearest-requested)<=90*60000?nearest:undefined;
}

export function surroundingsCloudRetryScope(enabled:boolean,loading:boolean,unavailable:boolean,hasImage:boolean,target:number|undefined):'catalogue'|'frame'|undefined{
 if(!enabled||loading||!unavailable||hasImage)return undefined;
 return target!==undefined&&Number.isFinite(target)?'frame':'catalogue';
}

export function useSurroundingsCloudImage(enabled:boolean,lat:number,lon:number,now:number,requestedTime?:number,cloudsOnly=false):SurroundingsCloudResult{
 const [catalogueRetry,setCatalogueRetry]=useState(0);
 const [frameRetry,setFrameRetry]=useState(0);
 const catalogueKey=enabled&&Number.isFinite(now)&&Number.isFinite(lat)&&Number.isFinite(lon)
  ?JSON.stringify([lat,lon,Math.floor(now/HOUR),catalogueRetry]):'';
 const [catalogue,setCatalogue]=useState<{key:string;inventory:CloudInventory|null}>();
 const [result,setResult]=useState<{key:string;image:SurroundingsCloudImage|null;loading:boolean;unavailable:boolean}>({key:'',image:null,loading:enabled,unavailable:false});
 // One bounded metadata discovery per active location/hour, not per slider tick.
 // Keep independent provider failure isolated; no eager raster download.
 useEffect(()=>{
  if(!catalogueKey){setCatalogue(undefined);setResult({key:'',image:null,loading:false,unavailable:false});return}
  const controller=new AbortController();
  // Each inventory can complete independently; a stalled fallback must not
  // erase an already validated established catalogue on the shared deadline.
  let established:Awaited<ReturnType<typeof loadEstablishedSynopticIndex>>|null=null;
  let ruc:SynopticModel|null=null,native:CloudInventory['native']=null;
  const finish=()=>{
   if(controller.signal.aborted)return;
   const synoptic=established||ruc?{index:{schema:'mid.synoptic.fields.v1' as const,models:{...established?.index.models,...(ruc?{'icon-d2-ruc':ruc}:{})}},base:established?.base??''}:null;
   setCatalogue({key:catalogueKey,inventory:synoptic||native?{established:synoptic,native}:null});
  };
  const timeout=window.setTimeout(()=>{finish();controller.abort()},18000);
  const a=loadEstablishedSynopticIndex(controller.signal).then(value=>{if(!controller.signal.aborted)established=value});
  const r=loadRucSynopticIndex(controller.signal).then(value=>{if(!controller.signal.aborted)ruc=value});
  const b=loadNativeIndex(controller.signal).then(value=>{if(!controller.signal.aborted)native=value});
  void Promise.allSettled([a,b,r]).then(finish).finally(()=>window.clearTimeout(timeout));
  return()=>{window.clearTimeout(timeout);controller.abort()};
 },[catalogueKey]);
 const inventory=catalogueKey&&catalogue&&catalogue.key===catalogueKey?catalogue.inventory:undefined;
 const prepared=useMemo(()=>createSurroundingsCloudImageCache(),[inventory,lat,lon]);
 const times=inventory?chooseSurroundingsCloudTimeline(inventory.established?.index.models??{},inventory.native?.index??null,now):[];
 const target=cloudsOnly?nearestSurroundingsCloudTime(times,requestedTime):selectSurroundingsCloudTime(times,requestedTime);
 const rucRun=inventory?.established?.index.models['icon-d2-ruc']?.run;
 const rucFresh=Boolean(rucRun&&isSurroundingsCloudRunFresh('icon-d2-ruc',rucRun,now));
 const requestKey=target!==undefined&&inventory?JSON.stringify([catalogueKey,target,frameRetry,rucFresh]):'';
 useEffect(()=>{
  if(!requestKey||!inventory||target===undefined)return;
  const controller=new AbortController();
  const referenceNow=Date.now(); // Run age follows the actual wall clock, not the selected future validity.
  const validPrevious=(image:SurroundingsCloudImage)=>matchesSurroundingsCloudRequest(image,lat,lon,target)&&admissibleSurroundingsCloudTime(image.validTime,image.run,target,referenceNow,image.modelId);
  const cached=prepared.get(target);
  if(cached&&validPrevious(cached)){
   prepared.remember(cached);
   setResult({key:requestKey,image:cached,loading:false,unavailable:false});
   return()=>controller.abort();
  }
  setResult(previous=>previous.key===requestKey&&previous.image&&Date.parse(previous.image.validTime)===target&&validPrevious(previous.image)
   ?{...previous,key:requestKey,loading:true,unavailable:false}
   :{key:requestKey,image:null,loading:true,unavailable:false});
  const fail=()=>setResult(previous=>previous.key===requestKey&&previous.image&&validPrevious(previous.image)
   ?{...previous,loading:false,unavailable:true}:{key:requestKey,image:null,loading:false,unavailable:true});
  let requestTimeout:number|undefined;
  const cancelPending=deferSurroundingsCloudRead(()=>{
   if(controller.signal.aborted)return;
   requestTimeout=window.setTimeout(()=>{
    if(!controller.signal.aborted){fail();controller.abort()}
   },SURROUNDINGS_CLOUD_READ_TIMEOUT_MS);
   void loadVerifiedSurroundingsCloud(lat,lon,target,controller.signal,inventory,referenceNow,cloudsOnly).then(image=>{
    if(controller.signal.aborted)return;
    const next={...image,requestLatitude:lat,requestLongitude:lon};
    prepared.remember(next);
    setResult(previous=>{
     // Identical bytes and provenance reuse the image identity. A successful
     // refresh must not wait for a new GPU acknowledgement if MapLibre's
     // unchanged image dependencies intentionally skip a second upload.
     const old=previous.image,same=old&&validPrevious(old)&&old.model===next.model&&old.modelId===next.modelId&&old.run===next.run&&old.validTime===next.validTime&&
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
 // The key changes on every selected validity or UTC-hour transition; minute ticks must not restart transport.
 },[requestKey,inventory,lat,lon,target,prepared,cloudsOnly]);
 // Transport/coverage failures are not proof that an advertised original is absent.
 // Keep the selected UTC slot; only a user action can retry or choose another slot.
 const active=result.key===requestKey&&Boolean(requestKey);
 const image=enabled&&active&&target!==undefined&&result.image&&matchesSurroundingsCloudRequest(result.image,lat,lon,target)&&admissibleSurroundingsCloudTime(result.image.validTime,result.image.run,target,now,result.image.modelId)?result.image:null;
 const loading=enabled&&(inventory===undefined||target!==undefined&&(!active||result.loading));
 const unavailable=enabled&&(inventory===null||Boolean(inventory&&!times.length)||active&&result.unavailable);
 const retryScope=surroundingsCloudRetryScope(enabled,loading,unavailable,Boolean(image),target);
 return {image,loading,unavailable,times,target,...(retryScope?{retry:()=>{
  // Keep the promoted retry scopes: retrying an advertised frame must not
  // replace its selected UTC by rediscovering a catalogue that retired it.
  if(retryScope==='catalogue')setCatalogueRetry(value=>value+1);
  else setFrameRetry(value=>value+1);
 }}:{})};
}
