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
export type CloudWeatherData={run:string;time:string;model:string;resolutionKm?:number;lats:number[];lons:number[];cloud:(number|null)[];weather:(number|null)[];/** Original codes, present once MID has added the rain/snow mixture. */modelWeather?:(number|null)[]};
export function retainSameModelCloudWeatherFrame(previous:CloudWeatherData|null,modelId:string):CloudWeatherData|null{return previous?.model===modelId?previous:null}
/** One entry per colour, so that every colour of the legend has exactly one meaning. */
export const SIGNIFICANT_WEATHER_STYLES=[
 {label:'Nebel',color:'#f4e625',codes:[11,12,40,41,42,43,44,45,46,47]},
 {label:'Nebel mit Reifansatz',color:'#babc20',codes:[48,49]},
 {label:'Regen, Niesel, Schauer · leicht',color:'#39ed24',codes:[50,51,58,60,61,80]},
 {label:'Regen, Niesel · mäßig; Schauer · mäßig bis stark',color:'#24be28',codes:[52,53,59,62,63,81,91,92]},
 {label:'Regen, Niesel · stark; Schauer · sehr stark',color:'#117b24',codes:[54,55,64,65,82]},
 {label:'Schneeregen · leicht',color:'#ffc991',codes:[68,83]},
 {label:'Schneeregen · mäßig bis stark',color:'#ed9b4c',codes:[69,84]},
 {label:'Schnee, Schneeschauer · leicht',color:'#52e3ef',codes:[70,71,78,85,93,94]},
 // 86 starts at 1 mm/h like moderate snow (73); heavy snow (75) starts at 5 mm/h.
 {label:'Schnee · mäßig; Schneeschauer · mäßig bis stark',color:'#438ee9',codes:[72,73,86]},
 {label:'Schnee · stark',color:'#174dba',codes:[74,75]},
 {label:'Schneegriesel',color:'#8fb9cf',codes:[77]},
 {label:'Gefrierender Regen, Niesel · leicht',color:'#ff665f',codes:[56,66]},
 {label:'Gefrierender Regen, Niesel · mäßig bis stark',color:'#e52132',codes:[57,67]},
 {label:'Gewitter · leicht bis mäßig',color:'#eb4ff0',codes:[95]},
 {label:'Gewitter · stark oder mit Hagel',color:'#9a0fa8',codes:[96,97,99]},
 // WMO 4677 codes that ICON does not produce. They stay readable, but only a map that contains one lists it.
 {label:'Gewitter ohne Niederschlag',color:'#939393',codes:[17]},
 {label:'Eisnadeln',color:'#b8ecff',codes:[76]},
 {label:'Graupel, Eiskörner',color:'#af87db',codes:[79,87,88]},
 {label:'Hagel',color:'#d55bcc',codes:[89,90]},
 {label:'Staub, Sand',color:'#b69a66',codes:[30,31,32,33,34,35,98]},
 {label:'Schneetreiben',color:'#b4d7f0',codes:[36,37,38,39]},
 {label:'Böen',color:'#c39a7d',codes:[18]},
 {label:'Trichterwolke, Tornado',color:'#9b7373',codes:[19]}
];
/** Every weather code ICON can produce (DWD ICON database reference, table "WW"), 96 only in the 2 km models. */
export const ICON_WEATHER_CODES=[45,48,51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96];
/** Legend: the states of the displayed field first, then what else this map can show. */
export function weatherLegend(weather?:readonly (number|null)[]|null){
 const present=new Set(weather??[]),possible=new Set([...ICON_WEATHER_CODES,68,69,83,84]);
 const shown=SIGNIFICANT_WEATHER_STYLES.filter(s=>s.codes.some(c=>present.has(c)));
 return {shown,others:SIGNIFICANT_WEATHER_STYLES.filter(s=>!shown.includes(s)&&s.codes.some(c=>possible.has(c)))};
}
export function significantWeatherStyle(code:number|null|undefined){return typeof code==='number'&&Number.isInteger(code)?SIGNIFICANT_WEATHER_STYLES.find(s=>s.codes.includes(code)):undefined}
// The admitted WMO 4677 range is finite. Parse the unchanged legend colours
// once, rather than searching and parsing them for every raster pixel.
const CLOUD_WEATHER_PAINT=Array.from({length:100},(_,code)=>{
 const style=significantWeatherStyle(code);
 return style?{rgb:[1,3,5].map(j=>parseInt(style.color.slice(j,j+2),16)),alpha:style.codes.some(value=>value>=40&&value<=49)?200:231}:undefined;
});
const RAIN=['leicht','mäßig','stark'];
/** A point names exactly the coded state; the legend may join states of one colour. */
const WEATHER_TEXT:Record<number,string>={
 ...Object.fromEntries(RAIN.flatMap((s,i)=>[[51+2*i,`Niesel · ${s}`],[61+2*i,`Regen · ${s}`],[71+2*i,`Schnee · ${s}`]])),
 56:'Gefrierender Niesel · leicht',57:'Gefrierender Niesel · mäßig bis stark',66:'Gefrierender Regen · leicht',67:'Gefrierender Regen · mäßig bis stark',
 80:'Regenschauer · leicht',81:'Regenschauer · mäßig bis stark',82:'Regenschauer · sehr stark',83:'Schneeregenschauer · leicht',84:'Schneeregenschauer · mäßig bis stark',85:'Schneeschauer · leicht',86:'Schneeschauer · mäßig bis stark',
 91:'Regen · leicht · Gewitter zuvor',92:'Regen · mäßig bis stark · Gewitter zuvor',93:'Schnee, Schneeregen oder Hagel · leicht · Gewitter zuvor',94:'Schnee, Schneeregen oder Hagel · mäßig bis stark · Gewitter zuvor',98:'Gewitter mit Staub- oder Sandsturm'
};
export function cloudWeatherDescription(code:number|null){return code===null?'Wetter nicht verfügbar':WEATHER_TEXT[code]??significantWeatherStyle(code)?.label??(code<=3?'Keine signifikante Erscheinung':`Wettercode ${code}`)}
export const SLEET_NOTE='Schneeregen: ICON gibt dafür keinen Wettercode aus; MID ergänzt ihn, wo die DWD-Mengen desselben Laufs Regen und Schnee zugleich enthalten.';
/** WMO code of a rain/snow mixture with the character and strength of the model's own code. */
export function sleetWeatherCode(code:number|null){
 return code===null?null:[80,85].includes(code)?83:[81,82,86].includes(code)?84:[51,61,71,77].includes(code)?68:[53,55,63,65,73,75].includes(code)?69:null;
}
/** ICON codes rain or snow, never the mixture. The producer lists its cells from the DWD
 * amounts of the same run; the original codes stay available for the reading of a point. */
