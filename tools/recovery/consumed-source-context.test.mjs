import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {sourceClaimIdentity,inspectConsumedSourceClaim,fenceConsumedSource,consumedSourcePlan} from './consumed-source-context.mjs';
const B='a00739ef38c4b976a2eab23265c60161b4d2a430',H='9'.repeat(40),T='8'.repeat(40),REPO='MeteoMartini/MID';
const own={id:1305110795,full_name:REPO},bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
const original=JSON.parse(readFileSync(new URL('./fixtures/607-original-source-claim.json',import.meta.url)));
function fixture(){
 const pinned={schema:'mid.consumed-source-recovery-pins.v1',pr:1181,baseSha:B,version:'0.9.85.607',headSha:H,treeSha:T,originalFailedPublisher:49206049075,verifierBlobs:structuredClone(JSON.parse(readFileSync(new URL('./consumed-source-pins.json',import.meta.url))).verifierBlobs)};
 const m={operation:'recover',pr:1181,headSha:H,baseSha:B,sourceRunId:100,failedBotRunId:200};
 const id=sourceClaimIdentity(H),record={schema:'mid.atomic-claim-record.v2',repository:REPO,...id,owner:'source-bot:200:1',actionAuthorized:false,releaseAuthorized:false};
 const bytes=Buffer.from(JSON.stringify(record,null,2)+'\n'),blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),C='7'.repeat(40);
 const data={
  ['git/ref/'+id.ref.slice(5)]:{ref:id.ref,object:{type:'commit',sha:C}},
  ['commits/'+C]:{sha:C,author:bot,parents:[{sha:B}],files:[{filename:'.mid/cd-claim.json',sha:blob,status:'modified'}],commit:{message:'MID CD claim '+createHash('sha256').update(bytes).digest('hex'),author:{date:'2026-12-14T06:00:30Z'},verification:{verified:true,reason:'valid'}}},
  ['git/blobs/'+blob]:{sha:blob,encoding:'base64',size:bytes.length,content:bytes.toString('base64')},
  ['git/ref/'+original.ref.ref.slice(5)]:structuredClone(original.ref),
  ['commits/'+original.commit.sha]:structuredClone(original.commit),
  ['git/blobs/'+original.blob.sha]:structuredClone(original.blob),
  'branches/main':{name:'main',protected:true,commit:{sha:B}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:B}},
  'pulls/1181':{number:1181,state:'open',merged:false,draft:false,head:{sha:H,ref:'chatgpt/v0.9.85.607-utci-provenance-toolchain',repo:own},base:{sha:B,ref:'main',repo:own}},
  'actions/runs/200':{id:200,run_attempt:1,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:B,status:'completed',conclusion:'failure',repository:own,head_repository:own}
 };
 for(const [file,expected] of Object.entries(pinned.verifierBlobs))data['contents/'+file+'?ref='+H]={type:'file',path:file,sha:expected};
 data['actions/runs/100']={id:100,run_attempt:1,head_sha:H,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',status:'completed',conclusion:'success',repository:own,head_repository:own};
 for(const status of ['queued','in_progress','waiting'])data['actions/workflows/315863138/runs?status='+status+'&per_page=100']={total_count:0,workflow_runs:[]};
 const calls=[];
 const api=async(method,path)=>{calls.push([method,path]);assert.equal(method,'GET');const p=path.replace('repos/'+REPO+'/','');if(['git/ref/tags/v0.9.85.607','releases/tags/v0.9.85.607'].includes(p))return {status:404,data:{message:'Not Found',documentation_url:'https://docs.github.com/rest'}};if(data[p]===null)return {status:404,data:{message:'Not Found',documentation_url:'https://docs.github.com/rest'}};assert.ok(Object.hasOwn(data,p),'unmodelled '+p);return {status:200,data:structuredClone(data[p])}};
 return {pinned,m,data,C,blob,api,calls};
}
test('original live signed claim is byte/hash pinned and preserved by GET-only recovery fence',async()=>{
 const f=fixture(),before=JSON.stringify(f.data),r=await fenceConsumedSource(f.api,f.m,{pinned:f.pinned});
 assert.equal(r.originalClaim.commitSha,'5bcbdf07311ccfc509311ecc82ddf7a86c40e48d');assert.equal(r.originalClaim.blobSha,'2b85e00be6519d502eef8729f7798c73d8523ee0');assert.equal(r.sourceClaim.commitSha,f.C);assert.equal(JSON.stringify(f.data),before);assert.ok(f.calls.every(x=>x[0]==='GET'));
});
for(const [name,mutate] of [
 ['different head',f=>f.m.headSha='6'.repeat(40)],['different versioned pin',f=>f.pinned.version='0.9.85.608'],['Main drift',f=>f.data['branches/main'].commit.sha=H],['Stable drift',f=>f.data['branches/mid-stable'].commit.sha=H],['Draft',f=>f.data['pulls/1181'].draft=true],['already merged',f=>f.data['pulls/1181'].merged=true],['foreign source repo',f=>f.data['pulls/1181'].head.repo={id:1}],['publisher rerun',f=>f.data['actions/runs/200'].run_attempt=2],['publisher running',f=>f.data['actions/runs/200'].status='in_progress'],['publisher succeeded',f=>f.data['actions/runs/200'].conclusion='success'],
 ['missing claim',f=>f.data['git/ref/'+sourceClaimIdentity(H).ref.slice(5)]=null],['unsigned claim',f=>f.data['commits/'+f.C].commit.verification.verified=false],['wrong claim parent',f=>f.data['commits/'+f.C].parents[0].sha=H],['extra claim file',f=>f.data['commits/'+f.C].files.push({filename:'unexpected'})],['corrupt original bytes',f=>f.data['git/blobs/'+original.blob.sha].content+='!'],['active Installer',f=>f.data['actions/workflows/315863138/runs?status=in_progress&per_page=100']={total_count:1,workflow_runs:[{id:1}]}]
])test('recovery fence rejects '+name+' before any mutation',async()=>{const f=fixture();mutate(f);await assert.rejects(fenceConsumedSource(f.api,f.m,{pinned:f.pinned}),{message:/^MID_RECOVERY_CONSUMED_/});assert.ok(f.calls.every(x=>x[0]==='GET'))});
test('original claim owner is not replaceable by recovery or another publisher',async()=>{const f=fixture();await assert.rejects(inspectConsumedSourceClaim(f.api,H,201),/CLAIM_BYTES/)});
test('a publication response other than exact authenticated absence fails closed',async()=>{const f=fixture(),api=f.api;await assert.rejects(fenceConsumedSource(async(...args)=>args[1].endsWith('releases/tags/v0.9.85.607')?{status:403,data:{message:'Forbidden'}}:api(...args),f.m,{pinned:f.pinned}),/PUBLICATION/)});
test('full archive admission adapter must return original exact tree, native A/B state and 10 slots',async()=>{
 const f=fixture();const load=async()=>({dir:'/verified',run(){},import:async()=>({collectPremergeABAdmission:async args=>{assert.equal(args.snapshot.scope.headSha,H);assert.equal(args.stage,'pre_merge');return {schema:'mid.premerge-ab-admission.v1',repository:REPO,repositoryId:1305110795,stage:'pre_merge',snapshot:args.snapshot,applicable:true,exactPayloadBytesVerified:true,version:'0.9.85.607',sourceTree:T,ab:{state:'FULL_REGRESSION_AB_OBSERVED',slotsPerArm:10,testExecutions:2212},runId:400,attempt:1,releaseAuthorized:false,reuseAuthorized:false}}})});
 const result=await consumedSourcePlan(f.api,f.m,{rootSha:'a'.repeat(40)},f.data['pulls/1181'],{sha:'b'.repeat(40),tree:{sha:T}},{pinned:f.pinned,load});assert.equal(result.sourceClaim.commitSha,f.C);assert.equal(result.abRunId,400);
});

