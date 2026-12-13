export type ExtremeProbabilityLevels=[number,number,number,number];

export const EXTREME_PROBABILITY_KINDS=['thunderstorm','rain','wind','snow','ice'] as const;

/** A complete exceedance field includes four explicit, finite, monotone values.
 * Zero is evidence; a missing, coerced or repaired value is not. */
export function isCompleteExtremeProbabilityLevels(value:unknown):value is ExtremeProbabilityLevels{
 if(!Array.isArray(value)||value.length!==4)return false;
 for(let index=0;index<4;index++){
  if(!Object.hasOwn(value,index)||typeof value[index]!=='number'||!Number.isFinite(value[index])||value[index]<0||value[index]>100||index>0&&value[index]>value[index-1])return false;
 }
 return true;
}
