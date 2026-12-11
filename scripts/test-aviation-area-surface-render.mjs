import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const out=mkdtempSync(join(tmpdir(),'mid-surface-render-'));after(()=>rmSync(out,{recursive:true,force:true}));
const require=createRequire(import.meta.url);
execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--noUnusedLocals','--noUnusedParameters','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaSurfaceRender.ts'],{stdio:'inherit'});
const {assembleAviationSurfaceRun:assemble,replayAviationSurfaceRunRegion:replay}=require(join(out,'aviationAreaSurfaceRun.js'));
const {fingerprintAviationRenderGeometry:fingerprint,buildAviationSurfaceRenderPacket:build,replayAviationSurfaceRenderRegion:replayVisible}=require(join(out,'aviationAreaSurfaceRender.js'));
const {readAviationSurfaceRenderPacket:read,MAX_SURFACE_RENDER_BYTES}=require(join(out,'aviationAreaSurfaceRenderContract.js'));
const H=3600000,runMs=Date.UTC(2026,11,11),gridSha256='a'.repeat(64),qualificationContractSha256='c'.repeat(64),coordinateSourceSha256={latitude:'d'.repeat(64),longitude:'e'.repeat(64)};
const sha=b=>createHash('sha256').update(b).digest('hex'),enc=x=>new TextEncoder().encode(JSON.stringify(x)),parse=x=>JSON.parse(new TextDecoder().decode(x));
const raw=a=>{const b=new Uint8Array(a.length*8),v=new DataView(b.buffer);for(let i=0;i<a.length;i++)v.setFloat64(i*8,a[i],true);return b;};
function mesh(w=3,h=3){
  const lonLat=[],triangles=[];
  for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)lonLat.push(6+x/10,48+y/10);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=y*(w+1)+x,b=a+1,c=a+w+1,d=c+1;triangles.push(a,b,d,a,d,c);}
  return {gridSha256,vertexCount:(w+1)*(h+1),lonLat:Float64Array.from(lonLat),triangles:Uint32Array.from(triangles),areas:Float64Array.from({length:2*w*h},(_,i)=>i+1)};
}
async function fixture({w=3,h=3,missing=[],vis=()=>10000,geo=mesh(w,h)}={}){
  const cellCount=geo.areas.length,id={model:'icon-d2',runMs,gridSha256,cellCount},terrain=raw(new Float64Array(cellCount)),terrainValidMs=runMs-3*H;
  const units={VIS:'m',CEILING:'m AMSL',WW:'WMO code',HSURF:'m AMSL'};
  const slots=Array.from({length:18},(_,hour)=>{
    if(missing.includes(hour))return null;
    const payloads={VIS:raw(Float64Array.from({length:cellCount},(_,c)=>vis(hour,c))),CEILING:raw(new Float64Array(cellCount).fill(1500)),WW:raw(new Float64Array(cellCount)),HSURF:terrain};
    const fields=Object.fromEntries(Object.keys(units).map(f=>[f,{field:f,unit:units[f],sourceRunMs:f==='HSURF'?terrainValidMs:runMs,validMs:f==='HSURF'?terrainValidMs:runMs+hour*H,sourceUrl:`https://opendata.dwd.de/weather/nwp/v1/m/icon-d2/p/${f}/fixture.grib2`,sourceSha256:'b'.repeat(64),decodedSha256:sha(payloads[f])}]));
    const manifestBytes=enc({schema:'mid.aviation-surface-source.reference.v1',...id,validMs:runMs+hour*H,fields,ceilingSemantics:'numeric-base-only',coordinateSourceSha256,qualificationContractSha256});return {manifestBytes,payloads};
  });
  const plan=enc({schema:'mid.aviation-surface-run-plan.reference.v1',...id,qualificationContractSha256,coordinateSourceSha256,terrainDecodedSha256:sha(terrain),terrainValidMs,hours:slots.map(x=>x===null?null:sha(x.manifestBytes))}),planSha256=sha(plan);
  const calls=[],load=async(h,s)=>{calls.push(h);assert.equal(s,sha(slots[h].manifestBytes));return slots[h];};
  const b=await assemble(plan,planSha256,load),geometrySha256=await fingerprint(geo);
  const identity={...id,planSha256,bundleSha256:b.manifestSha256,geometrySha256,startHour:0};
  const packet=(startHour=0,g=geo)=>build({...identity,startHour},plan,b.manifestBytes,b.windows,g);
  return {geo,identity,packet,plan,b,calls,load};
}
const surface=(p)=>p.surface.features;
const change=(p,fn)=>{const x=parse(p.bytes);fn(x);const bytes=enc(x);return {bytes,sha256:sha(bytes)};};
const signed=ring=>ring.slice(1).reduce((s,p,i)=>s+(ring[i][0]-ring[0][0])*(p[1]-ring[0][1])-(p[0]-ring[0][0])*(ring[i][1]-ring[0][1]),0);
const open=async(f,start=0)=>{const p=await f.packet(start);return read(p.bytes,p.sha256,{...f.identity,startHour:start});};
test('exact original donor retained and browser wire contract has no producer imports',()=>{
  const b=readFileSync('src/aviationAreaPolygon.ts');assert.equal(createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex'),'54935745c00ecdcd35e5bdecfb7e4bb885a3f4bd');
  assert.doesNotMatch(readFileSync(join(out,'aviationAreaSurfaceRenderContract.js'),'utf8'),/require\(/);
});
test('fingerprint equals an independent little-endian encoder',async()=>{
  const g=mesh(),t=Buffer.alloc(g.triangles.length*4);g.triangles.forEach((v,i)=>t.writeUInt32LE(v,4*i));
  const expected=sha(enc({schema:'mid.aviation-render-geometry.reference.v1',gridSha256,vertexCount:g.vertexCount,cellCount:g.areas.length,verticesSha256:sha(raw(g.lonLat)),trianglesSha256:sha(t),areasSha256:sha(raw(g.areas))}));
  assert.equal(await fingerprint(g),expected);
});
test('native unknown island stays a genuine hole and separate region',async()=>{
  const f=await fixture({vis:(_,c)=>c===8||c===9?NaN:10000}),p=await open(f),r=surface(p);
  assert.equal(r.length,2);const known=r.find(x=>x.properties.status==='complete'),missing=r.find(x=>x.properties.status==='unavailable');
  assert.equal(known.properties.nativeCellCount,16);assert.equal(known.properties.coverage,1);assert.equal(known.properties.mapRank,0);assert.equal(known.geometry.coordinates.length,2);assert.ok(signed(known.geometry.coordinates[0])>0);assert.ok(signed(known.geometry.coordinates[1])<0);assert.equal(missing.properties.mapRank,null);assert.equal(missing.properties.knownWorst,null);assert.equal(missing.properties.nativeCellCount,2);
  assert.equal(p.hazards,'not-included');assert.equal(p.jets,'not-included');assert.equal(p.releaseAuthorized,false);assert.equal(p.originalBytesVerified,false);assert.equal(p.geometryQualified,false);assert.equal(p.flightAuthorization,false);
});
test('worst rank is preserved independently of prevailing rank',async()=>{
  const f=await fixture({w:1,h:1,vis:(h,c)=>h===0&&c===0?0:10000}),p=await open(f),r=surface(p);assert.equal(r.length,2);assert.ok(r.some(x=>x.properties.mapRank===0&&x.properties.knownWorst===3));
});
test('partial coverage masks map rank, keeps proven worst and hourly provenance',async()=>{
  const f=await fixture({w:1,h:1,missing:[0],vis:(h,c)=>h===1&&c===0?0:10000}),p=await open(f);assert.equal(p.sampleSources[0].sourceManifestSha256,null);assert.equal(p.sampleSources[0].validMs,runMs);assert.ok(surface(p).every(x=>x.properties.status==='partial'&&x.properties.mapRank===null));assert.ok(surface(p).some(x=>x.properties.knownWorst===3));
});
test('separate windows and exact exclusive end times; no previous-period fill',async()=>{
  const f=await fixture({missing:Array.from({length:9},(_,i)=>i)}),a=await open(f),b=await open(f,9);
  assert.equal(a.startMs,runMs);assert.equal(a.endExclusiveMs,b.startMs);assert.equal(b.endExclusiveMs,runMs+18*H);assert.ok(surface(a).every(x=>x.properties.status==='unavailable'));assert.ok(surface(b).every(x=>x.properties.status==='complete'));assert.ok(a.sampleSources.every(x=>x.sourceManifestSha256===null));
});
test('deterministic bytes, full physical areas and no raw grid in packet',async()=>{
  const f=await fixture(),a=await f.packet(),b=await f.packet();assert.deepEqual(a,b);const p=await read(a.bytes,a.sha256,f.identity);assert.equal(surface(p).reduce((n,x)=>n+x.properties.nativeCellCount,0),18);assert.equal(surface(p).reduce((n,x)=>n+x.properties.areaM2,0),171);assert.equal(p.identity.geometrySha256,f.identity.geometrySha256);assert.doesNotMatch(new TextDecoder().decode(a.bytes),/regionOfCell|rankAreaSnapshots|triangles|terrainM|boundaryEdges/);
});
test('selected polygon id resolves to identical native details',async()=>{
  const f=await fixture({w:1,h:1,vis:(h,c)=>h===2&&c===0?0:10000}),p=await open(f),r=surface(p).find(x=>x.properties.knownWorst===3);const d=await replay(r.id,f.load,f.plan,f.identity.planSha256,f.b.manifestBytes,f.identity.bundleSha256,f.b.windows,0,f.geo);assert.equal(d.regionId,r.id);assert.equal(d.nativeCellCount,r.properties.nativeCellCount);assert.equal(d.regionAreaM2,r.properties.areaM2);assert.equal(d.visibility.minimum.value,0);assert.equal(d.visibility.minimum.validMs,runMs+2*H);
});
test('geometry digest detects altered valid area and coordinates despite same grid id',async()=>{
  const f=await fixture(),a=mesh(),b=mesh();a.areas[0]+=0.5;b.lonLat[0]-=.001;for(const g of [a,b])await assert.rejects(f.packet(0,g),/geometry digest mismatch/);
});
test('coordinate and triangle validation rejects malformed interior geometry',async()=>{
  for(const mutate of [g=>g.lonLat[10]=NaN,g=>g.lonLat[1]=90,g=>g.triangles[0]=g.vertexCount,g=>{[g.triangles[0],g.triangles[1]]=[g.triangles[1],g.triangles[0]];},g=>g.areas[0]=0,g=>g.lonLat[0]=-180]){const g=mesh();mutate(g);await assert.rejects(fingerprint(g));}
});
test('geometry fingerprint snapshots nonzero typed-array offsets',async()=>{
  const g=mesh(),p=new Float64Array(g.lonLat.length+2),t=new Uint32Array(g.triangles.length+2),a=new Float64Array(g.areas.length+2);p.set(g.lonLat,1);t.set(g.triangles,1);a.set(g.areas,1);assert.equal(await fingerprint({...g,lonLat:p.subarray(1,-1),triangles:t.subarray(1,-1),areas:a.subarray(1,-1)}),await fingerprint(g));
});
test('producer snapshots all byte and geometry inputs before asynchronous verification',async()=>{
  const f=await fixture(),pending=f.packet();f.plan.fill(0);f.b.manifestBytes.fill(0);f.b.windows.forEach(w=>w.fill(0));f.geo.areas.fill(0);f.geo.lonLat.fill(0);f.geo.triangles.fill(0);const p=await pending;assert.ok(surface(await read(p.bytes,p.sha256,f.identity)).every(x=>x.properties.areaM2>0));
});
test('corruption in either MAP1 window blocks map output',async()=>{
  for(const i of [0,1]){const f=await fixture();f.b.windows[i][55]^=1;await assert.rejects(f.packet(),/Window digest/);}
});
test('wrong window, source-plan, mesh or run identity rejected',async()=>{
  const f=await fixture(),a=await f.packet();for(const delta of [{startHour:9},{planSha256:'f'.repeat(64)},{geometrySha256:'f'.repeat(64)},{runMs:runMs+3*H},{cellCount:20}])await assert.rejects(read(a.bytes,a.sha256,{...f.identity,...delta}));
});
test('digest pin rejects modified bytes, and consumer snapshots bytes and selection',async()=>{
  const f=await fixture(),p=await f.packet(),id={...f.identity},pending=read(p.bytes,p.sha256,id);p.bytes.fill(0);id.startHour=9;assert.equal((await pending).identity.startHour,0);await assert.rejects(read(p.bytes,p.sha256,f.identity),/digest mismatch/);
});
test('even rehashed false qualification or unavailable hazard claim fails semantic readback',async()=>{
  const f=await fixture(),p=await f.packet();for(const k of ['releaseAuthorized','originalBytesVerified','flightAuthorization','meteorologicalDiagnosisVerified','geometryQualified']){const a=change(p,x=>x[k]=true);await assert.rejects(read(a.bytes,a.sha256,f.identity));}for(const k of ['jets','hazards']){const a=change(p,x=>x[k]='none');await assert.rejects(read(a.bytes,a.sha256,f.identity));}
});
test('rehashed partial-as-complete, invalid rank and contradictory region totals rejected',async()=>{
  const f=await fixture(),p=await f.packet();for(const fn of [x=>x.surface.features[0].properties.coverage=.8,x=>x.surface.features[0].properties.mapRank=4,x=>x.surface.features[0].properties.knownWorst=null,x=>x.surface.features[0].properties.nativeCellCount--,x=>x.surface.features[0].id=1,x=>x.surface.features=[]]){const a=change(p,fn);await assert.rejects(read(a.bytes,a.sha256,f.identity));}
});
test('wire validator rejects invalid geometry shape and unclosed rings',async()=>{
  const f=await fixture(),p=await f.packet();for(const fn of [x=>x.surface.features[0].geometry.coordinates[0].pop(),x=>x.surface.features[0].geometry.coordinates[0][0]=[0,90],x=>x.surface.features[0].geometry.type='MultiPolygon',x=>x.surface.features[0].geometry.coordinates[0][0]=['6',48]]){const a=change(p,fn);await assert.rejects(read(a.bytes,a.sha256,f.identity));}
});
test('source-time inventory and missing-frame contradiction rejected even when rehashed',async()=>{
  const f=await fixture(),p=await f.packet();for(const fn of [x=>x.sampleSources[0].validMs+=H,x=>x.sampleSources[0].sourceManifestSha256=null,x=>x.sampleSources[0]=x.sampleSources[1],x=>x.sampleSources.pop()]){const a=change(p,fn);await assert.rejects(read(a.bytes,a.sha256,f.identity));}
});
test('oversized consumer byte input refused before parsing',async()=>{const f=await fixture();await assert.rejects(read(new Uint8Array(MAX_SURFACE_RENDER_BYTES+1),'f'.repeat(64),f.identity),/Invalid pinned render bytes/);});

const detailArgs=(f,p,regionId,g=f.geo)=>[f.identity,p.bytes,p.sha256,regionId,f.load,f.plan,f.b.manifestBytes,f.b.windows,g];
test('visible-region bridge independently pins geometry, packet and exact source replay',async()=>{
  const f=await fixture({w:1,h:1,vis:(h,c)=>h===2&&c===0?0:10000}),p=await f.packet(),r=surface(await read(p.bytes,p.sha256,f.identity)).find(x=>x.properties.knownWorst===3);f.calls.length=0;const d=await replayVisible(...detailArgs(f,p,r.id));assert.equal(d.renderSha256,p.sha256);assert.deepEqual(d.identity,f.identity);assert.equal(d.detail.visibility.minimum.value,0);assert.equal(d.detail.visibility.minimum.validMs,runMs+2*H);assert.equal(d.detail.regionId,r.id);assert.equal(f.calls.length,9);
});
test('stale or foreign map, altered geometry and unknown visible region cause no source loads',async()=>{
  const f=await fixture(),p=await f.packet(),a=await f.packet(9),g=mesh();g.areas[0]+=1;f.calls.length=0;for(const args of [detailArgs(f,a,0),detailArgs(f,p,0,g),detailArgs(f,p,999)])await assert.rejects(replayVisible(...args));assert.equal(f.calls.length,0);
});
test('visible detail bridge snapshots mutable inputs before waiting for verification',async()=>{
  const f=await fixture(),p=await f.packet(),pending=replayVisible(...detailArgs(f,p,0));f.plan.fill(0);f.b.manifestBytes.fill(0);f.b.windows.forEach(w=>w.fill(0));f.geo.areas.fill(0);f.geo.lonLat.fill(0);p.bytes.fill(0);assert.equal((await pending).detail.nativeCellCount,18);
});
test('over-budget producer polygon fails atomically rather than clipping or dropping cells',async()=>{
  const w=4200,g=mesh(w,1);for(let i=0;i<g.lonLat.length;i+=2)g.lonLat[i]=6+(g.lonLat[i]-6)*.01;
  const f=await fixture({w,h:1,geo:g});await assert.rejects(f.packet(),/over-budget region boundary/);
});

test('partial region cannot exceed the physical available source-hour denominator',async()=>{
 const f=await fixture({missing:[0,1,2,3,4,5,6,7]}),p=await f.packet(),a=change(p,x=>x.surface.features[0].properties.coverage=.9);await assert.rejects(read(a.bytes,a.sha256,f.identity),/coverage or rank/);
});
test('consumer rejects reversed exterior and degenerate repeated edges even when rehashed',async()=>{
 const f=await fixture(),p=await f.packet();for(const fn of [x=>x.surface.features[0].geometry.coordinates[0].reverse(),x=>{const r=x.surface.features[0].geometry.coordinates[0];r.splice(1,0,r[0]);}]){const a=change(p,fn);await assert.rejects(read(a.bytes,a.sha256,f.identity),/polygon winding|Repeated polygon/);}
});
