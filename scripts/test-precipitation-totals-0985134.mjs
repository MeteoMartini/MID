import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
const descriptor=(key,data)=>({key,bytes:Buffer.byteLength(JSON.stringify(data)),sha256:createHash('sha256').update(JSON.stringify(data)).digest('hex')});
const source=await readFile(new URL('../src/precipitationTotals.ts',import.meta.url),'utf8');
// The production module now imports the shared map scale. Bundle dependencies
// instead of single-file transpiling into an unresolvable data: URL.
const compiled=(await build({entryPoints:['src/precipitationTotals.ts'],bundle:true,platform:'node',format:'esm',write:false,logLevel:'silent'})).outputFiles[0].text;
const {validateTotals,totalsAt,totalsColor,loadTotals,totalsMaximum}=await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
function fixture(){const run=new Date(Math.floor(Date.now()/3600000)*3600000).toISOString();return {schema:'mid.icon-d2.totals.v1',run,scale:.1,lats:[47,51.1,55.2],lons:[5.5,10.55,15.6],frames:[{hours:24,validTo:new Date(Date.parse(run)+86400000).toISOString(),maximum:12,values:[0,1,10,20,120,40,50,60,70]}]}}
const data=validateTotals(fixture());assert.equal(totalsAt(data,data.frames[0],51.11,10.56),12);assert.equal(totalsAt(data,data.frames[0],60,10),null);assert.equal(totalsColor(12),'#145a91');assert.equal(totalsColor(0),'transparent');const catalog=await readFile(new URL('../src/rucDataCatalog.ts',import.meta.url),'utf8');assert.ok(source.includes('readRucDataCatalog(signal)')&&catalog.includes("cache:'no-store'")&&catalog.includes("'latest.json?mid_catalog='+Date.now()"),'Shared manifest refresh must avoid stale browser/CDN selection.');assert.equal(data.frames.find(f=>f.hours===48),undefined);
for(const mutate of [d=>{d.frames[0].validTo=d.run},d=>{d.frames[0].values.pop()},d=>{d.frames[0].values[0]=-1},d=>{d.frames[0].maximum=120},d=>{d.run='2000-01-01T00:00:00Z'}]){const broken=fixture();mutate(broken);assert.throws(()=>validateTotals(broken))}

function totalsAdmissionFixture(observed=false,hours=24){
 const d=fixture();const stamp=Date.parse(d.run),f=d.frames[0];f.hours=hours;
 f.validTo=new Date(observed?stamp:stamp+hours*3600000).toISOString();
 if(observed){d.schema='mid.radolan.observed.v1';d.kind='observed';f.validFrom=new Date(stamp-hours*3600000).toISOString();f.values[0]=-1}
 return d;
}
for(const observed of [false,true]){
 for(const hours of observed?[1,6,12,24,48]:[6,12,24,48]){
  const d=totalsAdmissionFixture(observed,hours);assert.equal(validateTotals(d),d);
 }
 for(const v of [undefined,null,NaN,Infinity,-Infinity,-1,false,true,'12','x',[],{},12.06]){
  const d=totalsAdmissionFixture(observed);d.frames[0].maximum=v;assert.throws(()=>validateTotals(d));
 }
 for(const v of [undefined,null,NaN,Infinity,-Infinity,'0',false,[],{},-2,65001,0.5])for(let i=0;i<9;i++){
  const d=totalsAdmissionFixture(observed);d.frames[0].values[i]=v;assert.throws(()=>validateTotals(d));
 }
 for(const v of [null,undefined,{},false,'bad']){
  const d=totalsAdmissionFixture(observed);d.frames[0].values=v;assert.throws(()=>validateTotals(d));
 }
 const zero=totalsAdmissionFixture(observed);zero.frames[0].values.fill(0);zero.frames[0].maximum=0;assert.equal(validateTotals(zero),zero);
 zero.frames[0].maximum=null;assert.throws(()=>validateTotals(zero));
 const sparse=totalsAdmissionFixture(observed);delete sparse.frames[0].values[1];assert.throws(()=>validateTotals(sparse));
 const edge=totalsAdmissionFixture(observed);edge.frames[0].values[4]=65000;edge.frames[0].maximum=6500;assert.equal(validateTotals(edge),edge);
}
{
 const d=totalsAdmissionFixture(true),f=d.frames[0];assert.equal(totalsMaximum(f),12);
 f.peak={value:17.4,latitude:50.1,longitude:9.9};assert.equal(totalsMaximum(validateTotals(d).frames[0]),17.4,'original 1-km peak');
 for(const peak of [null,{},{...f.peak,value:11},{...f.peak,value:NaN},{...f.peak,value:'17'},{...f.peak,latitude:60},{...f.peak,longitude:null}]){f.peak=peak;assert.throws(()=>validateTotals(d),/Höchstwert/)}
}
{
 const d=totalsAdmissionFixture(true),end=Date.now()-4*3600000,f=d.frames[0];d.run=new Date(end).toISOString();f.validTo=d.run;f.validFrom=new Date(end-f.hours*3600000).toISOString();
 assert.throws(()=>validateTotals(d),new RegExp(`Messstand ${d.run.slice(11,16)} UTC ist älter als 3 Stunden`),'stale observation names its time');
}
const allMissing=totalsAdmissionFixture(true);allMissing.frames[0].values.fill(-1);allMissing.frames[0].maximum=0;assert.throws(()=>validateTotals(allMissing));
for(const kind of ['observed','forecast',null,false]){
 const d=totalsAdmissionFixture();d.kind=kind;assert.throws(()=>validateTotals(d));
}
for(const kind of [undefined,null,'forecast']){
 const d=totalsAdmissionFixture(true);d.kind=kind;assert.throws(()=>validateTotals(d));
}

