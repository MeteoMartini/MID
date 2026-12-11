import type { groupAviationNativeRegions } from './aviationAreaNativeMesh';

/** Regional, unsimplified GeoJSON reference. Not native-coordinate attestation or flight clearance. */
export const MAX_POLYGON_EDGES = 8192;
export const MAX_TOTAL_BOUNDARY_EDGES = 200_000;
export const MAX_GEOMETRY_CHECKS = 2_000_000;
const MAX_REGIONS = 20_000;
const HOUR = 3600000;
type Point = [number, number];
type Groups = ReturnType<typeof groupAviationNativeRegions>;
type Geometry = { type: 'Polygon'; coordinates: Point[][] };
type Vertices = { gridSha256: string; lonLat: Float64Array };
const hashOK = (s: string) => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const cross = (a: Point, b: Point, c: Point) => {
  const u = (b[0]-a[0])*(c[1]-a[1]), v = (b[1]-a[1])*(c[0]-a[0]);
  const d = u-v;
  // Uncertain near-collinearity is treated conservatively in intersection tests.
  return Math.abs(d) <= 16*Number.EPSILON*(Math.abs(u)+Math.abs(v)) ? 0 : Math.sign(d);
};
function area2(ring: Point[]) {
  const a = ring[0]; let sum = 0, magnitude = 0;
  for (let i=1;i<ring.length-1;i++) {
    const b=ring[i], c=ring[i+1];
    const u=(b[0]-a[0])*(c[1]-a[1]),v=(b[1]-a[1])*(c[0]-a[0]);
    sum+=u-v; magnitude+=Math.abs(u)+Math.abs(v);
  }
  if (!Number.isFinite(sum) || Math.abs(sum)<=32*Number.EPSILON*ring.length*magnitude) throw new Error('Degenerate or numerically uncertain ring');
  return sum;
}
const bboxOverlap = (a: Point,b: Point,c: Point,d: Point) => Math.max(Math.min(a[0],b[0]),Math.min(c[0],d[0]))<=Math.min(Math.max(a[0],b[0]),Math.max(c[0],d[0])) && Math.max(Math.min(a[1],b[1]),Math.min(c[1],d[1]))<=Math.min(Math.max(a[1],b[1]),Math.max(c[1],d[1]));
function intersects(a: Point,b: Point,c: Point,d: Point) {
  return bboxOverlap(a,b,c,d) && cross(a,b,c)*cross(a,b,d)<=0 && cross(c,d,a)*cross(c,d,b)<=0;
}
function inside(p: Point,ring: Point[], tick: () => void) {
  let result=false;
  for(let i=0;i<ring.length-1;i++) {
    tick(); const a=ring[i],b=ring[i+1];
    if ((a[1]>p[1])!==(b[1]>p[1])) {
      const side=cross(a,b,p);
      if(side===0) throw new Error('Uncertain containment');
      if((side>0)===(b[1]>a[1]))result=!result;
    }
  }
  return result;
}
function polygon(edges: Uint32Array, vertices: Float64Array, tick: () => void): Geometry {
  const n=edges.length/2;
  if(!Number.isInteger(n)||n<3||n>MAX_POLYGON_EDGES) throw new Error('Invalid or over-budget region boundary');
  const next=new Map<number,number>(), incoming=new Set<number>(), coords=new Map<number,Point>(), positions=new Set<string>();
  let minLon=Infinity,maxLon=-Infinity;
  for(let i=0;i<edges.length;i+=2){
    const a=edges[i], b=edges[i+1];
    if(a===b||next.has(a)||incoming.has(b))throw new Error('Ambiguous or duplicate directed edge');
    next.set(a,b);incoming.add(b);
    for(const id of [a,b])if(!coords.has(id)){
      const lon=vertices[2*id],lat=vertices[2*id+1];
      if(!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>=90)throw new Error('Invalid geodetic vertex');
      const key=JSON.stringify([lon,lat]);if(positions.has(key))throw new Error('Coincident native vertices');
      positions.add(key);coords.set(id,[lon,lat]);minLon=Math.min(minLon,lon);maxLon=Math.max(maxLon,lon);
    }
  }
  if(maxLon-minLon>=180)throw new Error('Antimeridian or unsupported regional span');
  if([...next.keys()].some(id=>!incoming.has(id)))throw new Error('Open boundary');
  const remaining=new Set([...next.keys()].sort((a,b)=>a-b)), rings: Point[][]=[];
  for(const start of remaining){
    const ring:Point[]=[];let current=start;
    do {if(!remaining.delete(current))throw new Error('Boundary cannot close');ring.push(coords.get(current)!);current=next.get(current)!;}while(current!==start);
    if(ring.length<3)throw new Error('Short ring');ring.push([...ring[0]]);rings.push(ring);
  }
  const signed=rings.map(area2);
  // Sweep along longitude. Stop when bounding boxes cannot overlap; bound adversarial work.
  const segments:{r:number;i:number;m:number;p:Point;q:Point;minX:number;maxX:number}[]=[];
  for(let r=0;r<rings.length;r++){
    const a=rings[r],m=a.length-1;
    for(let i=0;i<m;i++){
      const prev=a[(i+m-1)%m],p=a[i],q=a[i+1];
      if(same(p,q)||(cross(prev,p,q)===0&&(prev[0]-p[0])*(q[0]-p[0])+(prev[1]-p[1])*(q[1]-p[1])>0))throw new Error('Backtracking boundary');
      segments.push({r,i,m,p,q,minX:Math.min(p[0],q[0]),maxX:Math.max(p[0],q[0])});
    }
  }
  segments.sort((a,b)=>a.minX-b.minX||a.r-b.r||a.i-b.i);
  for(let i=0;i<segments.length;i++){
    const a=segments[i];
    for(let j=i+1;j<segments.length&&segments[j].minX<=a.maxX;j++){
      tick();const b=segments[j],d=Math.abs(a.i-b.i);
      if(a.r===b.r&&(d===1||d===a.m-1))continue;
      if(intersects(a.p,a.q,b.p,b.q))throw new Error(a.r===b.r?'Self-intersecting ring':'Touching or crossing rings');
    }
  }
  let exterior=0;for(let i=1;i<rings.length;i++)if(Math.abs(signed[i])>Math.abs(signed[exterior]))exterior=i;
  const holes=rings.map((_,i)=>i).filter(i=>i!==exterior);
  for(const h of holes){
    if(Math.sign(signed[h])===Math.sign(signed[exterior])||!inside(rings[h][0],rings[exterior],tick))throw new Error('Disconnected exterior or invalid hole');
  }
  for(let i=0;i<holes.length;i++)for(let j=i+1;j<holes.length;j++){
    const a=rings[holes[i]],b=rings[holes[j]];if(inside(a[0],b,tick)||inside(b[0],a,tick))throw new Error('Nested holes');
  }
  const orient=(i:number,positive:boolean)=>((signed[i]>0)===positive?rings[i]:[...rings[i]].reverse());
  return {type:'Polygon',coordinates:[orient(exterior,true),...holes.map(h=>orient(h,false))]};
}
/** All-or-nothing reference export: no dropping difficult regions, no geometry smoothing.
 * Typed arrays are in-process QA outputs. The hash is an identity check, not byte attestation.
 * Geometry validation is regional planar lon/lat, not a proof of original spherical mesh validity.
 */
