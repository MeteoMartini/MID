import type {File as H5File} from 'jsfive';
import {zoneCells,type ZoneCells} from './precipitationTypeZones';

export type RadarNode={value?:ArrayLike<number>|unknown;shape?:number[];attrs?:Record<string,unknown>;zones?:ZoneCells};
export type Snapshot=Record<string,RadarNode>;
type Jsfive=typeof import('jsfive');
type Internals={fh:ArrayBuffer;dtype:unknown;chunks:number[];shape:number[];filter_pipeline:Map<string,any>[]|null;_get_chunk_params():void;_chunk_address:number;_chunk_dims:number};

const CELLS:Record<string,Uint8ArrayConstructor|Uint16ArrayConstructor|Float32ArrayConstructor|Float64ArrayConstructor|undefined>={u1:Uint8Array,u2:Uint16Array,f4:Float32Array,f8:Float64Array};
/** jsfive liest Zelle für Zelle über mehrere Zwischenlisten. Hier werden ganze Blockzeilen kopiert, sonst gleiche Werte.
 * Alles, was kein übliches zweidimensionales, gepacktes Zahlenraster ist, bleibt bei jsfive (Ergebnis undefined). */
export function readChunkedGrid(node:RadarNode,filters:Jsfive['Filters']):ArrayLike<number>|undefined{
 const data=(node as unknown as {_dataobjects?:Internals})._dataobjects,Cells=CELLS[String(data?.dtype).replace(/^[<|]/,'')];if(!data||node.shape?.length!==2||!Cells)return undefined;
 data._get_chunk_params();const bytes=Cells.BYTES_PER_ELEMENT,[height,width]=node.shape,[rows,columns]=data.chunks??[],view=new DataView(data.fh);if(!rows||!columns||data._chunk_dims!==3)return undefined;
 const out=new Cells(height*width),address=(at:number)=>Number(view.getBigUint64(at,true));let filled=0;
 const walk=(at:number):boolean=>{
  if(view.getUint32(at,false)!==0x54524545||view.getUint8(at+4)!==1)return false;
  const level=view.getUint8(at+5),used=view.getUint16(at+6,true);
  for(let index=0;index<used;index++){
   const key=at+24+index*40,child=address(key+32);if(level){if(!walk(child))return false;continue}
   const mask=view.getUint32(key+4,true),row=address(key+8),column=address(key+16);let block:ArrayBuffer=data.fh.slice(child,child+view.getUint32(key,true));
   const pipeline=data.filter_pipeline??[];
   for(let step=pipeline.length-1;step>=0;step--){if(mask&(1<<step))continue;const filter=filters.get(pipeline[step].get('filter_id'));if(!filter)return false;block=filter(block,bytes,pipeline[step].get('client_data'))}
   if(block.byteLength<rows*columns*bytes)return false;
   const cells=new Cells(block,0,rows*columns),take=Math.min(columns,width-column),last=Math.min(rows,height-row);
   for(let line=0;line<last;line++)out.set(cells.subarray(line*columns,line*columns+take),(row+line)*width+column);
   filled+=Math.max(0,take)*Math.max(0,last);
  }
  return true;
 };
 // Fehlende Blöcke sind unbekannt und dürfen nicht als 0 (trocken) erscheinen.
 if(!walk(data._chunk_address)||filled!==height*width)return undefined;
 // Halber Speicher, wenn einfache Genauigkeit jeden Wert exakt trägt.
 if(out instanceof Float64Array){const half=new Float32Array(out);return half.every((value,index)=>Object.is(value,out[index]))?half:out}
 return out;
}
/** Kopfdaten und passende Raster einer ODIM-Radardatei als einfache, übertragbare Werte. */
export function snapshotRadarFile(h5:Jsfive,buffer:ArrayBuffer,quantity:RegExp,derive?:'zones'):Snapshot{
 const file:H5File=new h5.File(buffer,'radar'),result:Snapshot={},read=(path:string)=>{try{return file.get(path)}catch{return undefined}},keep=(path:string)=>{const node=read(path);if(node)result[path]={attrs:{...node.attrs}};return node};
 keep('where');
 for(let set=1;set<=6;set++){
  if(!read(`dataset${set}`))continue;keep(`dataset${set}/where`);keep(`dataset${set}/what`);
  for(let part=1;part<=6;part++){
   const base=`dataset${set}/data${part}`,node=read(`${base}/data`);if(!node)continue;const what=keep(`${base}/what`);keep(`${base}/where`);
   const raw=Object.entries(what?.attrs??{}).find(([name])=>name.toLowerCase()==='quantity')?.[1],name=(typeof raw==='string'?raw:ArrayBuffer.isView(raw)||Array.isArray(raw)?String.fromCharCode(...(raw as ArrayLike<number>&Iterable<number>)):'').replace(/\0/g,'').trim().toUpperCase();
   result[`${base}/data`]={shape:[...node.shape??[]],attrs:{...node.attrs},...(node.shape?.length===2&&quantity.test(name)?{value:readChunkedGrid(node,h5.Filters)??node.value}:{})};
  }
 }
 if(derive==='zones'){
  // Das abgeleitete Feld ersetzt das Rohraster; so wird hier gerechnet und nicht beim Tippen.
  const node=result['dataset1/data1/data'],[height,width]=node?.shape??[],values=node?.value as ArrayLike<number>|undefined;
  if(node&&values&&values.length===width*height){node.zones=zoneCells(values,width,height);delete node.value}
 }
 return result;
}
