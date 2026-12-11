import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),out=mkdtempSync(join(tmpdir(),'mid-fullgrid-bench-'));
try{
execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaFullGrid.ts']);
const {createAviationAreaFullGrid:create,AREA_PARTITION_LAYERS:layers}=require(join(out,'aviationAreaFullGrid.js'));
const W=4517,Y=60,n=W*Y*2,triangles=new Uint32Array(3*n),areas=new Float64Array(n).fill(1e6),gridSha256='a'.repeat(64),runMs=Date.UTC(2026,11,10),id={model:'icon-d2',runMs,gridSha256,cellCount:n};let t=0;
for(let y=0;y<Y;y++)for(let x=0;x<W;x++){const a=y*(W+1)+x,b=a+1,c=a+W+1,d=c+1;triangles.set([a,b,d,a,d,c],t);t+=6;}
const geometry={gridSha256,vertexCount:(W+1)*(Y+1),triangles,areas};const result=[];
for(const mode of ['coherent','fragmented']){
  global.gc?.();const before=process.memoryUsage(),start=performance.now(),p=create(id,0,geometry),initMs=performance.now()-start;
  const pushStart=performance.now();
  for(let h=0;h<9;h++){
    const classified=Object.fromEntries(layers.map(k=>[k,Int8Array.from({length:n},(_,c)=>{
      if(mode==='fragmented')return c%2===0?0:1;
      if(c%997===0)return -1;
      const x=Math.floor(c/2)%W;
      return k==='surface'?Math.floor(x*4/W):k==='cb'?(x>=200&&x<300?1:0):x<100?4:x<200?2:0;
    })]));
    p.push({...id,validMs:runMs+h*3600000,sourceManifestSha256:'c'.repeat(64),layers:classified});
  }
  p.seal();const pushMs=performance.now()-pushStart,layerStats=[];global.gc?.();const retainedInput=process.memoryUsage().arrayBuffers-before.arrayBuffers;
  for(let i=0;i<5;i++){
    const s=performance.now();let l=p.nextLayer();const ms=performance.now()-s;
    assert.equal(l.regionCellCount.reduce((a,b)=>a+b,0),n);assert.equal(l.regionOfCell.length,n);assert.equal(l.releaseAuthorized,false);if(mode==='fragmented')assert.equal(l.regionKeys.length,n);
    const outputBytes=Object.values(l).filter(ArrayBuffer.isView).reduce((a,b)=>a+b.byteLength,0);global.gc?.();
    layerStats.push({kind:l.kind,regions:l.regionKeys.length,outputBytes,ms:Math.round(ms*10)/10,arrayBuffersWithResult:process.memoryUsage().arrayBuffers});l=null;global.gc?.();
  }
  assert.equal(p.nextLayer(),null);result.push({mode,cellCount:n,initMs:Math.round(initMs),pushMs:Math.round(pushMs),totalMs:Math.round(performance.now()-start),retainedInputArrayBufferDelta:retainedInput,processMaxRssKiB:process.resourceUsage().maxRSS,layers:layerStats});
}
console.log(JSON.stringify({synthetic:true,oneWindow:true,actualDwdGrid:false,node:process.version,measurements:result},null,2));
}finally{rmSync(out,{recursive:true,force:true});}
