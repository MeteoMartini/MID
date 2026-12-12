import {fetchVerifiedMapFrameBytes} from './verifiedMapFrameCache';
import {readDurableStorageValue,writeDurableStorageValue} from './storageSafety';
import type {NativeField,NativeIndex} from './nativeModelFields';
import type {SynopticField,SynopticIndex} from './nativeSynopticFields';
import type {WeatherMapMetadata} from './WeatherMapsData';
import {nearestUnifiedTime} from './unifiedMapCatalog';
import {mercatorY} from './precipitationTotals';
import {decodeNativeMapGzip} from './nativeMapCompression';
import type {SynopticFrame,SynopticModel} from './nativeSynopticFields';

export const CLOUD_WEATHER_LABEL='Wolken und signifikantes Wetter';
export const GDPS_CLOUD_LAYER='GDPS_15km_TotalCloudCover',GDPS_WEATHER_LAYER='GDPS_15km_PrecipType-Instant';
export type CloudWeatherData={run:string;time:string;model:string;resolutionKm?:number;lats:number[];lons:number[];cloud:(number|null)[];weather:(number|null)[]};
export function retainSameModelCloudWeatherFrame(previous:CloudWeatherData|null,modelId:string):CloudWeatherData|null{return previous?.model===modelId?previous:null}
export const SIGNIFICANT_WEATHER_STYLES=[
 {label:'Nebel',color:'#f4e625',codes:[11,12,40,41,42,43,44,45,46,47]},
 {label:'Nebel · Reif',color:'#babc20',codes:[48,49]},
 {label:'Regen / Niesel · leicht',color:'#39ed24',codes:[50,51,58,60,61,80]},
 {label:'Regen / Niesel · mäßig',color:'#24be28',codes:[52,53,62,63]},
 {label:'Regen / Niesel · stark',color:'#117b24',codes:[54,55,64,65,82]},
 {label:'Regen / Schauer · mäßig / stark',color:'#24be28',codes:[59,81]},
 {label:'Schneeregen · leicht',color:'#ffc991',codes:[68,83]},
 {label:'Schneeregen · mäßig / stark',color:'#ed9b4c',codes:[69,84]},
 {label:'Schnee · leicht',color:'#52e3ef',codes:[70,71,77,78,85]},
 {label:'Schnee · mäßig',color:'#438ee9',codes:[72,73]},
 {label:'Schnee · stark',color:'#174dba',codes:[74,75]},
 {label:'Schneeschauer · mäßig / stark',color:'#174dba',codes:[86]},
 {label:'Eisnadeln',color:'#b8ecff',codes:[76]},
 {label:'Gefrierender Regen / Niesel · leicht',color:'#ff665f',codes:[56,66]},
 {label:'Gefrierender Regen / Niesel · mäßig / stark',color:'#e52132',codes:[57,67]},
 {label:'Gewitter · ohne Niederschlag',color:'#939393',codes:[17]},
 {label:'Gewitter · leicht / mäßig',color:'#eb4ff0',codes:[95]},
 {label:'Gewitter · stark',color:'#b71ac9',codes:[97]},
 {label:'Gewitter mit Hagel',color:'#ab14b9',codes:[96,99]},
 {label:'Graupel / Eiskörner',color:'#af87db',codes:[79,87,88]},
 {label:'Hagel',color:'#d55bcc',codes:[89,90]},
 {label:'Staub / Sand',color:'#b69a66',codes:[30,31,32,33,34,35]},
 {label:'Schneetreiben',color:'#b4d7f0',codes:[36,37,38,39]},
 {label:'Regen · Gewitter zuvor',color:'#24be28',codes:[91,92]},
 {label:'Schnee / Schneeregen / Hagel · Gewitter zuvor',color:'#52e3ef',codes:[93,94]},
 {label:'Gewitter mit Staub / Sand',color:'#b69a66',codes:[98]},
 {label:'Böen',color:'#c39a7d',codes:[18]},
 {label:'Trichterwolke / Tornado',color:'#9b7373',codes:[19]}
];
export function significantWeatherStyle(code:number|null|undefined){return typeof code==='number'&&Number.isInteger(code)?SIGNIFICANT_WEATHER_STYLES.find(s=>s.codes.includes(code)):undefined}
export function cloudWeatherDescription(code:number|null){return code===null?'Wetter nicht verfügbar':significantWeatherStyle(code)?.label??(code<=3?'Keine signifikante Erscheinung':`Wettercode ${code}`)}
export function cloudWeatherSources(native:NativeIndex|null,synoptic:SynopticIndex|null){
 const choices:{id:string;label:string;resolutionKm?:number;sourceGrid?:'native'|'wms'}[]=[];
 const d2=synoptic?.models['icon-d2'];
 // The cloud/WW native fields do not use the DWD WMS "reg00625" grid.
 if(d2?.cloudWeatherFrames?.length||native?.products.sigwx?.frames.some(w=>native.products.cloud?.frames.some(c=>c.time===w.time)))
  choices.push({id:'icon-d2',label:'DWD ICON-D2',resolutionKm:d2?.cloudWeatherFrames?.length?d2.resolutionKm:undefined,sourceGrid:'native'});
 for(const id of ['icon-d2-ruc','icon-eu','icon']){
  const m=synoptic?.models[id];
  if(m?.cloudWeatherFrames?.length||m?.frames.some(f=>f.cloudWeather===true))
   choices.push({id,label:m!.label,resolutionKm:m!.resolutionKm,sourceGrid:'native'});
 }
 choices.push({id:'gdps',label:'ECCC GDPS Global',sourceGrid:'wms'});
 return choices;
}
/** Only physically paired native frames can fill a missing independent cloud/WW hour. */
export function pairedNativeCloudWeatherTimes(index:NativeIndex|null):string[]{
 const cloudTimes=new Set(index?.products.cloud?.frames.map(frame=>frame.time)??[]);
 return (index?.products.sigwx?.frames??[]).filter(frame=>cloudTimes.has(frame.time)).map(frame=>frame.time);
}
export function nativeCloudWeatherPair(cloud:NativeField,weather:NativeField):CloudWeatherData{
 if(cloud.kind!=='cloud'||weather.kind!=='sigwx'||cloud.run!==weather.run||cloud.time!==weather.time||cloud.lats.length!==weather.lats.length||cloud.lons.length!==weather.lons.length||cloud.lats.some((v,i)=>v!==weather.lats[i])||cloud.lons.some((v,i)=>v!==weather.lons[i]))throw Error('Wolken und Wetter benötigen denselben Lauf, Termin und Raster.');
 return {model:'icon-d2',run:cloud.run,time:cloud.time,lats:cloud.lats,lons:cloud.lons,cloud:cloud.values.map(v=>Number.isFinite(v)?v*cloud.scale:null),weather:weather.values.map(v=>Number.isFinite(v)?v*weather.scale:null)};
}
export function validateCloudWeatherField(d:any,id:string,model:SynopticModel,ref:SynopticFrame):CloudWeatherData{
 const axis=(a:any)=>Array.isArray(a)&&a.length>=10&&a.length<=2500&&a.every((v:any,i:number)=>Number.isFinite(v)&&(!i||v>a[i-1]&&Math.abs(v-a[i-1]-(a[1]-a[0]))<1e-5));
 if(d?.schema!=='mid.cloud-weather.field.v1'||d.model!==id||d.run!==model.run||d.time!==ref.time||d.cloudUnit!=='%'||d.weatherUnit!=='WMO 4677'||d.cloudScale!==.1||!axis(d.lats)||!axis(d.lons)||d.lats[0]<29.5||d.lats.at(-1)>70.5||d.lons[0]<-23.5||d.lons.at(-1)>62.5||!Number.isFinite(d.resolutionKm)||d.resolutionKm<1||d.resolutionKm>100)throw Error('Wolken-/Wetterfeld: Lauf, Termin oder Raster ungültig.');
 const n=d.lats.length*d.lons.length;if(!Array.isArray(d.cloud)||!Array.isArray(d.weather)||d.cloud.length!==n||d.weather.length!==n||d.cloud.some((v:any)=>v!==null&&(!Number.isInteger(v)||v<0||v>1000))||d.weather.some((v:any)=>v!==null&&(!Number.isInteger(v)||v<0||v>99))||d.cloud.filter((v:any,i:number)=>v!==null&&d.weather[i]!==null).length<n*.4)throw Error('Wolken-/Wetterwerte unvollständig oder ungültig.');
 return {...d,cloud:d.cloud.map((v:number|null)=>v===null?null:v*.1)};
}
export async function loadCloudWeatherField(base:string,id:string,model:SynopticModel,ref:SynopticFrame,signal:AbortSignal){const bytes=await fetchVerifiedMapFrameBytes((model.base??base)+ref.file,ref.sha256,ref.bytes,signal),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(bytes.byteLength!==ref.bytes||hash!==ref.sha256)throw Error('Wolken-/Wetterfeld-Prüfsumme ungültig.');return validateCloudWeatherField(JSON.parse(await decodeNativeMapGzip(bytes,ref.decodedBytes)),id,model,ref);}
export function synopticCloudWeather(field:SynopticField):CloudWeatherData{
 const c=field.cloudWeather;if(!c)throw Error('Keine bestätigten Wolken-/Wetterdaten für diesen Termin.');
 return {model:field.model,run:field.run,time:field.time,resolutionKm:field.resolutionKm,lats:field.lats,lons:field.lons,cloud:c.cloud.map(v=>v===null?null:v*c.cloudScale),weather:c.weather};
}
export function gdpsCloudWeatherCatalog(metadata:WeatherMapMetadata[]){
 const cloud=metadata.find(m=>m.layer===GDPS_CLOUD_LAYER),weather=metadata.find(m=>m.layer===GDPS_WEATHER_LAYER);
 if(!cloud||!weather||!cloud.styles?.some(s=>s.name==='CLOUD'&&s.rendering==='fill')||!weather.styles?.some(s=>s.name==='INSTPRECIPITATIONTYPE'&&s.rendering==='fill'))return null;
 const weatherTimes=new Set(weather.times),runs=new Set(weather.referenceTimes),times=cloud.times.filter(t=>weatherTimes.has(t)&&Date.parse(t)<=Date.now()+204*3600000).sort((a,b)=>Date.parse(a)-Date.parse(b));
 const run=cloud.referenceTimes.filter(r=>runs.has(r)).sort((a,b)=>Date.parse(a)-Date.parse(b)).at(-1);
 return run?{run,times:times.filter(t=>Date.parse(t)>=Date.parse(run))}:null;
}
export function gdpsCloudWeatherPlan(metadata:WeatherMapMetadata[],target:number){
 const catalog=gdpsCloudWeatherCatalog(metadata),time=nearestUnifiedTime(catalog?.times??[],target);
 return catalog&&time?{...catalog,time}:null;
}
export function cloudWeatherAt(data:CloudWeatherData,lat:number,lon:number){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<data.lats[0]||lat>data.lats.at(-1)!||lon<data.lons[0]||lon>data.lons.at(-1)!)return null;
 const row=Math.round((lat-data.lats[0])/(data.lats[1]-data.lats[0])),col=Math.round((lon-data.lons[0])/(data.lons[1]-data.lons[0]));
 return cloudWeatherCell(data,row*data.lons.length+col);
}
function cloudWeatherCell(data:CloudWeatherData,i:number){
 const cloud=data.cloud[i],weather=data.weather[i];return {cloud:typeof cloud==='number'&&Number.isFinite(cloud)?cloud:null,weather:typeof weather==='number'&&Number.isFinite(weather)?weather:null};
}

