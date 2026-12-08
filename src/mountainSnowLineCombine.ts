// Demand-loaded after the optional Alpine ensemble has resolved; never inflate MID's eager weather shell.
// Compare model families at their actual UTC valid-time, never by nearest-neighbour time substitution.
import type {MountainSnowLineModel,MountainSnowLineEnsemble,MountainSnowLineEnsemblePoint,MountainSnowLineModelPoint} from './mountainSports';

function snowLineQuantile(values:number[],q:number){if(!values.length)return NaN;const sorted=[...values].sort((a,b)=>a-b),position=(sorted.length-1)*q,lower=Math.floor(position),upper=Math.ceil(position);if(lower===upper)return sorted[lower];const weight=position-lower;return sorted[lower]*(1-weight)+sorted[upper]*weight}
type SnowLineSlot={rows:{model:MountainSnowLineModel;point:MountainSnowLineModelPoint}[];seen:Set<string>;conflict:boolean};
/** Indicative model spreads, not observed member quantiles. Missing bounds remain NaN. */
export function combineSnowLineModels(models:MountainSnowLineModel[]):MountainSnowLineEnsemble|undefined{
 if(!models.length)return undefined;
 const slots=new Map<number,SnowLineSlot>(),points:MountainSnowLineEnsemblePoint[]=[],used=new Set<MountainSnowLineModel>();
 for(const model of models){
  if(typeof model.id!=='string'||!model.id.trim()||typeof model.independenceGroup!=='string'||!model.independenceGroup.trim()||!Number.isSafeInteger(model.members)||model.members<=0||!Array.isArray(model.points))continue;
  for(const point of model.points){
   if(!point||!Number.isSafeInteger(point.epoch)||point.epoch<946684800000||point.epoch>=4102444800000)continue;
   const epoch=point.epoch,slot=slots.get(epoch)??{rows:[],seen:new Set<string>(),conflict:false};
   // A repeated model identity cannot provide a second vote, even if its value is missing.
   if(slot.seen.has(model.id))slot.conflict=true;
   else{
    slot.seen.add(model.id);
    if(typeof point.mean==='number'&&Number.isFinite(point.mean)&&point.mean>=0&&point.mean<=8000)slot.rows.push({model,point});
   }
   slots.set(epoch,slot);
  }
 }
 for(const [epoch,slot] of [...slots].sort((a,b)=>a[0]-b[0])){
  if(slot.conflict||!slot.rows.length)continue;
  const rows=slot.rows,grouped=new Map<string,typeof rows>();
  for(const row of rows){const group=row.model.independenceGroup,current=grouped.get(group)??[];current.push(row);grouped.set(group,current);used.add(row.model)}
  const boundsKnown=(point:MountainSnowLineModelPoint)=>Number.isFinite(point.low)&&Number.isFinite(point.high)&&point.low>=0&&point.high<=8000&&point.low<=point.mean&&point.mean<=point.high;
  const familyRows=[...grouped.values()].map(groupRows=>({mean:snowLineQuantile(groupRows.map(row=>row.point.mean),.5),low:groupRows.every(row=>boundsKnown(row.point))?snowLineQuantile(groupRows.map(row=>row.point.low),.5):Number.NaN,high:groupRows.every(row=>boundsKnown(row.point))?snowLineQuantile(groupRows.map(row=>row.point.high),.5):Number.NaN,members:Math.max(...groupRows.map(row=>row.model.members))})),means=familyRows.map(row=>row.mean),completeBounds=familyRows.every(row=>Number.isFinite(row.low)&&Number.isFinite(row.high)&&row.low<=row.mean&&row.mean<=row.high),pseudo=completeBounds?familyRows.flatMap(row=>[row.low,row.mean,row.high]):[];
  points.push({epoch,time:new Date(epoch).toISOString(),median:snowLineQuantile(means,.5),p25:completeBounds?snowLineQuantile(pseudo,.25):Number.NaN,p75:completeBounds?snowLineQuantile(pseudo,.75):Number.NaN,p10:completeBounds?snowLineQuantile(pseudo,.1):Number.NaN,p90:completeBounds?snowLineQuantile(pseudo,.9):Number.NaN,modelCount:familyRows.length,memberEquivalent:familyRows.reduce((sum,row)=>sum+row.members,0)});
 }
 return points.length?{models:models.filter(model=>used.has(model)),points,source:'DWD-Schneefallgrenzenverfahren aus 850-hPa-Temperatur + Geopotential (2 °C, 0,65 K/100 m) · Open-Meteo Ensemble Mean API · exakt zeitgleiche Modellfamilien gleich gewichtet; native Schneefallhöhe nur Fallback'}:undefined
}
