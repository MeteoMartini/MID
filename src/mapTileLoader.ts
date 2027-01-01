import {rasterTileRetryDelayMs} from './mapLayerRecovery';

/** One lost tile is asked for again on its own. Rebuilding the source instead drops every
 * tile that did arrive and repeats all requests to a service that is already struggling. */
export const MID_TILE_PROTOCOL='mid-tile';
const TILE_RETRIES=2,OUTAGE_AFTER=6;
const failuresInARow=new Map<string,number>();
// Tiles that arrived survive a rebuild of their layer, so only the gaps are requested again.
type LoadedTile={data:ArrayBuffer;cacheControl:string|null;expires:string|null};
const KEEP_MS=60_000,KEEP_TILES=96,arrived=new Map<string,{at:number;tile:LoadedTile}>();
const tileKey=(target:string)=>target.replace(/[?&]_mid_tile_attempt=\d+/,'');
const isTemporary=(status:number)=>status===429||status===502||status===503||status===504;

export function midTileUrl(url:string){return /\/api\/mid-worker\?/.test(url)?`${MID_TILE_PROTOCOL}://${url}`:url}

const pause=(ms:number,signal:AbortSignal)=>new Promise<void>((resolve,reject)=>{
 if(signal.aborted)return reject(signal.reason);
 const stop=()=>{clearTimeout(timer);reject(signal.reason)},timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms);
 signal.addEventListener('abort',stop,{once:true});
});

export async function loadMidTile({url}:{url:string},{signal}:AbortController):Promise<LoadedTile>{
 const target=url.slice(MID_TILE_PROTOCOL.length+3),service=/[?&]mode=([^&]+)/.exec(target)?.[1]??'',key=tileKey(target),kept=arrived.get(key);
 if(kept&&Date.now()-kept.at<KEEP_MS)return kept.tile;
 for(let attempt=0;;attempt++){
  let response:Response|undefined,problem:unknown;
  try{response=await fetch(target,{signal})}catch(error){if(signal.aborted)throw error;problem=error}
  if(response?.ok){
   const tile={data:await response.arrayBuffer(),cacheControl:response.headers.get('cache-control'),expires:response.headers.get('expires')};
   failuresInARow.delete(service);arrived.delete(key);arrived.set(key,{at:Date.now(),tile});
   if(arrived.size>KEEP_TILES)arrived.delete(arrived.keys().next().value!);
   return tile;
  }
  const failures=(failuresInARow.get(service)??0)+1;failuresInARow.set(service,failures);
  // During a real outage the layer's own bounded recovery is enough.
  const delay=(!response||isTemporary(response.status))&&attempt<TILE_RETRIES&&failures<OUTAGE_AFTER?rasterTileRetryDelayMs(attempt):null;
  if(delay===null)throw Object.assign(problem instanceof Error?problem:new Error(`Kartenkachel: HTTP ${response?.status}`),{status:response?.status??0});
  await pause(delay,signal);
 }
}
