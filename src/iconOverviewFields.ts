/** Summer and winter overview maps of ICON-D2, ICON-EU and ICON Global.
 * One verified file carries every layer of one model run and term on one grid. */
import {fetchVerifiedMapFrameBytes} from './verifiedMapFrameCache';
import {decodeNativeMapGzip} from './nativeMapCompression';
import {validModelPressureCenters,type ModelPressureCenter} from './modelPressureCenterData';
import {mercatorY,totalsColor} from './precipitationTotals';
import {ecmwfTemperatureColor} from './temperatureTone';
import {formatWeatherValue} from './weatherValueFormat';
import {modelMapUnit,modelMapValue} from './modelMapUnits';
import type {WindUnit} from './weather';
import type {NativeFrameRef} from './nativeModelFields';
import type {SynopticModel} from './nativeSynopticFields';
import type {OverviewMapId,OverviewModelId} from './iconOverviewCatalog';

type Lines={type:'FeatureCollection';features:{type:'Feature';properties:{level:number;label:string;spacingKm?:number};geometry:{type:'LineString';coordinates:number[][]}}[]};
type Values=(number|null)[];
export type OverviewField={schema:'mid.icon.overview.v1';model:OverviewModelId;run:string;time:string;intervalHours:number;lats:number[];lons:number[];rate:Values;phase:Values;temperature:Values;cloud:Values;gust:Values;snowDepth:Values;pressure:Lines;thickness:Lines;centers:ModelPressureCenter[]};
const UNITS={rate:'mm/h',temperature:'°C',cloud:'%',gust:'km/h',snowDepth:'cm',pressure:'hPa',thickness:'dam'};
export function validateOverviewField(raw:unknown,id:string,model:SynopticModel,ref:NativeFrameRef):OverviewField{
 const d=raw as OverviewField&{units?:Record<string,string>;sampling?:string},fail=(text:string):never=>{throw new Error('Übersichtskarte: '+text)};
 const axis=(a:number[],low:number,high:number)=>Array.isArray(a)&&a.length>=10&&a.length<2000&&a[0]>=low&&a.at(-1)!<=high&&a.every((v,i)=>Number.isFinite(v)&&(!i||v>a[i-1]&&Math.abs(v-a[i-1]-(a[1]-a[0]))<1e-5));
 if(d?.schema!=='mid.icon.overview.v1'||d.model!==id||d.run!==model.run||d.time!==ref.time||d.intervalHours!==ref.intervalHours||d.sampling!=='nearest-native-cell'||Object.entries(UNITS).some(([key,unit])=>d.units?.[key]!==unit)||!axis(d.lats,29.5,70.5)||!axis(d.lons,-23.5,62.5))fail('Modell, Termin, Einheit oder Raster ungültig.');
 const size=d.lats.length*d.lons.length,least=size*(id==='icon-d2'?.7:.95);
 for(const [key,low,high] of [['rate',0,65000],['phase',0,12],['temperature',-950,650],['cloud',0,100],['gust',0,600],['snowDepth',0,50000]] as const){
  const values=d[key];let known=0;
  if(!Array.isArray(values)||values.length!==size)fail('Feld unvollständig.');
  for(const v of values)if(v!==null){if(!Number.isInteger(v)||v<low||v>high)fail('Wert außerhalb des Bereichs.');known++}
  if(known<least)fail('zu viele fehlende Werte.');
 }
 // An amount without phase, or a phase without amount, would be an invented statement.
 for(let i=0;i<size;i++){const rate=d.rate[i],phase=d.phase[i];if((rate===null)!==(phase===null)||phase!==null&&((phase&7)>4||(rate!>0)!==((phase&7)>0)))fail('Menge und Phase widersprechen sich.')}
 const [west,east,south,north]=[d.lons[0]-1e-4,d.lons.at(-1)!+1e-4,d.lats[0]-1e-4,d.lats.at(-1)!+1e-4];
 for(const [key,low,high] of [['pressure',850,1100],['thickness',420,640]] as const){const lines=d[key];
  if(lines?.type!=='FeatureCollection'||!Array.isArray(lines.features)||lines.features.length>10000||lines.features.some(f=>f.type!=='Feature'||f.geometry?.type!=='LineString'||!Number.isInteger(f.properties?.level)||f.properties.level<low||f.properties.level>high||f.properties.label!==String(f.properties.level)||!Array.isArray(f.geometry.coordinates)||f.geometry.coordinates.length<3||f.geometry.coordinates.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p[0]<west||p[0]>east||p[1]<south||p[1]>north)))fail('Linien ungültig.');
 }
 if(!validModelPressureCenters(d.centers,d.lats,d.lons))fail('Druckzentren ungültig.');
 return d;
}
export async function loadOverviewField(base:string,id:string,model:SynopticModel,ref:NativeFrameRef,signal:AbortSignal){
 const bytes=await fetchVerifiedMapFrameBytes(base+ref.file,ref.sha256,ref.bytes,signal),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(bytes.byteLength!==ref.bytes||hash!==ref.sha256)throw new Error('Übersichtskarte: Prüfsumme ungültig.');
 return validateOverviewField(JSON.parse(await decodeNativeMapGzip(bytes,ref.decodedBytes!)),id,model,ref);
}

