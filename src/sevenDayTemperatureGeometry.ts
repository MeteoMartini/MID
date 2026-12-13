/** Presentation geometry only. Absolute hourly spacing, no interpolation through missing values. */
export type SevenDayTemperaturePoint={epoch:number;x:number;value:number};
export type SevenDayTemperatureRangePoint={epoch:number;x:number;low:number;high:number};

/** A duplicate epoch is ambiguous, not a last-writer-wins forecast. */
export function indexSevenDayEpochRows<T extends {epoch:number}>(rows:readonly T[]){
 const index=new Map<number,T|null>();
 for(const row of rows)if(Number.isFinite(row.epoch))index.set(row.epoch,index.has(row.epoch)?null:row);
 return index;
}
function sevenDayHourlySegments<T extends {epoch:number;x:number}>(rows:readonly T[],stepMs:number,valid:(row:T)=>boolean){
 const points=Array.from(indexSevenDayEpochRows(rows).values()).filter((row):row is T=>row!==null&&Number.isFinite(row.x)&&valid(row)).sort((a,b)=>a.epoch-b.epoch);
 const segments:T[][]=[];
 for(const point of points){
  const segment=segments.at(-1),previous=segment?.at(-1);
  if(previous&&point.epoch-previous.epoch===stepMs&&point.x>previous.x)segment!.push(point);
  else segments.push([point]);
 }
 return {points,segments};
}
export function sevenDayTemperatureSegments(rows:readonly SevenDayTemperaturePoint[],stepMs:number){
 return sevenDayHourlySegments(rows,stepMs,row=>Number.isFinite(row.value));
}
export function sevenDayTemperatureRangeSegments(rows:readonly SevenDayTemperatureRangePoint[],stepMs:number){
 const {points,segments}=sevenDayHourlySegments(rows,stepMs,row=>Number.isFinite(row.low)&&Number.isFinite(row.high)&&row.low<=row.high);
 return {points,segments,bands:segments.filter(segment=>segment.length>1&&segment.some(row=>row.low<row.high)),markers:segments.flatMap(segment=>segment.length===1?segment:segment.filter(row=>row.low===row.high))};
}
/** An isolated range is vertical; a collapsed range is a diamond, not an invented spread. */
export function sevenDayTemperatureRangeMarker(row:SevenDayTemperatureRangePoint,y:(value:number)=>number){
 if(!Number.isFinite(row.low)||!Number.isFinite(row.high)||row.low>row.high)return '';
 const x=row.x,top=y(row.high),bottom=y(row.low);
 if(![x,top,bottom].every(Number.isFinite)||top>bottom)return '';
 if(row.low===row.high)return `M ${x} ${top-3} L ${x+3} ${top} L ${x} ${top+3} L ${x-3} ${top} Z`;
 return `M ${x} ${top} L ${x} ${bottom}`;
}
type QuantileCoverage={epoch:number;memberCount:number;modelFamilyCount:number};
type WeeklyTemperatureQuantile=QuantileCoverage&{p25:number;p75:number};
type ShortTemperatureQuantile=QuantileCoverage&{temperatureP25:number;temperatureP75:number};
/** Keep weekly precedence and the existing coverage gates; ambiguity is not absence. */
export function sevenDayTemperatureQuantileAt(epoch:number,weekly:ReadonlyMap<number,WeeklyTemperatureQuantile|null>,short:ReadonlyMap<number,ShortTemperatureQuantile|null>){
 const weeklyRow=weekly.get(epoch),shortRow=short.get(epoch);
 const row=weekly.has(epoch)?weeklyRow:shortRow?{epoch:shortRow.epoch,p25:shortRow.temperatureP25,p75:shortRow.temperatureP75,memberCount:shortRow.memberCount,modelFamilyCount:shortRow.modelFamilyCount}:undefined;
 return row&&row.epoch===epoch&&Number.isSafeInteger(row.memberCount)&&row.memberCount>=6&&Number.isSafeInteger(row.modelFamilyCount)&&row.modelFamilyCount>=2&&row.modelFamilyCount<=row.memberCount&&Number.isFinite(row.p25)&&Number.isFinite(row.p75)&&row.p25<=row.p75?{low:row.p25,high:row.p75}:null;
}

/** No axis is rendered for absent or non-representable data. Keep ticks bounded without clipping valid extrema. */
export function sevenDayTemperatureAxis(values:readonly number[]){
 const finite=values.filter(Number.isFinite);
 if(!finite.length)return null;
 const low=Math.min(...finite),high=Math.max(...finite),range=high-low+2.4;
 if(!Number.isFinite(range))return null;
 const step=Math.max(5,Math.ceil(range/50)*5),min=Math.floor((low-1.2)/step)*step,max=Math.ceil((high+1.2)/step)*step,span=max-min;
 if(![min,max,span,step].every(Number.isFinite)||span<=0)return null;
 const count=Math.round(span/step)+1;
 if(count<2||count>15||min>low||max<high)return null;
 return {min,max,span,ticks:Array.from({length:count},(_,i)=>min+i*step)};
}
