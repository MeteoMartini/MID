// Reproducible synthetic QA only; not a production benchmark or P95 estimate.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url),out=mkdtempSync(join(tmpdir(),'mid-ridge-bench-'));
try {
  execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaJetRidges.ts'],{stdio:'inherit'});
  const {prepareAviationJetRidgeGeometry}=require(join(out,'aviationAreaJetRidges.js')),{buildAviationMeshTopology}=require(join(out,'aviationAreaNativeMesh.js'));
  const w=500,h=540,n=w*h*2,tri=new Uint32Array(3*n),xy=new Float64Array(2*n),hash='a'.repeat(64),run=Date.UTC(2026,11,10),H=3600000,levels=[10,11,12,13,14,15,16],pressure=[8000,13000,18000,23000,28000,35000,45000];
  let c=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=y*(w+1)+x,b=a+1,d=a+w+2,e=a+w+1;
    tri.set([a,b,d],c*3);xy.set([7+(x+2/3)*.028,45+(y+1/3)*.018],2*c++);
    tri.set([a,d,e],c*3);xy.set([7+(x+1/3)*.028,45+(y+2/3)*.018],2*c++);
  }
  global.gc?.();const before=process.memoryUsage();let t=performance.now();
  const mesh=buildAviationMeshTopology(hash,(w+1)*(h+1),tri),topologyMs=performance.now()-t;
  t=performance.now();const plan=prepareAviationJetRidgeGeometry(mesh,{gridSha256:hash,lonLat:xy}),prepareMs=performance.now()-t;
  const records=[];
  for(const [index,scenario] of ['two narrow ridges','broad wind plateau'].entries()){
    global.gc?.();const id={model:'icon-d2',runMs:run,validMs:run+index*H,gridSha256:hash,verticalGridSha256:'b'.repeat(64),cellCount:n};
    const b=plan.createScreen(id,levels);let elapsed=0,peakSample=0;
    for(let k=0;k<levels.length;k++){
      const u=new Float32Array(n).fill(20),v=new Float32Array(n),p=new Float32Array(n).fill(pressure[k]);
      if(k===2||k===4){if(scenario==='broad wind plateau')u.fill(70);else {u.fill(25);u.fill(70,Math.floor(h/2)*2*w,(Math.floor(h/2)+1)*2*w)}}
      const f={...id,level:levels[k],stepType:'instant'};
      t=performance.now();b.push({u:{...f,sourceSha256:'c'.repeat(64),parameter:'U',unit:'m s-1',orientation:'earth-east-north',values:u},v:{...f,sourceSha256:'d'.repeat(64),parameter:'V',unit:'m s-1',orientation:'earth-east-north',values:v},p:{...f,sourceSha256:'e'.repeat(64),parameter:'P',unit:'Pa',verticalLocation:'full-model-level',values:p}});elapsed+=performance.now()-t;
      peakSample=Math.max(peakSample,process.memoryUsage().arrayBuffers);
    }
    t=performance.now();const r=b.finish();const finishMs=performance.now()-t;records.push({scenario,validMs:id.validMs,pushMs:elapsed,finishMs,totalComputeMs:elapsed+finishMs,pointCount:r.pointCount,chainCount:r.chains.length,unresolved:r.rejected,arrayBufferMaxSampleBytes:peakSample,serializedBytes:Buffer.byteLength(JSON.stringify(r)),strongestSampleKt:r.strongestSample?.speedKt??null});
  }
  console.log(JSON.stringify({environment:{node:process.version},syntheticCells:n,nativeLevelCount:levels.length,triplesPerHour:n*levels.length,topologyMs,oneTimeIndependentPreparationMs:prepareMs,initialArrayBufferBytes:before.arrayBuffers,maxRssKiB:process.resourceUsage().maxRSS,records,limits:'sampled arrayBuffer memory includes fixtures and prior GC; maxRSS is process high-water, not producer-only peak; input generation and compile excluded from compute timings; two scenarios, no P95'},null,2));
} finally {rmSync(out,{recursive:true,force:true});}
