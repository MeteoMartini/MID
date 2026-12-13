import {afterEach,describe,expect,it,vi} from 'vitest';
import {
 buildExtremeOutlookContours,
 drawExtremeOutlookAreas,
 drawExtremeOutlookContours,
 type ExtremeAreaCanvasGrid,
 type ExtremeAreaContour,
 type ExtremeAreaContourOptions,
 type ExtremeAreaPaintCell,
} from '../../src/extremeOutlookAreaCanvas';

type Point=[number,number];
type Path=Array<{points:Point[];closed:boolean}>;
type PaintEvent={kind:'fill'|'clip'|'stroke';path:Path;rule?:CanvasFillRule;style?:string;width?:number;clipped?:boolean};
const project=([lon,lat]:Point)=>({x:(lon-6)*20,y:(54-lat)*20});

function recorder(){
 const events:PaintEvent[]=[],transforms:number[][]=[],clears:number[][]=[];
 let path:Path=[],clip:Path|undefined;
 const saved:Array<{clip:Path|undefined;strokeStyle:string;lineWidth:number}>=[];
 const context={
  fillStyle:'',strokeStyle:'',lineWidth:0,lineJoin:'',lineCap:'',
  beginPath(){path=[]},
  moveTo(x:number,y:number){path.push({points:[[x,y]],closed:false})},
  lineTo(x:number,y:number){path.at(-1)!.points.push([x,y])},
  closePath(){path.at(-1)!.closed=true},
  fill(rule?:CanvasFillRule){events.push({kind:'fill',path:structuredClone(path),rule,style:context.fillStyle,clipped:Boolean(clip)})},
  clip(rule?:CanvasFillRule){clip=structuredClone(path);events.push({kind:'clip',path:clip,rule})},
  stroke(){events.push({kind:'stroke',path:structuredClone(path),style:context.strokeStyle,width:context.lineWidth,clipped:Boolean(clip)})},
  save(){saved.push({clip,strokeStyle:context.strokeStyle,lineWidth:context.lineWidth})},
  restore(){const state=saved.pop()!;clip=state.clip;context.strokeStyle=state.strokeStyle;context.lineWidth=state.lineWidth},
  setTransform(...values:number[]){transforms.push(values)},
  clearRect(...values:number[]){clears.push(values)},
 };
 const canvas={width:0,height:0,style:{},getContext:()=>context} as unknown as HTMLCanvasElement;
 const map={getCanvas:()=>({clientWidth:390,clientHeight:455}),project:vi.fn(project)};
 return{canvas,map,context,events,transforms,clears};
}

function projectedPath(contour:ExtremeAreaContour):Path{
 return contour.rings.filter(ring=>ring.length).map(ring=>({closed:true,points:ring.map(point=>{const{x,y}=project([point.lon,point.lat]);return[x,y]})}));
}

function containsEvenOdd(path:Path,point:Point){
 let inside=false;
 for(const {points} of path)for(let index=0,previous=points.length-1;index<points.length;previous=index++){
  const [x,y]=points[index],[px,py]=points[previous];
  if((y>point[1])!==(py>point[1])&&point[0]<(px-x)*(point[1]-y)/(py-y)+x)inside=!inside;
 }
 return inside;
}

const grid:ExtremeAreaCanvasGrid={rows:3,cols:3,latStep:1,lonStep:1,bounds:{north:52,south:50,west:7,east:9}};
const cells:ExtremeAreaPaintCell[]=Array.from({length:3},(_,row)=>Array.from({length:3},(_,col)=>({
 row,col,lat:52-row,lon:7+col,probabilityLevels:[row===1&&col===1?80:55,0,0,0] as [number,number,number,number],
}))).flat();
function rectangle(probability:number,color='#f4d03f',west=7,east=9):ExtremeAreaContour{
 return{intensity:1,color,opacity:.46,probability,rings:[[{lon:west,lat:52},{lon:east,lat:52},{lon:east,lat:50},{lon:west,lat:50},{lon:west,lat:52}]]};
}

afterEach(()=>vi.unstubAllGlobals());

