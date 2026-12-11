import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),out=mkdtempSync(join(tmpdir(),'mid-surface-run-bench-'));
try {
 execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaSurfaceRun.ts'],{stdio:'inherit'});
 const {assembleAviationSurfaceRun:assemble,openAviationSurfaceRunWindow:open,replayAviationSurfaceRunRegion:replay}=require(join(out,'aviationAreaSurfaceRun.js'));
 const sha=b=>createHash('sha256').update(b).digest('hex'),encode=x=>new TextEncoder().encode(JSON.stringify(x));
 const H=3600000,runMs=Date.UTC(2026,11,11),gridSha256='a'.repeat(64),qualificationContractSha256='c'.repeat(64),coordinateSourceSha256={latitude:'d'.repeat(64),longitude:'e'.repeat(64)};
 const W=4517,Y=60,cellCount=W*Y*2,triangles=new Uint32Array(3*cellCount),areas=new Float64Array(cellCount).fill(1e6),id={model:'icon-d2',runMs,gridSha256,cellCount};let i=0;
 for(let y=0;y<Y;y++)for(let x=0;x<W;x++){const a=y*(W+1)+x,b=a+1,c=a+W+1,d=c+1;triangles.set([a,b,d,a,d,c],i);i+=6;}
 const geometry={gridSha256,vertexCount:(W+1)*(Y+1),triangles,areas};
 const units={VIS:'m',CEILING:'m AMSL',WW:'WMO code',HSURF:'m AMSL'},payloads={},digests={};
 for(const field of Object.keys(units)){const b=new Uint8Array(cellCount*8),view=new DataView(b.buffer);for(let c=0;c<cellCount;c++){const x=Math.floor(c/2)%W;let v=field==='VIS'?(x<500?100:x<1200?3500:x<2300?6500:12000):field==='CEILING'?1800:field==='WW'?(x<500?45:0):0;if(x===W-1&&field!=='HSURF')v=NaN;view.setFloat64(c*8,v,true);}payloads[field]=b;digests[field]=sha(b);}
 const terrainValidMs=runMs-3*H,slots=Array.from({length:18},(_,h)=>{const validMs=runMs+h*H,fields=Object.fromEntries(Object.keys(units).map(field=>[field,{field,unit:units[field],sourceRunMs:field==='HSURF'?terrainValidMs:runMs,validMs:field==='HSURF'?terrainValidMs:validMs,sourceUrl:`https://opendata.dwd.de/weather/nwp/v1/m/icon-d2/p/${field}/synthetic.grib2`,sourceSha256:'b'.repeat(64),decodedSha256:digests[field]}]));return encode({schema:'mid.aviation-surface-source.reference.v1',...id,validMs,fields,ceilingSemantics:'numeric-base-only',coordinateSourceSha256,qualificationContractSha256});});
 const planBytes=encode({schema:'mid.aviation-surface-run-plan.reference.v1',...id,qualificationContractSha256,coordinateSourceSha256,terrainDecodedSha256:digests.HSURF,terrainValidMs,hours:slots.map(sha)}),planSha=sha(planBytes);let loads=0;
 const load=async(h,s)=>{loads++;assert.equal(sha(slots[h]),s);return {manifestBytes:slots[h],payloads};};
 global.gc?.();const before=process.memoryUsage(),start=performance.now();const bundle=await assemble(planBytes,planSha,load),assemblyMs=performance.now()-start;assert.equal(loads,18);
 const args=[planBytes,planSha,bundle.manifestBytes,bundle.manifestSha256,bundle.windows,0,geometry];global.gc?.();const replayStart=performance.now();let opened=await open(...args),surface=opened.nextLayer();const mapMs=performance.now()-replayStart,regionId=surface.regionOfCell[0],regions=surface.regionKeys.length,selectedCells=surface.regionCellCount[regionId];assert.equal(surface.regionCellCount.reduce((a,b)=>a+b,0),cellCount);opened=null;surface=null;global.gc?.();
 const detailStart=performance.now(),detail=await replay(regionId,load,...args),detailMs=performance.now()-detailStart;assert.equal(detail.visibility.minimum.value,100);assert.equal(loads,27);
 console.log(JSON.stringify({synthetic:true,actualDwdGrid:false,cellCount,hours:18,windowCount:2,geometry:'synthetic triangulation; stripe pattern, not original native grid',inputBytesPerHour:cellCount*8*4,sharedFixturePlanes:true,assemblyMs,mapMs,detailMs,selectedCells,regions,loads,windowBytes:bundle.windows.map(b=>b.byteLength),bundleManifestBytes:bundle.manifestBytes.length,planBytes:planBytes.length,observedFinalArrayBufferDelta:process.memoryUsage().arrayBuffers-before.arrayBuffers,processMaxRssKiB:process.resourceUsage().maxRSS,includes:'SHA256, Float64 source bridge, canonical encoding, both window digests, selected map partition and exact selected detail replay; excludes network/GRIB decode, storage and UI',qualification:'single local synthetic measurement; not P95, production or device performance'},null,2));
} finally {rmSync(out,{recursive:true,force:true});}