import {recover} from './controller.mjs';
function executeFixture(mode='success'){
 const f=fixture(),policies=JSON.parse(readFileSync(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url))).rules;
 let merged=false,ref=null,record=null,puts=0,dispatches=0,sourceReservations=0;const writes=[];
 const api=async(method,path,body)=>{
  const p=path.replace('repos/'+REPO+'/','');
  if(method==='GET'){
   if(p==='installation/repositories?per_page=100')return {status:200,data:{total_count:1,repositories:[own]}};
   if(p==='apps/mid-release-bot-meteomartini')return {status:200,data:{id:5059236}};
   if(p.startsWith('rulesets/'))return {status:200,data:policies.find(x=>p==='rulesets/'+x.id)};
   if(p==='git/ref/'+ref?.slice(5))return {status:200,data:{ref,object:{type:'commit',sha:record}}};
   if(p==='pulls/1181'&&merged)return {status:200,data:{...f.data[p],state:'closed',merged:true,merge_commit_sha:'6'.repeat(40),merged_by:bot}};
   if(p==='git/commits/'+'6'.repeat(40))return {status:200,data:{sha:'6'.repeat(40),tree:{sha:T},parents:[{sha:B}]}};
   if(p==='git/ref/heads/main')return {status:200,data:{object:{sha:'6'.repeat(40)}}};
   if(p==='git/ref/heads/mid-stable')return {status:200,data:{object:{sha:B}}};
   return f.api(method,path);
  }
  writes.push([method,p]);
  if(p==='git/blobs')return {status:201,data:{sha:createHash('sha1').update('blob '+Buffer.byteLength(body.content)+'\0'+body.content).digest('hex')}};
  if(p==='git/trees')return {status:201,data:{sha:'3'.repeat(40)}};
  if(p==='git/commits'){record='4'.repeat(40);return {status:201,data:{sha:record,tree:{sha:body.tree},parents:body.parents.map(sha=>({sha}))}}}
  if(p==='git/refs'){if(ref||mode==='claim-unknown')return {status:422,data:{}};ref=body.ref;return {status:201,data:{ref,object:{type:'commit',sha:record}}}}
  if(method==='PUT'&&p==='pulls/1181/merge'){puts++;assert.equal(body.sha,H);merged=true;if(mode==='merge-unknown')throw Error('response lost');return {status:200,data:{sha:'6'.repeat(40),merged:true}}}
  throw Error('unmodelled mutation '+p);
 };
 return {...f,policies,api,writes,counts:()=>({puts,dispatches,sourceReservations}),options:{inspect:async()=>({baseSha:B,treeSha:T,consumedSource:{sourceAttempt:1,sourceClaim:await inspectConsumedSourceClaim(f.api,H,200)}}),reserveSource:async()=>{sourceReservations++;throw Error('must never reacquire Source')},dispatchConsumed:async()=>{dispatches++;return {runId:400}}}};
}
for(const mode of ['success','merge-unknown'])test('consumed-source '+mode+': one recovery claim/merge/native dispatch; zero source claim replay or bot rerun',async()=>{
 const f=executeFixture(mode),r=await recover(f.api,f.m,{rootSha:'a'.repeat(40)},f.policies,f.options);
 assert.equal(r.consumedSourceRecovery,true);assert.equal(r.installerRunId,400);assert.equal(r.resumeRequested,false);assert.equal(r.stablePromoted,false);assert.deepEqual(f.counts(),{puts:1,dispatches:1,sourceReservations:0});
 assert.equal(f.writes.filter(x=>x[1]==='git/refs').length,1);assert.ok(f.writes.every(x=>!x[1].includes('rerun')));
});
test('ambiguous recovery claim forbids merge and dispatch without a refund or second claim attempt',async()=>{
 const f=executeFixture('claim-unknown');await assert.rejects(recover(f.api,f.m,{rootSha:'a'.repeat(40)},f.policies,f.options),/CLAIM_UNKNOWN/);assert.deepEqual(f.counts(),{puts:0,dispatches:0,sourceReservations:0});assert.equal(f.writes.filter(x=>x[1]==='git/refs').length,1);
});
test('a reused recovery run cannot replenish the continuation reservation',async()=>{
 const f=executeFixture();await recover(f.api,f.m,{rootSha:'a'.repeat(40)},f.policies,f.options);await assert.rejects(recover(f.api,f.m,{rootSha:'b'.repeat(40)},f.policies,f.options),/CLAIM_UNKNOWN/);assert.deepEqual(f.counts(),{puts:1,dispatches:1,sourceReservations:0});
});

