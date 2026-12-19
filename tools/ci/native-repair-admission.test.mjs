import './native-inventory-recovery.test.mjs';
import {createHash} from 'node:crypto';
import '../recovery/signer-616-observe.test.mjs';
import './worker-counterrelease-admission.test.mjs';
// Preserve the existing native workflow entry point while executing the new incident countertests.
import './native-counterrelease-admission.test.mjs';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {qualifyNativeRepair,incident as i,originalJobs,verifyQualificationWorkflow} from './native-repair-admission.mjs';
const head='a'.repeat(40),synthetic='b'.repeat(40),own={id:1305110795,full_name:'MeteoMartini/MID'};
function fixture(){const data={
 'branches/main':{name:'main',protected:true,commit:{sha:i.main}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:i.stable}},
 ['pulls/'+i.pr]:{number:i.pr,state:'open',merged:false,head:{sha:head,repo:own},base:{ref:'main',sha:i.main,repo:own},merge_commit_sha:synthetic,changed_files:18},
 ['git/commits/'+i.main]:{sha:i.main,tree:{sha:i.tree},parents:[{sha:i.stable}]},
 ['git/commits/'+synthetic]:{sha:synthetic,parents:[{sha:i.main},{sha:head}]},
 ['actions/runs/'+i.run]:{id:i.run,path:'.github/workflows/install-mid.yml',head_sha:i.main,head_branch:'main',event:'workflow_dispatch',run_attempt:1,status:'completed',conclusion:'failure',repository:own,head_repository:own},
 ['actions/runs/'+i.run+'/attempts/1/jobs?per_page=100']:{total_count:23,jobs:originalJobs.map(j=>({...j,run_id:i.run,run_attempt:1,head_sha:i.main,status:'completed',steps:[]}))},
 'git/ref/tags/mid-cd-claims/installer-dispatch/f03171ec30f565ed5c4fe0dc40e45c4f1ba703bf5bd05b14925b605e55d49572':{ref:'refs/tags/mid-cd-claims/installer-dispatch/f03171ec30f565ed5c4fe0dc40e45c4f1ba703bf5bd05b14925b605e55d49572',object:{type:'commit',sha:i.claim}},
 ['pulls/'+i.pr+'/files?per_page=100']:[['scripts/test-release-train-plan-0985376.mjs','b6d44ab8f6921c18acfa2392c1b22ce7995fa2a2'],['tools/ci/installer-build-inputs.test.mjs','56d333f2253f286ff27c8f5d4574756ae01ddd75'],...['docs/releases/MID_RELEASE_TRAIN_PREPARATION.md','tools/ci/premerge-ab-admission.mjs','tools/ci/premerge-ab-admission.test.mjs','tools/ci/native-recovery-authority.mjs', 'tools/ci/native-recovery-authority.test.mjs', 'tools/ci/git-native-shadow/release-identity-v2.mjs', 'tools/ci/native-installer-dispatch.mjs','tools/ci/mid-installer-dispatch.mjs', 'tools/ci/native-installer-observation.mjs', 'tools/ci/protected-source-attestation.mjs', 'tools/ci/protected-build-ab.mjs', 'scripts/test-build-parity-0985377.mjs','tools/ci/native-repair-admission.mjs','tools/ci/native-repair-admission.test.mjs','ci/github/workflows/build-parity-qualification.yml','.github/workflows/build-parity-qualification.yml'].map(p=>[p,'c'.repeat(40)])].map(([filename,sha])=>({filename,sha,status:'modified'}))};
 let reads=0;return {data,options:{head,synthetic,prNumber:i.pr,event:'pull_request',get:async p=>{reads++;assert.ok(Object.hasOwn(data,p),'unmodelled GET');return structuredClone(data[p]);}},count:()=>reads};}
