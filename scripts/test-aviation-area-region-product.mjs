import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = mkdtempSync(join(tmpdir(), 'mid-aviation-region-'));
after(() => rmSync(out, { recursive: true, force: true }));
const require = createRequire(import.meta.url);
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '--strict', '--noUnusedLocals', '--noUnusedParameters', '--target', 'ES2022', '--module', 'commonjs', '--outDir', out, 'src/aviationAreaRegionProduct.ts'], { cwd: root, stdio: 'inherit' });
const { buildAviationRegionReference, MAX_REFERENCE_REGION_CELLS } = require(join(out, 'aviationAreaRegionProduct.js'));
const { aviationMetricRank, conditionRank, ceilingAglFt } = require(join(out, 'aviationAreaOutlookCore.js'));
const H = 3600000, run = Date.UTC(2026, 11, 10), gridSha256 = 'a'.repeat(64);
const grid = { model: 'icon-d2', runMs: run, gridSha256, cellAreaM2: [5, 1, 4] };
const condition = (visM = 10000, feet = 4000, ww = 0) => ({ visM, ceiling: { kind: 'base', amslM: feet * .3048, terrainM: 0 }, ww, clouds: [] });
const sample = (c = condition(), hazards) => ({ condition: c, hazards });
const inventory = (fn = () => sample(), g = grid) => Array.from({ length: 18 }, (_, h) => ({ model: g.model, runMs: g.runMs, validMs: g.runMs + h * H, gridSha256: g.gridSha256, cells: g.cellAreaM2.map((_, i) => fn(h, i)) }));
const build = (frames = inventory(), cells = [2, 0], g = grid) => buildAviationRegionReference(g, 'region-1', cells, frames);
const hazard = (p, kind) => p.hazards.find(h => h.kind === kind);

