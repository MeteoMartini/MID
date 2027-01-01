import type {NativeField,NativeFieldKind,NativeFrameRef,NativeIndex} from './nativeModelFields';
import type {SynopticIndex,SynopticModel} from './nativeSynopticFields';
import {overviewFrames} from './iconOverviewCatalog';
import {seasonalMapFrames,seasonalMapKinds} from './nativeSeasonalComposite';
/** Surface maps of the ICON models that DWD offers as GRIB, not as WMS.
 * They belong to the model's synoptic index: one run, one catalogue, one base.
 * Cloud cover reuses the published cloud/weather fields without a second file. */
export const ICON_SURFACE_SCHEMA='mid.icon.surface-fields.v1';
export type IconSurfaceModel='icon-d2'|'icon-eu'|'icon';
const KINDS:Record<IconSurfaceModel,readonly NativeFieldKind[]>={'icon-d2':['snowdepth','snowlimit'],'icon-eu':['gust','precipitation','temperature','wind','snowdepth','snowlimit'],icon:['gust','precipitation','temperature','snowdepth']};
/** Shown on their own only where DWD offers no WMS layer; the others serve the seasonal pairs. */
const SINGLE:Record<IconSurfaceModel,readonly string[]>={'icon-d2':['snowdepth','snowlimit'],'icon-eu':['wind','gust','cloud','snowdepth','snowlimit'],icon:['gust','precipitation','cloud','snowdepth']};
const UNITS:Partial<Record<NativeFieldKind|'rainsum',string>>={rainsum:'mm',wind:'km/h',gust:'km/h',precipitation:'mm/1 h',temperature:'°C',cloud:'%',snowdepth:'cm',snowlimit:'m'};
const LIMITS:Partial<Record<NativeFieldKind,readonly [number,number]>>={wind:[0,600],gust:[0,600],precipitation:[0,6500],temperature:[-95,65],cloud:[0,100],snowdepth:[0,5000],snowlimit:[-500,9000]};
/** ICON-D2 does not fill its map; without a snowfall limit DWD leaves the point empty. */
const coverage=(id:IconSurfaceModel,kind:NativeFieldKind)=>kind==='snowlimit'?.02:id==='icon-d2'?.7:.95;
const isSurfaceModel=(id:string):id is IconSurfaceModel=>id==='icon-d2'||id==='icon-eu'||id==='icon';
/** One damaged reference withdraws its parameter, never the established synoptic maps. */
function admitted(id:IconSurfaceModel,kind:NativeFieldKind|'rainsum',run:number,product:{unit:string;frames:NativeFrameRef[]}|undefined){
 return product!==undefined&&product.unit===UNITS[kind]&&Array.isArray(product.frames)&&product.frames.length>0&&product.frames.length<=40&&new Set(product.frames.map(f=>f.hour)).size===product.frames.length&&
  product.frames.every(f=>Number.isInteger(f.hour)&&f.hour>=1&&f.hour<=180&&Date.parse(f.time)===run+f.hour*3600000&&f.file===`${id}-${kind}-${String(f.hour).padStart(3,'0')}.bin`&&f.encoding==='gzip-json'&&/^[a-f0-9]{64}$/.test(f.sha256)&&[f.bytes,f.decodedBytes].every(n=>Number.isInteger(n)&&n!>0&&n!<=12000000)&&(['wind','temperature','snowdepth','snowlimit'].includes(kind)?f.intervalHours===0:kind==='precipitation'?f.intervalHours===1:kind==='rainsum'?f.intervalHours===f.hour:Number.isInteger(f.intervalHours)&&f.intervalHours>0&&f.intervalHours<=f.hour));
}
export function iconSurfaceIndex(synoptic:SynopticIndex|null|undefined,id:string):NativeIndex|null{
 const model:SynopticModel|undefined=isSurfaceModel(id)?synoptic?.models[id]:undefined;if(!model||!isSurfaceModel(id))return null;
 const products:NativeIndex['products']={},run=Date.parse(model.run);
 for(const kind of KINDS[id]){const product=model.surface?.[kind];if(admitted(id,kind,run,product))products[kind]=product}
 // A cloud map is a forecast map here: the analysis hour stays with the cloud/weather view.
 const cloud=(model.cloudWeatherFrames??[]).filter(f=>f.hour>0).map(f=>({...f,intervalHours:0}));
 if(cloud.length)products.cloud={unit:'%',frames:cloud};
 return Object.keys(products).length?{schema:ICON_SURFACE_SCHEMA,modelId:id,sampling:'nearest-native-cell',run:model.run,products}:null;
}
/** The catalogue that serves this selection from GRIB fields, or null when another source does. */
export function iconSurfaceSelection(synoptic:SynopticIndex|null|undefined,id:string,parameter:string):NativeIndex|null{
 const index=iconSurfaceIndex(synoptic,id);if(!index||!isSurfaceModel(id))return null;
 return seasonalMapKinds(parameter)?(seasonalMapFrames(index,parameter).length?index:null):SINGLE[id].includes(parameter)&&index.products[parameter as NativeFieldKind]?index:null;
}
/** Rolling precipitation sums of DWD's map service, in hours. */
export const RAIN_WINDOWS:Readonly<Record<string,number>>={'rain-3h':3,'rain-6h':6,'rain-12h':12,'rain-24h':24};
/** One published sum since the start of the run per term: a window is the difference of two terms of that run. */
function rainWindowIndex(model:SynopticModel,id:IconSurfaceModel,hours:number):NativeIndex|null{
 const product=model.surface?.rainsum;if(!admitted(id,'rainsum',Date.parse(model.run),product))return null;
 const frames=product!.frames.flatMap(end=>{const start=product!.frames.find(f=>f.hour===end.hour-hours);return end.hour===hours?[{...end,intervalHours:hours}]:start?[{...end,intervalHours:hours,start}]:[]});
 return frames.length?{schema:ICON_SURFACE_SCHEMA,modelId:id,sampling:'nearest-native-cell',run:model.run,products:{precipitation:{unit:`mm/${hours} h`,frames}}}:null;
}
/** Parameters DWD does offer as WMS, finer and with more terms than MID's files. While that service does not
 * answer, the published overview fields of the same model stand in, without a second file. */
