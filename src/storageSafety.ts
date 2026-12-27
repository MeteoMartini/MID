import {isDurableStorageKey,isMainModuleViewStateKey,isTransientStorageKey} from './storageContracts';
export {isDurableStorageKey,isMainModuleViewStateKey,isTransientStorageKey} from './storageContracts';

const STORAGE_DB='mid-durable-storage-v1';
const STORAGE_STORE='values';
const RESERVE_KEY='mid:runtime:storage-reserve:v1';
const RESERVE_SIZE=64*1024;
const LOCATION_STORAGE_KEY='mid:lastLocation';
const LOCATION_UPDATED_AT_KEY='mid:lastLocation:updated-at';
const FAVORITES_STORAGE_KEY='mid:favorites';
const FAVORITES_UPDATED_AT_KEY='mid:favorites:updated-at';
const FAVORITES_SHADOW_KEY='mid:favorites:shadow:v1';
const FAVORITES_TOMBSTONES_KEY='mid:favorites:tombstones:v1';
const FAVORITES_ORDER_KEY='mid:favorites:order:v1';
const FAVORITE_SNAPSHOT_KEYS=new Set([FAVORITES_STORAGE_KEY,FAVORITES_SHADOW_KEY]);

type DurableRecord={value:string;updatedAt:number;nativeCommitted:boolean};
type NativeStorage={
 storage:Storage;
 get:(key:string)=>string|null;
 set:(key:string,value:string)=>void;
 remove:(key:string)=>void;
 key:(index:number)=>string|null;
};

let native:NativeStorage|null=null;
let installed=false;
let hydrated=false;
// null: boot has not attempted the read; false: the existing mirror could not be qualified.
let favoriteMirrorReadVerified:boolean|null=null;
let initializationPromise:Promise<boolean>|null=null;
let persistentRestorePromise:Promise<boolean>|null=null;
let reserveTimer=0;
const fallback=new Map<string,string>();
const mirrorQueue=new Map<string,Promise<void>>();

export function isQuotaExceededError(error:unknown){
 if(error instanceof DOMException&&['QuotaExceededError','NS_ERROR_DOM_QUOTA_REACHED'].includes(error.name))return true;
 const value=error as {name?:string;code?:number;message?:string}|null;
 return Boolean(value&&(value.code===22||value.code===1014||/quota|storage.*full|exceeded/i.test(String(value.message||''))));
}

export function storageFallbackEntries(){return new Map(fallback)}

