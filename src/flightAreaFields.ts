/** Flight-weather area maps from ICON-D2: ceiling and fog, and the hazards the model states itself.
 * MID's own overview, no official product. DWD withdrew its visibility field on 30 Nov 2026;
 * a missing value is never shown as harmless. */
import {fetchVerifiedMapFrameBytes} from './verifiedMapFrameCache';
import {decodeNativeMapGzip} from './nativeMapCompression';
import {mercatorY} from './precipitationTotals';
import {significantWeatherStyle} from './cloudWeatherData';
import type {SynopticFrame,SynopticModel} from './nativeSynopticFields';

const HOUR=3_600_000,CELL_LIMIT=2_000_000;
type Values=(number|null)[];
type Base={schema:string;kind:'fa'|'fi';model:string;run:string;time:string;lats:number[];lons:number[]};
export type FlightHour=Base&{ceiling:Values;weather:Values;gust:Values};
export type FlightIcing=Base&{water:Values;base:Values;top:Values;freezingLevel:Values};
export type FlightPeriodId='near'|'later';
export type FlightHazardId='all'|'thunder'|'freezing'|'icing'|'gust';
export const NO_CEILING=101,CEILING_OPEN=100;

/** Military colour state as used by the Bundeswehr (ceiling from 5/8, lower limits 2500/1500/700/300/200 ft).
 * The full state also needs visibility, which no open DWD model provides: the real state can be worse, never better.
 * Colours are chosen to stay apart with colour vision deficiency as well. */
export const COLOUR_STATES=[
 {code:'RED',below:2,label:'unter 200 ft',color:'#c0141f',ink:'#fff'},{code:'AMB',below:3,label:'200 bis unter 300 ft',color:'#e8790c',ink:'#10202e'},
 {code:'YLO',below:7,label:'300 bis unter 700 ft',color:'#f7d417',ink:'#10202e'},{code:'GRN',below:15,label:'700 bis unter 1500 ft',color:'#5cc26a',ink:'#10202e'},
 {code:'WHT',below:25,label:'1500 bis unter 2500 ft',color:'#f7f9fb',ink:'#10202e'},{code:'BLU',below:Infinity,label:'ab 2500 ft oder keine',color:'#2a5fc4',ink:'#fff'}] as const;
const [RED,,YLO,GRN]=COLOUR_STATES;
/** Fog means visibility below 1 km, so AMB at best: rated RED, striped so that it stays recognisable. */
export const FOG={label:'Nebel (Sicht unter 1 km), gewertet als RED',cell:'fog',color:'#5a0a12',swatch:`repeating-linear-gradient(135deg,#5a0a12 0 2px,${RED.color} 2px 6px)`};
/** One severity scale for every hazard, in the colours of DWD's icing charts (LGT green, MOD yellow, SEV red). */
export const SEVERITIES=[{...GRN,code:'LGT'},{...YLO,code:'MOD'},{...RED,code:'SEV'}] as const;
export type HazardKind=Exclude<FlightHazardId,'all'>;
/** Lower limits for LGT, MOD and SEV. Gusts in kt: DWD's Windböen, Sturmböen, schwere Sturmböen. Icing: greatest
 * supercooled cloud water in g/m³ times 100, forecaster scale quoted in FAA AR-01/91; aircraft type and droplet size decide the real effect. */
const LIMITS={gust:[28,34,48],icing:[10,60,120]} as const;
/** ICAO: a thunderstorm implies severe icing and turbulence. DWD ADWICE: freezing rain is always severe icing.
 * Light freezing drizzle is MID's own MOD. */
export const HAZARD_INFO:Record<HazardKind,{short:string;legend:string}>={
 thunder:{short:'TS',legend:'TS Gewitter: immer SEV'},
 freezing:{short:'FZ',legend:'FZ gefrierender Niederschlag: Regen SEV, leichter Niesel MOD'},
 icing:{short:'ICE',legend:'ICE Vereisung in Wolken: LGT ab 0,1 · MOD ab 0,6 · SEV ab 1,2\u00a0g/m³'},
 gust:{short:'GUST',legend:'GUST Böen am Boden: LGT ab 28 · MOD ab 34 · SEV ab 48\u00a0kt'}};