export type OverviewPoint={rate:number|null;phase:number|null;temperature:number|null;cloud:number|null;gust:number|null;snowDepth:number|null};
/** Original values of the nearest map cell; the picture may interpolate, a value never does. */
export function overviewAt(d:OverviewField,lat:number,lon:number):OverviewPoint|null{
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<d.lats[0]||lat>d.lats.at(-1)!||lon<d.lons[0]||lon>d.lons.at(-1)!)return null;
 const i=Math.round((lat-d.lats[0])/(d.lats[1]-d.lats[0]))*d.lons.length+Math.round((lon-d.lons[0])/(d.lons[1]-d.lons[0])),tenth=(v:number|null)=>v===null?null:v/10;
 return {rate:tenth(d.rate[i]),phase:d.phase[i],temperature:tenth(d.temperature[i]),cloud:d.cloud[i],gust:d.gust[i],snowDepth:tenth(d.snowDepth[i])};
}
export const PHASE_LABELS=['Kein Niederschlag','Regen','Schneeregen / Mischform','Schnee','Gefrierender Regen'] as const;
/** The same rows for map tap, place table and export. */
export function overviewRows(point:OverviewPoint|null,map:OverviewMapId,unit:WindUnit):{label:string;text:string}[]{
 const phase=point?.phase??null,precipitation=phase===null||point!.rate===null?'–':(phase&7?`${PHASE_LABELS[phase&7]} ${formatWeatherValue(point!.rate,'precipitationRate')} mm/h`:PHASE_LABELS[0])+(phase&8?' · Gewitter':'');
 const value=(v:number|null|undefined,text:(v:number)=>string)=>v===null||v===undefined?'–':text(v);
 return [{label:'Niederschlag',text:precipitation},{label:'Temperatur 2 m',text:value(point?.temperature,v=>formatWeatherValue(v,'temperature')+' °C')},
  ...(map==='winter-berge'?[{label:'Schneehöhe',text:value(point?.snowDepth,v=>formatWeatherValue(v,'snowDepth')+' cm')}]:[{label:'Bewölkung',text:value(point?.cloud,v=>formatWeatherValue(v,'percent')+' %')}]),
  {label:'Böen',text:value(point?.gust,v=>`${modelMapValue('gust',v,'km/h',unit)} ${modelMapUnit('gust','km/h',unit)}`)}];
}

