import test from 'node:test';
import assert from 'node:assert/strict';
import {validateSourceGateEvidence,inspectSourceGate} from '../tools/ci/source-gate-evidence.mjs';

const a='a'.repeat(40),b='b'.repeat(40);
const names=[
  'Source-Kern vollständig prüfen',
  ...[1,2,3,4].map(i=>'Core-Regression · core-'+i+'/4'),
  'Heavy-Regression · heavy-browser-state ·',
  'Heavy-Regression · heavy-native-map ·',
  'Heavy-Regression · heavy-mountain-visual ·',
  ...[1,2,3].map(i=>'Heavy-Regression · heavy-unified-map · '+i+'/3'),
  'Agent-Quellstand vollständig prüfen',
];
const fixtures=()=>{
  const expected={repository:'MeteoMartini/MID',prNumber:525,runId:1234567,headSha:b};
  const pr={number:525,state:'open',draft:false,head:{sha:b,repo:{full_name:expected.repository}},
    base:{ref:'main',sha:a}};
  const run={id:1234567,name:'MID-Agent-Quellstand prüfen',
    path:'.github/workflows/chatgpt-pr-gate.yml',repository:{full_name:expected.repository},
    head_sha:b,event:'pull_request',status:'completed',conclusion:'success',run_attempt:1};
  const jobs=names.map((name,i)=>({id:i+1,run_id:1234567,run_attempt:1,head_sha:b,name,status:'completed',conclusion:'success'}));
  return {expected,mainSha:a,stableSha:a,pr,run,jobs};
};
const check=data=>validateSourceGateEvidence(data);
test('independent full matrix gate succeeds only for an exact source/PR/run lineage',()=>{
 const v=check(fixtures());
 assert.equal(v.eligibleForFurtherEvidenceReview,true);
 assert.equal(v.requiredJobs,12);
 assert.equal(v.validatedJobs,12);
 assert.match(v.warning,/NOT a security attestation/);
});
test('PR is required to be active, from same repository, same base SHA, non-draft',()=>{
 for(const patch of [{draft:true},{state:'closed'},{base:{ref:'develop',sha:a}},
   {base:{ref:'main',sha:b}},{head:{sha:a,repo:{full_name:'MeteoMartini/MID'}}},
   {head:{sha:b,repo:{full_name:'foreign/repo'}}}]) {
   const f=fixtures();Object.assign(f.pr,patch);
   assert.equal(check(f).eligibleForFurtherEvidenceReview,false,JSON.stringify(patch));
 }
});
test('Source gate identity, path, head, event, run ID and final conclusion must match',()=>{
 for(const patch of [{id:99},{path:'.github/workflows/dummy.yml'},{head_sha:a},
  {event:'workflow_dispatch'},{status:'in_progress'},{conclusion:'skipped'},
  {conclusion:'failure'},{run_attempt:0},{repository:{full_name:'foreign/MID'}}]) {
   const f=fixtures();Object.assign(f.run,patch);
   assert.equal(check(f).eligibleForFurtherEvidenceReview,false,JSON.stringify(patch));
 }
});
test('Missing, skipped, failing, incomplete and duplicated mandatory shards all block',()=>{
 const transforms=[
  f=>f.jobs.pop(),
  f=>f.jobs[2].conclusion='skipped',
  f=>f.jobs[2].conclusion='failure',
  f=>f.jobs[2].status='in_progress',
  f=>f.jobs[2].run_id=12,
  f=>f.jobs[2].run_attempt=2,
  f=>f.jobs[2].head_sha=a,
  f=>f.jobs[2].id=f.jobs[1].id,
  f=>delete f.jobs[2].id,
  f=>f.jobs[2].name=f.jobs[1].name,
  f=>f.jobs.push({name:'Unknown success',run_id:f.expected.runId,status:'completed',conclusion:'success'}),
 ];
 for(const transform of transforms) {
  const f=fixtures();transform(f);
  assert.equal(check(f).eligibleForFurtherEvidenceReview,false);
 }
});
test('Skipped OPTIONAL jobs permitted; failed optional must block',()=>{
 const f=fixtures();
 f.jobs.push({id:100,run_attempt:1,head_sha:b,name:'Extremwetterpolygone · echte Browserpixel',run_id:f.expected.runId,
  status:'completed',conclusion:'skipped'});
 assert.equal(check(f).eligibleForFurtherEvidenceReview,true);
 f.jobs.at(-1).conclusion='failure';
 assert.equal(check(f).eligibleForFurtherEvidenceReview,false);
});
test('Main/Stable divergence and invalid evidence inputs fail closed',()=>{
 const f=fixtures();f.stableSha=b;assert.equal(check(f).eligibleForFurtherEvidenceReview,false);
 assert.throws(()=>check({...fixtures(),expected:{repository:'a/b',prNumber:-1,runId:1,headSha:a}}),/Invalid/);
});
test('Remote inspector blocks unauthorized repository before any network calls',async()=>{
 await assert.rejects(inspectSourceGate({repository:'../bad',prNumber:1,runId:2,headSha:a},''),/Invalid CLI/);
});

