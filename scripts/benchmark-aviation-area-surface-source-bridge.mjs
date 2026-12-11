import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url),out=mkdtempSync(join(tmpdir(),'mid-surface-bench-'));
try{
 execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaSurfaceSourceBridge.ts'],{stdio:'inherit'});
 const {buildAviationSurfaceSourceHour:build}=require(join(out,'aviationAreaSurfaceSourceBridge.js')),sha=b=>createHash('sha256').update(b).digest('hex');
 const cellCount=542040,runMs=Date.UTC(2026,11,11),validMs=runMs,gridSha256='a'.repeat(64),qualificationContractSha256='c'.repeat(64),coordinateSourceSha256={latitude:'d'.repeat(64),longitude:'e'.repeat(64)},model='icon-d2',id={model,runMs,validMs,gridSha256,cellCount};
 const units={VIS:'m',CEILING:'m AMSL',WW:'WMO code',HSURF:'m AMSL'},fields={},payloads={};
 for(const field of Object.keys(units)){const b=new Uint8Array(cellCount*8),view=new DataView(b.buffer);for(let c=0;c<cellCount;c++){let v=field==='VIS'?((c*17)%15000):field==='CEILING'?1000+(c%2000):field==='WW'?c%100:c%900;if(c%113===0)v=NaN;view.setFloat64(c*8,v,true);}payloads[field]=b;fields[field]={field,unit:units[field],sourceRunMs:runMs,validMs,sourceUrl:`https://opendata.dwd.de/weather/nwp/v1/m/icon-d2/p/${field}/synthetic.grib2`,sourceSha256:'b'.repeat(64),decodedSha256:sha(b)};}
 const bytes=new TextEncoder().encode(JSON.stringify({schema:'mid.aviation-surface-source.reference.v1',...id,fields,ceilingSemantics:'numeric-base-only',coordinateSourceSha256,qualificationContractSha256})),expected={...id,manifestSha256:sha(bytes),terrainDecodedSha256:fields.HSURF.decodedSha256,terrainValidMs:runMs,coordinateSourceSha256,qualificationContractSha256};
 const runs=[];let refHash;
 for(let k=0;k<5;k++){global.gc?.();const before=process.memoryUsage().arrayBuffers,t=performance.now();const r=await build(bytes,payloads,expected);const ms=performance.now()-t,after=process.memoryUsage().arrayBuffers;const rankSha256=sha(r.details.surfaceRank);if(refHash&&rankSha256!==refHash)throw new Error('Unstable rank output');refHash=rankSha256;runs.push({ms,observedArrayBufferDelta:after-before,rankSha256,knownCells:r.details.surfaceRank.reduce((n,x)=>n+(x>=0?1:0),0)});}
 console.log(JSON.stringify({synthetic:true,cellCount,inputBytes:4*cellCount*8,manifestBytes:bytes.length,includes:'input snapshot, SHA-256, decode, classification, detail output; excludes original file read/ecCodes, map partition, transport and rendering',memory:'observed post-call ArrayBuffer delta, not peak',runs},null,2));
}finally{rmSync(out,{recursive:true,force:true});}
