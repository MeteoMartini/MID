import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const out=mkdtempSync(join(tmpdir(),'mid-wire-bench-'));const require=createRequire(import.meta.url);
try{
execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaPartitionTransport.ts'],{stdio:'inherit'});
const {createAviationAreaFullGrid:create,AREA_PARTITION_LAYERS:layers}=require(join(out,'aviationAreaFullGrid.js'));
const {createAviationPartitionEncoder:encoder,decodeVerifiedAviationPartitionWindow:decode}=require(join(out,'aviationAreaPartitionTransport.js'));
const W=4517,Y=60,n=W*Y*2,triangles=new Uint32Array(3*n),areas=new Float64Array(n).fill(1e6),gridSha256='a'.repeat(64),runMs=Date.UTC(2026,11,10),id={model:'icon-d2',runMs,gridSha256,cellCount:n,startHour:0};let t=0;
for(let y=0;y<Y;y++)for(let x=0;x<W;x++){const a=y*(W+1)+x,b=a+1,c=a+W+1,d=c+1;triangles.set([a,b,d,a,d,c],t);t+=6;}
const geometry={gridSha256,vertexCount:(W+1)*(Y+1),triangles,areas};const result=[];
const fingerprint=l=>{const h=createHash('sha256');for(const [k,v] of Object.entries(l)){h.update(k);if(ArrayBuffer.isView(v))h.update(Buffer.from(v.buffer,v.byteOffset,v.byteLength));else h.update(JSON.stringify(v));}return h.digest('hex');};
for(const mode of ['coherent','fragmented','random']){
  global.gc?.();const p=create(id,0,geometry),e=encoder(id);let encodeMs=0,seed=12345;
  for(let h=0;h<9;h++){
    const classified=Object.fromEntries(layers.map(k=>[k,Int8Array.from({length:n},(_,c)=>{
      if(mode==='random'){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%(k==='surface'?5:k==='cb'?3:6)-1;}
      if(mode==='fragmented')return c%2===0?0:1;
      if(c%997===0)return -1;const x=Math.floor(c/2)%W;
      return k==='surface'?Math.floor(x*4/W):k==='cb'?(x>=200&&x<300?1:0):x<100?4:x<200?2:0;
    })]));const s={...id,validMs:runMs+h*3600000,sourceManifestSha256:'c'.repeat(64),layers:classified};p.push(s);const begin=performance.now();e.push(s);encodeMs+=performance.now()-begin;
  }
  const begin=performance.now(),bytes=e.finish();encodeMs+=performance.now()-begin;const manifest=p.seal(),digests=[],rawBytes=[];
  for(let l;(l=p.nextLayer())!==null;){digests.push(fingerprint(l));rawBytes.push(Object.values(l).filter(ArrayBuffer.isView).reduce((a,b)=>a+b.byteLength,0));l=null;global.gc?.();}
  const sha=createHash('sha256').update(bytes).digest('hex'),start=performance.now(),replay=await decode(bytes,id,geometry,sha),decodeMs=performance.now()-start;assert.deepEqual(replay.manifest,manifest);
  let drainMs=0;for(let i=0;i<5;i++){const s=performance.now();let l=replay.nextLayer();drainMs+=performance.now()-s;assert.equal(fingerprint(l),digests[i]);l=null;global.gc?.();}assert.equal(replay.nextLayer(),null);
  const gz=gzipSync(bytes);result.push({mode,cellCount:n,rawOutputBytes:rawBytes.reduce((a,b)=>a+b,0),transportBytes:bytes.length,gzipTransportBytes:gz.length,encodeMs:Math.round(encodeMs),verifiedDecodeAndReplayMs:Math.round(decodeMs),drainMs:Math.round(drainMs),allFiveLayerDigestsEqual:true,layerDigests:digests,transportSha256:sha});
}
console.log(JSON.stringify({synthetic:true,oneWindow:true,actualDwdGrid:false,geometryExcluded:true,node:process.version,measurements:result},null,2));
}finally{rmSync(out,{recursive:true,force:true});}