test('exact native incident admits qualification only, twice observes every original fact',async()=>{const f=fixture(),r=await qualifyNativeRepair(f.options);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),18);});
for(const [name,change] of [
 ['main drift',d=>d['branches/main'].commit.sha=head],['stable drift',d=>d['branches/mid-stable'].commit.sha=head],['unprotected base',d=>d['branches/main'].protected=false],
 ['foreign PR',d=>d['pulls/'+i.pr].head.repo={id:7}],['wrong head',d=>d['pulls/'+i.pr].head.sha=synthetic],['merged candidate',d=>d['pulls/'+i.pr].merged=true],
 ['wrong parent',d=>d['git/commits/'+i.main].parents[0].sha=head],['wrong tree',d=>d['git/commits/'+i.main].tree.sha=head],
 ['retried predecessor',d=>d['actions/runs/'+i.run].run_attempt=2],['pending predecessor',d=>d['actions/runs/'+i.run].status='in_progress'],
 ['foreign predecessor',d=>d['actions/runs/'+i.run].repository={id:7}],
 ['claim reset',d=>d['git/ref/tags/mid-cd-claims/installer-dispatch/f03171ec30f565ed5c4fe0dc40e45c4f1ba703bf5bd05b14925b605e55d49572'].object.sha=head],
 ['partial jobs',d=>d['actions/runs/'+i.run+'/attempts/1/jobs?per_page=100'].jobs.pop()],
 ['deployment started',d=>d['actions/runs/'+i.run+'/attempts/1/jobs?per_page=100'].jobs.find(j=>j.name.startsWith('MID auf GitHub Pages')).steps=[{name:'started'}]],
 ['foreign job attempt',d=>d['actions/runs/'+i.run+'/attempts/1/jobs?per_page=100'].jobs[0].run_attempt=2],
 ['signer failed',d=>d['actions/runs/'+i.run+'/attempts/1/jobs?per_page=100'].jobs.find(j=>j.name.includes('signieren')).conclusion='failure'],
 ['unexpected source path',d=>d['pulls/'+i.pr+'/files?per_page=100'][2].filename='src/App.tsx'],
 ['different fixture fix',d=>d['pulls/'+i.pr+'/files?per_page=100'][0].sha=head],
 ['rename source hidden',d=>d['pulls/'+i.pr+'/files?per_page=100'][0].previous_filename='src/App.tsx'],
 ['wrong synthetic base',d=>d['git/commits/'+synthetic].parents[0].sha=head],
])test('rejects '+name,async()=>{const f=fixture();change(f.data);await assert.rejects(qualifyNativeRepair(f.options),/MID_NATIVE_REPAIR_/);});
test('rejects semantic branch drift on the final readback',async()=>{const f=fixture(),get=f.options.get;let reads=0;f.options.get=async p=>{if(p==='pulls/'+i.pr&&++reads===2)f.data[p].head.ref='chatgpt/renamed';return get(p);};await assert.rejects(qualifyNativeRepair(f.options),/MID_NATIVE_REPAIR_DRIFT/);});
test('volatile PR status metadata cannot spuriously invalidate identical pinned facts',async()=>{const f=fixture(),get=f.options.get;let reads=0;f.options.get=async p=>{if(p==='pulls/'+i.pr&&++reads===2){f.data[p].updated_at='2026-12-12T13:00:00Z';f.data[p].mergeable_state='clean';}return get(p);};assert.equal((await qualifyNativeRepair(f.options)).qualificationOnly,true);});
test('rejects manual dispatch and wrong candidate number before any reads',async()=>{for(const patch of [{event:'workflow_dispatch'},{prNumber:1164},{head:'bad'}]){const f=fixture();await assert.rejects(qualifyNativeRepair({...f.options,...patch}));assert.equal(f.count(),0);}});

test('execution jobs from independent_build onward remain byte-identical; mirrors match',()=>{
 const a=readFileSync('ci/github/workflows/build-parity-qualification.yml','utf8'),b=readFileSync('.github/workflows/build-parity-qualification.yml','utf8');
 assert.equal(verifyQualificationWorkflow(a,b),true);
 assert.throws(()=>verifyQualificationWorkflow(a,b+'x'),/WORKFLOW_MIRRORS/);
 const weakened=a.replace('  independent_build:','  independent_build:\n    if: false');
 assert.throws(()=>verifyQualificationWorkflow(weakened,weakened),/WORKFLOW_GATES/);
});

test('second counterrelease context remains exact and does not admit arbitrary later PRs',async()=>{let reads=0;await assert.rejects(qualifyNativeRepair({get:async()=>{reads++;},head:'a'.repeat(40),synthetic:'b'.repeat(40),prNumber:1171,event:'pull_request'}));assert.equal(reads,0);});

