import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {collectPublisherGateFanin,runPublisherGateFanin,assertSelectedSource,formatPublisherGateFaninSummary} from './publisher-gate-fanin.mjs';
import {collectPremergeABAdmission} from './premerge-ab-admission.mjs';
import {inspectABTriggerFiles,AB_TRIGGER_PATHS} from './protected-build-ab.mjs';
const sha=c=>c.repeat(40),repo={id:1305110795,full_name:'MeteoMartini/MID'};
test('publisher summary preserves typed no-op versus readiness without implying publication',async()=>{
 const draft=fixture();draft.pr.draft=true;
 const held=await collectPublisherGateFanin(draft);
 assert.equal(held.state,'HOLD_DRAFT');assert.equal(held.eligible,false);
 assert.match(formatPublisherGateFaninSummary(held),/`HOLD_DRAFT`/);
 assert.match(formatPublisherGateFaninSummary(held),/weiterhin Draft/);
 for(const [state,eligible] of [['GATES_READY_EXISTING_GUARDS_REQUIRED',true],['EXISTING_MERGED_SOURCE_OBSERVATION',true],['HOLD_SOURCE_WAIT',false],['HOLD_AB_WAIT',false],['HOLD_AB_NOT_SUCCESS',false],['MERGED_AB_NOOP',false]]){
  const result={schema:'mid.publisher-gate-fanin.v1',state,eligible,claimAuthorized:false,mergeAuthorized:false,releaseAuthorized:false};
  const before=JSON.stringify(result),summary=formatPublisherGateFaninSummary(result);
  assert.ok(summary.includes('`'+state+'`'));assert.match(summary,/keine Claim-, Merge-, Dispatch-, Wiederholungs- oder Releasefreigabe/);
  assert.equal(summary.includes('Vorprüfung bestanden;'),eligible);assert.equal(JSON.stringify(result),before);
 }
});
test('publisher summary never renders untrusted values or accepts contradictory authority',()=>{
 const valid={schema:'mid.publisher-gate-fanin.v1',state:'HOLD_DRAFT',eligible:false,claimAuthorized:false,mergeAuthorized:false,releaseAuthorized:false};
 const secret='raw private response <script> unsafe\n### forged release';
 for(const patch of [{schema:secret},{state:secret},{state:'RELEASE_PUBLISHED'},{eligible:true},{eligible:'false'},{claimAuthorized:true},{mergeAuthorized:true},{releaseAuthorized:true}]){
  const summary=formatPublisherGateFaninSummary({...valid,...patch,error:secret,body:secret});
  assert.match(summary,/`HOLD_UNVERIFIED`/);assert.ok(!summary.includes(secret));assert.ok(!summary.includes('RELEASE_PUBLISHED'));assert.ok(!summary.includes('Vorprüfung bestanden;'));
 }
 assert.match(formatPublisherGateFaninSummary(null),/`HOLD_UNVERIFIED`/);
 const code=readFileSync(new URL('./publisher-gate-fanin.mjs',import.meta.url),'utf8');
 assert.ok(code.indexOf('appendFileSync(process.env.GITHUB_STEP_SUMMARY,formatPublisherGateFaninSummary(r))')<code.indexOf("appendFileSync(process.env.GITHUB_OUTPUT,'ready='"));
});
function fixture(kind='source'){
 const head=sha('a'),base=sha('b'),branch='codex/v0.9.85.609-release-workflow-lean';
 const binding={number:42,head:{sha:head,ref:branch,repo},base:{sha:base,ref:'main',repo}};
 const common={run_attempt:1,event:'pull_request',status:'completed',conclusion:'success',head_sha:head,head_branch:branch,repository:repo,head_repository:repo,pull_requests:[binding]};
 const source={...common,id:100,run_number:10,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml'};
 const ab={...common,id:200,run_number:20,workflow_id:401926482,path:'.github/workflows/build-parity-qualification.yml'};
 const pr={...binding,id:420,state:'open',merged:false,draft:false,changed_files:1,merge_commit_sha:sha('c')};
 const runs={total_count:2,workflow_runs:[source,ab]},files=[{filename:'.github/workflows/install-mid.yml',status:'modified',sha:sha('d')}];
 const data={'actions/runs/100':source,'actions/runs/200':ab,'pulls/42':pr,'pulls/42/files?per_page=100&page=1':files,
  ['actions/runs?head_sha='+head+'&per_page=100']:runs,
  'branches/main':{name:'main',protected:true,commit:{sha:base}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:base}},
  ['git/commits/'+sha('c')]:{sha:sha('c'),tree:{sha:sha('e')},parents:[{sha:base},{sha:head}]}};
 const calls=[],event={action:'completed',repository:repo,workflow_run:structuredClone(kind==='source'?source:ab)};
 const f={event,workflowSha:base,source,ab,pr,runs,files,data,calls};
 f.get=async p=>{calls.push(p);if(!Object.hasOwn(data,p))throw Error('UNEXPECTED_GET '+p);return structuredClone(data[p])};
 return f;
}
for(const kind of ['source','ab'])test(kind+' completion selects the true Source identity and grants no write authority',async()=>{
 const f=fixture(kind),r=await collectPublisherGateFanin(f);
 assert.equal(r.eligible,true);assert.equal(r.sourceRunId,100);assert.equal(r.sourceAttempt,1);
 for(const field of ['claimAuthorized','mergeAuthorized','releaseAuthorized'])assert.equal(r[field],false);
 assert.equal(f.calls.filter(p=>p==='branches/main').length,2);assert.equal(f.calls.filter(p=>p==='branches/mid-stable').length,2);assert.ok(f.calls.every(p=>!p.includes('/zip')));
});
for(const kind of ['source','ab'])test(kind+' first waits for counterpart, then counterpart completion admits without rerunning Source',async()=>{
 const first=fixture(kind),pending=kind==='source'?first.ab:first.source;
 pending.status='in_progress';pending.conclusion=null;
 const r=await collectPublisherGateFanin(first);assert.equal(r.eligible,false);assert.equal(r.state,kind==='source'?'HOLD_AB_WAIT':'HOLD_SOURCE_WAIT');
 const second=fixture(kind==='source'?'ab':'source'),next=await collectPublisherGateFanin(second);
 assert.equal(next.eligible,true);assert.equal(next.sourceRunId,100);assert.equal(next.sourceAttempt,1);
});
test('ordinary target metadata is nonapplicable in premerge scope; release/version guards still apply',async()=>{
 const f=fixture();f.files[0].filename='MID_RELEASE_TARGET.json';f.runs.workflow_runs.pop();f.runs.total_count=1;
 assert.equal(AB_TRIGGER_PATHS.includes('MID_RELEASE_TARGET.json'),false);
 assert.deepEqual(inspectABTriggerFiles(f.files,1),[]);
 const r=await collectPublisherGateFanin(f);assert.equal(r.eligible,true);assert.equal(r.observation.abRunId,null);
 for(const status of ['modified','removed','renamed','copied']){
  const file={filename:'MID_RELEASE_TARGET.json',status,...(['renamed','copied'].includes(status)?{previous_filename:'.github/workflows/install-mid.yml'}:{})};
  assert.deepEqual(inspectABTriggerFiles([file],1),['renamed','copied'].includes(status)?['.github/workflows/install-mid.yml']:[]);
 }
});
test('selected Source remains the newest genuine successful run/attempt at the final preclaim fence',async()=>{
 const f=fixture(),scope={sourceRunId:100,sourceAttempt:1,headSha:f.source.head_sha,baseSha:f.workflowSha,branch:f.source.head_branch,prNumber:42};
 assert.equal(assertSelectedSource(f.runs,scope),true);
 for(const mutate of [x=>x.source.run_attempt++,x=>x.source.status='queued',x=>x.source.conclusion='failure',x=>x.source.pull_requests[0].base.sha=sha('f'),x=>{x.runs.workflow_runs.push({...x.source,id:101,run_number:11,status:'in_progress',conclusion:null});x.runs.total_count++}]){
  const x=fixture();mutate(x);assert.throws(()=>assertSelectedSource(x.runs,scope),/SOURCE_SELECTION/);
 }
});
test('actual premerge collector rechecks selected Source after admission, without downloading on ordinary metadata changes',async()=>{
 const f=fixture();f.runs.workflow_runs.pop();f.runs.total_count=1;f.files[0].filename='MID_RELEASE_TARGET.json';
 f.data['actions/workflows/build-parity-qualification.yml']={id:401926482,path:'.github/workflows/build-parity-qualification.yml',state:'active'};
 const snapshot={schema:'mid.merge-outcome-snapshot.v1',scope:{schema:'mid.merge-outcome-scope.v1',number:42,headSha:f.source.head_sha,baseSha:f.workflowSha,workflowSha:f.workflowSha,branch:f.source.head_branch,botRunId:300,botAttempt:1},syntheticSha:sha('c'),treeSha:sha('e'),stableSha:f.workflowSha};
 const options={snapshot,selectedSource:{sourceRunId:100,sourceAttempt:1},root:process.cwd(),get:f.get,download:async()=>{throw Error('UNEXPECTED_DOWNLOAD')}};
 assert.equal((await collectPremergeABAdmission(options)).applicable,false);
 let observations=0;await assert.rejects(collectPremergeABAdmission({...options,get:async p=>{if(p==='pulls/42'&&++observations===2){f.source.run_attempt++}return f.get(p)}}),/SOURCE_SELECTION/);
});
for(const [name,mutate] of [
 ['required A/B absent',f=>{f.runs.workflow_runs.pop();f.runs.total_count=1}],
 ['failed A/B',f=>{f.ab.conclusion='failure'}],['failed Source',f=>{f.source.conclusion='failure'}],
 ['latest Source pending despite older success',f=>{f.runs.workflow_runs.push({...f.source,id:101,run_number:11,status:'queued',conclusion:null});f.runs.total_count++}],
 ['newest A/B failed despite older success',f=>{f.runs.workflow_runs.push({...f.ab,id:201,run_number:21,conclusion:'failure'});f.runs.total_count++}],
 ['foreign Source workflow id',f=>{f.source.workflow_id=1}],['foreign A/B path',f=>{f.ab.path='other.yml'}],
 ['foreign live wake attempt',f=>{f.source.run_attempt=2}],['unprotected Main',f=>{f.data['branches/main'].protected=false}],
 ['Stable drift',f=>{f.data['branches/mid-stable'].commit.sha=sha('f')}],['draft PR',f=>{f.pr.draft=true}],
 ['truncated run list',f=>{f.runs.total_count++}],['duplicate run ids',f=>{f.runs.workflow_runs.push(f.source);f.runs.total_count++}],
 ['synthetic lineage reversal',f=>{f.data['git/commits/'+sha('c')].parents.reverse()}],
 ['trigger removed by rename',f=>{f.files[0]={filename:'new.txt',previous_filename:'.github/workflows/install-mid.yml',status:'renamed'};f.runs.workflow_runs.pop();f.runs.total_count=1}],
 ['truncated paths',f=>{f.pr.changed_files=2}],['foreign repository',f=>{f.pr.head={...f.pr.head,repo:{id:99,full_name:'foreign/MID'}}}],
])test('no privileged admission on '+name,async()=>{
 const f=fixture();mutate(f);let r;
 try{r=await collectPublisherGateFanin(f)}catch(e){assert.match(e.message,/MID_PUBLISHER_FANIN/);return}
 assert.equal(r.eligible,false);
});
test('complete paginated path inventory is checked twice',async()=>{
 const f=fixture();f.pr.changed_files=101;
 f.data['pulls/42/files?per_page=100&page=1']=Array.from({length:100},(_,i)=>({filename:'src/a'+i,status:'modified'}));
 f.data['pulls/42/files?per_page=100&page=2']=[f.files[0]];
 assert.equal((await collectPublisherGateFanin(f)).eligible,true);
 assert.equal(f.calls.filter(x=>x.endsWith('page=2')).length,2);
});
test('changed native run or file inventory during readback remains HOLD',async()=>{
 for(const mutate of [f=>f.ab.run_attempt++,f=>f.files[0].sha=sha('f'),f=>f.pr.id++]){
  const f=fixture();let observations=0;const get=async p=>{if(p==='pulls/42'&&++observations===2)mutate(f);return f.get(p)};
  assert.equal((await collectPublisherGateFanin({...f,get})).eligible,false);
 }
});
test('unrelated unit completion cannot strand successful gates, but new membership or attempt still HOLDs',async()=>{
 for(const change of ['completion','membership','attempt']){
  const f=fixture(),unit={id:250,run_number:30,run_attempt:1,event:'pull_request',workflow_id:999,path:'.github/workflows/unit-coverage.yml',head_sha:f.source.head_sha,status:'in_progress',conclusion:null};
  f.runs.workflow_runs.push(unit);f.runs.total_count++;
  let observations=0;const get=async p=>{if(p==='pulls/42'&&++observations===2){
   if(change==='completion'){unit.status='completed';unit.conclusion='success'}
   if(change==='attempt')unit.run_attempt++;
   if(change==='membership'){f.runs.workflow_runs.push({...unit,id:251,run_number:31});f.runs.total_count++}
  }return f.get(p)};
  assert.equal((await collectPublisherGateFanin({...f,get})).eligible,change==='completion',change);
 }
});
for(const kind of ['source','ab'])test('merged PR '+kind+' preserves only original Source observation lane',async()=>{
 const f=fixture(kind);f.pr.state='closed';f.pr.merged=true;
 const r=await collectPublisherGateFanin(f);
 assert.equal(r.eligible,kind==='source');assert.equal(f.calls.length,4);
 if(kind==='source')assert.equal(r.state,'EXISTING_MERGED_SOURCE_OBSERVATION');
});
test('invalid wake stops before API reads',async()=>{
 for(const change of [f=>f.event.action='requested',f=>f.event.repository={id:1},f=>f.event.workflow_run.workflow_id=1,f=>f.event.workflow_run.event='workflow_dispatch',f=>f.event.workflow_run.pull_requests=[],f=>f.event.workflow_run.head_branch='codex/x\ninjected=true']){
  const f=fixture();change(f);await assert.rejects(collectPublisherGateFanin(f),/WAKE/);assert.equal(f.calls.length,0);
 }
});
test('native read-only host binds immutable checkout and original publisher before GET-only collector',async()=>{
 const f=fixture('ab'),env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repo.full_name,GITHUB_REPOSITORY_ID:String(repo.id),GITHUB_EVENT_NAME:'workflow_run',GITHUB_JOB:'merge_package_dispatch',GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_WORKFLOW_REF:repo.full_name+'/.github/workflows/agent-source-release.yml@refs/heads/main',GITHUB_SHA:f.workflowSha,GITHUB_WORKFLOW_SHA:f.workflowSha,GITHUB_RUN_ID:'300',GITHUB_RUN_ATTEMPT:'1',GITHUB_EVENT_PATH:'/native/event.json',GH_TOKEN:'read-only-test-token'};
 f.data['actions/runs/300']={id:300,run_attempt:1,workflow_id:358777143,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:f.workflowSha,head_branch:'main',status:'in_progress',repository:repo,head_repository:repo};
 const commands=[],invoke=(cmd,args)=>{commands.push([cmd,...args]);if(cmd==='git')return f.workflowSha+'\n';assert.deepEqual(args.slice(0,3),['api','--method','GET']);return JSON.stringify(f.data[args[3].slice(('repos/'+repo.full_name+'/').length)])};
 assert.equal((await runPublisherGateFanin(env,{invoke,load:()=>JSON.stringify(f.event)})).sourceRunId,100);
 assert.ok(commands.every(c=>c[0]==='git'||c[2]==='--method'&&c[3]==='GET'));
 let called=false;await assert.rejects(runPublisherGateFanin({...env,GITHUB_WORKFLOW_SHA:sha('f')},{invoke:()=>{called=true}}),/HOST/);assert.equal(called,false);
});
test('shipped workflow uses protected checkout, read-only rendezvous before App minting, selected Source ids and unchanged final fences',()=>{
 const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8'),workflow=read('.github/workflows/agent-source-release.yml');
 assert.equal(workflow,read('ci/github/workflows/agent-source-release.yml'));
 const preflight=workflow.indexOf('run: node tools/ci/publisher-gate-fanin.mjs'),token=workflow.indexOf('uses: actions/create-github-app-token@'),claim=workflow.indexOf('node tools/ci/mid-source-claim.mjs'),merge=workflow.indexOf('gh api --method PUT ');
 assert.ok(preflight>0&&token>preflight&&claim>token&&merge>claim);
 assert.match(workflow.slice(0,preflight),/ref: \$\{\{ github.workflow_sha \}\}/);
 assert.match(workflow.slice(workflow.indexOf('      - name: MID Release Bot Token'),token),/if: steps.wakeup.outputs.ready == 'true'/);
 assert.match(workflow,/SOURCE_RUN_ID: \$\{\{ steps.wakeup.outputs.source_run_id \}\}/);
 assert.doesNotMatch(workflow,/SOURCE_RUN_ID: \$\{\{ github.event.workflow_run.id \}\}/);
 assert.match(workflow,/group: mid-agent-source-release/);assert.match(workflow,/queue: max/);assert.match(workflow,/cancel-in-progress: false/);
 assert.equal((workflow.match(/gh api --method PUT /g)||[]).length,1);
});
test('ECMWF live canary is scoped to its two workflow mirrors and scientific inputs',()=>{
 const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8'),workflow=read('.github/workflows/mid-ecmwf-ifs-0p1-readonly.yml');
 assert.equal(workflow,read('ci/github/workflows/mid-ecmwf-ifs-0p1-readonly.yml'));
 const paths=workflow.split('    paths:\n')[1].split('\npermissions:')[0].trim().split('\n').map(l=>l.trim().replace(/^- '/,'').replace(/'$/,''));
 assert.deepEqual(paths,['.github/workflows/mid-ecmwf-ifs-0p1-readonly.yml','ci/github/workflows/mid-ecmwf-ifs-0p1-readonly.yml','tools/ecmwf/**']);
 assert.match(workflow,/python tools\/ecmwf\/native_ifs_0p1_preflight.py/);assert.match(workflow,/contents: read/);
});
// claude/* is admitted only while a live repository ruleset restricts who can
// create, move, rewrite or delete its branches. Merging this code alone must
// never open a release path for an unprotected branch namespace.
const claudeBranch='claude/v0.9.85.609-release-workflow-lean',rulesPath='rules/branches/'+encodeURIComponent(claudeBranch);
const zoneRules=()=>['creation','update','deletion','non_fast_forward'].map(type=>({type,ruleset_source_type:'Repository',ruleset_source:'MeteoMartini/MID',ruleset_id:7}));
function claudeFixture(kind='source'){
 const f=fixture(kind),rows=[f.source,f.ab,f.event.workflow_run];
 for(const row of rows){row.head_branch=claudeBranch;for(const pull of row.pull_requests)pull.head.ref=claudeBranch}
 f.pr.head.ref=claudeBranch;f.data[rulesPath]=zoneRules();
 return f;
}
for(const kind of ['source','ab'])test('protected claude zone uses the same '+kind+' admission without extra authority',async()=>{
 const f=claudeFixture(kind),r=await collectPublisherGateFanin(f);
 assert.equal(r.state,'GATES_READY_EXISTING_GUARDS_REQUIRED');assert.equal(r.eligible,true);assert.equal(r.branch,claudeBranch);
 for(const field of ['claimAuthorized','mergeAuthorized','releaseAuthorized'])assert.equal(r[field],false);
 assert.equal(f.calls.filter(p=>p===rulesPath).length,2);
});
for(const [name,mutate] of [
 ['no ruleset',f=>{f.data[rulesPath]=[]}],
 ...['creation','update','deletion','non_fast_forward'].map(type=>['missing '+type,f=>{f.data[rulesPath]=zoneRules().filter(r=>r.type!==type)}]),
 ['foreign ruleset source',f=>{f.data[rulesPath].forEach(r=>{r.ruleset_source='other/repo'})}],
 ['malformed response',f=>{f.data[rulesPath]={message:'unexpected'}}]
])test('claude zone holds before any write token: '+name,async()=>{
 const f=claudeFixture();mutate(f);const r=await collectPublisherGateFanin(f);
 assert.equal(r.state,'HOLD_ZONE_UNPROTECTED');assert.equal(r.eligible,false);
 assert.match(formatPublisherGateFaninSummary(r),/`HOLD_ZONE_UNPROTECTED`/);
});
test('claude zone protection removed between observations is never admitted',async()=>{
 const f=claudeFixture();let reads=0;const get=f.get;
 f.get=async p=>p===rulesPath&&++reads===2?[]:get(p);
 assert.equal((await collectPublisherGateFanin(f)).state,'HOLD_READBACK_DRIFT');
});
test('unreadable claude zone protection fails closed',async()=>{
 const f=claudeFixture();delete f.data[rulesPath];
 await assert.rejects(collectPublisherGateFanin(f),/UNEXPECTED_GET/);
});
test('existing chatgpt and codex admission performs no additional ruleset read',async()=>{
 const f=fixture();await collectPublisherGateFanin(f);assert.ok(f.calls.every(p=>!p.startsWith('rules/')));
});
test('an already merged claude release is only observed to completion, even after the zone is closed',async()=>{
 const f=claudeFixture();f.data[rulesPath]=[];f.pr.state='closed';f.pr.merged=true;f.pr.merge_commit_sha='d'.repeat(40);
 const r=await collectPublisherGateFanin(f);
 assert.equal(r.state,'EXISTING_MERGED_SOURCE_OBSERVATION');
 for(const field of ['claimAuthorized','mergeAuthorized','releaseAuthorized'])assert.equal(r[field],false);
 assert.ok(!f.calls.includes(rulesPath));
});
