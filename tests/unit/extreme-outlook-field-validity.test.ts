import {createHash} from 'node:crypto';
import {describe,expect,it} from 'vitest';
import {buildExtremeOutlookContours,type ExtremeAreaCanvasGrid,type ExtremeAreaContour,type ExtremeAreaPaintCell} from '../../src/extremeOutlookAreaCanvas';

const grid:ExtremeAreaCanvasGrid={rows:7,cols:7,latStep:1,lonStep:1,bounds:{north:53,south:47,west:7,east:13}};
const options={minimumProbability:40,extremeMinimumProbability:5};
const full=():ExtremeAreaPaintCell[]=>Array.from({length:49},(_,index)=>({row:Math.floor(index/7),col:index%7,lat:53-Math.floor(index/7),lon:7+index%7,probabilityLevels:[80,0,0,0]}));
const hash=(value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const center=(cells:ExtremeAreaPaintCell[])=>cells.find(cell=>cell.row===3&&cell.col===3)!;
const withCenter=(value:unknown)=>{const cells=full();center(cells).probabilityLevels=value as ExtremeAreaPaintCell['probabilityLevels'];return cells;};
function contains(contours:ExtremeAreaContour[],row:number,col:number,intensity=1){
 const latitude=53-row,longitude=7+col;
 return contours.some(contour=>contour.intensity===intensity&&contour.rings.reduce((inside,ring)=>{
  for(let index=0,previous=ring.length-1;index<ring.length;previous=index++){
   const a=ring[index],b=ring[previous];
   if((a.lat>latitude)!==(b.lat>latitude)&&longitude<(b.lon-a.lon)*(latitude-a.lat)/(b.lat-a.lat)+a.lon)inside=!inside;
  }
  return inside;
 },false));
}

describe('Extremwetter: tatsächliche Feldgültigkeit und NoData-Konturgrenzen',()=>{
 it('erhält vollständige gültige Felder einschließlich Rand-Padding und Schraffur bytegleich',()=>{
  // SHA256 observed on the unchanged #1173 tree a2a2879e20533f62d5880d5a28722d766c1cbb94.
  expect(hash(buildExtremeOutlookContours(full(),grid,options))).toBe('896d52e23012566847ed96e7df318cc70f1478c1f317717a3f9f6f312c3a6530');
  const probabilities=[[8,12,18,15,8,4,2,1,0],[15,31,43,38,29,10,5,3,2],[22,46,58,53,41,22,8,5,4],[18,42,67,61,47,31,15,10,8],[8,24,44,49,40,25,32,52,28],[3,12,27,35,28,18,38,47,19],[1,4,9,14,11,8,17,22,9]];
  const gradientGrid={rows:7,cols:9,latStep:.8,lonStep:.75,bounds:{north:54,south:49.2,west:6,east:12}};
  const cells:ExtremeAreaPaintCell[]=probabilities.flatMap((values,row)=>values.map((p,col)=>({row,col,lat:54-row*.8,lon:6+col*.75,probabilityLevels:[p,Math.max(0,p-18),Math.max(0,p-40),0]})));
  expect(hash(buildExtremeOutlookContours(cells,gradientGrid,{...options,maximumProbability:101}))).toBe('8ae040396bf206bd1d95d3df5f75051f6662bbdd6947471fe14cc8722c67c465');
  expect(hash(buildExtremeOutlookContours(cells,gradientGrid,{...options,maximumProbability:60}))).toBe('43a2f960e194c2d47ce4f75a4c924f0e01a9a24f7699cba79f732b31838adb34');
 });

 it('sperrt die vollständige bilineare Stützung eines fehlenden Innenpunkts bis zur finalen Lochkontur',()=>{
  const output=buildExtremeOutlookContours(withCenter(null),grid,options);
  expect(output).toHaveLength(1);
  expect(output[0].rings).toHaveLength(2);
  for(const [row,col] of [[3,3],[3.45,3.45],[2.01,2.01],[2.01,3.99],[3.99,2.01],[3.99,3.99]])expect(contains(output,row,col),`NoData support at ${row},${col}`).toBe(false);
  // Only the hole touches NoData. The remote outer ring keeps its original smoothing.
  expect(output[0].rings[0]).toEqual(buildExtremeOutlookContours(full(),grid,options)[0].rings[0]);
  expect(contains(output,1,1)).toBe(true);
  expect(buildExtremeOutlookContours(withCenter(null),grid,{...options,maximumProbability:60})).toEqual([]);
 });

 it('unterscheidet echte Null von Missing und erfindet keine niedrige Wahrscheinlichkeit aus Missing',()=>{
  const zero=buildExtremeOutlookContours(withCenter([0,0,0,0]),grid,options);
  const missing=buildExtremeOutlookContours(withCenter(null),grid,options);
  expect(contains(zero,3.45,3.45)).toBe(true);
  expect(contains(missing,3.45,3.45)).toBe(false);
  expect(buildExtremeOutlookContours(withCenter([0,0,0,0]),grid,{...options,maximumProbability:60}).length).toBeGreaterThan(0);
  expect(buildExtremeOutlookContours(full().map(cell=>({...cell,probabilityLevels:[0,0,0,0]})),grid,options)).toEqual([]);
 });

 it('behandelt eine ganz fehlende In-domain-Stütze wie explizites NoData statt die übrigen Gewichte zu normieren',()=>{
  const omitted=full().filter(cell=>cell.row!==3||cell.col!==3);
  expect(buildExtremeOutlookContours(omitted,grid,options)).toEqual(buildExtremeOutlookContours(withCenter(null),grid,options));
  expect(contains(buildExtremeOutlookContours(omitted,grid,options),3.2,3.2)).toBe(false);
 });

 it('verwirft ungültige, sparse und geerbte Vier-Level-Felder ohne Nullersatz',()=>{
  const inherited=Array(4);Object.setPrototypeOf(inherited,[80,0,0,0]);
  const invalid=[undefined,[80,Number.NaN,0,0],[null,null,null,null],[80,0],[0,80,40,0],[101,0,0,0],[-1,0,0,0],['80',0,0,0],Array(4),[80,,0,0],inherited];
  const expected=buildExtremeOutlookContours(withCenter(null),grid,options);
  for(const value of invalid)expect(buildExtremeOutlookContours(withCenter(value),grid,options)).toEqual(expected);
 });

 it('bewahrt konkave NoData-Grenzen ohne Rückglättung in fehlende Stützung',()=>{
  const cells=full();for(const cell of cells)if(cell.row===3&&(cell.col===3||cell.col===4)||cell.row===4&&cell.col===3)cell.probabilityLevels=null;
  const output=buildExtremeOutlookContours(cells,grid,options);
  for(const [row,col] of [[2.01,2.01],[2.01,4.99],[4.99,2.01],[3.99,4.01],[4.01,3.99],[3.5,4.5],[4.5,3.5]])expect(contains(output,row,col),`NoData concavity at ${row},${col}`).toBe(false);
  expect(contains(output,4.01,4.01)).toBe(true);
  expect(contains(output,4.9,4.9)).toBe(true);
 });

 it('lässt weit entfernte bekannte Konturen unverändert',()=>{
  const complete=full().map(cell=>({...cell,probabilityLevels:[cell.row!<=1&&cell.col!<=1?80:0,0,0,0] as [number,number,number,number]}));
  const missing=complete.map(cell=>cell.row===5&&cell.col===5?{...cell,probabilityLevels:null}:cell);
  expect(buildExtremeOutlookContours(missing,grid,options)).toEqual(buildExtremeOutlookContours(complete,grid,options));
 });

 it('erhält valide Legacyfelder, erstellt aber keinen Fußabdruck für eine isolierte ungestützte Legacyquelle',()=>{
  const legacy:ExtremeAreaPaintCell[]=full().map(({probabilityLevels:_,...cell})=>({...cell,intensity:1,probability:80}));
  expect(buildExtremeOutlookContours(legacy,grid,options)).toEqual(buildExtremeOutlookContours(full(),grid,options));
  expect(buildExtremeOutlookContours([center(legacy)],grid,options)).toEqual([]);
  const explicitMissing=legacy.map(cell=>cell.row===3&&cell.col===3?{...cell,probabilityLevels:null}:cell);
  expect(buildExtremeOutlookContours(explicitMissing,grid,options)).toEqual([]);
 });

 it.each([[5,5],[7,7],[7,9],[3,4]])('bewahrt exakte und unmittelbar benachbarte Wahrscheinlichkeitsschwellen auf %d×%d Stützpunkten',(rows,cols)=>{
  const fieldGrid:ExtremeAreaCanvasGrid={rows,cols,latStep:1,lonStep:1,bounds:{north:53,south:54-rows,west:7,east:6+cols}};
  const constant=(probability:number,intensity:1|4=1):ExtremeAreaPaintCell[]=>Array.from({length:rows*cols},(_,index)=>({row:Math.floor(index/cols),col:index%cols,lat:53-Math.floor(index/cols),lon:7+index%cols,probabilityLevels:intensity===4?[probability,probability,probability,probability]:[probability,0,0,0]}));
  const normal=(probability:number,intensity:1|4=1)=>buildExtremeOutlookContours(constant(probability,intensity),fieldGrid,options);
  const hatch=(probability:number)=>buildExtremeOutlookContours(constant(probability),fieldGrid,{...options,maximumProbability:60});
  const reference=normal(55);
  expect(reference).toHaveLength(1);
  expect(reference[0].rings).toHaveLength(1);
  expect(hatch(60)).toEqual([]);
  expect(hatch(80)).toEqual([]);
  // These are the adjacent representable doubles: an epsilon blanket must
  // neither erase a real value below60 nor admit one below40 or below5.
  expect(hatch(59.99999999999999).map(contour=>contour.rings)).toEqual(reference.map(contour=>contour.rings));
  expect(normal(40).map(contour=>contour.rings)).toEqual(reference.map(contour=>contour.rings));
  expect(normal(39.99999999999999)).toEqual([]);
  const extreme=normal(5,4);
  expect(extreme.map(contour=>contour.intensity)).toEqual([4]);
  expect(extreme.map(contour=>contour.rings)).toEqual(reference.map(contour=>contour.rings));
  expect(normal(4.999999999999999,4)).toEqual([]);
 });
});
