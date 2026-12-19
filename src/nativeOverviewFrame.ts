/** Candidate overview core, deliberately not yet wired to the product selector.
 * Only original, verified DWD native fields. Hourly amount and instantaneous WW
 * are independent: never paint the whole interval as the endpoint phase.
 */
import {nativeFrameIdentity,nativeVerifiedFrameIdentity,nativeFieldModel,nativeMapScale,type NativeField,type NativeIndex} from './nativeModelFields';
import {mapColorAt} from './modelMapColorScale';
import {mercatorY} from './precipitationTotals';

const OVERVIEW_KINDS=['cloud','precipitation','pressure','temperature','sigwx'] as const;
const OVERVIEW_UNITS={'cloud':'%','precipitation':'mm/1 h','pressure':'hPa','temperature':'°C','sigwx':'WMO'} as const;
function strictOverviewUtc(value:unknown):value is string{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.000)?Z$/.test(value))return false;
 const ms=Date.parse(value);
 return Number.isFinite(ms)&&new Date(ms).toISOString()===value.replace(/(?:\.000)?Z$/,'.000Z');
}
// All admitted renderers use a regular lon/lat grid. Match the existing
// full-domain coordinate round-trip tolerance, not just monotonic axes.
function overviewRegularAxis(axis:readonly number[],min:number,max:number){
 if(!Array.isArray(axis)||axis.length<2)return false;
 const step=axis[1]-axis[0];
 if(!Number.isFinite(step)||step<=0)return false;
 for(let i=0;i<axis.length;i++){
  const value=axis[i];
  if(!Number.isFinite(value)||value<min||value>max||(i>0&&value<=axis[i-1])||Math.abs(value-axis[0]-i*step)>=1e-4)return false;
 }
 return true;
}

/** Catalogue eligibility is not loaded-field evidence. Do not expose RUC or a
 * different grid using a coincident timestamp alone. RUC WW needs its own
 * independently qualified native sidecar before this path can be extended.
 */
export function nativeOverviewPlan(index:NativeIndex|null,time:string){
 if(!index||!['mid.icon-d2.fields.v1','mid.icon-d2.native-fields.v2'].includes(index.schema)||
  (index.modelId!==undefined&&index.modelId!=='icon-d2')||
  (index.schema==='mid.icon-d2.native-fields.v2'&&index.productionApproved!==true)||!index.products||
  !strictOverviewUtc(index.run)||!strictOverviewUtc(time))return null;
 const runMs=Date.parse(index.run),timeMs=Date.parse(time),lead=(timeMs-runMs)/3600000;
 if(!Number.isInteger(lead)||lead<1)return null;
 const refs=[];
 for(const kind of OVERVIEW_KINDS){
  const product=index.products[kind];
  if(!product||product.unit!==OVERVIEW_UNITS[kind]||!Array.isArray(product.frames))return null;
  const matches=product.frames.filter(ref=>ref.time===time);
  if(matches.length!==1)return null;
  const ref=matches[0];
  if(ref.hour!==lead||ref.intervalHours!==(kind==='precipitation'?1:0)||
   !/^[a-f0-9]{64}$/.test(ref.sha256)||!Number.isSafeInteger(ref.bytes)||ref.bytes<1)return null;
  refs.push({kind,ref,identity:nativeFrameIdentity(index,ref,kind)});
 }
 return {model:'icon-d2' as const,run:index.run,time,intervalStart:new Date(timeMs-3600000).toISOString(),
  refs,key:JSON.stringify(refs.map(row=>row.identity))};
}

/** Do not clone the full grids. The loaded frame evidence is an existing
 * WeakMap populated only by the verified byte loader, not a caller boolean.
 */
