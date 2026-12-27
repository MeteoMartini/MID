import {createForecastFusionRefresh} from './forecastFusionRefresh';

const REFRESH_MS=300_000,FIRST_RETRY_MS=5_000,MAX_CONFIRMED_AGE_MS=360_000;

/**
 * Keep official warnings current while the app stays open in the foreground.
 * A short outage keeps the last confirmed state; an old confirmation is never
 * presented as current, so the status then becomes unavailable.
 */
export function createOfficialWarningRefresh<T>(options:{
 load:(signal:AbortSignal)=>Promise<T>;
 apply:(value:T)=>void;
 fail:(message:string)=>void;
 confirmed:boolean;
 available:()=>boolean;
 now:()=>number;
 setTimer:(callback:()=>void,delay:number)=>number;
 clearTimer:(id:number)=>void;
}){
 let confirmedAt=options.confirmed?options.now():Number.NEGATIVE_INFINITY,dueAt=options.now()+(options.confirmed?REFRESH_MS:FIRST_RETRY_MS);
 // Freshness must expire independently of network availability or completion of
 // an in-flight request. Otherwise a disconnected foreground can retain an
 // old all-clear forever after the retry loop stops scheduling.
 let expiryTimer:number|undefined,expired=false,lastFailure:string|undefined;
 const clearExpiry=()=>{if(expiryTimer!==undefined)options.clearTimer(expiryTimer);expiryTimer=undefined};
 const checkExpiry=()=>{
  clearExpiry();
  if(!Number.isFinite(confirmedAt)||expired)return;
  const age=options.now()-confirmedAt;
  if(!Number.isFinite(age)||age<0||age>=MAX_CONFIRMED_AGE_MS){
   expired=true;
   options.fail(lastFailure??'Amtliche Warnlage nicht mehr aktuell bestätigt.');
   return;
  }
  expiryTimer=options.setTimer(checkExpiry,MAX_CONFIRMED_AGE_MS-age);
 };
 const loop=createForecastFusionRefresh<T>({
  load:async signal=>{
   try{return await options.load(signal)}
   catch(error){
    if(!signal.aborted){
     lastFailure=error instanceof Error?error.message:'Amtliche Warnungen konnten nicht geladen werden.';
     if(!Number.isFinite(confirmedAt))options.fail(lastFailure);else checkExpiry();
    }
    throw error;
   }
  },
  apply:value=>{confirmedAt=options.now();expired=false;lastFailure=undefined;options.apply(value);checkExpiry()},
  available:options.available,
  setTimer:(callback,delay)=>{dueAt=options.now()+delay;return options.setTimer(callback,delay)},
  clearTimer:options.clearTimer,
 });
 return{resume(){checkExpiry();loop.resume(Math.max(140,dueAt-options.now()))},pause:loop.pause,stop(){loop.stop();expired=true;clearExpiry()}};
}
