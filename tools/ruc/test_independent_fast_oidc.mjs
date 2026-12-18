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
function proof(change={},header={alg:'RS256',kid}){
 const claims={iss:'https://token.actions.githubusercontent.com',aud:independentFastAudience(sha,decoderSha),repository:'MeteoMartini/MID-Data',repository_id:'1495237160',ref:'refs/heads/main',workflow_ref:'MeteoMartini/MID-Data/.github/workflows/publish.yml@refs/heads/main',sha:publisherSha,run_id:'42',run_attempt:'1',event_name:'workflow_dispatch',iat:now/1000-30,exp:now/1000+300,...change};
 const value=encode(header)+'.'+encode(claims);
 return{schema:'mid.ruc.fast-oidc-proof.v2',run,manifestSha256:sha,publisherSha,decoderSha,runId:42,runAttempt:1,oidcToken:value+'.'+sign('RSA-SHA256',Buffer.from(value),pair.privateKey).toString('base64url')};
}
test('new trust zone verifies real RSA signature with exact publisher pin and decoder audience',async()=>{
 assert.equal((await verifyIndependentFastOidcProof(proof(),jwks,{publisherSha,now})).sha,sha);
});
test('publisher handover retains exactly one signed original within its existing model window',async()=>{
 const original=proof(),previousFast=Object.fromEntries(['publisherSha','decoderSha','manifestSha256','run','runId','runAttempt'].map(key=>[key,original[key]]));
 const options={publisherSha:'d'.repeat(40),previousFast,now};
 const accepted=await verifyIndependentFastOidcProof(original,jwks,options);
 assert.equal(accepted.publisherSha,publisherSha);assert.equal(accepted.sha,sha);
 assert.equal(await verifyIndependentFastOidcProof(original,jwks,{...options,now:now+5*3600000}),null);
 for(const [key,value] of [['publisherSha','e'.repeat(40)],['decoderSha','e'.repeat(40)],['manifestSha256','e'.repeat(64)],['run','2026-12-13T15:00'],['runId',43],['runAttempt',2]]){
  assert.equal(await verifyIndependentFastOidcProof(original,jwks,{...options,previousFast:{...previousFast,[key]:value}}),null,key);
 }
 assert.equal(await verifyIndependentFastOidcProof(original,jwks,{...options,previousFast:{...previousFast,extra:true}}),null);
 assert.equal(await verifyIndependentFastOidcProof({...original,oidcToken:original.oidcToken.slice(0,-5)+'AAAAA'},jwks,options),null);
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

test('published origin receipt survives bearer expiry but never extends original four-hour model validity',async()=>{
 const p=proof({iat:now/1000-900,exp:now/1000-600});
 assert.ok(await verifyIndependentFastOidcProof(p,jwks,{publisherSha,now}));
 assert.equal(await verifyIndependentFastOidcProof(p,jwks,{publisherSha,now:now+5*3600000}),null);
});
test('malformed JSON types, algorithm, key and independent issuance clock guards fail closed',async()=>{
 const options={publisherSha,now};
 for(const header of [null,[],{alg:'HS256',kid},{alg:'RS256',kid:'unknown'}])assert.equal(await verifyIndependentFastOidcProof(proof({},header),jwks,options),null);
 const malformed=proof();malformed.oidcToken=encode({alg:'RS256',kid})+'.'+encode(null)+'.AA';assert.equal(await verifyIndependentFastOidcProof(malformed,jwks,options),null);
 assert.equal(await verifyIndependentFastOidcProof(proof(),{keys:[jwks.keys[0],jwks.keys[0]]},options),null);
 for(const claims of [{iat:now/1000+120,exp:now/1000+420},{nbf:now/1000+120},{iat:now/1000-60,exp:now/1000+841},{iat:now/1000-14401,exp:now/1000-14101}])assert.equal(await verifyIndependentFastOidcProof(proof(claims),jwks,options),null);
});

test('actual immutable Git profile admits observer-only commit drift, not production/workflow/identity changes',async()=>{
 const {mkdtempSync,mkdirSync,writeFileSync,rmSync,symlinkSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const {execFileSync}=await import('node:child_process');
 const {collectPublisherGitProfile}=await import('./publisher_profile_git.mjs');
 const root=mkdtempSync(join(tmpdir(),'mid-profile-actual-git-'));
 const git=(...args)=>execFileSync('git',args,{cwd:root,stdio:'pipe'}).toString().trim();
 try{
  git('init','-q');git('config','user.name','Git fixture');git('config','user.email','fixture@example.invalid');
  for(const d of ['.github/workflows','tools','observer'])mkdirSync(join(root,d),{recursive:true});
  writeFileSync(join(root,'.github/workflows/publish.yml'),'pinned publisher workflow');
  writeFileSync(join(root,'tools/publish.py'),'qualified original code');
  writeFileSync(join(root,'observer/reader.py'),'original observer');
  writeFileSync(join(root,'README.md'),'original description');
  const commit=async()=>{git('add','-A');git('commit','-qm','fixture');const h=git('rev-parse','HEAD');return {h,...await collectPublisherGitProfile({repo:root,sha:h})}};
  const base=await commit();
  writeFileSync(join(root,'observer/reader.py'),'new read-only observer');writeFileSync(join(root,'README.md'),'new docs');
  const successor=await commit();
  assert.notEqual(successor.h,base.h);assert.equal(successor.publisherProfileSha256,base.publisherProfileSha256);
  const options={publisherSha,publisherProfiles:[base.publisherProfileSha256],now};
  const signed=x=>({...proof({sha:x.h,workflow_sha:x.h,environment:'github-pages'}),publisherSha:x.h,publisherProfile:x.publisherProfile});
  const admitted=await verifyIndependentFastOidcProof(signed(successor),jwks,options);
  assert.equal(admitted.publisherSha,successor.h);assert.equal(admitted.publisherProfileSha256,base.publisherProfileSha256);
  const canonical=readFileSync(new URL('./independent_fast_oidc.mjs',import.meta.url),'utf8').replaceAll('export ','');
  const ctx=vm.createContext({crypto:webcrypto,TextDecoder,TextEncoder,Uint8Array,atob,btoa});vm.runInContext(canonical,ctx);
  assert.equal((await ctx.verifyIndependentFastOidcProof(signed(successor),jwks,options)).publisherProfileSha256,base.publisherProfileSha256);
  for(const candidate of [
   {...signed(successor),publisherProfile:base.publisherProfile},
   {...signed(successor),publisherProfile:{...successor.publisherProfile,root:base.publisherProfile.root}},
   {...signed(successor),publisherProfile:{...successor.publisherProfile,extra:true}},
   {...signed(successor),oidcToken:proof({sha:successor.h,workflow_sha:base.h,environment:'github-pages'}).oidcToken},
   {...signed(successor),oidcToken:proof({sha:successor.h,workflow_sha:successor.h,environment:'other'}).oidcToken},
  ])assert.equal(await verifyIndependentFastOidcProof(candidate,jwks,options),null);
  assert.equal(await verifyIndependentFastOidcProof(signed(successor),jwks,{publisherSha,now}),null);
  writeFileSync(join(root,'tools/publish.py'),'changed production algorithm');
  const scienceChange=await commit();assert.notEqual(scienceChange.publisherProfileSha256,base.publisherProfileSha256);
  assert.equal(await verifyIndependentFastOidcProof(signed(scienceChange),jwks,options),null);
  writeFileSync(join(root,'tools/publish.py'),'qualified original code');
  writeFileSync(join(root,'.github/workflows/publish.yml'),'changed trust workflow');
  const workflowChange=await commit();assert.equal(await verifyIndependentFastOidcProof(signed(workflowChange),jwks,options),null);
  writeFileSync(join(root,'.github/workflows/publish.yml'),'pinned publisher workflow');
  rmSync(join(root,'observer'),{recursive:true});symlinkSync('tools',join(root,'observer'));
  git('add','-A');git('commit','-qm','unsafe observer root');
  await assert.rejects(collectPublisherGitProfile({repo:root,sha:git('rev-parse','HEAD')}),/observer namespace type/);
 }finally{rmSync(root,{recursive:true,force:true})}
});