export function prepareNativeOverview(index:NativeIndex|null,time:string,fields:readonly NativeField[]){
 const plan=nativeOverviewPlan(index,time);
 if(!plan||fields.length!==OVERVIEW_KINDS.length)return null;
 const ordered:NativeField[]=[];
 const primary=fields[0];
 if(!primary||!Array.isArray(primary.lons)||!Array.isArray(primary.lats))return null;
 const width=primary.lons.length,height=primary.lats.length;
 if(width*height>4000000||!overviewRegularAxis(primary.lats,-85.05112878,85.05112878)||
  !overviewRegularAxis(primary.lons,-180,180))return null;
 for(const row of plan.refs){
  const matched=fields.filter(field=>field?.kind===row.kind);
  if(matched.length!==1)return null;
  const field=matched[0];
  if(nativeVerifiedFrameIdentity(field)!==row.identity||
   nativeFieldModel(field)!==plan.model||field.schema!==primary.schema||
   field.run!==plan.run||field.time!==plan.time||field.unit!==OVERVIEW_UNITS[row.kind]||
   field.scale!==.1||!Array.isArray(field.values)||field.values.length!==width*height||
   !overviewRegularAxis(field.lats,-85.05112878,85.05112878)||!overviewRegularAxis(field.lons,-180,180)||
   field.lats.length!==height||field.lons.length!==width||
   field.lats.some((v,i)=>v!==primary.lats[i])||field.lons.some((v,i)=>v!==primary.lons[i]))return null;
  ordered.push(field);
 }
 const [cloud,precipitation,pressure,temperature,weather]=ordered;
 const frame={...plan,cloud,precipitation,pressure,temperature,weather,width,height};
 if(!cloud.values.some((_,i)=>nativeOverviewCellValid(frame,i)))return null;
 return frame;
}
export type NativeOverviewFrame=NonNullable<ReturnType<typeof prepareNativeOverview>>;

/** Image corners remain the outer display-grid sample centres. These are not
 * physical native cell boundaries. An admitted frame is immutable; retain only
 * this constant-size geometry, never a second grid or per-cell objects. */
type OverviewRasterGeometry=Readonly<{
 width:number;height:number;west:number;east:number;southLatitude:number;northLatitude:number;
 south:number;north:number;latitudeStep:number;
}>;
const rasterGeometryCache=new WeakMap<NativeOverviewFrame,OverviewRasterGeometry>();
export function nativeOverviewRasterGeometry(frame:NativeOverviewFrame){
 let grid=rasterGeometryCache.get(frame);
 if(!grid){
  const {lats,lons}=frame.cloud;
  const south=mercatorY(lats[0]),north=mercatorY(lats[frame.height-1]);
  if(!Number.isFinite(south)||!Number.isFinite(north)||north<=south)
   throw Error('Overview-Rastergrenzen sind in Mercator nicht unterscheidbar.');
  grid=Object.freeze({width:frame.width,height:frame.height,west:lons[0],east:lons[frame.width-1],
   southLatitude:lats[0],northLatitude:lats[frame.height-1],south,north,latitudeStep:lats[1]-lats[0]});
  rasterGeometryCache.set(frame,grid);
 }
 return grid;
}
function rasterSampleRow(grid:OverviewRasterGeometry,y:number){
 const lat=(2*Math.atan(Math.exp(grid.north-(y+.5)/grid.height*(grid.north-grid.south)))-Math.PI/2)*180/Math.PI;
 return Math.min(grid.height-1,Math.max(0,Math.round((lat-grid.southLatitude)/grid.latitudeStep)));
}
/** Nearest source-image cell in the declared, unquantized image rectangle.
 * Floor uses the represented floating quotient without an epsilon. An exact
 * integer quotient selects east/south; inverse geographic round-trips can fall
 * on either neighbour. Closed far edges select the last pixel. No longitude
 * wrapping or footprint growth. This is not a GPU framebuffer lookup: rounded
 * ImageSource corners and texture minification can change the visible pixel. */
export function nativeOverviewImageSample(frame:NativeOverviewFrame,lat:number,lon:number){
 const grid=nativeOverviewRasterGeometry(frame);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<grid.southLatitude||lat>grid.northLatitude||
  lon<grid.west||lon>grid.east)return null;
 const x=Math.min(grid.width-1,Math.max(0,Math.floor(grid.width*(lon-grid.west)/(grid.east-grid.west))));
 const y=Math.min(grid.height-1,Math.max(0,Math.floor(grid.height*(grid.north-mercatorY(lat))/(grid.north-grid.south))));
 const row=rasterSampleRow(grid,y);
 return {imagePixel:{x,y},displayGridSample:{row,column:x,index:row*grid.width+x,
  latitude:frame.cloud.lats[row],longitude:frame.cloud.lons[x]}};
}

/** Shared presentation only: missing common tuples, never replacement values.
 * The existing sample-centre rectangle is the displayed extent, not evidence
 * of a physical native footprint or the cause of remapping/source NoData.
 * Opaque neutral checker cells stay distinct from transparent clear/dry data.
 */
export const OVERVIEW_NODATA=Object.freeze({
 label:'Keine gemeinsamen Rasterdaten',
 legend:'Karomuster: keine gemeinsamen Rasterdaten',
 description:'Für mindestens eines der fünf Originalfelder fehlen gültige Werte. Ursache und native Gebietsabdeckung werden daraus nicht abgeleitet.',
 outsideLabel:'Außerhalb des dargestellten Rasters',
 dark:Object.freeze([82,98,113] as const),
 light:Object.freeze([215,224,232] as const),
});