import {consumedRootPolicy} from './consumed-source-context.mjs';
const rootPolicy={id:28641040,name:'MID Protected Recovery Root',source:REPO,source_type:'Repository',target:'branch',enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/heads/chatgpt/v0.9.85.562-protected-recovery']}},rules:[{type:'update'},{type:'deletion'},{type:'non_fast_forward'}],bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}],created_at:'2026-12-03T08:36:14.553Z',updated_at:'2026-12-03T08:36:14.597Z'};
test('specific owner-only root policy is required before token minting and every mutation preflight',()=>{
 assert.equal(consumedRootPolicy(rootPolicy),true);
 for(const mutate of [r=>r.enforcement='disabled',r=>r.bypass_actors.push({actor_id:5059236,actor_type:'Integration',bypass_mode:'always'}),r=>r.conditions.ref_name.exclude.push('*'),r=>r.rules.pop(),r=>r.updated_at='2026-12-03T08:36:14.598Z']){const r=structuredClone(rootPolicy);mutate(r);assert.throws(()=>consumedRootPolicy(r),/ROOT_POLICY/)}
});

import {validateConsumedAdmission,validateDispatchSource,dispatchConsumedSource} from './consumed-source-context.mjs';
test('partial or unbound A/B envelopes cannot reserve/merge',()=>{
 const f=fixture(),snapshot={scope:{headSha:H},treeSha:T};
 const ab={schema:'mid.premerge-ab-admission.v1',repository:REPO,repositoryId:1305110795,stage:'pre_merge',snapshot,applicable:true,exactPayloadBytesVerified:true,version:'0.9.85.607',sourceTree:T,runId:400,attempt:1,releaseAuthorized:false,reuseAuthorized:false,ab:{state:'FULL_REGRESSION_AB_OBSERVED',slotsPerArm:10,testExecutions:2212}};
 assert.equal(validateConsumedAdmission(ab,snapshot,f.pinned),true);
 for(const mutate of [x=>delete x.schema,x=>x.repositoryId++,x=>x.stage='pre_ready',x=>delete x.snapshot,x=>x.snapshot.scope.headSha='a'.repeat(40),x=>delete x.runId,x=>x.attempt=0,x=>x.attempt=21,x=>delete x.releaseAuthorized,x=>x.releaseAuthorized=true,x=>delete x.reuseAuthorized,x=>x.ab.testExecutions=0,x=>x.sourceTree=H]){const bad=structuredClone(ab);mutate(bad);assert.throws(()=>validateConsumedAdmission(bad,snapshot,f.pinned),/MID_RECOVERY_CONSUMED_AB/)}
});
test('changed verifier or workflow metadata is rejected before candidate import',async()=>{
 for(const file of Object.keys(fixture().pinned.verifierBlobs)){
  const f=fixture();f.data['contents/'+file+'?ref='+H].sha='a'.repeat(40);
  await assert.rejects(consumedSourcePlan(f.api,f.m,{rootSha:'a'.repeat(40)},f.data['pulls/1181'],{sha:'b'.repeat(40),tree:{sha:T}},{pinned:f.pinned,load:async()=>assert.fail('candidate import')}),/VERIFIER_BLOB/);
 }
});
test('Source attempt/state is reread before candidate loading or projection; actual dispatcher still fences before claim/POST',async()=>{
 const original=fixture(),run=original.data['actions/runs/100'];assert.equal(validateDispatchSource(run,original.m,1),true);
 for(const mutate of [r=>r.run_attempt=2,r=>r.head_sha=H.replace('9','a'),r=>r.status='in_progress',r=>r.conclusion='failure',r=>r.repository={id:1}]){const f=fixture();mutate(f.data['actions/runs/100']);await assert.rejects(dispatchConsumedSource(f.api,f.m,{},'6'.repeat(40),'unused',{pinned:f.pinned,expectedSourceAttempt:1,load:async()=>assert.fail('projection')}),/SOURCE_ATTEMPT/)}
 assert.throws(()=>validateDispatchSource(run,original.m,undefined),/SOURCE_ATTEMPT/);
});