export type CloudWeatherRenderMode='pseudo';
export const CLOUD_WEATHER_ISOBARS_KEY='mid:cloud-weather-isobars:v1';
export function readCloudWeatherIsobars():boolean{
 try{return readDurableStorageValue(CLOUD_WEATHER_ISOBARS_KEY)==='true'}catch{return false}
}
export function writeCloudWeatherIsobars(enabled:boolean){
 try{writeDurableStorageValue(CLOUD_WEATHER_ISOBARS_KEY,String(enabled))}catch{/* Storage access may be blocked. */}
}
/** Optional 500-hPa geopotential-height contours from the same synoptic model run and valid time.
 * Kept separate from the preexisting MSLP setting so old selections migrate losslessly.
 */
export const parseCloudWeatherToggle=(raw:string|null):boolean|null=>raw==='true'?true:raw==='false'?false:null;
export const CLOUD_WEATHER_ISOHEIGHTS_KEY='mid:cloud-weather-isoheights:v1';
export function readCloudWeatherIsoheights():boolean{
 try{return readDurableStorageValue(CLOUD_WEATHER_ISOHEIGHTS_KEY)==='true'}catch{return false}
}
export function writeCloudWeatherIsoheights(enabled:boolean){
 try{writeDurableStorageValue(CLOUD_WEATHER_ISOHEIGHTS_KEY,String(enabled))}catch{/* unavailable storage: retain visible in-memory selection */ }
}
type WeatherPixelPaint={red:number;green:number;blue:number;alpha:number};
function prepareWeatherPixelPaint(style:ReturnType<typeof significantWeatherStyle>):WeatherPixelPaint|undefined{
 if(!style)return undefined;
 return {red:parseInt(style.color.slice(1,3),16),green:parseInt(style.color.slice(3,5),16),blue:parseInt(style.color.slice(5,7),16),
  alpha:(style.codes.some(code=>code>=40&&code<=49)?200:231)/255};
}
/** A synchronous raster owns its palette snapshot. First matching category wins,
 * as in significantWeatherStyle. No cloud quantization or cross-frame cache. */
