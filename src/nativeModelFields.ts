import {readRucDataCatalog,rucDataObjectUrl} from './rucDataCatalog';
import {fetchVerifiedMapFrameBytes} from './verifiedMapFrameCache';
import {validModelPressureCenters,type ModelPressureCenter} from './modelPressureCenterData';
import {validateD2FullDomainIndex,validateD2FullDomainField,verifyNativeD2IndexTransport} from './nativeD2FullDomain';
import {decodeNativeMapGzip} from './nativeMapCompression';
import {ICON_SURFACE_SCHEMA,iconRainWindow,validateIconSurfaceField} from './iconSurfaceFields';
import {mercatorY,totalsColor} from './precipitationTotals';
import {createMapColorScale,roundMapScale,mapColorAt,type MapColorMode,type MapColorScale} from './modelMapColorScale';
import {modelMapDisplayFactor} from './modelMapUnits';
import type {WindUnit} from './weather';
import {ecmwfTemperatureColor} from './temperatureTone';
export type NativeFieldKind='temperature'|'pressure'|'wind'|'gust'|'cloud'|'thetae'|'sigwx'|'precipitation'|'snowdepth'|'snowlimit';
export type NativeModelId='icon-d2-ruc'|'icon-d2'|'icon-eu'|'icon';
export type NativeField={schema:'mid.icon-d2.field.v1'|'mid.ruc.map-field.v1'|'mid.icon-d2.native-field.v2'|'mid.icon.surface-field.v1';modelId?:NativeModelId;sampling?:'nearest-native-cell';run:string;time:string;kind:NativeFieldKind;unit:string;scale:number;lats:number[];lons:number[];centers?:ModelPressureCenter[];values:number[];isobars:{level:number;spacingKm?:number;paths:number[][][]}[]};
export type NativeFrameRef={hour:number;time:string;file:string;sha256:string;bytes:number;intervalHours:number;encoding?:'gzip-json';decodedBytes?:number;/** Rolling sums: the earlier term that is subtracted. */start?:Omit<NativeFrameRef,'start'>};
export type NativeIndex={schema:string;modelId?:NativeModelId;productionApproved?:boolean;sourceInventorySha256?:string;nativePoints?:number;sampling?:'nearest-native-cell';run:string;products:Partial<Record<NativeFieldKind,{unit:string;frames:NativeFrameRef[]}>>};
// Bind a validated in-memory field to the exact admitted transport and catalogue semantics.
// Weak keys release provenance together with the field; no grid copy or persistent cache growth.
const verifiedNativeFrames=new WeakMap<NativeField,string>();
export function nativeFrameIdentity(index:NativeIndex,ref:NativeFrameRef,kind:NativeFieldKind){
 return JSON.stringify([index.schema,index.modelId??'icon-d2',index.run,index.productionApproved??null,index.sourceInventorySha256??null,index.nativePoints??null,index.sampling??null,kind,index.products[kind]?.unit??null,ref.hour,ref.time,ref.file,ref.sha256,ref.bytes,ref.intervalHours,ref.encoding??null,ref.decodedBytes??null,...(ref.start?[ref.start.file,ref.start.sha256]:[])]);
}
export function nativeVerifiedFrameIdentity(field:NativeField){return verifiedNativeFrames.get(field)}
export const NATIVE_LEGENDS:Record<NativeFieldKind,[number,string][]>={
 temperature:[-30,-20,-10,0,5,10,15,20,25,30,35,40].map(value=>[value,ecmwfTemperatureColor(value)]),
 pressure:[[960,'#644f91'],[980,'#5389bf'],[1000,'#72bec3'],[1010,'#a8d39a'],[1020,'#e9d776'],[1030,'#eab05e'],[1040,'#bf6155']],
 wind:[[0,'#b8d9ea'],[10,'#70c4d0'],[20,'#55be9f'],[30,'#a2d160'],[40,'#f1d15b'],[60,'#ed894c'],[80,'#d3475a'],[100,'#854b93']],
 gust:[[0,'#b8d9ea'],[20,'#70c4d0'],[40,'#55be9f'],[60,'#e7cf65'],[80,'#ed894c'],[100,'#d3475a'],[120,'#854b93']],
 cloud:[[0,'#b3ddf0'],[20,'#a2bbcc'],[40,'#8d9eaf'],[60,'#77899b'],[80,'#5f7088'],[100,'#485a70']],
 thetae:[[270,'#645195'],[285,'#508ac6'],[300,'#5cc4cd'],[315,'#86d59b'],[330,'#e7dc6a'],[345,'#efa050'],[360,'#d45062']],
 sigwx:[[0,'#9bb6cc'],[40,'#b6c7d7'],[50,'#57b7d2'],[60,'#229fd0'],[70,'#a7baf4'],[80,'#41c285'],[90,'#e68641']],
 precipitation:[[.1,'#b9ddfc'],[1,'#83bef5'],[3,'#429be9'],[5,'#197ecc'],[10,'#145a91'],[15,'#099d45'],[20,'#19c32c'],[30,'#b4ee13'],[40,'#ffed18'],[50,'#ffbd48'],[70,'#fb5140'],[100,'#b9183c']],
 snowdepth:[[1,'#d3e9f7'],[5,'#a3cff0'],[10,'#6cabe3'],[20,'#3f80cf'],[50,'#4a55b8'],[100,'#7441a6'],[200,'#a63a9c'],[300,'#d1508f'],[500,'#f29bb5']],
 snowlimit:[[0,'#7441a6'],[200,'#4a55b8'],[500,'#3f80cf'],[800,'#5bb0dc'],[1200,'#66c7a5'],[1600,'#b5d86c'],[2000,'#f0d35e'],[2500,'#ed964e'],[3000,'#cf5147']]
};
export function nativeColor(kind:NativeFieldKind,value:number){if(kind==='precipitation')return totalsColor(value);let color=NATIVE_LEGENDS[kind][0][1];for(const [threshold,next] of NATIVE_LEGENDS[kind]){if(value<threshold)break;color=next}return color}
export function nativeMapScale(data:NativeField,mode:MapColorMode,unit:WindUnit='kmh'){
 const values={*[Symbol.iterator](){for(const value of data.values)if(Number.isFinite(value)&&!(data.kind==='snowdepth'&&value*data.scale>500))yield value*data.scale}};
 return roundMapScale(createMapColorScale(NATIVE_LEGENDS[data.kind],values,mode,{categorical:data.kind==='sigwx',transparentBelow:data.kind==='precipitation'?.1:data.kind==='snowdepth'?1:undefined,nonnegative:['wind','gust','cloud','precipitation','snowdepth'].includes(data.kind),minimumSpan:data.kind==='precipitation'?.1:1}),modelMapDisplayFactor(data.kind,unit),data.kind==='precipitation'?.1:1);
}
export function nativeAt(data:NativeField,lat:number,lon:number){if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<data.lats[0]||lat>data.lats.at(-1)!||lon<data.lons[0]||lon>data.lons.at(-1)!)return null;const row=Math.round((lat-data.lats[0])/(data.lats[1]-data.lats[0])),col=Math.round((lon-data.lons[0])/(data.lons[1]-data.lons[0]));const value=data.values[row*data.lons.length+col];return Number.isFinite(value)?value*data.scale:null}
export function validateNativeField(raw:unknown,index:NativeIndex,ref:NativeFrameRef,kind:NativeFieldKind):NativeField{
 if(index.schema==='mid.icon-d2.native-fields.v2')return validateD2FullDomainField(raw,validateD2FullDomainIndex(index),ref,kind);
 if(index.schema===ICON_SURFACE_SCHEMA)return validateIconSurfaceField(raw,index,ref,kind);
 const wire=raw as Omit<NativeField,'values'>&{values:(number|null)[]},ruc=index.schema==='mid.ruc.map-fields.v1'&&index.modelId==='icon-d2-ruc',d=wire as NativeField,axis=(a:number[])=>Array.isArray(a)&&a.length>1&&a.length<2000&&a.every((v,i)=>Number.isFinite(v)&&(!i||v>a[i-1])&&(!i||Math.abs(v-a[i-1]-(a[1]-a[0]))<1e-5));
 const units:Record<NativeFieldKind,string>={temperature:'°C',pressure:'hPa',wind:'km/h',gust:'km/h',cloud:'%',thetae:'K',sigwx:'WMO',precipitation:'mm/1 h',snowdepth:'cm',snowlimit:'m'};
 if(d?.unit!==units[kind])throw new Error('Modelleinheit passt nicht zum verifizierten Parametervertrag.');
 if((ruc?d?.schema!=='mid.ruc.map-field.v1'||d.modelId!=='icon-d2-ruc'||d.sampling!=='nearest-native-cell':d?.schema!=='mid.icon-d2.field.v1'||d.modelId!==undefined)||d.run!==index.run||d.time!==ref.time||d.kind!==kind||d.unit!==index.products[kind]?.unit||d.scale!==(ruc?.01:.1)||!axis(d.lats)||!axis(d.lons)||d.lats[0]>47.03||d.lats.at(-1)!<55.17||d.lons[0]>5.53||d.lons.at(-1)!<15.57||!Array.isArray(d.values)||d.values.length!==d.lats.length*d.lons.length||!wire.values.every(v=>ruc&&v===null||Number.isInteger(v)&&Math.abs(v!)<(ruc?1000000:100000))||ruc&&!wire.values.some(v=>v!==null))throw new Error('Modellraster, Parameter oder Gültigkeitszeit ungültig.');
 if(!Array.isArray(d.isobars)||d.isobars.length>251||d.isobars.some(c=>(c.spacingKm!==undefined&&(!Number.isFinite(c.spacingKm)||c.spacingKm<0||c.spacingKm>5000))||!Number.isFinite(c.level)||!Array.isArray(c.paths)||c.paths.some(p=>!Array.isArray(p)||p.length!==2||p.some(a=>a.length!==2||!a.every(Number.isFinite)||a[0]<d.lats[0]||a[0]>d.lats.at(-1)!||a[1]<d.lons[0]||a[1]>d.lons.at(-1)!))))throw new Error('Ungültige Druckkonturen.');
 const bounds:Record<NativeFieldKind,[number,number]>={temperature:[-100,70],pressure:[800,1100],wind:[0,600],gust:[0,600],cloud:[0,100.1],thetae:[150,500],sigwx:[0,99],precipitation:[0,6500],snowdepth:[0,5000],snowlimit:[-500,9000]},[low,high]=bounds[kind];if(wire.values.some(v=>v!==null&&(v*d.scale<low||v*d.scale>high||(kind==='sigwx'&&v%10!==0))))throw new Error('Modellwerte außerhalb des Parametervertrags.');
 if(d.centers!==undefined&&!validModelPressureCenters(d.centers,d.lats,d.lons))throw Error('Ungültige Modell-Druckzentren.');
 return ruc?{...d,values:wire.values.map(v=>v===null?NaN:v)}:d;
}
export async function loadNativeIndex(signal:AbortSignal){const {meta,base}=await readRucDataCatalog(signal),nativeApproved=meta.modelFieldsNative?.productionApproved===true,nativeKey=meta.modelFieldsNative?.key,key=nativeApproved?nativeKey:meta.modelFields?.key;
 if(typeof key!=='string'||(nativeApproved?!/^runs\/[a-zA-Z0-9_-]+\/model-fields-native\/index\.json$/.test(key):!/^runs\/[a-zA-Z0-9_-]+\/model-fields\/index\.json$/.test(key)))throw new Error('Direkte DWD-Modellraster werden vorbereitet.');const response=await fetch(rucDataObjectUrl(base,key),{signal});if(!response.ok)throw new Error('Kartenindex nicht verfügbar.');const indexBytes=await response.arrayBuffer();if(nativeApproved)await verifyNativeD2IndexTransport(indexBytes,meta.modelFieldsNative);const index=JSON.parse(new TextDecoder().decode(indexBytes)) as NativeIndex,stamp=Date.parse(index.run);
 if(nativeApproved){const verified=validateD2FullDomainIndex(index);if(meta.modelFieldsNative.run!==verified.run||meta.modelFieldsNative.sourceInventorySha256!==verified.sourceInventorySha256)throw new Error('RUC-Publisher und DWD-Vollgebietsnachweis weichen ab.');return{index:verified,base:rucDataObjectUrl(base,key).slice(0,-10)}}
 if(index.schema!=='mid.icon-d2.fields.v1'||!Number.isFinite(stamp)||Date.now()-stamp>24*3600000||stamp>Date.now()+3600000)throw new Error('Kein aktueller Modelllauf verfügbar.');for(const [kind,product] of Object.entries(index.products||{})){if(!(kind in NATIVE_LEGENDS)||!product?.frames.length||product.frames.length>48||new Set(product.frames.map(f=>f.hour)).size!==product.frames.length||product.frames.some(f=>![1,2,3,4,5,6,12,24,48].includes(f.hour)||Date.parse(f.time)!==stamp+f.hour*3600000||f.file!==`${kind}-${String(f.hour).padStart(3,'0')}.${f.encoding==='gzip-json'?'bin':'json'}`||(f.encoding!==undefined&&f.encoding!=='gzip-json')||(f.encoding==='gzip-json'&&(!Number.isInteger(f.decodedBytes)||f.decodedBytes!<1||f.decodedBytes!>12000000))||!/^[a-f0-9]{64}$/.test(f.sha256)||!Number.isInteger(f.bytes)||f.bytes<1||f.bytes>12000000||!Number.isFinite(f.intervalHours)||f.intervalHours<0||f.intervalHours>f.hour))throw new Error('Kartenindex ungültig.')}return{index,base:rucDataObjectUrl(base,key).slice(0,-10)}}