test('remote inspector pins job attempt and rechecks refs, PR and run after reading jobs',async()=>{
 const original=globalThis.fetch;
 try{
  for(const variant of ['unchanged','attempt','head','stable','conclusion']) {
   const f=fixtures();let readJobs=false;
   globalThis.fetch=async url=>{
    const path=String(url);let data;
    if(path.includes('/attempts/1/jobs?')) {readJobs=true;data={jobs:f.jobs};}
    else if(path.endsWith('/heads/main'))data={object:{sha:a}};
    else if(path.endsWith('/heads/mid-stable'))data={object:{sha:readJobs&&variant==='stable'?b:a}};
    else if(path.endsWith('/pulls/525')){
     data=structuredClone(f.pr);if(readJobs&&variant==='head')data.head.sha=a;
    }else if(path.endsWith('/runs/1234567')){
     data=structuredClone(f.run);
     if(readJobs&&variant==='attempt')data.run_attempt=2;
     if(readJobs&&variant==='conclusion')data.conclusion='failure';
    }else throw Error('Unpinned or unexpected endpoint '+path);
    return {ok:true,json:async()=>data};
   };
   if(['attempt','stable'].includes(variant))await assert.rejects(inspectSourceGate(f.expected,''),/changed during/);
   else {
    const out=await inspectSourceGate(f.expected,'');
    assert.equal(out.eligibleForFurtherEvidenceReview,variant==='unchanged');
   }
  }
 }finally{globalThis.fetch=original}
});

// Register the offline intake/review evidence suites in this existing mandatory
// regression. No workflow, shard assignment, or release authority is changed.
import '../tools/ci/mid-intake-checkpoint-evidence.test.mjs';
import '../tools/ci/mid-intake-checkpoint-lineage.test.mjs';
import '../tools/ci/mid-intake-checkpoint-limit.test.mjs';
import '../tools/ci/mid-review-mitigation-strict.test.mjs';

// Operational merge transport resolution remains read-only after one existing PUT.
import '../tools/ci/mid-merge-outcome.test.mjs';

// Keep the exact post-install diagnostic and audit negatives in the existing
// mandatory regression; no retry or release authority is implied.
import '../tools/ci/post-install-recovery-evidence.test.mjs';

import '../tools/ci/cd-atomic-claim.test.mjs';

import '../tools/ci/activate-release-successor.test.mjs';

// Diagnostic transport identity and historical shadow: no release or reuse authorization.
import '../tools/ci/git-native-shadow/release-identity-v2.test.mjs';
import '../tools/ci/git-native-shadow/native-qualification.test.mjs';

import '../tools/ci/mid-merge-diagnostic.test.mjs';