export function nativeOverviewCellValid(frame:NativeOverviewFrame,i:number){
 // The qualified native schemas both use tenths. Do not silently coerce a
 // negative amount to transparent/dry or round a fractional WW category.
 const c=frame.cloud.values[i],p=frame.precipitation.values[i],h=frame.pressure.values[i],t=frame.temperature.values[i],w=frame.weather.values[i];
 return Number.isInteger(c)&&c>=0&&c<=1000&&Number.isInteger(p)&&p>=0&&
  Number.isInteger(h)&&h>0&&Number.isInteger(t)&&Number.isInteger(w)&&w>=0&&w<=990&&w%10===0;
}

/** One shared sampled cell for map probe and later export. Amount is mm/1 h,
 * WW is instantaneous original WMO 4677; no phase/intensity inference.
 */
export function nativeOverviewCell(frame:NativeOverviewFrame,i:number){
 if(!Number.isInteger(i)||i<0||i>=frame.width*frame.height||!nativeOverviewCellValid(frame,i))return null;
 return {cloud:frame.cloud.values[i]*frame.cloud.scale,
  precipitation:frame.precipitation.values[i]*frame.precipitation.scale,
  pressure:frame.pressure.values[i]*frame.pressure.scale,
  temperature:frame.temperature.values[i]*frame.temperature.scale,
  weatherCode:frame.weather.values[i]/10,
  intervalStart:frame.intervalStart,time:frame.time,run:frame.run,model:frame.model};
}

/** Bounded per-render memo of canonical precipitation RGB values. Integer raw
 * values below 1024 are cached without rounding; every other value follows
 * the exact canonical palette. 0 = empty, 1 = transparent, RGB + 2 otherwise.
 * At most 4 KiB scratch, no cross-frame retention and no meteorological mutation.
 */
export function createOverviewRainColorLookup(cellCount:number,colorAt:(raw:number)=>string){
 const cache=new Uint32Array(Math.min(1024,cellCount));
 return (raw:number)=>{
  const cacheable=Number.isInteger(raw)&&raw>=0&&raw<cache.length;
  if(cacheable){
   const hit=cache[raw];
   if(hit!==0)return hit-2;
  }
  const color=colorAt(raw);
  const rgb=color==='transparent'?-1:parseInt(color.slice(1),16);
  if(cacheable)cache[raw]=rgb+2;
  return rgb;
 };
}

/** A single canvas for neutral cloud and quantitative hourly precipitation.
 * Pressure/temperature/WW remain separate original vector/label consumers.
 * No per-cell object or additional grid allocation in the raster loop.
 */
export function nativeOverviewRaster(frame:NativeOverviewFrame){
 const canvas=document.createElement('canvas');
 canvas.width=frame.width;canvas.height=frame.height;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Overview-Raster nicht verfügbar.');
 const image=ctx.createImageData(frame.width,frame.height);
 const grid=nativeOverviewRasterGeometry(frame),scale=nativeMapScale(frame.precipitation,'absolute');
 const rainColor=createOverviewRainColorLookup(frame.width*frame.height,raw=>mapColorAt(scale,raw*frame.precipitation.scale));
 for(let y=0;y<frame.height;y++){
  const row=rasterSampleRow(grid,y);
  for(let x=0;x<frame.width;x++){
   const i=row*frame.width+x,p=(y*frame.width+x)*4;
   if(!nativeOverviewCellValid(frame,i)){
    // Anchor to the sampled grid, not viewport or projected image-row parity.
    // No extra raster, array, neighbour scan or expansion beyond declared bounds.
    const color=(x+row)%2?OVERVIEW_NODATA.light:OVERVIEW_NODATA.dark;
    image.data[p]=color[0];image.data[p+1]=color[1];image.data[p+2]=color[2];image.data[p+3]=255;
    continue;
   }
   const rgb=rainColor(frame.precipitation.values[i]);
   if(rgb!==-1){
    image.data[p]=(rgb>>>16)&255;image.data[p+1]=(rgb>>>8)&255;
    image.data[p+2]=rgb&255;image.data[p+3]=215;
   }else{
    const cloud=frame.cloud.values[i]*frame.cloud.scale;
    image.data[p]=image.data[p+1]=image.data[p+2]=142;
    image.data[p+3]=Math.round(1.7*cloud);
   }
  }
 }
 ctx.putImageData(image,0,0);
 return canvas.toDataURL('image/png');
}
