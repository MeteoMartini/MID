export type RadarBarScenario='observed'|'low'|'medium'|'high'|'unknown';
/** hitProbability is the uncalibrated member hit fraction, not a validated probability forecast.
 * Never fill absent uncertainty data with 0 or 100. Observed frames have no forecast uncertainty. */
export function radarBarScenario(future:boolean,hitProbability:number|undefined):RadarBarScenario{
 if(!future)return 'observed';
 if(hitProbability===undefined||!Number.isFinite(hitProbability)||hitProbability<0||hitProbability>100)return 'unknown';
 return hitProbability<35?'low':hitProbability<70?'medium':'high';
}
