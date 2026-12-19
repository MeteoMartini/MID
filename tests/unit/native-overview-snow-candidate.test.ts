import {describe,expect,it,vi} from 'vitest';
import type {NativeField,NativeIndex} from '../../src/nativeModelFields';
const evidence=vi.hoisted(()=>new WeakMap<object,string>());
vi.mock('../../src/nativeModelFields',async(importOriginal)=>{
 const actual=await importOriginal<typeof import('../../src/nativeModelFields')>();
 return {...actual,nativeVerifiedFrameIdentity:(field:object)=>evidence.get(field)};
});
import {nativeFrameIdentity,nativeMapScale} from '../../src/nativeModelFields';
import {mapColorAt} from '../../src/modelMapColorScale';
import {nativeOverviewPlan,prepareNativeOverview,nativeOverviewCell,nativeOverviewRaster,nativeOverviewRasterGeometry,nativeOverviewImageSample,createOverviewRainColorLookup,OVERVIEW_NODATA,type NativeOverviewFrame} from '../../src/nativeOverviewFrame';
import {dwdSnowIntervalSwe,geometricSnowDepthCm,type SnowSourceField} from '../../src/nativeSnowMapValues';
import {overviewEndpointWeather,nativeOverviewAt,nativeOverviewProbe,nativeOverviewDisplayedProbe,OVERVIEW_DISPLAYED_PROBE,overviewPressureFeatures,overviewPlaceFeatures,createNativeOverviewPresentation} from '../../src/nativeOverviewPresentation';
import {nativeOverviewSvg} from '../../src/nativeOverviewExport';
const run='2026-11-27T00:00:00Z',time='2026-11-27T01:00:00Z';
const specs=[['cloud','%',20],['precipitation','mm/1 h',0],['pressure','hPa',1010],['temperature','°C',-2],['sigwx','WMO',71]] as const;
function fixture(){
 const index:NativeIndex={schema:'mid.icon-d2.fields.v1',run,products:{}};
 const fields:NativeField[]=specs.map(([kind,unit,value],i)=>{
  const ref={hour:1,time,file:kind+'.json',sha256:String(i+1).repeat(64),bytes:100,intervalHours:kind==='precipitation'?1:0};
  index.products[kind]={unit,frames:[ref]};
  const field:NativeField={schema:'mid.icon-d2.field.v1',kind,unit,run,time,scale:.1,lats:[50,51],lons:[7,8],values:[value*10,value*10,NaN,value*10],isobars:[]};
  evidence.set(field,nativeFrameIdentity(index,ref,kind));return field;
 });
 return {index,fields};
}
function completeFixture(lats=[50,51],lons=[7,8]){
 const result=fixture();
 for(const field of result.fields){
  field.lats=[...lats];field.lons=[...lons];
  field.values=Array(lats.length*lons.length).fill(field.values[0]);
 }
 return result;
}
function canvasHarness(){
 const images:Uint8ClampedArray[]=[];
 const put=vi.fn(),toDataURL=vi.fn(()=> 'data:image/png;base64,fixture');
 const createImageData=vi.fn((width:number,height:number)=>{
  const data=new Uint8ClampedArray(width*height*4);images.push(data);return {data};
 });
 const canvas={width:0,height:0,getContext:()=>({createImageData,putImageData:put}),toDataURL};
 const createElement=vi.fn(()=>canvas);
 vi.stubGlobal('document',{createElement});
 return {canvas,images,put,toDataURL,createImageData,createElement};
}
function rasterBytes(frame:NativeOverviewFrame){
 const raster=canvasHarness();
 try{
  expect(nativeOverviewRaster(frame)).toBe('data:image/png;base64,fixture');
  expect(raster.createElement).toHaveBeenCalledExactlyOnceWith('canvas');
  expect(raster.createImageData).toHaveBeenCalledExactlyOnceWith(frame.width,frame.height);
  expect(raster.put).toHaveBeenCalledTimes(1);
  expect(raster.toDataURL).toHaveBeenCalledExactlyOnceWith('image/png');
  return Array.from(raster.images[0]);
 }finally{vi.unstubAllGlobals()}
}
describe('original overview core – candidate, no UI admission',()=>{
 it('requires all five exact original identities and preserves values and arrays',()=>{
  const {index,fields}=fixture(),frame=prepareNativeOverview(index,time,fields)!;
  expect(frame.cloud).toBe(fields[0]);expect(frame.precipitation.values).toBe(fields[1].values);
  expect(nativeOverviewCell(frame,0)).toMatchObject({cloud:20,precipitation:0,pressure:1010,temperature:-2,weatherCode:71,time,model:'icon-d2'});
  expect(nativeOverviewCell(frame,2)).toBeNull();expect(nativeOverviewCell(frame,-1)).toBeNull();
  expect(nativeOverviewCell(frame,4)).toBeNull();
 });
 it('renders exact mask, dry cloud and original rain intensity in one raster',()=>{
  const {index,fields}=fixture();
  fields[1].values[3]=100;
  const frame=prepareNativeOverview(index,time,fields)!;
  const pixels=new Uint8ClampedArray(16),put=vi.fn();
  const canvas={width:0,height:0,getContext:()=>({createImageData:()=>({data:pixels}),putImageData:put}),toDataURL:()=> 'data:image/png;base64,fixture'};
  vi.stubGlobal('document',{createElement:()=>canvas});
  try{
   expect(nativeOverviewRaster(frame)).toBe('data:image/png;base64,fixture');
   expect([canvas.width,canvas.height]).toEqual([2,2]);expect(put).toHaveBeenCalledTimes(1);
   expect(Array.from(pixels)).toEqual([215,224,232,255,20,90,145,215,142,142,142,34,142,142,142,34]);
   expect(nativeOverviewCell(frame,0)?.precipitation).toBe(0);
  }finally{vi.unstubAllGlobals()}
 });
 it('rejects stale/duplicate/missing refs, unsupported RUC and wrong interval',()=>{
  const {index,fields}=fixture();
  expect(nativeOverviewPlan({...index,schema:'mid.ruc.map-fields.v1',modelId:'icon-d2-ruc'},time)).toBeNull();
  expect(nativeOverviewPlan({...index,schema:'mid.icon-d2.native-fields.v2'},time)).toBeNull();
  expect(prepareNativeOverview(index,time,fields.slice(0,4))).toBeNull();
  const temp=index.products.temperature!;
  expect(nativeOverviewPlan({...index,products:{...index.products,temperature:{...temp,frames:[...temp.frames,...temp.frames]}}},time)).toBeNull();
  expect(nativeOverviewPlan(index,'2026-11-27T02:00:00Z')).toBeNull();
  index.products.precipitation!.frames[0].intervalHours=0;
  expect(nativeOverviewPlan(index,time)).toBeNull();
 });
 it('rejects normalized calendar dates and implicit zones before identity admission',()=>{
  const {index}=fixture();
  for(const [badRun,badTime] of [
   ['2026-02-30T00:00:00Z','2026-03-02T01:00:00Z'],
   ['2026-11-27T00:00:00','2026-11-27T01:00:00'],
   ['2026-11-27T00:00:00+00:00','2026-11-27T01:00:00+00:00'],
   ['2026-11-27T00:00:00.500Z','2026-11-27T01:00:00.500Z'],
  ]){
   const f=fixture();f.index.run=badRun;
   for(const p of Object.values(f.index.products))p.frames[0].time=badTime;
   expect(nativeOverviewPlan(f.index,badTime)).toBeNull();
  }
  expect(nativeOverviewPlan(index,time)).not.toBeNull();
 });
 it('requires an actually regular shared grid and the native tenths scale',()=>{
  const {index,fields}=fixture();
  for(const f of fields){f.lons=[7,8,10];f.values=[10,10,10,10,10,10];}
  expect(prepareNativeOverview(index,time,fields)).toBeNull();
  const valid=fixture();valid.fields[0].scale=.01;
  expect(prepareNativeOverview(valid.index,time,valid.fields)).toBeNull();
 });
 it('keeps negative amounts, malformed cloud and fractional WW out of the common mask without clipping extremes',()=>{
  const {index,fields}=fixture();
  fields[1].values[0]=-1;fields[0].values[1]=1001;fields[4].values[3]=715;
  expect(prepareNativeOverview(index,time,fields)).toBeNull();
  fields[4].values[3]=990;fields[1].values[3]=65000;
  const frame=prepareNativeOverview(index,time,fields)!;
  expect(nativeOverviewCell(frame,0)).toBeNull();expect(nativeOverviewCell(frame,1)).toBeNull();
  expect(nativeOverviewCell(frame,3)).toMatchObject({weatherCode:99,precipitation:6500});
 });
 it('rejects an unverified clone, wrong grid and disjoint masks',()=>{
  const {index,fields}=fixture();
  expect(prepareNativeOverview(index,time,[...fields.slice(0,4),{...fields[4]}])).toBeNull();
  fields[4].lons=[7,9];expect(prepareNativeOverview(index,time,fields)).toBeNull();
  fields[4].lons=[7,8];fields[4].values=[NaN,NaN,71,NaN];
  expect(prepareNativeOverview(index,time,fields)).toBeNull();
 });
});
describe('Overview shared NoData mask without replacement weather values',()=>{
 it.each(specs.map(([kind])=>kind))('marks a missing %s cell in raster and probe without hiding valid neighbours',kind=>{
  const {index,fields}=completeFixture(),masked=fields.find(field=>field.kind===kind)!;
  masked.values[0]=NaN;
  const before=fields.map(field=>[...field.values]);
  const frame=prepareNativeOverview(index,time,fields)!;
  expect(frame).not.toBeNull();
  expect(nativeOverviewCell(frame,0)).toBeNull();
  expect(nativeOverviewProbe(frame,50,7)).toEqual({status:'missing',value:null,label:'Keine gemeinsamen Rasterdaten'});
  expect(nativeOverviewProbe(frame,50,8)).toMatchObject({status:'available',value:{precipitation:0,temperature:-2},label:null});
  expect(rasterBytes(frame)).toEqual([
   142,142,142,34,142,142,142,34,
   82,98,113,255,142,142,142,34,
  ]);
  expect(fields.map(field=>field.values)).toEqual(before);
  // With no complete tuple anywhere, the existing admission gate stays shut.
  masked.values.fill(NaN);
  expect(prepareNativeOverview(index,time,fields)).toBeNull();
 });
 it('keeps wholly missing data inadmissible and freezes the shared cause-neutral legend',()=>{
  const {index,fields}=completeFixture();
  for(const field of fields)field.values.fill(NaN);
  expect(prepareNativeOverview(index,time,fields)).toBeNull();
  expect(Object.isFrozen(OVERVIEW_NODATA)).toBe(true);
  expect(Object.isFrozen(OVERVIEW_NODATA.dark)).toBe(true);
  expect(Object.isFrozen(OVERVIEW_NODATA.light)).toBe(true);
  expect(OVERVIEW_NODATA).toEqual({
   label:'Keine gemeinsamen Rasterdaten',
   legend:'Karomuster: keine gemeinsamen Rasterdaten',
   description:'Für mindestens eines der fünf Originalfelder fehlen gültige Werte. Ursache und native Gebietsabdeckung werden daraus nicht abgeleitet.',
   outsideLabel:'Außerhalb des dargestellten Rasters',
   dark:[82,98,113],light:[215,224,232],
  });
 });
 it('preserves actual zero values as available, including transparent clear and dry weather',()=>{
  const {index,fields}=completeFixture();
  for(const field of fields)if(field.kind!=='pressure')field.values.fill(0);
  const frame=prepareNativeOverview(index,time,fields)!;
  const probe=nativeOverviewProbe(frame,50,7);
  expect(probe).toMatchObject({status:'available',label:null,value:{cloud:0,precipitation:0,pressure:1010,temperature:0,weatherCode:0}});
  expect(nativeOverviewAt(frame,50,7)).toEqual(probe.value);
  expect(rasterBytes(frame)).toEqual(Array(4).fill([142,142,142,0]).flat());
 });
 it('preserves the original exact cloud 0/50/100 and 10 mm rain raster bytes',()=>{
  const {index,fields}=completeFixture([50,51],[7,8,9,10]);
  fields[0].values=[0,500,1000,200,0,500,1000,200];
  fields[1].values=[0,0,0,100,0,0,0,100];
  const frame=prepareNativeOverview(index,time,fields)!;
  // Golden bytes from the admitted pre-change palette and original opacity.
  const originalRow=[142,142,142,0,142,142,142,85,142,142,142,170,20,90,145,215];
  expect(rasterBytes(frame)).toEqual([...originalRow,...originalRow]);
 });
 it('anchors checker parity to sampled source rows even when Mercator repeats one row',()=>{
  const {index,fields}=completeFixture([0,20,40,60,80],[7,8]);
  // One valid tuple admits the source grid; the sampled rows below are missing.
  fields[0].values.fill(NaN);fields[0].values[0]=200;
  const frame=prepareNativeOverview(index,time,fields)!;
  const dark=[82,98,113,255],light=[215,224,232,255];
  // These five Mercator pixel centres sample source rows 4,3,3,2,1.
  // Adjacent output rows 1 and 2 must therefore have identical checker phase.
  expect(rasterBytes(frame)).toEqual([
   ...dark,...light,
   ...light,...dark,
   ...light,...dark,
   ...dark,...light,
   ...light,...dark,
  ]);
 });
 it('paints missing edge cells inside exact declared bounds without extending or claiming native coverage',()=>{
  const {index,fields}=completeFixture([50,51,52],[7,8,9]);
  fields[0].values.fill(NaN);fields[0].values[4]=200;
  const frame=prepareNativeOverview(index,time,fields)!,raster=canvasHarness();
  try{
   const scene=createNativeOverviewPresentation(frame,[],'overview');
   expect([raster.canvas.width,raster.canvas.height]).toEqual([3,3]);
   expect(scene.mapFrame.raster).toMatchObject({bounds:[[50,7],[52,9]],resampling:'nearest'});
   expect(scene.noData).toBe(OVERVIEW_NODATA);
   const dark=[82,98,113,255],light=[215,224,232,255];
   expect(Array.from(raster.images[0])).toEqual([
    ...dark,...light,...dark,
    ...light,142,142,142,34,...light,
    ...dark,...light,...dark,
   ]);
   for(const [lat,lon] of [[50,7],[50,9],[52,7],[52,9]]){
    expect(nativeOverviewProbe(frame,lat,lon)).toEqual({status:'missing',value:null,label:OVERVIEW_NODATA.label});
   }
   for(const [lat,lon] of [[49.999999,8],[52.000001,8],[51,6.999999],[51,9.000001]]){
    expect(nativeOverviewProbe(frame,lat,lon)).toEqual({status:'outside-grid',value:null,label:OVERVIEW_NODATA.outsideLabel});
    expect(nativeOverviewAt(frame,lat,lon)).toBeNull();
   }
   expect(nativeOverviewProbe(frame,51,8)).toMatchObject({status:'available',label:null,value:{cloud:20,precipitation:0}});
  }finally{vi.unstubAllGlobals()}
 });
 it.each([[NaN,7],[50,NaN],[Infinity,7],[50,-Infinity]])('rejects non-finite probe coordinates %s/%s without a weather value',(lat,lon)=>{
  const {index,fields}=completeFixture(),frame=prepareNativeOverview(index,time,fields)!;
  expect(nativeOverviewProbe(frame,lat,lon)).toEqual({status:'outside-grid',value:null,label:OVERVIEW_NODATA.outsideLabel});
  expect(nativeOverviewAt(frame,lat,lon)).toBeNull();
 });
});
describe('Overview source-image probe – declared image geometry, no screen-pixel parity',()=>{
 const imageOrigin={imagePixel:{x:0,y:2},displayGridSample:{row:0,column:0,index:0,latitude:50,longitude:0}};
 it('keeps declared-image geometry at the independently observed rounded GPU-edge counterexample',()=>{
  const {index,fields}=completeFixture([50,51,52],[0,1,2]);
  fields[3].values[3]=-20;fields[3].values[4]=80;
  const frame=prepareNativeOverview(index,time,fields)!;
  // Real MapLibre 6.20 / WebGL2 readPixels selected image column 0 at this
  // screen-pixel centre after ImageSource corner rounding. This API deliberately
  // retains column 1 of the declared source image, without claiming GPU parity.
  expect(nativeOverviewDisplayedProbe(frame,51.09999957891824,.6667003979288495)).toMatchObject({
   sampling:'source-image-nearest',geometry:'declared-image-bounds',renderedPixelParity:'not-asserted',
   status:'available',value:{temperature:8},
   sample:{imagePixel:{x:1,y:1},displayGridSample:{row:1,column:1,index:4,latitude:51,longitude:1}},
  });
  // The observed GPU east edge was 2.0001983642578125 degrees; nominal
  // image availability must still stop at 2 degrees and say which extent it is.
  expect(nativeOverviewDisplayedProbe(frame,51,2.0001)).toMatchObject({
   status:'outside-grid',value:null,sample:null,label:'Außerhalb des Quellbildrasters',
   geometry:'declared-image-bounds',renderedPixelParity:'not-asserted',
  });
 });
 it.each([
  {axis:'longitude',latitude:50.1,longitude:.6,nearestIndex:1,masked:'nearest'},
  {axis:'longitude',latitude:50.1,longitude:.6,nearestIndex:1,masked:'displayed'},
  {axis:'latitude',latitude:50.6,longitude:.1,nearestIndex:3,masked:'nearest'},
  {axis:'latitude',latitude:50.6,longitude:.1,nearestIndex:3,masked:'displayed'},
 ])('separates the documented $axis counterexample with the $masked cell missing',({latitude,longitude,nearestIndex,masked})=>{
  const {index,fields}=completeFixture([50,51,52],[0,1,2]);
  for(const field of fields)if(field.kind!=='pressure')field.values.fill(0);
  fields[2].values[masked==='nearest'?nearestIndex:0]=NaN;
  const before=fields.map(field=>[...field.values]),frame=prepareNativeOverview(index,time,fields)!;
  const displayed=nativeOverviewDisplayedProbe(frame,latitude,longitude),legacy=nativeOverviewProbe(frame,latitude,longitude);
  expect(nativeOverviewImageSample(frame,latitude,longitude)).toEqual(imageOrigin);
  expect(displayed).toMatchObject({sampling:'source-image-nearest',samplingLabel:'Rasterwert des Quellbilds',
   geometry:'declared-image-bounds',renderedPixelParity:'not-asserted',sample:imageOrigin});
  // Independent golden image coordinate from the reproduced 3x3 PNG: x=0,y=2.
  const rgba=rasterBytes(frame).slice(24,28);
  if(masked==='nearest'){
   expect(displayed).toMatchObject({status:'available',label:null,value:{cloud:0,precipitation:0,pressure:1010,temperature:0,weatherCode:0}});
   expect(legacy).toEqual({status:'missing',value:null,label:OVERVIEW_NODATA.label});
   expect(rgba).toEqual([142,142,142,0]);
  }else{
   expect(displayed).toMatchObject({status:'missing',value:null,label:OVERVIEW_NODATA.label,sample:imageOrigin});
   expect(legacy).toMatchObject({status:'available',label:null,value:{cloud:0,precipitation:0,pressure:1010,temperature:0,weatherCode:0}});
   expect(rgba).toEqual([82,98,113,255]);
  }
  expect(nativeOverviewAt(frame,latitude,longitude)).toEqual(legacy.value);
  expect(fields.map(field=>field.values)).toEqual(before);
 });
 it.each(specs.map(([kind])=>kind))('retains the sampled coordinate for missing %s without filling from a valid neighbour',kind=>{
  const {index,fields}=completeFixture([50,51,52],[0,1,2]);
  fields.find(field=>field.kind===kind)!.values[1]=NaN;
  const frame=prepareNativeOverview(index,time,fields)!;
  expect(nativeOverviewDisplayedProbe(frame,50.1,.8)).toMatchObject({
   status:'missing',value:null,label:OVERVIEW_NODATA.label,
   sample:{imagePixel:{x:1,y:2},displayGridSample:{row:0,column:1,index:1,latitude:50,longitude:1}},
  });
  expect(nativeOverviewDisplayedProbe(frame,50.1,.6)).toMatchObject({status:'available',value:{precipitation:0},sample:imageOrigin});
  expect(rasterBytes(frame).slice(24,36)).toEqual([142,142,142,34,215,224,232,255,142,142,142,34]);
 });
 it('returns all real zero fields and complete temporal provenance for a transparent pixel',()=>{
  const {index,fields}=completeFixture([50,51,52],[0,1,2]);
  for(const field of fields)if(field.kind!=='pressure')field.values.fill(0);
  const frame=prepareNativeOverview(index,time,fields)!;
  expect(nativeOverviewDisplayedProbe(frame,50.6,.6)).toMatchObject({
   sampling:'source-image-nearest',geometry:'declared-image-bounds',renderedPixelParity:'not-asserted',status:'available',label:null,sample:imageOrigin,
   value:{cloud:0,precipitation:0,pressure:1010,temperature:0,weatherCode:0,
    model:'icon-d2',run,time,intervalStart:'2026-11-27T00:00:00.000Z',endpointWeather:{code:0}},
  });
  expect(rasterBytes(frame)).toEqual(Array(9).fill([142,142,142,0]).flat());
 });
 it('reports the original display-grid tuple at every image pixel centre on both axes',()=>{
  const {index,fields}=completeFixture([50,51,52],[0,1.5,3]);
  fields[3].values=Array.from({length:9},(_,i)=>i*10);
  const frame=prepareNativeOverview(index,time,fields)!;
  // Independently calculated Mercator centre latitudes; no production selector supplies the expected indices.
  const centres=[51.67264495367121,51.010779130801694,50.33933138886357];
  for(let y=0;y<3;y++)for(let x=0;x<3;x++){
   const row=2-y,cell=row*3+x;
   expect(nativeOverviewDisplayedProbe(frame,centres[y],x+.5)).toMatchObject({
    status:'available',value:{temperature:cell},
    sample:{imagePixel:{x,y},displayGridSample:{row,column:x,index:cell,latitude:50+row,longitude:x*1.5}},
   });
  }
 });
 it('shares repeated Mercator rows, common masks and checker parity without inventing edge samples',()=>{
  const {index,fields}=completeFixture([0,20,40,60,80],[7,8]);
  fields[0].values=Array.from({length:10},(_,i)=>Math.floor(i/2)*200);
  fields[3].values=Array.from({length:10},(_,i)=>Math.floor(i/2)*100);
  fields[2].values[6]=NaN;
  const frame=prepareNativeOverview(index,time,fields)!;
  const centres=[77.26159220971192,69.40289122124551,57.04516467328688,38.579479148595624,13.82259459306431];
  const rows=[4,3,3,2,1];
  for(let y=0;y<5;y++)for(let x=0;x<2;x++){
   const row=rows[y],probe=nativeOverviewDisplayedProbe(frame,centres[y],7.25+x*.5);
   expect(probe.sample).toEqual({imagePixel:{x,y},displayGridSample:{row,column:x,index:row*2+x,latitude:row*20,longitude:7+x}});
   expect(probe.status).toBe(row===3&&x===0?'missing':'available');
   if(probe.value)expect(probe.value.temperature).toBe(row*10);
  }
  expect(rasterBytes(frame)).toEqual([
   142,142,142,136,142,142,142,136,
   215,224,232,255,142,142,142,102,
   215,224,232,255,142,142,142,102,
   142,142,142,68,142,142,142,68,
   142,142,142,34,142,142,142,34,
  ]);
  // The declared south edge belongs to the final image pixel, whose sampled row is 1, not 0.
  expect(nativeOverviewImageSample(frame,0,7)).toEqual({imagePixel:{x:0,y:4},displayGridSample:{row:1,column:0,index:2,latitude:20,longitude:7}});
  expect(nativeOverviewAt(frame,0,7)?.temperature).toBe(0);
 });
 it('includes exactly the declared outer corners without half-cell extension',()=>{
  const {index,fields}=completeFixture([50,51,52],[0,1,2]),frame=prepareNativeOverview(index,time,fields)!;
  for(const [lat,lon,x,y,row,cell] of [[50,0,0,2,0,0],[50,2,2,2,0,2],[52,0,0,0,2,6],[52,2,2,0,2,8]]){
   expect(nativeOverviewImageSample(frame,lat,lon)).toEqual({imagePixel:{x,y},displayGridSample:{row,column:x,index:cell,latitude:lat,longitude:lon}});
   expect(nativeOverviewDisplayedProbe(frame,lat,lon).status).toBe('available');
  }
 });
 it('rejects just-outside, non-finite and unwrapped world-copy coordinates without any sampled metadata',()=>{
  const {index,fields}=completeFixture([50,51,52],[0,1,2]),frame=prepareNativeOverview(index,time,fields)!;
  for(const [lat,lon] of [
   [50-1e-8,1],[52+1e-8,1],[51,-1e-8],[51,2+1e-8],
   [NaN,1],[51,NaN],[Infinity,1],[-Infinity,1],[51,Infinity],[51,-Infinity],
   [50.1,.6+360],[50.1,.6-360],
  ]){
   expect(nativeOverviewImageSample(frame,lat,lon)).toBeNull();
   expect(nativeOverviewDisplayedProbe(frame,lat,lon)).toEqual({
    sampling:'source-image-nearest',samplingLabel:'Rasterwert des Quellbilds',
    geometry:'declared-image-bounds',renderedPixelParity:'not-asserted',
    status:'outside-grid',value:null,label:'Außerhalb des Quellbildrasters',sample:null,
   });
  }
 });
 it('selects east pixels at exactly representable internal longitude boundaries and their two sides',()=>{
  const {index,fields}=completeFixture([50,51,52],[0,1.5,3]),frame=prepareNativeOverview(index,time,fields)!;
  for(const boundary of [1,2])for(const delta of [-1e-8,0,1e-8]){
   const x=delta<0?boundary-1:boundary;
   expect(nativeOverviewImageSample(frame,51.1,boundary+delta)).toEqual({
    imagePixel:{x,y:1},displayGridSample:{row:1,column:x,index:3+x,latitude:51,longitude:x*1.5},
   });
  }
 });
 it('selects the correct two sides of Mercator row boundaries without asserting GPU tie behavior',()=>{
  const {index,fields}=completeFixture([50,51,52],[0,1,2]),frame=prepareNativeOverview(index,time,fields)!;
  // Inverse/forward Mercator round trips need not land exactly on an integer pixel boundary.
  for(const [latitude,northY,southY] of [[51.34290678009563,0,1],[50.67625593132516,1,2]]){
   for(const [lat,y] of [[latitude+1e-8,northY],[latitude-1e-8,southY]]){
    const row=2-y;
    expect(nativeOverviewImageSample(frame,lat,1)).toEqual({imagePixel:{x:1,y},displayGridSample:{row,column:1,index:row*3+1,latitude:50+row,longitude:1}});
   }
  }
 });
 it('caches frozen scalar geometry per frame and keeps image bounds and semantic labels unchanged across variants',()=>{
  const {index,fields}=completeFixture([50,51,52],[0,1,2]),frame=prepareNativeOverview(index,time,fields)!;
  const arrays=fields.map(field=>({lats:field.lats,lons:field.lons,values:field.values}));
  const geometry=nativeOverviewRasterGeometry(frame),raster=canvasHarness();
  try{
   const scene=createNativeOverviewPresentation(frame,[],'overview'),winter=createNativeOverviewPresentation(frame,[],'winter-overview');
   nativeOverviewDisplayedProbe(frame,50.6,.6);
   expect(nativeOverviewRasterGeometry(frame)).toBe(geometry);expect(Object.isFrozen(geometry)).toBe(true);
   expect(geometry).toMatchObject({width:3,height:3,west:0,east:2,southLatitude:50,northLatitude:52,latitudeStep:1});
   expect(geometry.south).toBeCloseTo(1.010683188683021,14);expect(geometry.north).toBeCloseTo(1.0661617106056688,14);
   expect(Object.values(geometry).every(value=>typeof value==='number')).toBe(true);
   for(const variant of [scene,winter]){
    expect(variant.mapFrame.raster).toMatchObject({bounds:[[50,0],[52,2]],resampling:'nearest'});
    expect(variant.displayedProbe).toBe(OVERVIEW_DISPLAYED_PROBE);
   }
   expect(Object.isFrozen(OVERVIEW_DISPLAYED_PROBE)).toBe(true);
   expect(OVERVIEW_DISPLAYED_PROBE).toMatchObject({sampling:'source-image-nearest',label:'Rasterwert des Quellbilds',
    geometry:'declared-image-bounds',renderedPixelParity:'not-asserted'});
   expect(OVERVIEW_DISPLAYED_PROBE.description).toContain('reguläre Darstellungsraster, nicht auf ursprüngliche DWD-Zellzentren');
   expect(raster.createElement).toHaveBeenCalledTimes(1);
   const next=completeFixture([50,51,52],[0,1,2]),nextFrame=prepareNativeOverview(next.index,time,next.fields)!;
   expect(nativeOverviewRasterGeometry(nextFrame)).not.toBe(geometry);
   expect(nativeOverviewRasterGeometry(nextFrame)).toEqual(geometry);
   fields.forEach((field,i)=>{
    expect(field.lats).toBe(arrays[i].lats);expect(field.lons).toBe(arrays[i].lons);expect(field.values).toBe(arrays[i].values);
   });
  }finally{vi.unstubAllGlobals()}
 });
 it('keeps nearest-grid places, isobar masks and export rows separate where the displayed image is valid',()=>{
  const {index,fields}=completeFixture([50,51,52],[0,1,2]);
  fields[2].values[1]=NaN;
  fields[2].isobars=[{level:1010,paths:[[[50.1,.6],[50.2,.7]],[[50.1,.1],[50.2,.2]]]}];
  const frame=prepareNativeOverview(index,time,fields)!,places=[{name:'Nearest missing',latitude:50.1,longitude:.6},{name:'Nearest valid',latitude:50.1,longitude:.1}];
  expect(nativeOverviewDisplayedProbe(frame,50.1,.6).status).toBe('available');
  expect(nativeOverviewProbe(frame,50.1,.6)).toEqual({status:'missing',value:null,label:OVERVIEW_NODATA.label});
  expect(nativeOverviewAt(frame,50.1,.6)).toBeNull();
  expect(overviewPlaceFeatures(frame,places,'overview').features.map(feature=>feature.properties.name)).toEqual(['Nearest valid']);
  const pressure=overviewPressureFeatures(frame);
  expect(pressure.omittedSegments).toBe(1);expect(pressure.data.features).toHaveLength(1);
  expect(pressure.data.features[0].geometry.coordinates).toEqual([[.1,50.1],[.2,50.2]]);
  const raster=canvasHarness();
  try{
   const svg=nativeOverviewSvg(createNativeOverviewPresentation(frame,places,'overview'),places);
   const rows=[...svg.matchAll(/<text x="775" y="\d+" font-size="13">([^<]*)<\/text>/g)].map(match=>match[1]);
   expect(rows).toEqual(['– · Keine gemeinsamen Rasterdaten','-2 °C · 0 mm/1 h · 1010 hPa · 20 %']);
   expect(raster.put).toHaveBeenCalledTimes(1);
  }finally{vi.unstubAllGlobals()}
 });
 it('keeps nonuniform, reversed, duplicate and dateline-crossing axes outside admission on both axes',()=>{
  for(const [lats,lons] of [
   [[50,51,52.1],[0,1,2]],[[50,51,52],[0,1,2.1]],
   [[52,51,50],[0,1,2]],[[50,51,52],[2,1,0]],
   [[50,50,51],[0,1,2]],[[50,51,52],[0,0,1]],
   [[50,51],[179,-179]],[[50,51],[179,181]],
  ]){
   const {index,fields}=completeFixture(lats,lons);
   expect(prepareNativeOverview(index,time,fields)).toBeNull();
  }
 });
 it('fails closed when distinct admitted latitude numbers collapse to one Mercator coordinate',()=>{
  const {index,fields}=completeFixture([0,Number.EPSILON],[0,1]),frame=prepareNativeOverview(index,time,fields)!;
  expect(frame).not.toBeNull();
  expect(frame.cloud.lats[1]).toBeGreaterThan(frame.cloud.lats[0]);
  const message='Overview-Rastergrenzen sind in Mercator nicht unterscheidbar.';
  expect(()=>nativeOverviewRasterGeometry(frame)).toThrow(message);
  expect(()=>nativeOverviewImageSample(frame,0,0)).toThrow(message);
  expect(()=>nativeOverviewDisplayedProbe(frame,0,0)).toThrow(message);
  const raster=canvasHarness();
  try{
   expect(()=>nativeOverviewRaster(frame)).toThrow(message);
   expect(raster.put).not.toHaveBeenCalled();expect(raster.toDataURL).not.toHaveBeenCalled();
  }finally{vi.unstubAllGlobals()}
 });
});
const end='2026-11-27T03:00:00Z';
function snow(model:SnowSourceField['model']='icon-d2'){
 const mk=(parameter:SnowSourceField['parameter'],t:string,hash:string,values:number[]):SnowSourceField=>({model,run,time:t,startTime:run,parameter,unit:'kg/m²',gridSha256:'a'.repeat(64),sourceSha256:hash.repeat(64),values:Float64Array.from(values)});
 return [mk('snow_gsp',time,'1',[2,0,NaN,10]),mk('snow_gsp',end,'2',[4,0,3,13]),mk('snow_con',time,'3',[1,0,0,1]),mk('snow_con',end,'4',[2,0,2,4])] as const;
}
describe('isolated original DWD snow arithmetic',()=>{
 it.each(['icon-d2','icon-eu','icon'] as const)('keeps interval SWE and true zero for %s',model=>{
  const f=snow(model),result=dwdSnowIntervalSwe(...f);
  expect(Array.from(result.values)).toEqual([3,0,NaN,6]);
  expect(result).toMatchObject({model,run,start:time,end,unit:'mm SWE'});
  expect(f[0].values[0]).toBe(2);
 });
 it('rejects reset even when another component grows or is missing',()=>{
  const f=snow();f[1].values[0]=1;f[3].values[0]=20;
  expect(()=>dwdSnowIntervalSwe(...f)).toThrow('negative Differenz');
  f[2].values[0]=NaN;expect(()=>dwdSnowIntervalSwe(...f)).toThrow('negative Differenz');
 });
 it('rejects different model/grid/units, invalid values and duplicate source identity',()=>{
  const f=snow();
  expect(()=>dwdSnowIntervalSwe(f[0],{...f[1],model:'icon'},f[2],f[3])).toThrow();
  expect(()=>dwdSnowIntervalSwe(f[0],{...f[1],gridSha256:'b'.repeat(64)},f[2],f[3])).toThrow();
  expect(()=>dwdSnowIntervalSwe(f[0],{...f[1],unit:'m'},f[2],f[3])).toThrow();
  expect(()=>dwdSnowIntervalSwe(f[0],{...f[1],sourceSha256:f[0].sourceSha256},f[2],f[3])).toThrow();
  f[1].values[0]=Infinity;expect(()=>dwdSnowIntervalSwe(...f)).toThrow();
 });
 it('rejects invalid UTC and normalized calendar dates',()=>{
  const f=snow();
  for(const time of ['2026-02-30T01:00:00Z','2026-11-27T01:00:00','2026-11-27T01:00:00+01:00','2026-11-27T01:00:00.500Z']){
   expect(()=>dwdSnowIntervalSwe({...f[0],time},f[1],{...f[2],time},f[3])).toThrow();
  }
 });
 it('rejects malformed source shapes before dereferencing and does not coerce hash fields',()=>{
  const f=snow();
  expect(()=>dwdSnowIntervalSwe(null as unknown as SnowSourceField,f[1],f[2],f[3])).toThrow('Originalfeld-Metadaten');
  expect(()=>dwdSnowIntervalSwe({...f[0],sourceSha256:1 as unknown as string},f[1],f[2],f[3])).toThrow('Originalfeld-Metadaten');
  expect(()=>geometricSnowDepthCm(null as unknown as SnowSourceField)).toThrow('geometrische Schneehöhe');
 });
 it('converts only geometric depth, preserving small values and missing',()=>{
  const f=snow()[0],depth:SnowSourceField={...f,parameter:'h_snow',unit:'m',startTime:f.time,values:Float64Array.from([0,.004,.12345,NaN])};
  const values=geometricSnowDepthCm(depth);
  expect(values[0]).toBe(0);expect(values[1]).toBeCloseTo(.4,12);
  expect(values[2]).toBeCloseTo(12.345,12);expect(Number.isNaN(values[3])).toBe(true);
  expect(()=>geometricSnowDepthCm(f)).toThrow();
 });
});