import {nativeAdmissionError} from './native-repair-admission.mjs';
test('counterrelease CLI errors preserve typed codes and redact fallback details in their own namespace',()=>{assert.equal(nativeAdmissionError(new Error('private command or token'),1170),'MID_NATIVE_COUNTERRELEASE_UNVERIFIED');assert.equal(nativeAdmissionError(new Error('private command or token'),1165),'MID_NATIVE_REPAIR_UNVERIFIED');assert.equal(nativeAdmissionError(new Error('MID_NATIVE_COUNTERRELEASE_FAILED_BOT'),1170),'MID_NATIVE_COUNTERRELEASE_FAILED_BOT');assert.equal(nativeAdmissionError(new Error('MID_NATIVE_REPAIR_CONTEXT'),1165),'MID_NATIVE_REPAIR_CONTEXT');});

import {targetCaptureIncident as tci,targetCapturePaths,qualifyTargetCaptureRecovery} from './target-capture-recovery.mjs';
function targetCaptureFixture(){
 const repo={id:1305110795,full_name:'MeteoMartini/MID'},head='a'.repeat(40),tree='b'.repeat(40),synthetic='c'.repeat(40),rootSha='d'.repeat(40);
 const content=(value,path)=>{const bytes=Buffer.from(JSON.stringify(value));return {type:'file',path,sha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),size:bytes.length,encoding:'base64',content:bytes.toString('base64')};};
 const pin={schema:'mid.worker-recovery-candidate.v1',pr:tci.pr,headSha:head,treeSha:tree,baseSha:tci.main,stableSha:tci.stable,files:targetCapturePaths.map(path=>({path,sha:'e'.repeat(40)}))};
 const nativeRun=(id,path,sha,event,conclusion)=>({id,path,head_sha:sha,head_branch:event==='pull_request'?'chatgpt/v0.9.85.622-map-native-resize':'main',event,conclusion,status:'completed',run_attempt:1,repository:repo,head_repository:repo});
 const steps=[['Gemeinsame MID-Build-Eingaben laden','success'],['Kanonische Installer-Eingaben vor dem Build erfassen','failure'],['Unveränderliche Eingabeaufzeichnung übertragen','skipped'],['Produktionsbuild und Worker-Syntax verifizieren','skipped'],['Echte Installer-Buildbytes versiegeln','skipped']].map(([name,conclusion],n)=>({name,conclusion,number:n+1,status:'completed'}));
 const jobs=[{id:154134332853,name:'Release-ZIP prüfen und immutable Snapshot vorbereiten',conclusion:'success',steps:[]},{id:tci.core,name:'Release-Core, Build, Audit und iOS prüfen',conclusion:'failure',steps},...Array.from({length:13},(_,n)=>({id:9000+n,name:'Unexecuted frozen downstream '+n,conclusion:'skipped',steps:[]}))].map(j=>({...j,status:'completed',run_id:tci.installer,run_attempt:1,head_sha:tci.main}));
 const data={
  'branches/main':{name:'main',protected:true,commit:{sha:tci.main}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:tci.stable}},
  ['pulls/'+tci.pr]:{number:tci.pr,state:'open',merged:false,draft:true,head:{sha:head,ref:tci.branch,repo},base:{sha:tci.main,ref:'main',repo},merge_commit_sha:synthetic,commits:1,changed_files:targetCapturePaths.length},
  ['git/commits/'+head]:{sha:head,tree:{sha:tree},parents:[{sha:tci.main}]},['git/commits/'+synthetic]:{sha:synthetic,tree:{sha:tree},parents:[{sha:tci.main},{sha:head}]},
  ['git/commits/'+tci.main]:{sha:tci.main,tree:{sha:tci.tree},parents:[{sha:tci.stable}]},
  ['pulls/'+tci.originalPr]:{number:tci.originalPr,merged:true,merge_commit_sha:tci.main,head:{sha:tci.originalHead,repo},base:{sha:tci.stable,repo},merged_by:{id:333327823}},
  ['pulls/'+tci.pr+'/files?per_page=100']:pin.files.map(f=>({filename:f.path,status:'modified',sha:f.sha})),
  ['compare/'+tci.main+'...'+head+'?per_page=100&page=1']:{status:'ahead',base_commit:{sha:tci.main},merge_base_commit:{sha:tci.main},behind_by:0,ahead_by:1,total_commits:1,commits:[{sha:head,parents:[{sha:tci.main}]}],files:pin.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))},
  ['actions/runs/'+tci.installer]:nativeRun(tci.installer,'.github/workflows/install-mid.yml',tci.main,'workflow_dispatch','failure'),
  ['actions/runs/'+tci.installer+'/attempts/1/jobs?per_page=100']:{total_count:15,jobs},
  ['actions/runs/'+tci.publisher]:nativeRun(tci.publisher,'.github/workflows/agent-source-release.yml',tci.stable,'workflow_run','success'),
  ['actions/runs/'+tci.source]:nativeRun(tci.source,'.github/workflows/chatgpt-pr-gate.yml',tci.originalHead,'pull_request','success'),
  ['branches/'+tci.rootBranch]:{name:tci.rootBranch,protected:true,commit:{sha:rootSha}},
  'rulesets/28641040':{id:28641040,name:'MID Protected Recovery Root',target:'branch',source:repo.full_name,source_type:'Repository',enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/heads/'+tci.rootBranch]}},rules:[{type:'update'},{type:'deletion'},{type:'non_fast_forward'}],bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]},
  ['contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha]:content({targetCapture622:pin},'tools/recovery/worker-candidate-pins.json'),
  ['contents/MID_RELEASE_TARGET.json?ref='+head]:content({fromVersion:tci.baseVersion,toVersion:tci.version,requireSourceOfTruth:true},'MID_RELEASE_TARGET.json')
 };
 const claims=[['refs/tags/mid-cd-claims/v0.9.85.621/694eebef56f84c012e0d941591e6fcebd44734a07f8adf2527ca78536dd81352','bd71725c63975eabcc583319c0948cec07ffa367',tci.stable,'17f3393c814df3dff2b0bd9beeebf8525fa073f0'],['refs/tags/mid-cd-claims/installer-dispatch/1b3a8eabc83d60fc6942f313631307e05958a4c8a08185a38f4ed60f4704eb38','8ea0f59900e8ce8febccb0ac8744ed7b0007b9fb',tci.main,'83befaf430209eea8a16aeda105287fc3956d891']];
 for(const [ref,commit,parent,blob] of claims){data['git/ref/'+ref.slice(5)]={ref,object:{type:'commit',sha:commit}};data['commits/'+commit]={sha:commit,parents:[{sha:parent}],author:{id:333327823,type:'Bot',login:'mid-release-bot-meteomartini[bot]'},commit:{verification:{verified:true,reason:'valid'}},files:[{filename:'.mid/cd-claim.json',sha:blob}]};}
 let reads=0;return {data,pin,content,head,tree,synthetic,rootSha,steps,jobs,claims,options:{get:async p=>{reads++;assert.ok(Object.hasOwn(data,p),'unmodelled GET '+p);return structuredClone(data[p]);},head,synthetic,prNumber:tci.pr,event:'pull_request'},count:()=>reads};
}
test('exact .622 target-shape incident has read-only owner-pinned admission; every boundary is fresh',async()=>{const f=targetCaptureFixture(),r=await qualifyTargetCaptureRecovery(f.options);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);assert.equal(f.count(),42);});
for(const [name,change]of [
 ['main drift',f=>f.data['branches/main'].commit.sha=f.head],['unprotected stable',f=>f.data['branches/mid-stable'].protected=false],
 ['foreign candidate',f=>f.data['pulls/'+tci.pr].head.repo={id:7,full_name:'foreign/MID'}],['wrong branch',f=>f.data['pulls/'+tci.pr].head.ref='codex/unrelated'],
 ['wrong synthetic parent',f=>f.data['git/commits/'+f.synthetic].parents[0].sha=f.head],['changed synthetic tree',f=>f.data['git/commits/'+f.synthetic].tree.sha=f.head],
 ['old unreviewed root',f=>f.data['branches/'+tci.rootBranch].commit.sha=tci.previousRoot],['disabled root policy',f=>f.data['rulesets/28641040'].enforcement='disabled'],['App root bypass',f=>f.data['rulesets/28641040'].bypass_actors.push({actor_id:5059236,actor_type:'Integration',bypass_mode:'always'})],
 ['pin hash mismatch',f=>f.data['contents/tools/recovery/worker-candidate-pins.json?ref='+f.rootSha].sha=f.head],['foreign pin head',f=>{f.pin.headSha=f.tree;f.data['contents/tools/recovery/worker-candidate-pins.json?ref='+f.rootSha]=f.content({targetCapture622:f.pin},'tools/recovery/worker-candidate-pins.json');}],
 ['missing source path',f=>f.data['pulls/'+tci.pr+'/files?per_page=100'].pop()],['renamed source',f=>f.data['pulls/'+tci.pr+'/files?per_page=100'][0].previous_filename='other'],['wrong source blob',f=>f.data['pulls/'+tci.pr+'/files?per_page=100'][0].sha=f.head],
 ['original failed producer retried',f=>f.data['actions/runs/'+tci.installer].run_attempt=2],['successful old installer',f=>f.data['actions/runs/'+tci.installer].conclusion='success'],['foreign original publisher',f=>f.data['actions/runs/'+tci.publisher].repository={id:7}],
 ['foreign ancestry',f=>f.data['compare/'+tci.main+'...'+f.head+'?per_page=100&page=1'].merge_base_commit.sha=f.head],['nonlinear candidate',f=>f.data['compare/'+tci.main+'...'+f.head+'?per_page=100&page=1'].commits[0].parents.push({sha:f.tree})],['multiple failing core steps',f=>f.steps[0].conclusion='failure'],
 ['capture passed',f=>f.steps[1].conclusion='success'],['build started',f=>f.steps[3].conclusion='success'],['downstream deployed',f=>f.jobs[2].conclusion='success'],['downstream partial execution',f=>f.jobs[2].steps=[{name:'deployment',conclusion:'skipped'}]],['incomplete inventory',f=>f.data['actions/runs/'+tci.installer+'/attempts/1/jobs?per_page=100'].total_count=14],
 ['original source claim moved',f=>f.data['git/ref/'+f.claims[0][0].slice(5)].object.sha=f.head],['unsigned old dispatch',f=>f.data['commits/'+f.claims[1][1]].commit.verification.verified=false],
 ['malformed candidate target',f=>f.data['contents/MID_RELEASE_TARGET.json?ref='+f.head]=f.content({schema:1,fromVersion:tci.baseVersion,toVersion:tci.version,requireSourceOfTruth:true},'MID_RELEASE_TARGET.json')]
])test('.622 recovery rejects '+name,async()=>{const f=targetCaptureFixture();change(f);await assert.rejects(qualifyTargetCaptureRecovery(f.options),/MID_NATIVE_TARGET_CAPTURE_/);});
test('.622 observation rejects final mutable ref drift and any manual/foreign-context invocation',async()=>{const f=targetCaptureFixture(),get=f.options.get;let calls=0;f.options.get=p=>{if(p==='branches/main'&&++calls===2)f.data[p].commit.sha=f.head;return get(p);};await assert.rejects(qualifyTargetCaptureRecovery(f.options),/DRIFT|REFS/);for(const patch of [{prNumber:1224},{event:'workflow_dispatch'},{head:'bad'}]){const x=targetCaptureFixture();await assert.rejects(qualifyTargetCaptureRecovery({...x.options,...patch}));assert.equal(x.count(),0);}});

test('inventory admission diagnostic preserves its safe exact failure family',()=>{
 assert.equal(nativeAdmissionError(Error('MID_NATIVE_INVENTORY_ROOT_POLICY'),1231),'MID_NATIVE_INVENTORY_ROOT_POLICY');
 assert.equal(nativeAdmissionError(Error('MID_NATIVE_INVENTORY_OWNER_PIN'),1231),'MID_NATIVE_INVENTORY_OWNER_PIN');
 assert.equal(nativeAdmissionError(Error('secret https://private.invalid token'),1231),'MID_NATIVE_REPAIR_UNVERIFIED');
});
