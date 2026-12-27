import {createForecastFusionRefresh} from './forecastFusionRefresh';

const REFRESH_MS=300_000,FIRST_RETRY_MS=5_000;
export const OFFICIAL_WARNING_MAX_CONFIRMED_AGE_MS=360_000;
export const OFFICIAL_WARNING_EXPIRED='Amtliche Warnlage nicht mehr aktuell bestätigt.';

/** Only the local transport receipt establishes freshness, never cache access or UI mount time. */
export function officialWarningReceiptCurrent(receivedAt:number|undefined,now:number):receivedAt is number{
 return typeof receivedAt==='number'&&Number.isFinite(receivedAt)&&receivedAt>=0&&Number.isFinite(now)&&now>=receivedAt&&now-receivedAt<OFFICIAL_WARNING_MAX_CONFIRMED_AGE_MS;
}

/** Keep the last confirmed state while the source is temporarily unavailable; expire independently of network. */
export function createOfficialWarningRefresh<T extends {receivedAt:number}>(options:{
 load:(signal:AbortSignal)=>Promise<T>;
 apply:(value:T)=>void;
 fail:(message:string)=>void;
 confirmedAt:number|undefined;
 available:()=>boolean;
 now:()=>number;
 setTimer:(callback:()=>void,delay:number)=>number;
 clearTimer:(id:number)=>void;
}){
 const startedAt=options.now();
 let confirmedAt=options.confirmedAt,dueAt=officialWarningReceiptCurrent(confirmedAt,startedAt)?confirmedAt+REFRESH_MS:startedAt+FIRST_RETRY_MS;
 let expiryTimer:number|undefined,expired=false,lastFailure:string|undefined,scheduleFromReceipt=false;
 const clearExpiry=()=>{if(expiryTimer!==undefined)options.clearTimer(expiryTimer);expiryTimer=undefined};
 const checkExpiry=()=>{
  clearExpiry();
  if(confirmedAt===undefined||expired)return;
  const now=options.now();
  if(!officialWarningReceiptCurrent(confirmedAt,now)){
   expired=true;
   options.fail(lastFailure??OFFICIAL_WARNING_EXPIRED);
   return;
  }
  expiryTimer=options.setTimer(checkExpiry,OFFICIAL_WARNING_MAX_CONFIRMED_AGE_MS-(now-confirmedAt));
 };
 const loop=createForecastFusionRefresh<T>({
  load:async signal=>{
   try{
    const value=await options.load(signal);
    if(!officialWarningReceiptCurrent(value.receivedAt,options.now()))throw new Error(OFFICIAL_WARNING_EXPIRED);
    return value;
   }catch(error){
    if(!signal.aborted){
     lastFailure=error instanceof Error?error.message:'Amtliche Warnungen konnten nicht geladen werden.';
     if(confirmedAt===undefined)options.fail(lastFailure);else checkExpiry();
    }
    throw error;
   }
  },
  apply:value=>{
   confirmedAt=value.receivedAt;expired=false;lastFailure=undefined;
   dueAt=confirmedAt+REFRESH_MS;scheduleFromReceipt=true;
   options.apply(value);checkExpiry();
  },
  available:options.available,
  setTimer:(callback,delay)=>{
   const now=options.now(),wait=scheduleFromReceipt?Math.max(140,dueAt-now):delay;
   scheduleFromReceipt=false;dueAt=now+wait;
   return options.setTimer(callback,wait);
  },
  clearTimer:options.clearTimer,
 });
 return{resume(){checkExpiry();loop.resume(Math.max(140,dueAt-options.now()))},pause:loop.pause,stop(){loop.stop();expired=true;clearExpiry()}};
}