describe('Overview presentation preparation',()=>{
 it('keeps canonical WMO phase evidence distinct from the hourly amount',()=>{
  for(let code=0;code<=99;code++)expect(overviewEndpointWeather(code)?.code).toBe(code);
  for(const code of [20,29,93,94,95,97,98])expect(overviewEndpointWeather(code)?.phase).toBe('unbestimmt');
  expect(overviewEndpointWeather(56)?.label).toBe('Gefr. Sprühregen');
  expect(overviewEndpointWeather(76)?.label).toBe('Eisnadeln');
  expect(overviewEndpointWeather(77)?.label).toBe('Schneegriesel');
  expect(overviewEndpointWeather(78)?.label).toBe('Schneesterne');
  expect(overviewEndpointWeather(79)?.label).toBe('Eiskörner');
  expect(overviewEndpointWeather(96)?.phase).toBe('Graupel/Hagel');
  expect(overviewEndpointWeather(91)?.label).toBe('Regenschauer nach Gewitter');
  for(const code of [NaN,-1,100,71.5])expect(overviewEndpointWeather(code)).toBeNull();
 });
 it('samples the shared nearest cell, preserves zero and rejects missing and outside points',()=>{
  const {index,fields}=fixture(),frame=prepareNativeOverview(index,time,fields)!;
  expect(nativeOverviewAt(frame,50,7)).toMatchObject({precipitation:0,temperature:-2,endpointWeather:{label:'Schnee'}});
  expect(nativeOverviewAt(frame,51,7)).toBeNull();expect(nativeOverviewAt(frame,49.999,7)).toBeNull();
 });
 it('keeps exact original pressure segments with a complete common mask',()=>{
  const {index,fields}=fixture();
  fields[2].isobars=[{level:1010,paths:[[[50,7],[50,8]],[[50,7],[51,8]],[[51,7],[51,8]]]}];
  const result=overviewPressureFeatures(prepareNativeOverview(index,time,fields)!);
  expect(result.omittedSegments).toBe(2);expect(result.data.features).toHaveLength(1);
  expect(result.data.features[0].geometry.coordinates).toEqual([[7,50],[8,50]]);
  expect(fields[2].isobars[0].paths).toHaveLength(3);
 });
 it('deduplicates named locations on the same cell and keeps winter labels independent of quantity',()=>{
  const {index,fields}=fixture(),frame=prepareNativeOverview(index,time,fields)!;
  const places=[{name:'A',latitude:50,longitude:7},{name:'Duplicate',latitude:50.1,longitude:7.1},{name:'Missing',latitude:51,longitude:7},{name:'B',latitude:51,longitude:8}];
  const winter=overviewPlaceFeatures(frame,places,'winter-overview');
  expect(winter.features.map(f=>f.properties.name)).toEqual(['A','B']);
  expect(winter.features[0].properties.label).toContain('Schnee');
  expect(overviewPlaceFeatures(frame,places,'overview').features[0].properties.label).not.toContain('Schnee');
 });
});

