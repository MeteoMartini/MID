import type {RadarNode,Snapshot} from './radarGrid';

export type RadarFile={get(path:string):RadarNode};
let thread:Worker|null|undefined,next=0;const waiting=new Map<number,{resolve(value:Snapshot):void;reject(error:Error):void;retry():void}>();
function radarThread(){
 if(thread!==undefined)return thread;if(typeof Worker==='undefined')return thread=null;
 try{
  const created=new Worker(new URL('./radarFile.worker.ts',import.meta.url),{type:'module'});
  created.onmessage=({data}:MessageEvent<{id:number;file?:Snapshot;error?:string}>)=>{const job=waiting.get(data.id);waiting.delete(data.id);if(data.file)job?.resolve(data.file);else job?.reject(new Error(data.error||'Radardatei ist nicht lesbar.'))};
  created.onerror=()=>{thread=null;created.terminate();const open=[...waiting.values()];waiting.clear();open.forEach(job=>job.retry())};
  return thread=created;
 }catch{return thread=null}
}
/** Öffnet eine Radardatei im Hintergrund, damit Tippen und Scrollen nie auf das Entpacken warten. Ohne Worker wird hier gelesen. */
export async function openRadarFile(buffer:ArrayBuffer,quantity:RegExp,derive?:'zones'):Promise<RadarFile>{
 const here=async()=>{const [grid,h5]=await Promise.all([import('./radarGrid'),import('jsfive')]);return grid.snapshotRadarFile(h5,buffer,quantity,derive)},worker=radarThread();
 const nodes=await(worker?new Promise<Snapshot>((resolve,reject)=>{const id=++next;waiting.set(id,{resolve,reject,retry:()=>{here().then(resolve,reject)}});worker.postMessage({id,buffer,quantity,derive})}):here());
 return{get(path){const node=nodes[path];if(!node)throw new Error(`Radardatei ohne ${path}`);return node}};
}
