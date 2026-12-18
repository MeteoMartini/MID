import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {inspectProtectedSource,observeProtectedSource,inspectPromotedSourceLineage,PROTECTED_SOURCE_REQUIRED_JOBS,resolvePromotionSource,bindPromotionObservation,isTrustedAttestedBranch,collectPublisherBoundSource} from './protected-source-attestation.mjs';
const NOW=Date.parse('2026-10-30T20:00:00.000Z');
const HEAD='a'.repeat(40),STABLE='f'.repeat(40),MERGE='d'.repeat(40),PACKAGE='e'.repeat(40),REPO='MeteoMartini/MID';
const own=()=>({full_name:REPO,id:1305110795});
function fixture(){
 const run={id:41104670773,run_attempt:1,workflow_id:358449552,check_suite_id:777,name:'MID-Agent-Quellstand prüfen',actor:{id:123},triggering_actor:{id:123},run_started_at:'2026-10-30T18:00:00Z',event:'pull_request',
  path:'.github/workflows/chatgpt-pr-gate.yml',status:'completed',conclusion:'success',
  head_sha:HEAD,head_branch:'chatgpt/v0.9.85.378-diagram-lines',
  repository:own(),head_repository:own(),pull_requests:[],
  created_at:'2026-10-30T18:00:00.000Z',updated_at:'2026-10-30T18:15:00.000Z'};
 const pr={number:531,state:'closed',merged:true,draft:false,merge_commit_sha:MERGE,merged_at:'2026-10-30T18:16:00Z',
  head:{sha:HEAD,ref:run.head_branch,repo:own()},
  base:{ref:'main',sha:'b'.repeat(40),repo:own()}};
 const names=[...PROTECTED_SOURCE_REQUIRED_JOBS,
  'RUC +27h Kern, EPS und Gesamtpaket','Extremwetterpolygone · echte Browserpixel',
  'Admit three genuine DWD 27h original runs, codec and contour (read-only)'];
 const items=names.map((name,i)=>({name,id:123400+i,run_id:run.id,
  run_attempt:1,head_sha:HEAD,workflow_name:'MID-Agent-Quellstand prüfen',
  status:'completed',conclusion:i<PROTECTED_SOURCE_REQUIRED_JOBS.length?'success':'skipped'}));
 return {run,pr,jobs:{total_count:items.length,jobs:items},
  sourceCommit:{sha:HEAD,tree:{sha:'c'.repeat(40)}},
  attemptRun:JSON.parse(JSON.stringify(run)),mergedCommit:{sha:MERGE,tree:{sha:'c'.repeat(40)},parents:[{sha:pr.base.sha}]},packageCommit:{sha:PACKAGE,tree:{sha:'7'.repeat(40)},parents:[{sha:MERGE}]},stableCommit:{sha:STABLE,tree:{sha:'8'.repeat(40)},parents:[{sha:PACKAGE}]},
  main:{object:{sha:STABLE}},stable:{object:{sha:STABLE}}};
}
const check=change=>{
 const f=fixture();change?.(f);
 return inspectProtectedSource(f,{runId:f.run.id,prNumber:531,signerSha:STABLE,now:NOW});
};
test('protected observation verifies 13 mandatory jobs, never grants reuse or release',()=>{
 const r=check();assert.equal(r.mandatoryJobs.length,13);
 assert.equal(r.optionalJobs.length,3);assert.equal(r.sourceSha,HEAD);
 assert.equal(r.originalBaseSha,'b'.repeat(40));assert.equal(r.releaseAuthorized,false);
 assert.equal(r.reuseAuthorized,false);
 assert.equal(Date.parse(r.expiresAt)-Date.parse(r.issuedAt),86400000);
});
for(const [label,change] of [
 ['not-promoted main',f=>f.main.object.sha='0'.repeat(40)],
 ['not-promoted stable',f=>f.stable.object.sha='0'.repeat(40)],
 ['failed source run',f=>f.run.conclusion='failure'],
 ['wrong event',f=>f.run.event='workflow_dispatch'],
 ['untrusted workflow',f=>f.run.path='other.yml'],
 ['untrusted branch',f=>f.run.head_branch='main'],
 ['fork source',f=>f.run.head_repository.full_name='attacker/MID'],
 ['closed but unmerged',f=>f.pr.merged=false],
 ['draft PR',f=>f.pr.draft=true],
 ['wrong PR head',f=>f.pr.head.sha='0'.repeat(40)],
 ['wrong main base',f=>f.pr.base.ref='mid-stable'],
 ['foreign PR repo',f=>f.pr.head.repo.id=4],
 ['source-tree mismatch',f=>f.sourceCommit.sha='0'.repeat(40)],
 ['missing mandatory core',f=>{f.jobs.jobs.shift();f.jobs.total_count--}],
 ['skipped mandatory core',f=>f.jobs.jobs[0].conclusion='skipped'],
 ['failed optional gate',f=>f.jobs.jobs.at(-1).conclusion='failure'],
 ['duplicate job ID',f=>f.jobs.jobs[1].id=f.jobs.jobs[0].id],
 ['foreign job SHA',f=>f.jobs.jobs[2].head_sha='0'.repeat(40)],
 ['stale job attempt',f=>f.jobs.jobs[3].run_attempt=2],
 ['unknown mandatory job',f=>{f.jobs.jobs.push({...f.jobs.jobs[0],id:99999,name:'new gate'});f.jobs.total_count++}],
 ['pagination partial',f=>f.jobs.total_count++],
 ['future Source run',f=>f.run.created_at='2027-01-01T00:00:00.000Z']
]){
 test('protected pilot rejects '+label,()=>assert.throws(()=>check(change),/Protected Source observation rejected/));
}
test('conditional gate absence fails closed; explicit skip is not success',()=>{
 assert.throws(()=>check(f=>{f.jobs.jobs.pop();f.jobs.total_count--}),/Protected Source observation rejected/);
 const x=check();assert.equal(x.optionalJobs.length,3);
 assert.equal(x.optionalJobs.at(-1).conclusion,'skipped');
});
test('native detector is mandatory and native admission failure rejects',()=>{
 assert.throws(()=>check(f=>{f.jobs.jobs.find(j=>j.name.startsWith('Determine whether')).conclusion='skipped'}),/Protected Source observation rejected/);
 assert.throws(()=>check(f=>{f.jobs.jobs.at(-1).conclusion='failure'}),/Protected Source observation rejected/);
 const x=check(f=>{f.jobs.jobs.at(-1).conclusion='success'});
 assert.equal(x.optionalJobs.at(-1).conclusion,'success');
});
test('promoted Source lineage records exact attempt and Squash ancestry without claiming a tested tree',()=>{
 const f=fixture(),x=inspectPromotedSourceLineage(f,STABLE);
 assert.equal(x.mergedSourceSha,MERGE);assert.equal(x.packageCommitSha,PACKAGE);assert.equal(x.sourceHeadMatchesMergedTree,true);
 for(const k of ['testedMergeTreeVerified','installerEvidenceVerified','reuseAuthorized','releaseAuthorized'])assert.equal(x[k],false);
 f.mergedCommit.tree.sha='9'.repeat(40);assert.equal(inspectPromotedSourceLineage(f,STABLE).sourceHeadMatchesMergedTree,false);
});
for(const [label,mutate] of [
 ['workflow ID',f=>{f.run.workflow_id=1;f.attemptRun.workflow_id=1}],
 ['attempt identity',f=>f.attemptRun.run_attempt++],['check suite',f=>f.attemptRun.check_suite_id++],['actor',f=>f.attemptRun.actor.id++],
 ['invalid timestamp',f=>{f.run.created_at='2026-02-30T18:00:00Z';f.attemptRun.created_at=f.run.created_at}],['merge before completion',f=>f.pr.merged_at='2026-10-30T18:01:00Z'],
 ['merge ID',f=>f.pr.merge_commit_sha=HEAD],['Squash parent',f=>f.mergedCommit.parents[0].sha=HEAD],['extra merge parent',f=>f.mergedCommit.parents.push({sha:HEAD})],
 ['package parent',f=>f.packageCommit.parents[0].sha=HEAD],['stable parent',f=>f.stableCommit.parents[0].sha=HEAD],['wrong stable tree',f=>f.stableCommit.tree.sha='invalid'],
 ['previous release signer',f=>f.stableCommit.sha=HEAD],['foreign source commit',f=>f.sourceCommit.sha=MERGE]
])test('promoted lineage rejects '+label,()=>{const f=fixture();mutate(f);assert.throws(()=>inspectPromotedSourceLineage(f,STABLE),/Protected Source observation rejected/)});
function retryFixture(){
 const f=fixture();
 f.run.run_attempt=2;
 f.run.run_started_at='2026-10-30T18:05:00Z';
 f.run.updated_at='2026-10-30T18:15:00Z';
 f.attemptRun=JSON.parse(JSON.stringify(f.run));
 f.attemptRun.created_at='2026-10-30T18:05:03Z';
 f.attemptRun.updated_at='2026-10-30T18:15:01Z';
 for(const job of f.jobs.jobs)job.run_attempt=2;
 return f;
}
test('rerun endpoints have distinct creation/update clocks, with conservative completion bound',()=>{
 const f=retryFixture(),x=inspectPromotedSourceLineage(f,STABLE);
 assert.equal(x.sourceRunCompletedAt,f.attemptRun.updated_at);
 assert.equal(x.sourceRunStartedAt,f.run.run_started_at);
 assert.equal(x.releaseAuthorized,false);assert.equal(x.reuseAuthorized,false);
 f.attemptRun.updated_at='2026-10-30T18:14:59Z';
 assert.equal(inspectPromotedSourceLineage(f,STABLE).sourceRunCompletedAt,f.run.updated_at);
});
for(const [label,mutate] of [
 ['attempt number',f=>f.attemptRun.run_attempt=1],
 ['head SHA',f=>f.attemptRun.head_sha='0'.repeat(40)],
 ['attempt start drift',f=>f.attemptRun.run_started_at='2026-10-30T18:05:01Z'],
 ['attempt invalid creation',f=>f.attemptRun.created_at='2026-02-30T18:05:03Z'],
 ['attempt created before original run',f=>f.attemptRun.created_at='2026-10-30T17:59:59Z'],
 ['attempt updated before creation',f=>f.attemptRun.updated_at='2026-10-30T18:05:02Z'],
 ['attempt updated before start',f=>{f.attemptRun.created_at='2026-10-30T18:00:00Z';f.attemptRun.updated_at='2026-10-30T18:04:59Z'}],
 ['attempt updated after merge',f=>f.attemptRun.updated_at='2026-10-30T18:16:01Z'],
 ['run updated after merge',f=>f.run.updated_at='2026-10-30T18:16:01Z'],
 ['attempt actor mismatch',f=>f.attemptRun.triggering_actor.id++],
 ['attempt failure',f=>f.attemptRun.conclusion='failure']
])test('rerun chronology rejects '+label,()=>{const f=retryFixture();mutate(f);assert.throws(()=>inspectPromotedSourceLineage(f,STABLE),/Protected Source observation rejected/)});
test('the pilot queries fixed authenticated GitHub GET endpoints and rechecks complete evidence',()=>{
 const f=fixture(),seen=[];
 const reader=(name,args)=>{
  assert.equal(name,'gh');assert.deepEqual(args.slice(0,3),['api','-X','GET']);
  const endpoint=args[3].replace('repos/MeteoMartini/MID/','');seen.push(endpoint);
  if(endpoint.includes('/attempts/1/jobs?per_page=100'))return JSON.stringify(f.jobs);
  if(endpoint.endsWith('/attempts/1'))return JSON.stringify(f.attemptRun);
  if(endpoint.startsWith('actions/runs/'))return JSON.stringify(f.run);
  if(endpoint.startsWith('pulls/'))return JSON.stringify(f.pr);
  if(endpoint.startsWith('git/trees/')){assert.equal(endpoint,'git/trees/'+f.stableCommit.tree.sha+'?recursive=1');return JSON.stringify({sha:f.stableCommit.tree.sha,truncated:false,tree:[]});}
  if(endpoint.startsWith('git/commits/')){const sha=endpoint.split('/').at(-1);return JSON.stringify([f.sourceCommit,f.mergedCommit,f.packageCommit,f.stableCommit].find(c=>c.sha===sha));}
  if(endpoint==='git/ref/heads/main')return JSON.stringify(f.main);
  if(endpoint==='git/ref/heads/mid-stable')return JSON.stringify(f.stable);
  throw Error('unrecognized endpoint');
 };
 const call=invoke=>observeProtectedSource({runId:f.run.id,prNumber:531,signerSha:STABLE,now:NOW,invoke});
 const r=call(reader);assert.equal(r.mandatoryJobs.length,13);assert.equal(r.schema,'mid.protected-source-observation.v3');assert.equal(seen.length,22);
 assert.equal(seen.filter(s=>s==='git/ref/heads/main').length,2);
 for(const mutate of [()=>{f.run.run_attempt=2},()=>{f.jobs.jobs[0].id++},()=>{f.pr.merge_commit_sha=HEAD},()=>{f.stable.object.sha=HEAD},()=>{f.attemptRun.created_at='2026-10-30T18:00:01.000Z'},()=>{f.attemptRun.updated_at='2026-10-30T18:14:59.000Z'}]){
  const before=JSON.stringify(f);let reads=0;
  assert.throws(()=>call((name,args)=>{if(++reads===11)mutate();return reader(name,args)}));
  Object.assign(f,JSON.parse(before));
 }
});
test('protected signer workflow accepts only manual or successful protected installer events and cannot deploy',async()=>{
 const a=await readFile(new URL('../../ci/github/workflows/attested-source-qualification.yml',import.meta.url),'utf8');
 const b=await readFile(new URL('../../.github/workflows/attested-source-qualification.yml',import.meta.url),'utf8');
 assert.equal(a,b);
 for(const token of ['workflow_dispatch:','source_run_id:','pr_number:',
  "github.ref == 'refs/heads/main'","github.repository == 'MeteoMartini/MID'",
  'id-token: write','attestations: write','contents: read','GITHUB_REF_PROTECTED',
  'MID_SOURCE_RUN_ID','MID_SOURCE_PR_NUMBER',
  'node tools/ci/protected-source-attestation.mjs','subject-path:'])
  assert.ok(a.includes(token),token);
 assert.match(a,/uses: actions\/attest@[0-9a-f]{40}/);
 assert.match(a,/workflow_run:\n    workflows: \[Install MID release and deploy\]\n    types: \[completed\]/);
 for(const term of ["github.event.workflow_run.conclusion == 'success'","github.event.workflow_run.event == 'workflow_dispatch'","github.event.workflow_run.head_branch == 'main'","github.event.workflow_run.path == '.github/workflows/install-mid.yml'"])assert.ok(a.includes(term));
 assert.doesNotMatch(a,/pull_request_target:|pull_request:|pages: write|actions: write|MID-professional-replacement\.zip|continue-on-error/);
 const signerAndVerifier=a.split('\n  activate_successor:')[0];
 assert.doesNotMatch(signerAndVerifier,/contents: write|pull-requests: write|secrets\./);
 assert.ok(!a.includes('ref: $'+'{{ inputs.'));
});