const SUBSTITUTE:Partial<Record<string,readonly string[]>>={'icon-eu':['temperature','precipitation'],icon:['temperature']};
export function iconSurfaceSubstitute(synoptic:SynopticIndex|null|undefined,id:string,parameter:string):NativeIndex|null{
 const model=synoptic?.models[id];if(model&&(id==='icon-eu'||id==='icon')&&RAIN_WINDOWS[parameter])return rainWindowIndex(model,id,RAIN_WINDOWS[parameter]);
 if(!model||!isSurfaceModel(id)||!SUBSTITUTE[id]?.includes(parameter))return null;
 const kind=parameter as NativeFieldKind,frames=overviewFrames(model,id).filter(f=>kind!=='precipitation'||f.intervalHours===1).map(f=>kind==='temperature'?{...f,intervalHours:0}:f);
 return frames.length?{schema:ICON_SURFACE_SCHEMA,modelId:id,sampling:'nearest-native-cell',run:model.run,products:{[kind]:{unit:UNITS[kind]!,frames}}}:null;
}
export function iconSurfaceSources(synoptic:SynopticIndex|null|undefined,parameter:string){
 return (['icon-d2','icon-eu','icon'] as const).filter(id=>iconSurfaceSelection(synoptic,id,parameter)).map(id=>({id,label:synoptic!.models[id].label,resolutionKm:synoptic!.models[id].resolutionKm,sourceGrid:'native' as const}));
}
type Wire={schema?:string;model?:string;modelId?:string;run:string;time:string;kind?:string;unit?:string;scale?:number;sampling?:string;cloudUnit?:string;cloudScale?:number;lats:number[];lons:number[];values?:(number|null)[];cloud?:(number|null)[];intervalHours?:number;units?:Record<string,string>;temperature?:(number|null)[];rate?:(number|null)[]};
const axis=(a:number[],low:number,high:number)=>Array.isArray(a)&&a.length>=10&&a.length<2000&&a[0]>=low&&a.at(-1)!<=high&&a.every((v,i)=>Number.isFinite(v)&&(!i||v>a[i-1]&&Math.abs(v-a[i-1]-(a[1]-a[0]))<1e-5));
export function validateIconSurfaceField(raw:unknown,index:NativeIndex,ref:NativeFrameRef,kind:NativeFieldKind):NativeField{
 const d=raw as Wire,id=index.modelId,cloud=kind==='cloud',overview=d?.schema==='mid.icon.overview.v1',values=overview?kind==='temperature'?d.temperature:kind==='precipitation'?d.rate:undefined:cloud?d?.cloud:d?.values,limit=LIMITS[kind];
 // The mean rate of exactly one hour is the hourly amount.
 const identity=overview?d.model===id&&d.sampling==='nearest-native-cell'&&(kind==='temperature'?d.units?.temperature==='°C':d.units?.rate==='mm/h'&&d.intervalHours===1&&ref.intervalHours===1):cloud?d?.schema==='mid.cloud-weather.field.v1'&&d.model===id&&d.cloudUnit==='%'&&d.cloudScale===.1:d?.schema==='mid.icon.surface-field.v1'&&d.modelId===id&&d.kind===kind&&d.unit===UNITS[kind]&&d.scale===.1&&d.sampling==='nearest-native-cell';
 if(!identity||!limit||!id||!isSurfaceModel(id)||d.run!==index.run||d.time!==ref.time||!axis(d.lats,29.5,70.5)||!axis(d.lons,-23.5,62.5))throw new Error('ICON-Bodenfeld: Modell, Termin, Einheit oder Raster ungültig.');
 if(!Array.isArray(values)||values.length!==d.lats.length*d.lons.length||values.some(v=>v!==null&&(!Number.isInteger(v)||v<limit[0]*10||v>limit[1]*10))||values.filter(v=>v!==null).length<values.length*coverage(id,kind))throw new Error('ICON-Bodenfeld: Werte unvollständig oder außerhalb des Bereichs.');
 return {schema:'mid.icon.surface-field.v1',modelId:id,sampling:'nearest-native-cell',run:d.run,time:d.time,kind,unit:UNITS[kind]!,scale:.1,lats:d.lats,lons:d.lons,values:values.map(v=>v===null?NaN:v),isobars:[]};
}
/** Precipitation between two terms of one run. Missing cells stay missing; a falling sum is a damaged source. */
export function iconRainWindow(end:unknown,start:unknown,index:NativeIndex,ref:NativeFrameRef):NativeField{
 const id=index.modelId,unit=index.products.precipitation?.unit,b=end as Wire,a=start as Wire|null,step=.05;
 const valid=(d:Wire,time:string)=>d?.schema==='mid.icon.surface-field.v1'&&d.modelId===id&&d.kind==='rainsum'&&d.unit==='mm'&&d.scale===step&&d.sampling==='nearest-native-cell'&&d.run===index.run&&d.time===time&&axis(d.lats,29.5,70.5)&&axis(d.lons,-23.5,62.5)&&
  Array.isArray(d.values)&&d.values.length===d.lats.length*d.lons.length&&d.values.every(v=>v===null||Number.isInteger(v)&&v>=0&&v<=6500/step);
 if(!unit||unit!==`mm/${ref.intervalHours} h`||!id||!valid(b,ref.time)||Boolean(a)!==Boolean(ref.start)||!a&&ref.hour!==ref.intervalHours||a&&(ref.hour-ref.start!.hour!==ref.intervalHours||!valid(a,ref.start!.time)||a.values!.length!==b.values!.length||a.lats[0]!==b.lats[0]||a.lons[0]!==b.lons[0]||a.lats.length!==b.lats.length))throw new Error('ICON-Niederschlagssumme: Lauf, Termin, Einheit oder Raster ungültig.');
 const values=b.values!.map((v,i)=>{const from=a?a.values![i]:0;return v===null||from===null?NaN:v-from});
 // Rounding both sums may cost one step; more means the accumulation was reset.
 if(values.some(v=>v<-1)||values.filter(Number.isFinite).length<values.length*.95)throw new Error('ICON-Niederschlagssumme: Summe fällt oder ist unvollständig.');
 return {schema:'mid.icon.surface-field.v1',modelId:id,sampling:'nearest-native-cell',run:b.run,time:b.time,kind:'precipitation',unit,scale:step,lats:b.lats,lons:b.lons,values:values.map(v=>v<0?0:v),isobars:[]};
}
/** Exports show Germany. Cut the European grid there instead of squeezing it into the frame. */
export function germanySection(field:NativeField):NativeField{
 const range=(axis:number[],low:number,high:number)=>[axis.filter(v=>v<low).length,axis.filter(v=>v<=high).length] as const,[south,north]=range(field.lats,47,55.25),[west,east]=range(field.lons,5.5,15.75),width=field.lons.length;
 return {...field,lats:field.lats.slice(south,north),lons:field.lons.slice(west,east),values:Array.from({length:north-south},(_,i)=>field.values.slice((south+i)*width+west,(south+i)*width+east)).flat()};
}
