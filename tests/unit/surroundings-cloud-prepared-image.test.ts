import {afterEach,describe,expect,it,vi} from 'vitest';
import {chooseSurroundingsCloudFrames,chooseSurroundingsCloudTimeline,createSurroundingsCloudImageCache,selectSurroundingsCloudTime,surroundingsCloudRetryScope,type SurroundingsCloudImage} from '../../src/currentSurroundingsCloudImage';
import {cloudWeatherAt,cloudWeatherPixel,cloudWeatherRaster,significantWeatherStyle,type CloudWeatherData} from '../../src/cloudWeatherData';
import {MID_MAP_CACHE_MAX_BYTES} from '../../src/verifiedMapFrameCache';
import type {SynopticModel} from '../../src/nativeSynopticFields';
import {mercatorY} from '../../src/precipitationTotals';
const frame=(hour:number,url='data:image/png;base64,verified'):SurroundingsCloudImage=>({url,bounds:[[45,5],[55,15]],model:'DWD ICON-D2-RUC',modelId:'icon-d2-ruc',run:'2026-12-21T12:00:00Z',validTime:`2026-12-21T${hour}:00:00Z`,temporalMethod:'original'});
afterEach(()=>vi.unstubAllGlobals());
describe('promoted selection and retry scopes remain distinct',()=>{
 it('retains the frame scope at 14UTC while ordinary new catalogues keep their original fallback',()=>{
  const t=Date.parse('2026-12-21T14:00:00Z'),old=[t,t+3600000,t+7200000],fresh=old.slice(1);
  expect(surroundingsCloudRetryScope(true,false,true,false,t)).toBe('frame');
  expect(selectSurroundingsCloudTime(old,t)).toBe(t);
  expect(selectSurroundingsCloudTime(fresh,t)).toBe(t+3600000);
  expect(surroundingsCloudRetryScope(true,false,true,false,undefined)).toBe('catalogue');
 });
});
describe('surroundings original RUC selection',()=>{
 const hour=3600000,run=Date.parse('2026-12-31T06:00:00Z'),time=run+5*hour;
 const make=(label:string,init:number):SynopticModel=>({label,run:new Date(init).toISOString(),resolutionKm:2.2,license:'CC BY 4.0',frames:[{hour:(time-init)/hour,time:new Date(time).toISOString(),file:'fixture.bin',sha256:'a'.repeat(64),bytes:1,decodedBytes:1,encoding:'gzip-json',cloudWeather:true}]});
 const ruc=make('RUC',run),d2=make('D2',run-6*hour);
 it('uses the exact fresh RUC original before ICON-D2, even for a future target',()=>{
  expect(chooseSurroundingsCloudFrames({'icon-d2':d2,'icon-d2-ruc':ruc},time,run+4*hour).map(c=>c.modelId)).toEqual(['icon-d2-ruc','icon-d2']);
 });
 it('expires RUC against wall time, preserving the original D2 fallback and no invented slots',()=>{
  const now=run+4*hour+1;
  expect(chooseSurroundingsCloudFrames({'icon-d2':d2,'icon-d2-ruc':ruc},time,now).map(c=>c.modelId)).toEqual(['icon-d2']);
  expect(chooseSurroundingsCloudTimeline({'icon-d2-ruc':ruc},null,now)).toEqual([]);
  expect(chooseSurroundingsCloudTimeline({'icon-d2':d2,'icon-d2-ruc':ruc},null,now)).toEqual([time]);
 });
});
describe('prepared surroundings images are a bounded local optimization',()=>{
 it('keeps three visited originals and refreshes access without altering provenance',()=>{
  const c=createSurroundingsCloudImageCache(),a=frame(13),b=frame(14),d=frame(15);
  for(const image of [a,b,d])c.remember(image);
  expect(c.get(Date.parse(a.validTime))).toBe(a);
  c.remember(a);c.remember(frame(16));
  expect(c.get(Date.parse(b.validTime))).toBeUndefined();
  expect(c.get(Date.parse(a.validTime))).toBe(a);
  expect(c.get(Date.parse(d.validTime))).toBe(d);
 });
 it('a new catalogue/location cache cannot return another scope or a malformed time',()=>{
  const old=createSurroundingsCloudImageCache(),fresh=createSurroundingsCloudImageCache();
  old.remember(frame(13));expect(fresh.get(Date.parse(frame(13).validTime))).toBeUndefined();
  fresh.remember({...frame(14),validTime:'missing'});expect(fresh.get(NaN)).toBeUndefined();
 });
 it('enforces the existing byte ceiling as well as item count',()=>{
  const c=createSurroundingsCloudImageCache();
  c.remember(frame(13,'a'.repeat(MID_MAP_CACHE_MAX_BYTES/4)));
  c.remember(frame(14,'b'.repeat(MID_MAP_CACHE_MAX_BYTES/4)));
  c.remember(frame(15,'c'.repeat(MID_MAP_CACHE_MAX_BYTES/4)));
  expect(c.get(Date.parse(frame(13).validTime))).toBeUndefined();
  expect(c.get(Date.parse(frame(14).validTime))).toBeDefined();
  c.remember(frame(16,'x'.repeat(MID_MAP_CACHE_MAX_BYTES/2+1)));
  expect(c.get(Date.parse(frame(16).validTime))).toBeUndefined();
 });
});
describe('optimized shared cloud renderer preserves every original categorical pixel',()=>{
 it('matches the original .653 colour arithmetic for every WMO code and cloud boundary',()=>{
  const original=(cover:number|null,code:number|null):number[]=>{
   const style=significantWeatherStyle(code),v=cover===null||!Number.isFinite(cover)?null:Math.max(0,Math.min(100,cover));
   if(!style&&(v===null||v===0))return [0,0,0,0];
   const alpha=v===null?0:Math.round(2.15*v),shade=v===null?231:Math.round(227+v*.21),base=[shade,Math.min(255,shade+3),Math.min(255,shade+7)];
   if(!style)return [...base,alpha];
   const rgb=[1,3,5].map(j=>parseInt(style.color.slice(j,j+2),16)),phenomenon=style.codes.some(c=>c>=40&&c<=49)?200:231,a=phenomenon/255,b=alpha/255,total=a+b*(1-a);
   return [...rgb.map((v,j)=>Math.round((v*a+base[j]*b*(1-a))/total)),Math.round(total*255)];
  };
  for(const cloud of [null,NaN,-1,0,.1,17.4,50,99.9,100,101])for(const code of [null,-1,.5,...Array.from({length:100},(_,i)=>i),255])expect(cloudWeatherPixel(cloud,code)).toEqual(original(cloud,code));
 });
 for(const [ny,nx,lat0,lon0,step] of [[12,13,43.18,-3.85,.025],[17,21,45,5,.1],[10,1601,30,-23,.025]])it(`agrees with the original nearest-cell formula on ${ny}x${nx}`,()=>{
  const lats=Array.from({length:ny},(_,i)=>lat0+i*step),lons=Array.from({length:nx},(_,i)=>lon0+i*step);
  const cloud=Array.from({length:ny*nx},(_,i)=>i%11===0?null:i%1001/10),weather=Array.from({length:ny*nx},(_,i)=>i%13===0?null:[0,1,45,61,73,85,95,99][i%8]);
  const data={model:'icon-d2-ruc',run:'2026-12-21T12:00:00Z',time:'2026-12-21T13:00:00Z',lats,lons,cloud,weather} as CloudWeatherData;
  let actual=new Uint8ClampedArray();const canvas={width:0,height:0,getContext:()=>({createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:(image:{data:Uint8ClampedArray})=>{actual=image.data}}),toDataURL:()=> 'data:image/png;base64,test'};
  vi.stubGlobal('document',{createElement:()=>canvas});cloudWeatherRaster(data);
  const expected=new Uint8ClampedArray(canvas.width*canvas.height*4),north=mercatorY(lats.at(-1)!),south=mercatorY(lats[0]);
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
   const lat=(2*Math.atan(Math.exp(north-(y+.5)/canvas.height*(north-south)))-Math.PI/2)*180/Math.PI,lon=lons[0]+(x+.5)/canvas.width*(lons.at(-1)!-lons[0]);
   const point=cloudWeatherAt(data,lat,lon);if(point)expected.set(cloudWeatherPixel(point.cloud,point.weather),(y*canvas.width+x)*4);
  }
  expect(actual).toEqual(expected);
 });
});
