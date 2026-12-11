import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),out=mkdtempSync(join(tmpdir(),'mid-vertical-'));
after(()=>rmSync(out,{recursive:true,force:true}));
execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--noUnusedLocals','--noUnusedParameters','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaVerticalBriefing.ts']);
const {createAviationVerticalBriefing:create}=require(join(out,'aviationAreaVerticalBriefing.js'));
const {createAviationAreaFullGrid:producer,AREA_PARTITION_LAYERS:layers}=require(join(out,'aviationAreaFullGrid.js'));
const {summarizeHazard}=require(join(out,'aviationAreaOutlookCore.js'));
const H=3600000,runMs=Date.UTC(2026,11,10),gridSha256='a'.repeat(64),sourceManifestSha256='b'.repeat(64);
const absent={kind:'verified-absent'},L=(lower,upper,severity=2,reference='FL')=>({lower,upper,severity,reference}),P=(...layers)=>({kind:'present',layers});
const cl=(baseFtAmsl,topFtAmsl,cover='BKN')=>({baseFtAmsl,topFtAmsl,cover});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
function fixture(fn=()=>P(L(80,120)),kind='icing',startHour=0,altitude={reference:'FL',value:100}){
  const n=4,id={model:'icon-d2',runMs,gridSha256,cellCount:n},geo={gridSha256,vertexCount:6,triangles:Uint32Array.of(0,1,3,0,3,2,1,4,5,1,5,3),areas:Float64Array.of(1,3,2,4)},p=producer(id,startHour,geo),rows=[],frames=[];
  for(let h=startHour;h<startHour+9;h++){
    const cells=Array.from({length:n},(_,c)=>fn(h,c));if(cells.every(v=>v===undefined)){p.push(null);rows.push(null);frames.push(null);continue;}
    const hazardRank=Int8Array.from(cells,x=>x==null?-1:x.kind==='verified-absent'?0:x.kind==='present'?Math.max(...x.layers.map(l=>l.severity)):-1);
    const row={...id,validMs:runMs+h*H,sourceManifestSha256,cells,hazardRank};rows.push(row);
    p.push({...row,layers:Object.fromEntries(layers.map(k=>[k,k===kind?hazardRank:k==='surface'?new Int8Array(n).fill(1):new Int8Array(n).fill(-1)]))});
    frames.push({...row,cells:cells.map(x=>({condition:null,hazards:{[kind]:x}}))});
  }
  const manifest=p.seal();let partition;while((partition=p.nextLayer())&&partition.kind!==(kind==='clouds'?'surface':kind)){};
  const select={kind,regionId:partition.regionOfCell[0],nativeCell:0,altitude};return {manifest,partition,select,geo,rows,frames,id};
}
const start=(f,select=f.select)=>create(f.manifest,f.partition,select,f.geo);
const finish=(f,select=f.select)=>{const a=start(f,select);f.rows.forEach(x=>a.push(x));return a.finish();};
test('all known profile, original witnesses, exact height and source',()=>{const r=finish(fixture());assert.equal(r.profileCoverage,1);assert.equal(r.slice.presentAreaTime,1);assert.equal(r.slice.knownMaxSeverity,2);assert.deepEqual(r.worstObservedLayer,{nativeCell:0,validMs:runMs,sourceManifestSha256,layer:L(80,120)});assert.equal(r.releaseAuthorized,false);});
test('disjoint layers do not fill the gap',()=>{const r=finish(fixture(()=>P(L(20,50),L(130,170,3))));assert.equal(r.slice.absentAreaTime,1);assert.equal(r.slice.knownMaxSeverity,null);assert.deepEqual(r.snapshots[0].profile,P(L(20,50),L(130,170,3)));assert.equal(r.worstObservedLayer.layer.lower,130);});
test('mixed reference without matching hit is unknown, not absent',()=>{const r=finish(fixture(()=>P(L(20,50),L(500,1000,3,'ft AMSL'))));assert.equal(r.profileComplete,true);assert.equal(r.slice.unknownAreaTime,1);assert.equal(r.slice.absentAreaTime,0);});
test('mixed reference with matching hit is positive lower bound only',()=>{const r=finish(fixture(()=>P(L(100,100,1),L(500,1000,4,'ft AMSL'))));assert.equal(r.slice.presentAreaTime,1);assert.equal(r.slice.knownMaxSeverity,1);assert.equal(r.worstObservedLayer.layer.severity,4);});
test('verified absence and all missing distinct',()=>{const a=finish(fixture(()=>absent)),b=finish(fixture(()=>null));assert.equal(a.slice.absentAreaTime,1);assert.equal(a.profileCoverage,1);assert.equal(b.slice.unknownAreaTime,1);assert.equal(b.profileCoverage,0);assert.equal(b.snapshots[0].profileKnown,false);});
test('whole missing hour contributes unknown area and explicit source',()=>{const r=finish(fixture(h=>h===3?undefined:P(L(80,120))));near(r.slice.unknownAreaTime,1/9);near(r.profileCoverage,8/9);assert.equal(r.snapshots[3].sourceManifestSha256,null);});
test('exact second period and earliest tie',()=>{const r=finish(fixture(()=>P(L(80,120)), 'icing',9));assert.equal(r.worstObservedLayer.validMs,runMs+9*H);assert.equal(r.snapshots.at(-1).validMs,runMs+17*H);});
test('cloud gaps and actual paired cloud cover preserved',()=>{const r=finish(fixture(()=>[cl(100,500,'SCT'),cl(1200,3000,'OVC')],'clouds',0,{reference:'ft AMSL',value:800}));assert.equal(r.slice.absentAreaTime,1);assert.deepEqual(r.snapshots[0].profile,[cl(100,500,'SCT'),cl(1200,3000,'OVC')]);assert.equal(r.worstObservedLayer,null);});
test('empty cloud profile known absent versus null unknown',()=>{const r=finish(fixture((h,c)=>c===0?[]:null,'clouds',0,{reference:'ft AMSL',value:1000}));near(r.profileCoverage,.1);near(r.slice.absentAreaTime,.1);near(r.slice.unknownAreaTime,.9);assert.equal(r.snapshots[0].profileKnown,true);});
test('cloud overlap counts cell once, not layers',()=>{const r=finish(fixture(()=>[cl(0,1000),cl(500,1500)],'clouds',0,{reference:'ft AMSL',value:800}));assert.equal(r.slice.presentAreaTime,1);});
test('cloud FL query rejected without pressure conversion',()=>{const f=fixture(()=>[],'clouds',0,{reference:'ft AMSL',value:800});assert.throws(()=>start(f,{...f.select,altitude:{reference:'FL',value:80}}));});
test('invalid cloud row is transactional',()=>{const f=fixture(()=>[cl(0,1000)],'clouds',0,{reference:'ft AMSL',value:800}),a=start(f);assert.throws(()=>a.push({...f.rows[0],cells:[[],[],[],[cl(100,0)]]}));f.rows.forEach(x=>a.push(x));assert.equal(a.finish().profileComplete,true);});
test('invalid hazards and rank mismatch do not consume slot',()=>{const f=fixture(),a=start(f);for(const cells of [[P(L(80,70)),null,null,null],[P(L(0,100,5)),null,null,null],[P(),null,null,null],[absent,absent,absent,absent]])assert.throws(()=>a.push({...f.rows[0],cells}));f.rows.forEach(x=>a.push(x));assert.equal(a.finish().profileComplete,true);});
test('CB intensity cannot exceed presence rank',()=>{const f=fixture(()=>P(L(80,120,1)),'cb'),a=start(f);assert.throws(()=>a.push({...f.rows[0],cells:Array(4).fill(P(L(80,120,2)))}));f.rows.forEach(x=>a.push(x));assert.equal(a.finish().slice.knownMaxSeverity,1);});
test('foreign source model grid and time rejected',()=>{const f=fixture(),a=start(f);for(const e of [{model:'icon-d2-ruc'},{validMs:runMs+H},{gridSha256:'c'.repeat(64)},{sourceManifestSha256:'c'.repeat(64)}])assert.throws(()=>a.push({...f.rows[0],...e}));assert.throws(()=>a.push(null));f.rows.forEach(x=>a.push(x));a.finish();});
test('foreign region, geometry and altitude rejected',()=>{const f=fixture();assert.throws(()=>start(f,{...f.select,nativeCell:4}));assert.throws(()=>start(f,{...f.select,regionId:10}));assert.throws(()=>start(f,{...f.select,altitude:{reference:'FL',value:NaN}}));assert.throws(()=>create(f.manifest,f.partition,f.select,{...f.geo,areas:Float64Array.of(99,3,2,4)}));});
test('premature finish, extra frame and repeated finish rejected',()=>{const f=fixture(),a=start(f);assert.throws(()=>a.finish());f.rows.forEach(x=>a.push(x));assert.throws(()=>a.push(null));a.finish();assert.throws(()=>a.finish());});
test('independent partition totals and peaks checked',()=>{for(const key of ['areaTimeFractions','peakAreaFractions']){const f=fixture();f.partition[key][2]=0;assert.throws(()=>finish(f),/statistics/);}});
test('selected profile is copied; later source mutation cannot alter witness',()=>{const f=fixture(),a=start(f);a.push(f.rows[0]);f.rows[0].cells[0].layers[0].lower=-999;f.rows.slice(1).forEach(x=>a.push(x));const r=a.finish();assert.equal(r.snapshots[0].profile.layers[0].lower,80);assert.equal(r.worstObservedLayer.layer.lower,80);});
test('over-budget cell fails closed, no truncation',()=>{const f=fixture(),a=start(f);assert.throws(()=>a.push({...f.rows[0],cells:[P(...Array(257).fill(L(80,120))),...f.rows[0].cells.slice(1)]}),/budget/);});
test('250 deterministic regional comparisons to independent height oracle and canonical hazard summary',()=>{let seed=123456;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);for(let z=0;z<250;z++){
 const kind=['icing','turbulence','cat','cb'][z%4],f=fixture(()=>{const v=random();if(v<.2)return null;if(v<.4)return absent;const a=20+Math.floor(random()*150),s=kind==='cb'?1:1+Math.floor(random()*4);return P(L(a,a+40,s),...(random()<.3?[L(1000,2000,s,'ft AMSL')]:[]));},kind,z%2?9:0),r=finish(f),indices=[0,1,2,3].filter(c=>f.partition.regionOfCell[c]===f.select.regionId),area=indices.reduce((s,c)=>s+f.geo.areas[c],0);let present=0,none=0,unknown=0,peak=0;
 for(const row of f.rows){let hp=0;for(const c of indices){const x=row?.cells[c],a=f.geo.areas[c];if(x==null)unknown+=a;else if(x.kind==='verified-absent')none+=a;else if(x.layers.some(l=>l.reference==='FL'&&l.lower<=100&&l.upper>=100)){present+=a;hp+=a;}else if(x.layers.some(l=>l.reference!=='FL'))unknown+=a;else none+=a;}peak=Math.max(peak,hp);}
 near(r.slice.presentAreaTime,present/(area*9));near(r.slice.absentAreaTime,none/(area*9));near(r.slice.unknownAreaTime,unknown/(area*9));near(r.slice.peakPresentArea,peak/area);const canonical=summarizeHazard({...f.id,cellAreaM2:[...f.geo.areas]},[f.manifest.startHour,f.manifest.startHour+9],f.frames,indices,kind);near(r.profileCoverage,canonical.coverage);assert.equal(r.worstObservedLayer?.layer.severity??null,canonical.maxSeverity>0?canonical.maxSeverity:null);
}});