function prepareRasterWeatherPaint(){
 const palette=new Map<number,WeatherPixelPaint>();
 for(const style of SIGNIFICANT_WEATHER_STYLES){
  const paint=prepareWeatherPixelPaint(style)!;
  for(const code of style.codes)if(Number.isInteger(code)&&!palette.has(code))palette.set(code,paint);
 }
 return palette;
}
function writeCloudWeatherPixel(out:number[]|Uint8ClampedArray,p:number,cloud:number|null|undefined,style:WeatherPixelPaint|undefined){
 const cover=typeof cloud==='number'&&Number.isFinite(cloud)?Math.max(0,Math.min(100,cloud)):null;
 // Explicit writes preserve the standalone point API and transparent NoData.
 if(!style&&(cover===null||cover===0)){out[p]=0;out[p+1]=0;out[p+2]=0;out[p+3]=0;return}
 const baseAlpha=cover===null?0:Math.round(2.15*cover);
 const shade=cover===null?231:Math.round(227+cover*.21);
 const green=Math.min(255,shade+3),blue=Math.min(255,shade+7);
 if(!style){out[p]=shade;out[p+1]=green;out[p+2]=blue;out[p+3]=baseAlpha;return}
 const a=style.alpha,b=baseAlpha/255,total=a+b*(1-a);
 // Preserve explicit Math.round before Uint8ClampedArray assignment.
 out[p]=Math.round((style.red*a+shade*b*(1-a))/total);
 out[p+1]=Math.round((style.green*a+green*b*(1-a))/total);
 out[p+2]=Math.round((style.blue*a+blue*b*(1-a))/total);
 out[p+3]=Math.round(total*255);
}
/** Display-only RGBA. No radiometry, inferred intensity or categorical interpolation. */
export function cloudWeatherPixel(cloud:number|null,weather:number|null,mode:CloudWeatherRenderMode='pseudo'):[number,number,number,number]{
 if(mode!=='pseudo')throw new Error('Nur das schematische Modell-Wolkenbild ist freigegeben.');
 const result:[number,number,number,number]=[0,0,0,0];
 writeCloudWeatherPixel(result,0,cloud,prepareWeatherPixelPaint(significantWeatherStyle(weather)));
 return result;
}

