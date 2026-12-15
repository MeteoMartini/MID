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
