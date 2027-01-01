import * as h5 from 'jsfive';
import {snapshotRadarFile} from './radarGrid';

self.onmessage=({data}:MessageEvent<{id:number;buffer:ArrayBuffer;quantity:RegExp;derive?:'zones'}>)=>{
 const post=self.postMessage as (message:unknown,transfer?:Transferable[])=>void;
 try{
  const file=snapshotRadarFile(h5,data.buffer,data.quantity,data.derive),transfer=Object.values(file).flatMap(({value,zones})=>[...(ArrayBuffer.isView(value)?[value.buffer as ArrayBuffer]:[]),...(zones?[zones.cells.buffer as ArrayBuffer,zones.ice.buffer as ArrayBuffer]:[])]);
  post({id:data.id,file},transfer);
 }catch(error){post({id:data.id,error:error instanceof Error?error.message:String(error)})}
};
