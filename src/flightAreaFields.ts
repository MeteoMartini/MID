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
type Kind='fa'|'fi'|'ft';
type Base={schema:string;kind:Kind;model:string;run:string;time:string;lats:number[];lons:number[]};
export type FlightHour=Base&{ceiling:Values;weather:Values;gust:Values;/** Flight level of the highest 18 dBZ echo, 0 = none; absent in older runs. */echoTop?:Values};
export type FlightIcing=Base&{water:Values;base:Values;top:Values;freezingLevel:Values};
/** EDR in hundredths, bases and tops in 100 ft (CAT: flight levels), shear in tenths of kt per 100 ft. */
export type FlightTurbulence=Base&{turbulence:Values;turbulenceBase:Values;turbulenceTop:Values;cat:Values;catBase:Values;catTop:Values;shear:Values};
/** Hours of the shown period without a usable field, per source. */
export type TermGaps={hours:number;icing:number;turbulence:number};
export type FlightData={hours:FlightHour[];icing:FlightIcing[];turbulence:FlightTurbulence[];gaps?:TermGaps};
export type FlightPeriodId='near'|'later';
export type FlightHazardId='all'|'thunder'|'turbulence'|'cat'|'shear'|'icing'|'freezing'|'gust';
export const NO_CEILING=101,CEILING_OPEN=100;

/** Military colour state as used by the Bundeswehr (ceiling from 5/8, lower limits 2500/1500/700/300/200 ft).
 * The full state also needs visibility, which no open DWD model provides: the real state can be worse, never better.
 * Colours are chosen to stay apart with colour vision deficiency as well. */
export const COLOUR_STATES=[
 {code:'RED',below:2,label:'unter 200 ft',color:'#c0141f',ink:'#fff'},{code:'AMB',below:3,label:'200 bis unter 300 ft',color:'#e8790c',ink:'#10202e'},
 {code:'YLO',below:7,label:'300 bis unter 700 ft',color:'#f7d417',ink:'#10202e'},{code:'GRN',below:15,label:'700 bis unter 1500 ft',color:'#5cc26a',ink:'#10202e'},
 {code:'WHT',below:25,label:'1500 bis unter 2500 ft',color:'#f7f9fb',ink:'#10202e'},{code:'BLU',below:Infinity,label:'ab 2500 ft oder keine',color:'#2a5fc4',ink:'#fff'}] as const;
const [RED,,YLO,GRN,,BLU]=COLOUR_STATES;
/** Fog means visibility below 1 km, so AMB at best: rated RED, striped so that it stays recognisable. */
export const FOG={label:'Nebel (Sicht unter 1 km), gewertet als RED',cell:'fog',color:'#5a0a12',swatch:`repeating-linear-gradient(135deg,#5a0a12 0 2px,${RED.color} 2px 6px)`};
/** One severity scale for every hazard, in the colours of DWD's icing charts (LGT green, MOD yellow, SEV red). */
export const SEVERITIES=[{...GRN,code:'LGT'},{...YLO,code:'MOD'},{...RED,code:'SEV'}] as const;
export type HazardKind=Exclude<FlightHazardId,'all'>;
/** Lower limits for LGT, MOD and SEV. Gusts in kt: DWD's Windböen, Sturmböen, schwere Sturmböen. Icing: greatest
 * supercooled cloud water in g/m³ times 100, forecaster scale quoted in FAA AR-01/91; aircraft type and droplet size decide the real effect.
 * Turbulence: EDR 0.10, 0.20 and 0.45 (ICAO). Shear in kt per 100 ft: MOD from ICAO's moderate, SEV from its strong; LGT from 3 is MID's own. */
const LIMITS={gust:[28,34,48],icing:[10,60,120],turbulence:[10,20,45],cat:[10,20,45],shear:[30,50,90]} as const;
/** ICAO: a thunderstorm implies severe icing and turbulence. DWD ADWICE: freezing rain is always severe icing.
 * Light freezing drizzle is MID's own MOD. */
