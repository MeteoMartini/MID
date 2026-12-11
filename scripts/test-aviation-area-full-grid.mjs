import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
const out=mkdtempSync(join(tmpdir(),'mid-fullgrid-'));after(()=>rmSync(out,{recursive:true,force:true}));
const require=createRequire(import.meta.url);
execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--noUnusedLocals','--noUnusedParameters','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaFullGrid.ts','src/aviationAreaMapReference.ts'],{stdio:'inherit'});
const {createAviationAreaFullGrid:create,AREA_PARTITION_LAYERS:layers}=require(join(out,'aviationAreaFullGrid.js'));
const {buildAviationAreaMapReference:oracle}=require(join(out,'aviationAreaMapReference.js'));
const {conditionRank}=require(join(out,'aviationAreaOutlookCore.js'));
const H=3600000,runMs=Date.UTC(2026,11,10),gridSha256='a'.repeat(64),hash='c'.repeat(64);
function fixture(w=3,h=3){
  const vertices=[],triangles=[],centres=[];
  for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)vertices.push(7+x*.028,50+y*.018);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=y*(w+1)+x,b=a+1,c=a+w+1,d=c+1;for(const t of [[a,b,d],[a,d,c]]){triangles.push(...t);centres.push(t.reduce((s,z)=>s+vertices[z*2],0)/3,t.reduce((s,z)=>s+vertices[z*2+1],0)/3);}}
  const n=triangles.length/3,areas=Float64Array.from({length:n},(_,i)=>1+i%7),id={model:'icon-d2',runMs,gridSha256,cellCount:n};
  const geo={gridSha256,vertexCount:vertices.length/2,triangles:Uint32Array.from(triangles),areas};
  const grid={model:id.model,runMs,gridSha256,cellAreaM2:[...areas]},geometry={gridSha256,vertices:Float64Array.from(vertices),centres:Float64Array.from(centres),triangles:geo.triangles};
  const slot=(hour,fn=()=>0)=>({...id,validMs:runMs+hour*H,sourceManifestSha256:hash,layers:Object.fromEntries(layers.map(k=>[k,Int8Array.from({length:n},(_,c)=>fn(k,c,hour))]))});
  return {id,geo,grid,geometry,slot,n};
}
const finish=(p)=>{const manifest=p.seal(),data=[];for(let l;(l=p.nextLayer())!==null;)data.push(l);return {manifest,data};};
const build=(f=fixture(),fn=()=>0,start=0)=>{const p=create(f.id,start,f.geo);for(let h=start;h<start+9;h++)p.push(f.slot(h,fn));return finish(p);};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,`${a} != ${b}`);
const condition=r=>r<0?null:{visM:[10000,6000,2000,0][r],ceiling:{kind:'verified-absent'},ww:0,clouds:[]};
const hazard=r=>r<0?null:r===0?{kind:'verified-absent'}:{kind:'present',layers:[{severity:r,lower:40,upper:80,reference:'FL'}]};
function compare(f,slots){
  const reference=oracle(f.grid,f.geometry,slots.map(s=>s===null?null:{sourceManifestSha256:s.sourceManifestSha256,frame:{...f.id,validMs:s.validMs,cells:Array.from({length:f.n},(_,c)=>({condition:condition(s.layers.surface[c]),hazards:Object.fromEntries(layers.slice(1).map(k=>[k,hazard(s.layers[k][c])]))}))}}),Array(18).fill(null));
  for(const start of [0,9]){
    const p=create(f.id,start,f.geo);for(const s of slots.slice(start,start+9))p.push(s);const {manifest,data}=finish(p),ref=reference.periods[start/9];
    assert.deepEqual(manifest.sampleSources,ref.sampleSources);
    for(const l of data){const surf=l.kind==='surface',q=surf?ref.surface:ref.hazards.find(x=>x.kind===l.kind);assert.deepEqual(l.regionOfCell,q.regionOfCell);assert.equal(l.regionKeys.length,q.regions.length);if(surf){assert.deepEqual(l.boundaryOffsets,q.boundaryOffsets);assert.deepEqual(l.boundaryEdges,q.boundaryEdges);}
      for(const r of q.regions){const i=r.id;near(l.coverage[i],r.coverage);assert.equal(l.regionCellCount[i],r.cellCount);assert.equal(l.knownCount[i]===r.cellCount*9,r.complete);assert.equal(l.worst[i],(surf?r.worstRank:r.maxSeverity)??-1);assert.equal(l.mapRank[i],(surf?r.mapRank:r.mapSeverity)??-1);const fs=surf?r.rankFractions:r.areaTimeFractions;for(let k=0;k<l.bins;k++){near(l.areaTimeFractions[i*l.bins+k],fs[k]);if(!surf)near(l.peakAreaFractions[i*l.bins+k],r.peakAreaFractions[k]);}if(surf){assert.deepEqual([l.prevailingLower[i],l.prevailingUpper[i]],r.prevailingRange);if(r.worstRank!==null)near(l.peakAreaFractions[i*l.bins+r.worstRank],r.worstPeakArea);}}
    }
  }
}
test('canonical diagnostic class conversion fixture',()=>{for(let i=-1;i<4;i++)assert.equal(conditionRank(condition(i)),i<0?null:i)});
test('all unknown, no zero or false authorization',()=>{const f=fixture(),p=create(f.id,0,f.geo);for(let h=0;h<9;h++)p.push(null);const {manifest,data}=finish(p);assert.ok(manifest.sampleSources.every(s=>s.sourceManifestSha256===null));for(const l of data){assert.equal(l.regionKeys.length,1);assert.equal(l.worst[0],-1);assert.equal(l.mapRank[0],-1);assert.equal(l.coverage[0],0);assert.equal(l.knownCount[0],0);assert.equal(l.releaseAuthorized,false);}});
test('all known zero has explicit full coverage',()=>{for(const l of build().data){assert.equal(l.worst[0],0);assert.equal(l.mapRank[0],0);assert.equal(l.coverage[0],1);assert.equal(l.peakAreaFractions[0],1);}});
test('partial positive retains extreme, partial zero is unknown for display',()=>{const {data}=build(fixture(),(k,c,h)=>h===0?(k==='turbulence'?4:0):-1);assert.equal(data[0].mapRank[0],-1);assert.equal(data[1].mapRank[0],-1);assert.equal(data[2].mapRank[0],4);near(data[2].coverage[0],1/9);assert.equal(data[2].peakAreaFractions[4],1);});
test('two windows exact time, no +18 as sample',()=>{const f=fixture(),{manifest}=build(f,()=>0,9);assert.equal(manifest.sampleSources[0].validMs,runMs+9*H);assert.equal(manifest.sampleSources[8].validMs,runMs+17*H);assert.equal(manifest.endExclusiveMs,runMs+18*H);});
test('full reference parity for adversarial island/point-only contact and mixed hazard periods',()=>{const f=fixture(4,4);compare(f,Array.from({length:18},(_,h)=>h===4?null:f.slot(h,(k,c,h)=>c===8?-1:k==='surface'?(c===0||c===6?3:0):k==='cb'?(c===6?1:0):h===10?4:c%3===0?0:-1)));});
test('250 deterministic randomized two-window oracle comparisons',()=>{let seed=123456;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};for(let i=0;i<250;i++){const f=fixture(1+random(4),1+random(4));const slots=Array.from({length:18},(_,h)=>random(7)===0?null:f.slot(h,(k)=>random(k==='surface'?5:k==='cb'?3:6)-1));compare(f,slots);}});
test('exact integer area-time ties preserve adverse median',()=>{const f=fixture(1,1);f.geo.areas.set([1,1]);f.grid.cellAreaM2=[1,1];compare(f,Array.from({length:18},(_,h)=>f.slot(h,(k,c,h)=>k==='surface'?(h<4?3:h===4?c===0?3:-1:0):0)));});
test('fractional weights never mark incomplete as complete',()=>{const f=fixture(1,1);f.geo.areas.set([.1,.2]);const {data}=build(f,(k,c,h)=>c===0&&h===0?-1:0);for(const l of data){assert.equal(l.mapRank[l.regionOfCell[0]],-1);assert.equal(l.knownCount[l.regionOfCell[0]],8);assert.equal(l.mapRank[l.regionOfCell[1]],0);}});
test('hazard boundary exact and unknown island retained',()=>{const f=fixture(3,3),{data}=build(f,(k,c)=>c===8?-1:0);for(const l of data){assert.equal(l.regionCellCount.reduce((a,b)=>a+b,0),f.n);assert.equal(l.regionCellCount[l.regionOfCell[8]],1);assert.equal(l.boundaryOffsets.at(-1)*2,l.boundaryEdges.length);}});
test('caller mutation after push cannot modify stored classification',()=>{const f=fixture(),p=create(f.id,0,f.geo),s=f.slot(0,()=>0);p.push(s);s.layers.surface.fill(3);s.layers.icing.fill(4);f.geo.areas.fill(99);f.geo.triangles.fill(0);for(let h=1;h<9;h++)p.push(f.slot(h));const {data}=finish(p);assert.equal(data[0].worst[0],0);assert.equal(data[1].worst[0],0);assert.ok(data[0].regionAreaM2[0]<99*f.n);});
for(const [name,mutate] of [['model',s=>s.model='other'],['run',s=>s.runMs+=H],['time',s=>s.validMs+=H],['hash',s=>s.gridSha256='x'],['count',s=>s.cellCount++],['source',s=>s.sourceManifestSha256='bad'],['CB rank',s=>s.layers.cb[0]=2],['surface rank',s=>s.layers.surface[0]=4],['negative rank',s=>s.layers.cat[0]=-2],['short layer',s=>s.layers.icing=new Int8Array(1)],['missing layer',s=>delete s.layers.turbulence]])test(`atomic rejection: ${name}`,()=>{const f=fixture(),p=create(f.id,0,f.geo),s=f.slot(0);mutate(s);assert.throws(()=>p.push(s));for(let h=0;h<9;h++)p.push(f.slot(h));assert.equal(finish(p).data[0].mapRank[0],0);});
for(const [name,mutate] of [['foreign geometry',f=>f.geo.gridSha256='b'.repeat(64)],['zero area',f=>f.geo.areas[0]=0],['overflow area',f=>f.geo.areas[0]=Number.MAX_VALUE],['bad triangle',f=>f.geo.triangles[0]=99],['invalid run',f=>f.id.runMs+=H]])test(`reject ${name}`,()=>{const f=fixture();mutate(f);assert.throws(()=>create(f.id,0,f.geo));});
test('state machine refuses early drain, early seal, excess or repeated push',()=>{const f=fixture(),p=create(f.id,0,f.geo);assert.throws(()=>p.nextLayer());assert.throws(()=>p.seal());for(let h=0;h<9;h++)p.push(f.slot(h));assert.throws(()=>p.push(null));const result=finish(p);assert.equal(result.data.length,5);assert.equal(p.nextLayer(),null);assert.throws(()=>p.seal());assert.throws(()=>p.push(null));});
test('all hazard boundaries equal independent native undirected-edge inventory',()=>{const f=fixture(4,4),{data}=build(f,(k,c,h)=>c%5===0?-1:k==='cb'?c%2:k==='surface'?c%4:(c+h)%5);const t=f.geo.triangles,edges=new Map();for(let c=0;c<f.n;c++)for(let j=0;j<3;j++){const a=t[3*c+j],b=t[3*c+(j+1)%3],key=`${Math.min(a,b)}:${Math.max(a,b)}`;const row=edges.get(key)??[];row.push({c,a,b});edges.set(key,row);}for(const l of data){const expected=Array.from({length:l.regionKeys.length},()=>[]);for(const row of edges.values())for(const e of row)if(row.length===1||l.regionOfCell[row[0].c]!==l.regionOfCell[row[1].c])expected[l.regionOfCell[e.c]].push(`${e.a}:${e.b}`);for(let r=0;r<expected.length;r++){const actual=[];for(let i=l.boundaryOffsets[r];i<l.boundaryOffsets[r+1];i++)actual.push(`${l.boundaryEdges[2*i]}:${l.boundaryEdges[2*i+1]}`);assert.deepEqual(actual.sort(),expected[r].sort());}}});
test('fractional exact-boundary ambiguity is not displayed as complete',()=>{const f=fixture(1,1);f.geo.areas.set([.1,.1]);const {data}=build(f,(k,c,h)=>k==='surface'?(h<4?3:h===4?c===0?3:-1:0):0);const r=data[0];assert.equal(r.regionKeys.length,2);const partial=r.regionOfCell[1];assert.equal(r.mapRank[partial],-1);assert.ok(r.prevailingLower[partial]<=r.prevailingUpper[partial]);});