const realFetch=globalThis.fetch;
try{
 for(const observed of [false,true]){
  const d=totalsAdmissionFixture(observed),kind=observed?'observed':'forecast';
  const pointer=observed?{observedPrecipitation:{key:'runs/qa/observed-precipitation.json'}}:{precipitationTotals:{key:'runs/qa/precipitation-totals.json'}};
  let calls=0;globalThis.fetch=async()=>new Response(JSON.stringify(++calls===1?{schema:'mid.dwd.ruc.grid.v2',...pointer,pages:{objects:[descriptor(Object.values(pointer)[0].key,d)]}}:d));
  assert.deepEqual(await loadTotals(new AbortController().signal,kind),d);
 }
 const mismatched=totalsAdmissionFixture(true);let calls=0;const key='runs/qa/precipitation-totals.json';
 globalThis.fetch=async()=>new Response(JSON.stringify(++calls===1?{schema:'mid.dwd.ruc.grid.v2',precipitationTotals:{key},pages:{objects:[descriptor(key,mismatched)]}}:mismatched));
 await assert.rejects(()=>loadTotals(new AbortController().signal,'forecast'),/Mess- und Prognoseprodukt/);
 for(const change of [r=>r.sha256='f'.repeat(64),r=>r.bytes++,r=>r.bytes--]){
  const d=totalsAdmissionFixture(),ref=descriptor(key,d);change(ref);let calls=0;
  globalThis.fetch=async()=>new Response(JSON.stringify(++calls===1?{schema:'mid.dwd.ruc.grid.v2',precipitationTotals:{key},pages:{objects:[ref]}}:d));
  await assert.rejects(()=>loadTotals(new AbortController().signal),/Summenraster(?:größe|prüfsumme)/);
 }
 // Hourly measurement beside the snapshot: preferred when newer, ignored when defective.
 {
  const older=totalsAdmissionFixture(true),newer=structuredClone(older),shift=d=>new Date(Date.parse(d)+60000).toISOString();
  const aged=structuredClone(older),back=d=>new Date(Date.parse(d)-90*60000).toISOString();
  aged.run=back(older.run);for(const f of aged.frames){f.validTo=back(f.validTo);f.validFrom=back(f.validFrom)}
  newer.run=shift(older.run);for(const f of newer.frames){f.validTo=shift(f.validTo);f.validFrom=shift(f.validFrom)}
  const path='runs/qa/observed-precipitation.json';
  const run=async(hourly,{damaged=false,snapshot=older}={})=>{
   const ref=descriptor(path,hourly);
   const pointer={schema:'mid.radolan.observed-pointer.v1',run:hourly.run,key:`observed/${ref.sha256}.json`,sha256:ref.sha256,bytes:ref.bytes+(damaged?1:0)};
   globalThis.fetch=async url=>new Response(JSON.stringify(url.includes('observed/latest.json')?pointer:url.includes(pointer.key)?hourly:url.includes('latest.json')?{schema:'mid.dwd.ruc.grid.v2',observedPrecipitation:{key:path},pages:{objects:[descriptor(path,snapshot)]}}:snapshot));
   return loadTotals(new AbortController().signal,'observed');
  };
  assert.equal((await run(newer)).run,newer.run);
  assert.equal((await run(newer,{damaged:true})).run,older.run);
  assert.equal((await run(aged,{snapshot:newer})).run,newer.run);
  assert.equal((await run(aged,{snapshot:older,damaged:true})).run,older.run);
 }
}finally{globalThis.fetch=realFetch}

const original=globalThis.fetch;globalThis.fetch=async()=>({ok:true,json:async()=>({precipitationTotals:{key:'runs/../secrets'}})});try{await assert.rejects(()=>loadTotals(new AbortController().signal))}finally{globalThis.fetch=original}
const [workflow,prepare]=await Promise.all([readFile(new URL('../ci/github/workflows/mid-ruc-preprocess.yml',import.meta.url),'utf8'),readFile(new URL('../tools/ruc/prepare_ruc_pages.py',import.meta.url),'utf8')]);assert.ok(workflow.includes('python tools/ruc/prepare_ruc_pages.py'));const sidecar=await readFile(new URL('../tools/ruc/run_ruc_native_sidecar.py',import.meta.url),'utf8');assert.ok(prepare.includes('run_all_stages(a.source)'),'Pages must invoke the isolated native orchestration');assert.ok(sidecar.includes('from build_precipitation_totals import build')&&sidecar.includes("output = source / 'precipitation-totals.json'")&&sidecar.includes('build(output)'),'Isolated totals builder must retain the same source output');assert.ok(prepare.includes("objects.append({'key':totals_key"));assert.ok(prepare.includes("__totals_{digest(totals_source)[:16]}"),'Independent ICON-D2 cycles require content-addressed objects.');
console.log('ICON-D2 same-run time, nearest raster, coverage, stale-data rejection, manifest path and free pipeline verified.');