export function buildAviationRegionGeoJson(groups: Groups, vertices: Vertices) {
  if(!groups||!vertices||!hashOK(groups.gridSha256)||vertices.gridSha256!==groups.gridSha256||!(vertices.lonLat instanceof Float64Array)||vertices.lonLat.length%2!==0||vertices.lonLat.length<6||vertices.lonLat.length>6_000_000)throw new Error('Foreign or malformed native vertex inventory');
  const {regionKeys,regionAreaM2,regionCellCount,boundaryOffsets,boundaryEdges,rankAreaSnapshots}=groups;
  const n=regionKeys.length;
  if(!['icon-d2','icon-d2-ruc'].includes(groups.model)||!Number.isSafeInteger(groups.runMs)||groups.runMs<0||groups.runMs%(groups.model==='icon-d2'?3*HOUR:HOUR)!==0||(groups.startHour!==0&&groups.startHour!==9)||groups.expectedSnapshots!==9||!Number.isFinite(new Date(groups.runMs+18*HOUR).getTime()))throw new Error('Invalid region identity');
  if(!(regionKeys instanceof Uint8Array)||!(regionAreaM2 instanceof Float64Array)||!(regionCellCount instanceof Uint32Array)||!(rankAreaSnapshots instanceof Float64Array)||!(boundaryOffsets instanceof Uint32Array)||!(boundaryEdges instanceof Uint32Array)||n<1||n>MAX_REGIONS||regionAreaM2.length!==n||regionCellCount.length!==n||rankAreaSnapshots.length!==4*n||boundaryOffsets.length!==n+1||boundaryOffsets[0]!==0||boundaryEdges.length!==2*boundaryOffsets[n]||boundaryEdges.length/2>MAX_TOTAL_BOUNDARY_EDGES)throw new Error('Invalid or over-budget region inventory');
  let checks=0;const tick=()=>{if(++checks>MAX_GEOMETRY_CHECKS)throw new Error('Geometry validation budget exceeded');};
  const features=Array.from({length:n},(_,i)=>{
    const start=boundaryOffsets[i],end=boundaryOffsets[i+1],key=regionKeys[i],area=regionAreaM2[i],count=regionCellCount[i];
    if(end<=start||end>boundaryOffsets[n]||key>20||(key<16&&key%4<Math.floor(key/4))||!Number.isFinite(area*9)||area<=0||count===0)throw new Error('Invalid region metadata');
    const known=rankAreaSnapshots.slice(4*i,4*i+4);
    if(Array.from(known).some(v=>!Number.isFinite(v)||v<0))throw new Error('Invalid rank area-time');
    const total=area*9, ratio=known.reduce((a,b)=>a+b,0)/total;
    if(ratio>1+1e-9||(key<16&&Math.abs(ratio-1)>1e-9)||(key===20&&ratio!==0)||(key>=16&&key<20&&!(ratio>0&&ratio<1)))throw new Error('Inconsistent coverage');
    if(key!==20){
      let worst=3;while(worst>0&&known[worst]===0)worst--;
      if(worst!==(key<16?key%4:key-16))throw new Error('Inconsistent worst rank');
      if(key<16){let cumulative=0,prevailing=3;for(;prevailing>0;prevailing--){cumulative+=known[prevailing];if(cumulative>=total/2)break;}if(prevailing!==Math.floor(key/4))throw new Error('Inconsistent prevailing rank');}
    }
    const status=key<16?'complete':key===20?'unavailable':'partial';
    return {type:'Feature' as const,id:i,geometry:polygon(boundaryEdges.subarray(start*2,end*2),vertices.lonLat,tick),properties:{regionId:i,model:groups.model,runMs:groups.runMs,gridSha256:groups.gridSha256,startHour:groups.startHour,status,mapRank:key<16?Math.floor(key/4):null,knownWorst:key===20?null:key<16?key%4:key-16,coverage:Math.min(1,ratio),areaM2:area,nativeCellCount:count}};
  });
  return {type:'FeatureCollection' as const,features,geometryStatus:'regional-reference' as const,originalBytesVerified:false as const,releaseAuthorized:false as const,flightAuthorization:false as const};
}