function promotionFixture(){
 const f=fixture(),installer={id:12345,run_attempt:1,workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',status:'completed',conclusion:'success',head_sha:PACKAGE,repository:own(),head_repository:own()};
 const closure={state:'PREDECESSOR_CATALOG_CLOSURE_OBSERVED',baseSha:STABLE,version:'0.9.85.378',packageSha:PACKAGE,installerRunId:installer.id,installerAttempt:installer.run_attempt,writeAuthorized:false,releaseAuthorized:false};
 const data={['git/commits/'+PACKAGE]:f.packageCommit,['commits/'+MERGE+'/pulls?per_page=100&page=1']:[f.pr],'pulls/531':f.pr,['actions/runs?head_sha='+HEAD+'&per_page=100']:{total_count:1,workflow_runs:[f.run]}};
 const event={repository:own(),workflow_run:installer};
 const input={event,signerSha:STABLE,version:'0.9.85.378',get:async k=>JSON.parse(JSON.stringify(data[k])),closePredecessor:async()=>JSON.parse(JSON.stringify(closure)),inspectInstaller:()=>{}};
 return {f,installer,closure,data,event,input};
}
test('automatic promotion resolves unique exact Source and never replaces full gate observation',async()=>{
 const q=promotionFixture(),request=await resolvePromotionSource(q.input);
 assert.equal(request.runId,q.f.run.id);assert.equal(request.prNumber,531);assert.equal(request.trigger.installerRunId,12345);
 const report={sourceRunId:request.runId,sourcePrNumber:request.prNumber,runAttempt:request.sourceAttempt,sourceSha:HEAD,originalBaseSha:q.f.pr.base.sha,signerSourceSha:STABLE,lineage:{mergedSourceSha:MERGE,packageCommitSha:PACKAGE,packageTreeSha:q.f.packageCommit.tree.sha},reuseAuthorized:false,releaseAuthorized:false};
 const bound=bindPromotionObservation(report,request);assert.equal(bound.schema,'mid.protected-source-observation.v4');assert.deepEqual(bound.promotionTrigger,request.trigger);assert.equal(bound.releaseAuthorized,false);assert.equal(bound.reuseAuthorized,false);
 assert.throws(()=>bindPromotionObservation({...report,runAttempt:2},request));
});
test('automatic promotion blocks stale event, unsuccessful/foreign installer, ambiguous PR/source, failed closure and drift',async()=>{
 for(const mutate of [q=>q.installer.conclusion='failure',q=>q.installer.head_repository= {id:2,full_name:'other/MID'},q=>q.installer.event='push',q=>q.installer.run_attempt=2,q=>q.event.repository.id=2,q=>q.closure.state='HOLD_REF_DRIFT',q=>q.closure.packageSha=HEAD,q=>q.closure.writeAuthorized=true,q=>q.data['commits/'+MERGE+'/pulls?per_page=100&page=1'].push(q.f.pr),q=>q.f.pr.merged=false,q=>q.f.pr.draft=true,q=>q.f.run.updated_at='2026-10-30T18:17:00Z',q=>{const x=q.data['actions/runs?head_sha='+HEAD+'&per_page=100'];x.workflow_runs.push({...q.f.run,id:q.f.run.id+1});x.total_count=2;},q=>q.data['actions/runs?head_sha='+HEAD+'&per_page=100'].total_count=100]){
  const q=promotionFixture();mutate(q);await assert.rejects(resolvePromotionSource(q.input));
 }
 const q=promotionFixture();let n=0;q.input.closePredecessor=async()=>({...q.closure,jobCount:++n});await assert.rejects(resolvePromotionSource(q.input),/readback changed/);
});

test('only the exact already released legacy owner matches the attestation branch pin',()=>{
 const f=fixture(),p=f.pr;
 p.number=1024;p.head.ref='chatgpt/qa-review-mitigation-shadow-20261126';
 p.head.sha='7176ab6b079bfba155dce5033d53effd9af10311';
 p.base.sha='d004e16e994612f730328ef4c8106bab4dcb32e3';
 p.merge_commit_sha='917dedcf2193c188b9fd3456378f775e58a63777';
 assert.equal(isTrustedAttestedBranch(p.head.ref,p),true);
 for(const mutate of [x=>x.number++,x=>x.head.sha=HEAD,x=>x.base.sha=HEAD,
  x=>x.merge_commit_sha=HEAD,x=>x.head.repo.id=1,x=>x.base.repo.full_name='foreign/MID',
  x=>x.head.ref+='-copy']){
  const bad=structuredClone(p);mutate(bad);assert.equal(isTrustedAttestedBranch(bad.head.ref,bad),false);
 }
 assert.equal(isTrustedAttestedBranch('chatgpt/other-legacy',p),false);
 assert.equal(isTrustedAttestedBranch('codex/v0.9.85.562-attestation',null),true);
 assert.equal(isTrustedAttestedBranch('main',p),false);
 f.run.head_branch=p.head.ref;f.run.head_sha=p.head.sha;f.sourceCommit.sha=p.head.sha;
 for(const j of f.jobs.jobs)j.head_sha=p.head.sha;
 const result=inspectProtectedSource(f,{runId:f.run.id,prNumber:1024,signerSha:STABLE,now:NOW});
 assert.equal(result.reuseAuthorized,false);assert.equal(result.releaseAuthorized,false);
});

import {createHash} from 'node:crypto';
import {claimIdentity} from './cd-atomic-claim.mjs';
function publisherBindingFixture({dispatchOwner,mergeOwner,scopeChange={}}={}){
 const q=promotionFixture(),s={kind:'installer-dispatch',pr:q.f.pr.number,version:'0.9.85.377',epochSha:q.f.pr.base.sha,baseSha:MERGE,headSha:PACKAGE,round:0,...scopeChange};
 const pins=JSON.parse(policySnapshotText).rules;
 for(const pin of pins)q.data['rulesets/'+pin.id]=structuredClone(pin);
 const bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
 function put(scope,owner,commitSha,parent,time){
  const identity=claimIdentity(scope),record={schema:'mid.atomic-claim-record.v2',repository:REPO,...identity,owner,actionAuthorized:false,releaseAuthorized:false};
  const bytes=Buffer.from(JSON.stringify(record,null,2)+'\n'),blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  q.data['git/ref/'+identity.ref.slice(5)]={ref:identity.ref,object:{type:'commit',sha:commitSha}};
  q.data['commits/'+commitSha]={sha:commitSha,author:bot,parents:[{sha:parent}],files:[{filename:'.mid/cd-claim.json',status:'added',sha:blob}],commit:{author:{date:time},message:'MID CD claim '+createHash('sha256').update(bytes).digest('hex'),verification:{verified:true,reason:'valid'}}};
  q.data['git/blobs/'+blob]={sha:blob,encoding:'base64',size:bytes.length,content:bytes.toString('base64')};
 }
 put(s,dispatchOwner??'installer-dispatch:999:1:'+q.f.run.id,'1'.repeat(40),MERGE,'2026-10-30T18:16:01Z');
 put({...s,kind:'source-merge',baseSha:q.f.pr.base.sha,headSha:HEAD},mergeOwner??'source-bot:999:1','2'.repeat(40),q.f.pr.base.sha,'2026-10-30T18:15:40Z');
 q.data['actions/runs/999']={id:999,run_attempt:1,workflow_id:358777143,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_branch:'main',head_sha:q.f.pr.base.sha,status:'completed',conclusion:'failure',repository:own(),head_repository:own(),run_started_at:'2026-10-30T18:15:35Z',updated_at:'2026-10-30T18:16:05Z'};
 const list=q.data['actions/runs?head_sha='+HEAD+'&per_page=100'];
 list.workflow_runs.push({...q.f.run,id:q.f.run.id+1,updated_at:'2026-10-30T18:15:30.000Z'});list.total_count=2;
 return q;
}
const policySnapshotText=await readFile(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url),'utf8');
test('multiple successful Source runs bind to signed actual publisher claims, never latest green',async()=>{
 const q=publisherBindingFixture(),paths=[];const get=q.input.get;q.input.get=async p=>{paths.push(p);return get(p)};
 const request=await resolvePromotionSource(q.input);
 assert.equal(request.runId,q.f.run.id);assert.notEqual(request.runId,q.f.run.id+1);
 assert.equal(request.sourceSelection.publisherRunId,999);assert.equal(request.sourceSelection.dispatchClaimSha,'1'.repeat(40));
 assert.equal(request.sourceSelection.sourceClaimSha,'2'.repeat(40));
 assert.equal(paths.filter(p=>p.startsWith('rulesets/')).length,8);
 assert.ok(paths.every(p=>!p.includes('dispatches')&&!p.includes('rerun')));
});
test('ambiguous Source never falls back when claim, signature, publisher, policy or canonical bytes differ',async()=>{
 const mutations=[
  q=>{q.data['rulesets/28565059'].enforcement='disabled'},
  q=>{q.data['commits/'+'1'.repeat(40)].commit.verification.verified=false},
  q=>{q.data['commits/'+'2'.repeat(40)].author.id=75040651},
  q=>{q.data['commits/'+'1'.repeat(40)].parents[0].sha=HEAD},
  q=>{q.data['commits/'+'1'.repeat(40)].files.push({filename:'unexpected'})},
  q=>{q.data['commits/'+'1'.repeat(40)].files[0].filename='other'},
  q=>{q.data['actions/runs/999'].workflow_id=1},
  q=>{q.data['actions/runs/999'].run_attempt=2},
  q=>{q.data['actions/runs/999'].head_sha=HEAD},
  q=>{q.data['actions/runs/999'].status='in_progress'},
  q=>{q.data['commits/'+'1'.repeat(40)].commit.author.date='2026-10-30T18:15:00Z'},
  q=>{q.data['commits/'+'2'.repeat(40)].commit.author.date='2026-10-30T18:16:01Z'},
  q=>{q.data['commits/'+'2'.repeat(40)].commit.author.date='2026-10-30T18:15:20Z'},
  q=>{const blob=q.data['commits/'+'1'.repeat(40)].files[0].sha;q.data['git/blobs/'+blob].content+='!'},
  q=>{const blob=q.data['commits/'+'1'.repeat(40)].files[0].sha;q.data['git/blobs/'+blob].size++},
 ];
 for(const mutate of mutations){const q=publisherBindingFixture();mutate(q);await assert.rejects(resolvePromotionSource(q.input))}
 for(const options of [{dispatchOwner:'installer-dispatch:999:1:123'},{dispatchOwner:'installer-dispatch:999:2:41104670773'},{mergeOwner:'source-bot:1000:1'},{scopeChange:{pr:532}},{scopeChange:{epochSha:HEAD}}]){
  const q=publisherBindingFixture(options);await assert.rejects(resolvePromotionSource(q.input));
 }
});
test('publisher-bound association is reread and immutable claim drift blocks the signed result',async()=>{
 const q=publisherBindingFixture(),get=q.input.get;let claims=0;
 q.input.get=async p=>{const d=await get(p);if(p==='commits/'+'1'.repeat(40)&&++claims===2)d.sha='3'.repeat(40);return d};
 await assert.rejects(resolvePromotionSource(q.input));
});

