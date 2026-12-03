import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {REPO,RID,ROOT,ENVIRONMENT,manifest,challenge,approved,policies,preflight,recover,client,recoveryPrReady,readRecoveryPr,claimPolicyInstant,resolveRecoveryMergeRef,readRecoveryMerged,recoveryPublisherState,readAdvancedRecoveryDelivery,publisherContinuationRef,reservePublisherContinuation,verifyPublisherContinuation} from './controller.mjs';
const sha=c=>c.repeat(40),own={id:RID,full_name:REPO};
const m=manifest(JSON.stringify({operation:'recover',pr:1086,headSha:sha('a'),baseSha:sha('b'),sourceRunId:100,failedBotRunId:200}));
const h={repository:REPO,repositoryId:String(RID),ref:'refs/heads/'+ROOT,protected:'true',attempt:'1',rootSha:sha('c'),environmentId:'7',runId:300};
const pins=JSON.parse(await readFile(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url))).rules;
const required=['Source-Kern vollständig prüfen',...[1,2,3,4].map(n=>`Core-Regression · core-${n}/4`),'Heavy-Regression · heavy-browser-state ·','Heavy-Regression · heavy-native-map ·','Heavy-Regression · heavy-mountain-visual ·',...[1,2,3].map(n=>`Heavy-Regression · heavy-unified-map · ${n}/3`),'Agent-Quellstand vollständig prüfen','Determine whether complete original RUC admission is required'];
const optional=['RUC +27h Kern, EPS und Gesamtpaket','Extremwetterpolygone · echte Browserpixel','Admit three genuine DWD 27h original runs, codec and contour (read-only)'];
function fixture(change=()=>{},mode='success'){
 const paths={},calls=[],refs=new Map();let merged=false,record;
 const set=(p,v)=>paths['repos/'+REPO+'/'+p]=v;
 set('actions/runs/300',{id:300,event:'workflow_dispatch',head_sha:h.rootSha,head_branch:ROOT,path:'.github/workflows/release-train-preflight.yml',run_attempt:1,repository:own,head_repository:own});
 set('actions/runs/300/approvals',[{state:'approved',user:{id:75040651},comment:challenge(m,h.rootSha),environments:[{id:7,name:ENVIRONMENT}]}]);
 for(const name of ['main','mid-stable'])set('branches/'+name,{name,protected:true,commit:{sha:m.baseSha}});
 set('branches/'+ROOT,{name:ROOT,protected:true,commit:{sha:h.rootSha}});
 const pr={number:m.pr,state:'open',merged:false,draft:false,mergeable:true,head:{sha:m.headSha,ref:'chatgpt/v0.9.85.562-example',repo:own},base:{sha:m.baseSha,ref:'main',repo:own},merge_commit_sha:sha('d')};set('pulls/1086',pr);
 set('actions/runs/100',{id:100,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',head_sha:m.headSha,status:'completed',conclusion:'success',repository:own,head_repository:own,run_attempt:1,pull_requests:[{number:m.pr,head:{sha:m.headSha,repo:own},base:{ref:'main',sha:m.baseSha,repo:own}}]});
 set('actions/runs/100/jobs?per_page=100',{total_count:16,jobs:[...required,...optional].map((name,i)=>({name,id:i+1,run_id:100,run_attempt:1,head_sha:m.headSha,status:'completed',conclusion:i<13?'success':'skipped'}))});
 for(const ref of [m.headSha,m.baseSha])set('contents/.github/workflows/chatgpt-pr-gate.yml?ref='+ref,{type:'file',sha:'0b0f19575020e95dd61bd16fe3a6e3b5c265d4a5'});
 set('pulls/1086/reviews?per_page=100',[]);
 set('git/commits/'+sha('d'),{sha:sha('d'),tree:{sha:sha('e')},parents:[{sha:m.baseSha},{sha:m.headSha}]});
 set('actions/runs/200',{id:200,workflow_id:358777143,head_branch:'main',head_repository:own,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:m.baseSha,conclusion:'failure',status:'completed',run_attempt:1,repository:own});
 set('actions/runs/200/attempts/1',structuredClone(paths['repos/'+REPO+'/actions/runs/200']));
 set('actions/runs/200/jobs?per_page=100',{total_count:1,jobs:[{id:42,conclusion:'failure',steps:[{name:'Geprüften Agent-PR automatisch zusammenführen',conclusion:'failure'}]}]});
 paths['installation/repositories?per_page=100']={total_count:1,repositories:[own]};paths['apps/mid-release-bot-meteomartini']={id:5059236};
 for(const p of pins)set('rulesets/'+p.id,structuredClone(p));
 paths.graphql={data:{repository:{pullRequest:{headRefOid:m.headSha,isDraft:false,state:'OPEN',reviewThreads:{pageInfo:{hasNextPage:false},nodes:[]}}}}};
 set('git/commits/'+sha('f'),{sha:sha('f'),tree:{sha:sha('e')},parents:[{sha:m.baseSha}]});
 change(paths,pr);
 const api=async(method,path,body)=>{
  calls.push({method,path,body:structuredClone(body)});
  if(method==='GET'){
   if(path.includes('/git/ref/tags/mid-cd-claims/')){const ref='refs/'+path.split('/git/ref/')[1];return {status:refs.has(ref)?200:404,data:{ref,object:{sha:refs.get(ref),type:'commit'}}};}
   if(path.endsWith('/git/ref/heads/main'))return {status:200,data:{ref:'refs/heads/main',object:{type:'commit',sha:merged?sha('f'):m.baseSha}}};
   if(path.endsWith('/git/ref/heads/mid-stable'))return {status:200,data:{ref:'refs/heads/mid-stable',object:{type:'commit',sha:m.baseSha}}};
   if(merged&&path.endsWith('/pulls/1086'))return {status:200,data:{...pr,state:'closed',merged:true,merge_commit_sha:sha('f'),merged_by:{id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'}}};
   assert.ok(Object.hasOwn(paths,path),'Unmodelled read: '+path);return {status:200,data:structuredClone(paths[path])};
  }
  if(path==='graphql')return {status:200,data:structuredClone(paths.graphql)};
  if(path.endsWith('/git/blobs'))return {status:201,data:{sha:createHash('sha1').update('blob '+Buffer.byteLength(body.content)+'\0'+body.content).digest('hex')}};
  if(path.endsWith('/git/trees'))return {status:201,data:{sha:sha('1')}};
  if(path.endsWith('/git/commits')){record=sha('2');return {status:201,data:{sha:record,tree:{sha:body.tree},parents:body.parents.map(sha=>({sha}))}};}
  if(path.endsWith('/git/refs')){const {ref,sha}=body;if(mode==='claim-unknown'||(mode==='resume-claim-conflict'&&ref.includes('/publisher-resume/'))||refs.has(ref))return {status:422,data:{}};refs.set(ref,sha);return {status:201,data:{ref,object:{sha,type:'commit'}}};}
  if(method==='PUT'){if(mode!=='merge-rejected')merged=true;if(mode==='merge-unknown')throw Error('response lost');return mode==='merge-rejected'?{status:405,data:{merged:false}}:{status:200,data:{sha:sha('f'),merged:true}};}
  if(path.endsWith('/rerun-failed-jobs'))return {status:mode==='rerun-unknown'?500:201,data:null};
  throw Error('Unmodelled write');
 };
 api.readBotLog=async()=> 'EXPECTED_HEAD_SHA: '+m.headSha+'\nPR_NUMBER: '+m.pr+'\nEXPECTED_SOURCE_BASE_SHA: '+m.baseSha+'\nMID_SOURCE_CLAIM_MID_CLAIM_POLICY_UNVERIFIED\n';
 return {api,calls,paths};
}
const writes=c=>c.filter(x=>x.method!=='GET'&&x.path!=='graphql');
test('canonical challenge binds all fields and root; extra/malformed keys refused',()=>{
 assert.equal(challenge(m,h.rootSha),challenge(manifest(JSON.stringify({...m})),h.rootSha));
 assert.notEqual(challenge(m,h.rootSha),challenge({...m,headSha:sha('0')},h.rootSha));
 for(const x of [{...m,extra:true},{...m,pr:'1086'},{...m,headSha:'bad'},null])assert.throws(()=>manifest(JSON.stringify(x)));
});
test('all approval identity, hash, environment, state and replay mutations stop before writes',async()=>{
 for(const mutate of [a=>a.user.id++,a=>a.comment+=' ',a=>a.state='rejected',a=>a.environments[0].id++,a=>a.environments[0].name='other']){
  const f=fixture(p=>mutate(p['repos/'+REPO+'/actions/runs/300/approvals'][0]));await assert.rejects(recover(f.api,m,h,pins));assert.equal(writes(f.calls).length,0);
 }
 for(const patch of [{attempt:'2'},{protected:'false'},{environmentId:''},{rootSha:sha('0')}]){const f=fixture();await assert.rejects(recover(f.api,m,{...h,...patch},pins));assert.equal(writes(f.calls).length,0)}
});
for(const [name,mutate] of [
 ['root drift',p=>p['repos/'+REPO+'/branches/'+ROOT].commit.sha=sha('0')],
 ['base drift',p=>p['repos/'+REPO+'/branches/main'].commit.sha=sha('0')],
 ['failed core',p=>p['repos/'+REPO+'/actions/runs/100/jobs?per_page=100'].jobs[1].conclusion='failure'],
 ['duplicate job',p=>p['repos/'+REPO+'/actions/runs/100/jobs?per_page=100'].jobs[1].name=required[0]],
 ['source wrong base',p=>p['repos/'+REPO+'/actions/runs/100'].pull_requests[0].base.sha=sha('0')],
 ['modified Source workflow',p=>p['repos/'+REPO+'/contents/.github/workflows/chatgpt-pr-gate.yml?ref='+m.headSha].sha=sha('0')],
 ['stale source',p=>p['repos/'+REPO+'/actions/runs/100'].head_sha=sha('0')],
 ['foreign app scope',p=>p['installation/repositories?per_page=100'].repositories[0]={id:RID,full_name:'foreign/MID'}],
 ['policy drift',p=>p['repos/'+REPO+'/rulesets/28565059'].updated_at='2026-12-03T00:00:00.000Z'],
 ['review requested changes',p=>p['repos/'+REPO+'/pulls/1086/reviews?per_page=100'].push({state:'CHANGES_REQUESTED'})],
 ['unresolved review',p=>p.graphql.data.repository.pullRequest.reviewThreads.nodes.push({isResolved:false})],
 ['draft',(_p,pr)=>pr.draft=true],
 ['foreign tree',p=>p['repos/'+REPO+'/git/commits/'+sha('d')].parents.reverse()],
 ['already packaged',p=>p['repos/'+REPO+'/actions/runs/200/jobs?per_page=100'].jobs[0].steps.push({name:'Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen',conclusion:'success'})],
])test(name+' => no write',async()=>{const f=fixture(mutate);await assert.rejects(recover(f.api,m,h,pins));assert.equal(writes(f.calls).length,0)});
test('unrelated bot log cannot be substituted',async()=>{const f=fixture();f.api.readBotLog=async()=> 'PR_NUMBER: 12\n'+m.headSha;await assert.rejects(recover(f.api,m,h,pins));assert.equal(writes(f.calls).length,0)});
for(const mode of ['success','merge-unknown'])test(mode+' => one recovery reservation, one merge, one continuation reservation and one existing-bot resume',async()=>{
 const f=fixture(undefined,mode),r=await recover(f.api,m,h,pins);
 assert.equal(r.stablePromoted,false);assert.equal(r.releaseAuthorized,false);assert.equal(r.mergeSha,sha('f'));
 assert.equal(f.calls.filter(x=>x.method==='PUT').length,1);assert.equal(f.calls.filter(x=>x.path.endsWith('/git/refs')&&x.method==='POST').length,2);assert.equal(r.resumeClaimRef,publisherContinuationRef(m));assert.equal(f.calls.filter(x=>x.path.endsWith('/rerun-failed-jobs')).length,1);assert.ok(f.calls.length<100);
});
for(const mode of ['claim-unknown','merge-rejected','rerun-unknown'])test(mode+' => no retry/regrant',async()=>{
 const f=fixture(undefined,mode);await assert.rejects(recover(f.api,m,h,pins));assert.equal(f.calls.filter(x=>x.method==='PUT').length,mode==='claim-unknown'?0:1);assert.equal(f.calls.filter(x=>x.path.endsWith('/rerun-failed-jobs')).length,mode==='rerun-unknown'?1:0);
});
test('policy actors and structure cannot be relaxed by matching clocks',()=>{
 for(const mutate of [p=>p[0].bypass_actors.push({actor_id:1,actor_type:'User',bypass_mode:'always'}),p=>p[0].conditions.ref_name.include=['~ALL'],p=>p[1].rules=[]]){const q=structuredClone(pins);mutate(q);assert.throws(()=>policies(q,pins));}
});
test('fixed-host adapter rejects redirects, non-JSON responses and unknown transport without retry',async()=>{
 for(const response of [{redirected:true,url:'https://evil.invalid'}, {redirected:false,url:'https://api.github.com/repos/x',headers:new Headers({'content-type':'text/html'})}]){
  let calls=0;const api=client('fixture-token-only',async()=>{calls++;return response});await assert.rejects(api('GET','repos/x'));assert.equal(calls,1);
 }
 let calls=0;const api=client('fixture-token-only',async()=>{calls++;throw Error('lost')});await assert.rejects(api('PUT','repos/x',{}),/TRANSPORT_UNKNOWN/);assert.equal(calls,1);
 await assert.rejects(api('GET','https://foreign.invalid'));assert.equal(calls,1);
});
import {prepareConsumers} from './prepare-ab-consumers.mjs';
test('image consumer preparation rejects unsigned/unpulled receipts and preserves all job identities/deadlines',async()=>{
 const s=await readFile(new URL('../../tests/fixtures/github/build-parity-pre-image-242ae83.yml',import.meta.url),'utf8');
 assert.equal(createHash('sha256').update(s).digest('hex'),'b1f28e16e700c61127fba161c99b8969bdae1e29fa03977faff4dbffb5683a22','Exact historical pre-activation fixture');
 const r={schema:'mid.ab-system-image.v1',qualified:true,signatureVerified:true,registryPullVerified:true,applicationBuildReused:false,releaseAuthorized:false,node:'v22.23.5',playwright:'1.56.1',architecture:'linux/amd64',rootSha:sha('c'),runId:4,image:'ghcr.io/meteomartini/mid-ab-system@sha256:'+'1'.repeat(64)};
 for(const field of ['qualified','signatureVerified','registryPullVerified'])assert.throws(()=>prepareConsumers(s,{...r,[field]:false}));
 assert.throws(()=>prepareConsumers(s,{...r,image:'ghcr.io/foreign/image@sha256:'+'1'.repeat(64)}));
 const out=prepareConsumers(s,r);assert.equal((out.match(/image: ghcr.io/g)||[]).length,4);assert.doesNotMatch(out,/apt-get|install-deps/);assert.match(out,/npm ci/);assert.match(out,/npm run build/);assert.match(out,/copy: \[a, b\]/);
 assert.deepEqual([...out.slice(out.indexOf('jobs:')).matchAll(/^  [a-z_]+:|timeout-minutes: \d+/gm)].map(x=>x[0]),[...s.slice(s.indexOf('jobs:')).matchAll(/^  [a-z_]+:|timeout-minutes: \d+/gm)].map(x=>x[0]));
});
test('missing or contradictory approval history grants no write',async()=>{
 for(const history of [[],[{},{}]]){const f=fixture(p=>p['repos/'+REPO+'/actions/runs/300/approvals']=history);await assert.rejects(recover(f.api,m,h,pins));assert.equal(writes(f.calls).length,0)}
});
test('base drift after reservation stops before PUT and never creates another claim',async()=>{
 const f=fixture(),original=f.api;let after=false;
 const api=async(method,path,body)=>{const r=await original(method,path,body);if(path.endsWith('/git/refs'))after=true;if(after&&path.endsWith('/branches/main'))r.data.commit.sha=sha('0');return r};api.readBotLog=original.readBotLog;
 await assert.rejects(recover(api,m,h,pins));assert.equal(f.calls.filter(x=>x.method==='PUT').length,0);assert.equal(f.calls.filter(x=>x.path.endsWith('/git/refs')).length,1);
});


test('PR guard only polls documented asynchronous mergeability; all identity mismatches fail immediately',async()=>{
 const good={number:m.pr,state:'open',merged:false,draft:false,mergeable:true,head:{sha:m.headSha,ref:'chatgpt/v0.9.85.562-example',repo:own},base:{sha:m.baseSha,ref:'main',repo:own},merge_commit_sha:sha('d')};
 assert.equal(recoveryPrReady(good,m),true);
 assert.equal(recoveryPrReady({...good,mergeable:null,merge_commit_sha:null},m),false);
 assert.equal(recoveryPrReady({...good,mergeable:null},m),false);
 const cases=[['PR_NUMBER',p=>p.number++],['PR_STATE',p=>p.state='closed'],['PR_STATE',p=>p.draft=true],['PR_STATE',p=>p.merged=true],['PR_HEAD',p=>p.head.sha=sha('0')],['PR_BASE',p=>p.base.sha=sha('0')],['PR_BASE',p=>p.base.ref='other'],['PR_REPOSITORY',p=>p.head.repo={id:1,full_name:REPO}],['PR_REPOSITORY',p=>p.base.repo={id:RID,full_name:'foreign/MID'}],['PR_BRANCH',p=>p.head.ref='copilot/v0.9.85.562-example'],['PR_CONFLICT',p=>p.mergeable=false],['PR_MERGEABILITY',p=>delete p.mergeable],['PR_SYNTHETIC_SHA',p=>p.merge_commit_sha=[sha('d')]],['PR_SYNTHETIC_SHA',p=>{p.mergeable=null;p.merge_commit_sha='bad'}]];
 for(const [code,mutate] of cases){
  const bad=structuredClone(good);mutate(bad);let reads=0,waits=0;
  await assert.rejects(readRecoveryPr(async(method)=>{assert.equal(method,'GET');reads++;return{status:200,data:bad}},m,async()=>{waits++}),new RegExp('MID_RECOVERY_'+code+'$'));
  assert.equal(reads,1);assert.equal(waits,0);
 }
 const pending={...good,mergeable:null,merge_commit_sha:null};
 for(const n of [0,1,2,3]){
  let reads=0;const delays=[];
  const observed=await readRecoveryPr(async(method)=>{assert.equal(method,'GET');return{status:200,data:reads++<n?pending:good}},m,async ms=>delays.push(ms));
  assert.deepEqual(observed,good);assert.equal(reads,n+1);assert.deepEqual(delays,[1000,2000,4000].slice(0,n));
 }
 let reads=0;const delays=[];
 await assert.rejects(readRecoveryPr(async()=>{reads++;return{status:200,data:pending}},m,async ms=>delays.push(ms)),/MID_RECOVERY_PR_MERGEABILITY_PENDING$/);
 assert.equal(reads,4);assert.deepEqual(delays,[1000,2000,4000]);
 reads=0;
 await assert.rejects(readRecoveryPr(async()=>({status:200,data:reads++===0?pending:{...good,head:{...good.head,sha:sha('0')}}}),m,async()=>{}),/MID_RECOVERY_PR_HEAD$/);
 assert.equal(reads,2);
});
test('native GitHub offset spelling matches canonical UTC pins without relaxing policy identity',()=>{
 const live=structuredClone(pins);
 live[0].created_at='2026-12-02T13:27:21.452+01:00';live[0].updated_at='2026-12-02T13:27:21.672+01:00';
 live[1].created_at='2026-12-02T13:24:57.446+01:00';live[1].updated_at='2026-12-02T13:24:57.500+01:00';
 assert.doesNotThrow(()=>policies(live,pins));
 for(const bad of ['2026-12-02T13:27:21.453+01:00','2026-12-02T12:27:21.452-00:00','2026-02-30T12:27:21.452Z','2026-12-02T12:27:21Z','2026-12-02T13:27:21.452+24:00',null]){
  const q=structuredClone(live);q[0].created_at=bad;assert.throws(()=>policies(q,pins),/MID_RECOVERY_POLICY_TIME$/);
 }
 const nonCanonical=structuredClone(pins);nonCanonical[0].created_at=live[0].created_at;assert.throws(()=>policies(live,nonCanonical),/MID_RECOVERY_POLICY_TIME$/);
 const changed=structuredClone(live);changed[0].bypass_actors[0].actor_id++;assert.throws(()=>policies(changed,pins),/MID_RECOVERY_POLICY_ACTORS$/);
 assert.equal(claimPolicyInstant('2026-12-02T13:27:21.452+01:00'),claimPolicyInstant('2026-12-02T12:27:21.452Z'));
});

test('absent PR merge summary requires exact native merge ref, immutable parents and source tree',async()=>{
 const good={number:m.pr,state:'open',merged:false,draft:false,mergeable:true,head:{sha:m.headSha,ref:'chatgpt/v0.9.85.562-example',repo:own},base:{sha:m.baseSha,ref:'main',repo:own},merge_commit_sha:null};
 const merge=sha('d'),tree=sha('e');
 const fixture=()=>new Map([
  ['git/ref/pull/1086/merge',{ref:'refs/pull/1086/merge',object:{type:'commit',sha:merge}}],
  ['git/commits/'+merge,{sha:merge,parents:[{sha:m.baseSha},{sha:m.headSha}],tree:{sha:tree}}],
  ['git/commits/'+m.headSha,{sha:m.headSha,tree:{sha:tree}}]
 ]);
 const api=rows=>async(method,path)=>{assert.equal(method,'GET');const key=path.replace('repos/'+REPO+'/','');assert(rows.has(key));return{status:200,data:rows.get(key)}};
 await assert.rejects(resolveRecoveryMergeRef(async()=>({status:404,data:{}}),good,m),/MID_RECOVERY_READ$/);
 for(const value of [null,undefined]){
  const result=await resolveRecoveryMergeRef(api(fixture()),{...good,merge_commit_sha:value},m);
  assert.equal(result.merge_commit_sha,merge);assert.equal(good.merge_commit_sha,null);
 }
 for(const change of [
  rows=>rows.get('git/ref/pull/1086/merge').ref='refs/pull/1/merge',
  rows=>rows.get('git/ref/pull/1086/merge').object.type='tag',
  rows=>rows.get('git/commits/'+merge).parents.reverse(),
  rows=>rows.get('git/commits/'+merge).parents[1].sha=sha('0'),
  rows=>rows.get('git/commits/'+m.headSha).tree.sha=sha('0'),
  rows=>rows.get('git/commits/'+merge).sha=sha('0')
 ]){const rows=fixture();change(rows);await assert.rejects(resolveRecoveryMergeRef(api(rows),good,m),/MID_RECOVERY_PR_MERGE_REF/)}
 let reads=0;
 const noRead=async()=>{reads++;throw Error('unexpected read')};
 assert.equal(await resolveRecoveryMergeRef(noRead,{...good,mergeable:null},m) instanceof Object,true);
 assert.equal(await resolveRecoveryMergeRef(noRead,{...good,merge_commit_sha:'invalid'},m) instanceof Object,true);
 assert.equal(reads,0);
 await assert.rejects(resolveRecoveryMergeRef(noRead,{...good,head:{...good.head,sha:sha('0')}},m),/MID_RECOVERY_PR_HEAD$/);
 assert.equal(reads,0);
});

test('full recovery with missing summary still reserves once and merges only the verified tree',async()=>{
 const seed=(paths,pr)=>{
  pr.merge_commit_sha=null;
  paths['repos/'+REPO+'/git/ref/pull/1086/merge']={ref:'refs/pull/1086/merge',object:{type:'commit',sha:sha('d')}};
  paths['repos/'+REPO+'/git/commits/'+m.headSha]={sha:m.headSha,tree:{sha:sha('e')}};
 };
 const f=fixture(seed);await recover(f.api,m,h,pins);
 assert.equal(f.calls.filter(x=>x.method==='PUT').length,1);
 assert.equal(f.calls.filter(x=>x.path.endsWith('/git/refs')).length,2);
 for(const bad of ['parents','tree']){
  const f=fixture((p,pr)=>{seed(p,pr);if(bad==='parents')p['repos/'+REPO+'/git/commits/'+sha('d')].parents.reverse();else p['repos/'+REPO+'/git/commits/'+m.headSha].tree.sha=sha('0')});
  await assert.rejects(recover(f.api,m,h,pins));assert.equal(writes(f.calls).length,0);
 }
});

test('read-only observation runs complete evidence checks without approval and cannot grant write authority',async()=>{
 const f=fixture(p=>{delete p['repos/'+REPO+'/actions/runs/300/approvals']});
 const result=await preflight(f.api,m,h,{readOnlyObservation:true});
 assert.equal(result.treeSha,sha('e'));assert.equal(writes(f.calls).length,0);
 assert(f.calls.some(x=>x.path.endsWith('/actions/runs/200/jobs?per_page=100')));
 await assert.rejects(recover(f.api,m,h,pins));assert.equal(writes(f.calls).length,0);
 const bad=fixture();bad.api.readBotLog=async()=>{throw Error('log unavailable')};
 await assert.rejects(preflight(bad.api,m,h,{readOnlyObservation:true}));assert.equal(writes(bad.calls).length,0);
});

test('bot log transport admits escaped raw bytes only into a bounded internal pipe',async()=>{
 let seen;
 const token='test-token-value-not-real';
 const api=client(token,async()=>{throw Error('unexpected fetch')},(command,args,options)=>{seen={command,args,options};return '\\x1b[31mEXPECTED_HEAD_SHA: '+m.headSha+'\\x1b[0m'});
 const text=await api.readBotLog(42);
 assert.equal(seen.command,'gh');assert.deepEqual(seen.args,['api','repos/'+REPO+'/actions/jobs/42/logs','--allow-escape-sequences']);
 assert.deepEqual(seen.options.stdio,['ignore','pipe','pipe']);assert.equal(seen.options.timeout,30000);assert.equal(seen.options.maxBuffer,4*1024*1024);
 assert.equal(seen.options.env.GH_TOKEN,token);assert(!seen.args.includes(token));
 assert(text.includes(m.headSha));await assert.rejects(api.readBotLog(-1),/MID_RECOVERY_BOT_LOG_ID$/);
});


test('postmerge reconciliation uses GET only, bounded pending reads and immutable reservation',async()=>{
 const plan={treeSha:sha('e')},ref='refs/tags/mid-cd-claims/recovery/'+sha('1'),record=sha('2');
 const pending={number:m.pr,state:'open',merged:false,draft:false,head:{sha:m.headSha,ref:'chatgpt/v0.9.85.562-example',repo:own},base:{sha:m.baseSha,ref:'main',repo:own}},closed={...pending,state:'closed',merged:true,merge_commit_sha:sha('f'),merged_by:{id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'}};
 const make=(count,mutate=()=>{})=>{let reads=0;const delays=[];return{delays,api:async(method,path)=>{assert.equal(method,'GET');const pr=reads<=count?pending:closed;let v;
 if(path.endsWith('/pulls/1086')){reads++;v=structuredClone(reads<=count?pending:closed);}
 else if(path.endsWith('/git/ref/heads/main'))v={ref:'refs/heads/main',object:{type:'commit',sha:reads<=count?m.baseSha:sha('f')}};
 else if(path.endsWith('/git/ref/heads/mid-stable'))v={ref:'refs/heads/mid-stable',object:{type:'commit',sha:m.baseSha}};
 else if(path.includes('/git/ref/tags/'))v={ref,object:{type:'commit',sha:record}};
 else if(path.endsWith('/git/commits/'+sha('f')))v={sha:sha('f'),tree:{sha:plan.treeSha},parents:[{sha:m.baseSha}]};
 else throw Error('unexpected GET');mutate(path,v);return{status:200,data:v};}}};
 for(const n of [0,1,2,3]){const f=make(n),r=await readRecoveryMerged(f.api,m,plan,undefined,ref,record,async ms=>f.delays.push(ms));assert.equal(r.sha,sha('f'));assert.deepEqual(f.delays,[1000,2000,4000].slice(0,n));}
 const f=make(4);await assert.rejects(readRecoveryMerged(f.api,m,plan,undefined,ref,record,async ms=>f.delays.push(ms)),/MERGE_UNCONFIRMED/);assert.equal(f.delays.length,3);
 for(const mutate of [(p,v)=>{if(p.includes('/git/ref/tags/'))v.object.sha=sha('0')},(p,v)=>{if(p.endsWith('/pulls/1086'))v.merged_by.id++},(p,v)=>{if(p.includes('/git/commits/'))v.tree.sha=sha('0')},(p,v)=>{if(p.endsWith('/git/ref/heads/main'))v.object.sha=sha('0')},(p,v)=>{if(p.endsWith('/pulls/1086'))v.base.repo.id++}]){
  const f=make(0,mutate);await assert.rejects(readRecoveryMerged(f.api,m,plan,undefined,ref,record,async ms=>f.delays.push(ms)));assert.equal(f.delays.length,0);
 }
});
test('existing native publisher second attempt is observed, never eligible for another resume',async()=>{
 const row={id:m.failedBotRunId,workflow_id:358777143,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_branch:'main',head_sha:m.baseSha,repository:own,head_repository:own,run_attempt:1,status:'completed',conclusion:'failure'};
 const api=(r,a=r)=>async(method,path)=>{assert.equal(method,'GET');return{status:200,data:path.includes('/attempts/')?a:r}};
 assert.equal(await recoveryPublisherState(api(row),m),'resume-once');
 for(const [status,conclusion] of [['queued',null],['in_progress',null],['completed','success']]){
  const r={...row,run_attempt:2,status,conclusion};assert.equal(await recoveryPublisherState(api(r),m),'track-only');
 }
 for(const r of [{...row,id:7},{...row,head_sha:sha('0')},{...row,run_attempt:3},{...row,run_attempt:2},{...row,status:'queued',conclusion:null}])await assert.rejects(recoveryPublisherState(api(r),m));
 await assert.rejects(recoveryPublisherState(api(row,{...row,run_attempt:2}),m),/PUBLISHER_DRIFT/);
});

test('ZIP and completed promotion are GET-only track states with exact publisher and native gates',async()=>{
 const c={sha:sha('f'),tree:{sha:sha('e')}},zip=sha('9'),installed=sha('8'),publisher={id:m.failedBotRunId,workflow_id:358777143,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_branch:'main',head_sha:m.baseSha,repository:own,head_repository:own,run_attempt:2,status:'completed',conclusion:'success'};
 const nativeJobs=[{"id":1,"name":"Release-ZIP prüfen und immutable Snapshot vorbereiten","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":2,"name":"Release-Core-Regression · core-1/4","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":3,"name":"Release-Core-Regression · core-2/4","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":4,"name":"Release-Core, Build, Audit und iOS prüfen","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":5,"name":"Release-Heavy · heavy-mountain-visual ·","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":6,"name":"Release-Core-Regression · core-4/4","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":7,"name":"Release-Heavy · heavy-unified-map · 1/3","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":8,"name":"Release-Heavy · heavy-unified-map · 3/3","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":9,"name":"Release-Core-Regression · core-3/4","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":10,"name":"Release-Heavy · heavy-unified-map · 2/3","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":11,"name":"Release-Heavy · heavy-native-map ·","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":12,"name":"Release-Heavy · heavy-browser-state ·","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":13,"name":"Vollständig geprüften Release sammeln und committen","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":14,"name":"Geprüften MID-Worker sicher automatisch veröffentlichen","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":15,"name":"GitHub-Pages-Artefakt parallel vorbereiten","conclusion":"skipped","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":16,"name":"MID auf GitHub Pages veröffentlichen · Versuch 1","conclusion":"skipped","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":17,"name":"Pages-Retry abkühlen · 1","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":18,"name":"MID auf GitHub Pages veröffentlichen · Versuch 2","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":19,"name":"Pages-Retry abkühlen · 2","conclusion":"skipped","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":20,"name":"Erfolgreichen Pages-/Worker-Release finalisieren","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":21,"name":"MID auf GitHub Pages veröffentlichen · Versuch 3","conclusion":"skipped","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"},{"id":22,"name":"SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren","conclusion":"success","status":"completed","run_id":700,"run_attempt":1,"head_sha":"9999999999999999999999999999999999999999"}];
 const run={id:700,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_sha:zip,status:'completed',conclusion:'success',run_attempt:1,repository:own};
 const make=(promoted,mutate=()=>{})=>{
  const main={ref:'refs/heads/main',object:{type:'commit',sha:promoted?installed:zip}},stable={ref:'refs/heads/mid-stable',object:{type:'commit',sha:promoted?installed:m.baseSha}};
  const rows={
   ['git/ref/heads/main']:main,['git/ref/heads/mid-stable']:stable,
   ['git/commits/'+installed]:{sha:installed,parents:[{sha:zip}]},
   ['compare/'+c.sha+'...'+zip]:{status:'ahead',ahead_by:1,behind_by:0,total_commits:1,commits:[{sha:zip,parents:[{sha:c.sha}]}],files:[{filename:'MID-professional-replacement.zip',status:'modified'}]},
   ['actions/runs/'+m.failedBotRunId]:publisher,['actions/runs/'+m.failedBotRunId+'/attempts/2']:publisher,
   ['actions/runs?head_sha='+zip+'&per_page=100']:{total_count:1,workflow_runs:[run]},
   ['actions/runs/700/jobs?per_page=100']:{total_count:nativeJobs.length,jobs:structuredClone(nativeJobs)}
  };mutate(rows);
  return{main,stable,api:async(method,path)=>{assert.equal(method,'GET');const key=path.replace('repos/'+REPO+'/','');assert(Object.hasOwn(rows,key),'unmodelled GET '+key);return{status:200,data:structuredClone(rows[key])}}};
 };
 for(const promoted of [false,true]){const f=make(promoted),v=await readAdvancedRecoveryDelivery(f.api,m,c,f.main,f.stable);assert.equal(v.trackOnly,true);assert.equal(v.deliveryStage,promoted?'promotion-observed':'zip-observed');assert.equal(v.packageSha,zip);}
 for(const mutate of [
  p=>p['compare/'+c.sha+'...'+zip].files.push({filename:'unexpected.js',status:'modified'}),
  p=>p['compare/'+c.sha+'...'+zip].commits[0].parents[0].sha=sha('0'),
  p=>p['actions/runs/700/jobs?per_page=100'].jobs[0].conclusion='failure',
  p=>p['actions/runs/700/jobs?per_page=100'].jobs[0].run_attempt=2,
  p=>p['actions/runs/700/jobs?per_page=100'].total_count++,
  p=>p['actions/runs?head_sha='+zip+'&per_page=100'].workflow_runs[0]={...run,repository:{id:1}},
  p=>p['git/commits/'+installed].parents.push({sha:sha('0')})
 ]){const f=make(true,mutate);await assert.rejects(readAdvancedRecoveryDelivery(f.api,m,c,f.main,f.stable));}
});

test('publisher continuation claim admits exactly one cooperative concurrent contender',async()=>{
 const record=sha('2'),refs=new Map(),calls=[];
 const api=async(method,path,body)=>{
  calls.push({method,path,body});
  if(method==='POST'){
   assert.equal(path,'repos/'+REPO+'/git/refs');
   if(refs.has(body.ref))return{status:422,data:{}};
   refs.set(body.ref,body.sha);return{status:201,data:{ref:body.ref,object:{sha:body.sha,type:'commit'}}};
  }
  assert.equal(method,'GET');const ref='refs/'+path.split('/git/ref/')[1];
  return{status:200,data:{ref,object:{sha:refs.get(ref),type:'commit'}}};
 };
 assert.equal(publisherContinuationRef(m),publisherContinuationRef({...m,pr:99,headSha:sha('0'),baseSha:sha('1')}));
 assert.notEqual(publisherContinuationRef(m),publisherContinuationRef({...m,failedBotRunId:201}));
 assert.throws(()=>publisherContinuationRef({...m,failedBotRunId:'200'}),/RESUME_SCOPE/);
 const results=await Promise.allSettled([reservePublisherContinuation(api,m,record),reservePublisherContinuation(api,{...m,pr:99},sha('3'))]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
 assert.equal(refs.size,1);assert.equal(calls.filter(x=>x.method==='GET').length,1);
 await assert.rejects(reservePublisherContinuation(api,m,record),/RESUME_CLAIM_UNKNOWN/);
 const ref=publisherContinuationRef(m);refs.set(ref,sha('0'));
 await assert.rejects(verifyPublisherContinuation(api,ref,record),/RESUME_CLAIM_READBACK/);
});
test('unknown publisher claim response never permits reacquisition or rerun',async()=>{
 let posts=0;const api=async(method)=>{assert.equal(method,'POST');if(++posts===1)throw Error('response lost');return{status:422,data:{}}};
 await assert.rejects(reservePublisherContinuation(api,m,sha('2')),/response lost/);
 await assert.rejects(reservePublisherContinuation(api,m,sha('2')),/RESUME_CLAIM_UNKNOWN/);
 assert.equal(posts,2);
 await assert.rejects(reservePublisherContinuation(api,m,'bad'),/RESUME_SCOPE/);
 assert.equal(posts,2);
});
test('existing publisher claim stops full recovery after verified merge, without rerun',async()=>{
 const f=fixture(undefined,'resume-claim-conflict');
 await assert.rejects(recover(f.api,m,h,pins),/RESUME_CLAIM_UNKNOWN/);
 assert.equal(f.calls.filter(x=>x.method==='PUT').length,1);
 assert.equal(f.calls.filter(x=>x.method==='POST'&&x.path.endsWith('/git/refs')).length,2);
 assert.equal(f.calls.filter(x=>x.path.endsWith('/rerun-failed-jobs')).length,0);
});
test('publisher advancement immediately after the continuation claim is track-only',async()=>{
 const f=fixture(),original=f.api;
 const api=async(method,path,body)=>{
  const result=await original(method,path,body);
  if(method==='POST'&&path.endsWith('/git/refs')&&body.ref.includes('/publisher-resume/')){
   const run=f.paths['repos/'+REPO+'/actions/runs/200'];
   run.run_attempt=2;run.status='queued';run.conclusion=null;
   f.paths['repos/'+REPO+'/actions/runs/200/attempts/2']=structuredClone(run);
  }
  return result;
 };
 api.readBotLog=original.readBotLog;
 const r=await recover(api,m,h,pins);
 assert.equal(r.resumeRequested,false);assert.equal(r.resumeClaimRef,publisherContinuationRef(m));
 assert.equal(f.calls.filter(x=>x.path.endsWith('/rerun-failed-jobs')).length,0);
});
test('publisher claim readback drift or later policy drift blocks rerun',async()=>{
 for(const mode of ['readback','policy']){
  const f=fixture(),original=f.api;let claimed=false,reads=0;
  const api=async(method,path,body)=>{
   const result=await original(method,path,body);
   if(method==='POST'&&path.endsWith('/git/refs')&&body.ref.includes('/publisher-resume/'))claimed=true;
   if(claimed&&method==='GET'){
    if(mode==='readback'&&path.includes('/git/ref/tags/mid-cd-claims/publisher-resume/')&&++reads===2)result.data.object.sha=sha('0');
    if(mode==='policy'&&path.endsWith('/rulesets/28565059'))result.data.updated_at='2026-12-03T00:00:00.000Z';
   }
   return result;
  };
  api.readBotLog=original.readBotLog;
  await assert.rejects(recover(api,m,h,pins));
  assert.equal(f.calls.filter(x=>x.path.endsWith('/rerun-failed-jobs')).length,0);
 }
});