const isFog=(code:number|null)=>code===45||code===48;
/** Colour state from ceiling and fog; undefined without a value. */
export const colourState=(ceiling:number|null|undefined,weather:number|null|undefined)=>isFog(weather??null)?RED:ceiling===null||ceiling===undefined?undefined:COLOUR_STATES.find(s=>ceiling<s.below);
/** 0 none, 1 LGT, 2 MOD, 3 SEV. The value is the weather code for thunder and freezing precipitation. */
function severityLevel(kind:HazardKind,value:number|null|undefined){
 if(value===null||value===undefined)return 0;
 if(kind==='thunder')return [17,95,96,97,99].includes(value)?3:0;
 if(kind==='freezing')return value===56?2:[57,66,67].includes(value)?3:0;
 return LIMITS[kind].filter(limit=>value>=limit).length;
}
export const hazardSeverity=(kind:HazardKind,value:number|null|undefined)=>SEVERITIES[severityLevel(kind,value)-1];

function admitted(model:SynopticModel,frames:SynopticFrame[]|undefined,prefix:'fa'|'fi'){
 const run=Date.parse(model.run);
 if(!Array.isArray(frames)||frames.length>27||new Set(frames.map(f=>f.hour)).size!==frames.length)return [];
 return frames.every(f=>Number.isInteger(f.hour)&&f.hour>=1&&f.hour<=27&&Date.parse(f.time)===run+f.hour*HOUR&&f.file===`icon-d2-${prefix}-${String(f.hour).padStart(3,'0')}.bin`&&f.encoding==='gzip-json'&&/^[a-f0-9]{64}$/.test(f.sha256)&&[f.bytes,f.decodedBytes].every(n=>Number.isInteger(n)&&n>0&&n<=12_000_000))?frames:[];
}
export type FlightPeriod={id:FlightPeriodId;start:number;end:number;hours:SynopticFrame[];icing:SynopticFrame[]};
/** Nine hours ahead and the nine after that, counted from the current full hour. */
export function flightPeriods(model:SynopticModel|undefined,now:number):FlightPeriod[]{
 if(!model)return [];
 const hours=admitted(model,model.flightFrames,'fa'),icing=admitted(model,model.flightIcingFrames,'fi'),from=Math.floor(now/HOUR)*HOUR;
 return (['near','later'] as const).map((id,i)=>{const start=from+i*9*HOUR,end=start+9*HOUR,at=(f:SynopticFrame)=>Date.parse(f.time);
  // Three-hourly icing terms: also the one at either edge, so that every hour has a term at most one hour away.
  return {id,start,end,hours:hours.filter(f=>at(f)>start&&at(f)<=end),icing:icing.filter(f=>at(f)>=start&&at(f)<=end+HOUR)}});
}
function validate<T extends Base>(raw:unknown,model:SynopticModel,ref:SynopticFrame,kind:'fa'|'fi',limits:Record<string,readonly [number,number]>):T{
 const d=raw as T,fail=():never=>{throw new Error('Flugwetterkarte: Modellfeld ungültig.')};
 const axis=(a:number[],low:number,high:number)=>Array.isArray(a)&&a.length>=10&&a.length<1500&&a[0]>=low&&a.at(-1)!<=high&&a.every((v,i)=>Number.isFinite(v)&&(!i||v>a[i-1]&&Math.abs(v-a[i-1]-(a[1]-a[0]))<1e-5));
 if(d?.schema!=='mid.flight-area.field.v1'||d.kind!==kind||d.model!=='icon-d2'||d.run!==model.run||d.time!==ref.time||!axis(d.lats,40,62)||!axis(d.lons,-8,24)||d.lats.length*d.lons.length>CELL_LIMIT)fail();
 const size=d.lats.length*d.lons.length;
 for(const [key,[low,high]] of Object.entries(limits)){
  const values=(d as unknown as Record<string,Values>)[key];let known=0;
  if(!Array.isArray(values)||values.length!==size)fail();
  for(const v of values)if(v!==null){if(!Number.isInteger(v)||v<low||v>high)fail();known++}
  // Base and top exist only where there is icing.
  if(key!=='base'&&key!=='top'&&known<size*.6)fail();
 }
 return d;
}
async function load<T extends Base>(base:string,model:SynopticModel,ref:SynopticFrame,kind:'fa'|'fi',limits:Record<string,readonly [number,number]>,signal:AbortSignal){
 const bytes=await fetchVerifiedMapFrameBytes(base+ref.file,ref.sha256,ref.bytes,signal),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(bytes.byteLength!==ref.bytes||hash!==ref.sha256)throw new Error('Flugwetterkarte: Prüfsumme ungültig.');
 return validate<T>(JSON.parse(await decodeNativeMapGzip(bytes,ref.decodedBytes)),model,ref,kind,limits);
}
export const loadFlightHour=(base:string,model:SynopticModel,ref:SynopticFrame,signal:AbortSignal)=>load<FlightHour>(base,model,ref,'fa',{ceiling:[0,NO_CEILING],weather:[0,99],gust:[0,300]},signal);
export const loadFlightIcing=(base:string,model:SynopticModel,ref:SynopticFrame,signal:AbortSignal)=>load<FlightIcing>(base,model,ref,'fi',{water:[0,5000],base:[0,300],top:[0,300],freezingLevel:[0,400]},signal);

