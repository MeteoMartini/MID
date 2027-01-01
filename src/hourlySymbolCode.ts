import {weatherCodeRank} from './forecastFusion';

/** The hour whose symbol stands for a group of hours; the earliest one wins between equals. */
export function mostSignificantHour<T>(hours:readonly T[],code:(hour:T)=>number):T{
 return hours.reduce((best,hour)=>weatherCodeRank(code(hour))<weatherCodeRank(code(best))?hour:best);
}
