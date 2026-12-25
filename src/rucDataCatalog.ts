/** One data origin per catalog. Never mix a new pointer with legacy objects. */
const INDEPENDENT_RUC_BASE='https://meteomartini.github.io/MID-Data/';
export function rucDataBase(raw=import.meta.env?.VITE_MID_RUC_DATA_BASE_URL||'/ruc/'){
 if(raw==='/ruc/')return raw;
 if(raw!==INDEPENDENT_RUC_BASE)throw Error('Unbekannter RUC-Datenursprung.');
 return raw;
}
export function rucDataObjectUrl(base:string,key:string){
 if(!/^runs\/[a-zA-Z0-9_./-]+$/.test(key)||key.split('/').some(p=>!p||p==='.'||p==='..'))throw Error('Ungültiger RUC-Objektpfad.');
 return base+key;
}
async function boundedBody(response:Response,limit:number){
 const reader=response.body?.getReader();if(!reader)throw Error('RUC-Antwort ohne Daten.');
 const parts:Uint8Array[]=[];let total=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>limit){await reader.cancel();throw Error('RUC-Katalog überschreitet die zulässige Größe.')}parts.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(total);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.byteLength}return bytes;
}
const SNAPSHOT_RETRY_MS=[1000,3000];
function pause(ms:number,signal:AbortSignal){return new Promise<void>((resolve,reject)=>{
 const stop=()=>{clearTimeout(timer);reject(signal.reason)},timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms);
 if(signal.aborted)stop();else signal.addEventListener('abort',stop,{once:true});
})}
/** Kurz nach einer Veröffentlichung kann latest.json schon auf einen Snapshot zeigen, den Pages noch nicht ausliefert. */
async function fetchSnapshot(url:string,signal:AbortSignal){
 for(let attempt=0;;attempt++){
  const response=await fetch(url,{signal,cache:'no-store',credentials:'omit',redirect:'error'});
  if(response.ok||response.status!==404||attempt>=SNAPSHOT_RETRY_MS.length)return response;
  await pause(SNAPSHOT_RETRY_MS[attempt],signal);
 }
}
async function fetchRucDataCatalog(signal:AbortSignal,configuredBase:string){
 const base=rucDataBase(configuredBase),response=await fetch(base+'latest.json?mid_catalog='+Date.now(),{signal,cache:'no-store',credentials:'omit',redirect:'error'});
 if(!response.ok)throw Error('RUC-Katalog nicht verfügbar.');
 let meta=JSON.parse(new TextDecoder().decode(await boundedBody(response,8000000)));
 if(meta.dataContract!==undefined){
  if(meta.dataContract!=='ruc-schema-v1')throw Error('RUC-Datenvertrag wird nicht unterstützt.');
  const ref=meta.snapshot;
  if(!ref||!/^[a-f0-9]{64}$/.test(ref.sha256)||ref.key!==`snapshots/${ref.sha256}.json`||!Number.isInteger(ref.bytes)||ref.bytes<1||ref.bytes>8000000)throw Error('RUC-Snapshotverweis ungültig.');
  const snapshot=await fetchSnapshot(base+ref.key,signal);
  if(!snapshot.ok)throw Error('RUC-Snapshot nicht verfügbar. Bitte erneut laden.');
  const bytes=await boundedBody(snapshot,ref.bytes);
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  if(bytes.byteLength!==ref.bytes||hash!==ref.sha256)throw Error('RUC-Snapshotprüfsumme ungültig.');
  // The immutable verified manifest is authoritative, not duplicated root fields.
  meta=JSON.parse(new TextDecoder().decode(bytes));
 }else if(base===INDEPENDENT_RUC_BASE)throw Error('Unversionierter unabhängiger RUC-Katalog.');
 if(meta.schema!=='mid.dwd.ruc.grid.v2')throw Error('RUC-Format wird nicht unterstützt.');
 return{meta,base};
}
const catalogs=new WeakMap<AbortSignal,{base:string;at:number;promise:ReturnType<typeof fetchRucDataCatalog>}>();
export function readRucDataCatalog(signal:AbortSignal,configuredBase=rucDataBase()){
 if(signal.aborted)return Promise.reject(signal.reason);
 const cached=catalogs.get(signal);
 if(cached?.base===configuredBase&&Date.now()-cached.at<45000)return cached.promise;
 const promise=fetchRucDataCatalog(signal,configuredBase),entry={base:configuredBase,at:Date.now(),promise};
 catalogs.set(signal,entry);
 void promise.catch(()=>{if(catalogs.get(signal)===entry)catalogs.delete(signal)});
 return promise;
}