type Rgb=[number,number,number];
const rgb=(hex:string):Rgb=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)) as Rgb;
/** Colour per cell. Worst state of all given hours; a cell without any value stays marked as missing. */
export function conditionCells(hours:FlightHour[]):(string|null)[]{
 const size=hours[0]?.ceiling.length??0;
 return Array.from({length:size},(_,i)=>{
  let worst:number|null=null,fog=false;
  for(const h of hours){if(isFog(h.weather[i]))fog=true;const c=h.ceiling[i];if(c!==null&&(worst===null||c<worst))worst=c}
  return fog?FOG.cell:colourState(worst,null)?.color??null;
 });
}
const KINDS:HazardKind[]=['thunder','freezing','icing','gust'];
/** Strongest severity per cell over all given hours and the hazards that reach it (bits in the order of KINDS); -1 = no data. */
export function hazardField(hours:FlightHour[],icing:FlightIcing[],hazard:FlightHazardId){
 const size=hours[0]?.weather.length??icing[0]?.water.length??0,levels=new Int8Array(size).fill(-1),kinds=new Uint8Array(size);
 KINDS.forEach((kind,k)=>{
  if(hazard!=='all'&&hazard!==kind)return;
  for(const values of kind==='icing'?icing.map(f=>f.water):hours.map(h=>kind==='gust'?h.gust:h.weather))for(let i=0;i<size;i++){
   const value=values[i];if(value===null)continue;const found=severityLevel(kind,value);if(found>levels[i]){levels[i]=found;kinds[i]=1<<k}else if(found===levels[i])kinds[i]|=1<<k
  }
 });
 return {levels,kinds};
}
type HazardField=ReturnType<typeof hazardField>;
/** '' = none of the shown hazards in the model, null = no data. */
export const hazardColours=(field:HazardField)=>Array.from(field.levels,v=>v<0?null:v?SEVERITIES[v-1].color:'');
export const hazardCells=(hours:FlightHour[],icing:FlightIcing[],hazard:FlightHazardId)=>hazardColours(hazardField(hours,icing,hazard));
/** Names for the large MOD and SEV areas, as on a significant weather chart, which leaves LGT out: blocks of about 45 km with mostly one severity,
 * joined to areas of at least eight blocks, named after the hazards that cover a third of them. Smaller ones stay colour only. */
