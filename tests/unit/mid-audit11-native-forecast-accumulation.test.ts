import {test} from 'vitest';
import assert from 'node:assert/strict';
import {sumMidNativeForecastAccumulation as sum,type MidAccumulationCell,type MidAccumulationOwner} from '../../src/sourceTimeIntegrityEvidence';
const base=Date.parse('2026-11-28T10:00:00Z'), q=900000, asOf=base-3600000, run=base-7200000;
const iso=(ms:number)=>new Date(ms).toISOString();
const owner:MidAccumulationOwner={sourceId:'test-model',fieldId:'precipitation',unit:'mm',supportId:'grid/point/height',memberId:'deterministic',snapshotId:'run-publication-01',modelRunAt:iso(run)};
function cell(a:number,b:number,amount:unknown,patch:Record<string,unknown>={},outer:Record<string,unknown>={}):MidAccumulationCell{return {supportId:owner.supportId,memberId:owner.memberId,snapshotId:owner.snapshotId,amount,stamp:{sourceId:owner.sourceId,fieldId:owner.fieldId,unit:'mm',product:'forecast',cell:'sum',provenance:'provider-native',modelRunAt:iso(run),validAt:iso(b),periodStartAt:iso(a),periodEndAt:iso(b),receivedAt:iso(asOf),...patch},...outer} as MidAccumulationCell}
const quarters=(values:readonly unknown[]=[0,0,.75,.25])=>values.map((v,i)=>cell(base+i*q,base+(i+1)*q,v));
const call=(rows:readonly unknown[]=quarters(),o=owner,a=base,b=base+4*q,cut=asOf)=>sum(o,iso(a),iso(b),rows as readonly MidAccumulationCell[],cut);
const good=(rows:readonly unknown[],amount:number)=>{const r=call(rows);assert.equal(r.status,'complete');if(r.status!=='complete')throw Error('missing complete result');assert.equal(r.amountMm,amount);return r};
const bad=(rows:readonly unknown[],reason?:string)=>{const r=call(rows);assert.equal(r.status,'unavailable');if(reason)assert.equal(r.reason,reason);assert.ok(!('amountMm' in r))};
const cases:[string,()=>void][]=[
 ['four unequal quarters',()=>good(quarters(),1)],
 ['unsorted quarters',()=>good(quarters().reverse(),1)],
 ['genuine zero',()=>good(quarters([0,0,0,0]),0)],
 ['convective spike not extrapolated',()=>good(quarters([0,0,0,1]),1)],
 ['native hour',()=>good([cell(base,base+4*q,2)],2)],
 ['nonuniform partition',()=>good([cell(base,base+q,.25),cell(base+q,base+4*q,.75)],1)],
 ['outside cells ignored',()=>good([cell(base-q,base,99),...quarters(),cell(base+4*q,base+5*q,99)],1)],
 ['no mutation',()=>{let x=quarters().reverse();let copy=structuredClone(x);good(x,1);assert.deepEqual(x,copy)}],
 ['missing first',()=>bad(quarters().slice(1),'gap-or-overlap')],
 ['missing middle',()=>bad(quarters().filter((_,i)=>i!==1),'gap-or-overlap')],
 ['missing last',()=>bad(quarters().slice(0,3),'incomplete-window')],
 ['only last quarter',()=>bad(quarters().slice(-1),'gap-or-overlap')],
 ['duplicate',()=>bad([...quarters(),quarters()[0]],'gap-or-overlap')],
 ['overlapping hour alternative',()=>bad([...quarters(),cell(base,base+4*q,1)],'gap-or-overlap')],
 ['partial leading interval',()=>bad([cell(base-q,base+q,1),...quarters().slice(1)],'partial-cell')],
 ['partial trailing interval',()=>bad([...quarters().slice(0,3),cell(base+3*q,base+5*q,1)],'partial-cell')],
 ['shifted window',()=>assert.equal(call(quarters(),owner,base+600000,base+4*q+600000).status,'unavailable')],
 ['empty stream',()=>bad([],'empty-or-oversized-stream')],
 ['oversized stream',()=>bad(Array(513).fill(quarters()[0]),'empty-or-oversized-stream')],
 ['mixed run',()=>bad([cell(base,base+q,0,{modelRunAt:iso(run-q)}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['unknown run',()=>bad([cell(base,base+q,0,{modelRunAt:undefined}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['same absolute run offset',()=>good([cell(base,base+q,0,{modelRunAt:'2026-11-28T09:00:00+01:00'}),...quarters().slice(1)],1)],
 ['wrong source',()=>bad([cell(base,base+q,0,{sourceId:'other'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['wrong field',()=>bad([cell(base,base+q,0,{fieldId:'snowfall'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['wrong unit',()=>bad([cell(base,base+q,0,{unit:'mm/h'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['wrong spatial support',()=>bad([cell(base,base+q,0,{}, {supportId:'other'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['wrong member',()=>bad([cell(base,base+q,0,{}, {memberId:'member-01'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['same run, different publication revision',()=>bad([cell(base,base+q,0,{}, {snapshotId:'run-publication-02'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['missing publication identity',()=>assert.equal(call(quarters(),{...owner,snapshotId:''}).status,'unavailable')],
 ['derived provenance',()=>bad([cell(base,base+q,0,{provenance:'derived'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['wrong product',()=>bad([cell(base,base+q,0,{product:'observation'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['mean instead of sum',()=>bad([cell(base,base+q,0,{cell:'mean'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['max instead of sum',()=>bad([cell(base,base+q,0,{cell:'maximum'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['runtime unknown enum',()=>bad([cell(base,base+q,0,{product:'fake'}),...quarters().slice(1)],'wrong-owner-or-cell')],
 ['invalid end stamp',()=>bad([cell(base,base+q,0,{validAt:iso(base)}),...quarters().slice(1)],'invalid-or-unavailable-evidence')],
 ['receipt after cutoff even within five minutes',()=>bad([cell(base,base+q,0,{receivedAt:iso(asOf+1000)}),...quarters().slice(1)],'invalid-or-unavailable-evidence')],
 ['publication after receipt',()=>bad([cell(base,base+q,0,{publishedAt:iso(asOf+1000)}),...quarters().slice(1)],'invalid-or-unavailable-evidence')],
 ['offsetless period',()=>bad([cell(base,base+q,0,{periodStartAt:'2026-11-28T10:00:00'}),...quarters().slice(1)],'invalid-cell-bounds')],
 ['impossible date',()=>bad([cell(base,base+q,0,{periodStartAt:'2026-11-31T10:00:00Z'}),...quarters().slice(1)],'invalid-cell-bounds')],
 ['reverse interval',()=>bad([cell(base+q,base,0),...quarters().slice(1)],'invalid-cell-bounds')],
 ['large original amount retained',()=>good(quarters([0,0,0,120]),120)],
 ['overflow rejected',()=>bad(quarters([Number.MAX_VALUE,Number.MAX_VALUE,0,0]),'sum-overflow')],
 ['unknown freshness separate',()=>assert.equal(good(quarters(),1).freshness,'unknown')],
 ['known within budget',()=>assert.equal(good(quarters().map(x=>({...x,stamp:{...x.stamp,sourceAgeBudgetMs:7200000}})),1).freshness,'within-budget')],
 ['stale structural evidence separately marked',()=>assert.equal(good(quarters().map(x=>({...x,stamp:{...x.stamp,sourceAgeBudgetMs:1000}})),1).freshness,'over-budget')],
 ['owner must specify member',()=>assert.equal(call(quarters(),{...owner,memberId:''}).status,'unavailable')],
 ['missing stamp',()=>bad([{},...quarters().slice(1)],'missing-stamp')],
 ['run after cutoff',()=>assert.equal(call(quarters(),{...owner,modelRunAt:iso(asOf+1)}).status,'unavailable')],
 ['invalid cutoff',()=>assert.equal(call(quarters(),owner,base,base+4*q,NaN).status,'unavailable')],
 ['exact DST fold is 2 hours not 1',()=>{const a=Date.parse('2026-10-25T02:00:00+02:00'),b=Date.parse('2026-10-25T03:00:00+01:00'),r=a-7200000,cut=a-3600000;const o={...owner,modelRunAt:iso(r)};const rows=Array.from({length:8},(_,i)=>cell(a+i*q,a+(i+1)*q,1,{modelRunAt:iso(r),receivedAt:iso(cut)}));const x=sum(o,'2026-10-25T02:00:00+02:00','2026-10-25T03:00:00+01:00',rows,cut);assert.equal(x.status,'complete');if(x.status!=='complete')throw Error('missing complete result');assert.equal(x.amountMm,8);assert.equal(x.endMs-x.startMs,7200000)}],
 ['spring DST skip is one absolute hour',()=>{const a=Date.parse('2026-03-29T01:30:00+01:00'),b=Date.parse('2026-03-29T03:30:00+02:00'),r=a-7200000,cut=a-3600000;const o={...owner,modelRunAt:iso(r)};const rows=Array.from({length:4},(_,i)=>cell(a+i*q,a+(i+1)*q,1,{modelRunAt:iso(r),receivedAt:iso(cut)}));const x=sum(o,'2026-03-29T01:30:00+01:00','2026-03-29T03:30:00+02:00',rows,cut);assert.equal(x.status,'complete');if(x.status!=='complete')throw Error('missing complete result');assert.equal(x.amountMm,4);assert.equal(x.endMs-x.startMs,3600000)}],
];
for(const v of [undefined,null,'0','',false,NaN,Infinity,-Infinity,-.1])cases.push([`invalid amount ${String(v)}`,()=>bad(quarters([v,0,0,0]),'missing-or-invalid-amount')]);
for(const [name,fn] of cases)test(name,fn);
test('seeded complete partitions conserve sums, missing/duplicate cells never accepted',()=>{let seed=123456789;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};for(let k=0;k<2000;k++){const a=Array.from({length:4},()=>rnd()%10000/1000);let rows=quarters(a);const r=good(rows,a.reduce((x,y)=>x+y,0));assert.equal(r.count,4);bad(rows.filter((_,i)=>i!==k%4));bad([...rows,rows[k%4]])}});
