import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{dwdRucNativeFastPagesPointPayload} from '../../worker.js';
import {sha256hex} from '../../tools/ruc/ruc_fast_paged_point_shadow.mjs';
import {generateKeyPairSync,sign} from 'node:crypto';
const run=new Date(Math.floor(Date.now()/3600000)*3600000).toISOString().slice(0,16),start=Date.parse(run+'Z'),source='a'.repeat(64);
const names={'lookup.bin':[4,964*596],'deterministic.bin':[168,542040],'rapid-5m.bin':[146,542040],'rapid-15m.bin':[150,542040]};
const fields=[['temperature_2m','°C',.01,0],['dew_point_2m','°C',.01,0],['relative_humidity_2m','%',.1,0],
 ['pressure_msl','hPa',.1,0],['wind_speed_10m','kn',.01,0],['wind_direction_10m','°',.1,0],
 ['wind_gusts_10m','kn',.01,0],['precipitation','mm',.01,0],['cloud_cover','%',.1,0],
 ['cloud_cover_low','%',.1,0],['cape','J/kg',.1,0],['convective_inhibition','J/kg',.1,0]];
const axis=(minutes,count)=>Array.from({length:count},(_,i)=>new Date(start+minutes*i*60000).toISOString().slice(0,16));
async function fixture(){
 const pages={};const objects={};
 for(const [name,[unit,count]] of Object.entries(names)){
  const chunkCount=Math.ceil(count/512),parts=[];
  for(let i=0;i<chunkCount;i++){
   const cells=Math.min(512,count-i*512),key='fast/pages/'+run.replaceAll('-','').replaceAll(':','')+'/'+name.slice(0,-4)+'/'+String(i).padStart(4,'0')+'.bin';
   let hash=source;
   if(i===0){
    const data=new Uint8Array(cells*unit);
    if(name==='lookup.bin')new DataView(data.buffer).setUint32(0,0,true);
    if(name==='deterministic.bin'){new DataView(data.buffer).setInt16(0,-32768,true);new DataView(data.buffer).setInt16(2,0,true);new DataView(data.buffer).setInt16(4,221,true);}
    if(name==='rapid-5m.bin')new DataView(data.buffer).setInt16(2,123,true);
    if(name==='rapid-15m.bin')new DataView(data.buffer).setInt16(6,125,true);
    pages[key]=data;hash=await sha256hex(data);
   }
   parts.push({firstCell:i*512,cells,key,bytes:cells*unit,sha256:hash});
  }
  objects[name]={sourceSha256:source,bytesPerCell:unit,cellCount:count,parts};
 }
 const manifest={schema:'mid.ruc.fast-paged-shadow.v1',run,nativePoints:542040,chunkCells:512,
  sourceManifestSha256:source,sourceGribSha256:source,sourceNativeBytes:253804736,
  epsAvailable:false,productionEnabled:false,publicationAuthorized:false,realtimeConsumerEnabled:false,
  fields:fields.map(([name,unit,scale,offset])=>({name,unit,scale,offset})),
  grid:{nx:964,ny:596,nativePointCount:542040,latMin:48,lonMin:8,dx:.01,dy:.01},timeAxes:{hourly:axis(60,7),rapid5:axis(5,73),rapid15:axis(15,25)},objects};
 const raw=new TextEncoder().encode(JSON.stringify(manifest));
 return {raw,sha:await sha256hex(raw),pages,manifest};
}

