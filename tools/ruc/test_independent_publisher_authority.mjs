import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {publisherRootProfile,inspectPublisherAuthority,authorityAudience} from './publisher_authority_policy.mjs';
import {independentPublisherAuthorityAudience,verifyIndependentPublisherAuthority} from './independent_publisher_authority.mjs';
const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40),s='d'.repeat(40),id=1495237160;
const root='/repos/MeteoMartini/MID-Data',now=Date.parse('2026-12-15T08:30:00Z');
const tree={sha:b,truncated:false,tree:[{path:'.github',mode:'040000',type:'tree',sha:'1'.repeat(40)},{path:'tools',mode:'040000',type:'tree',sha:'2'.repeat(40)},{path:'observer',mode:'040000',type:'tree',sha:'3'.repeat(40)},{path:'README.md',mode:'100644',type:'blob',sha:'4'.repeat(40)}]};
const profile=publisherRootProfile(tree);
function fixture(){
 const pr={number:13,merged_at:'2026-12-15T08:00:00Z',merged:true,state:'closed',merge_commit_sha:a,base:{ref:'main',repo:{id}},head:{sha:c,repo:{id}}};
 const branch={name:'main',protected:true,commit:{sha:a}};
 const comment={id:123,user:{id:75040651,type:'User'},author_association:'OWNER',created_at:'2026-12-15T08:01:00Z',updated_at:'2026-12-15T08:01:00Z',body:['MID_DATA_PUBLISHER_AUTHORITY_V1',a,b,profile].join(' ')};
 const run={id:456,run_attempt:1,path:'.github/workflows/publish.yml',event:'pull_request',head_sha:c,head_repository:{id},status:'completed',conclusion:'success'};
 const job={id:789,name:'tests',head_sha:c,run_id:456,run_attempt:1,status:'completed',conclusion:'success',steps:[{name:'Native read-only observer qualification',conclusion:'success'}]};
 const check={id:789,name:'tests',head_sha:c,app:{id:15368},status:'completed',conclusion:'success',details_url:'https://github.com/MeteoMartini/MID-Data/actions/runs/456/job/789'};
 const values=new Map([
  ['/branches/main',branch],['/git/commits/'+a,{sha:a,tree:{sha:b}}],['/git/trees/'+b,structuredClone(tree)],['/commits/'+a+'/pulls?per_page=100',[pr]],['/pulls/13',pr],['/git/commits/'+c,{sha:c,tree:{sha:b}}],
  ['/issues/13/comments?per_page=100',[comment]],['/actions/runs?event=pull_request&head_sha='+c+'&per_page=100',{total_count:1,workflow_runs:[run]}],
  ['/actions/runs/456/attempts/1/jobs?per_page=100',{total_count:1,jobs:[job]}],['/commits/'+c+'/check-runs?check_name=tests&per_page=100',{total_count:1,check_runs:[check]}]
 ]);
 const get=async path=>{assert.ok(path.startsWith(root));return structuredClone(values.get(path.slice(root.length)))};
 return {get,branch,comment,run,job,check,pr,values};
}
const inspect=({get})=>inspectPublisherAuthority({get,sha:a,runId:1000,runAttempt:1});
test('exact merged tree, post-merge owner approval and original GitHub Actions successful PR tests',async()=>{
 const r=await inspect(fixture());assert.equal(r.profileSha256,profile);assert.equal(r.ownerCommentId,123);assert.equal(r.publisherSha,a);
 assert.equal(await independentPublisherAuthorityAudience(r),authorityAudience(r));
});
test('independent policy denies an unapproved or drifted publisher and foreign check',async()=>{
 for(const mutation of [
  f=>f.branch.protected=false,f=>f.branch.commit.sha=c,f=>f.comment.user.id=1,f=>f.comment.author_association='MEMBER',f=>f.comment.body+=' altered',
  f=>f.comment.created_at='2026-12-15T07:59:00Z',f=>f.comment.updated_at='2026-12-15T08:02:00Z',f=>f.values.get('/issues/13/comments?per_page=100').push({...f.comment,id:124,body:f.comment.body.replace('AUTHORITY_V1','AUTHORITY_REVOKE_V1')}),f=>f.pr.merged=false,f=>f.pr.head.repo.id=7,
  f=>f.values.get('/git/commits/'+c).tree.sha=a,f=>f.run.head_sha=a,f=>f.run.path='.github/workflows/evil.yml',f=>f.job.conclusion='failure',
  f=>f.check.app.id=1,f=>f.check.details_url+='9',f=>f.values.get('/issues/13/comments?per_page=100').push(f.comment),
  f=>f.values.get('/git/trees/'+b).truncated=true,f=>f.values.get('/git/trees/'+b).tree[2].mode='120000'
 ]){const f=fixture();mutation(f);await assert.rejects(inspect(f),/not independently approved/);}
 const f=fixture();let reads=0;const get=async path=>{if(path.endsWith('/branches/main')&&++reads===2)f.branch.commit.sha=c;return f.get(path)};
 await assert.rejects(inspect({get}),/not independently approved/);
});
test('root profile scope excludes only isolated regular observer directory and README',()=>{
 const t=structuredClone(tree);t.tree[2].sha='5'.repeat(40);t.tree[3].sha='6'.repeat(40);assert.equal(publisherRootProfile(t),profile);t.tree[1].sha='7'.repeat(40);assert.notEqual(publisherRootProfile(t),profile);
});
const pair=generateKeyPairSync('rsa',{modulusLength:2048}),key={...pair.publicKey.export({format:'jwk'}),kid:'kid',alg:'RS256',use:'sig'};
const jwt=(claims)=>{const b64=v=>Buffer.from(JSON.stringify(v)).toString('base64url'),part=b64({alg:'RS256',kid:'kid'})+'.'+b64(claims);return part+'.'+sign('RSA-SHA256',Buffer.from(part),pair.privateKey).toString('base64url')};
const context={signerSha:s,publisherSha:a,runId:1000,runAttempt:1,publicationIssuedAt:now-60000,now};
async function proof(change={}){
 const r=await inspect(fixture());
 const claims={iss:'https://token.actions.githubusercontent.com',aud:authorityAudience(r),repository:'MeteoMartini/MID-Data',repository_id:'1495237160',ref:'refs/heads/main',workflow_ref:'MeteoMartini/MID-Data/.github/workflows/publish.yml@refs/heads/main',sha:a,workflow_sha:a,event_name:'workflow_dispatch',run_id:'1000',run_attempt:'1',job_workflow_sha:s,job_workflow_ref:'MeteoMartini/MID/.github/workflows/mid-data-publisher-authority.yml@'+s,iat:now/1000-120,exp:now/1000+180,...change};
 return {...r,oidcToken:jwt(claims)};
}
test('real RSA authorizes exact pinned reusable signer and binds actual publisher run',async()=>{
 const p=await proof(),verified=await verifyIndependentPublisherAuthority(p,{keys:[key]},context);assert.equal(verified?.profileSha256,profile);assert.equal(verified.signerSha,s);
});
test('reject self-signed caller, wrong/revoked signer, replayed run, expiry and changed signed receipt',async()=>{
 for(const change of [
  {job_workflow_sha:a},{job_workflow_ref:'MeteoMartini/MID/.github/workflows/mid-data-publisher-authority.yml@refs/heads/main'},
  {workflow_sha:c},{sha:c},{repository_id:'7'},{event_name:'pull_request'},{run_attempt:'2'},{aud:'foreign'},
  {iat:now/1000-7200,exp:now/1000-6900},{iat:now/1000+500},{exp:now/1000+10000}
 ])assert.equal(await verifyIndependentPublisherAuthority(await proof(change),{keys:[key]},context),null);
 const p=await proof();
 for(const r of [{...p,profileSha256:'0'.repeat(64)},{...p,ownerCommentId:124},{...p,runId:1001},{...p,extra:true},{...p,oidcToken:p.oidcToken.slice(0,-4)+'abcd'}])
  assert.equal(await verifyIndependentPublisherAuthority(r,{keys:[key]},context),null);
 assert.equal(await verifyIndependentPublisherAuthority(p,{keys:[key,key]},context),null);
 assert.equal(await verifyIndependentPublisherAuthority(p,{keys:[key]},{...context,signerSha:c}),null);
 assert.equal(await verifyIndependentPublisherAuthority(p,{keys:[key]},{...context,runId:1001}),null);
});
test('dormant workflow only-call, byte-identical mirrors, no write except token issuance',()=>{
 const f='mid-data-publisher-authority.yml',w=readFileSync('ci/github/workflows/'+f,'utf8');
 for(const dir of ['.github/workflows/','workflow-patches/'])assert.equal(readFileSync(dir+f,'utf8'),w);
 assert.match(w,/workflow_call:/);assert.doesNotMatch(w,/^\s+(?:workflow_dispatch|schedule|push|pull_request):/m);
 assert.doesNotMatch(w,/\b(?:pages|contents|actions|checks|pull-requests): write/);assert.match(w,/id-token: write/);
 assert.match(w,/job_workflow_sha/);assert.match(w,/ref: \$\{\{ steps.issuer.outputs.sha \}\}/);
});