test('native source lineage uses actual event merge and full typed record; legacy package fields stay absent',()=>{
 const f=fixture();delete f.packageCommit;f.stableCommit.parents=[{sha:MERGE}];
 f.releaseIdentity={schema:'mid.release-identity.v2',repository:REPO,repositoryId:1305110795,version:'0.9.85.531',pr:f.pr.number,baseSha:f.pr.base.sha,headSha:HEAD,mergeSha:MERGE,mergeTreeSha:f.mergedCommit.tree.sha,workflowSha:f.pr.base.sha,sourceRunId:f.run.id,sourceAttempt:f.run.run_attempt,transport:{kind:'git-tree-v2',eventSha:MERGE,projection:'mid.prebuild-source.v1',sourceInventorySha256:'c'.repeat(64),sourcePaths:20}};
 const result=inspectPromotedSourceLineage(f,STABLE);assert.equal(result.eventSha,MERGE);assert.equal(result.schema,'mid.promoted-source-lineage.v2');assert.equal(Object.hasOwn(result,'packageCommitSha'),false);
 for(const mutate of [x=>x.releaseIdentity.sourceRunId++,x=>x.releaseIdentity.sourceAttempt++,x=>x.releaseIdentity.mergeTreeSha=HEAD,x=>x.stableCommit.parents[0].sha=PACKAGE]){const bad=structuredClone(f);mutate(bad);assert.throws(()=>inspectPromotedSourceLineage(bad,STABLE));}
});