export const HAZARD_INFO:Record<HazardKind,{name:string;short:string;legend:string}>={
 thunder:{name:'Gewitter (Cb)',short:'CB',legend:'CB Gewitterwolken: immer SEV. Anteil im Gebiet: ISOL unter 50 %, OCNL 50 bis 75 %, FRQ darüber'},
 turbulence:{name:'Turbulenz',short:'TURB',legend:'TURB ab 500\u00a0ft über Grund bis rund 16.000\u00a0ft: EDR ab 0,10 · 0,20 · 0,45'},
 cat:{name:'CAT, Jetstream',short:'CAT',legend:'CAT Klarluftturbulenz FL180 bis FL390: EDR ab 0,10 · 0,20 · 0,45'},
 shear:{name:'Windscherung',short:'WS',legend:'WS bodennah bis 2.000\u00a0ft: ab 3 · 5 · 9\u00a0kt je 100\u00a0ft'},
 icing:{name:'Vereisung',short:'ICE',legend:'ICE Vereisung in Wolken: LGT ab 0,1 · MOD ab 0,6 · SEV ab 1,2\u00a0g/m³'},
 freezing:{name:'Gefrierender Regen',short:'FZ',legend:'FZ gefrierender Niederschlag: Regen SEV, leichter Niesel MOD'},
 gust:{name:'Böen am Boden',short:'GUST',legend:'GUST Böen am Boden: LGT ab 28 · MOD ab 34 · SEV ab 48\u00a0kt'}};
const isFog=(code:number|null)=>code===45||code===48;
/** Colour state from ceiling and fog; undefined without a value. */
export const colourState=(ceiling:number|null|undefined,weather:number|null|undefined)=>isFog(weather??null)?RED:ceiling===null||ceiling===undefined?undefined:COLOUR_STATES.find(s=>ceiling<s.below);
/** 0 none, 1 LGT, 2 MOD, 3 SEV. The value is the weather code for thunder and freezing precipitation. */
function severityLevel(kind:HazardKind,value:number|null|undefined){
 if(value===null||value===undefined)return 0;
 if(kind==='thunder')return [17,95,96,97,98,99].includes(value)?3:0;
 if(kind==='freezing')return value===56?2:[57,66,67].includes(value)?3:0;
 return LIMITS[kind].filter(limit=>value>=limit).length;
}
export const hazardSeverity=(kind:HazardKind,value:number|null|undefined)=>SEVERITIES[severityLevel(kind,value)-1];

