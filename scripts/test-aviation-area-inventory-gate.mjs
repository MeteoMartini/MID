import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AVIATION_SURFACE_FIELDS, inspectAviationSurfaceInventory, inspectAviationSurfaceRun} from '../src/aviationAreaInventoryGate.ts';
const H = 3600000, run = Date.UTC(2026, 11, 10, 0), model = 'icon-d2-ruc';
const all = Array.from({length: 28}, (_, i) => i * 60);
const row = (field, leadMinutes = all, httpStatus = 200) => ({model, runMs: run, field, httpStatus, leadMinutes});
const complete = () => AVIATION_SURFACE_FIELDS.map(field => row(field, field === 'HSURF' ? [0] : all));
const field = (result, key) => result.fields.find(x => x.field === key);
test('current observed RUC listing: CEILING complete, VIS 404, WW missing +00, terrain unverified', () => {
  const result = inspectAviationSurfaceRun(model, run, [row('VIS', [], 404), row('CEILING', Array.from({length:109}, (_, i) => i*15)), row('WW', all.slice(1))]);
  assert.equal(result.completeListing, false);
  assert.deepEqual(field(result.periods[0], 'WW').missing, [0]);
  assert.deepEqual(field(result.periods[1], 'WW').missing, []);
  assert.equal(field(result.periods[0], 'CEILING').state, 'complete-listing');
  assert.equal(field(result.periods[1], 'VIS').state, 'unverified');
  assert.equal(field(result.periods[0], 'HSURF').httpStatus, null);
  assert.equal(result.releaseAuthorized, false);
});
test('two half-open windows and +18 boundary are not double-weighted', () => {
  const result = inspectAviationSurfaceRun(model, run, complete());
  const a = field(result.periods[0], 'VIS'), b = field(result.periods[1], 'VIS');
  assert.deepEqual(a.required, [0,60,120,180,240,300,360,420,480]);
  assert.deepEqual(b.required, [540,600,660,720,780,840,900,960,1020]);
  assert.equal(a.endBoundaryListed, true); assert.equal(b.endBoundaryListed, true);
  assert.equal(result.completeListing, true); assert.equal(result.originalBytesVerified, false); assert.equal(result.releaseAuthorized, false);
});
test('complete listing may lack exact end-boundary snapshot', () => {
  const input = complete().map(x => x.field === 'VIS' ? {...x, leadMinutes: all.slice(0,18)} : x);
  const result = inspectAviationSurfaceRun(model, run, input);
  assert.equal(result.completeListing, true); assert.equal(field(result.periods[1], 'VIS').endBoundaryListed, false);
});
test('static terrain is required from lead zero in both windows', () => {
  const result = inspectAviationSurfaceRun(model, run, complete().filter(x => x.field !== 'HSURF'));
  for (const period of result.periods) assert.deepEqual(field(period, 'HSURF').missing, [0]);
  assert.equal(result.completeListing, false);
});
test('subhourly records cannot replace missing exact hourly originals', () => {
  const result = inspectAviationSurfaceInventory(model, run, [0,9], [row('VIS', [15,30,45,75,90])]);
  assert.deepEqual(field(result,'VIS').listed, []); assert.equal(field(result,'VIS').missing.length, 9);
});
test('non-200 and absent directory are unknown rather than no weather', () => {
  const result = inspectAviationSurfaceInventory(model,run,[0,9],[row('VIS',[],404),row('CEILING',[],503)]);
  for (const f of result.fields) assert.equal(f.state,'unverified');
  assert.throws(() => inspectAviationSurfaceRun(model,run,[row('VIS',[0],404)]));
});
test('invalid model, cycle, window, foreign model/run and duplicate fields fail closed', () => {
  assert.throws(() => inspectAviationSurfaceRun('icon-eu',run,[]));
  assert.throws(() => inspectAviationSurfaceRun('icon-d2',run+H,[]));
  assert.throws(() => inspectAviationSurfaceInventory(model,run,[0,18],[]));
  assert.throws(() => inspectAviationSurfaceRun(model,run,[{...row('VIS'),model:'icon-d2'}]));
  assert.throws(() => inspectAviationSurfaceRun(model,run,[{...row('VIS'),runMs:run+H}]));
  assert.throws(() => inspectAviationSurfaceRun(model,run,[row('VIS'),row('VIS')]));
});
test('invalid lead values, duplicate entries and incorrect terrain times rejected', () => {
  for (const bad of [[NaN],[-1],[.5],[1621],[0,0],[undefined]]) assert.throws(() => inspectAviationSurfaceRun(model,run,[row('VIS',bad)]));
  assert.throws(() => inspectAviationSurfaceRun(model,run,[row('HSURF',[60])]));
});
test('ICON-D2 up to +48 is inventory only; no implicit RUC substitution', () => {
  const d2 = complete().map(x => ({...x, model:'icon-d2',leadMinutes:x.field==='HSURF'?[0]:Array.from({length:49},(_,i)=>i*60)}));
  assert.equal(inspectAviationSurfaceRun('icon-d2',run,d2).completeListing,true);
  assert.throws(() => inspectAviationSurfaceRun(model,run,d2));
});
