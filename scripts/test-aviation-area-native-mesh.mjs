import { test } from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { buildAviationMeshTopology, createAviationRankAccumulator, groupAviationNativeRegions, MAX_NATIVE_CELLS } from '../src/aviationAreaNativeMesh.ts';
const H = 3600000, runMs = Date.UTC(2026,11,10), gridSha256 = 'a'.repeat(64);
const identity = (cellCount = 2) => ({model:'icon-d2',runMs,gridSha256,cellCount});
const frame = (h,ranks,id=identity()) => ({model:id.model,runMs:id.runMs,gridSha256:id.gridSha256,validMs:id.runMs+h*H,ranks:Int8Array.from(ranks)});
const square = () => buildAviationMeshTopology(gridSha256,4,Uint32Array.of(0,1,2,2,1,3));
function summary(fn,start=0,id=identity()) {const a=createAviationRankAccumulator(id,start);for(let h=start;h<start+9;h++)a.push(fn(h));return a.finish();}
const group=(fn,areas=[3,1])=>groupAviationNativeRegions(square(),Float64Array.from(areas),summary(fn));
const values=x=>Array.from(x);
test('native adjacency requires a common full edge; original directed outer edges retained',()=>{
 const m=square(); assert.deepEqual(values(m.neighbourEdge),[-1,3,-1,1,-1,-1]);
 const g=group(h=>frame(h,[0,0])); assert.deepEqual(values(g.regionOfCell),[0,0]); assert.deepEqual(values(g.boundaryOffsets),[0,4]);
 assert.deepEqual(values(g.boundaryEdges),[0,1,2,0,1,3,3,2]); assert.deepEqual(values(g.regionAreaM2),[4]);
});
test('corner contact never joins separate regions',()=>{
 const m=buildAviationMeshTopology(gridSha256,5,Uint32Array.of(0,1,2,0,3,4));
 const g=groupAviationNativeRegions(m,Float64Array.of(1,1),summary(h=>frame(h,[0,0])));assert.deepEqual(values(g.regionOfCell),[0,1]);
});
test('adjacent different classes keep both directed boundary sides',()=>{
 const g=group(h=>frame(h,[0,3]));assert.deepEqual(values(g.regionKeys),[0,15]);assert.deepEqual(values(g.boundaryOffsets),[0,3,6]);assert.deepEqual(values(g.boundaryEdges),[0,1,1,2,2,0,2,1,1,3,3,2]);
});
test('true favorable versus partial and unavailable never joined',()=>{
 assert.deepEqual(values(group(h=>frame(h,[0,-1])).regionKeys),[0,20]);
 assert.deepEqual(values(group(h=>frame(h,[0,h===0?0:-1])).regionKeys),[0,16]);
});
test('even a single extreme is retained in the region key and native area-time',()=>{
 const g=group(h=>frame(h,[0,h===0?3:0]));assert.deepEqual(values(g.regionKeys),[0,3]);assert.deepEqual(values(g.rankAreaSnapshots),[27,0,0,0,8,0,0,1]);
});
test('area-time uses actual area, not equal cell counts',()=>{
 const g=group(h=>frame(h,[h<5?2:1,h<6?2:1]));assert.deepEqual(values(g.regionKeys),[10]);assert.deepEqual(values(g.rankAreaSnapshots),[0,15,21,0]);assert.equal(g.regionAreaM2[0]*9,36);
});
test('restricter cumulative prevailing class rather than modal class',()=>{
 const g=group(h=>frame(h,[h<3?3:h<5?2:0,0]));assert.deepEqual(values(g.regionKeys),[11,0]);
});
test('unknown hourly frame retains expected denominator and blocks complete label',()=>{
 const g=group(h=>h===0?null:frame(h,[1,1]));assert.deepEqual(values(g.regionKeys),[17]);assert.equal(g.rankAreaSnapshots[1],32);assert.equal(g.regionAreaM2[0]*9,36);
});
test('second period independent with exact absolute UTC and nine snapshots',()=>{
 const r=summary(h=>frame(h,[2,3]),9);assert.equal(r.startHour,9);assert.deepEqual(values(r.counts),[0,0,9,0,0,0,0,9]);
 const a=createAviationRankAccumulator(identity(),9);assert.throws(()=>a.push(frame(8,[0,0])));assert.throws(()=>a.finish());
});
test('foreign and malformed frames rejected before any mutation',()=>{
 const a=createAviationRankAccumulator(identity(),0);for(const patch of [{validMs:runMs+H},{gridSha256:'b'.repeat(64)},{runMs:runMs+H},{model:'icon-d2-ruc'},{ranks:Int8Array.of(0)},{ranks:Int8Array.of(0,4)},{ranks:[0,0]}])assert.throws(()=>a.push({...frame(0,[0,0]),...patch}));
 for(let h=0;h<9;h++)a.push(frame(h,[0,0]));assert.deepEqual(values(a.finish().counts),[9,0,0,0,9,0,0,0]);assert.throws(()=>a.push(null));assert.throws(()=>a.finish());
});
test('bad identity, grid SHA, cadence, oversized cell count and wrong window fail closed',()=>{
 for(const patch of [{gridSha256:'abc'},{runMs:runMs+H},{cellCount:MAX_NATIVE_CELLS+1},{cellCount:0}])assert.throws(()=>createAviationRankAccumulator({...identity(),...patch},0));assert.throws(()=>createAviationRankAccumulator(identity(),1));
});
test('degenerate, duplicate, inconsistent-winding and nonmanifold edges rejected',()=>{
 for(const indices of [[0,0,1],[0,1,5],[0,1,2,0,1,3],[0,1,2,2,1,0],[0,1,2,1,0,3,0,1,4]]) assert.throws(()=>buildAviationMeshTopology(gridSha256,5,Uint32Array.from(indices)));
});
test('native topology snapshots triangle indices against later caller mutation',()=>{
 const input=Uint32Array.of(0,1,2,2,1,3),m=buildAviationMeshTopology(gridSha256,4,input);input.fill(0);assert.deepEqual(values(m.triangles),[0,1,2,2,1,3]);
});
test('foreign summary, contradictory counts and invalid physical areas rejected',()=>{
 const m=square(),r=summary(h=>frame(h,[0,0]));assert.throws(()=>groupAviationNativeRegions(m,Float64Array.of(1,1),{...r,gridSha256:'b'.repeat(64)}));for(const a of [[0,1],[NaN,1],[Infinity,1],[Number.MAX_VALUE,Number.MAX_VALUE]])assert.throws(()=>groupAviationNativeRegions(m,Float64Array.from(a),r));r.counts[0]=10;assert.throws(()=>groupAviationNativeRegions(m,Float64Array.of(1,1),r));
});
function rectangularMesh(w,h) {const t=new Uint32Array(6*w*h);let p=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=y*(w+1)+x,b=a+1,c=a+w+1,d=c+1;t.set([a,b,c,c,b,d],p);p+=6;}return {triangles:t,vertices:(w+1)*(h+1)};}
test('inner unknown island remains a separate region and retains all four inner boundary edges',()=>{
 const {triangles,vertices}=rectangularMesh(3,3),m=buildAviationMeshTopology(gridSha256,vertices,triangles),id=identity(18);
 const ranks=new Int8Array(18);ranks[8]=ranks[9]=-1;const g=groupAviationNativeRegions(m,new Float64Array(18).fill(1),summary(h=>frame(h,ranks,id),0,id));assert.deepEqual(values(g.regionKeys),[0,20]);assert.deepEqual(values(g.regionCellCount),[16,2]);assert.deepEqual(values(g.boundaryOffsets),[0,16,20]);
});
test('synthetic 542000-cell scale fixture: conservation, sparse boundary and no raw frame retention',t=>{
 const w=542,h=500,n=2*w*h,id=identity(n),{triangles,vertices}=rectangularMesh(w,h),start=performance.now();
 const m=buildAviationMeshTopology(gridSha256,vertices,triangles),meshMs=performance.now()-start,a=createAviationRankAccumulator(id,0),ranks=new Int8Array(n),s0=performance.now();
 for(let hour=0;hour<9;hour++)a.push({model:id.model,runMs:id.runMs,gridSha256:id.gridSha256,validMs:runMs+hour*H,ranks});
 const r=a.finish(),streamMs=performance.now()-s0,g0=performance.now(),g=groupAviationNativeRegions(m,new Float64Array(n).fill(1),r),groupMs=performance.now()-g0;
 assert.equal(r.counts.byteLength,n*4);assert.deepEqual(values(g.regionCellCount),[n]);assert.deepEqual(values(g.regionAreaM2),[n]);assert.equal(g.rankAreaSnapshots[0],n*9);assert.equal(g.boundaryOffsets[1],2*(w+h));assert.equal(g.originalBytesVerified,false);assert.equal(g.releaseAuthorized,false);
 t.diagnostic(`synthetic ${n} cells: topology ${meshMs.toFixed(1)} ms, 9-frame streaming ${streamMs.toFixed(1)} ms, grouping ${groupMs.toFixed(1)} ms, accumulator ${(r.counts.byteLength/1048576).toFixed(2)} MiB; process RSS ${(process.memoryUsage().rss/1048576).toFixed(1)} MiB (not peak, not production)`);
});
