import {readRucDataCatalog,rucDataObjectUrl} from './rucDataCatalog';
import {createMapColorScale,roundMapScale,mapColorAt,type MapColorMode,type MapColorScale} from './modelMapColorScale';
export type TotalsPeak={value:number;latitude:number;longitude:number};
export type TotalsFrame={peak?:TotalsPeak;hours:number;validFrom?:string;validTo:string;maximum:number;values:number[]};
export type TotalsData={schema:'mid.icon-d2.totals.v1'|'mid.radolan.observed.v1';kind?:'observed';run:string;generatedAt:string;source:string;license:string;attribution:string;grid:string;scale:number;lats:number[];lons:number[];frames:TotalsFrame[]};
export function totalsStartAt(data:TotalsData,frame:TotalsFrame){return data.kind==='observed'?frame.validFrom!:data.run}
/** Lightweight publication discovery. The payload is still strictly validated by loadTotals on selection. */
export async function loadTotalsAvailability(signal:AbortSignal){
 const {meta}=await readRucDataCatalog(signal);
 return {forecast:typeof meta.precipitationTotals?.key==='string'&&/^runs\/[a-zA-Z0-9_-]+\/precipitation-totals\.json$/.test(meta.precipitationTotals.key),observed:typeof meta.observedPrecipitation?.key==='string'&&/^runs\/[a-zA-Z0-9_-]+\/observed-precipitation\.json$/.test(meta.observedPrecipitation.key)};
}
// Central absolute palette anchors. Numeric rasters/legends/exports share a continuous map scale; water equivalent, mm.
export const TOTALS_COLORS:[number,string][]=[[.1,'#b9ddfc'],[1,'#83bef5'],[3,'#429be9'],[5,'#197ecc'],[7,'#1768af'],[10,'#145a91'],[15,'#099d45'],[20,'#19c32c'],[25,'#56de11'],[30,'#b4ee13'],[40,'#ffed18'],[50,'#ffbd48'],[60,'#ff892c'],[70,'#fb5140'],[80,'#f53677'],[90,'#dc245d'],[100,'#b9183c'],[125,'#941127']];
export function totalsColor(value:number){let color='transparent';for(const [threshold,next] of TOTALS_COLORS){if(value<threshold)break;color=next}return color}
export function totalsMapScale(data:TotalsData,frame:TotalsFrame,mode:MapColorMode){
 const values={*[Symbol.iterator](){for(const value of frame.values)if(value>=0)yield value*data.scale}};
 return roundMapScale(createMapColorScale(TOTALS_COLORS,values,mode,{transparentBelow:.1,minimumSpan:.1,nonnegative:true}),1,.1);
}
function axisValid(axis:number[]){return Array.isArray(axis)&&axis.length>1&&axis.length<2000&&axis.every((v,i)=>Number.isFinite(v)&&(!i||v>axis[i-1]))&&axis.every((v,i)=>!i||Math.abs((v-axis[i-1])-(axis[1]-axis[0]))<1e-5)}
function peakValid(data:TotalsData,frame:TotalsFrame){const p=frame.peak;return !!p&&[p.value,p.latitude,p.longitude].every(v=>typeof v==='number'&&Number.isFinite(v))&&p.value>=frame.maximum-.051&&p.value<=6500&&p.latitude>=data.lats[0]&&p.latitude<=data.lats.at(-1)!&&p.longitude>=data.lons[0]&&p.longitude<=data.lons.at(-1)!}
/** Highest original 1-km value where published; the display grid skips cells and can miss it. */
export function totalsMaximum(frame:TotalsFrame){return Math.max(frame.maximum,frame.peak?.value??0)}
export function validateTotals(raw:unknown):TotalsData{
 const data=raw as TotalsData,stamp=Date.parse(data?.run),age=Date.now()-stamp;
 const observed=data?.schema==='mid.radolan.observed.v1'&&data?.kind==='observed';
 if(observed&&age>3*3600000)throw new Error(`Messstand ${new Date(stamp).toISOString().slice(11,16)} UTC ist älter als 3 Stunden und wird nicht mehr gezeigt.`);
 if((!observed&&(data?.schema!=='mid.icon-d2.totals.v1'||data.kind!==undefined))||!Number.isFinite(stamp)||age< -3600000||age>(observed?3:24)*3600000||data.scale!==.1||!axisValid(data.lats)||!axisValid(data.lons)||data.lats[0]>47.03||data.lats.at(-1)!<55.17||data.lons[0]>5.53||data.lons.at(-1)!<15.57)throw new Error('Kein aktuelles, vollständiges Deutschlandraster verfügbar.');
 if(!Array.isArray(data.frames)||!data.frames.length||new Set(data.frames.map(f=>f.hours)).size!==data.frames.length)throw new Error('Ungültige Zeitfenster.');
 for(const f of data.frames){if(!f||typeof f.maximum!=='number'||!Number.isFinite(f.maximum)||f.maximum<0||!(observed?[1,6,12,24,48]:[6,12,24,48]).includes(f.hours)||Date.parse(f.validTo)!==(observed?stamp:stamp+f.hours*3600000)||(observed&&Date.parse(f.validFrom||'')!==stamp-f.hours*3600000)||!Array.isArray(f.values)||f.values.length!==data.lats.length*data.lons.length)throw new Error('Summenraster oder Laufzeit ungültig.');let max=-1;for(const v of f.values){if(!Number.isInteger(v)||v<(observed?-1:0)||v>65000)throw new Error('Summenraster oder Laufzeit ungültig.');if(v>max)max=v;}if(max<0)throw new Error('Summenraster vollständig ohne Daten.');if(Math.abs(max*data.scale-f.maximum)>.051)throw new Error('Maximum passt nicht zum Raster.');if(f.peak!==undefined&&!peakValid(data,f))throw new Error('Höchstwert passt nicht zum Raster.');}
 return data;
}
/** Hourly measurement beside the model snapshot. Any defect leaves the snapshot as the source. */
async function hourlyTotals(base:string,signal:AbortSignal){
 try{
  const response=await fetch(base+'observed/latest.json?mid_catalog='+Date.now(),{signal,cache:'no-store',credentials:'omit',redirect:'error'});
  if(!response.ok)return undefined;
  const ref=await response.json();
  if(ref?.schema!=='mid.radolan.observed-pointer.v1'||!/^[a-f0-9]{64}$/.test(ref.sha256??'')||ref.key!==`observed/${ref.sha256}.json`)return undefined;
  const data=await totalsObject(base+ref.key,ref,'observed',signal);
  return data.kind==='observed'?data:undefined;
 }catch(error){if(signal.aborted)throw error;return undefined}
}
export async function loadTotals(signal:AbortSignal,kind:'forecast'|'observed'='forecast'){
 const {meta,base}=await readRucDataCatalog(signal);
 if(kind!=='observed')return snapshotTotals(meta,base,signal,kind);
 const hourly=await hourlyTotals(base,signal);
 // No newer hour can exist yet (DWD adds about 26 minutes), so the second download is spared.
 if(hourly&&Date.now()-Date.parse(hourly.run)<85*60000)return hourly;
 try{const full=await snapshotTotals(meta,base,signal,kind);return hourly&&Date.parse(hourly.run)>Date.parse(full.run)?hourly:full}
 catch(error){if(hourly&&!signal.aborted)return hourly;throw error}
}
async function snapshotTotals(meta:any,base:string,signal:AbortSignal,kind:'forecast'|'observed'){
 const key=kind==='observed'?meta.observedPrecipitation?.key:meta.precipitationTotals?.key;
 const pattern=kind==='observed'?/^runs\/[a-zA-Z0-9_-]+\/observed-precipitation\.json$/:/^runs\/[a-zA-Z0-9_-]+\/precipitation-totals\.json$/;
 if(typeof key!=='string'||!pattern.test(key))throw new Error('DWD-Summenkarte wird vorbereitet.');
 const entries=meta.pages?.objects?.filter((row:any)=>row.key===key);
 const ref=entries?.length===1?entries[0]:undefined;
 return totalsObject(rucDataObjectUrl(base,key),ref,kind,signal);
}
async function totalsObject(url:string,ref:any,kind:'forecast'|'observed',signal:AbortSignal){
 if(!ref||!/^[a-f0-9]{64}$/.test(ref.sha256??'')||!Number.isInteger(ref.bytes)||ref.bytes<1||ref.bytes>12000000)throw Error('Summenraster ohne geprüften Originalnachweis.');
 const response=await fetch(url,{signal,credentials:'omit',redirect:'error'});
 if(!response.ok)throw new Error('Summenraster konnte nicht geladen werden.');
 const reader=response.body?.getReader();if(!reader)throw Error('Summenraster ohne Daten.');
 const bytes=new Uint8Array(ref.bytes);let count=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(value.byteLength>bytes.length-count){await reader.cancel();throw Error('Summenrastergröße ungültig.')}bytes.set(value,count);count+=value.byteLength}}finally{reader.releaseLock()}
 if(count!==ref.bytes)throw Error('Summenrastergröße ungültig.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==ref.sha256)throw Error('Summenrasterprüfsumme ungültig.');
 const data=validateTotals(JSON.parse(new TextDecoder().decode(bytes)));
 if((data.kind==='observed')!==(kind==='observed'))throw new Error('Mess- und Prognoseprodukt passen nicht zur Auswahl.');return data;
}
export function totalsAt(data:TotalsData,frame:TotalsFrame,lat:number,lon:number){if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<data.lats[0]||lat>data.lats.at(-1)!||lon<data.lons[0]||lon>data.lons.at(-1)!)return null;const row=Math.round((lat-data.lats[0])/(data.lats[1]-data.lats[0])),col=Math.round((lon-data.lons[0])/(data.lons[1]-data.lons[0])),value=frame.values[row*data.lons.length+col];return value<0?null:value*data.scale}
export function mercatorY(lat:number){return Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))}
export function totalsRaster(data:TotalsData,frame:TotalsFrame,scale:MapColorScale=totalsMapScale(data,frame,'absolute')){
 const canvas=document.createElement('canvas');canvas.width=data.lons.length;canvas.height=data.lats.length;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Bilddarstellung nicht verfügbar.');const image=ctx.createImageData(canvas.width,canvas.height),north=mercatorY(data.lats.at(-1)!),south=mercatorY(data.lats[0]);
 for(let y=0;y<canvas.height;y++){const latitude=(2*Math.atan(Math.exp(north-(y+.5)/canvas.height*(north-south)))-Math.PI/2)*180/Math.PI,row=Math.min(data.lats.length-1,Math.max(0,Math.round((latitude-data.lats[0])/(data.lats[1]-data.lats[0]))));for(let x=0;x<canvas.width;x++){const value=frame.values[row*canvas.width+x],color=value<0?'#677583':mapColorAt(scale,value*data.scale);if(color==='transparent')continue;const i=(y*canvas.width+x)*4;image.data[i]=parseInt(color.slice(1,3),16);image.data[i+1]=parseInt(color.slice(3,5),16);image.data[i+2]=parseInt(color.slice(5,7),16);image.data[i+3]=215;}}
 ctx.putImageData(image,0,0);return canvas.toDataURL('image/png');
}