type Stop=[number,string];
/** Rain keeps MID's precipitation colours. Snow, mixture and freezing rain have their own hue. */
export const PHASE_STOPS:Record<1|2|3|4,Stop[]>={
 1:[.1,1,3,5,10,20,30,50].map(v=>[v,totalsColor(v)]),
 2:[[.1,'#ffdcae'],[1,'#fdb968'],[3,'#f0933a'],[10,'#b9610f'],[30,'#7a3b00']],
 3:[[.1,'#e6d3fb'],[.5,'#cda6f3'],[1,'#ad75e4'],[3,'#8443c9'],[10,'#561c96'],[30,'#2f0a5c']],
 4:[[.1,'#ffb3ad'],[1,'#ff665f'],[3,'#e52132'],[10,'#9c0a1c'],[30,'#5e0010']]
};
/** Winter ground: snow-free is grey, thin snow bluish, deep snow white to icy. */
export const SNOW_GROUND_STOPS:Stop[]=[[1,'#a9bccb'],[5,'#c6d5e0'],[15,'#dfe9f0'],[50,'#ffffff'],[150,'#cdf3ff'],[300,'#93e2fb']];
export const SNOW_FREE='#6f7a85',THUNDER_COLOR='#ff2fd6';
const rgb=(color:string):number[]=>color.startsWith('#')?[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)):color.match(/\d+/g)!.slice(0,3).map(Number);
function ramp(stops:Stop[],value:number){
 let i=1;while(i<stops.length&&value>=stops[i][0])i++;
 const a=rgb(stops[i-1][1]);if(i===stops.length||value<=stops[0][0])return a;
 const b=rgb(stops[i][1]),t=(value-stops[i-1][0])/(stops[i][0]-stops[i-1][0]);return a.map((v,j)=>v+(b[j]-v)*t);
}
const table=(length:number,color:(i:number)=>number[])=>Float32Array.from(Array.from({length},(_,i)=>color(i)).flat());
let paints:{phase:Float32Array[];temperature:Float32Array;ground:Float32Array}|null=null;
/** Built once: colours by tenth of a unit, so a picture needs no colour parsing per pixel. */
const paint=()=>paints??={phase:([1,2,3,4] as const).map(p=>table(501,i=>ramp(PHASE_STOPS[p],i/10))),temperature:table(1601,i=>rgb(ecmwfTemperatureColor(i/10-95)).map(v=>v+(255-v)*.22)),ground:table(3001,i=>i<10?rgb(SNOW_FREE):ramp(SNOW_GROUND_STOPS,i/10))};

/** Pixels of one map. Between cells temperature, cloud, snow depth and rate are interpolated for
 * display only. At every cell centre the original value is painted, so no extreme is smoothed
 * away, and a missing neighbour is never filled. */