const env=sha=>({MID_DWD_RUC_FAST_ENABLED:'true',MID_DWD_RUC_FAST_MANIFEST_SHA256:sha});
function mockPages(f,{manifest=f.raw,status=200,mutate=null,oidc=null,independent=false,foreignAt=0,redirectedAt=0}={}){
 const urls=[],old=globalThis.fetch;let objectReads=0;
 const result=(url,body,init)=>{
  const r=new Response(body,init);objectReads++;Object.defineProperty(r,'url',{value:objectReads===foreignAt?'https://foreign.example/data':url});Object.defineProperty(r,'redirected',{value:objectReads===redirectedAt});return r;
 };
 const proofPath='/ruc/fast/publisher-proof.v2.json';
 const base=independent?'https://meteomartini.github.io/MID-Data/':'https://www.midwx.app/ruc/';
 const canonicalProof=base+'fast/publisher-proof.'+(independent?'v3':'v2')+'.json';
 globalThis.fetch=async function fetchPages(input,init){
  const u=String(input);urls.push(u);
  if(u==='https://midwx.app'+proofPath){
   const redirect=Response.redirect(canonicalProof,301);
   if(init?.redirect==='error')throw new TypeError('Fetch redirect rejected');
   if(init?.redirect==='manual')return redirect;
   return fetchPages(redirect.headers.get('location'),init);
  }
  if(u===canonicalProof)return new Response(oidc?JSON.stringify(oidc.proof):'',{status:oidc?200:404});
  if(u==='https://token.actions.githubusercontent.com/.well-known/jwks'){
   assert.equal(init?.redirect,'manual','The keys request must never follow redirects');
   return oidc?.keysRedirect?Response.redirect(oidc.keysRedirect):
    new Response(JSON.stringify(oidc?.jwks||{keys:[]}),{status:200});
  }
  if(u===base+'fast/paged-shadow.json'){if(independent){assert.equal(init.redirect,'error');assert.equal(init.credentials,'omit')}return result(u,status===200?manifest:'',{status})}
  const key=u.replace(base,''),bytes=f.pages[key];
  if(!bytes)throw Error('Unmatched Fast Pages read: '+key);
  if(independent){assert.equal(init.redirect,'error');assert.equal(init.credentials,'omit')}
  return result(u,mutate?mutate(key,bytes):bytes,{status:200});
 };
 return {urls,restore:()=>{globalThis.fetch=old}};
}
test('opt-in health reports the failed proof HTTP stage without exposing the proof',async()=>{
 const f=await fixture(),m=mockPages(f);
 try{
  const response=await worker.fetch(new Request('https://mid.test/?mode=ruc-health&fast=1'),{});
  const {fast}=await response.json();
  assert.equal(fast.trusted,false);
  assert.equal(fast.pointReady,false);
  assert.equal(fast.verificationStage,'proof-request');
  assert.equal(fast.upstreamHttpStatus,404);
  assert.deepEqual(Object.keys(fast).sort(),[
   'configured','pointReady','run','signedPagesEnabled','trusted','upstreamHttpStatus','verificationStage',
  ]);
 }finally{m.restore()}
});
test('Fast consumer without a trusted release SHA is inert, no fetch',async()=>{
 const old=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>{calls++;throw Error('unexpected network')};
 try{
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,{MID_DWD_RUC_FAST_OIDC_ENABLED:'false'}),null);
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,{MID_DWD_RUC_FAST_ENABLED:'true',MID_DWD_RUC_FAST_MANIFEST_SHA256:'bad',MID_DWD_RUC_FAST_OIDC_ENABLED:'false'}),null);
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,{MID_DWD_RUC_FAST_ENABLED:'false',MID_DWD_RUC_FAST_MANIFEST_SHA256:'a'.repeat(64)}),null);
  assert.equal(calls,0);
 }finally{globalThis.fetch=old}
});
test('release-SHA-pinned Fast Pages point preserves 7/73/25 UTC, native zero vs NoData and EPS unavailable',async()=>{
 const f=await fixture(),m=mockPages(f);
 try{
  const p=await dwdRucNativeFastPagesPointPayload(48,8,env(f.sha));
  assert.ok(p);
  assert.equal(p.mid_ruc.epsAvailability,'unavailable');
  assert.equal(p.hourly.time.length,7);
  assert.equal(p.rapid.precip5.time.length,73);
  assert.equal(p.rapid.convection15.time.length,25);
  // Hourly consumer deliberately exposes full ISO 8601 UTC; rapid axes use minute precision.
   assert.deepEqual(p.hourly.time,axis(60,7).map(value=>`${value}:00.000Z`),'native hourly UTC validity timeline must be exact');
  assert.deepEqual(p.rapid.precip5.time,axis(5,73),'native 5min UTC validity timeline must be exact');
  assert.deepEqual(p.rapid.convection15.time,axis(15,25),'native 15min UTC validity timeline must be exact');
  assert.equal(p.hourly.temperature_2m[0],null);
  assert.equal(p.hourly.dew_point_2m[0],0);
  assert.equal(p.rapid.precip5.precipitation[0],null);
  assert.equal(p.rapid.precip5.precipitation[1],1.23);
  assert.equal(p.rapid.convection15.precipitation[1],1.25);
  assert.equal(m.urls.length,5);
  assert.ok(m.urls.every(u=>u==='https://midwx.app/ruc/fast/publisher-proof.v2.json'||u.startsWith('https://www.midwx.app/ruc/fast/')));
 }finally{m.restore()}
});
test('wrong externally issued SHA rejects otherwise valid manifest before chunk reads',async()=>{
 const f=await fixture(),m=mockPages(f);
 try{
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,env('f'.repeat(64))),null);
  assert.equal(m.urls.length,1);
 }finally{m.restore()}
});
test('missing Pages manifest is NoData, never a fabricated dry value',async()=>{
 const f=await fixture(),m=mockPages(f,{status:404});
 try{
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,env(f.sha)),null);
  assert.equal(m.urls.length,1);
 }finally{m.restore()}
});
test('expired native DWD run fails closed before native chunk I/O',async()=>{
 const f=await fixture();
 f.manifest.run=new Date(Date.now()-6*3600000).toISOString().slice(0,16);
 const b=new TextEncoder().encode(JSON.stringify(f.manifest)),sha=await sha256hex(b),m=mockPages(f,{manifest:b});
 try{
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,env(sha)),null);
  assert.equal(m.urls.length,1);
 }finally{m.restore()}
});
test('corrupted original native chunk fails SHA verification instead of returning dry values',async()=>{
 const f=await fixture(),m=mockPages(f,{mutate:(key,bytes)=>key.includes('/deterministic/')?bytes.map((v,i)=>i===0?v^1:v):bytes});
 try{
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,env(f.sha)),null);
  assert.ok(m.urls.length>=3);
 }finally{m.restore()}
});