export function hazardLabels(field:HazardField,grid:{lats:number[];lons:number[]},limit=5){
 const BLOCK=10,cols=Math.floor(grid.lons.length/BLOCK),rows=Math.floor(grid.lats.length/BLOCK),blocks=new Uint8Array(cols*rows),causes=blocks.map(()=>0);
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const at=r*cols+c,cells=Array.from({length:BLOCK*BLOCK},(_,n)=>(r*BLOCK+Math.floor(n/BLOCK))*grid.lons.length+c*BLOCK+n%BLOCK),count=(test:(i:number)=>boolean)=>cells.filter(test).length;
  const level=[3,2].find(l=>count(i=>field.levels[i]===l)>=BLOCK*BLOCK*.5);if(!level)continue;
  blocks[at]=level;KINDS.forEach((_,k)=>{if(count(i=>field.levels[i]===level&&(field.kinds[i]&1<<k)>0)>=BLOCK*BLOCK/3)causes[at]|=1<<k});
 }
 const areas:{text:string;level:number;size:number;lat:number;lon:number}[]=[],seen=new Uint8Array(blocks.length);
 for(let start=0;start<blocks.length;start++){
  const level=blocks[start];if(!level||seen[start])continue;const area=[start];seen[start]=1;
  for(let n=0;n<area.length;n++){const at=area[n],c=at%cols;for(const next of [c?at-1:-1,c<cols-1?at+1:-1,at-cols,at+cols])if(next>=0&&next<blocks.length&&!seen[next]&&blocks[next]===level){seen[next]=1;area.push(next)}}
  const names=KINDS.filter((_,k)=>area.filter(v=>causes[v]&1<<k).length>=area.length/3).map(kind=>HAZARD_INFO[kind].short);if(area.length<8||!names.length)continue;
  // The block nearest to the centre lies inside the area, the centre itself may not.
  const row=area.reduce((s,v)=>s+Math.floor(v/cols),0)/area.length,col=area.reduce((s,v)=>s+v%cols,0)/area.length,away=(v:number)=>(Math.floor(v/cols)-row)**2+(v%cols-col)**2,middle=area.reduce((a,v)=>away(v)<away(a)?v:a);
  areas.push({text:`${SEVERITIES[level-1].code} ${names.join(' + ')}`,level,size:area.length,lat:grid.lats[Math.floor(middle/cols)*BLOCK+BLOCK/2],lon:grid.lons[middle%cols*BLOCK+BLOCK/2]});
 }
 const shown:typeof areas=[];
 for(const area of areas.sort((a,b)=>b.level-a.level||b.size-a.size))if(shown.length<limit&&shown.every(s=>Math.abs(s.lat-area.lat)>1.6||Math.abs(s.lon-area.lon)>7))shown.push(area);
 return shown;
}
export function flightPixels(cells:(string|null)[],grid:{lats:number[];lons:number[]}){
 const {lats,lons}=grid,width=lons.length,height=Math.round(lats.length*1.6),dy=lats[1]-lats[0],dx=lons[1]-lons[0],bounds:[[number,number],[number,number]]=[[lats[0]-dy/2,lons[0]-dx/2],[lats.at(-1)!+dy/2,lons.at(-1)!+dx/2]];
 const north=mercatorY(bounds[1][0]),south=mercatorY(bounds[0][0]),data=new Uint8ClampedArray(width*height*4),colors=new Map<string,Rgb>();
 for(let y=0;y<height;y++){
  const lat=(2*Math.atan(Math.exp(north-(y+.5)/height*(north-south)))-Math.PI/2)*180/Math.PI,row=Math.min(lats.length-1,Math.max(0,Math.round((lat-lats[0])/dy)));
  for(let x=0;x<width;x++){
   const cell=cells[row*width+x];if(cell==='')continue;const at=(y*width+x)*4;
   // Missing: grey hatching, never an empty map that reads as "nothing there".
   if(cell===null){if((x+y)%6<2){data.set([110,122,134],at);data[at+3]=150}continue}
   const tone=cell!==FOG.cell?cell:(x+y)%6<2?FOG.color:RED.color;
   let color=colors.get(tone);if(!color)colors.set(tone,color=rgb(tone));data.set(color,at);data[at+3]=255;
  }
 }
 return {data,width,height,bounds};
}
export function flightPicture(cells:(string|null)[],grid:{lats:number[];lons:number[]}){
 const p=flightPixels(cells,grid),canvas=document.createElement('canvas');canvas.width=p.width;canvas.height=p.height;const context=canvas.getContext('2d');if(!context)throw new Error('Kartendarstellung nicht verfügbar.');
 context.putImageData(new ImageData(p.data,p.width,p.height),0,0);return {url:canvas.toDataURL('image/png'),bounds:p.bounds};
}
/** Index of the nearest original map point, or -1 outside the model area. */
export function flightCell(grid:{lats:number[];lons:number[]},lat:number,lon:number){
 const row=Math.round((lat-grid.lats[0])/(grid.lats[1]-grid.lats[0])),col=Math.round((lon-grid.lons[0])/(grid.lons[1]-grid.lons[0]));
 return Number.isFinite(row+col)&&row>=0&&col>=0&&row<grid.lats.length&&col<grid.lons.length?row*grid.lons.length+col:-1;
}
const feet=(hundreds:number)=>String(hundreds*100).replace(/\B(?=(\d{3})+$)/g,'.');
export const ceilingText=(value:number|null|undefined)=>value===null||value===undefined?'–':value===NO_CEILING?'keine':value===CEILING_OPEN?'≥ 10.000 ft':value===0?'unter 100 ft':`${feet(value)} ft`;
export const weatherText=(code:number|null|undefined)=>code===null||code===undefined?'–':isFog(code)?'Nebel':significantWeatherStyle(code)?.label??'ohne';
export const gustText=(value:number|null|undefined)=>value===null||value===undefined?'–':String(value);
export function icingText(field:FlightIcing|undefined,cell:number){
 const water=field?.water[cell];if(!field||water===null||water===undefined)return '–';if(!hazardSeverity('icing',water))return water>=5?'Spuren':'keine';
 const base=field.base[cell],top=field.top[cell];
 return base===null||top===null?'ja':`${base===0?'Boden':feet(base)}–${feet(top)}`;
}
