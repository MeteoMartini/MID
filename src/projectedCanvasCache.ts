import type {Map as MapLibreMap} from 'maplibre-gl';
type ProjectedMap=Pick<MapLibreMap,'isStyleLoaded'|'isMoving'|'getTerrain'|'getProjection'|'getPitch'|'getBearing'|'getRoll'|'getCenterElevation'|'getBounds'|'getCenter'|'getPadding'|'getCanvas'|'getContainer'|'getPixelRatio'|'getRenderWorldCopies'|'getZoom'|'getVerticalFieldOfView'|'unproject'>;
type ProjectedRasterOptions={frame:string;colorTable:string;width:number;height:number;renderWidth:number;renderHeight:number};
const projectedIdentityIds=new WeakMap<object,number>();
let nextProjectedIdentity=0;
function projectedIdentity(object:object):number{
 let id=projectedIdentityIds.get(object);
 if(id===undefined){id=++nextProjectedIdentity;projectedIdentityIds.set(object,id);}
 return id;
}
type CanvasEntry={canvas:HTMLCanvasElement;pixels:number};
const MAX_PROJECTED_CANVAS_ENTRIES=8;
const MAX_PROJECTED_CANVAS_PIXELS=4_500_000;
const projectedCanvasCache=new Map<string,CanvasEntry>();
let projectedCanvasPixels=0;

function removeProjectedCanvas(key:string){
 const entry=projectedCanvasCache.get(key);
 if(!entry)return;
 projectedCanvasPixels-=entry.pixels;projectedCanvasCache.delete(key);
}

export function releaseProjectedCanvasOwner(map:object){
 const id=projectedIdentityIds.get(map);
 if(id===undefined)return;
 // Keys begin with the exact map identity in a JSON tuple. At most eight
 // entries are inspected; do not retain the map object or touch other owners.
 const prefix=`[${id},`;
 for(const key of projectedCanvasCache.keys())if(key.startsWith(prefix))removeProjectedCanvas(key);
}

export function projectedViewportCacheKey(map:ProjectedMap,raster:object,{frame,colorTable,width,height,renderWidth,renderHeight}:ProjectedRasterOptions):string|null{
 try{
  // Restrict cached screen-space pixels to a settled, flat Mercator camera.
  // Undefined style projection is MapLibre's documented Mercator default.
  if(map.isStyleLoaded()!==true||map.isMoving()||map.getTerrain()!==null)return null;
  const projection=map.getProjection();
  if(projection!==undefined&&projection?.type!=='mercator')return null;
  if(map.getPitch()!==0||map.getBearing()!==0||map.getRoll()!==0||map.getCenterElevation()!==0)return null;
  const bounds=map.getBounds(),center=map.getCenter(),padding=map.getPadding(),canvas=map.getCanvas(),container=map.getContainer();
  const dimensions=[width,height,renderWidth,renderHeight,canvas.width,canvas.height,container.clientWidth,container.clientHeight];
  if(!dimensions.every(v=>Number.isSafeInteger(v)&&v>0))return null;
  const ratio=map.getPixelRatio(),worldCopies=map.getRenderWorldCopies();
  if(!Number.isFinite(ratio)||ratio<=0||typeof worldCopies!=='boolean')return null;
  const points=[[0,0],[width,0],[0,height],[width,height]].flatMap(([x,y])=>{const p=map.unproject([x,y]);return [p.lng,p.lat]});
  const geometry=[center.lng,center.lat,map.getZoom(),map.getVerticalFieldOfView(),
   bounds.getSouth(),bounds.getWest(),bounds.getNorth(),bounds.getEast(),
   padding.top,padding.right,padding.bottom,padding.left,ratio,...points];
  if(!geometry.every(Number.isFinite)||bounds.getSouth()>=bounds.getNorth()||bounds.getWest()>=bounds.getEast())return null;
  // No coordinate rounding. Object identity also separates different map
  // owners and a newly decoded raster even if its URL happens to be unchanged.
  return JSON.stringify([projectedIdentity(map),projectedIdentity(raster),frame,colorTable,worldCopies,dimensions,geometry.map(v=>Object.is(v,-0)?'-0':v)]);
 }catch{return null;}
}

export function getProjectedCanvas(key:string):HTMLCanvasElement|null{
 const entry=projectedCanvasCache.get(key);if(!entry)return null;
 projectedCanvasCache.delete(key);projectedCanvasCache.set(key,entry);return entry.canvas;
}

export function setProjectedCanvas(key:string,source:HTMLCanvasElement){
 // The old entry must not survive a failed replacement under the same key.
 removeProjectedCanvas(key);
 const {width,height}=source,pixels=width*height;
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
    !Number.isSafeInteger(pixels)||pixels>MAX_PROJECTED_CANVAS_PIXELS)return;
 // Reserve capacity before allocating the optional copy, not afterwards.
 // Insertion order is LRU because every successful read moves the key to the end.
 while(projectedCanvasCache.size>=MAX_PROJECTED_CANVAS_ENTRIES||projectedCanvasPixels+pixels>MAX_PROJECTED_CANVAS_PIXELS){
  const oldest=projectedCanvasCache.keys().next();
  if(oldest.done)return;
  removeProjectedCanvas(oldest.value);
 }
 try{
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const context=canvas.getContext('2d',{alpha:true});if(!context)return;
  context.drawImage(source,0,0);
  projectedCanvasCache.set(key,{canvas,pixels});projectedCanvasPixels+=pixels;
 }catch{/* Optional cache allocation/copy failure must not invalidate the displayed raster. */}
}

export function projectedCanvasCacheStats(){return{entries:projectedCanvasCache.size,pixels:projectedCanvasPixels,maxEntries:MAX_PROJECTED_CANVAS_ENTRIES,maxPixels:MAX_PROJECTED_CANVAS_PIXELS}}
