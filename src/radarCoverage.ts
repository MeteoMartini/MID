import type {RadarNowcast,RadarNowcastFrame} from './weather';

const finiteNonnegative=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=0;
/** Numeric admission shared by radar sources; cadence remains source-specific. */
export function radarFrameNumericAvailable(frame:RadarNowcastFrame){
 return frame.dataAvailable!==false&&frame.hitClass!=='missing'&&finiteNonnegative(frame.rate)&&
  (frame.amountMm===undefined||finiteNonnegative(frame.amountMm));
}
/** A runtime null/NaN is not a measured dry value. Legacy omitted amountMm may still use the documented rate estimate. */
export function radarFrameAvailable(frame:RadarNowcastFrame){
 const end=Date.parse(frame.time);
 return Number.isFinite(end)&&radarFrameNumericAvailable(frame)&&
  (frame.intervalStartAt===undefined||Date.parse(frame.intervalStartAt)===end-300000)&&
  (frame.intervalEndAt===undefined||Date.parse(frame.intervalEndAt)===end);
}
/** End-stamped evidence shared by totals, chart and scenario calculation; contradictory slots stay unavailable. */
export function radarEvidenceByTime(frames:RadarNowcastFrame[],anchor?:number){
 const byTime=new Map<number,RadarNowcastFrame|null>();
 for(const frame of frames){
  const epoch=Date.parse(frame.time);
  if(!Number.isFinite(epoch))continue;
  // Only original five-minute slots relative to the evidenced observation origin are admitted.
  if(anchor!==undefined&&Number.isFinite(anchor)&&(epoch-anchor)%300000!==0)continue;
  const phaseValid=anchor===undefined||!Number.isFinite(anchor)||frame.future===(epoch>anchor);
  const previous=byTime.get(epoch);
  if(previous===undefined){byTime.set(epoch,phaseValid&&radarFrameAvailable(frame)?frame:null);continue}
  // Identical evidence counts once. Conflicting or unavailable evidence leaves the slot unverified.
  if(!phaseValid||!previous||!radarFrameAvailable(previous)||!radarFrameAvailable(frame)||
   previous.future!==frame.future||previous.rate!==frame.rate||previous.amountMm!==frame.amountMm||
   previous.intervalStartAt!==frame.intervalStartAt||previous.intervalEndAt!==frame.intervalEndAt||
   previous.siteSupport!==frame.siteSupport||previous.hitClass!==frame.hitClass||previous.nearbyRate!==frame.nearbyRate||
   previous.nearestWetKm!==frame.nearestWetKm||previous.amountP25!==frame.amountP25||previous.amountP75!==frame.amountP75||
   previous.hitProbability!==frame.hitProbability||previous.amountSource!==frame.amountSource){
   byTime.set(epoch,null);
  }
 }
 return byTime;
}
export type RadarEvidenceWindow={startEpoch:number;endEpoch:number};
/**
 * Every original DWD RV period overlapping the requested window must exist.
 * Observations may cover its past part; their phase must never stand in for a
 * forecast. Partial edge periods require evidence too, without redistributing
 * their amounts. This is coverage admission, not a probability calibration.
 */
export function dwdRadarWindowEvidence(radar:RadarNowcast,window:RadarEvidenceWindow):RadarNowcastFrame[]|null{
 const origin=Date.parse(radar.observedAt||''),{startEpoch,endEpoch}=window;
 if(radar.source!=='dwd'||radar.coverage===false||!Number.isSafeInteger(origin)||
  !Number.isSafeInteger(startEpoch)||!Number.isSafeInteger(endEpoch)||endEpoch<=startEpoch||endEpoch>origin+120*60000)return null;
 const byTime=radarEvidenceByTime(radar.nowcastSeries??[],origin),first=Math.floor((startEpoch-origin)/300000)+1,last=Math.ceil((endEpoch-origin)/300000);
 // Bound work by actual evidence, including malformed oversized windows.
 if(last-first+1>byTime.size)return null;
 const frames:RadarNowcastFrame[]=[];
 for(let slot=first;slot<=last;slot++){
  const frame=byTime.get(origin+slot*300000);
  if(!frame)return null;
  frames.push(frame);
 }
 return frames;
}
export function radarForecastCoverage(radar:RadarNowcast,minutes=120){
 const base=Date.parse(radar.observedAt||''),expectedSlots=minutes/5;
 // Preserve the existing numeric partialAmountMm diagnostics shape. No incomplete amount may be displayed as a full forecast.
 if(!Number.isFinite(base)||!Number.isInteger(expectedSlots)||expectedSlots<=0||expectedSlots>24)
  return{complete:false,availableSlots:0,expectedSlots:Number.isFinite(expectedSlots)?expectedSlots:0,
   availableMinutes:0,partialAmountMm:0,startAt:'',endAt:''};
 const byTime=radarEvidenceByTime(radar.nowcastSeries??[],base);
 let availableSlots=0,partialAmountMm=0;
 for(let slot=1;slot<=expectedSlots;slot++){
  const frame=byTime.get(base+slot*300000);
  if(!frame||frame.future!==true||!radarFrameAvailable(frame))continue;
  const amount=frame.amountMm===undefined?frame.rate*5/60:frame.amountMm;
  availableSlots++;partialAmountMm+=amount;
 }
 return{complete:availableSlots===expectedSlots,availableSlots,expectedSlots,availableMinutes:availableSlots*5,
  partialAmountMm:+partialAmountMm.toFixed(3),startAt:new Date(base).toISOString(),endAt:new Date(base+minutes*60000).toISOString()};
}
