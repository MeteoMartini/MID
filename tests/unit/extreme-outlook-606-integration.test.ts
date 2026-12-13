import {describe,expect,it} from 'vitest';
import {assessExtremeOutlookPeriod} from '../../src/extremeOutlookAssessment';
import {buildExtremeOutlookContourSet} from '../../src/extremeOutlookModelledAreas';
import {extremeSignalForCell,type ExtremeWeatherOutlook} from '../../src/extremeWeatherOutlook';
import type {ExtremeAreaContour} from '../../src/extremeOutlookAreaCanvas';

const kinds=['thunderstorm','rain','wind','snow','ice'] as const;
const legacy=(intensity:1|2|3|4,probability:number)=>({intensity,probability,intensityLabel:'Test',probabilityBand:'P2',drivers:[],subhazards:[],metrics:{}});
function payload(probability=55,complete=false){
 const cells=Array.from({length:49},(_,index)=>({id:`cell-${index}`,row:Math.floor(index/7),col:index%7,lat:53-Math.floor(index/7),lon:7+index%7,region:'Testregion',elevationM:100,periods:{'0-6':{hazards:{rain:legacy(1,probability)},probabilityFields:{...(complete?Object.fromEntries(kinds.map(kind=>[kind,[0,0,0,0]])):{}),rain:[probability,0,0,0]}}}}));
 return {scope:'Testgebiet',provider:'Synthetic',model:'Synthetic',checkedAt:'2026-12-13T00:00:00Z',officialWarning:false,periods:[{id:'0-6',label:'0–6 h',startHour:0,endHour:6,start:'2026-12-13T00:00:00Z',end:'2026-12-13T06:00:00Z'}],cells,grid:{rows:7,cols:7,pointCount:49,latStep:1,lonStep:1,bounds:{north:53,south:47,west:7,east:13}},thresholds:{probability:{bands:[],overviewMin:40,hazardMin:40,extremeExceptionMin:5},intensity:{levels:[]},rain:{unit:'mm',windows:[],levels:[{values:{6:20}},{values:{6:35}},{values:{6:60}},{values:{6:90}}]},wind:{unit:'km/h',terrainBands:[{id:'lowland',levels:[70,90,110,140]}]},snow:{unit:'cm',windows:[],terrainMultipliers:{lowland:1},levels:[]},ice:{unit:'mm',levels:[]},thunderstorm:{capeJkg:[],lapseRateKkm:[],shearMs:[],hailCm:[],note:''}},quality:{ensembleMembers:20,probabilityMethod:'Synthetic',modelResolution:'Synthetic',displayGrid:'Synthetic',diagnosticCoveragePct:100,limitations:[]}} as unknown as ExtremeWeatherOutlook;
}
function contains(contour:ExtremeAreaContour,lat:number,lon:number){
 return contour.rings.reduce((inside,ring)=>{
  for(let index=0,previous=ring.length-1;index<ring.length;previous=index++){
   const a=ring[index],b=ring[previous];
   if((a.lat>lat)!==(b.lat>lat)&&lon<(b.lon-a.lon)*(lat-a.lat)/(b.lat-a.lat)+a.lon)inside=!inside;
  }
  return inside;
 },false);
}