export function cloudWeatherRaster(data:CloudWeatherData,mode:CloudWeatherRenderMode='pseudo'){
 const canvas=document.createElement('canvas');canvas.width=Math.min(1600,data.lons.length);canvas.height=Math.min(1600,data.lats.length);const c=canvas.getContext('2d');if(!c)throw Error('Wolken-/Wetterdarstellung nicht verfügbar.');
 const image=c.createImageData(canvas.width,canvas.height),north=mercatorY(data.lats.at(-1)!),south=mercatorY(data.lats[0]);
 if(mode!=='pseudo')throw new Error('Nur das schematische Modell-Wolkenbild ist freigegeben.');
 const palette=prepareRasterWeatherPaint();
 // Separable Mercator raster mapping: the exact old pixel-centre formula
 // depends on y for latitude and x for longitude. Prepare indices once, with
 // identical nearest-cell rounding and bounds; no interpolation or new cache.
 const columns=Array.from({length:canvas.width},(_,x)=>{
  const lon=data.lons[0]+(x+.5)/canvas.width*(data.lons.at(-1)!-data.lons[0]);
  return !Number.isFinite(lon)||lon<data.lons[0]||lon>data.lons.at(-1)!?undefined:Math.round((lon-data.lons[0])/(data.lons[1]-data.lons[0]));
 });
 for(let y=0;y<canvas.height;y++){
  const lat=(2*Math.atan(Math.exp(north-(y+.5)/canvas.height*(north-south)))-Math.PI/2)*180/Math.PI;
  if(!Number.isFinite(lat)||lat<data.lats[0]||lat>data.lats.at(-1)!)continue;
  const rowOffset=Math.round((lat-data.lats[0])/(data.lats[1]-data.lats[0]))*data.lons.length;
  for(let x=0;x<canvas.width;x++){
   const col=columns[x];if(col===undefined)continue;
   const cell=rowOffset+col,weather=data.weather[cell];
   const style=typeof weather==='number'&&Number.isInteger(weather)?palette.get(weather):undefined;
   writeCloudWeatherPixel(image.data,(y*canvas.width+x)*4,data.cloud[cell],style);
  }
 }
 c.putImageData(image,0,0);return canvas.toDataURL('image/png');
}