async function verifiedFrameJson(base:string,ref:Omit<NativeFrameRef,'start'>,signal:AbortSignal):Promise<unknown>{const bytes=await fetchVerifiedMapFrameBytes(base+ref.file,ref.sha256,ref.bytes,signal);if(bytes.byteLength!==ref.bytes)throw new Error('Unvollständiges Modellfeld.');const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!==ref.sha256)throw new Error('Prüfsumme des Modellfeldes stimmt nicht.');return JSON.parse(ref.encoding==='gzip-json'?await decodeNativeMapGzip(bytes,ref.decodedBytes!):new TextDecoder().decode(bytes))}
export async function loadNativeField(index:NativeIndex,base:string,ref:NativeFrameRef,kind:NativeFieldKind,signal:AbortSignal){
 const [end,start]=await Promise.all([verifiedFrameJson(base,ref,signal),ref.start?verifiedFrameJson(base,ref.start,signal):null]);
 const field=ref.file.includes('-rainsum-')?iconRainWindow(end,start,index,ref):validateNativeField(end,index,ref,kind);
 verifiedNativeFrames.set(field,nativeFrameIdentity(index,ref,kind));return field;
}
export function nativeRaster(data:NativeField,scale:MapColorScale=nativeMapScale(data,'absolute')){const canvas=document.createElement('canvas');canvas.width=data.lons.length;canvas.height=data.lats.length;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Kartendarstellung nicht verfügbar.');const image=ctx.createImageData(canvas.width,canvas.height),north=mercatorY(data.lats.at(-1)!),south=mercatorY(data.lats[0]);for(let y=0;y<canvas.height;y++){const lat=(2*Math.atan(Math.exp(north-(y+.5)/canvas.height*(north-south)))-Math.PI/2)*180/Math.PI,row=Math.min(canvas.height-1,Math.max(0,Math.round((lat-data.lats[0])/(data.lats[1]-data.lats[0]))));for(let x=0;x<canvas.width;x++){const color=mapColorAt(scale,data.values[row*canvas.width+x]*data.scale);if(color==='transparent')continue;const i=(y*canvas.width+x)*4;image.data[i]=parseInt(color.slice(1,3),16);image.data[i+1]=parseInt(color.slice(3,5),16);image.data[i+2]=parseInt(color.slice(5,7),16);image.data[i+3]=215}}ctx.putImageData(image,0,0);return canvas.toDataURL('image/png')}

export function nativeFieldModel(data:NativeField):NativeModelId{return data.modelId??'icon-d2'}
export function nativeModelName(data:NativeField){return {'icon-d2-ruc':'ICON-D2-RUC','icon-d2':'ICON-D2','icon-eu':'ICON-EU',icon:'ICON Global'}[nativeFieldModel(data)]}
