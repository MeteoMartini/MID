import {buildExtremeOutlookContours,type ExtremeAreaContour} from './extremeOutlookAreaCanvas';
import {EXTREME_PROBABILITY_KINDS,isCompleteExtremeProbabilityLevels} from './extremeOutlookProbability';
import {EXTREME_INTENSITY_COLORS,extremeProbabilityBand,extremeProbabilityLevelsForCell,extremeSignalForCell,extremeThresholdMetricsForSignal,type ExtremeHazardId,type ExtremeOutlookCell,type ExtremeWeatherOutlook,type ResolvedExtremeSignal} from './extremeWeatherOutlook';

export type ExtremeModelledArea={
 id:string;
 latitude:number;
 longitude:number;
 intensity:ExtremeAreaContour['intensity'];
 probability:number;
 region:string;
 cell:ExtremeOutlookCell;
 signal:ResolvedExtremeSignal;
 contour:ExtremeAreaContour;
};

export type ExtremeOutlookContourSet={contours:ExtremeAreaContour[];hatchContours:ExtremeAreaContour[];areas:ExtremeModelledArea[]};

function expectedOverallKinds(data:ExtremeWeatherOutlook,periodId:string):readonly (typeof EXTREME_PROBABILITY_KINDS)[number][]|null{
 const matches=data.periods?.filter(period=>period.id===periodId)||[];
 if(matches.length!==1)return null;
 const {startHour:start,endHour:end}=matches[0];
 if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end)return null;
 if(start>=0&&end<=48)return EXTREME_PROBABILITY_KINDS;
 if(start>=48&&end<=168)return ['rain','wind','snow'];
 return null;
}

// Share expensive field-contour results between the regional ranking and the map overlay.
// The data object represents one immutable, validated outlook; superseded runs are weakly held.
const contourSetByPayload=new WeakMap<ExtremeWeatherOutlook,Map<string,ExtremeOutlookContourSet>>();

function ringArea(ring:ExtremeAreaContour['rings'][number]){let area=0;for(let index=0;index<ring.length;index++){const point=ring[index],next=ring[(index+1)%ring.length];area+=point.lon*next.lat-next.lon*point.lat}return area/2}
function ringCenter(ring:ExtremeAreaContour['rings'][number]){const area=ringArea(ring);if(Math.abs(area)<1e-9){const count=Math.max(1,ring.length);return{lon:ring.reduce((sum,point)=>sum+point.lon,0)/count,lat:ring.reduce((sum,point)=>sum+point.lat,0)/count}}let lon=0,lat=0;for(let index=0;index<ring.length;index++){const point=ring[index],next=ring[(index+1)%ring.length],cross=point.lon*next.lat-next.lon*point.lat;lon+=(point.lon+next.lon)*cross;lat+=(point.lat+next.lat)*cross}return{lon:lon/(6*area),lat:lat/(6*area)}}
function pointInRing(point:{lon:number;lat:number},ring:ExtremeAreaContour['rings'][number]){let inside=false;for(let index=0,last=ring.length-1;index<ring.length;last=index++){const a=ring[index],b=ring[last],intersects=(a.lat>point.lat)!==(b.lat>point.lat)&&point.lon<(b.lon-a.lon)*(point.lat-a.lat)/((b.lat-a.lat)||1e-9)+a.lon;if(intersects)inside=!inside}return inside}
function contourCenter(contour:ExtremeAreaContour){const outer=[...contour.rings].sort((a,b)=>Math.abs(ringArea(b))-Math.abs(ringArea(a)))[0];return outer?ringCenter(outer):{lon:0,lat:0}}
function contourContains(contour:ExtremeAreaContour,point:{lon:number;lat:number}){return contour.rings.reduce((inside,ring)=>pointInRing(point,ring)?!inside:inside,false)}

function displayContours(contours:ExtremeAreaContour[]){
 const selected:ExtremeAreaContour[]=[];
 for(const contour of [...contours].sort((a,b)=>b.intensity-a.intensity||b.probability-a.probability)){
  const center=contourCenter(contour),overlapsStronger=selected.some(stronger=>stronger.intensity>contour.intensity&&(contourContains(stronger,center)||contourContains(contour,contourCenter(stronger))));
  if(!overlapsStronger)selected.push(contour);
 }
 return selected;
}