// OIDC is the operational R2-free path: the issuer signature cryptographically
// binds manifest bytes, repository identity and the protected main workflow.
const fastOidcKeys=generateKeyPairSync('rsa',{modulusLength:2048});
const fastOidcJwk={...fastOidcKeys.publicKey.export({format:'jwk'}),kid:'mid-fast-unit-rsa',use:'sig',alg:'RS256'};
function oidcFixture(manifestSha,claimsOverride={},proofOverride={}){
 const now=Math.floor(Date.now()/1000);
 const claims={iss:'https://token.actions.githubusercontent.com',aud:'mid-ruc-fast-manifest:v1:'+manifestSha,
  repository:'MeteoMartini/MID',repository_id:'1305110795',ref:'refs/heads/main',
  workflow_ref:'MeteoMartini/MID/.github/workflows/mid-ruc-preprocess.yml@refs/heads/main',
  sha:'b'.repeat(40),run_id:'123456',run_attempt:'1',event_name:'schedule',
  iat:now-10,nbf:now-10,exp:now+290,...claimsOverride};
 const base64=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url');
 const unsigned=base64({alg:'RS256',typ:'JWT',kid:'mid-fast-unit-rsa'})+'.'+base64(claims);
 const token=unsigned+'.'+sign('RSA-SHA256',Buffer.from(unsigned),fastOidcKeys.privateKey).toString('base64url');
 return {schema:'mid.ruc.fast-oidc-proof.v1',run,manifestSha256:manifestSha,
  stableSha:'b'.repeat(40),runId:123456,runAttempt:1,oidcToken:token,...proofOverride};
}
const {dwdRucNativeFastPagesPointPayload:independentPoint}=await import('../../worker.js?independent-data-prefix');
const independentBase='https://meteomartini.github.io/MID-Data/',independentPublisher='c'.repeat(40),independentDecoder='b'.repeat(40);
function independentOidcFixture(manifestSha){
 const signed=oidcFixture(manifestSha,{aud:'mid-ruc-fast-manifest:v2:'+manifestSha+':'+independentDecoder,
  repository:'MeteoMartini/MID-Data',repository_id:'1495237160',
  workflow_ref:'MeteoMartini/MID-Data/.github/workflows/publish.yml@refs/heads/main',
  sha:independentPublisher,event_name:'workflow_dispatch'});
 return{schema:'mid.ruc.fast-oidc-proof.v2',run,manifestSha256:manifestSha,
  publisherSha:independentPublisher,decoderSha:independentDecoder,
  runId:123456,runAttempt:1,oidcToken:signed.oidcToken};
}
const independentEnv=(overrides={})=>({MID_DWD_RUC_FAST_ENABLED:'true',MID_RUC_DATA_PLANE_MODE:'independent-v1',
 MID_DWD_RUC_STATIC_BASE_URL:independentBase,MID_RUC_DATA_PUBLISHER_SHA:independentPublisher,...overrides});
