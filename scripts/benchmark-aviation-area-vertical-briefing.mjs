import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url),out=mkdtempSync(join(tmpdir(),'mid-vertical-bench-'));
try {
execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaVerticalBriefing.ts']);
const {createAviationVerticalBriefing:create}=require(join(out,'aviationAreaVerticalBriefing.js'));
const {createAviationAreaFullGrid:producer,AREA_PARTITION_LAYERS:layers}=require(join(out,'aviationAreaFullGrid.js'));
const n=542040,w=4517,h=60,H=3600000,runMs=Date.UTC(2026,11,10),gridSha256='a'.repeat(64),sourceManifestSha256='b'.repeat(64),id={model:'icon-d2',runMs,gridSha256,cellCount:n};
const triangles=new Uint32Array(3*n);let pos=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=y*(w+1)+x,b=a+1,c=a+w+1,d=c+1;triangles.set([a,b,d,a,d,c],pos);pos+=6;}
const areas=new Float64Array(n).fill(1000000),geo={gridSha256,vertexCount:(w+1)*(h+1),triangles,areas};
const p=producer(id,0,geo),hazardRank=new Int8Array(n).fill(3),empty=new Int8Array(n).fill(-1);
for(let hour=0;hour<9;hour++)p.push({...id,validMs:runMs+hour*H,sourceManifestSha256,layers:Object.fromEntries(layers.map(k=>[k,k==='icing'?hazardRank:empty]))});
const manifest=p.seal();p.nextLayer();const partition=p.nextLayer();if(partition.regionKeys.length!==1)throw Error('expected single region');
const hit={kind:'present',layers:[{severity:2,lower:80,upper:120,reference:'FL'},{severity:3,lower:150,upper:180,reference:'FL'}]},gap={kind:'present',layers:[{severity:2,lower:30,upper:60,reference:'FL'},{severity:3,lower:150,upper:180,reference:'FL'}]},cells=Array.from({length:n},(_,c)=>c%2?gap:hit),selection={kind:'icing',regionId:0,nativeCell:0,altitude:{reference:'FL',value:100}},results=[];
for(let i=0;i<5;i++){global.gc?.();const before=process.memoryUsage(),t=performance.now(),a=create(manifest,partition,selection,geo),init=performance.now()-t;for(let hour=0;hour<9;hour++)a.push({...id,validMs:runMs+hour*H,sourceManifestSha256,cells,hazardRank});const d=a.finish(),elapsed=performance.now()-t,after=process.memoryUsage();if(d.profileCoverage!==1||d.slice.presentAreaTime!==.5||d.slice.absentAreaTime!==.5||d.slice.knownMaxSeverity!==2||d.worstObservedLayer.layer.severity!==3)throw Error('wrong benchmark result');results.push({initMs:init,elapsedMs:elapsed,arrayBufferDeltaBytes:after.arrayBuffers-before.arrayBuffers,heapUsedDeltaBytes:after.heapUsed-before.heapUsed,resultJsonBytes:Buffer.byteLength(JSON.stringify(d))});}
console.log(JSON.stringify({synthetic:true,cellCount:n,snapshots:9,regionCount:1,selectedCellSnapshots:9*n,layerRecords:18*n,measurements:results,scope:'Selected-region vertical aggregation only, excludes existing partition and input row creation; same two shared synthetic profiles each hour; deltas not peak memory.'},null,2));
} finally {rmSync(out,{recursive:true,force:true});}