test('native dispatch and source reservations retain the same actual predecessor version',async()=>{
 const q=publisherBindingFixture({scopeChange:{baseSha:'b'.repeat(40),headSha:MERGE}});
 const pr=q.f.pr;
 const releaseIdentity={schema:'mid.release-identity.v2',repository:REPO,repositoryId:1305110795,version:'0.9.85.531',pr:pr.number,baseSha:pr.base.sha,headSha:pr.head.sha,mergeSha:MERGE,mergeTreeSha:q.f.mergedCommit.tree.sha,workflowSha:pr.base.sha,sourceRunId:q.f.run.id,sourceAttempt:q.f.run.run_attempt,transport:{kind:'git-tree-v2',eventSha:MERGE,projection:'mid.prebuild-source.v1',sourceInventorySha256:'c'.repeat(64),sourcePaths:20}};
 const r=await collectPublisherBoundSource({pr,eventSha:MERGE,releaseIdentity,get:q.input.get});
 assert.equal(r.sourceRunId,q.f.run.id);assert.equal(r.sourceClaimSha,'2'.repeat(40));assert.equal(r.dispatchClaimSha,'1'.repeat(40));
});

function nativePromotionFixture(){
 const q=publisherBindingFixture({scopeChange:{baseSha:'b'.repeat(40),headSha:MERGE}});
 const pr=q.f.pr;
 const identity={schema:'mid.release-identity.v2',repository:REPO,repositoryId:1305110795,version:q.closure.version,pr:pr.number,baseSha:pr.base.sha,headSha:pr.head.sha,mergeSha:MERGE,mergeTreeSha:q.f.mergedCommit.tree.sha,workflowSha:pr.base.sha,sourceRunId:q.f.run.id,sourceAttempt:q.f.run.run_attempt,transport:{kind:'git-tree-v2',eventSha:MERGE,projection:'mid.prebuild-source.v1',sourceInventorySha256:'c'.repeat(64),sourcePaths:20}};
 // Isolated Source association fixture: independent closure is a stub, not a
 // projection, signature, actual Installer or protected production acceptance.
 q.installer.head_sha=MERGE;
 delete q.closure.packageSha;
 Object.assign(q.closure,{eventSha:MERGE,releaseIdentity:identity});
 delete q.data['git/commits/'+PACKAGE];
 q.data['git/commits/'+MERGE]=q.f.mergedCommit;
 return {...q,identity};
}