test('independent shipped Worker verifies original signed native chunks at the qualified data prefix',async()=>{
 const f=await fixture(),m=mockPages(f,{independent:true,oidc:{proof:independentOidcFixture(f.sha),jwks:{keys:[fastOidcJwk]}}});
 try{
  const p=await independentPoint(48,8,independentEnv());
  assert.ok(p,'valid independent native data must reach the shipped point reader');
  assert.equal(p.hourly.temperature_2m[0],null);assert.equal(p.hourly.dew_point_2m[0],0);
  assert.equal(p.hourly.time.length,7);assert.equal(p.rapid.precip5.time.length,73);assert.equal(p.rapid.convection15.time.length,25);
  assert.equal(p.rapid.precip5.precipitation[0],null);assert.equal(p.rapid.precip5.precipitation[1],1.23);
  assert.equal(p.mid_ruc.epsAvailability,'unavailable');
  const dataReads=m.urls.filter(u=>u!=='https://token.actions.githubusercontent.com/.well-known/jwks');
  assert.equal(dataReads.length,6);assert.ok(dataReads.every(u=>u.startsWith(independentBase+'fast/')));
  assert.equal(dataReads.filter(u=>u.includes('/fast/pages/')).length,4);
 }finally{m.restore()}
});
test('independent Worker rejects foreign and nested origins before any network request',async()=>{
 const old=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;throw Error('unexpected network')};
 try{
  for(const base of ['https://foreign.example/MID-Data/',independentBase+'nested/','https://www.midwx.app/ruc/'])
   assert.equal(await independentPoint(48,8,independentEnv({MID_DWD_RUC_STATIC_BASE_URL:base})),null);
  assert.equal(calls,0);
 }finally{globalThis.fetch=old}
});
test('independent Worker rejects signed unsafe native chunk paths without following them',async()=>{
 for(const key of ['https://foreign.example/fast.bin','../ruc/fast/pages/0000.bin','/ruc/fast/pages/0000.bin']){
  const f=await fixture();f.manifest.objects['lookup.bin'].parts[0].key=key;
  const raw=new TextEncoder().encode(JSON.stringify(f.manifest)),sha=await sha256hex(raw);
  const m=mockPages(f,{independent:true,manifest:raw,oidc:{proof:independentOidcFixture(sha),jwks:{keys:[fastOidcJwk]}}});
  try{
   assert.equal(await independentPoint(48,8,independentEnv()),null);
   assert.ok(!m.urls.some(u=>u.includes('/fast/pages/')));assert.ok(!m.urls.includes(key));
  }finally{m.restore()}
 }
});
test('independent Worker corrupted native bytes remain unavailable rather than dry',async()=>{
 const f=await fixture(),m=mockPages(f,{independent:true,oidc:{proof:independentOidcFixture(f.sha),jwks:{keys:[fastOidcJwk]}},
  mutate:(key,bytes)=>key.includes('/deterministic/')?bytes.map((v,i)=>i===0?v^1:v):bytes});
 try{
  assert.equal(await independentPoint(48,8,independentEnv()),null);
  assert.ok(m.urls.some(u=>u.includes('/fast/pages/')));
 }finally{m.restore()}
});
test('independent publisher mismatch cannot use a manual digest or legacy R2 authority',async()=>{
 const f=await fixture(),m=mockPages(f,{independent:true,oidc:{proof:independentOidcFixture(f.sha),jwks:{keys:[fastOidcJwk]}}});
 let bucketReads=0;
 try{
  assert.equal(await independentPoint(48,8,independentEnv({MID_RUC_DATA_PUBLISHER_SHA:'d'.repeat(40),
   MID_DWD_RUC_FAST_MANIFEST_SHA256:f.sha,MID_DWD_RUC_DATA:{get:async()=>{bucketReads++;throw Error('legacy authority')}}})),null);
  assert.equal(bucketReads,0);assert.ok(!m.urls.some(u=>u.endsWith('paged-shadow.json')));
 }finally{m.restore()}
});
test('GitHub OIDC keys redirects fail closed and report the issuer response status',async()=>{
 const f=await fixture();
 const isolated=await import('../../worker.js?fast-oidc-redirect');
 const m=mockPages(f,{oidc:{proof:oidcFixture(f.sha),keysRedirect:'https://elsewhere.example/jwks'}});
 try{
  const response=await isolated.default.fetch(new Request('https://mid.test/?mode=ruc-health&fast=1'),{});
  const {fast}=await response.json();
  assert.equal(fast.trusted,false);
  assert.equal(fast.verificationStage,'issuer-keys-request');
  assert.equal(fast.upstreamHttpStatus,302);
  assert.ok(!m.urls.includes('https://elsewhere.example/jwks'));
 }finally{m.restore()}
});
test('GitHub-signed OIDC Pages proof enables native 7/73/25 Fast with no R2 binding or manually pinned SHA',async()=>{
 const f=await fixture(),m=mockPages(f,{oidc:{proof:oidcFixture(f.sha),jwks:{keys:[fastOidcJwk]}}});
 try{
  for(const bindR2 of [false,true]){
   let bucketReads=0;
   const bucket=bindR2&&{get:async()=>{bucketReads++;throw Error('R2 unavailable')}};
   const payload=await dwdRucNativeFastPagesPointPayload(48,8,bucket?{MID_DWD_RUC_DATA:bucket}:{});
   assert.ok(payload,'independent GitHub signature must authorize native Fast without R2');
   assert.equal(payload.mid_ruc.storage,'SHA-pinned GitHub Pages Fast');
   assert.equal(payload.mid_ruc.epsAvailability,'unavailable');
   assert.equal(payload.hourly.temperature_2m[0],null);
   assert.equal(payload.hourly.dew_point_2m[0],0);
   assert.equal(payload.rapid.precip5.time.length,73);
   assert.equal(payload.rapid.convection15.time.length,25);
   const start=m.urls.indexOf('https://midwx.app/ruc/fast/publisher-proof.v2.json');
   assert.ok(start>=0);
   assert.equal(m.urls[start+1],'https://www.midwx.app/ruc/fast/publisher-proof.v2.json');
   assert.ok(m.urls.includes('https://token.actions.githubusercontent.com/.well-known/jwks'));
   assert.ok(m.urls.includes('https://www.midwx.app/ruc/fast/paged-shadow.json'));
   assert.equal(bucketReads,0);
  }
 }finally{m.restore()}
});
test('forged or cross-workflow GitHub OIDC proof cannot read native Fast chunks',async()=>{
 const f=await fixture();
 const forged=oidcFixture(f.sha);
 const parts=forged.oidcToken.split('.');
 const signature=Buffer.from(parts[2],'base64url');
 signature[0]^=1;
 parts[2]=signature.toString('base64url');
 const invalid=[
  {...forged,oidcToken:parts.join('.')},
  oidcFixture(f.sha,{workflow_ref:'MeteoMartini/MID/.github/workflows/fake.yml@refs/heads/main'}),
  oidcFixture(f.sha,{repository_id:'100'}),
  oidcFixture(f.sha,{aud:'mid-ruc-fast-manifest:v1:'+'f'.repeat(64)}),
  oidcFixture(f.sha,{}, {stableSha:'f'.repeat(40)})
 ];
 for(const proof of invalid){
  const m=mockPages(f,{oidc:{proof,jwks:{keys:[fastOidcJwk]}}});
  try{
   assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,{}),null);
   assert.ok(!m.urls.some(url=>url.endsWith('/ruc/fast/paged-shadow.json')));
  }finally{m.restore()}
 }
});

