import type {SurroundingsBounds} from './CurrentSurroundings';

/** Weather images must cover what the compact map actually shows. MapLibre fits
 * the focus area into the canvas; every other canvas shape reveals more ground
 * than the focus. This derives that visible ground once, in Web Mercator, for
 * WMS requests, OPERA sampling and the image corners. Geometry only: it says
 * nothing about where a source has valid data. */
export type SurroundingsRasterExtent={
 bounds:SurroundingsBounds;
 /** WMS 1.1.1, EPSG:3857: minx,miny,maxx,maxy in metres. */
 bbox:string;
 width:number;height:number;
 /** Image rows are equidistant in Mercator, not in degrees. 0 = north edge. */
 latitudeAt:(fractionFromNorth:number)=>number;
 /** Focus area as image fractions; source admission stays bound to it. */
 focus:{left:number;top:number;right:number;bottom:number};
};
const SURROUNDINGS_FIT_PADDING=8;
const SURROUNDINGS_FIT_MAX_ZOOM=7;
const OVERSCAN=4,MAX_SIDE=1024,MAX_PIXELS=512*256,LIMIT=85.05;
const METRES_PER_DEGREE=6378137*Math.PI/180;
const mercator=(lat:number)=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI;
const latitude=(y:number)=>Math.atan(Math.exp(y*Math.PI/180))*360/Math.PI-90;

export function surroundingsRasterExtent(focus:SurroundingsBounds,viewport:{width:number;height:number}|null):SurroundingsRasterExtent|undefined{
 if(!viewport)return undefined;
 const {west,south,east,north}=focus,{width,height}=viewport;
 if(![west,south,east,north,width,height].every(Number.isFinite)||west>=east||south>=north||south<-LIMIT||north>LIMIT||width<64||height<64)return undefined;
 const top=mercator(north),bottom=mercator(south),inset=2*SURROUNDINGS_FIT_PADDING;
 // Same camera as MapFitBounds: pixels per degree, capped at its maxZoom (512 px world tile).
 const scale=Math.min((width-inset)/(east-west),(height-inset)/(top-bottom),512*2**SURROUNDINGS_FIT_MAX_ZOOM/360);
 const x=(west+east)/2,y=(top+bottom)/2,halfX=(width/2+OVERSCAN)/scale,halfY=(height/2+OVERSCAN)/scale,limitY=mercator(LIMIT);
 const left=Math.max(-180,x-halfX),right=Math.min(180,x+halfX),low=Math.max(-limitY,y-halfY),high=Math.min(limitY,y+halfY);
 const spanX=right-left,spanY=high-low;
 const raster=Math.min(MAX_SIDE/spanX,MAX_SIDE/spanY,Math.sqrt(MAX_PIXELS/(spanX*spanY)));
 return {
  bounds:{west:left,south:latitude(low),east:right,north:latitude(high)},
  bbox:[left,low,right,high].map(value=>(value*METRES_PER_DEGREE).toFixed(1)).join(','),
  width:Math.max(1,Math.floor(spanX*raster)),height:Math.max(1,Math.floor(spanY*raster)),
  latitudeAt:fraction=>latitude(high-fraction*spanY),
  focus:{left:(west-left)/spanX,top:(high-top)/spanY,right:(east-left)/spanX,bottom:(high-bottom)/spanY}
 };
}