describe('Extremwetter: selektive Integration auf promovierter .606',()=>{
 it('erhält echte Nullfelder als maßgeblich gegenüber widersprüchlichen alten Positivsignalen',()=>{
  const data=payload(0,true);
  for(const cell of data.cells)cell.periods['0-6'].hazards.rain=legacy(4,80) as never;
  expect(assessExtremeOutlookPeriod(data,'0-6','overall','short').visibleCount).toBe(0);
  expect(buildExtremeOutlookContourSet(data,'0-6','overall')).toEqual({contours:[],hatchContours:[],areas:[]});
 });

 it('erhält positive Teilinformationen, schraffiert die Gesamtkarte aber nur bei vollständiger lokaler Evidenz',()=>{
  const partial=buildExtremeOutlookContourSet(payload(),'0-6','overall');
  expect(partial.contours.length).toBeGreaterThan(0);
  expect(partial.hatchContours).toEqual([]);
  const full=buildExtremeOutlookContourSet(payload(55,true),'0-6','overall');
  expect(full.contours).toEqual(partial.contours);
  expect(full.hatchContours.length).toBeGreaterThan(0);
  expect(buildExtremeOutlookContourSet(payload(),'0-6','rain').hatchContours.length).toBeGreaterThan(0);
 });

 it('fordert für Tag 3–7 die drei erwarteten Felder und lehnt unklare Zeitfenster für die Gesamtschraffur ab',()=>{
  const data=payload();
  for(const cell of data.cells)Object.assign(cell.periods['0-6'].probabilityFields!,{wind:[0,0,0,0],snow:[0,0,0,0]});
  data.periods[0]={...data.periods[0],startHour:48,endHour:72};
  expect(buildExtremeOutlookContourSet(data,'0-6','overall').hatchContours.length).toBeGreaterThan(0);
  for(const periods of [[],[data.periods[0],data.periods[0]],[{...data.periods[0],startHour:24,endHour:72}],[{...data.periods[0],startHour:48,endHour:48}],[{...data.periods[0],endHour:169}]]){
   const invalid={...data,periods};
   const result=buildExtremeOutlookContourSet(invalid,'0-6','overall');
   expect(result.contours.length).toBeGreaterThan(0);
   expect(result.hatchContours).toEqual([]);
  }
 });

 it('bewahrt die .606-Bindung an Intensität, Akkumulationsfenster und zugehörigen Feldmaximalwert',()=>{
  const data=payload(80,true);
  for(const cell of data.cells){
   cell.periods['0-6'].probabilityFields!.rain=[80,70,1,1];
   cell.periods['0-6'].hazards.rain={...legacy(4,60),metrics:{rainMm:99,windowHours:24,rainI2Mean:12,rainI2Spread:3,rainI2WindowHours:6}} as never;
  }
  const signal=extremeSignalForCell(data.cells[0],'0-6','rain',data.thresholds);
  expect([signal?.intensity,signal?.probability,signal?.metrics.rainMm,signal?.metrics.windowHours,signal?.metrics.thresholdMm]).toEqual([2,70,12,6,35]);
  const areas=buildExtremeOutlookContourSet(data,'0-6','rain').areas;
  expect(areas.length).toBeGreaterThan(0);
  expect(areas.every(area=>area.signal.intensity===2&&area.signal.metrics.rainMm===12&&area.signal.metrics.windowHours===6)).toBe(true);
 });

 it('leiht für einen stärkeren unbeschrifteten Gefahrenkern keine schwächeren Nachbarmetadaten',()=>{
  const data=payload(50);
  for(const cell of data.cells){
   cell.periods['0-6'].probabilityFields!.rain=[50,50,0,0];
   cell.periods['0-6'].probabilityFields!.wind=[80,80,0,0];
   cell.periods['0-6'].hazards.rain=legacy(2,50) as never;
  }
  const result=buildExtremeOutlookContourSet(data,'0-6','overall');
  expect(result.contours.some(contour=>contour.intensity===2&&contour.probability===80)).toBe(true);
  expect(result.areas).toEqual([]);
 });

 it('setzt Beschriftungen konkaver Flächen nach innen und bewahrt dabei die wirkliche Quellzelle',()=>{
  const data=payload(0,true);
  for(const cell of data.cells){
   const active=cell.row>=1&&cell.row<=5&&(cell.col===1||cell.col===5)||cell.row===5&&cell.col>=1&&cell.col<=5;
   const value=active?80:0;
   cell.periods['0-6'].probabilityFields!.rain=[value,0,0,0];
   cell.periods['0-6'].hazards.rain=legacy(1,value) as never;
  }
  const areas=buildExtremeOutlookContourSet(data,'0-6','rain').areas;
  expect(areas.length).toBeGreaterThan(0);
  for(const area of areas){
   expect(contains(area.contour,area.latitude,area.longitude)).toBe(true);
   expect(contains(area.contour,area.cell.lat,area.cell.lon)).toBe(true);
   expect(data.cells).toContain(area.cell);
   expect(area.cell.periods['0-6'].probabilityFields!.rain![0]).toBe(area.probability);
  }
 });
});
