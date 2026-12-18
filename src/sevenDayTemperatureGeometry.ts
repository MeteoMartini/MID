/** Presentation geometry only. Absolute hourly spacing, no interpolation through missing values. */
export type SevenDayTemperaturePoint={epoch:number;x:number;value:number};
export function sevenDayTemperatureSegments(rows:readonly SevenDayTemperaturePoint[],stepMs:number){
 const counts=new Map<number,number>();
 for(const row of rows)if(Number.isFinite(row.epoch))counts.set(row.epoch,(counts.get(row.epoch)??0)+1);
 const points=rows.filter(row=>counts.get(row.epoch)===1&&Number.isFinite(row.x)&&Number.isFinite(row.value)).slice().sort((a,b)=>a.epoch-b.epoch);
 const segments:SevenDayTemperaturePoint[][]=[];
 for(const point of points){
  const segment=segments.at(-1),previous=segment?.at(-1);
  if(previous&&point.epoch-previous.epoch===stepMs&&point.x>previous.x)segment!.push(point);
  else segments.push([point]);
 }
 return {points,segments};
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