describe('Extremwetter-Canvas: eigenständige Schraffurkonturen',()=>{
 it('erhält im realen 3×3-Feld die 55-%-Schraffur um den ungeschraffierten 80-%-Kern',()=>{
  const contours=buildExtremeOutlookContours(cells,grid,{minimumProbability:40});
  const hatches=buildExtremeOutlookContours(cells,grid,{minimumProbability:40,maximumProbability:60});
  expect(contours).toHaveLength(1);
  expect(contours[0].probability).toBe(80);
  expect(hatches).toHaveLength(1);
  expect(hatches[0].probability).toBe(59);
  expect(hatches[0].rings).toHaveLength(2);
  const original=structuredClone({contours,hatches}),drawing=recorder();

  drawExtremeOutlookContours(drawing.map,drawing.canvas,contours,hatches);

  const fills=drawing.events.filter(event=>event.kind==='fill'),clips=drawing.events.filter(event=>event.kind==='clip');
  expect(fills).toHaveLength(1);
  expect(fills[0]).toMatchObject({path:projectedPath(contours[0]),rule:'evenodd',clipped:false});
  expect(clips).toHaveLength(1);
  expect(clips[0]).toEqual({kind:'clip',path:projectedPath(hatches[0]),rule:'evenodd'});
  const center=project([8,51]),outer=project([7,52]);
  expect(containsEvenOdd(fills[0].path,[center.x,center.y])).toBe(true);
  expect(containsEvenOdd(clips[0].path,[center.x,center.y])).toBe(false);
  expect(containsEvenOdd(clips[0].path,[outer.x,outer.y])).toBe(true);
  expect(drawing.events.filter(event=>event.kind==='stroke'&&event.clipped).length).toBeGreaterThan(0);
  expect(drawing.events.filter(event=>event.kind==='stroke'&&!event.clipped)).toHaveLength(2);
  expect({contours,hatches}).toEqual(original);
  expect(drawing.map.project).toHaveBeenCalledTimes([...contours,...hatches].reduce((count,contour)=>count+contour.rings.reduce((sum,ring)=>sum+ring.length,0),0));
 });

 it('leitet aus einer Hauptkontur unter 60 % bei leerer Hatchliste keine Schraffur ab',()=>{
  const drawing=recorder(),contour=rectangle(55);
  drawExtremeOutlookContours(drawing.map,drawing.canvas,[contour],[]);
  expect(drawing.events.map(event=>event.kind)).toEqual(['fill','stroke','stroke']);
  expect(drawing.events.every(event=>event.path.length===1)).toBe(true);
  expect(drawing.events.every(event=>event.clipped===false)).toBe(true);
 });

 it('zeichnet explizite Hatchgeometrie ohne Filter auf den Metadaten-Maximalwert',()=>{
  const drawing=recorder(),main=rectangle(80),hatch=rectangle(80,'#8f174f',10,11);
  drawExtremeOutlookContours(drawing.map,drawing.canvas,[main],[hatch]);
  expect(drawing.events.filter(event=>event.kind==='clip')).toEqual([{kind:'clip',path:projectedPath(hatch),rule:'evenodd'}]);
  expect(drawing.events.filter(event=>event.kind==='fill')).toHaveLength(1);
  const hatchStrokes=drawing.events.filter(event=>event.kind==='stroke'&&event.clipped);
  expect(hatchStrokes.length).toBeGreaterThan(0);
  expect(hatchStrokes.every(event=>event.style==='rgba(143,23,79,0.78)'&&event.width===.8)).toBe(true);
 });

 it('zeichnet alle Hauptfüllungen vor Hatchclips und abschließend beide unveränderten Randlagen',()=>{
  const drawing=recorder(),contours=[rectangle(55),{...rectangle(80,'#d9363e',8,10),intensity:3 as const}],hatches=[rectangle(55,'#f08a24',7,8)];
  drawExtremeOutlookContours(drawing.map,drawing.canvas,contours,hatches);
  expect(drawing.events.slice(0,2).map(event=>({kind:event.kind,style:event.style,rule:event.rule}))).toEqual([
   {kind:'fill',style:'rgba(244,208,63,0.46)',rule:'evenodd'},
   {kind:'fill',style:'rgba(217,54,62,0.46)',rule:'evenodd'},
  ]);
  expect(drawing.events[2]).toEqual({kind:'clip',path:projectedPath(hatches[0]),rule:'evenodd'});
  const hatchStrokes=drawing.events.slice(3,-4);
  expect(hatchStrokes.length).toBeGreaterThan(1);
  for(const event of hatchStrokes)expect(event).toMatchObject({kind:'stroke',style:'rgba(240,138,36,0.78)',width:.8,clipped:true});
  expect(hatchStrokes[1].path[0].points[0][0]-hatchStrokes[0].path[0].points[0][0]).toBe(9);
  expect(drawing.events.slice(-4)).toEqual(contours.flatMap(contour=>[
   {kind:'stroke',path:projectedPath(contour),style:'rgba(255,255,255,.78)',width:3.4,clipped:false},
   {kind:'stroke',path:projectedPath(contour),style:contour.intensity===1?'rgba(244,208,63,0.98)':'rgba(217,54,62,0.98)',width:1.45,clipped:false},
  ]));
  expect(drawing.context.lineJoin).toBe('round');
  expect(drawing.context.lineCap).toBe('round');
 });

 it('übernimmt Löcher und getrennte Ringe der gelieferten Hatchfläche unverändert in den evenodd-Clip',()=>{
  const drawing=recorder(),hatch=rectangle(55);
  hatch.rings.push(rectangle(80,'#f4d03f',7.5,8.5).rings[0].map(point=>({...point,lat:point.lat===52?51.5:50.5})));
  hatch.rings.push(rectangle(55,'#f4d03f',10,11).rings[0]);
  drawExtremeOutlookContours(drawing.map,drawing.canvas,[rectangle(80)],[hatch]);
  const clip=drawing.events.find(event=>event.kind==='clip')!;
  expect(clip.rule).toBe('evenodd');
  expect(clip.path).toEqual(projectedPath(hatch));
  expect(clip.path).toHaveLength(3);
  const center=project([8,51]),island=project([10.5,51]);
  expect(containsEvenOdd(clip.path,[center.x,center.y])).toBe(false);
  expect(containsEvenOdd(clip.path,[island.x,island.y])).toBe(true);
 });

 it.each([undefined,101,NaN,Infinity,-Infinity] as const)('begrenzt im Areas-Wrapper den Hatchbereich auf unter 60 %% bei Maximum %s',maximumProbability=>{
  const drawing=recorder(),options={minimumProbability:40,maximumProbability};
  drawExtremeOutlookAreas(drawing.map,drawing.canvas,cells,grid,options);
  const clip=drawing.events.find(event=>event.kind==='clip')!;
  expect(clip.path).toEqual(projectedPath(buildExtremeOutlookContours(cells,grid,{minimumProbability:40,maximumProbability:60})[0]));
  const center=project([8,51]),outer=project([7,52]);
  expect(containsEvenOdd(clip.path,[center.x,center.y])).toBe(false);
  expect(containsEvenOdd(clip.path,[outer.x,outer.y])).toBe(true);
 });

 it('bewahrt im Wrapper ein engeres Maximum, beide Mindestschwellen und die ursprünglichen Intensitätsfarben',()=>{
  const field=cells.map(cell=>{const extreme=cell.row===1&&cell.col===1?12:4;return{...cell,probabilityLevels:[cell.row===0&&cell.col===0?35:cell.probabilityLevels![0],extreme,extreme,extreme] as [number,number,number,number]}});
  const options:ExtremeAreaContourOptions=Object.freeze({minimumProbability:50,extremeMinimumProbability:8,maximumProbability:56,colors:Object.freeze({1:'#123456',4:'#654321'})});
  const expected=buildExtremeOutlookContours(field,grid,options),broader=buildExtremeOutlookContours(field,grid,{...options,maximumProbability:60}),drawing=recorder();
  expect(expected.map(contour=>contour.intensity)).toEqual([1,4]);
  expect(expected[0].rings).not.toEqual(broader[0].rings);
  drawExtremeOutlookAreas(drawing.map,drawing.canvas,field,grid,options);
  expect(drawing.events.filter(event=>event.kind==='fill').map(event=>event.path)).toEqual(expected.map(projectedPath));
  expect(drawing.events.filter(event=>event.kind==='clip').map(event=>event.path)).toEqual(expected.map(projectedPath));
  const hatchStyles=new Set(drawing.events.filter(event=>event.kind==='stroke'&&event.clipped).map(event=>event.style));
  expect(hatchStyles).toEqual(new Set(['rgba(18,52,86,0.78)','rgba(101,67,33,0.78)']));
  expect(options).toEqual({minimumProbability:50,extremeMinimumProbability:8,maximumProbability:56,colors:{1:'#123456',4:'#654321'}});
 });

 it.each([[.5,1],[1.5,1.5],[3,2]])('bewahrt bei DPR %s den auf %s begrenzten Canvasmaßstab',(deviceRatio,ratio)=>{
  vi.stubGlobal('devicePixelRatio',deviceRatio);
  const drawing=recorder();
  drawExtremeOutlookContours(drawing.map,drawing.canvas,[rectangle(80)],[rectangle(55)]);
  expect(drawing.canvas.width).toBe(Math.round(390*ratio));
  expect(drawing.canvas.height).toBe(Math.round(455*ratio));
  expect(drawing.canvas.style).toEqual({width:'390px',height:'455px'});
  expect(drawing.transforms).toEqual([[ratio,0,0,ratio,0,0]]);
  expect(drawing.clears).toEqual([[0,0,390,455]]);
 });
});
