import {test} from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {buildAviationRegionGeoJson,MAX_TOTAL_BOUNDARY_EDGES} from '../src/aviationAreaPolygon.ts';
import {buildAviationMeshTopology,createAviationRankAccumulator,groupAviationNativeRegions} from '../src/aviationAreaNativeMesh.ts';
const hash='a'.repeat(64),runMs=Date.UTC(2026,11,10),H=3600000;
function mesh(w,h,ranks,reverse=false){
  const t=[],xy=[];for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)xy.push(7+x*.01,50+y*.01);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=y*(w+1)+x,b=a+1,c=a+w+1,d=c+1;t.push(...(reverse?[a,c,b,c,d,b]:[a,b,c,c,b,d]));}
  const n=t.length/3,m=buildAviationMeshTopology(hash,xy.length/2,Uint32Array.from(t));
  const id={model:'icon-d2',runMs,gridSha256:hash,cellCount:n},acc=createAviationRankAccumulator(id,0);
  for(let k=0;k<9;k++)acc.push({...id,validMs:runMs+k*H,ranks:Int8Array.from(Array.from({length:n},(_,i)=>ranks(i,k)))});
  return {groups:groupAviationNativeRegions(m,new Float64Array(n).fill(100),acc.finish()),vertices:{gridSha256:hash,lonLat:Float64Array.from(xy)}};
}
const build=({groups,vertices})=>buildAviationRegionGeoJson(groups,vertices);
function fixture(rings){
  const coords=[],edges=[];let index=0;
  for(const ring of rings){const first=index;for(const p of ring){coords.push(...p);edges.push(index,index===first+ring.length-1?first:index+1);index++;}}
  return {groups:{model:'icon-d2',runMs,gridSha256:hash,startHour:0,expectedSnapshots:9,regionKeys:Uint8Array.of(0),regionAreaM2:Float64Array.of(100),regionCellCount:Uint32Array.of(1),rankAreaSnapshots:Float64Array.of(900,0,0,0),boundaryOffsets:Uint32Array.of(0,edges.length/2),boundaryEdges:Uint32Array.from(edges)},vertices:{gridSha256:hash,lonLat:Float64Array.from(coords)}};
}
const sq=[[0,0],[4,0],[4,4],[0,4]],hole=[[1,1],[1,2],[2,2],[2,1]];
const signed=r=>r.slice(0,-1).reduce((s,p,i)=>s+p[0]*r[i+1][1]-r[i+1][0]*p[1],0);
test('native mesh yields exact closed outer ring, no interpolated vertices',()=>{const x=mesh(1,1,()=>0),r=build(x),ring=r.features[0].geometry.coordinates[0];assert.equal(ring.length,5);assert.deepEqual(ring[0],ring.at(-1));assert.ok(signed(ring)>0);assert.equal(r.features[0].properties.areaM2,200);assert.equal(r.features[0].properties.mapRank,0);assert.equal(r.releaseAuthorized,false);assert.equal(r.originalBytesVerified,false);assert.equal(r.flightAuthorization,false);});
test('NoData island stays a separate feature and a genuine hole',()=>{const r=build(mesh(3,3,i=>i===8||i===9?-1:0));assert.equal(r.features.length,2);const [outer,inner]=r.features;assert.equal(outer.geometry.coordinates.length,2);assert.ok(signed(outer.geometry.coordinates[0])>0);assert.ok(signed(outer.geometry.coordinates[1])<0);assert.equal(inner.properties.status,'unavailable');assert.equal(inner.properties.mapRank,null);assert.equal(inner.properties.coverage,0);const points=r=>r.slice(0,-1).map(JSON.stringify).sort();assert.deepEqual(points(outer.geometry.coordinates[1]),points(inner.geometry.coordinates[0]));});
test('reverse native winding normalized, exterior CCW hole CW',()=>{const r=build(mesh(3,3,i=>i===8||i===9?3:0,true));assert.ok(signed(r.features[0].geometry.coordinates[0])>0);assert.ok(signed(r.features[0].geometry.coordinates[1])<0);assert.equal(r.features[1].properties.knownWorst,3);});
test('partial favorable rank is masked, known extreme retained',()=>{const r=build(mesh(1,1,(i,k)=>k===1?-1:i===0?3:0));assert.equal(r.features[0].properties.status,'partial');assert.equal(r.features[0].properties.mapRank,null);assert.equal(r.features[0].properties.knownWorst,3);assert.equal(r.features[0].properties.coverage,8/9);});
test('concave exterior and multiple disjoint holes supported',()=>{const r=build(fixture([[[0,0],[6,0],[6,5],[4,5],[4,3],[2,3],[2,5],[0,5]],hole,[[4.5,1],[4.5,2],[5.5,2],[5.5,1]]]));assert.equal(r.features[0].geometry.coordinates.length,3);});
test('hole outside, hole wrong winding, nested holes or touching holes rejected',()=>{for(const r of [[sq,[[5,1],[5,2],[6,2],[6,1]]],[sq,[...hole].reverse()],[sq,[[.5,.5],[.5,3],[3,3],[3,.5]],hole],[sq,hole,[[2,1],[2,2],[3,2],[3,1]]]])assert.throws(()=>build(fixture(r)));});
test('crossing, zero-area, backtracking and coincident coordinates rejected',()=>{for(const r of [[[0,0],[3,3],[0,3],[3,0]],[[0,0],[1,1],[2,2]],[[0,0],[3,0],[1,0],[1,2],[0,2]],[[0,0],[2,0],[2,2],[0,0]]])assert.throws(()=>build(fixture([r])));});
test('ambiguous point touch or open edges fail closed',()=>{const a=fixture([sq]);a.groups.boundaryEdges[5]=0;assert.throws(()=>build(a));const b=fixture([sq,hole]);b.groups.boundaryEdges[8]=0;assert.throws(()=>build(b));});
test('invalid lon/lat and foreign grid rejected',()=>{for(const v of [NaN,Infinity,181]){const x=fixture([sq]);x.vertices.lonLat[0]=v;assert.throws(()=>build(x));}const y=fixture([sq]);y.vertices.lonLat[1]=90;assert.throws(()=>build(y));const x=fixture([sq]);x.vertices.gridSha256='b'.repeat(64);assert.throws(()=>build(x));});
test('antimeridian crossing not fabricated into regional polygon',()=>assert.throws(()=>build(fixture([[[179,50],[-179,50],[-179,51],[179,51]]]))));
test('disconnected outer rings rejected instead of losing one',()=>assert.throws(()=>build(fixture([sq,[[5,0],[6,0],[6,1],[5,1]]]))));
test('malformed rank, denominator, offsets and area rejected atomically',()=>{for(const modify of [x=>x.groups.regionKeys[0]=21,x=>x.groups.regionKeys[0]=12,x=>x.groups.regionKeys[0]=3,x=>x.groups.rankAreaSnapshots[0]=0,x=>x.groups.regionAreaM2[0]=0,x=>x.groups.boundaryOffsets[1]=3,x=>x.groups.startHour=18,x=>x.groups.rankAreaSnapshots[0]=Infinity]){const x=fixture([sq]);modify(x);assert.throws(()=>build(x));}});
test('oversize collection and quadratic budget fail closed, no silent clipping',()=>{const x=fixture([sq]);x.groups.boundaryEdges=new Uint32Array(2*(MAX_TOTAL_BOUNDARY_EDGES+1));x.groups.boundaryOffsets[1]=MAX_TOTAL_BOUNDARY_EDGES+1;assert.throws(()=>build(x),/budget/);const ring=Array.from({length:2200},(_,i)=>[1+i%2,i*.001]);ring.push([0,2.2],[0,-.001]);assert.throws(()=>build(fixture([ring])),/budget/);});
test('output stable across edge ordering and serializable',()=>{const x=fixture([sq,hole]),a=build(x);const e=x.groups.boundaryEdges;for(let i=0,j=e.length-2;i<j;i+=2,j-=2){const u=e[i],v=e[i+1];e[i]=e[j];e[i+1]=e[j+1];e[j]=u;e[j+1]=v;}assert.deepEqual(build(x),a);assert.deepEqual(JSON.parse(JSON.stringify(a)),a);});
test('542000 native synthetic cells: polygon step preserves all unsimplified outline vertices',t=>{
  const w=542,h=500,x=mesh(w,h,()=>0);const start=performance.now(),r=build(x),elapsed=performance.now()-start;
  assert.equal(r.features.length,1);assert.equal(r.features[0].geometry.coordinates[0].length,2*(w+h)+1);assert.equal(r.features[0].properties.nativeCellCount,542000);assert.equal(r.features[0].properties.areaM2,54200000);
  t.diagnostic(`polygon-only ${elapsed.toFixed(1)} ms, ${Buffer.byteLength(JSON.stringify(r))} JSON bytes; synthetic homogeneous fixture, no real ICON or device benchmark`);
});
test('heterogeneous synthetic islands, separate extremes and coverage accounting',()=>{
  const w=32,h=32,r=build(mesh(w,h,(i,k)=>{const x=Math.floor(i/2)%w,y=Math.floor(i/2/w);return x%5===2&&y%5===2?-1:x%5===4&&y%5===4?k===0?3:0:0;}));
  assert.equal(r.features.reduce((s,f)=>s+f.properties.nativeCellCount,0),2*w*h);assert.ok(r.features.some(f=>f.properties.status==='unavailable'));assert.ok(r.features.some(f=>f.properties.knownWorst===3));assert.ok(r.features.some(f=>f.geometry.coordinates.length>1));
});