test('native automatic promotion binds complete typed request, original claims and v2 trigger without ZIP alias',async()=>{
 const q=nativePromotionFixture(),paths=[],get=q.input.get;
 q.input.get=async p=>{paths.push(p);return get(p)};
 const request=await resolvePromotionSource(q.input);
 const expected={runId:q.f.run.id,sourceAttempt:1,prNumber:531,sourceSha:HEAD,originalBaseSha:q.f.pr.base.sha,mergeSha:MERGE,releaseIdentity:q.identity,eventTree:q.f.mergedCommit.tree.sha,mergedAt:q.f.pr.merged_at,sourceSelection:{sourceRunId:q.f.run.id,publisherRunId:999,publisherAttempt:1,sourceClaimSha:'2'.repeat(40),dispatchClaimSha:'1'.repeat(40),sourceClaimedAt:'2026-10-30T18:15:40Z'},trigger:{schema:'mid.protected-promotion-trigger.v2',installerRunId:12345,installerAttempt:1,eventSha:MERGE,releaseIdentity:q.identity,stableSha:STABLE,sourceAttempt:1}};
 assert.deepEqual(request,expected);
 assert.ok(Object.isFrozen(request)&&Object.isFrozen(request.trigger));
 assert.equal(paths.filter(p=>p==='git/commits/'+MERGE).length,2);
 assert.ok(paths.every(p=>!p.includes(PACKAGE)&&!p.includes('dispatches')&&!p.includes('rerun')));
 assert.equal(paths.filter(p=>p.startsWith('rulesets/')).length,8);
 const report={sourceRunId:q.f.run.id,sourcePrNumber:531,runAttempt:1,sourceSha:HEAD,originalBaseSha:q.f.pr.base.sha,signerSourceSha:STABLE,lineage:{mergedSourceSha:MERGE,mergedSourceTreeSha:q.f.mergedCommit.tree.sha,eventSha:MERGE,releaseIdentity:q.identity},releaseAuthorized:false,reuseAuthorized:false};
 assert.deepEqual(bindPromotionObservation(report,request),{...report,schema:'mid.protected-source-observation.v4',promotionTrigger:expected.trigger});
 for(const mutate of [r=>r.lineage.eventSha=PACKAGE,r=>r.lineage.mergedSourceTreeSha=HEAD,r=>delete r.lineage.releaseIdentity,r=>r.lineage.releaseIdentity.transport.sourceInventorySha256='f'.repeat(64),r=>r.runAttempt=2,r=>r.signerSourceSha=HEAD]){
  const bad=structuredClone(report);mutate(bad);assert.throws(()=>bindPromotionObservation(bad,request),/promotion and Source observation mismatch/);
 }
});