function admitted(model:SynopticModel,frames:SynopticFrame[]|undefined,prefix:Kind){
 const run=Date.parse(model.run);
 if(!Array.isArray(frames)||frames.length>27||new Set(frames.map(f=>f.hour)).size!==frames.length)return [];
 return frames.every(f=>Number.isInteger(f.hour)&&f.hour>=1&&f.hour<=27&&Date.parse(f.time)===run+f.hour*HOUR&&f.file===`icon-d2-${prefix}-${String(f.hour).padStart(3,'0')}.bin`&&f.encoding==='gzip-json'&&/^[a-f0-9]{64}$/.test(f.sha256)&&[f.bytes,f.decodedBytes].every(n=>Number.isInteger(n)&&n>0&&n<=12_000_000))?frames:[];
}
export type FlightPeriod={id:FlightPeriodId;start:number;end:number;hours:SynopticFrame[];icing:SynopticFrame[];turbulence:SynopticFrame[]};
/** Nine hours ahead and the nine after that, counted from the current full hour. */
export function flightPeriods(model:SynopticModel|undefined,now:number):FlightPeriod[]{
 if(!model)return [];
 const hours=admitted(model,model.flightFrames,'fa'),icing=admitted(model,model.flightIcingFrames,'fi'),turbulence=admitted(model,model.flightTurbulenceFrames,'ft'),from=Math.floor(now/HOUR)*HOUR;
 return (['near','later'] as const).map((id,i)=>{const start=from+i*9*HOUR,end=start+9*HOUR,at=(f:SynopticFrame)=>Date.parse(f.time),layered=(frames:SynopticFrame[])=>frames.filter(f=>at(f)>=start&&at(f)<=end+HOUR);
  // Three-hourly terms of the layers: also the one at either edge, so that every hour has a term at most one hour away.
  return {id,start,end,hours:hours.filter(f=>at(f)>start&&at(f)<=end),icing:layered(icing),turbulence:layered(turbulence)}});
}
/** Three-hourly terms count for the hours at most one hour away. */
export const nearTerms=<T extends {time:string}>(terms:T[],time:number)=>terms.filter(f=>Math.abs(Date.parse(f.time)-time)<=HOUR);
export function termGaps({hours,icing,turbulence}:FlightData,times:number[]):TermGaps{
 const without=(terms:{time:string}[])=>times.filter(t=>!nearTerms(terms,t).length).length;
 return {hours:times.filter(t=>!hours.some(h=>Date.parse(h.time)===t)).length,icing:without(icing),turbulence:without(turbulence)};
}
/** One field that fails its download or check leaves a gap; the others stay usable. */
export async function loadedTerms<R,T>(refs:R[],load:(ref:R)=>Promise<T>){
 const results=await Promise.allSettled(refs.map(load)),values:T[]=[],errors:string[]=[];
 for(const r of results)if(r.status==='fulfilled')values.push(r.value);else errors.push(r.reason instanceof Error?r.reason.message:String(r.reason));
 return {values,errors};
}
function validate<T extends Base>(raw:unknown,model:SynopticModel,ref:SynopticFrame,kind:Kind,limits:Record<string,readonly [number,number]>):T{
 const d=raw as T,fail=():never=>{throw new Error('Flugwetterkarte: Modellfeld ungültig.')};
 const axis=(a:number[],low:number,high:number)=>Array.isArray(a)&&a.length>=10&&a.length<1500&&a[0]>=low&&a.at(-1)!<=high&&a.every((v,i)=>Number.isFinite(v)&&(!i||v>a[i-1]&&Math.abs(v-a[i-1]-(a[1]-a[0]))<1e-5));
 if(d?.schema!=='mid.flight-area.field.v1'||d.kind!==kind||d.model!=='icon-d2'||d.run!==model.run||d.time!==ref.time||!axis(d.lats,40,62)||!axis(d.lons,-8,24)||d.lats.length*d.lons.length>CELL_LIMIT)fail();
 const size=d.lats.length*d.lons.length;
 for(const [key,[low,high]] of Object.entries(limits)){
  const values=(d as unknown as Record<string,Values>)[key];let known=0;
  if(key==='echoTop'&&values===undefined)continue;
  if(!Array.isArray(values)||values.length!==size)fail();
  for(const v of values)if(v!==null){if(!Number.isInteger(v)||v<low||v>high)fail();known++}
  // Base and top exist only where there is something.
  if(!/(base|top)$/i.test(key)&&known<size*.6)fail();
 }
 return d;
}
async function load<T extends Base>(base:string,model:SynopticModel,ref:SynopticFrame,kind:Kind,limits:Record<string,readonly [number,number]>,signal:AbortSignal){
 const bytes=await fetchVerifiedMapFrameBytes(base+ref.file,ref.sha256,ref.bytes,signal),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(bytes.byteLength!==ref.bytes||hash!==ref.sha256)throw new Error('Flugwetterkarte: Prüfsumme ungültig.');
 return validate<T>(JSON.parse(await decodeNativeMapGzip(bytes,ref.decodedBytes)),model,ref,kind,limits);
}
export const loadFlightHour=(base:string,model:SynopticModel,ref:SynopticFrame,signal:AbortSignal)=>load<FlightHour>(base,model,ref,'fa',{ceiling:[0,NO_CEILING],weather:[0,99],gust:[0,300],echoTop:[0,700]},signal);
export const loadFlightIcing=(base:string,model:SynopticModel,ref:SynopticFrame,signal:AbortSignal)=>load<FlightIcing>(base,model,ref,'fi',{water:[0,5000],base:[0,300],top:[0,300],freezingLevel:[0,400]},signal);
export const loadFlightTurbulence=(base:string,model:SynopticModel,ref:SynopticFrame,signal:AbortSignal)=>load<FlightTurbulence>(base,model,ref,'ft',{turbulence:[0,200],turbulenceBase:[0,400],turbulenceTop:[0,400],cat:[0,200],catBase:[180,390],catTop:[180,390],shear:[0,2000]},signal);