describe('Overview shared temporal scene and export',()=>{
 it('exports the same cached PNG and distinct missing/outside rows with an accessible checker legend',()=>{
  const {index,fields}=fixture(),frame=prepareNativeOverview(index,time,fields)!;
  const raster=canvasHarness();
  try{
   const places=[
    {name:'A & Tal',latitude:50,longitude:7},
    {name:'Maskierte Zelle',latitude:51,longitude:7},
    {name:'Außerhalb',latitude:49.999999,longitude:7},
   ];
   const scene=createNativeOverviewPresentation(frame,places,'overview');
   const winter=createNativeOverviewPresentation(frame,places,'winter-overview');
   expect(scene.noData).toBe(OVERVIEW_NODATA);expect(winter.noData).toBe(scene.noData);
   expect(scene.mapFrame.raster?.url).toBe(winter.mapFrame.raster?.url);
   expect(scene.pressure).toBe(winter.pressure);
   for(const candidate of [scene,winter]){
    const svg=nativeOverviewSvg(candidate,places);
    expect(svg.match(/<image\b/g)).toHaveLength(1);
    expect(svg).toContain(`href="${candidate.mapFrame.raster!.url}"`);
    expect(svg).toContain('<desc>'+OVERVIEW_NODATA.legend+'. '+OVERVIEW_NODATA.description+'</desc>');
    expect(svg).toContain('>Karomuster: keine gemeinsamen Rasterdaten</text>');
    expect(svg.match(/fill="rgb\(82,98,113\)"/g)).toHaveLength(2);
    expect(svg.match(/fill="rgb\(215,224,232\)"/g)).toHaveLength(2);
    expect(svg).toContain('A &amp; Tal');expect(svg).not.toContain('A & Tal');
    const rows=[...svg.matchAll(/<text x="775" y="\d+" font-size="13">([^<]*)<\/text>/g)].map(match=>match[1]);
    expect(rows).toEqual([
     '-2 °C · 0 mm/1 h · 1010 hPa · 20 %',
     '– · Keine gemeinsamen Rasterdaten',
     '– · Außerhalb des dargestellten Rasters',
    ]);
    expect(svg.match(/WW 71 · Schnee/g)).toHaveLength(1);
   }
   // Variants, named-place changes and export all reuse one admitted frame raster.
   createNativeOverviewPresentation(frame,[{name:'B',latitude:51,longitude:8}],'overview');
   expect(raster.createElement).toHaveBeenCalledTimes(1);
   expect(raster.put).toHaveBeenCalledTimes(1);
   expect(raster.toDataURL).toHaveBeenCalledTimes(1);
   const next=completeFixture();
   createNativeOverviewPresentation(prepareNativeOverview(next.index,time,next.fields)!,[],'overview');
   expect(raster.createElement).toHaveBeenCalledTimes(2);
   expect(raster.put).toHaveBeenCalledTimes(2);
  }finally{vi.unstubAllGlobals()}
 });

 it('reuses one raster across variants and preserves original pressure/labels in one frame',()=>{
  const {index,fields}=fixture();
  fields[2].isobars=[{level:1010,paths:[[[50,7],[50,8]]]}];
  const frame=prepareNativeOverview(index,time,fields)!;
  const pixels=new Uint8ClampedArray(16),put=vi.fn(),canvas={width:0,height:0,getContext:()=>({createImageData:()=>({data:pixels}),putImageData:put}),toDataURL:()=> 'data:image/png;base64,fixture'};
  vi.stubGlobal('document',{createElement:()=>canvas});
  try{
   const places=[{name:'A & Tal',latitude:50,longitude:7},{name:'Keine Daten',latitude:51,longitude:7}];
   const a=createNativeOverviewPresentation(frame,places,'overview'),b=createNativeOverviewPresentation(frame,places,'winter-overview');
   expect(put).toHaveBeenCalledTimes(1);expect(a.pressure).toBe(b.pressure);
   expect(a.mapFrame.raster?.resampling).toBe('nearest');expect(a.mapFrame.groups.map(g=>g.id)).toEqual(['isobars','temperature-and-weather']);
   expect(b.mapFrame.key).not.toBe(a.mapFrame.key);
   const svg=nativeOverviewSvg(b,places);
   expect(svg).toContain('Winter Overview');expect(svg).toContain('image-rendering:pixelated');
   expect(svg).toContain('A &amp; Tal');expect(svg).toContain('0 mm/1 h');expect(svg).toContain('WW 71 · Schnee');
   expect(svg).toContain('Keine gemeinsamen Rasterdaten');expect(svg).toContain('keine Aussage über die Phase der gesamten Stunde');
   expect(svg).toContain('2026-11-27 00:00 UTC');expect(svg).toContain('2026-11-27 01:00 UTC');
   expect(svg).not.toContain('A & Tal');
   expect(()=>nativeOverviewSvg({...b,mapFrame:{...b.mapFrame,raster:undefined}},places)).toThrow('Raster fehlt');
  }finally{vi.unstubAllGlobals()}
 });
});


