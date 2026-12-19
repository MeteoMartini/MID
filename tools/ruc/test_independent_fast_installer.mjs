import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign,createHash} from 'node:crypto';
import {verifyIndependentInstallerFast} from './verify_independent_fast.mjs';
const now=Date.parse('2026-12-13T16:30:00Z'),run='2026-12-13T16:00',publisherSha='a'.repeat(40),decoderSha='b'.repeat(40);
const authority={repository:'MeteoMartini/MID-Data',publisherSha,activationQualified:true};
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...publicKey.export({format:'jwk'}),kid:'installer-fixture',alg:'RS256',use:'sig'};
const manifest=Buffer.from(JSON.stringify({run,schema:'mid.ruc.fast-paged-shadow.v1'}));
const sha=createHash('sha256').update(manifest).digest('hex');
const encode=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
const claims={iss:'https://token.actions.githubusercontent.com',aud:'mid-ruc-fast-manifest:v2:'+sha+':'+decoderSha,repository:'MeteoMartini/MID-Data',repository_id:'1495237160',ref:'refs/heads/main',workflow_ref:'MeteoMartini/MID-Data/.github/workflows/publish.yml@refs/heads/main',sha:publisherSha,run_id:'42',run_attempt:'1',event_name:'workflow_dispatch',iat:now/1000-60,nbf:now/1000-60,exp:now/1000+240};
const signing=encode({alg:'RS256',kid:jwk.kid})+'.'+encode(claims);
const proof={schema:'mid.ruc.fast-oidc-proof.v2',publisherSha,decoderSha,manifestSha256:sha,run,runId:42,runAttempt:1,oidcToken:signing+'.'+sign('RSA-SHA256',Buffer.from(signing),privateKey).toString('base64url')};
function fixture({header=true,corrupt=false}={}){
 const calls=[];
 return{calls,fetchImpl:async(url,options)=>{
  calls.push(String(url));assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
  if(String(url)==='https://token.actions.githubusercontent.com/.well-known/jwks')return new Response(JSON.stringify({keys:[jwk]}));
  assert.ok(String(url).startsWith('https://www.midwx.app/ruc/'));
  const body=String(url).endsWith('publisher-proof.v3.json')?JSON.stringify(proof):corrupt?Buffer.from('corrupt'):manifest;
  return new Response(body,{headers:header?{'x-mid-ruc-data-plane':'independent-v1'}:{}});
 }};
}
const readPoint=async(bytes,expected,load,index)=>{
 assert.deepEqual(bytes,manifest);assert.equal(expected,sha);assert.equal(index,294442);
 return{available:true,epsAvailable:false,hours:Array(7),rapid5Minutes:Array(73),rapid15Minutes:Array(25),modelRunUtc:run+'Z'};
};
test('Installer admission verifies real RSA issuer and immutable same-origin identity without copying data',async()=>{
 const f=fixture(),v=await verifyIndependentInstallerFast({authority,now,...f,readPoint});
 assert.equal(v.appDataBytes,0);assert.equal(v.issuerVerified,true);assert.equal(v.nativePointVerified,true);
 assert.deepEqual(f.calls,['https://www.midwx.app/ruc/fast/publisher-proof.v3.json','https://token.actions.githubusercontent.com/.well-known/jwks','https://www.midwx.app/ruc/snapshots/fast-'+sha+'.json']);
});
test('Installer identifies the actual retained issuer separately from the new publisher target',async()=>{
 const previousFast=Object.fromEntries(['publisherSha','decoderSha','manifestSha256','run','runId','runAttempt'].map(key=>[key,proof[key]]));
 const target='d'.repeat(40),handover={...authority,publisherSha:target,previousFast};
 const result=await verifyIndependentInstallerFast({authority:handover,now,...fixture(),readPoint});
 assert.equal(result.publisherSha,publisherSha);assert.equal(result.targetPublisherSha,target);
 assert.equal(result.issuerVerified,true);assert.equal(result.appDataBytes,0);
});
test('Installer never admits an unqualified authority, mismatched pin, missing proxy or corrupted manifest',async()=>{
 for(const [a,reason] of [[{...authority,activationQualified:false},/Installer authority/],[{...authority,publisherSha:'c'.repeat(40)},/issuer rejected/]])await assert.rejects(verifyIndependentInstallerFast({authority:a,now,...fixture(),readPoint}),reason);
 for(const [options,reason] of [[{header:false},/proxy not qualified/],[{corrupt:true},/immutable manifest mismatch/]])await assert.rejects(verifyIndependentInstallerFast({authority,now,...fixture(options),readPoint}),reason);
});
test('actual reader result must preserve native axes and EPS unavailable semantics',async()=>{
 await assert.rejects(verifyIndependentInstallerFast({authority,now,...fixture(),readPoint:async()=>({...await readPoint(manifest,sha,null,294442),epsAvailable:true})}),/native record admission/);
});
test('expired or absent Fast is explicit unavailability, never synthetic freshness or signature acceptance',async()=>{
 const f=fixture();const expired=await verifyIndependentInstallerFast({authority,now:now+14400000,...f,readPoint});
 assert.equal(expired.fastAvailable,false);assert.equal(expired.reason,'expired');assert.equal(expired.issuerVerified,false);assert.equal(f.calls.length,1);
 const missing=await verifyIndependentInstallerFast({authority,now,fetchImpl:async()=>new Response(null,{status:404,headers:{'x-mid-ruc-data-plane':'independent-v1'}}),readPoint});
 assert.equal(missing.fastAvailable,false);assert.equal(missing.reason,'not-published');assert.equal(missing.nativePointVerified,false);
});