type Rgb=[number,number,number];
const rgb=(hex:string):Rgb=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)) as Rgb;
/** Colour per cell. Worst state of all given hours. Without any value, or where only the best state is known but an hour is missing, the cell is marked as missing. */
export function conditionCells(hours:FlightHour[]):(string|null)[]{
 const size=hours[0]?.ceiling.length??0;
 return Array.from({length:size},(_,i)=>{
  let worst:number|null=null,fog=false,gap=false;
  for(const h of hours){if(isFog(h.weather[i]))fog=true;const c=h.ceiling[i];if(c===null||h.weather[i]===null)gap=true;if(c!==null&&(worst===null||c<worst))worst=c}
  const state=colourState(worst,null);return fog?FOG.cell:gap&&state===BLU?null:state?.color??null;
 });
}
const KINDS=Object.keys(HAZARD_INFO) as HazardKind[];
const valuesOf=(kind:HazardKind,{hours,icing,turbulence}:FlightData):Values[]=>kind==='icing'?icing.map(f=>f.water):kind==='turbulence'||kind==='cat'||kind==='shear'?turbulence.map(f=>f[kind]):hours.map(h=>kind==='gust'?h.gust:h.weather);
/** Strongest severity per cell over all given hours and the hazards that reach it (bits in the order of KINDS).
 * -1 = no data; also where nothing was found but a loaded hazard lacks a value in any hour. */
export function hazardField(hours:FlightHour[],icing:FlightIcing[],hazard:FlightHazardId,turbulence:FlightTurbulence[]=[]){
 const size=hours[0]?.weather.length??icing[0]?.water.length??turbulence[0]?.cat.length??0,levels=new Int8Array(size),kinds=new Uint8Array(size),gaps=new Uint8Array(size);
 KINDS.forEach((kind,k)=>{
  if(hazard!=='all'&&hazard!==kind)return;const terms=valuesOf(kind,{hours,icing,turbulence});
  // A hazard without any term is named beside the map; hatching everything would hide the others.
  if(hazard==='all'&&!terms.length)return;
  for(const values of terms)for(let i=0;i<size;i++){
   const value=values[i];if(value===null){gaps[i]=1;continue}const found=severityLevel(kind,value);if(!found)continue;if(found>levels[i]){levels[i]=found;kinds[i]=1<<k}else if(found===levels[i])kinds[i]|=1<<k
  }
  if(!terms.length)gaps.fill(1);
 });
 for(let i=0;i<size;i++)if(gaps[i]&&!levels[i])levels[i]=-1;
 return {levels,kinds,faint:hazard==='all'};
}
type HazardField=ReturnType<typeof hazardField>;
/** '' = none of the shown hazards in the model, null = no data. LGT is faint where all hazards share one map. */
export const hazardColours=(field:HazardField)=>{const tones=[null,'',SEVERITIES[0].color+(field.faint?'70':''),SEVERITIES[1].color,SEVERITIES[2].color];return Array.from(field.levels,v=>tones[v+1])};
export const hazardCells=(hours:FlightHour[],icing:FlightIcing[],hazard:FlightHazardId,turbulence:FlightTurbulence[]=[])=>hazardColours(hazardField(hours,icing,hazard,turbulence));
const BLOCK=10;
/** `above`: the name stands above its place, so that a few cells stay visible. */
type AreaName={text:string;level:number;size:number;lat:number;lon:number;above?:boolean};
/** Areas of touching blocks for which `level` gives the same value above zero. */
function blockAreas(cols:number,level:ArrayLike<number>){
 const areas:number[][]=[],seen=new Uint8Array(level.length);
 for(let start=0;start<level.length;start++){
  if(!level[start]||seen[start])continue;const area=[start];seen[start]=1;
  for(let n=0;n<area.length;n++){const at=area[n],c=at%cols;for(const next of [c?at-1:-1,c<cols-1?at+1:-1,at-cols,at+cols])if(next>=0&&next<level.length&&!seen[next]&&level[next]===level[start]){seen[next]=1;area.push(next)}}
  areas.push(area);
 }
 return areas;
}
/** The block nearest to the centre lies inside the area, the centre itself may not. */
function areaPlace(area:number[],cols:number,grid:{lats:number[];lons:number[]}){
 const row=area.reduce((s,v)=>s+Math.floor(v/cols),0)/area.length,col=area.reduce((s,v)=>s+v%cols,0)/area.length,away=(v:number)=>(Math.floor(v/cols)-row)**2+(v%cols-col)**2,middle=area.reduce((a,v)=>away(v)<away(a)?v:a);
 return {lat:grid.lats[Math.floor(middle/cols)*BLOCK+BLOCK/2],lon:grid.lons[middle%cols*BLOCK+BLOCK/2]};
}
const apart=(shown:AreaName[],area:AreaName)=>shown.every(s=>Math.abs(s.lat-area.lat)>1.6||Math.abs(s.lon-area.lon)>7);
/** Thunderstorm areas as on a significant weather chart: blocks of about 45 km with a thunderstorm in any hour, named with the share of
 * the area covered in the worst hour (ICAO: ISOL, OCNL, FRQ; left out where missing cells could change it) and the highest 18 dBZ echo there. The cloud itself reaches higher. */