describe('Overview bounded exact RGB lookup',()=>{
 it('matches the canonical absolute palette for all admitted integer tenths of mm and fallback values',()=>{
  const {fields}=fixture(),scale=nativeMapScale(fields[1],'absolute');
  const exact=(raw:number)=>mapColorAt(scale,raw*fields[1].scale);
  const color=vi.fn(exact),lookup=createOverviewRainColorLookup(4000000,color);
  const expected=(raw:number)=>{const hex=exact(raw);return hex==='transparent'?-1:parseInt(hex.slice(1),16)};
  for(let raw=0;raw<=65000;raw++)if(lookup(raw)!==expected(raw))throw Error('RGB mismatch at raw '+raw);
  for(const raw of [NaN,Infinity,-Infinity,-1,0,.5,1.000000001,1023,1024,65000])expect(lookup(raw)).toBe(expected(raw));
  color.mockClear();for(let i=0;i<1000;i++)for(const raw of [0,1,17,100,999,1023])if(lookup(raw)!==expected(raw))throw Error('Cached RGB mismatch at raw '+raw);
  expect(color).not.toHaveBeenCalled();
  lookup(1024);lookup(1024);expect(color).toHaveBeenCalledTimes(2);
 });
 it('keeps transparent and black distinct and never reuses a previous render palette',()=>{
  const black=vi.fn(()=> '#000000'),transparent=vi.fn(()=> 'transparent');
  const a=createOverviewRainColorLookup(4,black),b=createOverviewRainColorLookup(4,transparent);
  expect([a(0),a(0),b(0),b(0)]).toEqual([0,0,-1,-1]);
  expect(black).toHaveBeenCalledTimes(1);expect(transparent).toHaveBeenCalledTimes(1);
  a(4);a(4);expect(black).toHaveBeenCalledTimes(3);
 });
});