const expectedReceiptVersion=JSON.parse(readFileSync(new URL('../../package.json',import.meta.url),'utf8')).version;
const fastTrustReceipt=(sha,overrides={})=>({
 schema:'mid.ruc.fast-publisher-trust.v1',version:expectedReceiptVersion,
 repository:'MeteoMartini/MID',stableSha:'1592963e12688af4b2f8c74f933033235849dcb7',
 run,fastManifestSha256:sha,...overrides
});
const withR2Receipt=(receipt,calls={count:0})=>({
 MID_DWD_RUC_FAST_OIDC_ENABLED:'false',
 MID_DWD_RUC_DATA:{get:async key=>{
  calls.count++;
  assert.equal(key,'ruc/fast/publisher-trust.v1.json');
  return receipt===null?null:{text:async()=>JSON.stringify(receipt)};
 }}
});
test('absent R2 Fast receipt uses a short negative cache without repeated object reads',async()=>{
 const m=mockPages({raw:new Uint8Array(0),pages:{}}),calls={count:0};
 try{
  const env=withR2Receipt(null,calls);
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,env),null);
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,env),null);
  assert.equal(calls.count,1);
  assert.equal(m.urls.length,0);
 }finally{m.restore()}
});
test('trusted R2 receipt automatically enables native Fast without public or manual digest binding',async()=>{
 const f=await fixture(),m=mockPages(f),calls={count:0};
 try{
  const payload=await dwdRucNativeFastPagesPointPayload(48,8,withR2Receipt(fastTrustReceipt(f.sha),calls));
  assert.ok(payload);
  assert.equal(payload.mid_ruc.fastManifestSha256,f.sha);
  assert.equal(payload.mid_ruc.epsAvailability,'unavailable');
  assert.equal(payload.hourly.temperature_2m[0],null);
  assert.equal(payload.hourly.dew_point_2m[0],0);
  assert.equal(m.urls.length,5);
  assert.equal(calls.count,1);
 }finally{m.restore()}
});
test('R2 receipt with valid SHA but a mismatched UTC run fails before chunks',async()=>{
 const f=await fixture(),m=mockPages(f);
 try{
  const otherRun=new Date(start-3600000).toISOString().slice(0,16);
  assert.notEqual(otherRun,run);
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,withR2Receipt(fastTrustReceipt(f.sha,{run:otherRun}))),null);
  assert.equal(m.urls.length,1);
 }finally{m.restore()}
});
test('untrusted or missing R2 receipt causes NoData before public Pages read',async()=>{
 const f=await fixture(),m=mockPages(f);
 try{
  for(const receipt of [
   null,
   fastTrustReceipt(f.sha,{version:'0.9.85.497'}),
   fastTrustReceipt(f.sha,{repository:'other/repo'}),
   fastTrustReceipt('not-a-sha'),
   fastTrustReceipt(f.sha,{stableSha:'z'.repeat(40)}),
   fastTrustReceipt(f.sha,{run:'not-a-run'})
  ]){
   const calls={count:0};
   assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,withR2Receipt(receipt,calls)),null);
   assert.equal(calls.count,1);
  }
  assert.equal(m.urls.length,0);
 }finally{m.restore()}
});
test('stale R2 trust proof cannot authorize a cached historic deterministic run',async()=>{
 const f=await fixture(),m=mockPages(f);
 try{
  const proof=fastTrustReceipt(f.sha,{run:new Date(Date.now()-6*3600000).toISOString().slice(0,13)+':00'});
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,withR2Receipt(proof)),null);
  assert.equal(m.urls.length,0);
 }finally{m.restore()}
});
test('explicitly disabled Fast binding prevents even trusted R2 read and Pages I/O',async()=>{
 const f=await fixture(),m=mockPages(f),calls={count:0};
 try{
  const e=withR2Receipt(fastTrustReceipt(f.sha),calls);
  e.MID_DWD_RUC_FAST_ENABLED='false';
  assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,e),null);
  assert.equal(calls.count,0);
  assert.equal(m.urls.length,0);
 }finally{m.restore()}
});