export function thunderLabels(hours:FlightHour[],grid:{lats:number[];lons:number[]},limit=3){
 const cols=Math.floor(grid.lons.length/BLOCK),rows=Math.floor(grid.lats.length/BLOCK),width=grid.lons.length,marked=new Uint8Array(cols*rows),counts=hours.map(()=>new Uint16Array(cols*rows)),unknown=hours.map(()=>new Uint16Array(cols*rows)),tops=new Uint16Array(cols*rows);
 hours.forEach((h,n)=>h.weather.forEach((code,i)=>{
  if(code!==null&&!severityLevel('thunder',code))return;const r=Math.floor(i/width/BLOCK),c=Math.floor(i%width/BLOCK);if(r>=rows||c>=cols)return;
  const at=r*cols+c;if(code===null){unknown[n][at]++;return}marked[at]=1;counts[n][at]++;tops[at]=Math.max(tops[at],h.echoTop?.[i]??0);
 }));
 const areas=blockAreas(cols,marked).map(area=>{
  const cells=area.length*BLOCK*BLOCK,sum=(count:Uint16Array)=>area.reduce((s,v)=>s+count[v],0),cover=(share:number)=>share>.75?' FRQ':share>=.5?' OCNL':' ISOL';
  const least=cover(Math.max(...counts.map(sum))/cells),most=cover(Math.max(...counts.map((count,n)=>sum(count)+sum(unknown[n])))/cells),top=Math.max(...area.map(v=>tops[v]));
  return {text:`SEV CB${least===most?least:''}${top?` · Echo FL${String(top).padStart(3,'0')}`:''}`,level:3,size:area.length,above:true,...areaPlace(area,cols,grid)};
 }),shown:AreaName[]=[];
 for(const area of areas.sort((a,b)=>b.size-a.size))if(shown.length<limit&&apart(shown,area))shown.push(area);
 return shown;
}
/** Names for the large MOD and SEV areas, as on a significant weather chart, which leaves LGT out: blocks of about 45 km with mostly one severity,
 * joined to areas of at least eight blocks, named after the hazards that cover a third of them. Smaller ones stay colour only. */
