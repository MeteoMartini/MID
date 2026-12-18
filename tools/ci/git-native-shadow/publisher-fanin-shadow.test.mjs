import test from 'node:test';
import assert from 'node:assert/strict';
import {planPublisherWakeup,observePublisherWakeup} from './publisher-fanin-shadow.mjs';
import {AB_TRIGGER_PATHS,inspectABTriggerFiles} from '../protected-build-ab.mjs';
import {readFileSync} from 'node:fs';

function fixture() {
  const repo={id:1305110795,full_name:'MeteoMartini/MID'},head='e81270876c8b6970d1ba352bdbd70a3f6d0ccc63',base='a4f273073afe73dd12a0e28c589a86f2aea0417a',branch='chatgpt/v0.9.85.601-git-native-production-profile';
  const binding={number:1153,head:{sha:head,ref:branch,repo},base:{sha:base,ref:'main',repo}};
  const r={run_attempt:1,event:'pull_request',status:'completed',conclusion:'success',head_sha:head,head_branch:branch,repository:repo,head_repository:repo,pull_requests:[binding]};
  const s={...r,id:48712691710,run_number:100,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml'};
  const a={...r,id:48712691654,run_number:200,workflow_id:401926482,path:'.github/workflows/build-parity-qualification.yml'};
  const p={...binding,id:1200,state:'open',draft:false,merged:false,merge_commit_sha:'a60b40da6305dce177ef75f5c708720686cb85c9',changed_files:1};
  const files=[{filename:'.github/workflows/install-mid.yml',status:'modified',sha:'d'.repeat(40)}];
  return {wake:s,liveRun:s,inventory:{total_count:2,workflow_runs:[s,a]},pr:p,main:{name:'main',protected:true,commit:{sha:base}},stable:{name:'mid-stable',protected:true,commit:{sha:base}},synthetic:{sha:p.merge_commit_sha,tree:{sha:'c'.repeat(40)},parents:[{sha:base},{sha:head}]},workflowSha:base,files};
}

function testSelectors(){
  // Minimal fixture doubles; native originals remain mandatory in the host.
  return {inspectABTriggerFiles:(files,count)=>{if(files.length!==count)throw Error('count');return files.flatMap(f=>[f.filename,f.previous_filename]).filter(p=>p==='.github/workflows/install-mid.yml');},
    selectABRun:(rows)=>{const sorted=[...rows].sort((a,b)=>a.run_number-b.run_number),latest=sorted.at(-1);if(latest?.status!=='completed'||latest.conclusion!=='success'||sorted.slice(0,-1).some(r=>r.status!=='completed'||r.conclusion!=='cancelled'))throw Error('ab');return {latest};}};
}

function cases(){
  const withRows=(f,rows)=>{f.inventory={total_count:rows.length,workflow_runs:rows};return f;};
  const abWake=f=>{f.wake=f.liveRun=f.inventory.workflow_runs[1];return f;};
  const abState=(f,status,conclusion)=>withRows(f,[f.inventory.workflow_runs[0],{...f.inventory.workflow_runs[1],status,conclusion}]);
  const sourceState=(f,status,conclusion)=>withRows(abWake(f),[{...f.inventory.workflow_runs[0],status,conclusion},f.inventory.workflow_runs[1]]);
  return [
    ['both gates complete, Source wake uses actual Source id',f=>f,'PUBLISHER_WAKEUP_PRECHECK_ONLY'],
    ['both gates complete, A/B wake preserves Source id',abWake,'PUBLISHER_WAKEUP_PRECHECK_ONLY'],
    ['Source first, A/B active',f=>abState(f,'in_progress',null),'HOLD_AB_WAIT'],
    ['A/B first, Source active',f=>sourceState(f,'queued',null),'HOLD_SOURCE_WAIT'],
    ['required A/B absent',f=>withRows(f,[f.wake]),'HOLD_AB_MISSING'],
    ['A/B not applicable: Source only',f=>{f.files=[{filename:'src/a.ts',status:'modified'}];return withRows(f,[f.wake]);},'PUBLISHER_WAKEUP_PRECHECK_ONLY'],
    ['renamed trigger path still requires A/B',f=>{f.files=[{filename:'other.yml',previous_filename:'.github/workflows/install-mid.yml',status:'renamed'}];return withRows(f,[f.wake]);},'HOLD_AB_MISSING'],
    ['A/B failed',f=>abState(f,'completed','failure'),'HOLD_AB_NOT_SUCCESS'],
    ['Source failed',f=>sourceState(f,'completed','failure'),'HOLD_SOURCE_NOT_SUCCESS'],
    ['foreign wake repository',f=>({...f,wake:{...f.wake,head_repository:{id:99,full_name:'foreign'}}}),'HOLD_WAKE_IDENTITY'],
    ['wrong native Source event',f=>({...f,liveRun:{...f.liveRun,event:'workflow_dispatch'}}),'HOLD_WAKE_IDENTITY'],
    ['wake attempt changed',f=>({...f,liveRun:{...f.liveRun,run_attempt:2}}),'HOLD_WAKE_IDENTITY'],
    ['foreign Source base in A/B wake inventory',f=>{abWake(f);const s=JSON.parse(JSON.stringify(f.inventory.workflow_runs[0]));s.pull_requests[0].base.sha='a'.repeat(40);return withRows(f,[s,f.wake]);},'HOLD_UNVERIFIED'],
    ['A/B id/path mismatch',f=>withRows(f,[f.wake,{...f.inventory.workflow_runs[1],path:'.github/workflows/other.yml'}]),'HOLD_UNVERIFIED'],
    ['incomplete pagination',f=>({...f,inventory:{...f.inventory,total_count:3}}),'HOLD_INVENTORY'],
    ['duplicate native run ids',f=>withRows(f,[f.wake,f.wake]),'HOLD_INVENTORY'],
    ['newer Source queued blocks old wake',f=>withRows(f,[...f.inventory.workflow_runs,{...f.wake,id:f.wake.id+100,run_number:101,status:'queued',conclusion:null}]),'HOLD_STALE_WAKE'],
    ['older terminal cancelled A/B accepted under fixture selector double',f=>withRows(f,[...f.inventory.workflow_runs,{...f.inventory.workflow_runs[1],id:48712691000,run_number:199,status:'completed',conclusion:'cancelled'}]),'PUBLISHER_WAKEUP_PRECHECK_ONLY'],
    ['older failed A/B rejected under fixture selector double',f=>withRows(f,[...f.inventory.workflow_runs,{...f.inventory.workflow_runs[1],id:48712691000,run_number:199,status:'completed',conclusion:'failure'}]),'HOLD_UNVERIFIED'],
    ['current PR draft',f=>({...f,pr:{...f.pr,draft:true}}),'HOLD_DRAFT'],
    ['missing draft state',f=>({...f,pr:{...f.pr,draft:undefined}}),'HOLD_PR'],
    ['invalid PR remains invalid even when Draft',f=>({...f,pr:{...f.pr,id:0,draft:true}}),'HOLD_PR'],
    ['stable drift',f=>({...f,stable:{...f.stable,commit:{sha:'a'.repeat(40)}}}),'HOLD_REFS'],
    ['synthetic tree parents drift',f=>({...f,synthetic:{...f.synthetic,parents:[{sha:f.pr.head.sha},{sha:f.pr.base.sha}]}}),'HOLD_SYNTHETIC'],
    ['file inventory missing',f=>({...f,files:[]}),'HOLD_UNVERIFIED']
  ];
}

function checkCase(result,expected){
  if(result.state!==expected)throw Error('expected '+expected+' got '+result.state);
  for(const key of ['mergeAuthorized','claimAuthorized','writeAuthorized','releaseAuthorized','replayAuthorized','reuseAuthorized','signatureVerified'])if(result[key]!==false)throw Error(key);
  if(result.diagnosticOnly!==true)throw Error('diagnostic boundary');
  if(expected==='PUBLISHER_WAKEUP_PRECHECK_ONLY'&&result.sourceRunId!==48712691710)throw Error('wrong source association');
}

for(const [name,mutate,expected] of cases())test(name,()=>checkCase(planPublisherWakeup({...mutate(fixture()),...testSelectors()}),expected));
test('stable double read',async()=>{let reads=0;checkCase(await observePublisherWakeup({collect:async()=>{reads++;return fixture()},...testSelectors()}),'PUBLISHER_WAKEUP_PRECHECK_ONLY');assert.equal(reads,2);});
test('readback drift',async()=>{let reads=0;checkCase(await observePublisherWakeup({collect:async()=>{const f=fixture();if(++reads===2)f.files[0].sha='e'.repeat(40);return f},...testSelectors()}),'HOLD_READBACK_DRIFT');});

test('new native installer safety modules trigger original A/B qualification in both mirrors',()=>{
 const paths=['tools/ci/installer-signature-envelope.mjs','tools/ci/installer-signature-envelope.test.mjs','tools/ci/installer-payload-stage.mjs','tools/ci/installer-payload-stage.test.mjs'];
 const active=readFileSync(new URL('../../../.github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
 const mirror=readFileSync(new URL('../../../ci/github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
 assert.equal(active,mirror);
 const workflowPaths=active.split('\n').slice(active.split('\n').findIndex(l=>l.trim()==='paths:')+1).filter(l=>/^      - /.test(l)).map(l=>l.slice(8));
 for(const path of paths){assert.ok(workflowPaths.includes(path),path);assert.ok(AB_TRIGGER_PATHS.includes(path),path);assert.deepEqual(inspectABTriggerFiles([{filename:path,status:'modified'}],1),[path]);assert.deepEqual(inspectABTriggerFiles([{filename:'unrelated',previous_filename:path,status:'renamed'}],1),[path]);}
 assert.deepEqual(inspectABTriggerFiles([{filename:'src/unrelated.ts',status:'modified'}],1),[]);
});
test('fan-in refuses invalid inputs and selector drift without granting authority',async()=>{
 const c=()=>({...fixture(),...testSelectors()});
 checkCase(planPublisherWakeup({...c(),workflowSha:null}),'HOLD_INPUT');
 checkCase(planPublisherWakeup({...c(),selectABRun:rows=>({latest:{...rows.at(-1),id:rows.at(-1).id+1}})}),'HOLD_AB_SELECTION');
 checkCase(planPublisherWakeup({...c(),inspectABTriggerFiles:()=>['wrong',4]}),'HOLD_FILE_INVENTORY');
 checkCase(await observePublisherWakeup({collect:async()=>{throw Error('offline')},...testSelectors()}),'HOLD_READ_FAILED');
 for(const attempt of [0,-1,1.5,'1',NaN]){const f=c(),rows=f.inventory.workflow_runs.map(r=>({...r,run_attempt:attempt}));f.inventory={total_count:rows.length,workflow_runs:rows};f.wake=f.liveRun=rows[0];checkCase(planPublisherWakeup(f),'HOLD_WAKE_IDENTITY');}
 const f=c(),rows=f.inventory.workflow_runs.map(r=>({...r,run_attempt:21}));f.inventory={total_count:rows.length,workflow_runs:rows};f.wake=f.liveRun=rows[0];checkCase(planPublisherWakeup(f),'PUBLISHER_WAKEUP_PRECHECK_ONLY');
});


test('a current successful A/B wake cannot hide nonterminal older Source history',()=>{
 const f=fixture(),[s,a]=f.inventory.workflow_runs;
 const older={...s,id:s.id-1,run_number:s.run_number-1,status:'queued',conclusion:null};
 f.wake=f.liveRun=a;f.inventory={total_count:3,workflow_runs:[older,s,a]};
 checkCase(planPublisherWakeup({...f,...testSelectors()}),'HOLD_SOURCE_HISTORY');
});

test('double-read binds branch and embedded PR/repository identities',async()=>{
 for(const mutation of [
  f=>{const branch='chatgpt/renamed-candidate';f.pr.head.ref=branch;for(const r of f.inventory.workflow_runs){r.head_branch=branch;r.pull_requests[0].head.ref=branch;}},
  f=>{for(const r of f.inventory.workflow_runs)r.pull_requests[0].head.repo={id:1305110795,full_name:'changed/metadata'};},
 ]){
  let reads=0;const collect=async()=>{const f=structuredClone(fixture());if(++reads===2)mutation(f);return f;};
  checkCase(await observePublisherWakeup({collect,...testSelectors()}),'HOLD_READBACK_DRIFT');assert.equal(reads,2);
 }
});