import {readFileSync} from 'node:fs';

// Exercise the exact canonical source adapter without expanding the production
// Worker export surface; all provenance and network dependencies are stubbed.
const adapterText=readFileSync(new URL('../../worker-src/00-core-observations.js',import.meta.url),'utf8');
const adapterStart=adapterText.indexOf('async function fetchDwdRucPointAdapter(');
const adapterEnd=adapterText.indexOf('\nfunction rucEpsProbabilityRows(',adapterStart);
assert.ok(adapterStart>=0&&adapterEnd>adapterStart,'canonical RUC adapter is present');

function pointAdapterHarness({fullRun,fastRun,trustRun=fastRun,fastValid=true,fullFromStatic=false}={}){
 const calls={r2:0,static:0,trust:0,fast:0};
 const payload=(utc,maxHours)=>utc?{mid_ruc:{run:utc},maxHours}:null;
 const adapters={
  dwdRucR2PointPayload:async()=>{calls.r2++;return fullFromStatic?null:payload(fullRun,27)},
  dwdRucStaticLatest:async()=>fullFromStatic&&fullRun?{meta:{run:fullRun}}:null,
  dwdRucStaticPointPayload:async()=>{calls.static++;return fullFromStatic?payload(fullRun,27):null},
  dwdRucTrustedFastManifestSha:async()=>{calls.trust++;return trustRun===undefined?null:{sha:'a'.repeat(64),run:trustRun}},
  dwdRucNativeFastPagesPointPayload:async()=>{calls.fast++;return fastValid?payload(fastRun,6):null},
  parseDwdRucPointPayload:(entry,_model,apiId)=>({
   successful:Boolean(entry?.mid_ruc?.run),apiId,
   initialisationTime:entry?.mid_ruc?.run?new Date(entry.mid_ruc.run+'Z').toISOString():undefined,
   maxHours:entry?.maxHours,
   hours:Array.from({length:entry?.maxHours===6?7:28},()=>({precipitation:0})),
   rapid:entry?.rapid||{},
  }),
 };
 const build=new Function(...Object.keys(adapters),
  adapterText.slice(adapterStart,adapterEnd)+'\nreturn fetchDwdRucPointAdapter;');
 return {adapter:build(...Object.values(adapters)),calls};
}
test('newer externally trusted native 0–6h run supersedes an older full RUC source',async()=>{
 const fastRun=run,fullRun=new Date(start-3600000).toISOString().slice(0,16);
 const {adapter,calls}=pointAdapterHarness({fullRun,fastRun});
 const point=await adapter({},48,8,0,{});
 assert.equal(point.adapter,'MID_DWD_RUC_FAST_PAGES');
 assert.equal(point.maxHours,6);
 assert.equal(point.initialisationTime,new Date(start).toISOString());
 assert.equal(calls.fast,1);
});
test('full RUC run with same or newer UTC initialization retains full 27h horizon without Fast chunks',async()=>{
 for(const fullRun of [run,new Date(start+3600000).toISOString().slice(0,16)]){
  const {adapter,calls}=pointAdapterHarness({fullRun,fastRun:run});
  const point=await adapter({},48,8,0,{});
  assert.equal(point.adapter,'MID_DWD_RUC_DATA');
  assert.equal(point.maxHours,27);
  assert.equal(calls.fast,0);
  assert.equal(calls.trust,1);
 }
});
test('newer Fast corruption falls back to existing full RUC and independent Fast works without full source',async()=>{
 const oldRun=new Date(start-3600000).toISOString().slice(0,16);
 const invalid=pointAdapterHarness({fullRun:oldRun,fastRun:run,fastValid:false});
 assert.equal((await invalid.adapter({},48,8,0,{})).maxHours,27);
 assert.equal(invalid.calls.fast,1);
 const independent=pointAdapterHarness({fastRun:run});
 assert.equal((await independent.adapter({},48,8,0,{})).adapter,'MID_DWD_RUC_FAST_PAGES');
 assert.equal(independent.calls.fast,1);
});
test('a proven newer Fast run is read before the static point, which stays the fallback',async()=>{
 const fullRun=new Date(start-3600000).toISOString().slice(0,16);
 const newer=pointAdapterHarness({fullRun,fastRun:run,fullFromStatic:true});
 assert.equal((await newer.adapter({},48,8,0,{})).adapter,'MID_DWD_RUC_FAST_PAGES');
 assert.equal(newer.calls.static,0,'superseded static products must not be decoded');
 const broken=pointAdapterHarness({fullRun,fastRun:run,fastValid:false,fullFromStatic:true});
 assert.equal((await broken.adapter({},48,8,0,{})).adapter,'MID_DWD_RUC_STATIC_BASE_URL');
 assert.deepEqual([broken.calls.fast,broken.calls.static],[1,1]);
 const same=pointAdapterHarness({fullRun:run,fastRun:run,fullFromStatic:true});
 assert.equal((await same.adapter({},48,8,0,{})).maxHours,27);
 assert.equal(same.calls.fast,0);
});
test('the admitted Fast manifest is parsed once per SHA, but its bytes are checked on every call',async()=>{
 const f=await fixture(),m=mockPages(f),parse=JSON.parse;let large=0;
 JSON.parse=(text,...rest)=>{if(String(text).length>100000)large++;return parse(text,...rest)};
 try{
  const first=await dwdRucNativeFastPagesPointPayload(48,8,env(f.sha)),parsed=large;
  assert.ok(first);assert.ok(parsed<=1);
  assert.deepEqual(await dwdRucNativeFastPagesPointPayload(48,8,env(f.sha)),first);assert.equal(large,parsed);
  m.restore();const altered=f.raw.slice();altered[altered.length-2]^=1;const bad=mockPages(f,{manifest:altered});
  try{assert.equal(await dwdRucNativeFastPagesPointPayload(48,8,env(f.sha)),null);assert.equal(large,parsed)}finally{bad.restore()}
 }finally{JSON.parse=parse;m.restore()}
});
test('explicit digest override rechecks native UTC before superseding full RUC',async()=>{
 const fullRun=run,oldRun=new Date(start-3600000).toISOString().slice(0,16);
 const {adapter,calls}=pointAdapterHarness({fullRun,fastRun:oldRun,trustRun:null});
 const point=await adapter({},48,8,0,{});
 assert.equal(point.maxHours,27);
 assert.equal(calls.fast,1);
});

test('independent Fast manifest and original chunks reject foreign final URLs and redirected responses',async()=>{
 for(const options of [{foreignAt:1},{foreignAt:2},{redirectedAt:1},{redirectedAt:2}]){
  const f=await fixture(),m=mockPages(f,{independent:true,oidc:{proof:independentOidcFixture(f.sha),jwks:{keys:[fastOidcJwk]}},...options});
  try{assert.equal(await independentPoint(48,8,independentEnv()),null);assert.ok(m.urls.every(u=>!u.includes('foreign.example')))}finally{m.restore()}
 }
});
