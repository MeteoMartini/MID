import {execFileSync} from 'node:child_process';
import '../tools/ruc/test_dispatch_independent_data.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto,createHash} from 'node:crypto';
import vm from 'node:vm';
import {readRucDataCatalog,rucDataBase,rucDataObjectUrl} from '../src/rucDataCatalog.ts';
const independent='https://meteomartini.github.io/MID-Data/';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const raw=Buffer.from(JSON.stringify({schema:'mid.dwd.ruc.grid.v2',run:'2026-12-13T16:00',values:[null,0,3276.7]}));
const ref={key:`snapshots/${sha(raw)}.json`,sha256:sha(raw),bytes:raw.length};
const root={schema:'mid.dwd.ruc.grid.v2',run:'untrusted duplicate',dataContract:'ruc-schema-v1',snapshot:ref};
function clientFetch(responses){const calls=[];return{calls,fetch:async(url)=>{calls.push(String(url));const next=responses.shift();if(next instanceof Error)throw next;return next instanceof Response?next:new Response(typeof next==='string'?next:JSON.stringify(next));}}}
async function withFetch(f,fn){const saved=globalThis.fetch;globalThis.fetch=f;try{return await fn()}finally{globalThis.fetch=saved}}
test('default stays same origin and independent origin is exact allowlisted',()=>{
 assert.equal(rucDataBase(),'/ruc/');assert.equal(rucDataBase(independent),independent);
 for(const base of ['http://example.test/','https://meteomartini.github.io/MID-Data/evil/','//evil.test/'])assert.throws(()=>rucDataBase(base));
 assert.throws(()=>rucDataObjectUrl(independent,'runs/../escape'));
});
test('legacy catalog remains readable without additional request',async()=>{
 const f=clientFetch([{schema:'mid.dwd.ruc.grid.v2',value:null}]);
 const r=await withFetch(f.fetch,()=>readRucDataCatalog(new AbortController().signal));
 assert.equal(r.meta.value,null);assert.equal(r.base,'/ruc/');assert.equal(f.calls.length,1);
});
test('new catalog is SHA verified and reads immutable metadata exclusively',async()=>{
 const f=clientFetch([root,raw.toString()]);
 const r=await withFetch(f.fetch,()=>readRucDataCatalog(new AbortController().signal,independent));
 assert.equal(r.meta.run,'2026-12-13T16:00');assert.deepEqual(r.meta.values,[null,0,3276.7]);
 assert.ok(f.calls.every(url=>url.startsWith(independent)));assert.equal(f.calls[1],independent+ref.key);
});
test('shared signal coalesces catalog requests and failed reads are retryable',async()=>{
 const signal=new AbortController().signal,f=clientFetch([root,raw.toString()]);
 await withFetch(f.fetch,()=>Promise.all([readRucDataCatalog(signal,independent),readRucDataCatalog(signal,independent)]));
 assert.equal(f.calls.length,2,'one latest plus one immutable manifest, not two copies');
 const controller=new AbortController();controller.abort(Error('cancelled'));
 await assert.rejects(readRucDataCatalog(controller.signal),/cancelled/);
 const retrySignal=new AbortController().signal,bad=clientFetch([new Error('offline')]);
 await withFetch(bad.fetch,()=>assert.rejects(readRucDataCatalog(retrySignal)));
 const good=clientFetch([{schema:'mid.dwd.ruc.grid.v2'}]);
 await withFetch(good.fetch,()=>readRucDataCatalog(retrySignal));assert.equal(good.calls.length,1);
});
test('unknown contract, missing independent contract, traversal, digest mismatch and absent snapshot fail closed',async()=>{
 for(const responses of [[{...root,dataContract:'v999'}],[{schema:'mid.dwd.ruc.grid.v2'}],[{...root,snapshot:{...ref,key:'../secrets'}}],[root,raw.toString().replace('3276.7','3276.8')],[root,new Response('absent',{status:404})]]){
  const f=clientFetch(responses);
  await withFetch(f.fetch,()=>assert.rejects(readRucDataCatalog(new AbortController().signal,independent)));
 }
});
test('oversized immutable body is rejected before use',async()=>{
 const f=clientFetch([root,raw.toString()+'x']);
 await withFetch(f.fetch,()=>assert.rejects(readRucDataCatalog(new AbortController().signal,independent),/Größe/));
});
const source=readFileSync(new URL('../worker-src/00-core-observations.js',import.meta.url),'utf8');
const helper=source.slice(source.indexOf('async function dwdRucStaticMetadata('),source.indexOf('async function dwdRucStaticObject('));
function worker(pointer=root,bytes=raw){
 const calls=[];
 const context=vm.createContext({URL,Response,JSON,Uint8Array,TextDecoder,crypto:webcrypto,
  dwdRucStaticJson:async()=>pointer,dwdRucStaticBaseUrl:()=>new URL(independent),
  midPhaseNativeReadResponse:async(url,init,ms,budget,kind,read)=>{calls.push(url);return read(new Response(bytes))},
  readRucCanaryResponse:async(response,limit)=>{const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>limit)throw Error('limit');return bytes},
  fetchWithDeadline:async(url,init)=>{calls.push({url,init});return new Response('original-binary',{headers:{'content-type':'application/octet-stream'}})}
 });vm.runInContext(helper,context);return{context,calls};
}
test('Worker verifies the same immutable manifest independently',async()=>{
 const f=worker();const result=await f.context.dwdRucStaticMetadata(new URL(independent));
 assert.equal(result.run,'2026-12-13T16:00');assert.equal(result.dataContract,'ruc-schema-v1');
 assert.equal(f.calls[0],independent+ref.key);
 for(const [pointer,bytes] of [[{...root,dataContract:'unknown'},raw],[root,Buffer.from(raw.toString().replace('3276.7','3276.8'))],[{schema:'mid.dwd.ruc.grid.v2'},raw]]){
  const bad=worker(pointer,bytes);assert.equal(await bad.context.dwdRucStaticMetadata(new URL(independent)),null);
 }
});
test('old same-origin paths stream only from fixed origin without client credentials/query',async()=>{
 const f=worker(),env={MID_RUC_DATA_PLANE_MODE:'independent-v1'};
 const r=await f.context.midRucDataProxy(new Request('https://www.midwx.app/ruc/runs/test/data.bin?personal=ignored',{headers:{Cookie:'private',Authorization:'private'}}),env);
 assert.equal(await r.text(),'original-binary');assert.equal(r.headers.get('x-mid-ruc-data-plane'),'independent-v1');
 const call=f.calls.at(-1);assert.equal(call.url,independent+'runs/test/data.bin');
 assert.deepEqual(Object.keys(call.init.headers).sort(),['Accept','Accept-Encoding']);
});
test('proxy rejects non-GET/HEAD, unqualified mode, foreign hosts and unsafe paths',async()=>{
 const f=worker();
 for(const [request,env] of [[new Request('https://www.midwx.app/ruc/runs/test/a',{method:'POST'}),{MID_RUC_DATA_PLANE_MODE:'independent-v1'}],[new Request('https://www.midwx.app/ruc/runs/test/a'),{}],[new Request('https://evil.test/ruc/runs/test/a'),{MID_RUC_DATA_PLANE_MODE:'independent-v1'}],[new Request('https://www.midwx.app/ruc/runs/a%2fb'),{MID_RUC_DATA_PLANE_MODE:'independent-v1'}]]){
  assert.ok((await f.context.midRucDataProxy(request,env)).status>=400);
 }
 assert.equal(f.calls.length,0);
});


test('canonical source regression executes full independent Python endpoint and publisher cases',()=>{
 execFileSync('python3',['tools/ruc/test_independent_endpoint.py'],{stdio:'pipe'});
 execFileSync('python3',['-m','unittest','discover','-s','tools/ruc/independent-data-repository/tools','-p','test_*.py'],{stdio:'pipe'});
});
