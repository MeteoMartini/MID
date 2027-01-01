import {fetchWithDeadline} from './fetchDeadline';
import {openRadarFile} from './radarFile';
import {projectWgs84,projectionFromDefinition,type RadarProjection} from './radarProjection';
type H5Node={value?:ArrayLike<number>|unknown;shape?:number[];attrs?:Record<string,unknown>};
export type RadolanRaster={values:ArrayLike<number>;width:number;height:number;gain:number;offset:number;nodata:number;undetect:number;quantity:string;projection:RadarProjection;minX:number;maxY:number;xScale:number;yScale:number};
export type RadolanPointSample={covered:boolean;amountMm:number;nearbyAmountMm:number;nearestWetKm?:number;column?:number;row?:number};

/** Nur der Ortswert bleibt im Speicher; 84 Raster belegten auf dem Gerät mehrere hundert Megabyte. */
const sampleCache=new Map<string,Promise<RadolanPointSample>>();
const MAX_CACHE=168;

function text(value:unknown):string{
 if(typeof value==='string')return value.replace(/\0/g,'').trim();
 if(value instanceof Uint8Array)return new TextDecoder().decode(value).replace(/\0/g,'').trim();
 if(ArrayBuffer.isView(value)){const view=value as unknown as ArrayLike<number>;return Array.from({length:view.length},(_,index)=>String.fromCharCode(Number(view[index])||0)).join('').replace(/\0/g,'').trim()}
 if(Array.isArray(value)&&value.every(item=>typeof item==='number'))return String.fromCharCode(...value).replace(/\0/g,'').trim();
 return String(value??'').replace(/\0/g,'').trim();
}
function scalar(value:unknown):number|undefined{
 if(ArrayBuffer.isView(value)){const view=value as unknown as ArrayLike<number>;value=view.length?view[0]:undefined}
 else if(Array.isArray(value))value=value[0];
 const result=Number(value);return Number.isFinite(result)?result:undefined;
}
function attr(node:H5Node|undefined,...names:string[]):unknown{const attrs=node?.attrs??{};for(const name of names){if(name in attrs)return attrs[name];const found=Object.keys(attrs).find(key=>key.toLowerCase()===name.toLowerCase());if(found)return attrs[found]}return undefined}
function getNode(file:{get(path:string):H5Node},path:string){try{return file.get(path)}catch{return undefined}}
function findDataset(file:{get(path:string):H5Node}){
 for(let datasetIndex=1;datasetIndex<=6;datasetIndex++)for(let dataIndex=1;dataIndex<=6;dataIndex++){
  const base=`dataset${datasetIndex}/data${dataIndex}`,dataset=getNode(file,`${base}/data`),what=getNode(file,`${base}/what`),quantity=text(attr(what,'quantity')).toUpperCase();
  if(dataset?.value&&dataset.shape?.length===2&&(/ACRR|RATE|RR|PRECIP/.test(quantity)||!quantity))return{dataset,what,quantity:quantity||'ACRR'};
 }
 throw new Error('Kein unterstütztes RADOLAN-Niederschlagsraster im HDF5 gefunden.');
}
/** Ab neun Ortsattributen legt das HDF5-Format sie „dicht“ ab. jsfive liest diese Ablage nicht und meldet ein leeres Verzeichnis. Die Projektion steht trotzdem unkomprimiert in der Datei. */
export function projectionDefinition(where:H5Node|undefined,buffer:ArrayBuffer):string{
 const stated=text(attr(where,'projdef','projection_definition','proj4'));if(stated)return stated;
 return new TextDecoder('latin1').decode(buffer).match(/\+proj=stere[ -~]+/)?.[0].trim()??'';
}
const nearly=(value:number,expected:number)=>Math.abs(value-expected)<1;
/** Lage des Rasters nur aus Angaben der Datei. Ohne lesbare Eckkoordinaten gilt der Ursprung ausschließlich für das bekannte DWD-Deutschlandraster, dessen erste Zellmitte in der Projektion bei 0/0 liegt. */
export function radolanGeoreference(definition:string,attributes:Record<string,unknown>,width:number,height:number,xScale:number,yScale:number):{projection:RadarProjection;minX:number;maxY:number}{
 const projection=projectionFromDefinition(definition),where={attrs:attributes};if(projection?.kind!=='stere')throw new Error('RADOLAN-Projektion fehlt oder wird nicht unterstützt.');
 const llX=scalar(attr(where,'LL_x')),urY=scalar(attr(where,'UR_y'));if(llX!==undefined&&urY!==undefined)return{projection,minX:llX,maxY:urY};
 const lat=scalar(attr(where,'UL_lat')),lon=scalar(attr(where,'UL_lon')),corner=lat!==undefined&&lon!==undefined?projectWgs84(lat,lon,projection):null;if(corner)return{projection,minX:corner[0],maxY:corner[1]};
 if(width===1100&&height===1200&&xScale===1000&&yScale===1000&&nearly(projection.x0,543196.835)&&nearly(projection.y0,3622588.862))return{projection,minX:-xScale/2,maxY:yScale/2};
 throw new Error('RADOLAN-Ursprung ist nicht bestimmbar.');
}
function decoded(raster:RadolanRaster,column:number,row:number):{covered:boolean;amountMm:number}{
 if(column<0||column>=raster.width||row<0||row>=raster.height)return{covered:false,amountMm:0};const raw=Number(raster.values[row*raster.width+column]);if(!Number.isFinite(raw)||raw===raster.nodata)return{covered:false,amountMm:0};if(raw===raster.undetect)return{covered:true,amountMm:0};const physical=raw*raster.gain+raster.offset,amount=/RATE/.test(raster.quantity)?physical/12:physical;
 // Keine unbegründete Kappung gültiger Extremwerte; negative/missing Werte sind keine trockene Null.
 if(!Number.isFinite(amount)||amount<0)return{covered:false,amountMm:0};
 return{covered:true,amountMm:amount};
}
export function sampleRadolanPoint(raster:RadolanRaster,lat:number,lon:number):RadolanPointSample{
 const projected=projectWgs84(lat,lon,raster.projection);if(!projected)return{covered:false,amountMm:0,nearbyAmountMm:0};const column=Math.floor((projected[0]-raster.minX)/raster.xScale),row=Math.floor((raster.maxY-projected[1])/raster.yScale),centre=decoded(raster,column,row);let nearby=0,valid=0,total=0,nearest=Infinity;
 for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const value=decoded(raster,column+dx,row+dy);if(!value.covered)continue;if(Math.abs(dx)<=1&&Math.abs(dy)<=1){valid++;total+=value.amountMm;nearby=Math.max(nearby,value.amountMm)}if(value.amountMm>=.005)nearest=Math.min(nearest,Math.hypot(dx*raster.xScale,dy*raster.yScale)/1000)}
 const amountMm=centre.covered?centre.amountMm:valid?total/valid:0;return{covered:centre.covered||valid>=3,amountMm,nearbyAmountMm:nearby,nearestWetKm:Number.isFinite(nearest)?Number(nearest.toFixed(2)):undefined,column,row};
}
async function decodeRadolan(url:string):Promise<RadolanRaster>{
 const response=await fetchWithDeadline(url,{cache:'force-cache'},14000,'RADOLAN-Rasterabruf hat das Zeitlimit überschritten.');if(!response.ok)throw new Error(`RADOLAN-YW HDF5 HTTP ${response.status}`);const buffer=await response.arrayBuffer();if(buffer.byteLength<1000)throw new Error('RADOLAN-YW-Datei ist unvollständig.');const file=await openRadarFile(buffer,/ACRR|RATE|RR|PRECIP|^$/),where=getNode(file,'where'),{dataset,what,quantity}=findDataset(file),shape=dataset.shape??[],height=Number(shape[0]),width=Number(shape[1]);if(!width||!height||width*height>10_000_000)throw new Error('Ungültige RADOLAN-Rastergröße.');const values=dataset.value as ArrayLike<number>;if(!values||values.length<width*height)throw new Error('RADOLAN-Raster ist unvollständig.');const xScale=Math.abs(scalar(attr(where,'xscale','x_scale'))??1000),yScale=Math.abs(scalar(attr(where,'yscale','y_scale'))??1000),georeference=radolanGeoreference(projectionDefinition(where,buffer),where?.attrs??{},width,height,xScale,yScale);return{values,width,height,gain:scalar(attr(what,'gain'))??.01,offset:scalar(attr(what,'offset'))??0,nodata:scalar(attr(what,'nodata'))??65535,undetect:scalar(attr(what,'undetect'))??0,quantity,...georeference,xScale,yScale};
}
function abortable<T>(promise:Promise<T>,signal?:AbortSignal):Promise<T>{if(!signal)return promise;if(signal.aborted)return Promise.reject(signal.reason??new DOMException('Vorgang abgebrochen.','AbortError'));return new Promise<T>((resolve,reject)=>{const abort=()=>reject(signal.reason??new DOMException('Vorgang abgebrochen.','AbortError'));signal.addEventListener('abort',abort,{once:true});promise.then(value=>{signal.removeEventListener('abort',abort);resolve(value)},error=>{signal.removeEventListener('abort',abort);reject(error)})})}
export async function loadAndSampleRadolan(url:string,lat:number,lon:number,signal?:AbortSignal):Promise<RadolanPointSample>{
 const key=`${url}|${lat}|${lon}`;let promise=sampleCache.get(key);
 if(!promise){promise=decodeRadolan(url).then(raster=>sampleRadolanPoint(raster,lat,lon)).catch(error=>{sampleCache.delete(key);throw error});sampleCache.set(key,promise);while(sampleCache.size>MAX_CACHE)sampleCache.delete(sampleCache.keys().next().value as string)}
 return abortable(promise,signal);
}
