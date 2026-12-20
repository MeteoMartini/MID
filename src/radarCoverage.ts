import type {RadarNowcast,RadarNowcastFrame} from './weather';
import {parseMidAbsoluteSourceTime} from './sourceTimeIntegrityEvidence';

const finiteNonnegative=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=0;
/** A runtime null/NaN is not a measured dry value. Legacy omitted amountMm may still use the documented rate estimate. */
export function radarFrameAvailable(frame:RadarNowcastFrame){
 const end=parseMidAbsoluteSourceTime(frame.time);
 return end!==null&&frame.dataAvailable!==false&&frame.hitClass!=='missing'&&finiteNonnegative(frame.rate)&&
  (frame.amountMm===undefined||finiteNonnegative(frame.amountMm))&&
  (frame.intervalStartAt===undefined||parseMidAbsoluteSourceTime(frame.intervalStartAt)===end-300000)&&
  (frame.intervalEndAt===undefined||parseMidAbsoluteSourceTime(frame.intervalEndAt)===end);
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
/** Native end-stamped slots for exactly (end - duration, end]; no nearest-slot filling.
 * Partial positive evidence remains useful, but cannot prove a full amount or dryness.
 * The bounded three-hour window follows the existing operational fusion horizon. */
export function radarIntervalEvidence(radar:RadarNowcast,end:number,minutes:number){
 const span=minutes*60000,expectedSlots=span/300000,start=end-span;
 const empty={complete:false,frames:[] as RadarNowcastFrame[],expectedSlots:0};
 if(!Number.isSafeInteger(end)||!Number.isSafeInteger(span)||span<=0||!Number.isInteger(expectedSlots)||expectedSlots>36)return empty;
 const origin=parseMidAbsoluteSourceTime(radar.observedAt);
 if(origin===null)return{...empty,expectedSlots};
 const byTime=radarEvidenceByTime(radar.nowcastSeries??[],origin),frames:RadarNowcastFrame[]=[];
 for(const [epoch,frame]of byTime)if(frame&&epoch>start&&epoch<=end)frames.push(frame);
 frames.sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
 let complete=(start-origin)%300000===0;
 for(let slot=1;slot<=expectedSlots&&complete;slot++)if(!byTime.get(start+slot*300000))complete=false;
 return{complete,frames,expectedSlots};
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
