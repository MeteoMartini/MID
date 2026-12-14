import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign,webcrypto} from 'node:crypto';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {independentFastAudience,verifyIndependentFastOidcProof} from './independent_fast_oidc.mjs';
const pair=generateKeyPairSync('rsa',{modulusLength:2048}),kid='independent-unit';
const jwks={keys:[{...pair.publicKey.export({format:'jwk'}),kid,use:'sig',alg:'RS256'}]};
const now=Date.parse('2026-12-13T16:30:00Z'),run='2026-12-13T16:00',publisherSha='b'.repeat(40),decoderSha='c'.repeat(40),sha='a'.repeat(64);
const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
function proof(change={}){
 const claims={iss:'https://token.actions.githubusercontent.com',aud:independentFastAudience(sha,decoderSha),repository:'MeteoMartini/MID-Data',repository_id:'1495237160',ref:'refs/heads/main',workflow_ref:'MeteoMartini/MID-Data/.github/workflows/publish.yml@refs/heads/main',sha:publisherSha,run_id:'42',run_attempt:'1',event_name:'workflow_dispatch',iat:now/1000-30,exp:now/1000+300,...change};
 const value=encode({alg:'RS256',kid})+'.'+encode(claims);
 return{schema:'mid.ruc.fast-oidc-proof.v2',run,manifestSha256:sha,publisherSha,decoderSha,runId:42,runAttempt:1,oidcToken:value+'.'+sign('RSA-SHA256',Buffer.from(value),pair.privateKey).toString('base64url')};
}
test('new trust zone verifies real RSA signature with exact publisher pin and decoder audience',async()=>{
 assert.equal((await verifyIndependentFastOidcProof(proof(),jwks,{publisherSha,now})).sha,sha);
});
for(const [field,value] of [['repository','MeteoMartini/MID'],['repository_id','1305110795'],['workflow_ref','MeteoMartini/MID/.github/workflows/mid-ruc-preprocess.yml@refs/heads/main'],['sha','d'.repeat(40)],['run_id','43'],['run_attempt','2'],['event_name','pull_request'],['ref','refs/heads/codex/fake'],['aud','wrong'],['iss','https://evil.test'],['iat',now/1000+600]])test('new trust zone rejects signed '+field,async()=>assert.equal(await verifyIndependentFastOidcProof(proof({[field]:value}),jwks,{publisherSha,now}),null));
test('no pin, legacy proof, decoder tampering, fake signature and expired native run never qualify',async()=>{
 for(const [p,options] of [[proof(),{now}],[{...proof(),schema:'mid.ruc.fast-oidc-proof.v1'},{publisherSha,now}],[{...proof(),decoderSha:'d'.repeat(40)},{publisherSha,now}],[{...proof(),oidcToken:proof().oidcToken.slice(0,-5)+'AAAAA'},{publisherSha,now}],[proof(),{publisherSha,now:now+5*3600000}]])assert.equal(await verifyIndependentFastOidcProof(p,jwks,options),null);
});

test('shipped Worker mirror independently verifies signed authority and rejects pin drift',async()=>{
 const canonical=readFileSync(new URL('./independent_fast_oidc.mjs',import.meta.url),'utf8').replaceAll('export ','');
 const core=readFileSync(new URL('../../worker-src/00-core-observations.js',import.meta.url),'utf8');assert.ok(core.includes(canonical));
 const ctx=vm.createContext({crypto:webcrypto,TextDecoder,TextEncoder,Uint8Array,atob});vm.runInContext(canonical,ctx);
 assert.equal((await ctx.verifyIndependentFastOidcProof(proof(),jwks,{publisherSha,now})).sha,sha);
 assert.equal(await ctx.verifyIndependentFastOidcProof(proof(),jwks,{publisherSha:'e'.repeat(40),now}),null);
});