function openDb():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{if(typeof indexedDB==='undefined'){reject(new Error('IndexedDB nicht verfügbar'));return}const request=indexedDB.open(STORAGE_DB,1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORAGE_STORE))request.result.createObjectStore(STORAGE_STORE)};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);request.onblocked=()=>reject(new Error('IndexedDB blockiert'))})}
async function readRecords(){const records=new Map<string,DurableRecord>();let db:IDBDatabase|undefined;try{db=await openDb();await new Promise<void>((resolve,reject)=>{const tx=db!.transaction(STORAGE_STORE,'readonly'),request=tx.objectStore(STORAGE_STORE).openCursor();request.onsuccess=()=>{const cursor=request.result;if(!cursor)return;const value=cursor.value as DurableRecord;if(value&&typeof value.value==='string')records.set(String(cursor.key),value);cursor.continue()};request.onerror=()=>reject(request.error);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});return{records,complete:true}}catch{return{records:new Map<string,DurableRecord>(),complete:false}}finally{db?.close()}}
async function putRecords(records:Map<string,DurableRecord>){let db:IDBDatabase|undefined;try{db=await openDb();await new Promise<void>((resolve,reject)=>{const tx=db!.transaction(STORAGE_STORE,'readwrite'),store=tx.objectStore(STORAGE_STORE);for(const [key,record] of records)store.put(record,key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});return true}catch{return false}finally{db?.close()}}
async function putRecord(key:string,record:DurableRecord){await putRecords(new Map([[key,record]]))}
async function deleteRecord(key:string){try{const db=await openDb();await new Promise<void>((resolve,reject)=>{const tx=db.transaction(STORAGE_STORE,'readwrite');tx.objectStore(STORAGE_STORE).delete(key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)});db.close()}catch{}}
function queueRecord(key:string,record:DurableRecord){if(favoriteMirrorReadVerified===false&&FAVORITE_STORAGE_KEYS.some(favoriteKey=>favoriteKey===key))return;const previous=mirrorQueue.get(key)??Promise.resolve(),next=previous.catch(()=>undefined).then(()=>putRecord(key,record));mirrorQueue.set(key,next);void next.finally(()=>{if(mirrorQueue.get(key)===next)mirrorQueue.delete(key)})}
function queueDelete(key:string){if(favoriteMirrorReadVerified===false&&FAVORITE_STORAGE_KEYS.some(favoriteKey=>favoriteKey===key))return;const previous=mirrorQueue.get(key)??Promise.resolve(),next=previous.catch(()=>undefined).then(()=>deleteRecord(key));mirrorQueue.set(key,next);void next.finally(()=>{if(mirrorQueue.get(key)===next)mirrorQueue.delete(key)})}

/** Waits briefly for already queued durable mirror writes without blocking the UI indefinitely. */
export async function flushStorageSafetyMirror(maxWaitMs=1400){const deadline=Date.now()+Math.max(0,maxWaitMs);for(;;){const pending=[...mirrorQueue.values()];if(!pending.length)return true;const remaining=deadline-Date.now();if(remaining<=0)return false;await Promise.race([Promise.allSettled(pending).then(()=>undefined),new Promise<void>(resolve=>globalThis.setTimeout(resolve,Math.min(remaining,120)))])}}

function directTimestamp(value:unknown){if(typeof value==='number'&&Number.isFinite(value)&&value>0)return value;const parsed=Date.parse(String(value||''));return Number.isFinite(parsed)&&parsed>0?parsed:0}
function entryTimestamp(raw:string){try{const parsed=JSON.parse(raw) as unknown,direct=directTimestamp(parsed);if(direct)return direct;if(parsed&&typeof parsed==='object')for(const key of['savedAt','updatedAt','createdAt','created','time','at']){const value=(parsed as Record<string,unknown>)[key],numeric=directTimestamp(value);if(numeric)return numeric}}catch{const direct=directTimestamp(raw);if(direct)return direct}return 0}
function tombstoneTimestamp(raw:string|null){if(!raw)return 0;try{const parsed=JSON.parse(raw) as Record<string,unknown>;let newest=0;for(const value of Object.values(parsed))newest=Math.max(newest,Number(value)||0);return Number.isFinite(newest)&&newest>0?newest:0}catch{return 0}}
function durableSemanticRevision(key:string,raw:string|null,lookup:(key:string)=>string|null){if(raw===null)return 0;if(key===LOCATION_STORAGE_KEY)return entryTimestamp(lookup(LOCATION_UPDATED_AT_KEY)||'')||entryTimestamp(raw);if(key===LOCATION_UPDATED_AT_KEY)return entryTimestamp(raw);if(FAVORITE_SNAPSHOT_KEYS.has(key))return entryTimestamp(lookup(FAVORITES_UPDATED_AT_KEY)||'')||entryTimestamp(raw);if(key===FAVORITES_UPDATED_AT_KEY)return entryTimestamp(raw);if(key===FAVORITES_TOMBSTONES_KEY)return tombstoneTimestamp(raw);if(key===FAVORITES_ORDER_KEY)return entryTimestamp(raw);return entryTimestamp(raw)}
function mirrorRevision(key:string,record:DurableRecord,records:Map<string,DurableRecord>){const semantic=durableSemanticRevision(key,record.value,other=>records.get(other)?.value??null);if(key===LOCATION_STORAGE_KEY||key===LOCATION_UPDATED_AT_KEY)return semantic;return semantic||Math.max(0,Number(record.updatedAt)||0)}
function transientEntries(){if(!native)return[] as {key:string;raw:string;bytes:number;time:number}[];const rows:{key:string;raw:string;bytes:number;time:number}[]=[];for(let index=native.storage.length-1;index>=0;index--){const key=native.key(index);if(!key||(!isTransientStorageKey(key)&&key!==RESERVE_KEY)||key===RESERVE_KEY)continue;const raw=native.get(key);if(raw===null)continue;rows.push({key,raw,bytes:(key.length+raw.length)*2,time:entryTimestamp(raw)})}return rows}

/** Keeps reconstructible caches bounded without touching favorites, settings, archives or other user data. */
export function trimReconstructibleStorage(aggressive=false){if(!native)return 0;const entries=transientEntries();if(!entries.length)return 0;let removed=0;if(aggressive){for(const entry of entries){native.remove(entry.key);removed++}return removed}const MAX_BYTES=720*1024,MAX_ENTRIES=52,totalBytes=entries.reduce((sum,row)=>sum+row.bytes,0);if(entries.length<=MAX_ENTRIES&&totalBytes<=MAX_BYTES)return 0;const ordered=[...entries].sort((a,b)=>(a.time||0)-(b.time||0)||b.bytes-a.bytes);let bytes=totalBytes,count=entries.length;for(const entry of ordered){if(count<=MAX_ENTRIES&&bytes<=MAX_BYTES)break;native.remove(entry.key);bytes-=entry.bytes;count--;removed++}return removed}

function dropReserve(){if(!native)return;try{native.remove(RESERVE_KEY)}catch{}}
function scheduleReserve(){if(!native||reserveTimer)return;reserveTimer=window.setTimeout(()=>{reserveTimer=0;try{if(native?.get(RESERVE_KEY)===null)native?.set(RESERVE_KEY,'0'.repeat(RESERVE_SIZE))}catch{}},1200)}
function nativeSetWithRecovery(key:string,value:string){if(!native)return false;try{native.set(key,value);return true}catch(error){if(!isQuotaExceededError(error))throw error}dropReserve();trimReconstructibleStorage(true);try{native.set(key,value);scheduleReserve();return true}catch(error){if(!isQuotaExceededError(error))throw error;return false}}

function replaceStorageMethod<K extends 'getItem'|'setItem'|'removeItem'>(storage:Storage,name:K,value:Storage[K]){try{(storage as Storage&Record<K,Storage[K]>)[name]=value;if(storage[name]===value)return}catch{}try{Object.defineProperty(storage,name,{configurable:true,writable:true,value})}catch{}}
function ensureNativeStorage(){if(native)return native;if(typeof window==='undefined')return null;try{const storage=window.localStorage;native={storage,get:Storage.prototype.getItem.bind(storage),set:Storage.prototype.setItem.bind(storage),remove:Storage.prototype.removeItem.bind(storage),key:Storage.prototype.key.bind(storage)};return native}catch{return null}}

/** Durable values use the mirrored fallback as authority. This is essential when a quota failure leaves an older native localStorage value behind. */
export function readDurableStorageValue(key:string){const store=ensureNativeStorage();if(isMainModuleViewStateKey(key)){try{return store?.get(key)??null}catch{return null}}if(isDurableStorageKey(key)&&fallback.has(key))return fallback.get(key)??null;try{return store?.get(key)??null}catch{return fallback.get(key)??null}}
export function writeDurableStorageValue(key:string,value:string){if(!favoriteStorageCanMutate()&&FAVORITE_STORAGE_KEYS.some(favoriteKey=>favoriteKey===key))return false;const text=String(value),store=ensureNativeStorage();if(!isDurableStorageKey(key)){try{store?.set(key,text);return true}catch{return false}}let committed=false;try{committed=store?nativeSetWithRecovery(key,text):false}catch{}fallback.set(key,text);queueRecord(key,{value:text,updatedAt:Date.now(),nativeCommitted:committed});return true}

/** The existing favorite group is mirrored in one IndexedDB transaction. Never advance the native companion revision over a partially written snapshot. */
export const FAVORITE_STORAGE_CHANGED_EVENT='mid:favorite-storage-changed';
/** Internal readback signal, not a local-change/sync dirty event. */
export const FAVORITE_STORAGE_SNAPSHOT_EVENT='mid:favorite-storage-snapshot';
export function pendingStorageSafetyHydration(){return hydrated?null:initializationPromise}
export function pendingFavoriteRecovery(){return persistentRestorePromise??pendingStorageSafetyHydration()}
export function favoriteStorageCanMutate(){return favoriteMirrorReadVerified!==false}
/** Bind the already-started local backup recovery to the same favorite readiness barrier. */
export function trackPersistentStateRestore(promise:Promise<boolean>){persistentRestorePromise=promise;const finish=()=>{if(persistentRestorePromise!==promise)return;persistentRestorePromise=null;if(typeof window!=='undefined')window.dispatchEvent(new Event(FAVORITE_STORAGE_SNAPSHOT_EVENT))};void promise.then(finish,finish);return promise}
export const FAVORITE_STORAGE_STATUS_EVENT='mid:favorite-storage-status';
export const FAVORITE_STORAGE_KEYS=[FAVORITES_STORAGE_KEY,FAVORITES_SHADOW_KEY,FAVORITES_TOMBSTONES_KEY,FAVORITES_ORDER_KEY,FAVORITES_UPDATED_AT_KEY] as const;
export function writeFavoriteStorageSnapshot(values:{serialized:string;tombstones:string;order:string;revision:string}){
 if(!favoriteStorageCanMutate())return{nativeCommitted:false,durable:Promise.resolve(false)};
 const store=ensureNativeStorage(),now=Date.now(),records=new Map<string,DurableRecord>();
 const entries=[[FAVORITES_STORAGE_KEY,values.serialized],[FAVORITES_SHADOW_KEY,values.serialized],[FAVORITES_TOMBSTONES_KEY,values.tombstones],[FAVORITES_ORDER_KEY,values.order],[FAVORITES_UPDATED_AT_KEY,values.revision]] as const;
 let nativeCommitted=true;
 for(const [key,value] of entries){let committed=false;try{if(store&&(key!==FAVORITES_UPDATED_AT_KEY||nativeCommitted))committed=store.get(key)===value||nativeSetWithRecovery(key,value)}catch{}nativeCommitted=nativeCommitted&&committed;fallback.set(key,value);records.set(key,{value,updatedAt:now,nativeCommitted:committed})}
 const previous=FAVORITE_STORAGE_KEYS.map(key=>mirrorQueue.get(key)).filter((p):p is Promise<void>=>Boolean(p));
 const durable=Promise.allSettled(previous).then(()=>favoriteMirrorReadVerified===false?false:putRecords(records));const queued=durable.then(()=>undefined);
 for(const key of FAVORITE_STORAGE_KEYS)mirrorQueue.set(key,queued);
 void queued.finally(()=>{for(const key of FAVORITE_STORAGE_KEYS)if(mirrorQueue.get(key)===queued)mirrorQueue.delete(key)});
 if(typeof window!=='undefined')window.dispatchEvent(new Event(FAVORITE_STORAGE_SNAPSHOT_EVENT));
 return{nativeCommitted,durable};
}

export function removeDurableStorageValue(key:string){if(!favoriteStorageCanMutate()&&FAVORITE_STORAGE_KEYS.some(favoriteKey=>favoriteKey===key))return false;const store=ensureNativeStorage();try{store?.remove(key)}catch{}if(isDurableStorageKey(key)){fallback.delete(key);queueDelete(key)}return true}

function installBridge(){if(installed||!native)return;installed=true;const storage=native.storage,getItem=((key:string)=>isMainModuleViewStateKey(key)?native?.get(key)??null:isDurableStorageKey(key)&&fallback.has(key)?fallback.get(key)??null:native?.get(key)??fallback.get(key)??null) as typeof storage.getItem,setItem=((key:string,value:string)=>{if(isDurableStorageKey(key)){writeDurableStorageValue(key,value);return}const text=String(value),committed=nativeSetWithRecovery(key,text);if(!committed)return}) as typeof storage.setItem,removeItem=((key:string)=>{if(isDurableStorageKey(key)){removeDurableStorageValue(key);return}try{native?.remove(key)}catch{}}) as typeof storage.removeItem;replaceStorageMethod(storage,'getItem',getItem);replaceStorageMethod(storage,'setItem',setItem);replaceStorageMethod(storage,'removeItem',removeItem);window.addEventListener('storage',event=>{const key=event.key;if(!key||!isDurableStorageKey(key))return;if(event.newValue===null){fallback.delete(key);queueDelete(key);return}fallback.set(key,event.newValue);queueRecord(key,{value:event.newValue,updatedAt:Date.now(),nativeCommitted:true})})}

/** Initializes quota recovery before React and the persistence/device-sync bridges start. */
async function hydrateStorageSafety(){const store=ensureNativeStorage();if(store){try{trimReconstructibleStorage(false);dropReserve()}catch{}}let result=await readRecords();if(!result.complete)result=await readRecords();favoriteMirrorReadVerified=result.complete;const records=result.records;const get=(key:string)=>{try{return store?.get(key)??null}catch{return null}};for(const[key,record]of records){if(isMainModuleViewStateKey(key)){queueDelete(key);continue}if(!isDurableStorageKey(key)||(FAVORITE_STORAGE_KEYS.some(favoriteKey=>favoriteKey===key)&&fallback.has(key)))continue;const local=get(key),localRevision=durableSemanticRevision(key,local,get),mirroredRevision=mirrorRevision(key,record,records),localWins=local!==null&&(localRevision>mirroredRevision||(localRevision===mirroredRevision&&record.nativeCommitted!==false));if(localWins){fallback.set(key,local!);queueRecord(key,{value:local!,updatedAt:localRevision||Date.now(),nativeCommitted:true});continue}fallback.set(key,record.value);if(local!==record.value||record.nativeCommitted===false){let committed=false;try{committed=Boolean(store&&nativeSetWithRecovery(key,record.value))}catch{}if(committed)queueRecord(key,{...record,nativeCommitted:true,updatedAt:Date.now()})}}if(store)for(let index=0;index<store.storage.length;index++){const key=store.key(index);if(!key||!isDurableStorageKey(key)||records.has(key)||(FAVORITE_STORAGE_KEYS.some(favoriteKey=>favoriteKey===key)&&fallback.has(key)))continue;const value=store.get(key);if(value===null)continue;fallback.set(key,value);queueRecord(key,{value,updatedAt:durableSemanticRevision(key,value,other=>store.get(other))||Date.now(),nativeCommitted:true})}installBridge();scheduleReserve();hydrated=true;if(typeof window!=='undefined')window.dispatchEvent(new Event(FAVORITE_STORAGE_SNAPSHOT_EVENT));return Boolean(store||records.size)}

export function initializeStorageSafety(){if(hydrated){try{trimReconstructibleStorage(false);scheduleReserve()}catch{}return Promise.resolve(Boolean(native||fallback.size))}if(initializationPromise)return initializationPromise;initializationPromise=hydrateStorageSafety().finally(()=>{initializationPromise=null});return initializationPromise}
