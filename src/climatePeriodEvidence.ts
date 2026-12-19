import type {TravelClimateDataset,TravelClimateDay} from './travelPlanner';
import {travelFieldValue,type TravelFieldRule,type TravelFieldCoverage} from './travelPeriodIntegrity';

/** Synthetic 1991–2020 calendar-day climatology, not an observed monthly WMO normal.
 * A leap-day contributes 8/30 of a day. Missing keys retain their expected weight.
 * Daily reference-year admission is distinct from period coverage.
 */
const MONTH_LENGTHS=[31,29,31,30,31,30,31,31,30,31,30,31] as const;
const FIELDS={
 maxMean:['max','finite'],minMean:['min','finite'],meanMean:['pairedMean','finite'],
 precipitationMean:['precipitation','nonnegative'],wetProbability:['precipitation','percentage'],
 snowProbability:['snowfall','percentage'],windMean:['windMean','nonnegative'],
 gustMaxMean:['gust','nonnegative'],gustRecordMax:['gust','nonnegative'],
 windDirection:['windDirection','nonnegative'],cloudMean:['cloud','percentage']
} as const satisfies Record<string,readonly [string,TravelFieldRule]>;
export type ClimateField=keyof typeof FIELDS;
export type ClimateCalendarDay={key:string;weight:number}&Record<ClimateField,number>;
export type ClimateMetric=TravelFieldCoverage&{sum:number;mean:number;maximum:number;partialSum:number;complete:boolean};

function admitted(day:TravelClimateDay|undefined,field:ClimateField,key:string):number{
 if(!day||day.key!==key)return NaN;
 const expected=key==='02-29'?8:30,minimum=Math.ceil(expected*.8),r=day.referenceCoverage;
 const [reference,rule]=FIELDS[field],n=r?.valid?.[reference];
 if(!r||r.expectedYears!==expected||r.minimumYears!==minimum||!Number.isInteger(r.duplicateYears)||r.duplicateYears<0||r.duplicateYears>expected||typeof n!=='number'||!Number.isInteger(n)||n<minimum||n>expected-r.duplicateYears)return NaN;
 const value=travelFieldValue(day[field],rule);
 return field==='windDirection'&&value>360?NaN:value;
}
export function climateCalendarDays(dataset:TravelClimateDataset,month:number):ClimateCalendarDay[]{
 if(!Number.isInteger(month)||month<1||month>12)return [];
 return Array.from({length:MONTH_LENGTHS[month-1]},(_,index)=>{
  const key=String(month).padStart(2,'0')+'-'+String(index+1).padStart(2,'0');
  const day=dataset.days[key];
  const values=Object.fromEntries((Object.keys(FIELDS) as ClimateField[]).map(field=>[field,admitted(day,field,key)])) as Record<ClimateField,number>;
  return {key,weight:key==='02-29'?8/30:1,...values};
 });
}
export function climateMetric(days:readonly ClimateCalendarDay[],field:ClimateField):ClimateMetric{
 let valid=0,weight=0,sum=0,maximum=-Infinity;
 for(const day of days){
  const value=travelFieldValue(day[field],FIELDS[field][1]);
  if(!Number.isFinite(value)||!Number.isFinite(day.weight)||day.weight<=0)continue;
  valid++;weight+=day.weight;sum+=value*day.weight;maximum=Math.max(maximum,value);
 }
 const total=days.length,complete=total>0&&valid===total&&Number.isFinite(sum)&&Number.isFinite(weight)&&weight>0;
 return {valid,total,complete,sum:complete?sum:NaN,mean:complete?sum/weight:NaN,maximum:valid?maximum:NaN,partialSum:valid&&Number.isFinite(sum)?sum:NaN};
}
export function summarizeClimateDays(days:readonly ClimateCalendarDay[]){
 const max=climateMetric(days,'maxMean'),min=climateMetric(days,'minMean'),mean=climateMetric(days,'meanMean'),rain=climateMetric(days,'precipitationMean'),wet=climateMetric(days,'wetProbability'),snow=climateMetric(days,'snowProbability'),wind=climateMetric(days,'windMean'),gust=climateMetric(days,'gustMaxMean'),record=climateMetric(days,'gustRecordMax'),cloud=climateMetric(days,'cloudMean');
 return {max:max.mean,min:min.mean,mean:mean.mean,precipitation:rain.sum,wetDays:wet.sum/100,snowDays:snow.sum/100,wind:wind.mean,gustMean:gust.mean,gustRecord:record.maximum,cloud:cloud.mean,partialPrecipitation:rain.partialSum,
  coverage:{max,min,mean,rain,wet,snow,wind,gust,record,cloud}};
}
export type ClimateMonthRow=ReturnType<typeof summarizeClimateDays>&{month:number;days:ClimateCalendarDay[]};
export function aggregateClimateMonths(dataset:TravelClimateDataset):ClimateMonthRow[]{
 return Array.from({length:12},(_,i)=>{const month=i+1,days=climateCalendarDays(dataset,month);return{month,days,...summarizeClimateDays(days)};});
}
/** Keep x positions; break the line at missing or unrepresentable coordinates. */
export function climateTemperatureGeometry(values:readonly number[],min:number,max:number){
 const range=Math.max(1,max-min),points=values.map((value,index)=>{
  if(!Number.isFinite(value)||!Number.isFinite(range))return null;
  const x=40+index*650/11,y=18+(max-value)/range*132;
  return Number.isFinite(y)?{x,y}:null;
 });
 let open=false,path='';
 const isolated:{x:number;y:number}[]=[];
 for(let i=0;i<points.length;i++){
  const p=points[i];if(!p){open=false;continue;}
  path+=(open?'L':'M')+' '+p.x+' '+p.y+' ';open=true;
  if(!points[i-1]&&!points[i+1])isolated.push(p);
 }
 return {path:path.trim(),isolated};
}
export function climateRainScale(values:readonly number[]):number{
 let max=0,valid=false;for(const value of values)if(Number.isFinite(value)&&value>=0){max=Math.max(max,value);valid=true;}return valid?max:NaN;
}
export function climateRainHeight(value:number,scale:number):number{
 if(!Number.isFinite(value)||value<0||!Number.isFinite(scale)||scale<0||value>scale)return NaN;
 return scale===0?0:46*(value/scale);
}
