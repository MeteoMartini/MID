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
const [RED,AMB,YLO]=COLOUR_STATES;
/** Fog means visibility below 1 km, so AMB at best: rated RED, striped so that it stays recognisable. */
export const FOG={label:'Nebel (Sicht unter 1 km), gewertet als RED',cell:'fog',color:'#5a0a12',swatch:`repeating-linear-gradient(135deg,#5a0a12 0 2px,${RED.color} 2px 6px)`};
/** DWD's warning steps for gusts: Bft 7, 8, 10 and 11. */
export const GUST_CLASSES=[{from:28,color:YLO.color},{from:34,color:AMB.color},{from:48,color:RED.color},{from:56,color:'#5a0a12'}] as const;
/** Greatest supercooled cloud water in the column, g/m³ times 100. */
export const ICING_CLASSES=[{from:5,label:'ab 0,05 g/m³',color:'#a6cdfa'},{from:20,label:'ab 0,2 g/m³',color:'#4a8de8'},{from:50,label:'ab 0,5 g/m³',color:'#1b449f'}] as const;
export const FREEZING_COLOR='#d6266b',THUNDER_COLOR=significantWeatherStyle(95)?.color??'#eb4ff0';
const isFog=(code:number|null)=>code===45||code===48,isFreezing=(code:number|null)=>code!==null&&[56,57,66,67].includes(code),isThunder=(code:number|null)=>code!==null&&[17,95,96,97,99].includes(code);
/** Colour state from ceiling and fog; undefined without a value. */
export const colourState=(ceiling:number|null|undefined,weather:number|null|undefined)=>isFog(weather??null)?RED:ceiling===null||ceiling===undefined?undefined:COLOUR_STATES.find(s=>ceiling<s.below);
const level=(classes:readonly {from:number}[],value:number|null)=>value===null?0:classes.filter(c=>value>=c.from).length;
export const gustLevel=(value:number|null)=>level(GUST_CLASSES,value),icingLevel=(value:number|null)=>level(ICING_CLASSES,value);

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
/** '' = none of the shown hazards in the model, null = no data. In the overview the strongest class wins. */
export function hazardCells(hours:FlightHour[],icing:FlightIcing[],hazard:FlightHazardId):(string|null)[]{
 const size=hours[0]?.weather.length??icing[0]?.water.length??0,show=(id:FlightHazardId)=>hazard==='all'||hazard===id;
 return Array.from({length:size},(_,i)=>{
  let known=false,thunder=false,freezing=false,gust=0,ice=0;
  for(const h of hours){const code=h.weather[i];if(show('thunder')||show('freezing')){if(code!==null)known=true;thunder||=show('thunder')&&isThunder(code);freezing||=show('freezing')&&isFreezing(code)}if(show('gust')){if(h.gust[i]!==null)known=true;gust=Math.max(gust,gustLevel(h.gust[i]))}}
  if(show('icing'))for(const f of icing){if(f.water[i]!==null)known=true;ice=Math.max(ice,icingLevel(f.water[i]))}
  if(!known)return null;
  // Thunder and freezing rain first; then the higher class, at a tie the gust.
  return thunder?THUNDER_COLOR:freezing?FREEZING_COLOR:gust&&gust>=ice?GUST_CLASSES[gust-1].color:ice?ICING_CLASSES[ice-1].color:'';
 });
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
   const tone=cell===FOG.cell?((x+y)%6<2?FOG.color:RED.color):cell;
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
 const water=field?.water[cell];if(!field||water===null||water===undefined)return '–';if(icingLevel(water)===0)return 'keine';
 const base=field.base[cell],top=field.top[cell];
 return base===null||top===null?'ja':`${base===0?'Boden':feet(base)}–${feet(top)}`;
}
