import test from 'node:test';
import './reservation-continuation.test.mjs';
import './request-budget.test.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {REPO,RID,ROOT,ENVIRONMENT,manifest,challenge,approved,policies,preflight,recover,client,recoveryPrReady,readRecoveryPr,claimPolicyInstant,resolveRecoveryMergeRef,readConfirmedRecoveryMerge} from './controller.mjs';
const sha=c=>c.repeat(40),own={id:RID,full_name:REPO};
const m=manifest(JSON.stringify({operation:'recover',pr:1086,headSha:sha('a'),baseSha:sha('b'),sourceRunId:100,failedBotRunId:200}));
const h={repository:REPO,repositoryId:String(RID),ref:'refs/heads/'+ROOT,protected:'true',attempt:'1',rootSha:sha('c'),environmentId:'7',runId:300};
const pins=JSON.parse(await readFile(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url))).rules;
const required=['Source-Kern vollständig prüfen',...[1,2,3,4].map(n=>`Core-Regression · core-${n}/4`),'Heavy-Regression · heavy-browser-state ·','Heavy-Regression · heavy-native-map ·','Heavy-Regression · heavy-mountain-visual ·',...[1,2,3].map(n=>`Heavy-Regression · heavy-unified-map · ${n}/3`),'Agent-Quellstand vollständig prüfen','Determine whether complete original RUC admission is required'];
const optional=['RUC +27h Kern, EPS und Gesamtpaket','Extremwetterpolygone · echte Browserpixel','Admit three genuine DWD 27h original runs, codec and contour (read-only)'];
function fixture(change=()=>{},mode='success',request=m){
 const m=request;
 const paths={},calls=[];let merged=false,ref,record;
 const set=(p,v)=>paths['repos/'+REPO+'/'+p]=v;
 set('actions/runs/300',{id:300,event:'workflow_dispatch',head_sha:h.rootSha,head_branch:ROOT,path:'.github/workflows/release-train-preflight.yml',run_attempt:1,repository:own,head_repository:own});
 set('actions/runs/300/approvals',[{state:'approved',user:{id:75040651},comment:challenge(m,h.rootSha),environments:[{id:7,name:ENVIRONMENT}]}]);
 for(const name of ['main','mid-stable'])set('branches/'+name,{name,protected:true,commit:{sha:m.baseSha}});
 set('branches/'+ROOT,{name:ROOT,protected:true,commit:{sha:h.rootSha}});
 const pr={number:m.pr,state:'open',merged:false,draft:false,mergeable:true,head:{sha:m.headSha,ref:'chatgpt/v0.9.85.562-example',repo:own},base:{sha:m.baseSha,ref:'main',repo:own},merge_commit_sha:sha('d')};set('pulls/'+m.pr,pr);
 set('actions/runs/100',{id:100,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',head_sha:m.headSha,status:'completed',conclusion:'success',repository:own,head_repository:own,run_attempt:1,pull_requests:[{number:m.pr,head:{sha:m.headSha,repo:own},base:{ref:'main',sha:m.baseSha,repo:own}}]});
 set('actions/runs/100/jobs?per_page=100',{total_count:16,jobs:[...required,...optional].map((name,i)=>({name,id:i+1,run_id:100,run_attempt:1,head_sha:m.headSha,status:'completed',conclusion:i<13?'success':'skipped'}))});
 for(const ref of [m.headSha,m.baseSha])set('contents/.github/workflows/chatgpt-pr-gate.yml?ref='+ref,{type:'file',sha:'0b0f19575020e95dd61bd16fe3a6e3b5c265d4a5'});
 set('pulls/'+m.pr+'/reviews?per_page=100',[]);
 set('git/commits/'+sha('d'),{sha:sha('d'),tree:{sha:sha('e')},parents:[{sha:m.baseSha},{sha:m.headSha}]});
 set('actions/runs/200',{path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:m.baseSha,conclusion:'failure',status:'completed',run_attempt:1,repository:own});
 set('actions/runs/200/jobs?per_page=100',{total_count:1,jobs:[{id:42,conclusion:'failure',steps:[{name:'Geprüften Agent-PR automatisch zusammenführen',conclusion:'failure'}]}]});
 paths['installation/repositories?per_page=100']={total_count:1,repositories:[own]};paths['apps/mid-release-bot-meteomartini']={id:5059236};
 for(const p of pins)set('rulesets/'+p.id,structuredClone(p));
 paths.graphql={data:{repository:{pullRequest:{headRefOid:m.headSha,isDraft:false,state:'OPEN',reviewThreads:{pageInfo:{hasNextPage:false},nodes:[]}}}}};
 set('git/commits/'+sha('f'),{sha:sha('f'),tree:{sha:sha('e')},parents:[{sha:m.baseSha}]});
 change(paths,pr);
 const api=async(method,path,body)=>{
  calls.push({method,path,body:structuredClone(body)});
  if(method==='GET'){
   if(path.includes('/git/ref/tags/mid-cd-claims/'))return {status:200,data:{ref,object:{sha:record,type:'commit'}}};
   if(path.endsWith('/git/ref/heads/main'))return {status:200,data:{object:{sha:sha('f')}}};
   if(path.endsWith('/git/ref/heads/mid-stable'))return {status:200,data:{object:{sha:paths['repos/'+REPO+'/branches/mid-stable'].commit.sha}}};
   if(merged&&path.endsWith('/pulls/'+m.pr))return {status:200,data:{...pr,state:'closed',merged:true,merge_commit_sha:sha('f'),merged_by:{login:'mid-release-bot-meteomartini[bot]',type:'Bot',id:333327823}}};
   assert.ok(Object.hasOwn(paths,path),'Unmodelled read: '+path);return {status:200,data:structuredClone(paths[path])};
  }
  if(path==='graphql')return {status:200,data:structuredClone(paths.graphql)};
  if(path.endsWith('/git/blobs'))return {status:201,data:{sha:createHash('sha1').update('blob '+Buffer.byteLength(body.content)+'\0'+body.content).digest('hex')}};
  if(path.endsWith('/git/trees'))return {status:201,data:{sha:sha('1')}};
  if(path.endsWith('/git/commits')){record=sha('2');return {status:201,data:{sha:record,tree:{sha:body.tree},parents:body.parents.map(sha=>({sha}))}};}
  if(path.endsWith('/git/refs')){ref=body.ref;return mode==='claim-unknown'?{status:422,data:{}}:{status:201,data:{ref,object:{sha:record,type:'commit'}}};}
  if(method==='PUT'){if(mode!=='merge-rejected')merged=true;if(mode==='merge-unknown')throw Error('response lost');return mode==='merge-rejected'?{status:405,data:{merged:false}}:{status:200,data:{sha:sha('f'),merged:true}};}
  if(path.endsWith('/rerun-failed-jobs'))return {status:mode==='rerun-unknown'?500:201,data:null};
  throw Error('Unmodelled write');
 };
 api.readBotLog=async()=> 'EXPECTED_HEAD_SHA: '+m.headSha+'\nPR_NUMBER: '+m.pr+'\nEXPECTED_SOURCE_BASE_SHA: '+m.baseSha+'\nMID_SOURCE_CLAIM_MID_CLAIM_POLICY_UNVERIFIED\n';
 return {api,calls,paths};
}
const writes=c=>c.filter(x=>x.method!=='GET'&&x.path!=='graphql');
test('actual original recovery reservation trace has four create requests and one immutable readback',async()=>{
 const f=fixture();await recover(f.api,m,h,pins);
 const record=f.calls.filter(c=>c.method==='POST'&&/\/git\/(?:blobs|trees|commits|refs)$/.test(c.path)||c.method==='GET'&&c.path.includes('/git/ref/tags/mid-cd-claims/recovery/'));
 assert.deepEqual(record.map(c=>[c.method,c.path.split('/git/')[1].split('/')[0]]),[['POST','blobs'],['POST','trees'],['POST','commits'],['POST','refs'],['GET','ref']]);
 assert.equal(record.length,5);
});
test('PR-detail compatibility uses the supported merge-SHA response contract only for exact GETs',async()=>{
 const calls=[];
 const api=client('fixture-token-only',async(url,options)=>{
  calls.push({url,method:options.method,version:options.headers['X-GitHub-Api-Version']});
  const data=options.headers['X-GitHub-Api-Version']==='2022-11-28'?{merged:true,merge_commit_sha:sha('f')}:{merged:true};
  return {status:200,url,redirected:false,headers:new Headers({'content-type':'application/json'}),body:new Response(JSON.stringify(data)).body};
 });
 const result=await api('GET','repos/'+REPO+'/pulls/1128');assert.equal(result.data.merge_commit_sha,sha('f'));
 for(const [method,path] of [['GET','repos/'+REPO+'/pulls/1128/reviews?per_page=100'],['GET','repos/'+REPO+'/pulls?state=open'],['GET','repos/'+REPO+'/pulls/1128?unexpected=1'],['PUT','repos/'+REPO+'/pulls/1128/merge'],['POST','graphql'],['GET','repos/foreign/MID/pulls/1128']])await api(method,path);
 assert.deepEqual(calls.map(c=>c.version),['2022-11-28',...Array(6).fill('2026-03-10')]);
});
test('native HTTP client admits the exact full-SHA GitHub comparison without treating its separator as traversal',async()=>{
 const path='repos/'+REPO+'/compare/fe5e80c130d42c2bdcc84614b94c1a620e477a2b...12cf190206771e7169d6a06d0890071c7b8009cf?per_page=100&page=1';
 const calls=[];
 const api=client('fixture-token-only',async(url,options)=>{
  calls.push({url,method:options.method,redirect:options.redirect,version:options.headers['X-GitHub-Api-Version']});
  return {status:200,url,redirected:false,headers:new Headers({'content-type':'application/json'}),body:new Response('{"status":"ahead"}').body};
 },undefined,{nativeRecovery:true});
 assert.deepEqual(await api('GET',path),{status:200,data:{status:'ahead'}});
 assert.deepEqual(calls,[{url:'https://api.github.com/'+path,method:'GET',redirect:'error',version:'2026-03-10'}]);
 assert.equal(api.requestCount(),1);
});
test('comparison separator exception preserves traversal, repository, SHA, query and mutation boundaries before any request',async()=>{
 const path='repos/'+REPO+'/compare/'+sha('b')+'...'+sha('a')+'?per_page=100&page=1';
 const invalid=[['GET','../'+path],['GET','/'+path],['GET','https://api.github.com/'+path],
  ['GET',path.replace('/MID/','/OTHER/')],['GET',path.replace(sha('b'),'b'.repeat(39))],
  ['GET',path.replace(sha('a'),'A'.repeat(40))],['GET',path+'&unexpected=1'],
  ['GET',path.replace('page=1','page=2')],['GET',path+'/../pulls'],['PUT',path],['POST',path]];
 for(const [method,value] of invalid){
  let requests=0;const api=client('fixture-token-only',async()=>{requests++;throw Error('unexpected network')},undefined,{nativeRecovery:true});
  await assert.rejects(api(method,value),/MID_RECOVERY_REQUEST$/);
  assert.equal(requests,0);assert.equal(api.requestCount(),0);
 }
});
const mergedSummary=()=>({number:m.pr,state:'closed',merged:true,head:{sha:m.headSha},base:{sha:m.baseSha,ref:'main'},merge_commit_sha:sha('f'),merged_by:{login:'mid-release-bot-meteomartini[bot]',id:333327823,type:'Bot'}});
test('merge reconciliation admits bounded incomplete summaries only after exact App identity and SHA return',async()=>{
 for(const pending of [{...mergedSummary(),merge_commit_sha:null},{...mergedSummary(),merged_by:null},{...mergedSummary(),state:'open',merged:false,merged_by:null}]){
  let reads=0;const delays=[];
  const api=async(method,path)=>{assert.equal(method,'GET');assert.equal(path,'repos/'+REPO+'/pulls/'+m.pr);return {status:200,data:++reads<3?pending:mergedSummary()}};
  assert.equal((await readConfirmedRecoveryMerge(api,m,async ms=>delays.push(ms))).merge_commit_sha,sha('f'));
  assert.equal(reads,3);assert.deepEqual(delays,[1000,2000]);
 }
});
test('known foreign merge identities stop immediately; no write, second lookup or wait',async()=>{
 for(const change of [p=>p.number++,p=>p.head.sha=sha('0'),p=>p.base.sha=sha('0'),p=>p.base.ref='other',p=>p.merged_by.login='other',p=>p.merged_by.type='User',p=>p.merged_by.id++,p=>p.merge_commit_sha='malformed']){
  const p=mergedSummary();change(p);let reads=0,waits=0;
  await assert.rejects(readConfirmedRecoveryMerge(async method=>{assert.equal(method,'GET');reads++;return {status:200,data:p}},m,async()=>waits++),/MERGE_UNCONFIRMED/);
  assert.equal(reads,1);assert.equal(waits,0);
 }
});
test('permanently absent merge SHA exhausts bounded GETs without inventing evidence; transport is never retried',async()=>{
 let reads=0;const delays=[];
 await assert.rejects(readConfirmedRecoveryMerge(async method=>{assert.equal(method,'GET');reads++;const p=mergedSummary();delete p.merge_commit_sha;return {status:200,data:p}},m,async ms=>delays.push(ms)),/MERGE_UNCONFIRMED/);
 assert.equal(reads,3);assert.deepEqual(delays,[1000,2000]);
 reads=0;await assert.rejects(readConfirmedRecoveryMerge(async()=>{reads++;throw Error('lost')},m,async()=>assert.fail('transport retry')),/lost/);assert.equal(reads,1);
});
test('full predeploy recovery tolerates one pending readback with exactly one claim, merge PUT and publisher resume',async()=>{
 const f=predeployFixture(),original=f.api;let after=false,pending=true;
 const api=async(method,path,body)=>{const r=await original(method,path,body);if(method==='PUT')after=true;else if(after&&method==='GET'&&path===prefix+'pulls/'+rm.pr&&pending){pending=false;r.data.merge_commit_sha=null}return r};api.readBotLog=original.readBotLog;
 await recover(api,rm,h,pins);
 assert.equal(f.calls.filter(c=>c.method==='PUT').length,1);assert.equal(f.calls.filter(c=>c.path.endsWith('/git/refs')).length,1);assert.equal(f.calls.filter(c=>c.path.endsWith('/rerun-failed-jobs')).length,1);assert.ok(f.calls.length<100);
});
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
for(const mode of ['success','merge-unknown'])test(mode+' => one reservation, one merge, exact readback then one existing-bot resume',async()=>{
 const f=fixture(undefined,mode),r=await recover(f.api,m,h,pins);
 assert.equal(r.stablePromoted,false);assert.equal(r.releaseAuthorized,false);assert.equal(r.mergeSha,sha('f'));
 assert.equal(f.calls.filter(x=>x.method==='PUT').length,1);assert.equal(f.calls.filter(x=>x.path.endsWith('/git/refs')&&x.method==='POST').length,1);assert.equal(f.calls.filter(x=>x.path.endsWith('/rerun-failed-jobs')).length,1);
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
 const s=await readFile(new URL('../../ci/github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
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
 assert.equal(f.calls.filter(x=>x.path.endsWith('/git/refs')).length,1);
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

// A second, independently gated class: unpromoted package after proven
// Core/Heavy failure, no writes/deployments, no A/B-triggering repair scope.
const rm={...m,pr:1128,baseSha:'61d7e0d38b95abf0203043420be977990a1270c7'};
const rs=sha('9'),oldSource=sha('8'),prefix='repos/'+REPO+'/';
function predeployFixture(change=()=>{},mode='success'){
 const f=fixture((p,pr)=>{
  const set=(path,value)=>{p[prefix+path]=value};
  p[prefix+'branches/mid-stable'].commit.sha=rs;
  pr.changed_files=1;pr.head.ref='codex/v0.9.85.594-recovery';
  set('pulls/1128/files?per_page=100&page=1',[{filename:'tools/ruc/verified_mid593_pages_baseline.py',status:'added',sha:sha('7')}]);
  const pins={'tools/ci/protected-build-ab.mjs':'df0f4196b9718ebf5d316d60c769fed8049f1649','tools/ci/premerge-ab-admission.mjs':'0865ce8a011cdd24b001c5a6fc32a5ff30a5fb38','tools/ci/failed-release-evidence.mjs':'8f133566f43040fdae7a2ee0f76751a3cc36bbea'};
  for(const [path,pin] of Object.entries(pins))set('contents/'+path+'?ref='+rm.baseSha,{type:'file',sha:pin});
  set('commits/'+rm.baseSha,{sha:rm.baseSha,parents:[{sha:oldSource}],author:{login:'mid-release-bot-meteomartini[bot]'},committer:{login:'mid-release-bot-meteomartini[bot]'},files:[{filename:'MID-professional-replacement.zip',status:'modified'}]});
  set('commits/'+oldSource,{sha:oldSource,parents:[{sha:rs}]});
  const run={id:400,path:'.github/workflows/install-mid.yml',head_branch:'main',head_sha:rm.baseSha,event:'workflow_dispatch',status:'completed',conclusion:'failure',run_attempt:2};
  set('actions/runs/400',run);
  set('actions/workflows/install-mid.yml/runs?per_page=100&head_sha='+rm.baseSha,{total_count:2,workflow_runs:[run,{id:401,head_sha:rm.baseSha,event:'push',status:'completed',conclusion:'skipped'}]});
  const absent=['Vollständig geprüften Release sammeln und committen','Geprüften MID-Worker sicher automatisch veröffentlichen',...[1,2,3].map(n=>'MID auf GitHub Pages veröffentlichen · Versuch '+n),'Erfolgreichen Pages-/Worker-Release finalisieren'];
  for(let attempt=1;attempt<=2;attempt++)set('actions/runs/400/attempts/'+attempt+'/jobs?per_page=100',{total_count:7,jobs:[...absent,'Release-Core, Build, Audit und iOS prüfen'].map((name,i)=>({id:attempt*100+i,run_id:400,run_attempt:attempt,status:'completed',conclusion:i===6?'failure':'skipped',name,steps:[]}))});
  p[prefix+'actions/runs/100/jobs?per_page=100'].jobs.find(j=>j.name===optional[2]).conclusion='success';
  change(p,pr);
 },mode,rm);
 f.api.readBotLog=async()=> 'EXPECTED_HEAD_SHA: '+rm.headSha+'\nPR_NUMBER: '+rm.pr+'\nEXPECTED_SOURCE_BASE_SHA: '+rm.baseSha+'\nMID_PREMERGE_AB_SNAPSHOT\n';
 return f;
}
test('predeploy recovery preserves owner approval, Source gates, old Stable and single reservation/merge/resume',async()=>{
 const f=predeployFixture();const r=await recover(f.api,rm,h,pins);
 assert.equal(r.stablePromoted,false);assert.equal(r.releaseAuthorized,false);
 assert.equal(f.calls.filter(c=>c.method==='PUT').length,1);
 assert.equal(f.calls.filter(c=>c.path.endsWith('/rerun-failed-jobs')).length,1);
 const receipt=JSON.parse(f.calls.find(c=>c.path.endsWith('/git/blobs')).body.content);
 assert.equal(receipt.predeploy.stableSha,rs);assert.equal(receipt.predeploy.installerRunId,400);
 assert.equal(receipt.predeploy.installerAttempt,2);assert.equal(receipt.predeploy.requiresOriginalRuc,true);
 assert.ok(f.calls.length<100);
});
test('predeploy observation is fully read-only and never grants execution authority',async()=>{
 const f=predeployFixture();const r=await preflight(f.api,rm,h,{readOnlyObservation:true});
 assert.equal(r.predeploy.stableSha,rs);assert.equal(writes(f.calls).length,0);
});
for(const [name,mutate] of [
 ['owner challenge',p=>p[prefix+'actions/runs/300/approvals'][0].comment+='x'],
 ['mandatory source gate',p=>p[prefix+'actions/runs/100/jobs?per_page=100'].jobs[0].conclusion='failure'],
 ['original RUC gate',p=>p[prefix+'actions/runs/100/jobs?per_page=100'].jobs.find(j=>j.name===optional[2]).conclusion='skipped'],
 ['A/B scope',p=>p[prefix+'pulls/1128/files?per_page=100&page=1'][0].filename='tools/ci/installer-build-reuse.mjs'],
 ['renamed A/B scope',p=>Object.assign(p[prefix+'pulls/1128/files?per_page=100&page=1'][0],{status:'renamed',previous_filename:'.github/workflows/install-mid.yml'})],
 ['unknown policy',p=>p[prefix+'contents/tools/ci/protected-build-ab.mjs?ref='+rm.baseSha].sha=sha('0')],
 ['live installer',p=>p[prefix+'actions/runs/400'].status='in_progress'],
 ['too many attempts',p=>p[prefix+'actions/runs/400'].run_attempt=5],
 ['incomplete history',p=>p[prefix+'actions/runs/400/attempts/1/jobs?per_page=100'].jobs.pop()],
 ['deployment effect',p=>Object.assign(p[prefix+'actions/runs/400/attempts/1/jobs?per_page=100'].jobs[0],{conclusion:'success',steps:[{name:'write'}]})],
 ['foreign stable lineage',p=>p[prefix+'commits/'+oldSource].parents[0].sha=sha('0')],
 ['competing installer',p=>{const i=p[prefix+'actions/workflows/install-mid.yml/runs?per_page=100&head_sha='+rm.baseSha];i.workflow_runs.push({...i.workflow_runs[0],id:402});i.total_count++}],
 ['source workflow',p=>p[prefix+'contents/.github/workflows/chatgpt-pr-gate.yml?ref='+rm.headSha].sha=sha('0')],
])test('predeploy blocks '+name+' before any write',async()=>{
 const f=predeployFixture(mutate);await assert.rejects(recover(f.api,rm,h,pins));assert.equal(writes(f.calls).length,0);
});
test('predeploy mutable history drift and post-reservation drift cannot reach merge',async()=>{
 for(const afterClaim of [false,true]){
  const f=predeployFixture(),original=f.api;let reads=0;
  const api=async(method,path,body)=>{
   const r=await original(method,path,body);
   if(method==='GET'&&path===prefix+'actions/runs/400'&&++reads===(afterClaim?4:2))r.data.run_attempt=3;
   return r;
  };api.readBotLog=original.readBotLog;
  await assert.rejects(recover(api,rm,h,pins));assert.equal(f.calls.filter(c=>c.method==='PUT').length,0);
  if(!afterClaim)assert.equal(writes(f.calls).length,0);
 }
});

import {recoveryFailureCode} from './controller.mjs';
test('recoveryFailureCode exposes known downstream codes and redacts unknown details',()=>{for(const code of ['MID_NATIVE_DISPATCH_RUN_IDENTITY','MID_CLAIM_REQUEST_LIMIT','MID_NATIVE_DISPATCH_CLAIM_HOLD','MID_INSTALL_DISPATCH_RECEIPT_UNVERIFIED','MID_RELEASE_IDENTITY_V2_GIT_TRANSPORT','MID_NATIVE_RECOVERY_ROOT_REF'])assert.equal(recoveryFailureCode(new Error(code)),code);for(const detail of ['MID_CLAIM_SECRET_VALUE','Command https://private.invalid token SECRET','MID_NATIVE_DISPATCH_UNRECOGNIZED_SECRET'])assert.equal(recoveryFailureCode(new Error(detail)),'MID_RECOVERY_UNVERIFIED');assert.equal(recoveryFailureCode(new Error('MID_NATIVE_DISPATCH_RUN_IDENTITY_SECRET')),'MID_NATIVE_DISPATCH_RUN_IDENTITY');assert.equal(recoveryFailureCode(new Error('MID_INSTALL_DISPATCH_PR_SECRET')),'MID_INSTALL_DISPATCH_PR_IDENTITY');});

test('second incident admission codes are known but arbitrary suffixes remain redacted',()=>{assert.equal(recoveryFailureCode(new Error('MID_NATIVE_COUNTERRELEASE_PREPOST_PHASE')),'MID_NATIVE_COUNTERRELEASE_PREPOST_PHASE');assert.equal(recoveryFailureCode(new Error('MID_NATIVE_COUNTERRELEASE_SECRET')),'MID_RECOVERY_UNVERIFIED');});

test('original failed publisher binding retains its exact known diagnostic code',()=>{assert.equal(recoveryFailureCode(new Error('MID_NATIVE_COUNTERRELEASE_FAILED_BOT')),'MID_NATIVE_COUNTERRELEASE_FAILED_BOT');assert.equal(recoveryFailureCode(new Error('MID_NATIVE_COUNTERRELEASE_FAILED_BOT_SECRET')),'MID_RECOVERY_UNVERIFIED');});


import {sourceWorkflowQualified} from './controller.mjs';
const consumedPins=JSON.parse(await readFile(new URL('./consumed-source-pins.json',import.meta.url)));
const cm={operation:'recover',pr:1181,headSha:consumedPins.headSha,baseSha:consumedPins.baseSha,sourceRunId:100,failedBotRunId:200};
const currentSourceBlob='cc8aa27e55a2360f84c9748e9f74a746b1ee2c4f',legacySourceBlob='0b0f19575020e95dd61bd16fe3a6e3b5c265d4a5';
test('exact consumed incident admits distinct reviewed Source head/base workflow blobs; all swaps and other scopes stop',()=>{
 for(const [request,ref,blob] of [[cm,cm.headSha,currentSourceBlob],[cm,cm.baseSha,legacySourceBlob],[m,m.headSha,legacySourceBlob],[m,m.baseSha,legacySourceBlob]])assert.equal(sourceWorkflowQualified({type:'file',sha:blob},request,ref),true);
 for(const [request,ref,blob,type] of [[cm,cm.headSha,legacySourceBlob],[cm,cm.baseSha,currentSourceBlob],[cm,cm.headSha,sha('0')],[cm,cm.headSha,currentSourceBlob,'dir'],[cm,sha('0'),currentSourceBlob],[{...cm,pr:1182},cm.headSha,currentSourceBlob],[{...cm,headSha:sha('0')},sha('0'),currentSourceBlob],[m,m.headSha,currentSourceBlob]])assert.throws(()=>sourceWorkflowQualified({type:type??'file',sha:blob},request,ref),/^Error: MID_RECOVERY_SOURCE_WORKFLOW$/);
});
test('real controller preflight reads the distinct pinned workflow pair before Source/review admission, with no writes',async()=>{
 const rootRule={id:28641040,name:'MID Protected Recovery Root',source:REPO,source_type:'Repository',target:'branch',enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/heads/'+ROOT]}},rules:[{type:'update'},{type:'deletion'},{type:'non_fast_forward'}],bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}],created_at:'2026-12-03T08:36:14.553Z',updated_at:'2026-12-03T08:36:14.597Z'};
 for(const mutation of [null,'head','base']){
  const f=fixture(p=>{
   p['repos/'+REPO+'/rulesets/28641040']=rootRule;
   p['repos/'+REPO+'/contents/.github/workflows/chatgpt-pr-gate.yml?ref='+cm.headSha].sha=mutation==='head'?legacySourceBlob:currentSourceBlob;
   p['repos/'+REPO+'/contents/.github/workflows/chatgpt-pr-gate.yml?ref='+cm.baseSha].sha=mutation==='base'?currentSourceBlob:legacySourceBlob;
  },'success',cm);
  const delegate=f.api;let reachedReviews=false;
  const api=async(method,path,body)=>{if(path==='repos/'+REPO+'/pulls/1181/reviews?per_page=100'){reachedReviews=true;throw Error('TEST_REACHED_REVIEWS')}return delegate(method,path,body)};
  await assert.rejects(preflight(api,cm,h,{readOnlyObservation:true}),mutation?/^Error: MID_RECOVERY_SOURCE_WORKFLOW$/:/^Error: TEST_REACHED_REVIEWS$/);
  assert.equal(reachedReviews,mutation===null);assert.equal(writes(f.calls).length,0);
  assert.equal(f.calls.some(c=>c.path.endsWith('/actions/runs/100/jobs?per_page=100')),mutation===null);
 }
});

test('exact Worker counterrelease uses reviewed .608 Source workflow at both actual base and candidate',()=>{
 const m={operation:'recover',pr:1191,baseSha:'ca957d0899ccb6b84c7fff307e7b273b3c924361',headSha:'a'.repeat(40)};
 for(const ref of [m.headSha,m.baseSha])assert.equal(sourceWorkflowQualified({type:'file',sha:currentSourceBlob},m,ref),true);
 for(const patch of [{pr:1192},{operation:'prepare-image'},{baseSha:'b'.repeat(40)}])assert.throws(()=>sourceWorkflowQualified({type:'file',sha:currentSourceBlob},{...m,...patch},m.headSha),/MID_RECOVERY_SOURCE_WORKFLOW/);
 assert.throws(()=>sourceWorkflowQualified({type:'file',sha:legacySourceBlob},m,m.headSha),/MID_RECOVERY_SOURCE_WORKFLOW/);
});

test('finite Worker admission codes are observable but caller details are redacted',()=>{
 assert.equal(recoveryFailureCode(Error('MID_NATIVE_WORKER_JOBS')),'MID_NATIVE_WORKER_JOBS');
 assert.equal(recoveryFailureCode(Error('MID_NATIVE_WORKER_SECRET')),'MID_RECOVERY_UNVERIFIED');
});

test('real Worker preflight reaches pinned A/B collection after full Source, review, root and original-publisher checks',async()=>{
 const wm={operation:'recover',pr:1191,headSha:sha('a'),baseSha:'ca957d0899ccb6b84c7fff307e7b273b3c924361',sourceRunId:100,failedBotRunId:49289254162};
 for(const bad of [false,true]){
  const f=fixture((p,pr)=>{
   p['repos/'+REPO+'/branches/mid-stable'].commit.sha='b9ec2e1413b58fe59d6aa17ae1b98e9100d47683';
   p['repos/'+REPO+'/rulesets/28641040']={id:28641040,name:'MID Protected Recovery Root',source:REPO,source_type:'Repository',target:'branch',enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/heads/'+ROOT]}},rules:[{type:'update'},{type:'deletion'},{type:'non_fast_forward'}],bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}],created_at:'2026-12-03T08:36:14.553Z',updated_at:'2026-12-03T08:36:14.597Z'};
   for(const ref of [wm.headSha,wm.baseSha])p['repos/'+REPO+'/contents/.github/workflows/chatgpt-pr-gate.yml?ref='+ref].sha=currentSourceBlob;
   p['repos/'+REPO+'/actions/runs/49289254162']={id:49289254162,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:'b9ec2e1413b58fe59d6aa17ae1b98e9100d47683',head_branch:'main',event:'workflow_run',status:'completed',conclusion:bad?'failure':'success',repository:own,head_repository:own};
   pr.head.ref='codex/v0.9.85.609-worker-visibility';pr.changed_files=31;
  },'success',wm);
  let reached=false,logs=0;const api=async(method,path,body)=>{if(path==='repos/'+REPO+'/pulls/1191/files?per_page=100'){reached=true;throw Error('TEST_WORKER_AB_PLAN')}return f.api(method,path,body)};
  api.readBotLog=async()=>{logs++;throw Error('no new failed merge is required')};
  await assert.rejects(preflight(api,wm,h),bad?/MID_RECOVERY_WORKER_ORIGINAL_PUBLISHER/:/TEST_WORKER_AB_PLAN/);
  assert.equal(reached,!bad);assert.equal(logs,0);assert.equal(writes(f.calls).length,0);
  assert.ok(f.calls.some(c=>c.path.endsWith('/actions/runs/100/jobs?per_page=100')));
  assert.ok(f.calls.some(c=>c.path.endsWith('/actions/runs/300/approvals')));
 }
});

test('.612 binds the original .611 source workflow without changing historical pins',()=>{
 const m={operation:'recover',pr:1196,baseSha:'d989ce1450c3c14a9b09e0d77365e681ddd02c7e',headSha:'2a218172647ba6340160b66bcb33e8df8cccccd1'};
 const exact={type:'file',sha:'c0aa1886ceda736f9831b571d37a136e17ab7546'};
 assert.equal(sourceWorkflowQualified(exact,m,m.baseSha),true);
 assert.equal(sourceWorkflowQualified(exact,m,m.headSha),true);
 assert.throws(()=>sourceWorkflowQualified({...exact,sha:'cc8aa27e55a2360f84c9748e9f74a746b1ee2c4f'},m,m.headSha),/MID_RECOVERY_SOURCE_WORKFLOW/);
 assert.throws(()=>sourceWorkflowQualified(exact,{...m,pr:1197},m.headSha),/MID_RECOVERY_SOURCE_WORKFLOW/);
});

test('Signer preparation does not consume any API request, reservation or merge before qualification',async()=>{
 const manifest={operation:'recover',pr:9999,baseSha:'ac7368c82179ddd42027bf787d0705c14f22fe48',headSha:'b'.repeat(40)};
 let calls=0;
 const unexpected=()=>{calls++;throw Error('unexpected release action');};
 await assert.rejects(recover(unexpected,manifest,{},undefined,{token:undefined,inspect:unexpected,reserveSource:unexpected,dispatchSource:unexpected}),/SIGNER_OWNER_PIN_MISSING/);
 assert.equal(calls,0);
});

import {SIGNER_RECOVERY_REQUEST_BUDGET,signerPreflightBound,guardSignerRecoveryClaims,fenceSignerClaims} from './controller.mjs';
function signerBudgetFixture(n=0,{accepted=0,existing=false,drift=false}={}){
 const m={operation:'recover',pr:9999,baseSha:'ac7368c82179ddd42027bf787d0705c14f22fe48',headSha:'b'.repeat(40),sourceRunId:100,failedBotRunId:49569459829};
 const host={rootSha:'d'.repeat(40),environmentId:'29405966480'};
 const plan={treeSha:'c'.repeat(40),native:{headSha:m.headSha,treeSha:'c'.repeat(40),stableSha:'377b6e473eb8f705292a1cec4048cfa436224362',rootSha:host.rootSha,sourceRunId:m.sourceRunId,abRunId:200,abAttempt:1,signerProof:{schema:'mid.signer-paired-boundary.v1',rootSha:host.rootSha,readCount:62,releaseAuthorized:false,writeAuthorized:false,incidentObservationSha256:'0d0773cc347b30e3fb7d70a5f9d8c210323e390d2537c1ae8711dbda971ea4c6',candidateObservationSha256:'1'.repeat(64),supersededRuns:Array.from({length:n},(_,i)=>[i+10,1])}}};
 const originals=new Map([
  ['2951dc7a8f8ffdd4bd6ebdd83e264ce17d3721d97c2a4a57b70eb3195b1a778c','4019ce190c2d9d513e7eaa84a385c1c62153eb70'],
  ['49744bb175d97bcf176ee063777be7d0aa08dc133bc0f94ff318700a1b9896f0','8e7868f598a53b9fa3a806fc90cfae1c847e6e89'],
  ['7e4f1a8dbf3c30258dea9bb792895b73b386adaddd2264f865669f08b2429f56','39147576cade84ab1a1bdd2e221d65262a1c128f'],
  ['df57140ca30f303f75ec532bdd828ea42e69ac9f02ac4230784854692e605b33','a09dba2336b720d1849162ef9577bc7ad351fad8'],
  ['7fb16c732fa8c6dbb9f603a3c08d36d0699b343e471c882fe91d2eb047d395c7','15e5862768cbdcd741af93961d65b40720883788']
 ]);
 const requests=[];const api=async(method,path)=>{
  requests.push([method,path]);assert.equal(method,'GET');accepted++;
  const sha=originals.get(path.split('/').at(-1));
  if(sha)return {status:200,data:{ref:'refs/'+path.split('/git/ref/')[1],object:{type:'commit',sha:drift?'1'.repeat(40):sha}}};
  return existing?{status:200,data:{}}:{status:404,data:{message:'Not Found',documentation_url:'https://docs.github.com/'}};
 };
 api.requestCount=()=>accepted;api.requireRemaining=need=>{if(accepted+need>475)throw Error('MID_RECOVERY_REQUEST_BUDGET');};
 return {m,host,plan,api,requests};
}
test('signer ledger unchanged native 475 cap, exact complete proof bound and max cancelled predecessors',()=>{
 const b=SIGNER_RECOVERY_REQUEST_BUDGET;assert.equal(b.limit,475);assert.equal(signerPreflightBound(signerBudgetFixture(0).plan),109);assert.equal(signerPreflightBound(signerBudgetFixture(7).plan),137);assert.throws(()=>signerPreflightBound(signerBudgetFixture(8).plan),/SIGNER_AB_INVENTORY/);
 assert.equal(3*109+b.between+b.afterMergeBoundary,420);
});
test('complete no-superseded path fits 475 even with worst readback, all five claims fenced',async()=>{
 const f=signerBudgetFixture(0,{accepted:109});await guardSignerRecoveryClaims(f.api,f.m,f.host,f.plan);
 assert.equal(f.requests.length,7);assert.equal(f.api.requestCount(),116);assert.equal(f.requests.filter(x=>x[1].includes('installer-dispatch/7e4')).length,1);
});
test('high actual superseded population reserves complete remaining budget before any claim or POST',async()=>{
 const f=signerBudgetFixture(7,{accepted:130});await assert.rejects(guardSignerRecoveryClaims(f.api,f.m,f.host,f.plan),/REQUEST_BUDGET/);assert.equal(f.requests.length,0);
});
test('replay/claim drift or foreign environment deny before creating any objects',async()=>{
 for(const option of [{existing:true},{drift:true}]){const f=signerBudgetFixture(0,{accepted:105,...option});await assert.rejects(guardSignerRecoveryClaims(f.api,f.m,f.host,f.plan),/CLAIM_NOT_ABSENT|SIGNER_PREVIOUS_CLAIM_DRIFT/);assert.ok(f.requests.every(x=>x[0]==='GET'));}
 const f=signerBudgetFixture();f.host.environmentId='7';await assert.rejects(guardSignerRecoveryClaims(f.api,f.m,f.host,f.plan),/SIGNER_ADMISSION/);assert.equal(f.requests.length,0);
});
import {assertSignerPreflightBudget} from './controller.mjs';
test('budget denial precedes owner challenge and App minting, including pending approval read',()=>{
 const f=signerBudgetFixture(7,{accepted:130});assert.throws(()=>assertSignerPreflightBudget(f.api,f.plan,{approvalReadPending:true}),/REQUEST_BUDGET/);assert.equal(f.requests.length,0);
 const g=signerBudgetFixture(0,{accepted:108});const r=assertSignerPreflightBudget(g.api,g.plan,{approvalReadPending:true});assert.equal(r.observedRequests,108);assert.equal(r.requiredRemaining,312);assert.equal(r.writeAuthorized,false);assert.equal(g.requests.length,0);
});
test('Signer typed gate reason stays actionable while arbitrary suffix remains redacted',()=>{
 assert.equal(recoveryFailureCode(Error('MID_616_SIGNER_CANDIDATE_PIN')),'MID_616_SIGNER_CANDIDATE_PIN');
 assert.equal(recoveryFailureCode(Error('MID_616_SIGNER_CANDIDATE_PIN_SECRET')),'MID_RECOVERY_UNVERIFIED');
});

import {readFileSync} from "node:fs";
test('Signer Source workflow exact head pin only; original base and unrelated incidents remain protected',()=>{
 const p=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url),'utf8')).signerPredeploy;
 const m={operation:'recover',pr:p.pr,baseSha:p.baseSha,headSha:p.headSha};
 const current=p.files.find(x=>x.path==='.github/workflows/chatgpt-pr-gate.yml').sha,base='d5c0667f66d7dbd864a7becf0043335a579d3cf7';
 assert.equal(current,'4db8d3c6c5ef96fa99390c7a94a55d2345f150f3');
 assert.ok(sourceWorkflowQualified({type:'file',sha:current},m,m.headSha));
 assert.ok(sourceWorkflowQualified({type:'file',sha:base},m,m.baseSha));
 for(const [req,ref,sha] of [[m,m.baseSha,current],[m,m.headSha,base],[{...m,pr:1212},m.headSha,current],[{...m,headSha:'a'.repeat(40)},'a'.repeat(40),current],[m,'a'.repeat(40),current]])assert.throws(()=>sourceWorkflowQualified({type:'file',sha},req,ref),/MID_RECOVERY_SOURCE_WORKFLOW/);
});

test('typed incident with Main equal to Stable reaches its own plan; an untyped PR never takes that lane',async()=>{
 const base='249721c13c113e63e9e0df0f763f9e76e4237536',cm={operation:'recover',pr:1456,headSha:sha('a'),baseSha:base,sourceRunId:100,failedBotRunId:51950062208};
 for(const mode of ['typed','publisher','untyped']){
  const m=mode==='untyped'?{...cm,pr:1457}:cm;
  const f=fixture((p,pr)=>{
   p['repos/'+REPO+'/branches/mid-stable'].commit.sha=base;
   p['repos/'+REPO+'/rulesets/28641040']={id:28641040,name:'MID Protected Recovery Root',source:REPO,source_type:'Repository',target:'branch',enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/heads/'+ROOT]}},rules:[{type:'update'},{type:'deletion'},{type:'non_fast_forward'}],bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}],created_at:'2026-12-03T08:36:14.553Z',updated_at:'2026-12-03T08:36:14.597Z'};
   if(mode!=='untyped')for(const ref of [m.headSha,m.baseSha])p['repos/'+REPO+'/contents/.github/workflows/chatgpt-pr-gate.yml?ref='+ref].sha='dfdaccb80ced78e6c10deadedf9492e87be9102a';
   p['repos/'+REPO+'/actions/runs/51950062208']={id:51950062208,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:base,head_branch:'main',event:'workflow_run',status:'completed',conclusion:mode==='publisher'?'success':'failure',repository:own,head_repository:own};
   pr.head.ref='claude/v2026.12.26.2-claim-name-recovery';
  },'success',m);
  const logs=[],api=async(...a)=>f.api(...a);api.readBotLog=async id=>{logs.push(id);return 'other';};
  await assert.rejects(preflight(api,m,h),mode==='typed'?/MID_RECOVERY_WORKER_CLAIM_NAME_LOG/:mode==='publisher'?/MID_RECOVERY_WORKER_ORIGINAL_PUBLISHER/:/Unmodelled read: .*51950062208\/jobs/);
  assert.equal(logs.includes(160619757241),mode==='typed');assert.equal(writes(f.calls).length,0);
 }
});

import * as captureBudget from './controller.mjs';
function logCaptureBudgetPlan(n=0){return {native:{rootSha:sha('c'),abRunId:1000,abAttempt:1,logCaptureProof:{schema:'mid.pages-log-capture-paired-boundary.v1',rootSha:sha('c'),readCount:48,observationSha256:'a'.repeat(64),releaseAuthorized:false,writeAuthorized:false,supersededRuns:Array.from({length:n},(_,k)=>[k+1,1])}}};}
test('1523 full remaining envelope reserves all three inspections, seven AB predecessors and every settling read within475',()=>{
 const b=captureBudget.LOG_CAPTURE_RECOVERY_REQUEST_BUDGET;assert.equal(b.limit,475);
 assert.equal(captureBudget.logCapturePreflightBound(logCaptureBudgetPlan()),93);
 assert.equal(captureBudget.logCapturePreflightBound(logCaptureBudgetPlan(7)),121);
 assert.equal(3*121+b.between+b.afterMergeBoundary,439);
 let needed=0;const api={requestCount:()=>121,requireRemaining:n=>{needed=n;assert.ok(121+n<=475)}};
 const r=captureBudget.assertLogCapturePreflightBudget(api,logCaptureBudgetPlan(7));assert.equal(needed,318);assert.equal(r.writeAuthorized,false);
 assert.throws(()=>captureBudget.logCapturePreflightBound(logCaptureBudgetPlan(8)),/LOG_CAPTURE_AB_INVENTORY/);
 const duplicate=logCaptureBudgetPlan(2);duplicate.native.logCaptureProof.supersededRuns[1]=[1,1];assert.throws(()=>captureBudget.logCapturePreflightBound(duplicate),/LOG_CAPTURE_AB_INVENTORY/);
});
test('1523 over-budget/partial adapters reject before any reservation and read-only observation reserves pending approval read',()=>{
 let calls=0;const api={requestCount:()=>122,requireRemaining:()=>{calls++}};
 assert.throws(()=>captureBudget.assertLogCapturePreflightBudget(api,logCaptureBudgetPlan(7)),/REQUEST_BUDGET/);assert.equal(calls,0);
 assert.throws(()=>captureBudget.assertLogCapturePreflightBudget({},logCaptureBudgetPlan()),/REQUEST_BUDGET_UNAVAILABLE/);
 const pending={requestCount:()=>92,requireRemaining:n=>{calls++;assert.equal(n,263)}};
 captureBudget.assertLogCapturePreflightBudget(pending,logCaptureBudgetPlan(),{approvalReadPending:true});assert.equal(calls,1);
});

test('1523 real client rejects excess first-phase cost before the first POST or Sourceclaim',async()=>{
 const calls=[],api=client('fixture-token-only',async(url,o)=>{calls.push(o.method);const r=new Response('{}',{headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r},undefined,{nativeRecovery:true});
 for(let k=0;k<94;k++)await api('GET','repos/MeteoMartini/MID');
 const m={operation:'recover',pr:1523,baseSha:'e043507bd23d406e434c60f9132b6800a0d70e0a',headSha:sha('a'),sourceRunId:999,failedBotRunId:52290237972};
 await assert.rejects(recover(api,m,{},[],{inspect:async()=>logCaptureBudgetPlan(),reserveSource:()=>assert.fail('no Sourceclaim'),dispatchSource:()=>assert.fail('no dispatch')}),/REQUEST_BUDGET/);
 assert.equal(calls.length,94);assert.ok(calls.every(m=>m==='GET'));
});

for(const [pr,baseSha,failedBotRunId,branch,publisherHead] of [
 [1523,'e043507bd23d406e434c60f9132b6800a0d70e0a',52290237972,'codex/v2026.12.28.2-pages-log-capture-recovery','8b6da63bbb547a4660e4fd741428545db850cc17'],
 [1526,'a9a198a92b26805a2a0a9db2a6ba6a344ee03097',52314472699,'codex/v2026.12.28.2-pages-web-proof-recovery','31e084e20891530c8802b0a55bb00f2a57334185']
])test(pr+' forwards the same first-observed AB inventory into every actual native re-inspection',async()=>{
 const m={operation:'recover',pr,headSha:sha('a'),baseSha,sourceRunId:100,failedBotRunId};
 const f=fixture((p,pr)=>{
  pr.head.ref=branch;
  p['repos/'+REPO+'/branches/mid-stable'].commit.sha='8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385';
  p['repos/'+REPO+'/rulesets/28641040']={id:28641040,name:'MID Protected Recovery Root',source:REPO,source_type:'Repository',target:'branch',enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/heads/'+ROOT]}},rules:[{type:'update'},{type:'deletion'},{type:'non_fast_forward'}],bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}],created_at:'2026-12-03T08:36:14.553Z',updated_at:'2026-12-03T08:36:14.597Z'};
  for(const ref of [m.headSha,m.baseSha])p['repos/'+REPO+'/contents/.github/workflows/chatgpt-pr-gate.yml?ref='+ref].sha='802c19a720785739e823c875705d2c55d6280572';
  p['repos/'+REPO+'/actions/runs/'+m.failedBotRunId]={id:m.failedBotRunId,run_attempt:1,path:'.github/workflows/release-train-preflight.yml',head_sha:publisherHead,head_branch:ROOT,event:'workflow_dispatch',status:'completed',conclusion:'success',repository:own,head_repository:own};
 },'success',m);
 const expected={abRunId:200,abAttempt:2,supersededRuns:[[190,1]]};let calls=0;
 await preflight(f.api,m,h,{signerExpected:expected,workerPlan:async(...args)=>{calls++;assert.deepEqual(args[5],{signerExpected:expected});return {sourceAttempt:1}}});assert.equal(calls,1);
});

function pagesWebBudgetPlan(n=0){const p=logCaptureBudgetPlan(n),old=p.native.logCaptureProof;delete p.native.logCaptureProof;p.native.pagesWebProof={...old,schema:'mid.pages-web-proof-paired-boundary.v1',readCount:50};return p;}
test('1526 admits complete25-read pairs within the same475 whole-path budget',()=>{
 const b=captureBudget.PAGES_WEB_PROOF_RECOVERY_REQUEST_BUDGET;assert.equal(b.limit,475);assert.equal(captureBudget.pagesWebProofPreflightBound(pagesWebBudgetPlan()),95);assert.equal(captureBudget.pagesWebProofPreflightBound(pagesWebBudgetPlan(7)),123);assert.equal(3*123+b.between+b.afterMergeBoundary,445);
 let needed=0;const api={requestCount:()=>123,requireRemaining:n=>{needed=n;assert.ok(123+n<=475)}};
 const r=captureBudget.assertPagesWebProofPreflightBudget(api,pagesWebBudgetPlan(7));assert.equal(needed,322);assert.equal(r.writeAuthorized,false);assert.throws(()=>captureBudget.pagesWebProofPreflightBound(pagesWebBudgetPlan(8)),/PAGES_WEB_PROOF_AB_INVENTORY/);
 assert.throws(()=>captureBudget.pagesWebProofPreflightBound(logCaptureBudgetPlan()),/PAGES_WEB_PROOF_AB_INVENTORY/);
});
test('1526 rejects exhausted budget before Sourceclaim, reservation or dispatch',async()=>{
 const calls=[],api=client('fixture-token-only',async(url,o)=>{calls.push(o.method);const r=new Response('{}',{headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r},undefined,{nativeRecovery:true});
 for(let k=0;k<96;k++)await api('GET','repos/MeteoMartini/MID');
 const m={operation:'recover',pr:1526,baseSha:'a9a198a92b26805a2a0a9db2a6ba6a344ee03097',headSha:sha('a'),sourceRunId:999,failedBotRunId:52314472699};
 await assert.rejects(recover(api,m,{},[],{inspect:async()=>pagesWebBudgetPlan(),reserveSource:()=>assert.fail('no Sourceclaim'),dispatchSource:()=>assert.fail('no dispatch')}),/REQUEST_BUDGET/);assert.equal(calls.length,96);assert.ok(calls.every(m=>m==='GET'));
});

function workerOverrideBudgetPlan(n=0){const p=logCaptureBudgetPlan(n),old=p.native.logCaptureProof;delete p.native.logCaptureProof;p.native.workerOverrideProof={...old,schema:'mid.worker-override-paired-boundary.v1',readCount:50};return p;}
test('1562 preserves the 475 whole-path budget and requires exact paired observations before mutations',async()=>{
 const b=captureBudget.PAGES_WEB_PROOF_RECOVERY_REQUEST_BUDGET;assert.equal(b.limit,475);
 assert.equal(captureBudget.workerOverridePreflightBound(workerOverrideBudgetPlan()),95);assert.equal(captureBudget.workerOverridePreflightBound(workerOverrideBudgetPlan(7)),123);
 assert.equal(3*123+b.between+b.afterMergeBoundary,445);
 let needed=0;const budget={requestCount:()=>123,requireRemaining:n=>{needed=n;assert.ok(123+n<=475)}};
 assert.equal(captureBudget.assertWorkerOverridePreflightBudget(budget,workerOverrideBudgetPlan(7)).writeAuthorized,false);assert.equal(needed,322);
 assert.throws(()=>captureBudget.workerOverridePreflightBound(workerOverrideBudgetPlan(8)),/WORKER_OVERRIDE_AB_INVENTORY/);
 assert.throws(()=>captureBudget.workerOverridePreflightBound(pagesWebBudgetPlan()),/WORKER_OVERRIDE_AB_INVENTORY/);
 const calls=[],api=client('fixture-token-only',async(url,o)=>{calls.push(o.method);const r=new Response('{}',{headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r},undefined,{nativeRecovery:true});
 for(let k=0;k<96;k++)await api('GET','repos/MeteoMartini/MID');
 const m={operation:'recover',pr:1562,baseSha:'676821ff6e99d68fda9bf629757ab59150d72c30',headSha:sha('a'),sourceRunId:999,failedBotRunId:52486306021};
 await assert.rejects(recover(api,m,{},[],{inspect:async()=>workerOverrideBudgetPlan(),reserveSource:()=>assert.fail('no Sourceclaim'),dispatchSource:()=>assert.fail('no dispatch')}),/REQUEST_BUDGET/);assert.equal(calls.length,96);assert.ok(calls.every(m=>m==='GET'));
});