test('canonical diagnostic bands shared with combined rank and exact 500-ft boundary', () => {
  assert.deepEqual([0,1499,1500,4999,5000,7999,8000].map(v=>aviationMetricRank('visibility-m',v)),[3,3,2,2,1,1,0]);
  assert.deepEqual([0,499,500,1499,1500,3000,3001].map(v=>aviationMetricRank('ceiling-ft-agl',v)),[3,3,2,2,1,1,0]);
  for(const feet of [0,500,1500,3000,3001]) assert.equal(conditionRank(condition(10000,feet)),aviationMetricRank('ceiling-ft-agl',feet));
  assert.equal(ceilingAglFt({kind:'base',amslM:152.4,terrainM:0}),500);
});
test('invalid metric and overflowing AGL difference are not valid bands', () => {
  for(const v of [-1,NaN,Infinity]) assert.throws(()=>aviationMetricRank('visibility-m',v));
  assert.throws(()=>aviationMetricRank('bad',100));
  assert.equal(ceilingAglFt({kind:'base',amslM:Number.MAX_VALUE,terrainM:-Number.MAX_VALUE}),null);
});
test('both periods have one common identity, exact UTC bounds, and no +18 weight', () => {
  const r=build(); assert.equal(r.model,'icon-d2'); assert.equal(r.runMs,run); assert.equal(r.gridSha256,gridSha256);
  assert.deepEqual(r.periods.map(p=>[p.startMs,p.endExclusiveMs,p.expectedSnapshots]),[[run,run+9*H,9],[run+9*H,run+18*H,9]]);
  assert.equal(r.regionAreaM2,9); assert.equal(r.nativeCellCount,2);
  assert.throws(()=>build(inventory().concat([null])));
});
test('minimum native witnesses survive subset order and separate times', () => {
  const r=build(inventory((h,i)=>sample(condition(h===1&&i===2?0:10000,h===3&&i===0?0:4000))));
  assert.deepEqual(r.periods[0].surface.visibility.minimum,{value:0,hour:1,nativeCell:2,validMs:run+H});
  assert.deepEqual(r.periods[0].surface.ceiling.minimum,{value:0,hour:3,nativeCell:0,validMs:run+3*H});
  assert.equal(r.periods[1].surface.visibility.minimum.nativeCell,0);
});
test('second period cannot borrow first-period data', () => {
  const frames=inventory(); frames.fill(null,9); const r=build(frames);
  assert.equal(r.periods[0].surface.mapRank,0); assert.equal(r.periods[1].surface.status,'unavailable');
  assert.equal(r.periods[1].surface.mapRank,null); assert.equal(r.periods[1].surface.visibility.minimum,null);
});
test('partial favorable surface is masked while proven worst remains visible in detail', () => {
  const frames=inventory((h,i)=>h===0&&i===2?sample(condition(100)):sample()); frames[1]=null;
  const p=build(frames).periods[0]; assert.equal(p.surface.status,'partial'); assert.equal(p.surface.prevailingRank,0);
  assert.equal(p.surface.mapRank,null); assert.equal(p.surface.worstRank,3);
});
test('true absent ceiling distinct from missing and numerical zero', () => {
  const r=build(inventory((h,i)=>sample({...condition(),ceiling:h<9?{kind:'verified-absent'}:i===2?null:{kind:'base',amslM:0,terrainM:0}})));
  assert.equal(r.periods[0].surface.ceiling.prevailing.kind,'verified-absent'); assert.equal(r.periods[0].surface.ceiling.minimum,null);
  assert.equal(r.periods[1].surface.ceiling.minimum.value,0); assert.equal(r.periods[1].surface.ceiling.status,'partial');
});
test('independent weather and cloud coverage are retained even without visibility', () => {
  const p=build(inventory(()=>sample({...condition(null),ww:45,clouds:[]}))).periods[0];
  assert.equal(p.surface.coverage,0); assert.equal(p.surface.weatherCoverage,1); assert.equal(p.surface.cloudCoverage,1);
  assert.deepEqual(p.surface.weather,[{code:45,areaTime:1,qualifier:'PREV'}]);
});
test('area-time versus peak instantaneous extent and qualifier use physical areas', () => {
  const p=build(inventory((h,i)=>sample(condition(h===0&&i===2?100:10000)))).periods[0];
  assert.equal(p.surface.visibility.minimumBandPeakArea,4/9); assert.equal(p.surface.visibility.minimumBandAreaTime,4/81);
  assert.equal(p.surface.visibility.minimumBandQualifier,'FRQ');
});
test('complete absence, partial absence, positive extreme and unknown hazard stay distinct', () => {
  const absent={kind:'verified-absent'}, severe={kind:'present',layers:[{severity:4,lower:100,upper:200,reference:'FL'}]};
  const p=build(inventory((h,i)=>sample(condition(),{icing:absent,turbulence:h===0&&i===2?severe:null,cb:h===0?absent:null}))).periods[0];
  assert.equal(hazard(p,'icing').mapSeverity,0); assert.equal(hazard(p,'icing').status,'complete');
  assert.equal(hazard(p,'turbulence').mapSeverity,4); assert.equal(hazard(p,'turbulence').status,'partial');
  assert.equal(hazard(p,'cb').maxSeverity,0); assert.equal(hazard(p,'cb').mapSeverity,null);
  assert.equal(hazard(p,'cat').mapSeverity,null); assert.equal(hazard(p,'cat').status,'unavailable');
});
test('CB intensity misuse and inverted layer are not qualified hazards', () => {
  const p=build(inventory(()=>sample(condition(),{cb:{kind:'present',layers:[{severity:4,lower:100,upper:200,reference:'FL'}]},icing:{kind:'present',layers:[{severity:1,lower:200,upper:100,reference:'FL'}]}}))).periods[0];
  assert.equal(hazard(p,'cb').mapSeverity,null); assert.equal(hazard(p,'icing').mapSeverity,null);
});
test('mixed model, run, grid, validity, and native cell count are rejected', () => {
  for(const mutation of [{model:'icon-d2-ruc'},{runMs:run+H},{gridSha256:'b'.repeat(64)},{validMs:run+H},{cells:[null,null]}]) {const f=inventory(); f[0]={...f[0],...mutation}; assert.throws(()=>build(f));}
});
test('malformed or sparse inventory and selected cells rejected', () => {
  const f=inventory(); delete f[2]; assert.throws(()=>build(f));
  const g=inventory(); delete g[0].cells[2]; assert.throws(()=>build(g));
  assert.throws(()=>build(inventory(),[0,0])); assert.throws(()=>build(inventory(),[3])); assert.throws(()=>build(inventory(),[]));
  assert.throws(()=>build(inventory(),new Array(2)));
});
test('D2 run cadence and RUC run cadence separate', () => {
  const d={...grid,runMs:run+H}; assert.throws(()=>build(inventory(undefined,d),[0],d));
  const r={...d,model:'icon-d2-ruc'}; assert.equal(build(inventory(undefined,r),[0],r).runMs,run+H);
});
test('reference cell budget refuses rather than silently truncates', () => {
  const cells=Array.from({length:MAX_REFERENCE_REGION_CELLS+1},(_,i)=>i), g={...grid,cellAreaM2:cells.map(()=>1)};
  assert.throws(()=>build(Array(18).fill(null),cells,g));
});
test('all unknown remains JSON-safe, no geometry, original attestation or flight authorization', () => {
  const r=build(Array(18).fill(null)); assert.deepEqual(JSON.parse(JSON.stringify(r)),r);
  assert.equal(r.originalBytesVerified,false); assert.equal(r.geometryStatus,'not-qualified');
  assert.equal(r.releaseAuthorized,false); assert.equal(r.flightAuthorization,false);
  assert.equal(r.periods[0].jetStatus,'not-qualified'); assert.equal(r.periods[0].hazardAltitudeScope,'all-qualified-layers');
  assert.equal(r.periods[0].surface.visibility.prevailing,null); assert.equal(r.periods[0].surface.visibility.minimum,null);
});
