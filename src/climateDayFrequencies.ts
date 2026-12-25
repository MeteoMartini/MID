/** Häufigkeiten echter Kalendertage 1991–2020. Mittelwerte je Kalendertag glätten Extreme weg und sind dafür ungeeignet. */
export const CLIMATE_WIND_LIMITS=[5,10,20] as const;
export const CLIMATE_GUST_LIMITS=[10,20,30] as const;
export type ClimateMonthFrequency={cloud:number[];wind:number[];gust:number[]};
export type ClimateDayFrequencies=Record<string,ClimateMonthFrequency>;
const MONTH_DAYS=[930,848,930,900,930,900,930,930,900,930,900,930] as const,CLOUD=5,SECTORS=8,BINS=4;
const zeros=(length:number)=>Array.from({length},()=>0);

export function cloudCoverClassIndex(percent:number){const oktas=Math.round(Math.max(0,Math.min(100,percent))*8/100);return oktas===0?0:oktas<=3?1:oktas<=6?2:oktas===7?3:4}
export function emptyClimateDayFrequencies():ClimateDayFrequencies{return Object.fromEntries(MONTH_DAYS.map((_,index)=>[index+1,{cloud:zeros(CLOUD),wind:zeros(SECTORS*BINS),gust:zeros(SECTORS*BINS)}]))}
function addDirection(target:number[],direction:number,speed:number,limits:readonly number[]){
 if(!Number.isFinite(direction)||direction<0||direction>360||!Number.isFinite(speed)||speed<=0)return;
 const bin=limits.findIndex(limit=>speed<limit);target[Math.round(direction/45)%SECTORS*BINS+(bin<0?BINS-1:bin)]++;
}
/** Ein Tag zählt je Größe nur mit gültigem Wert; Fehlendes wird nicht zu „wolkenlos“ oder „windstill“. */
export function countClimateDay(target:ClimateDayFrequencies,month:number,day:{cloud:number;direction:number;wind:number;gust:number}){
 const row=target[month];if(!row)return;
 if(Number.isFinite(day.cloud))row.cloud[cloudCoverClassIndex(day.cloud)]++;
 addDirection(row.wind,day.direction,day.wind,CLIMATE_WIND_LIMITS);addDirection(row.gust,day.direction,day.gust,CLIMATE_GUST_LIMITS);
}
export function climateDayFrequenciesValid(value:unknown):value is ClimateDayFrequencies{
 if(!value||typeof value!=='object')return false;
 return MONTH_DAYS.every((days,index)=>{const row=(value as ClimateDayFrequencies)[index+1];return Boolean(row)&&([[row.cloud,CLOUD],[row.wind,SECTORS*BINS],[row.gust,SECTORS*BINS]] as const).every(([counts,length])=>Array.isArray(counts)&&counts.length===length&&counts.every(count=>Number.isInteger(count)&&count>=0)&&counts.reduce((sum,count)=>sum+count,0)<=days)});
}
export function selectClimateDayFrequencies(frequencies:ClimateDayFrequencies|undefined,months:readonly number[]){
 const expected=months.reduce((sum,month)=>sum+(MONTH_DAYS[month-1]??0),0),sum=(key:keyof ClimateMonthFrequency,length:number)=>months.reduce((counts,month)=>{const row=frequencies?.[month]?.[key];return row?counts.map((count,index)=>count+row[index]):counts},zeros(length));
 // Wie bei den Mittelwerten: mindestens 80 % je Monat, sonst keine Aussage.
 const complete=(key:keyof ClimateMonthFrequency)=>months.length>0&&months.every(month=>(frequencies?.[month]?.[key]??[]).reduce((total,count)=>total+count,0)>=.8*MONTH_DAYS[month-1]);
 const cloud=sum('cloud',CLOUD),rose=(key:'wind'|'gust')=>{const counts=sum(key,SECTORS*BINS);return{sectors:Array.from({length:SECTORS},(_,sector)=>counts.slice(sector*BINS,(sector+1)*BINS)),total:counts.reduce((total,count)=>total+count,0),expected,complete:complete(key)}};
 return{cloud:{counts:cloud,total:cloud.reduce((total,count)=>total+count,0),expected,complete:complete('cloud')},wind:rose('wind'),gust:rose('gust')};
}