test('native automatic promotion rejects event/tree/attempt mismatch and changing independent closure',async()=>{
 for(const mutate of [q=>q.closure.eventSha=PACKAGE,q=>q.identity.mergeTreeSha='9'.repeat(40),q=>q.identity.transport.eventSha=PACKAGE,q=>q.identity.sourceRunId++,q=>q.identity.sourceAttempt++,q=>q.installer.head_sha=PACKAGE]){
  const q=nativePromotionFixture();mutate(q);await assert.rejects(resolvePromotionSource(q.input));
 }
 const q=nativePromotionFixture();let reads=0;
 q.input.closePredecessor=async()=>{const r=structuredClone(q.closure);if(++reads===2)r.releaseIdentity.transport.sourcePaths++;return r};
 await assert.rejects(resolvePromotionSource(q.input),/promotion\/source readback changed/);
});

test('parallel protected observers preserve original Source/A/B admission and fail closed',async()=>{
 const original=await readFile(new URL('../../ci/github/workflows/attested-source-qualification.yml',import.meta.url),'utf8');
 const step=name=>{
  const section=original.split('      - name: '+name+'\n')[1]?.split('\n      - name: ')[0];
  assert.ok(section,name);
  return section.split('        run: |\n')[1].trimEnd().split('\n').map(line=>line.slice(10)).join('\n')+'\n';
 };
 const observe=step('Read-only Run-, PR-, Job- und Stable-Provenienz prüfen');
 const admit=step('Vollständiges A/B und echte Produktbytes nach Promotion unabhängig prüfen');
 const tmp=await mkdtemp(join(tmpdir(),'mid-postqual-parallel-'));
 try{
  const node=join(tmp,'node');
  await writeFile(node,`#!/bin/bash
case "$1" in
 *protected-source-attestation.mjs) role=source; code=$SOURCE_EXIT;;
 *protected-build-ab.mjs) role=ab; code=$AB_EXIT;;
 *) exit 98;;
esac
echo "$role:start" >> "$TRACE"
if [[ $GITHUB_EVENT_NAME = workflow_run ]]; then
 for i in {1..100}; do
  [[ $(wc -l < "$TRACE") -ge 2 ]] && break
  sleep .01
 done
 [[ $(wc -l < "$TRACE") -ge 2 ]] || exit 99
fi
if [[ $role = ab ]]; then printf '%s' "$MOCK_AB_OUTPUT" >> "$GITHUB_OUTPUT"; fi
echo "$role:end" >> "$TRACE"
exit "$code"
`,{mode:0o700});
  const cases=[
   ['workflow_run',0,0,'available=true\n',true,true],
   ['workflow_run',0,0,'available=false\n',true,true],
   ['workflow_run',7,0,'available=true\n',false,false],
   ['workflow_run',0,9,'available=true\n',true,false],
   ['workflow_run',7,9,'available=true\n',false,false],
   ['workflow_run',0,0,'available=true\navailable=false\n',true,false],
   ['workflow_run',0,0,'available=true',true,false],
   ['workflow_run',0,0,'invalid\n',true,false],
   ['workflow_dispatch',0,9,'available=true\n',true,true],
   ['workflow_dispatch',7,0,'available=true\n',false,false]
  ];
  for(const [event,source,ab,output,sourceOK,jobOK] of cases){
   const trace=join(tmp,'trace'),out=join(tmp,'source-output'),abOut=join(tmp,'ab-output');
   for(const file of [trace,out,abOut])await writeFile(file,'');
   const env={...process.env,PATH:tmp+':'+process.env.PATH,RUNNER_TEMP:tmp,GITHUB_EVENT_NAME:event,GITHUB_OUTPUT:out,TRACE:trace,SOURCE_EXIT:String(source),AB_EXIT:String(ab),MOCK_AB_OUTPUT:output};
   const producer=spawnSync('bash',['-s'],{input:observe,env,timeout:5000,encoding:'utf8'});
   assert.equal(producer.status===0,sourceOK,JSON.stringify([event,source,ab,output,producer.stderr]));
   const log=(await readFile(trace,'utf8')).trim().split('\n');
   if(event==='workflow_run'){
    assert.equal(log.length,4);assert.deepEqual(new Set(log.slice(0,2)),new Set(['source:start','ab:start']));
    assert.deepEqual(new Set(log.slice(2)),new Set(['source:end','ab:end']));
   }else assert.deepEqual(log,['source:start','source:end']);
   if(event==='workflow_run'&&sourceOK){
    const vars=Object.fromEntries((await readFile(out,'utf8')).trim().split('\n').map(line=>line.split('=')));
    const result=spawnSync('bash',['-s'],{input:admit,env:{...env,GITHUB_OUTPUT:abOut,AB_STATUS:vars.ab_status,AB_OUTPUT:vars.ab_output},timeout:5000,encoding:'utf8'});
    assert.equal(result.status===0,jobOK,JSON.stringify([event,source,ab,output,result.stderr]));
    assert.equal(await readFile(abOut,'utf8'),jobOK?output:'');
   }else assert.equal(await readFile(out,'utf8'),'');
  }
 }finally{await rm(tmp,{recursive:true,force:true});}
});
