import {parseMidAbsoluteSourceTime} from './sourceTimeIntegrityEvidence';
/**
 * A daily accumulation is only usable when the source supplies authentic,
 * consecutive non-overlapping intervals spanning the EXACT local day in UTC.
 * Independently verify source, instrumentation, unit and observation QC first.
 * No missing interval is ever interpreted as 0 mm. No extreme is capped.
 */
export type TwinPrecipitationInterval = Readonly<{
 startMs:number;
 endMs:number;
 amountMm:number;
 sourceId:string;
}>;
export type TwinPrecipitationDayWindow = Readonly<{
 startMs:number;
 endMs:number;
 sourceId:string;
 maxIntervalMs?:number;
}>;
export type TwinDailyAccumulationEvidence =
 | Readonly<{status:'complete'; totalMm:number; expectedHours:number; intervals:number}>
 | Readonly<{status:'incomplete'|'invalid'; reason:string}>;

/** O(n), no sorting, allocations, I/O or mutation. Input intervals must be chronological. */
export function verifyTwinDailyAccumulation(
 window:TwinPrecipitationDayWindow,
 intervals:readonly TwinPrecipitationInterval[],
):TwinDailyAccumulationEvidence{
 const {startMs,endMs,sourceId,maxIntervalMs}=window;
 if(!Number.isSafeInteger(startMs)||!Number.isSafeInteger(endMs)||endMs<=startMs||
    !sourceId?.trim()||
    (maxIntervalMs!==undefined&&(!Number.isSafeInteger(maxIntervalMs)||maxIntervalMs<=0)))
  return {status:'invalid',reason:'invalid-day-window'};
 if(!intervals.length)return {status:'incomplete',reason:'no-observed-intervals'};
 let cursor=startMs,total=0;
 for(const interval of intervals){
  if(!Number.isSafeInteger(interval.startMs)||!Number.isSafeInteger(interval.endMs)||
     interval.endMs<=interval.startMs||interval.sourceId!==sourceId||
     typeof interval.amountMm!=='number'||!Number.isFinite(interval.amountMm)||interval.amountMm<0)
   return {status:'invalid',reason:'invalid-observation-or-provenance'};
  if(interval.startMs!==cursor)
   return {status:interval.startMs<cursor?'invalid':'incomplete',reason:interval.startMs<cursor?'overlapping-intervals':'missing-period'};
  if(interval.endMs>endMs||maxIntervalMs!==undefined&&interval.endMs-interval.startMs>maxIntervalMs)
   return {status:'invalid',reason:'outside-period-or-oversize-interval'};
  total+=interval.amountMm;
  if(!Number.isFinite(total))return {status:'invalid',reason:'nonfinite-total'};
  cursor=interval.endMs;
 }
 if(cursor!==endMs)return {status:'incomplete',reason:'missing-period'};
 return {status:'complete',totalMm:total,expectedHours:(endMs-startMs)/3600000,intervals:intervals.length};
}

/** A provider adapter must establish native source identity, actual interval bounds and mm units before supplying this. */
export type TwinNativePrecipitationPeriod=Readonly<{
 sourceId:string; startAt:string; endAt:string; unit:'mm'; provenance:'provider-native';
}>;
export type TwinDailyRainProof=Readonly<{
 schema:'mid-native-daily-rain.v1'; sourceId:string; timezone:string;
 startMs:number; endMs:number; totalMm:number; intervals:number;
}>;

export function parseTwinNativePrecipitationInterval(
 period:unknown, amount:unknown, sourceId:string, nowMs:number,
):TwinPrecipitationInterval|null{
 if(!period||typeof period!=='object'||Array.isArray(period)||!sourceId.trim()||!Number.isSafeInteger(nowMs))return null;
 const row=period as Partial<TwinNativePrecipitationPeriod>;
 if(row.sourceId!==sourceId||row.unit!=='mm'||row.provenance!=='provider-native'||
    typeof amount!=='number'||!Number.isFinite(amount)||amount<0)return null;
 const startMs=parseMidAbsoluteSourceTime(row.startAt),endMs=parseMidAbsoluteSourceTime(row.endAt);
 if(startMs===null||endMs===null||endMs<=startMs||endMs>nowMs)return null;
 return {startMs,endMs,amountMm:amount,sourceId};
}

/** This is structural local-archive evidence, not cryptographic or independent provider authentication. */
export function hasTwinDailyRainProof(
 proof:unknown, amount:unknown, sourceIds:readonly string[], window:{startMs:number;endMs:number;timezone:string},
):boolean{
 if(!proof||typeof proof!=='object'||Array.isArray(proof)||typeof amount!=='number'||!Number.isFinite(amount)||amount<0)return false;
 const p=proof as Partial<TwinDailyRainProof>;
 return p.schema==='mid-native-daily-rain.v1'&&typeof p.sourceId==='string'&&p.sourceId.trim().length>0&&
  sourceIds.includes(p.sourceId)&&p.timezone===window.timezone&&window.timezone.length>0&&
  Number.isSafeInteger(window.startMs)&&Number.isSafeInteger(window.endMs)&&window.endMs>window.startMs&&
  p.startMs===window.startMs&&p.endMs===window.endMs&&p.totalMm===amount&&
  typeof p.intervals==='number'&&Number.isSafeInteger(p.intervals)&&p.intervals>0;
}