export function hazardLabels(field:HazardField,grid:{lats:number[];lons:number[]},limit=5,taken:AreaName[]=[]){
 const cols=Math.floor(grid.lons.length/BLOCK),rows=Math.floor(grid.lats.length/BLOCK),blocks=new Uint8Array(cols*rows),causes=blocks.map(()=>0);
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const at=r*cols+c,cells=Array.from({length:BLOCK*BLOCK},(_,n)=>(r*BLOCK+Math.floor(n/BLOCK))*grid.lons.length+c*BLOCK+n%BLOCK),count=(test:(i:number)=>boolean)=>cells.filter(test).length;
  const level=[3,2].find(l=>count(i=>field.levels[i]===l)>=BLOCK*BLOCK*.5);if(!level)continue;
  blocks[at]=level;KINDS.forEach((_,k)=>{if(count(i=>field.levels[i]===level&&(field.kinds[i]&1<<k)>0)>=BLOCK*BLOCK/3)causes[at]|=1<<k});
 }
 const areas:AreaName[]=[],shown=[...taken];
 for(const area of blockAreas(cols,blocks)){
  const level=blocks[area[0]],names=KINDS.filter((_,k)=>area.filter(v=>causes[v]&1<<k).length>=area.length/3).map(kind=>HAZARD_INFO[kind].short);if(area.length<8||!names.length)continue;
  areas.push({text:`${SEVERITIES[level-1].code} ${names.join(' + ')}`,level,size:area.length,...areaPlace(area,cols,grid)});
 }
 for(const area of areas.sort((a,b)=>b.level-a.level||b.size-a.size))if(shown.length<limit&&apart(shown,area))shown.push(area);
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
   let color=colors.get(tone);if(!color)colors.set(tone,color=rgb(tone));data.set(color,at);data[at+3]=tone.length>7?parseInt(tone.slice(7),16):255;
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
const decimal=(value:number,digits:number)=>value.toFixed(digits).replace('.',',');
const level=(value:number)=>String(value).padStart(3,'0');
const bandText=(base:number|null|undefined,top:number|null|undefined)=>base===null||base===undefined||top===null||top===undefined?'':`${base===0?'Boden':feet(base)}–${feet(top)} ft`;
/** `partial`: an hour or term has no value here, so the severity is the least that is to be expected. */
export type HazardAt={level:number;partial:boolean;severity?:(typeof SEVERITIES)[number];value:string;where:string};
/** Strongest severity of one hazard at one map point over all given terms, with its value and height. Level -1 = no data. */
export function hazardAt(kind:HazardKind,data:FlightData,cell:number):HazardAt{
 const terms=valuesOf(kind,data);let best=-1,term=-1,value=0,partial=(data.gaps?.[kind==='icing'?'icing':kind==='turbulence'||kind==='cat'||kind==='shear'?'turbulence':'hours']??0)>0;
 terms.forEach((values,n)=>{const v=values[cell];if(v===null||v===undefined){partial=true;return}const found=severityLevel(kind,v);if(found>best||found===best&&v>value){best=found;term=n;value=v}});
 if(term<0)return {level:-1,partial,value:'–',where:''};
 const severity=SEVERITIES[best-1],at=(text:string)=>severity?text:'';
 if(kind==='thunder'||kind==='freezing'){const top=data.hours[term].echoTop?.[cell];return {level:best,partial,severity,value:severity?kind==='thunder'?'Gewitter':weatherText(value):'keine',where:kind==='thunder'&&top?at(`Echo bis FL${level(top)}`):''}}
 if(kind==='gust')return {level:best,partial,severity,value:`${value} kt`,where:''};
 if(kind==='icing'){const f=data.icing[term];return {level:best,partial,severity,value:severity?`${decimal(value/100,2)} g/m³`:value>=5?'Spuren':'keine',where:at(bandText(f.base[cell],f.top[cell]))}}
 const f=data.turbulence[term];
 if(kind==='shear')return {level:best,partial,severity,value:`${decimal(value/10,1)} kt/100 ft`,where:at('bis 2.000 ft')};
 if(kind==='turbulence')return {level:best,partial,severity,value:`EDR ${decimal(value/100,2)}`,where:at(bandText(f.turbulenceBase[cell],f.turbulenceTop[cell]))};
 const base=f.catBase[cell],top=f.catTop[cell];return {level:best,partial,severity,value:`EDR ${decimal(value/100,2)}`,where:base===null||top===null?'':at(`FL${level(base)}–${level(top)}`)};
}
export const HAZARD_KINDS=KINDS;
/** Strongest severity of all hazards at one point; `missing` when one of them lacks a value there. */
export function strongestHazard(data:FlightData,cell:number){const all=KINDS.map(kind=>hazardAt(kind,data,cell));return {level:Math.max(...all.map(h=>h.level)),missing:all.some(h=>h.level<0||h.partial)}}
