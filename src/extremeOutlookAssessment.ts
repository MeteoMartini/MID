import {completeExtremeProbabilityLevels,extremeSignalVisible,type ExtremeHazardId,type ExtremeHazardKind,type ExtremeWeatherOutlook} from './extremeWeatherOutlook';

/** Missing coverage metadata is unknown, never an assumed 100%. */
export function extremeOutlookCoveragePercent(value:unknown):number|null{
 return typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100?value:null;
}

const SHORT_KINDS:readonly ExtremeHazardKind[]=['thunderstorm','rain','wind','snow','ice'];
const EXTENDED_KINDS:readonly ExtremeHazardKind[]=['rain','wind','snow'];

/**
 * One grid traversal for the read-only extreme-outlook status. Coverage is
 * independent of the number of above-threshold signals: a real zero is
 * available evidence, while an absent probability field is not an all-clear.
 * This deliberately preserves the existing 65% extended-product admission
 * threshold and never changes the modeled hazard/contour calculation.
 */
export function assessExtremeOutlookPeriod(
 data:ExtremeWeatherOutlook,
 periodId:string,
 hazard:ExtremeHazardId,
 range:'short'|'extended',
){
 let visibleCount=0,assessedCells=0;
 const extended=range==='extended',expectedKinds=extended?EXTENDED_KINDS:SHORT_KINDS;
 const selectedKinds=expectedKinds.filter(kind=>hazard==='overall'||kind===hazard);
 const counts:Record<ExtremeHazardKind,number>={thunderstorm:0,rain:0,wind:0,snow:0,ice:0};
 for(const cell of data.cells){
  const period=cell?.periods?.[periodId],fields=period?.probabilityFields;
  let assessed=false,visible=false;
  for(const kind of expectedKinds){
   const levels=fields?.[kind],complete=completeExtremeProbabilityLevels(levels);
   if(complete)counts[kind]++;
   if(hazard!=='overall'&&hazard!==kind)continue;
   assessed||=complete;
   // The map also draws complete probability fields without legacy signal
   // metadata. Their actual I1/I4 thresholds must not become a false all-clear.
   if(complete&&(extremeSignalVisible({intensity:1,probability:levels[0]},hazard,data.thresholds)||extremeSignalVisible({intensity:4,probability:levels[3]},hazard,data.thresholds)))visible=true;
   // Only actual, known I1–I4 signals retain a legacy view without field
   // metadata. Count each cell once if any signal passes the unchanged
   // extremeSignalVisible thresholds: a rare I4 must not hide a visible I2.
   if(!complete&&extremeSignalVisible(period?.hazards?.[kind],hazard,data.thresholds))visible=true;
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
