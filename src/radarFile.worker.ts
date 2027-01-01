import * as h5 from 'jsfive';
import {snapshotRadarFile} from './radarGrid';

self.onmessage=({data}:MessageEvent<{id:number;buffer:ArrayBuffer;quantity:RegExp}>)=>{
 const post=self.postMessage as (message:unknown,transfer?:Transferable[])=>void;
 try{
  const file=snapshotRadarFile(h5,data.buffer,data.quantity),transfer=Object.values(file).flatMap(node=>ArrayBuffer.isView(node.value)?[node.value.buffer as ArrayBuffer]:[]);
  post({id:data.id,file},transfer);
 }catch(error){post({id:data.id,error:error instanceof Error?error.message:String(error)})}
};
