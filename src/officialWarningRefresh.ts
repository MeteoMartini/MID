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
 const loop=createForecastFusionRefresh<T>({
  load:async signal=>{
   try{return await options.load(signal)}
   catch(error){if(!signal.aborted&&options.now()-confirmedAt>MAX_CONFIRMED_AGE_MS)options.fail(error instanceof Error?error.message:'Amtliche Warnungen konnten nicht geladen werden.');throw error}
  },
  apply:value=>{confirmedAt=options.now();options.apply(value)},
  available:options.available,
  setTimer:(callback,delay)=>{dueAt=options.now()+delay;return options.setTimer(callback,delay)},
  clearTimer:options.clearTimer,
 });
 return{resume(){loop.resume(Math.max(140,dueAt-options.now()))},pause:loop.pause,stop:loop.stop};
}
