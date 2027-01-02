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

// DWD draws these sums as contours from a 0.25° grid and leaves up to half a grid cell empty
// along the edge of every image. Asking for a wider image and cutting it back closes the gaps.
const COARSE_CONTOUR=/[?&]layers=(?:dwd%3A|dwd:)?a?icon_reg025_fd_sl_TOTPREC(?!24H)/i,HALF_CELL_M=.125*111_320,MAX_MARGIN=256,EARTH_M=6378137;
export function tileMargin(target:string):{url:string;margin:number}|null{
 if(!COARSE_CONTOUR.test(target))return null;
 const query=new URLSearchParams(target.slice(target.indexOf('?')+1)),box=(query.get('bbox')??'').split(',').map(Number),size=Number(query.get('width'));
 if(box.length!==4||!box.every(Number.isFinite)||!(size>0)||Number(query.get('height'))!==size||!(box[2]>box[0]))return null;
 // Mercator stretches the cell north–south with latitude.
 const stretch=Math.cosh(Math.max(Math.abs(box[1]),Math.abs(box[3]))/EARTH_M),metres=(box[2]-box[0])/size,margin=Math.min(MAX_MARGIN,Math.ceil(HALF_CELL_M*stretch/metres)+4),by=margin*metres;
 const limit=Math.PI*EARTH_M;if(box[0]-by<-limit||box[1]-by<-limit||box[2]+by>limit||box[3]+by>limit)return null;
 const wide=[box[0]-by,box[1]-by,box[2]+by,box[3]+by].join(',');
 return{margin,url:target.replace(/([?&]bbox=)[^&]*/i,`$1${wide}`).replace(/([?&](?:width|height)=)\d+/gi,`$1${size+2*margin}`)};
}

export async function loadMidTile(request:{url:string},control:AbortController):Promise<Omit<LoadedTile,'data'>&{data:ArrayBuffer|ImageBitmap}>{
 const target=request.url.slice(MID_TILE_PROTOCOL.length+3),wide=typeof createImageBitmap==='function'?tileMargin(target):null;
 if(!wide)return fetchMidTile(target,control);
 const tile=await fetchMidTile(wide.url,control),image=await createImageBitmap(new Blob([tile.data],{type:'image/png'})),side=image.width-2*wide.margin;
 // An image of another size than asked for cannot be cut reliably: show the plain tile.
 if(image.width!==image.height||!wide.url.includes(`width=${image.width}`)){image.close();return fetchMidTile(target,control)}
 const data=await createImageBitmap(image,wide.margin,wide.margin,side,side);image.close();
 return{...tile,data};
}

async function fetchMidTile(target:string,{signal}:AbortController):Promise<LoadedTile>{
 const service=/[?&]mode=([^&]+)/.exec(target)?.[1]??'',key=tileKey(target),kept=arrived.get(key);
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
