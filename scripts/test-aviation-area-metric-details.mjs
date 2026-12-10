import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarizeAviationMetric} from '../src/aviationAreaMetricDetails.ts';
// Fixture classification policy only; production must use the shared canonical core.
const policy=(kind,v)=>kind==='visibility-m'?(v<1500?3:v<5000?2:v<8000?1:0):(v<500?3:v<1500?2:v<=3000?1:0);
const metric=(kind,start,areas,hourly)=>summarizeAviationMetric(kind,start,areas,hourly,policy);
const rows = fn => Array.from({length:9},(_,h)=>fn(h));
test('physical cell area controls the adverse weighted prevailing median',()=>{
 const r=metric('visibility-m',0,[9,1],rows(()=>[8000,400]));
 assert.deepEqual(r.prevailing,{kind:'value',value:8000});assert.deepEqual(r.minimum,{value:400,hour:0,cell:1});
 assert.equal(r.minimumBandPeakArea,.1);assert.equal(r.minimumBandAreaTime,.1);
});
test('exact half-area tie selects the lower value',()=>{
 const r=metric('visibility-m',0,[1,1],rows(()=>[8000,5000]));assert.deepEqual(r.prevailing,{kind:'value',value:5000});
});
test('single poor hour differs from persistent conditions',()=>{
 const r=metric('visibility-m',9,[1,1],rows(h=>h===0?[0,1000]:[10000,10000]));
 assert.deepEqual(r.minimum,{value:0,hour:9,cell:0});assert.equal(r.minimumBandPeakArea,1);assert.equal(r.minimumBandAreaTime,1/9);assert.deepEqual(r.prevailing,{kind:'value',value:10000});
});
test('all unknown yields no prevailing or minimum',()=>{
 const r=metric('visibility-m',0,[1],rows(()=>null));assert.equal(r.prevailing,null);assert.equal(r.minimum,null);assert.equal(r.coverage,0);assert.deepEqual(r.prevailingBounds,[{kind:'value',value:0},{kind:'unbounded'}]);
});
test('missing weight may still leave a provable median but never complete coverage',()=>{
 const r=metric('visibility-m',0,[1,1,1],rows(()=>[8000,8000,null]));assert.deepEqual(r.prevailing,{kind:'value',value:8000});assert.equal(r.complete,false);assert.equal(r.coverage,2/3);
});
test('unresolved median range from missing cells',()=>{
 const r=metric('visibility-m',0,[1,1],rows(()=>[4000,null]));assert.equal(r.prevailing,null);assert.deepEqual(r.prevailingBounds,[{kind:'value',value:0},{kind:'value',value:4000}]);
});
test('verified absent ceiling distinct from unknown and from a real zero',()=>{
 const a=metric('ceiling-ft-agl',0,[1],rows(()=>['verified-absent']));assert.deepEqual(a.prevailing,{kind:'verified-absent'});assert.equal(a.minimum,null);assert.equal(a.absentFraction,1);
 const b=metric('ceiling-ft-agl',0,[1,1],rows(()=>[0,'verified-absent']));assert.deepEqual(b.prevailing,{kind:'value',value:0});assert.equal(b.minimum.value,0);assert.equal(b.minimumBandPeakArea,.5);
 const c=metric('ceiling-ft-agl',0,[1,1,1],rows(()=>['verified-absent','verified-absent',null]));assert.deepEqual(c.prevailing,{kind:'verified-absent'});assert.deepEqual(c.prevailingBounds,[{kind:'verified-absent'},{kind:'verified-absent'}]);assert.equal(c.complete,false);
});
test('a visibility metric cannot accept a ceiling absence sentinel',()=>{
 const r=metric('visibility-m',0,[1],rows(()=>['verified-absent']));assert.equal(r.coverage,0);assert.equal(r.minimum,null);
});
test('minimum qualifier uses the matching band, not exact numerical equality',()=>{
 const r=metric('visibility-m',0,[1,1,1,1],rows(()=>[200,1400,1500,10000]));assert.equal(r.minimumBand,3);assert.equal(r.minimumBandPeakArea,.5);
 const c=metric('ceiling-ft-agl',0,[1,1,1,1],rows(()=>[500,1499,1500,3000]));assert.equal(c.minimumBand,2);assert.equal(c.minimumBandPeakArea,.5);
});
test('invalid geometry, windows, duration, and expected cell count rejected',()=>{
 for(const a of [[],[0],[NaN],[-1],[Infinity]])assert.throws(()=>metric('visibility-m',0,a,rows(()=>[100])));
 assert.throws(()=>metric('visibility-m',18,[1],rows(()=>[100])));assert.throws(()=>metric('visibility-m',0,[1],rows(()=>[100]).concat([null])));assert.throws(()=>metric('visibility-m',0,[1,1],rows(()=>[100])));
});
test('classification policy must return a canonical rank',()=>{assert.throws(()=>summarizeAviationMetric('visibility-m',0,[1],rows(()=>[100]),()=>5));});
