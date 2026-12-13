import {createHash} from 'node:crypto';
import {describe,expect,it} from 'vitest';
import {buildExtremeOutlookContours,type ExtremeAreaGeoPoint,type ExtremeAreaPaintCell} from '../../src/extremeOutlookAreaCanvas';

function field(rows:number,cols:number,probability:number,missingCenter=false){
 const grid={rows,cols,latStep:.3,lonStep:.4,bounds:{north:56,south:56-(rows-1)*.3,west:2,east:2+(cols-1)*.4}};
 const cells:ExtremeAreaPaintCell[]=Array.from({length:rows*cols},(_,index)=>({
  row:Math.floor(index/cols),col:index%cols,lat:56-Math.floor(index/cols)*.3,lon:2+(index%cols)*.4,
  probabilityLevels:missingCenter&&index===Math.floor(rows/2)*cols+Math.floor(cols/2)?null:[probability,0,0,0],
 }));
 return{grid,cells};
}

function contains(rings:ExtremeAreaGeoPoint[][],lon:number,lat:number){
 let inside=false;
 for(const ring of rings)for(let index=0,previous=ring.length-1;index<ring.length;previous=index++){
  const point=ring[index],before=ring[previous];
  if((point.lat>lat)!==(before.lat>lat)&&lon<(before.lon-point.lon)*(lat-point.lat)/(before.lat-point.lat)+point.lon)inside=!inside;
 }
 return inside;
}

// Complete output references from the unchanged, previously qualified kernel
// (Git tree 478ae28cf7d088b37af2cb15a153ebb405a31cdb). The old spread-based
// bounds needed a larger stack to produce these references; these tests use
// the normal test runtime and must not require a stack override.
const cases=[
 {name:'large normal region',rows:35,cols:35,probability:80,maximum:101,missingCenter:false,rings:1,sha256:'8cc3ab8d7c36865a947a633045d009167be42c36331100525891321e5f2ab728'},
 {name:'large rectangular hatch region',rows:35,cols:41,probability:55,maximum:60,missingCenter:false,rings:1,sha256:'22655dc12523072bd8aec6e9fcb1192623920e197c77de6730d6a8b2b9a47dfd'},
 {name:'large region with a NoData hole',rows:35,cols:35,probability:80,maximum:101,missingCenter:true,rings:2,sha256:'4cbd351f5ed3d23edb5855d34fc4232a118085139ab0b1f14bb630ddefe9013d'},
];

describe('Extremwetter: bounded component geometry',()=>{
 it.each(cases)('preserves $name without overflowing the call stack',fixture=>{
  const {grid,cells}=field(fixture.rows,fixture.cols,fixture.probability,fixture.missingCenter);
  const contours=buildExtremeOutlookContours(cells,grid,{minimumProbability:40,extremeMinimumProbability:5,maximumProbability:fixture.maximum});

  expect(contours).toHaveLength(1);
  expect(contours[0]).toMatchObject({intensity:1,probability:fixture.probability,color:'#f4d03f'});
  expect(contours[0].rings).toHaveLength(fixture.rings);
  for(const ring of contours[0].rings)for(const point of ring){
   expect(Number.isFinite(point.lon)&&Number.isFinite(point.lat)).toBe(true);
   expect(point.lon>=grid.bounds.west-grid.lonStep&&point.lon<=grid.bounds.east+grid.lonStep).toBe(true);
   expect(point.lat>=grid.bounds.south-grid.latStep&&point.lat<=grid.bounds.north+grid.latStep).toBe(true);
  }
  const center=cells[Math.floor(fixture.rows/2)*fixture.cols+Math.floor(fixture.cols/2)];
  expect(contains(contours[0].rings,center.lon,center.lat)).toBe(!fixture.missingCenter);
  expect(contains(contours[0].rings,cells[0].lon,cells[0].lat)).toBe(true);
  expect(contains(contours[0].rings,cells.at(-1)!.lon,cells.at(-1)!.lat)).toBe(true);
  expect(contains(contours[0].rings,grid.bounds.west-2*grid.lonStep,grid.bounds.north)).toBe(false);
  expect(createHash('sha256').update(JSON.stringify(contours)).digest('hex')).toBe(fixture.sha256);
 });
});
