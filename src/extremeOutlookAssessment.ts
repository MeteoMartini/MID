import type {ExtremeHazardId,ExtremeHazardKind,ExtremeWeatherOutlook} from './extremeWeatherOutlook';

/**
 * One grid traversal for the read-only extreme-outlook status. Coverage is
 * independent of the number of above-threshold signals: a real zero is
 * available evidence, while an absent probability field is not an all-clear.
 * This deliberately preserves the existing 65% extended-product admission
 * threshold and never changes the modeled hazard/contour calculation.
 */
/** A present but invalid 4-level field is missing evidence, never an all-clear. */
function completeProbabilityLevels(value:unknown):boolean{
 return Array.isArray(value)&&value.length===4&&[0,1,2,3].every(index=>Object.hasOwn(value,index)&&typeof value[index]==='number'&&Number.isFinite(value[index])&&value[index]>=0&&value[index]<=100)&&[1,2,3].every(index=>value[index]<=value[index-1]);
}

/** Missing coverage metadata is unknown, never an assumed 100%. */
export function extremeOutlookCoveragePercent(value:unknown):number|null{
 return typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100?value:null;
}

const SHORT_KINDS:readonly ExtremeHazardKind[]=['thunderstorm','rain','wind','snow','ice'];
const EXTENDED_KINDS:readonly ExtremeHazardKind[]=['rain','wind','snow'];

export function assessExtremeOutlookPeriod(
 data:ExtremeWeatherOutlook,
 periodId:string,
 hazard:ExtremeHazardId,
 range:'short'|'extended',
){
 let visibleCount=0,assessedCells=0;
 const extended=range==='extended',expectedKinds=extended?EXTENDED_KINDS:SHORT_KINDS;
 const selectedKinds=expectedKinds.filter(kind=>hazard==='overall'||kind===hazard);
 const signalMinimum=hazard==='overall'?data.thresholds.probability.overviewMin:data.thresholds.probability.hazardMin;
 const counts:Record<ExtremeHazardKind,number>={thunderstorm:0,rain:0,wind:0,snow:0,ice:0};
 for(const cell of data.cells){
  const period=cell?.periods?.[periodId],fields=period?.probabilityFields;
  let assessed=false,visible=false;
  for(const kind of expectedKinds){
   const levels=fields?.[kind],complete=completeProbabilityLevels(levels);
   if(complete)counts[kind]++;
   if(hazard!=='overall'&&hazard!==kind)continue;
   assessed||=complete;
   // The map also draws complete probability fields without legacy signal
   // metadata. Their actual I1/I4 thresholds must not become a false all-clear.
   if(complete&&levels&&(levels[0]>=signalMinimum||levels[3]>=data.thresholds.probability.extremeExceptionMin))visible=true;
   const signal=period?.hazards?.[kind];
   // Only actual, known I1–I4 signals retain a legacy view without field
   // metadata. Count each cell once if any signal passes the unchanged
   // extremeSignalVisible thresholds: a rare I4 must not hide a visible I2.
   if(!signal||!Number.isInteger(signal.intensity)||signal.intensity<1||signal.intensity>4||typeof signal.probability!=='number'||!Number.isFinite(signal.probability)||signal.probability<0||signal.probability>100)continue;
   if(signal.probability>=signalMinimum||signal.intensity===4&&signal.probability>=data.thresholds.probability.extremeExceptionMin)visible=true;
  }
  if(assessed)assessedCells++;
  if(visible)visibleCount++;
 }
 const validGrid=Number.isInteger(data.grid.pointCount)&&data.grid.pointCount>0;
 const minimum=validGrid?data.grid.pointCount*.65:Number.POSITIVE_INFINITY;
 const unavailableKinds=expectedKinds.filter(kind=>extended?counts[kind]<minimum:counts[kind]===0);
 // Admission and complete coverage are different statements. Unknown grid
 // size cannot prove completeness, but must not hide an actual positive signal.
 const incompleteKinds=selectedKinds.filter(kind=>!validGrid||counts[kind]!==data.grid.pointCount||data.cells.length!==data.grid.pointCount);
 return {
  visibleCount,
  assessedCells,
  assessmentAvailable:extended?(validGrid&&assessedCells>=minimum):(assessedCells>0||visibleCount>0),
  coverageIncomplete:!selectedKinds.length||incompleteKinds.length>0,
  incompleteKinds,
  unavailableKinds,
 };
}