function distanceTo(center:{lon:number;lat:number},cell:ExtremeOutlookCell){return(cell.lat-center.lat)**2+((cell.lon-center.lon)*Math.cos(center.lat*Math.PI/180))**2}
function thresholdMetricsForContour(data:ExtremeWeatherOutlook,signal:ResolvedExtremeSignal,intensity:ExtremeAreaContour['intensity'],probability:number){return extremeThresholdMetricsForSignal(data.thresholds,signal,intensity,probability)}
function cellsForContour(data:ExtremeWeatherOutlook,contour:ExtremeAreaContour){
 const center=contourCenter(contour),cells=data.cells.map(cell=>({cell,inside:contourContains(contour,{lon:cell.lon,lat:cell.lat}),distance:distanceTo(center,cell)})),contained=cells.filter(item=>item.inside);
 return{center,cells,spatial:(contained.length?contained:cells).sort((a,b)=>a.distance-b.distance)[0]};
}
function representativeCell(data:ExtremeWeatherOutlook,periodId:string,hazard:ExtremeHazardId,contour:ExtremeAreaContour){
 const levelIndex=contour.intensity-1,{cells,spatial}=cellsForContour(data,contour);
 const fieldCells=cells.map(item=>({...item,levelProbability:extremeProbabilityLevelsForCell(item.cell,periodId,hazard)?.[levelIndex]}));
 const contributing=fieldCells.filter((item):item is typeof item&{levelProbability:number}=>item.inside&&item.levelProbability!==undefined);
 // Metadata must explain this component's field maximum at the displayed level.
 // Never borrow a weaker cell's measurement/window or another component's signal.
 const maximum=contributing.length?Math.max(...contributing.map(item=>item.levelProbability)):null;
 const candidates=fieldCells.filter(item=>maximum!==null&&item.inside&&item.levelProbability===maximum).map(item=>({...item,signal:extremeSignalForCell(item.cell,periodId,hazard,data.thresholds,contour.intensity)})).filter((item):item is typeof item&{signal:ResolvedExtremeSignal;levelProbability:number}=>item.signal!==null&&item.levelProbability!==undefined);
 const contained=candidates.filter(item=>item.inside&&item.levelProbability>0);
 const metric=(contained.length?contained.sort((a,b)=>Number(b.signal?.intensity===contour.intensity)-Number(a.signal?.intensity===contour.intensity)||b.levelProbability-a.levelProbability||a.distance-b.distance):candidates.sort((a,b)=>a.distance-b.distance||Number(b.signal?.intensity===contour.intensity)-Number(a.signal?.intensity===contour.intensity)||b.levelProbability-a.levelProbability))[0];
 return metric&&spatial?{metric,spatial}:null;
}

export function buildExtremeOutlookContourSet(data:ExtremeWeatherOutlook,periodId:string,hazard:ExtremeHazardId):ExtremeOutlookContourSet{
 const key=JSON.stringify([periodId,hazard]),cachedByKey=contourSetByPayload.get(data),cached=cachedByKey?.get(key);
 if(cached)return cached;
 const paintAreas=data.cells.map(cell=>({row:cell.row,col:cell.col,lat:cell.lat,lon:cell.lon,probabilityLevels:extremeProbabilityLevelsForCell(cell,periodId,hazard)}));
 const expectedKinds=hazard==='overall'?expectedOverallKinds(data,periodId):null;
 // Available hazards provide a lower bound for the overall maximum. Only
 // complete local evidence can also establish that this maximum is below 60%.
 // Keep unknown support coordinates so the sampler cannot renormalize them.
 const hatchAreas=hazard==='overall'?paintAreas.map((area,index)=>({...area,probabilityLevels:expectedKinds?.every(kind=>isCompleteExtremeProbabilityLevels(data.cells[index].periods?.[periodId]?.probabilityFields?.[kind]))?area.probabilityLevels:null})):paintAreas;
 const minimumProbability=hazard==='overall'?data.thresholds.probability.overviewMin:data.thresholds.probability.hazardMin;
 const options={minimumProbability,extremeMinimumProbability:data.thresholds.probability.extremeExceptionMin,colors:EXTREME_INTENSITY_COLORS};
 const contours=buildExtremeOutlookContours(paintAreas,data.grid,options),hatchContours=buildExtremeOutlookContours(hatchAreas,data.grid,{...options,maximumProbability:60});
 const areas=displayContours(contours).map(contour=>{
  const center=contourCenter(contour),representative=representativeCell(data,periodId,hazard,contour);
  if(!representative?.metric.signal)return null;
  // The maximum must still have a contained source cell (see representativeCell).
  // Move only the visual anchor when a concave component's centroid lies outside.
  const labelPoint=contourContains(contour,center)?center:{lon:representative.spatial.cell.lon,lat:representative.spatial.cell.lat};
  if(!contourContains(contour,labelPoint))return null;
  const signal={...representative.metric.signal,intensity:contour.intensity,probability:contour.probability,probabilityBand:extremeProbabilityBand(contour.probability),metrics:thresholdMetricsForContour(data,representative.metric.signal,contour.intensity,contour.probability)} as ResolvedExtremeSignal;
  return{id:`${periodId}:${hazard}:I${contour.intensity}:${representative.spatial.cell.id}:${center.lat.toFixed(3)}:${center.lon.toFixed(3)}`,latitude:labelPoint.lat,longitude:labelPoint.lon,intensity:contour.intensity,probability:contour.probability,region:representative.spatial.cell.region,cell:representative.metric.cell,signal,contour};
 }).filter((area):area is ExtremeModelledArea=>Boolean(area)).sort((a,b)=>b.intensity-a.intensity||b.probability-a.probability||a.region.localeCompare(b.region,'de'));
 const result={contours,hatchContours,areas};
 if(cachedByKey)cachedByKey.set(key,result);
 else contourSetByPayload.set(data,new Map([[key,result]]));
 return result;
}

export function strongestModelledRegionAreas(areas:ExtremeModelledArea[],limit=8){
 const regions=new Map<string,ExtremeModelledArea>();
 for(const area of areas){const key=`${area.region}:${area.signal.hazard}:I${area.intensity}`,current=regions.get(key);if(!current||area.probability>current.probability)regions.set(key,area)}
 return[...regions.values()].sort((a,b)=>b.intensity-a.intensity||b.probability-a.probability||a.region.localeCompare(b.region,'de')).slice(0,limit);
}