test('complete original Fast proof and independent rotation receipt must both verify; canonical Worker mirror exact',async()=>{
 const {verifyIndependentFastOidcProof,independentFastAudience}=await import('./independent_fast_oidc.mjs');
 const {webcrypto}=await import('node:crypto'),vm=await import('node:vm');
 const r=await proof(),manifest='e'.repeat(64),decoder='f'.repeat(40);
 const claims={iss:'https://token.actions.githubusercontent.com',aud:independentFastAudience(manifest,decoder),repository:'MeteoMartini/MID-Data',repository_id:'1495237160',ref:'refs/heads/main',workflow_ref:'MeteoMartini/MID-Data/.github/workflows/publish.yml@refs/heads/main',workflow_sha:a,sha:a,run_id:'1000',run_attempt:'1',event_name:'workflow_dispatch',environment:'github-pages',iat:now/1000-60,exp:now/1000+180};
 const p={schema:'mid.ruc.fast-oidc-proof.v2',manifestSha256:manifest,run:'2026-12-15T08:00',publisherSha:a,decoderSha:decoder,runId:1000,runAttempt:1,oidcToken:jwt(claims),publisherAuthority:r};
 const options={publisherSha:c,publisherAuthoritySignerSha:s,now};
 const admitted=await verifyIndependentFastOidcProof(p,{keys:[key]},options);assert.equal(admitted.publisherAuthority.signerSha,s);assert.equal(admitted.publisherProfileSha256,profile);
 assert.equal(await verifyIndependentFastOidcProof(p,{keys:[key]},{publisherSha:c,now}),null);
 assert.equal(await verifyIndependentFastOidcProof({...p,oidcToken:jwt({...claims,environment:'other'})},{keys:[key]},options),null);
 assert.equal(await verifyIndependentFastOidcProof({...p,publisherProfile:{}},{keys:[key]},options),null);
 assert.equal(await verifyIndependentFastOidcProof({...p,publisherAuthority:{...r,runId:1001}},{keys:[key]},options),null);
 assert.equal(await verifyIndependentFastOidcProof({...p,manifestSha256:'0'.repeat(64)},{keys:[key]},options),null);
 const canonical=readFileSync('tools/ruc/independent_fast_oidc.mjs','utf8').replaceAll('export ','').trim();
 assert.ok(readFileSync('worker-src/00-core-observations.js','utf8').includes(canonical));
 const ctx=vm.createContext({crypto:webcrypto,TextDecoder,TextEncoder,Uint8Array,atob,btoa});vm.runInContext(canonical,ctx);
 assert.equal((await ctx.verifyIndependentFastOidcProof(p,{keys:[key]},options)).publisherAuthority.signerSha,s);
});
