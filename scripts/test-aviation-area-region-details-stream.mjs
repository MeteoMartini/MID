import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
const out=mkdtempSync(join(tmpdir(),'mid-details-'));after(()=>rmSync(out,{recursive:true,force:true}));
const require=createRequire(import.meta.url);
execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--strict','--noUnusedLocals','--noUnusedParameters','--target','ES2022','--module','commonjs','--outDir',out,'src/aviationAreaRegionDetailsStream.ts'],{stdio:'inherit'});
const {createAviationRegionDetailsStream:create}=require(join(out,'aviationAreaRegionDetailsStream.js'));
const {createAviationAreaFullGrid:producer,AREA_PARTITION_LAYERS:layers}=require(join(out,'aviationAreaFullGrid.js'));
const {conditionRank,summarizeConditions,aviationMetricRank}=require(join(out,'aviationAreaOutlookCore.js'));
const H=3600000,runMs=Date.UTC(2026,11,10),gridSha256='a'.repeat(64),sha='b'.repeat(64);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
const defaultCondition={visM:6000,ceiling:{kind:'base',amslM:1400,terrainM:100},ww:45,clouds:null};
function fixture(fn=()=>defaultCondition,startHour=0,weights=[1,3,2,4]){
  const n=weights.length,triangles=Uint32Array.from([0,1,3,0,3,2,1,4,5,1,5,3].slice(0,n*3)),areas=Float64Array.from(weights),terrainM=new Float64Array(n).fill(100);
  const id={model:'icon-d2',runMs,gridSha256,cellCount:n},geo={gridSha256,vertexCount:6,triangles,areas,terrainM},grid={...id,cellAreaM2:[...areas]};
  const p=producer(id,startHour,geo),rows=[],frames=[];
  for(let h=startHour;h<startHour+9;h++){
    const cs=Array.from({length:n},(_,c)=>fn(h,c));if(cs.every(v=>v===undefined)){p.push(null);rows.push(null);frames.push(null);continue;}
    const validMs=runMs+h*H,sourceManifestSha256=sha,slot={...id,validMs,sourceManifestSha256,visM:Float64Array.from(cs,c=>c?.visM??NaN),ceilingAmslM:Float64Array.from(cs,c=>c?.ceiling?.kind==='base'?c.ceiling.amslM:NaN),ceilingState:Uint8Array.from(cs,c=>c?.ceiling?.kind==='base'?1:c?.ceiling?.kind==='verified-absent'?2:0),ww:Int16Array.from(cs,c=>c?.ww??-1),surfaceRank:Int8Array.from(cs,c=>conditionRank(c??null)??-1)};
    p.push({...slot,layers:Object.fromEntries(layers.map(k=>[k,k==='surface'?slot.surfaceRank:new Int8Array(n).fill(-1)]))});rows.push(slot);frames.push({...id,validMs,cells:cs.map(condition=>({condition:condition??null}))});
  }
  return {id,geo,grid,rows,frames,manifest:p.seal(),partition:p.nextLayer()};
}
const start=(f,r=0)=>create(f.manifest,f.partition,r,f.geo);
const finish=(f,r=0)=>{const a=start(f,r);f.rows.forEach(x=>a.push(x));return a.finish();};
test('constant region minima, cell/time provenance, separate units',()=>{const f=fixture(),d=finish(f);assert.equal(d.nativeCellCount,4);assert.deepEqual(d.visibility.minimum,{value:6000,nativeCell:0,validMs:runMs,sourceManifestSha256:sha});assert.equal(d.ceiling.minimum.amslM,1400);assert.equal(d.ceiling.minimum.terrainM,100);near(d.ceiling.minimum.value,1300/.3048);assert.equal(d.visibility.minimumBand,1);assert.equal(d.visibility.minimumBandQualifier,'PREV');assert.equal(d.weather.codes[0].code,45);assert.equal(d.releaseAuthorized,false);});
test('distinct minima retain distinct original witnesses within region',()=>{const f=fixture((h,c)=>({...defaultCondition,visM:h===2&&c===2?5001:6000,ceiling:{kind:'base',amslM:h===4&&c===3?1100:1400,terrainM:100}})),d=finish(f);assert.equal(d.visibility.minimum.nativeCell,2);assert.equal(d.visibility.minimum.validMs,runMs+2*H);assert.equal(d.ceiling.minimum.nativeCell,3);assert.equal(d.ceiling.minimum.validMs,runMs+4*H);});
test('all missing slots stay unknown',()=>{const d=finish(fixture(()=>undefined));assert.equal(d.visibility.minimum,null);assert.equal(d.visibility.status,'unavailable');assert.equal(d.ceiling.coverage,0);assert.equal(d.weather.complete,false);assert.deepEqual(d.weather.codes,[]);});
test('verified absent ceiling distinct from missing and zero',()=>{const d=finish(fixture(()=>({...defaultCondition,ceiling:{kind:'verified-absent'}})));assert.equal(d.ceiling.complete,true);assert.equal(d.ceiling.minimum,null);assert.equal(d.ceiling.absentFraction,1);assert.deepEqual(d.ceiling.bandAreaTimeFractions,[0,0,0,0]);});
test('true zero visibility and zero AGL preserved',()=>{const d=finish(fixture(()=>({...defaultCondition,visM:0,ceiling:{kind:'base',amslM:100,terrainM:100},ww:0})));assert.equal(d.visibility.minimum.value,0);assert.equal(d.ceiling.minimum.value,0);assert.equal(d.weather.codes[0].code,0);});
test('visibility known despite missing ceiling',()=>{const d=finish(fixture(()=>({...defaultCondition,ceiling:null})));assert.equal(d.visibility.complete,true);assert.equal(d.ceiling.status,'unavailable');});
test('ceiling known despite missing visibility',()=>{const d=finish(fixture(()=>({...defaultCondition,visM:null})));assert.equal(d.visibility.complete,false);assert.equal(d.ceiling.complete,true);});
test('missing whole hour remains in denominator',()=>{const d=finish(fixture(h=>h===3?undefined:defaultCondition));near(d.visibility.coverage,8/9);assert.equal(d.visibility.complete,false);near(d.weather.coverage,8/9);});
test('second period exact start, never +18 snapshot',()=>{const f=fixture(()=>defaultCondition,9),d=finish(f);assert.equal(d.visibility.minimum.validMs,runMs+9*H);assert.equal(d.sampleSources.at(-1).validMs,runMs+17*H);});
test('different regions are not pooled',()=>{const f=fixture((h,c)=>({...defaultCondition,visM:c<2?10000:100}));assert.equal(f.partition.regionKeys.length,2);assert.equal(finish(f,0).visibility.minimum.value,10000);assert.equal(finish(f,1).visibility.minimum.value,100);});
test('reject foreign model, time, hash and source without consuming slot',()=>{const f=fixture(),a=start(f);for(const edit of [{model:'icon-d2-ruc'},{validMs:runMs+H},{gridSha256:'c'.repeat(64)},{sourceManifestSha256:'c'.repeat(64)},{runMs:runMs+H}])assert.throws(()=>a.push({...f.rows[0],...edit}));f.rows.forEach(x=>a.push(x));assert.equal(a.finish().visibility.complete,true);});
test('reject missing declared hour and invented source',()=>{const f=fixture(),a=start(f);assert.throws(()=>a.push(null));const g=fixture(()=>undefined);assert.throws(()=>start(g).push(f.rows[0]));});
test('reject malformed values, contradictory ceiling state and rank',()=>{const f=fixture(),a=start(f);for(const edit of [{visM:Float64Array.of(-1,6000,6000,6000)},{visM:Float64Array.of(Infinity,6000,6000,6000)},{ceilingState:Uint8Array.of(3,1,1,1)},{ceilingState:Uint8Array.of(2,1,1,1)},{ceilingAmslM:Float64Array.of(99,1400,1400,1400)},{ww:Int16Array.of(100,45,45,45)},{surfaceRank:Int8Array.of(0,1,1,1)}])assert.throws(()=>a.push({...f.rows[0],...edit}));f.rows.forEach(x=>a.push(x));assert.equal(a.finish().visibility.knownCount,36);});
test('reject early finish, extra frame and repeated finish',()=>{const f=fixture(),a=start(f);assert.throws(()=>a.finish());f.rows.forEach(x=>a.push(x));assert.throws(()=>a.push(null));a.finish();assert.throws(()=>a.finish());});
test('foreign partition and invalid area are rejected',()=>{const f=fixture();assert.throws(()=>create(f.manifest,{...f.partition,kind:'icing'},0,f.geo));assert.throws(()=>create(f.manifest,f.partition,999,f.geo));assert.throws(()=>create(f.manifest,f.partition,0,{...f.geo,areas:Float64Array.of(100,3,2,4)}));});
test('cross-check aggregated classification against actual partition',()=>{const f=fixture();f.partition.areaTimeFractions[1]=0;assert.throws(()=>finish(f),/class totals/);});
test('independent source/geometry copies protect later changes',()=>{const f=fixture(),a=start(f);f.geo.terrainM.fill(1400);f.geo.areas.fill(1000);f.manifest.sampleSources[0].sourceManifestSha256='c'.repeat(64);f.rows.forEach(x=>a.push(x));near(a.finish().ceiling.minimum.value,1300/.3048);});
test('250 deterministic regional comparisons with existing object oracle and independent bands',()=>{let seed=42;const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%n;for(let i=0;i<250;i++){
  const f=fixture(()=>{if(rand(9)===0)return null;return {visM:[null,0,1499,1500,5000,8000][rand(6)],ceiling:[null,{kind:'verified-absent'},{kind:'base',amslM:100+rand(2000),terrainM:100}][rand(3)],ww:[null,0,45,95][rand(4)],clouds:null};},i%2?9:0,[.1,.2,2,4]);
  for(let r=0;r<f.partition.regionKeys.length;r++){const d=finish(f,r),cells=[...f.partition.regionOfCell.keys()].filter(c=>f.partition.regionOfCell[c]===r),w=[f.manifest.startHour,f.manifest.startHour+9],o=summarizeConditions(f.grid,w,f.frames,cells);near(d.visibility.coverage,o.visibilityCoverage);near(d.ceiling.coverage,o.ceilingCoverage);near(d.weather.coverage,o.weatherCoverage);assert.equal(d.visibility.minimum?.value??null,o.minimumVisibility?.value??null);assert.equal(d.ceiling.minimum?.value??null,o.minimumCeiling?.value??null);assert.deepEqual(d.weather.codes.map(x=>x.code),o.weather.map(x=>x.code));for(const [j,x] of d.weather.codes.entries())near(x.areaTime,o.weather[j].areaTime);
  for(const [kind,m] of [['visibility-m',d.visibility],['ceiling-ft-agl',d.ceiling]]){const bins=[0,0,0,0],peaks=[0,0,0,0];for(const frame of f.frames){const hour=[0,0,0,0];for(const c of cells){const cond=frame?.cells[c]?.condition;const val=kind==='visibility-m'?cond?.visM:cond?.ceiling?.kind==='base'?(cond.ceiling.amslM-cond.ceiling.terrainM)/.3048:null;if(val!=null)hour[aviationMetricRank(kind,val)]+=f.geo.areas[c];}for(let b=0;b<4;b++){bins[b]+=hour[b];peaks[b]=Math.max(peaks[b],hour[b]);}}for(let b=0;b<4;b++)near(m.bandAreaTimeFractions[b],bins[b]/(9*d.regionAreaM2));if(m.minimumBand!==null)near(m.minimumBandPeakArea,peaks[m.minimumBand]/d.regionAreaM2);}
  }
}});
