import '../tools/ruc/test_independent_fast_installer.mjs';
import '../tools/ci/worker-data-authority.test.mjs';
import {execFileSync} from 'node:child_process';
import '../tools/ruc/test_dispatch_independent_data.mjs';
import '../tools/ruc/test_independent_fast_oidc.mjs';
import '../tools/ruc/test_independent_publisher_authority.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {webcrypto,createHash} from 'node:crypto';
import vm from 'node:vm';
import {readRucDataCatalog,rucDataBase,rucDataObjectUrl} from '../src/rucDataCatalog.ts';
const childEnvironment={...process.env};delete childEnvironment.NODE_TEST_CONTEXT;
const independent='https://meteomartini.github.io/MID-Data/';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const raw=Buffer.from(JSON.stringify({schema:'mid.dwd.ruc.grid.v2',run:'2026-12-13T16:00',values:[null,0,3276.7]}));
const ref={key:`snapshots/${sha(raw)}.json`,sha256:sha(raw),bytes:raw.length};
const root={schema:'mid.dwd.ruc.grid.v2',run:'untrusted duplicate',dataContract:'ruc-schema-v1',snapshot:ref};
function clientFetch(responses){const calls=[];return{calls,fetch:async(url,options)=>{assert.equal(options.redirect,'error');assert.equal(options.credentials,'omit');calls.push(String(url));const next=responses.shift();if(next instanceof Error)throw next;return next instanceof Response?next:new Response(typeof next==='string'?next:JSON.stringify(next));}}}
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
  await withFetch(f.fetch,()=>assert.rejects(readRucDataCatalog(new AbortController().signal,independent),error=>error instanceof Error&&error.name!=='AssertionError'));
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
  midPhaseNativeReadResponse:async(url,init,ms,budget,kind,read)=>{calls.push(url);const response=new Response(bytes);Object.defineProperty(response,'url',{value:url});return read(response)},
  readRucCanaryResponse:async(response,limit)=>{const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>limit)throw Error('limit');return bytes},
  fetchWithDeadline:async(url,init)=>{calls.push({url,init});return new Response('original-binary',{headers:{'content-type':'application/octet-stream'}})}
 });vm.runInContext(helper,context);return{context,calls};
}
// Exercise the actual shipped transport, not a stub of its no-budget branch.
function metadataTransport({base=independent,pointer=root,foreignAt=0,redirectedAt=0,throwAt=0}={}){
 const calls=[];
 const context=vm.createContext({URL,Response,JSON,Uint8Array,TextDecoder,crypto:webcrypto,
  AbortController,DOMException,setTimeout,clearTimeout,Date,Map,
  openMeteoQuotaCooldownByOrigin:new Map(),dwdRucStaticBaseUrl:()=>new URL(base),
  readRucCanaryResponse:async(response,limit)=>{const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>limit)throw Error('limit');return bytes},
  fetch:async(url,init)=>{
   calls.push({url:String(url),init});const n=calls.length;
   if(n===throwAt)throw new TypeError('redirect rejected');
   const response=new Response(n===1?JSON.stringify(pointer):raw);
   Object.defineProperty(response,'url',{value:n===foreignAt?'https://foreign.example/MID-Data/object':String(url)});
   Object.defineProperty(response,'redirected',{value:n===redirectedAt});return response;
  }
 });
 const native=source.slice(source.indexOf('function dwdRucStaticObjectUrl('),source.indexOf('async function dwdRucStaticObject('));
 const transport=source.slice(source.indexOf('function openMeteoQuotaOrigin('),source.indexOf("const CFSV2_SEASONAL_ROOT="));
 vm.runInContext(native+'\n'+transport,context);return{context,calls};
}
test('shipped no-budget metadata transport binds exact independent URLs and omits credentials',async()=>{
 const f=metadataTransport(),meta=await f.context.dwdRucStaticMetadata(new URL(independent),true);
 assert.equal(meta.run,'2026-12-13T16:00');assert.equal(f.calls.length,2);
 assert.ok(new URL(f.calls[0].url).searchParams.has('mid_ruc_health_probe'));
 for(const {init} of f.calls){assert.equal(init.redirect,'error');assert.equal(init.credentials,'omit')}
});
test('shipped no-budget metadata rejects foreign final URLs, redirected responses and transport failures',async()=>{
 for(const field of ['foreignAt','redirectedAt','throwAt'])for(const at of [1,2]){
  const f=metadataTransport({[field]:at});
  assert.equal(await f.context.dwdRucStaticMetadata(new URL(independent)),null,field+':'+at);
  assert.equal(f.calls.length,at,'reject before any further object is read');
 }
});
test('shipped budgeted metadata retains manual redirects and exact independent final URL checks',async()=>{
 for(const foreignAt of [0,1,2]){
  const f=metadataTransport({foreignAt}),budget=f.context.midPhaseRequestBudget(Date.now()+30000);
  const result=await f.context.dwdRucStaticMetadata(new URL(independent),false,budget);
  assert.equal(Boolean(result),foreignAt===0);
  assert.ok(f.calls.every(c=>c.init.redirect==='manual'&&c.init.credentials==='omit'));
 }
});
test('shipped no-budget proxy latest cannot expose foreign redirected catalog bytes as verified',async()=>{
 const f=metadataTransport({foreignAt:2});
 const response=await f.context.midRucDataProxy(new Request('https://www.midwx.app/ruc/latest.json'),{MID_RUC_DATA_PLANE_MODE:'independent-v1'});
 assert.equal(response.status,503);assert.equal(f.calls.length,2);
});
test('legacy metadata keeps its existing no-budget redirect transport semantics',async()=>{
 const pointer={schema:'mid.dwd.ruc.grid.v2',run:'legacy'},base='https://www.midwx.app/ruc/';
 const f=metadataTransport({base,pointer,foreignAt:1,redirectedAt:1});
 const result=await f.context.dwdRucStaticMetadata(new URL(base));
 assert.equal(result.run,'legacy');assert.equal(f.calls.length,1);assert.equal(f.calls[0].init.redirect,undefined);
});
test('Worker verifies the same immutable manifest independently',async()=>{
 const f=worker();const result=await f.context.dwdRucStaticMetadata(new URL(independent));
 assert.equal(result.run,'2026-12-13T16:00');assert.equal(result.dataContract,'ruc-schema-v1');
 assert.equal(f.calls[0],independent+ref.key);
 for(const [pointer,bytes] of [[{...root,dataContract:'unknown'},raw],[root,Buffer.from(raw.toString().replace('3276.7','3276.8'))],[{schema:'mid.dwd.ruc.grid.v2'},raw]]){
  const bad=worker(pointer,bytes);assert.equal(await bad.context.dwdRucStaticMetadata(new URL(independent)),null);
 }
});
test('unchanged snapshot is read once; a new pointer and every health probe read it again',async()=>{
 const pointer=structuredClone(root),f=worker(pointer),base=new URL(independent);
 const first=await f.context.dwdRucStaticMetadata(base),again=await f.context.dwdRucStaticMetadata(base);
 assert.equal(JSON.stringify(again),JSON.stringify(first));assert.equal(f.calls.length,1);
 await f.context.dwdRucStaticMetadata(base,true);assert.equal(f.calls.length,2);
 pointer.snapshot={...pointer.snapshot,sha256:'0'.repeat(64),key:`snapshots/${'0'.repeat(64)}.json`};
 assert.equal(await f.context.dwdRucStaticMetadata(base),null,'foreign bytes never inherit the cached snapshot');assert.equal(f.calls.length,3);
});
// The published pointer repeats the whole 2 MB catalogue; only its snapshot reference is used.
const published=JSON.stringify({dataContract:'ruc-schema-v1',run:'untrusted duplicate',schema:'mid.dwd.ruc.grid.v2',snapshot:{bytes:ref.bytes,key:ref.key,sha256:ref.sha256}})+'\n';
function countedTransport(body){
 const f=metadataTransport(),parsed=[];
 f.context.JSON={stringify:JSON.stringify,parse:text=>{parsed.push(text);return JSON.parse(text)}};
 f.context.fetch=async url=>{f.calls.push({url:String(url)});const response=new Response(String(url).includes('latest.json')?body:raw);Object.defineProperty(response,'url',{value:String(url)});response.json=async()=>f.context.JSON.parse(await response.text());return response};
 return{...f,parsed};
}
test('concurrent cold readers evaluate the catalogue once and never the duplicate inside the pointer',async()=>{
 const f=countedTransport(published),base=new URL(independent);
 const all=await Promise.all(Array.from({length:5},()=>f.context.dwdRucStaticMetadata(base)));
 assert.deepEqual(f.parsed.filter(text=>text.includes('schema')),[raw.toString()],'one parse of the verified snapshot for five readers');
 for(const meta of all){assert.equal(meta.run,'2026-12-13T16:00');assert.equal(JSON.stringify(meta),JSON.stringify(all[0]))}
});
test('a pointer without exactly one canonical reference is read completely and judged as before',async()=>{
 const base=new URL(independent),run=async body=>{const f=countedTransport(body);return{meta:await f.context.dwdRucStaticMetadata(base),f}};
 const other=await run(JSON.stringify(root));assert.equal(other.meta.run,'2026-12-13T16:00');assert.equal(other.f.parsed.length,2);
 const nested=JSON.stringify({nested:{snapshot:{bytes:ref.bytes,key:ref.key,sha256:ref.sha256}},dataContract:'ruc-schema-v1'});
 const reference=`"snapshot":{"bytes":${ref.bytes},"key":"${ref.key}","sha256":"${ref.sha256}"}`;
 for(const body of [published.replace('ruc-schema-v1','v999'),published.slice(0,-4),published.replace(reference,reference+','+reference.replace(ref.key,'../secrets')),nested,published.replace(ref.key,`snapshots/${'0'.repeat(64)}.json`)]){
  const {meta,f}=await run(body);assert.equal(meta,null,body.slice(0,80));assert.ok(f.calls.length<=2);
 }
});
test('old same-origin paths stream only from fixed origin without client credentials/query',async()=>{
 const f=worker(),env={MID_RUC_DATA_PLANE_MODE:'independent-v1'};
 const r=await f.context.midRucDataProxy(new Request('https://www.midwx.app/ruc/runs/test/data.bin?personal=ignored',{headers:{Cookie:'private',Authorization:'private'}}),env);
 assert.equal(await r.text(),'original-binary');assert.equal(r.headers.get('x-mid-ruc-data-plane'),'independent-v1');
 const call=f.calls.at(-1);assert.equal(call.url,independent+'runs/test/data.bin');
 assert.deepEqual(Object.keys(call.init.headers).sort(),['Accept','Accept-Encoding']);
});
test('hourly measurement pointer is never cached, its addressed file is immutable',async()=>{
 const f=worker(),env={MID_RUC_DATA_PLANE_MODE:'independent-v1'},get=key=>f.context.midRucDataProxy(new Request('https://www.midwx.app/ruc/'+key),env);
 assert.equal((await get('observed/latest.json')).headers.get('cache-control'),'no-store');
 assert.match((await get(`observed/${'a'.repeat(64)}.json`)).headers.get('cache-control'),/immutable/);
 assert.equal((await get('observed/other.json')).status,400);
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
 execFileSync('python3',['tools/ruc/test_independent_recovery.py'],{stdio:'pipe'});
 execFileSync('python3',['tools/ruc/test_independent_fast_installer.py'],{stdio:'pipe'});
 execFileSync('python3',['-m','unittest','discover','-s','tools/ruc/independent-data-repository/tools','-p','test_*.py'],{stdio:'pipe'});
});