export function withSleet<T extends CloudWeatherData>(data:T,sleet:unknown):T{
 if(sleet===undefined)return data;
 const weather=[...data.weather];let last=-1;
 if(!Array.isArray(sleet))throw Error('Schneeregen-Ergänzung ungültig.');
 for(const cell of sleet){const code=Number.isInteger(cell)&&cell>last&&cell<weather.length?sleetWeatherCode(data.weather[cell]):null;if(code===null)throw Error('Schneeregen-Ergänzung ungültig.');weather[cell]=code;last=cell}
 return {...data,weather,modelWeather:data.weather};
}
export function cloudWeatherText(point:{cloud:number|null;weather:number|null;model?:number}){
 return `${point.cloud===null?'Wolken nicht verfügbar':`${Math.round(point.cloud)} % Wolken`} · ${cloudWeatherDescription(point.weather)}${point.model===undefined?'':` (aus DWD-Mengen, Modellcode ${point.model})`}`;
}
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
 const {sleet,...field}=d;return withSleet({...field,cloud:d.cloud.map((v:number|null)=>v===null?null:v*.1)},sleet);
}
export async function loadCloudWeatherField(base:string,id:string,model:SynopticModel,ref:SynopticFrame,signal:AbortSignal){const bytes=await fetchVerifiedMapFrameBytes((model.base??base)+ref.file,ref.sha256,ref.bytes,signal),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(bytes.byteLength!==ref.bytes||hash!==ref.sha256)throw Error('Wolken-/Wetterfeld-Prüfsumme ungültig.');return validateCloudWeatherField(JSON.parse(await decodeNativeMapGzip(bytes,ref.decodedBytes)),id,model,ref);}
export function synopticCloudWeather(field:SynopticField):CloudWeatherData{
 const c=field.cloudWeather;if(!c)throw Error('Keine bestätigten Wolken-/Wetterdaten für diesen Termin.');
 return withSleet({model:field.model,run:field.run,time:field.time,resolutionKm:field.resolutionKm,lats:field.lats,lons:field.lons,cloud:c.cloud.map(v=>v===null?null:v*c.cloudScale),weather:c.weather},c.sleet);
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
export function cloudWeatherAt(data:CloudWeatherData,lat:number,lon:number):{cloud:number|null;weather:number|null;model?:number}|null{
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<data.lats[0]||lat>data.lats.at(-1)!||lon<data.lons[0]||lon>data.lons.at(-1)!)return null;
 const row=Math.round((lat-data.lats[0])/(data.lats[1]-data.lats[0])),col=Math.round((lon-data.lons[0])/(data.lons[1]-data.lons[0])),i=row*data.lons.length+col;
 const cloud=data.cloud[i],weather=data.weather[i],model=data.modelWeather?.[i];return {...(typeof model==='number'&&model!==weather?{model}:{}),cloud:typeof cloud==='number'&&Number.isFinite(cloud)?cloud:null,weather:typeof weather==='number'&&Number.isFinite(weather)?weather:null};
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
/** Display-only RGBA. No radiometry, inferred intensity or categorical interpolation. */
export function cloudWeatherPixel(cloud:number|null,weather:number|null,mode:CloudWeatherRenderMode='pseudo'):[number,number,number,number]{
 if(mode!=='pseudo')throw new Error('Nur das schematische Modell-Wolkenbild ist freigegeben.');
 const paint=typeof weather==='number'&&Number.isInteger(weather)?CLOUD_WEATHER_PAINT[weather]:undefined;
 // White cloud cover over any basemap; categorical WW paint on top. No fake image detail.
 const cover=cloud===null||!Number.isFinite(cloud)?null:Math.max(0,Math.min(100,cloud));
 // Canonical fully transparent pixel: missing fields and confirmed clear sky are never white cloud pixels.
 if(!paint&&(cover===null||cover===0))return [0,0,0,0];
 const baseAlpha=cover===null?0:Math.round(2.15*cover);
 const shade=cover===null?231:Math.round(227+cover*.21);
 const base:[number,number,number]=[shade,Math.min(255,shade+3),Math.min(255,shade+7)];
 if(!paint)return [base[0],base[1],base[2],baseAlpha];
 const rgb=paint.rgb;
 const phenomenonAlpha=paint.alpha;
 const a=phenomenonAlpha/255,b=baseAlpha/255,total=a+b*(1-a);
 const mixed=rgb.map((v,j)=>Math.round((v*a+base[j]*b*(1-a))/total));
 return [mixed[0],mixed[1],mixed[2],Math.round(total*255)];
}

export function cloudWeatherRaster(data:CloudWeatherData,mode:CloudWeatherRenderMode='pseudo'){
 const canvas=document.createElement('canvas');canvas.width=Math.min(1600,data.lons.length);canvas.height=Math.min(1600,data.lats.length);const c=canvas.getContext('2d');if(!c)throw Error('Wolken-/Wetterdarstellung nicht verfügbar.');
 const image=c.createImageData(canvas.width,canvas.height),north=mercatorY(data.lats.at(-1)!),south=mercatorY(data.lats[0]);
 // Separable nearest-cell geometry: longitude is identical on every row.
 // Keep the original pixel-centre formula and categorical source-cell choice.
 const columns=Array.from({length:canvas.width},(_,x)=>Math.round(((data.lons[0]+(x+.5)/canvas.width*(data.lons.at(-1)!-data.lons[0]))-data.lons[0])/(data.lons[1]-data.lons[0])));
 for(let y=0;y<canvas.height;y++){
  const lat=(2*Math.atan(Math.exp(north-(y+.5)/canvas.height*(north-south)))-Math.PI/2)*180/Math.PI;
  if(lat<data.lats[0]||lat>data.lats.at(-1)!)continue;
  const row=Math.round((lat-data.lats[0])/(data.lats[1]-data.lats[0]))*data.lons.length;
  for(let x=0;x<canvas.width;x++){
   const i=row+columns[x],cloud=data.cloud[i],weather=data.weather[i];
   const rgba=cloudWeatherPixel(typeof cloud==='number'&&Number.isFinite(cloud)?cloud:null,typeof weather==='number'&&Number.isFinite(weather)?weather:null,mode);
   const p=(y*canvas.width+x)*4;
   for(let j=0;j<4;j++)image.data[p+j]=rgba[j];
  }
 }
 c.putImageData(image,0,0);return canvas.toDataURL('image/png');
}
