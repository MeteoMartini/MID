import {describe,it,expect,vi} from 'vitest';
import {projectedViewportCacheKey,getProjectedCanvas,setProjectedCanvas,releaseProjectedCanvasOwner,projectedCanvasCacheStats} from '../../src/projectedCanvasCache';
function fixture(){
 let state={lat:50,lng:7,zoom:8,pitch:0,bearing:0,roll:0,elevation:0,projection:undefined as {type:string}|undefined|null,terrain:null as object|null,moving:false,loaded:true,ratio:1,world:true,padding:{top:0,right:0,bottom:0,left:0},canvas:{width:400,height:200},container:{clientWidth:400,clientHeight:200},fov:36.87,offset:0};
 const map={isStyleLoaded:()=>state.loaded,isMoving:()=>state.moving,getTerrain:()=>state.terrain,getProjection:()=>state.projection,getPitch:()=>state.pitch,getBearing:()=>state.bearing,getRoll:()=>state.roll,getCenterElevation:()=>state.elevation,getBounds:()=>({getSouth:()=>state.lat-1,getNorth:()=>state.lat+1,getWest:()=>state.lng-2,getEast:()=>state.lng+2}),getCenter:()=>({lat:state.lat,lng:state.lng}),getPadding:()=>state.padding,getCanvas:()=>state.canvas,getContainer:()=>state.container,getPixelRatio:()=>state.ratio,getRenderWorldCopies:()=>state.world,getZoom:()=>state.zoom,getVerticalFieldOfView:()=>state.fov,unproject:([x,y]:[number,number])=>({lng:state.lng+x/100+state.offset,lat:state.lat-y/100})};
 return {state,map:map as unknown as Parameters<typeof projectedViewportCacheKey>[0]};
}
const options={frame:'frame',colorTable:'standard',width:400,height:200,renderWidth:200,renderHeight:100};
describe('exact projected viewport cache admission',()=>{
 it('separates sub-rounding camera moves and retains exact repeated views',()=>{
  const {map,state}=fixture(),raster={},initial=projectedViewportCacheKey(map,raster,options);expect(initial).not.toBeNull();
  const keys=new Set<string>();for(let i=0;i<10000;i++){state.lng=7+i*1e-8;const key=projectedViewportCacheKey(map,raster,options);if(key===null||keys.has(key))throw Error('cache key collision');keys.add(key)}
  state.lng=7;expect(projectedViewportCacheKey(map,raster,options)).toBe(initial);
 });
 it('separates owners, newly decoded sources, palette, render dimensions and camera state',()=>{
  const {map,state}=fixture(),raster={},initial=projectedViewportCacheKey(map,raster,options);
  expect(projectedViewportCacheKey(fixture().map,raster,options)).not.toBe(initial);expect(projectedViewportCacheKey(map,{},options)).not.toBe(initial);
  expect(projectedViewportCacheKey(map,raster,{...options,colorTable:'other'})).not.toBe(initial);expect(projectedViewportCacheKey(map,raster,{...options,renderWidth:201})).not.toBe(initial);
  state.padding.top=1;expect(projectedViewportCacheKey(map,raster,options)).not.toBe(initial);state.padding.top=0;
  state.offset=1e-8;expect(projectedViewportCacheKey(map,raster,options)).not.toBe(initial);state.offset=0;
  state.canvas.width=401;expect(projectedViewportCacheKey(map,raster,options)).not.toBe(initial);
 });
 it('does not cache unsupported or invalid cameras and recovers',()=>{
  const {map,state}=fixture(),raster={},key=()=>projectedViewportCacheKey(map,raster,options);
  state.pitch=1;expect(key()).toBeNull();state.pitch=0;state.bearing=180;expect(key()).toBeNull();state.bearing=0;state.roll=1;expect(key()).toBeNull();state.roll=0;
  state.projection={type:'globe'};expect(key()).toBeNull();state.projection=undefined;state.terrain={};expect(key()).toBeNull();state.terrain=null;
  state.moving=true;expect(key()).toBeNull();state.moving=false;state.loaded=false;expect(key()).toBeNull();state.loaded=true;
  state.container.clientHeight=0;expect(key()).toBeNull();state.container.clientHeight=200;state.lat=NaN;expect(key()).toBeNull();state.lat=50;expect(key()).not.toBeNull();
 });
 it('releases only the disposed map owner, preserves other cached copies and is idempotent',()=>{
  const a=fixture().map,b=fixture().map,raster={},keyA=projectedViewportCacheKey(a,raster,options)!,keyA2=projectedViewportCacheKey(a,raster,{...options,frame:'next'})!,keyB=projectedViewportCacheKey(b,raster,options)!;
  const source={width:10,height:20} as HTMLCanvasElement;
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>({drawImage:()=>{}})})});
  try{
   const before=projectedCanvasCacheStats();
   for(const key of [keyA,keyA2,keyB])setProjectedCanvas(key,source);
   expect(projectedCanvasCacheStats().pixels).toBe(before.pixels+600);
   releaseProjectedCanvasOwner(a);releaseProjectedCanvasOwner(a);releaseProjectedCanvasOwner({});
   expect(getProjectedCanvas(keyA)).toBeNull();expect(getProjectedCanvas(keyA2)).toBeNull();expect(getProjectedCanvas(keyB)).not.toBeNull();
   expect(projectedCanvasCacheStats().pixels).toBe(before.pixels+200);
  }finally{releaseProjectedCanvasOwner(a);releaseProjectedCanvasOwner(b);vi.unstubAllGlobals()}
 });
});