export function overviewPixels(d:OverviewField,map:OverviewMapId){
 const nx=d.lons.length,ny=d.lats.length,dx=d.lons[1]-d.lons[0],dy=d.lats[1]-d.lats[0],factor=dx<.1?1:dx<.2?3:5,width=(nx-1)*factor+1,height=(ny-1)*factor+1;
 const halfX=dx/factor/2,halfY=dy/factor/2,bounds:[[number,number],[number,number]]=[[d.lats[0]-halfY,d.lons[0]-halfX],[d.lats.at(-1)!+halfY,d.lons.at(-1)!+halfX]];
 const north=mercatorY(bounds[1][0]),south=mercatorY(bounds[0][0]),data=new Uint8ClampedArray(width*height*4),colors=paint(),winter=map==='winter-berge',w=[0,0,0,0],c=[0,0,0,0],thunder=rgb(THUNDER_COLOR);
 const mean=(values:Values,near:number)=>{let sum=0;for(let k=0;k<4;k++)if(w[k]){const v=values[c[k]];if(v===null)return values[near];sum+=v*w[k]}return sum};
 const storm=(row:number,col:number)=>row>=0&&col>=0&&row<ny&&col<nx&&((d.phase[row*nx+col]??0)&8)>0;
 for(let y=0;y<height;y++){
  const lat=(2*Math.atan(Math.exp(north-(y+.5)/height*(north-south)))-Math.PI/2)*180/Math.PI,gy=Math.max(0,Math.min(ny-1,(lat-d.lats[0])/dy)),nearRow=Math.round(gy);
  const row=Math.min(ny-2,Math.floor(gy)),ty=Math.abs(gy-nearRow)<=.5/factor?nearRow-row:gy-row;
  for(let x=0;x<width;x++){
   const gx=x/factor,nearCol=Math.round(gx),col=Math.min(nx-2,Math.floor(gx)),tx=gx-col,near=nearRow*nx+nearCol;
   if(d.temperature[near]===null||d.snowDepth[near]===null||d.cloud[near]===null)continue;
   c[0]=row*nx+col;c[1]=c[0]+1;c[2]=c[0]+nx;c[3]=c[2]+1;w[0]=(1-ty)*(1-tx);w[1]=(1-ty)*tx;w[2]=ty*(1-tx);w[3]=ty*tx;
   let r:number,g:number,b:number,alpha:number;
   if(winter){const depth=mean(d.snowDepth,near)!,k=Math.min(3000,Math.round(depth))*3;r=colors.ground[k];g=colors.ground[k+1];b=colors.ground[k+2];alpha=depth<10?176:238}
   else{const k=Math.max(0,Math.min(1600,Math.round(mean(d.temperature,near)!+950)))*3,cover=mean(d.cloud,near)!*.0055;r=colors.temperature[k]*(1-cover)+246*cover;g=colors.temperature[k+1]*(1-cover)+249*cover;b=colors.temperature[k+2]*(1-cover)+252*cover;alpha=222}
   const rate=mean(d.rate,near);
   if(rate!==null&&rate>=.5){ // half of the smallest amount: the edge runs midway between wet and dry cells
    let phase=(d.phase[near]??0)&7;
    if(!phase){let best=0;for(let k=0;k<4;k++){const p=(d.phase[c[k]]??0)&7;if(p&&w[k]>best){best=w[k];phase=p}}}
    if(phase){const k=Math.min(500,Math.round(rate))*3,t=colors.phase[phase-1],a=Math.min(1,.7+rate*.03);r=r*(1-a)+t[k]*a;g=g*(1-a)+t[k+1]*a;b=b*(1-a)+t[k+2]*a;alpha=Math.max(alpha,240)}
   }
   // Thunderstorm cells get an outline, so the amount below stays readable.
   if(storm(nearRow,nearCol)){const ex=gx-nearCol,ey=gy-nearRow,edge=.5/factor;
    if((factor===1||ex<-edge)&&!storm(nearRow,nearCol-1)||(factor===1||ex>edge)&&!storm(nearRow,nearCol+1)||(factor===1||ey<-edge)&&!storm(nearRow-1,nearCol)||(factor===1||ey>edge)&&!storm(nearRow+1,nearCol)){[r,g,b]=thunder;alpha=255}}
   const o=(y*width+x)*4;data[o]=r;data[o+1]=g;data[o+2]=b;data[o+3]=alpha;
  }
 }
 return {width,height,bounds,data};
}
export function overviewRaster(d:OverviewField,map:OverviewMapId){
 const picture=overviewPixels(d,map),canvas=document.createElement('canvas');canvas.width=picture.width;canvas.height=picture.height;
 const context=canvas.getContext('2d');if(!context)throw new Error('Kartendarstellung nicht verfügbar.');
 context.putImageData(new ImageData(picture.data,picture.width,picture.height),0,0);return {url:canvas.toDataURL('image/png'),bounds:picture.bounds};
}
export const thicknessColor=(level:number)=>level<=528?'#2f6fd0':level<=540?'#0f9aa8':level<=546?'#2f9e44':level<=558?'#a08a12':'#d8641c';
export const intervalText=(hours:number)=>hours===1?'Mittel der letzten Stunde':`Mittel der letzten ${hours} Stunden`;