// Execute the real rollback module with synthetic Cloudflare receipts and no network.
test('route rollback deletes only this runner receipt, rejects ownership drift and verifies absence',()=>{
 const dir=mkdtempSync(join(tmpdir(),'mid-data-route-'));
 const moduleUrl=new URL('../tools/cloudflare/rollback_independent_routes.mjs',import.meta.url).href;
 const zone='a'.repeat(32),id='b'.repeat(32),pattern='www.midwx.app/ruc/*';
 try{
  writeFileSync(join(dir,'.mid-created-ruc-routes.json'),JSON.stringify({zone,worker:'mid-worker',routes:[{id,pattern}]}));
  for(const drift of [false,true]){
   const program=`let rows=[{id:${JSON.stringify(id)},pattern:${JSON.stringify(pattern)},script:${JSON.stringify(drift?'foreign-worker':'mid-worker')}},{id:'c'.repeat(32),pattern:'www.midwx.app/api/mid-worker*',script:'mid-worker'}];let deletes=0;
    globalThis.fetch=async(url,init)=>{if(init.method==='DELETE'){if(url.split('/').at(-1)!==${JSON.stringify(id)})throw Error('wrong route');deletes++;rows=rows.filter(r=>r.id!==${JSON.stringify(id)});return new Response(JSON.stringify({success:true,result:{}}))}return new Response(JSON.stringify({success:true,result:rows}))};
    let rejected=false;try{await import(${JSON.stringify(moduleUrl)})}catch(e){if(!/ownership drift/.test(e.message))throw e;rejected=true}
    if(${JSON.stringify(drift)}?(!rejected||deletes!==0):(rejected||deletes!==1||rows.length!==1))throw Error('rollback invariant');`;
   execFileSync(process.execPath,['--input-type=module','--eval',program],{cwd:dir,env:{...process.env,CLOUDFLARE_API_TOKEN:'synthetic-test-token',MID_CLOUDFLARE_WORKER_NAME:'mid-worker'},stdio:'pipe'});
  }
  const installer=readFileSync(new URL('../ci/github/staged/independent-data-cutover-install-mid.yml',import.meta.url),'utf8');
  assert.doesNotMatch(installer,/steps\.rollback_data_routes\.conclusion == 'success'/);
  assert.match(installer,/failure\(\) && steps\.same_origin_route\.outcome != 'skipped'/);
  assert.match(installer,/needs: \[install_build, deploy_worker\]/);
  assert.ok(installer.indexOf('id: rollback_data_routes')<installer.indexOf('id: rollback_worker'));
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('independent shipped Worker executes signed native point transport and legacy countercases',()=>{
 try{
  execFileSync(process.execPath,['--test',new URL('../tests/unit/mid-ruc-fast-pages-worker-point.test.mjs',import.meta.url).pathname],{stdio:'pipe',encoding:'utf8',timeout:120000,env:childEnvironment});
 }catch(error){
  // GitHub's Node test reporter abbreviates Buffer contents; preserve the actual failing assertions.
  if(error?.stdout)process.stdout.write(error.stdout);
  if(error?.stderr)process.stderr.write(error.stderr);
  throw error;
 }
});

test('new RUC route intent precedes POST and malformed/unknown receipts retain verified rollback ownership',()=>{
 const dir=mkdtempSync(join(tmpdir(),'mid-data-route-intent-'));
 const moduleUrl=new URL('../tools/cloudflare/ensure_same_origin_route.mjs',import.meta.url).href;
 try{for(const failure of ['malformed','timeout']){
  const program=`import {readFileSync} from 'node:fs';let rows=[{id:'a'.repeat(32),pattern:'www.midwx.app/api/mid-worker*',script:'mid-worker'}],posts=0;
  globalThis.fetch=async(url,init)=>{
   if(init.method==='POST'){
    const request=JSON.parse(init.body),journal=JSON.parse(readFileSync('.mid-created-ruc-routes.json','utf8'));if(journal.routes.at(-1).pending!==true||journal.routes.at(-1).pattern!==request.pattern)throw Error('missing pre-POST intent');
    posts++;rows.push({id:'b'.repeat(32),...request});if(${JSON.stringify(failure)}==='timeout')throw Error('synthetic timeout');return Response.json({success:true,result:{}});
   }
   return Response.json({success:true,result:rows});
  };
  let failed=false;try{await import(${JSON.stringify(moduleUrl)})}catch(e){if(!/receipt invalid|synthetic timeout/.test(e.message))throw e;failed=true}
  const journal=JSON.parse(readFileSync('.mid-created-ruc-routes.json','utf8'));if(!failed||posts!==1||journal.routes.length!==1||journal.routes[0].id!=='b'.repeat(32)||journal.routes[0].pending)throw Error('unverified or repeated route mutation');`;
  execFileSync(process.execPath,['--input-type=module','--eval',program],{cwd:dir,env:{...process.env,CLOUDFLARE_API_TOKEN:'synthetic',MID_CLOUDFLARE_WORKER_NAME:'mid-worker',MID_CLOUDFLARE_ZONE_ID:'a'.repeat(32),MID_RUC_DATA_PLANE_MODE:'independent-v1'},stdio:'pipe'});
 }}finally{rmSync(dir,{recursive:true,force:true})}
});
