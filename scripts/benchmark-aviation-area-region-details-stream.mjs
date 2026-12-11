import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url),out=mkdtempSync(join(tmpdir(),'mid-details-bench-'));
try {
execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaRegionDetailsStream.ts']);
const {createAviationRegionDetailsStream:create}=require(join(out,'aviationAreaRegionDetailsStream.js'));
const {createAviationAreaFullGrid:producer,AREA_PARTITION_LAYERS:layers}=require(join(out,'aviationAreaFullGrid.js'));
const n=542040,w=4517,h=60,H=3600000,runMs=Date.UTC(2026,11,10),gridSha256='a'.repeat(64),sourceManifestSha256='b'.repeat(64),id={model:'icon-d2',runMs,gridSha256,cellCount:n};
const triangles=new Uint32Array(3*n);let pos=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=y*(w+1)+x,b=a+1,c=a+w+1,d=c+1;triangles.set([a,b,d,a,d,c],pos);pos+=6;}
const areas=new Float64Array(n).fill(1000000),terrainM=new Float64Array(n).fill(100),geo={gridSha256,vertexCount:(w+1)*(h+1),triangles,areas,terrainM};
const p=producer(id,0,geo),surfaceRank=new Int8Array(n).fill(1),empty=new Int8Array(n).fill(-1);
for(let hour=0;hour<9;hour++)p.push({...id,validMs:runMs+hour*H,sourceManifestSha256,layers:Object.fromEntries(layers.map(k=>[k,k==='surface'?surfaceRank:empty]))});
const manifest=p.seal(),partition=p.nextLayer();if(partition.regionKeys.length!==1)throw Error('expected single region');
const visM=new Float64Array(n),ceilingAmslM=new Float64Array(n),ceilingState=new Uint8Array(n).fill(1),ww=new Int16Array(n),results=[];
for(let c=0;c<n;c++){visM[c]=5000+(c%3000);ceilingAmslM[c]=1100+c%100;ww[c]=c%100;}
for(let i=0;i<5;i++){global.gc?.();const before=process.memoryUsage(),t=performance.now(),a=create(manifest,partition,0,geo),init=performance.now()-t;for(let hour=0;hour<9;hour++)a.push({...id,validMs:runMs+hour*H,sourceManifestSha256,visM,ceilingAmslM,ceilingState,ww,surfaceRank});const d=a.finish(),elapsed=performance.now()-t,after=process.memoryUsage();if(d.visibility.minimum.value!==5000||d.visibility.knownCount!==9*n||!d.ceiling.complete||d.weather.codes.length!==100)throw Error('wrong benchmark result');results.push({initMs:init,elapsedMs:elapsed,arrayBufferDeltaBytes:after.arrayBuffers-before.arrayBuffers,heapUsedDeltaBytes:after.heapUsed-before.heapUsed,resultJsonBytes:Buffer.byteLength(JSON.stringify(d))});}
console.log(JSON.stringify({synthetic:true,cellCount:n,snapshots:9,regionCount:1,selectedCellSnapshots:9*n,measurements:results,scope:'Selected-region detail aggregation only, excludes existing partition and input plane creation; deltas not peak memory; reuse synthetic input each hour.'},null,2));
} finally {rmSync(out,{recursive:true,force:true});}
