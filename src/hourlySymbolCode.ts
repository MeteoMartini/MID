/**
 * WMO weather codes by significance, most significant first. The numbers themselves are no ranking:
 * 80 (slight shower) must not hide 66/67 (freezing rain) or 75 (heavy snowfall).
 * Thunderstorm, freezing precipitation, then heavy, moderate and slight precipitation (wintry before liquid), drizzle, fog, cloud.
 */
const SIGNIFICANCE=[99,96,97,95,67,66,57,56,75,86,84,82,65,73,69,81,63,85,71,83,68,80,61,77,55,53,51,48,45,3,2,1,0];
const rank=(code:number)=>{const index=SIGNIFICANCE.indexOf(Math.round(code));return index<0?SIGNIFICANCE.length:index};

/** The hour whose symbol stands for a group of hours; the earliest one wins between equals. */
export function mostSignificantHour<T>(hours:readonly T[],code:(hour:T)=>number):T{
 return hours.reduce((best,hour)=>rank(code(hour))<rank(code(best))?hour:best);
}
