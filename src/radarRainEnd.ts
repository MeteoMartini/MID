import type {RadarNowcast} from './weather';
import {parseMidAbsoluteSourceTime} from './sourceTimeIntegrityEvidence';
import {radarEvidenceByTime,radarForecastCoverage} from './radarCoverage';

const MINUTE=60000;
export type RadarWindow={startEpoch:number;endEpoch:number};
const usable=(radar:RadarNowcast|null|undefined):radar is RadarNowcast=>Boolean(radar&&radar.source!=='model'&&radar.coverage!==false);
const threshold=(value:unknown,fallback:number)=>{const parsed=Number(value);return Number.isFinite(parsed)&&parsed>0?parsed:fallback};
const siteThreshold=(radar:RadarNowcast)=>threshold(radar.siteEchoThreshold,.05);

/**
 * Rest of the running model window from the radar observation onwards. Rain that already fell
 * earlier in the clock hour must not keep the "now" statement wet once the radar is dry.
 */
export function radarDryRemainder(radar:RadarNowcast,window:RadarWindow|undefined):RadarWindow|null{
 const observed=parseMidAbsoluteSourceTime(radar.observedAt);
 return window&&observed!==null&&observed>window.startEpoch&&observed<window.endEpoch?{startEpoch:observed,endEpoch:window.endEpoch}:null;
}

/** Empty unless echoes ended within the past hour and the complete two-hour nowcast is dry. */
export function radarRainEndedText(radar:RadarNowcast,clock:(epoch:number)=>string){
 const observed=parseMidAbsoluteSourceTime(radar.observedAt),coverage=radarForecastCoverage(radar);
 if(observed===null||!coverage.complete)return'';
 let lastWet=-Infinity;
 for(const [epoch,frame] of radarEvidenceByTime(radar.nowcastSeries??[],observed)){
  if(!frame||frame.rate<siteThreshold(radar))continue;
  if(epoch>=observed)return'';
  if(epoch>=observed-60*MINUTE)lastWet=Math.max(lastWet,epoch);
 }
 return Number.isFinite(lastWet)?`Niederschlag am Standort laut Radar seit ${clock(lastWet)} Uhr beendet; bis ${clock(observed+120*MINUTE)} Uhr kein weiterer erkennbar.`:'';
}

/**
 * The strip covers −60…+120 min. It appears when that window holds an echo, or when the
 * forecast expects rain: then the dry radar is exactly the information that explains the conflict.
 */
export function radarChartRelevant(radar:RadarNowcast|null|undefined,probability:number|null,now=Date.now()):radar is RadarNowcast{
 if(!usable(radar))return false;
 const site=siteThreshold(radar),nearby=threshold(radar.nearbyEchoThreshold,.18),frames=radar.nowcastSeries??[];
 if(Number(radar.currentRate)>=site||(radar.siteIntervals?.length??0)>0)return true;
 const observed=parseMidAbsoluteSourceTime(radar.observedAt);
 if(observed===null||now-observed>35*MINUTE||observed-now>10*MINUTE)return false;
 const shown=[...radarEvidenceByTime(frames,observed)].flatMap(([epoch,frame])=>frame&&epoch>=observed-60*MINUTE&&epoch<=observed+120*MINUTE?[frame]:[]);
 if(shown.some(frame=>frame.rate>=site||Number(frame.nearbyRate)>=nearby))return true;
 return shown.length>0&&probability!==null&&probability>=30;
}
