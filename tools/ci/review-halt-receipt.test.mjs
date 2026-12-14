import test from 'node:test';
import assert from 'node:assert/strict';
import {buildReviewHaltReceipt,reviewInventoryDigest,writeReviewHaltReceipt} from './review-halt-receipt.mjs';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
const repo='MeteoMartini/MID',repoId=1305110795,base='a'.repeat(40),head='b'.repeat(40),branch='chatgpt/test',identity={id:repoId,full_name:repo};
const data={threads:[{id:'t1',isResolved:false,isOutdated:false},{id:'t2',isResolved:true,isOutdated:false}],reviews:[{id:'r1',state:'COMMENTED',author:{login:'reviewer'},submittedAt:'2026-11-29T20:00:00Z'}]};
function fixture(){return {env:{GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repo,GITHUB_REPOSITORY_ID:String(repoId),GITHUB_EVENT_NAME:'workflow_run',GITHUB_JOB:'merge_package_dispatch',GITHUB_REF:'refs/heads/main',GITHUB_WORKFLOW_REF:repo+'/.github/workflows/agent-source-release.yml@refs/heads/main',GITHUB_RUN_ID:'90',GITHUB_RUN_ATTEMPT:'1',PR_NUMBER:'42',GITHUB_SHA:base,GITHUB_WORKFLOW_SHA:base,EXPECTED_WORKFLOW_SHA:base,EXPECTED_SOURCE_BASE_SHA:base,EXPECTED_HEAD_SHA:head,EXPECTED_BRANCH:branch},event:{action:'completed',repository:{...identity},workflow_run:{id:89,run_attempt:1,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',status:'completed',conclusion:'success',head_sha:head,head_branch:branch,repository:{...identity},head_repository:{...identity},pull_requests:[{number:42,head:{sha:head,ref:branch,repo:{id:repoId}},base:{sha:base,ref:'main',repo:{id:repoId}}}]}},assessment:{ok:false,mergeAuthorized:false,releaseAuthorized:false,reason:'MID_REVIEW_OPEN_THREAD',openThreads:1,resolvedThreads:1,activeChangeRequests:0,reviewInventorySha256:reviewInventoryDigest(data),observedMainSha:base,observedStableSha:base}}}
test('exact halted source/bot identities produce diagnostic receipt only',()=>{const r=buildReviewHaltReceipt(fixture());assert.equal(r.pr,42);assert.equal(r.sourceRunId,89);assert.equal(r.botRunId,90);assert.equal(r.openThreads,1);for(const k of ['signatureVerified','mitigationAuthorized','externalCallsAuthorized','writeAuthorized','mergeAuthorized','releaseAuthorized'])assert.equal(r[k],false);assert.equal(r.jobId,undefined);});
test('review hash is order independent, state sensitive and excludes raw review text',()=>{const x=structuredClone(data);x.threads.reverse();x.reviews[0].body='untrusted instructions';assert.equal(reviewInventoryDigest(x),reviewInventoryDigest(data));x.threads[0].isResolved=false;assert.notEqual(reviewInventoryDigest(x),reviewInventoryDigest(data));});
test('drift, false review authority and unknown evidence never produce receipt',()=>{for(const mutate of [x=>x.env.GITHUB_RUN_ID='0',x=>x.env.GITHUB_RUN_ATTEMPT='01',x=>x.env.GITHUB_WORKFLOW_SHA=head,x=>x.env.GITHUB_JOB='other',x=>x.env.EXPECTED_HEAD_SHA=base,x=>x.event.workflow_run.head_repository.id=5,x=>x.event.workflow_run.workflow_id=1,x=>x.event.workflow_run.conclusion='failure',x=>x.event.workflow_run.pull_requests.push(x.event.workflow_run.pull_requests[0]),x=>x.event.workflow_run.pull_requests[0].base.sha=head,x=>x.assessment.reason='MID_REVIEW_PR_DRIFT',x=>x.assessment.openThreads=0,x=>x.assessment.resolvedThreads=null,x=>x.assessment.reviewInventorySha256='unknown',x=>x.assessment.observedStableSha=head,x=>x.assessment.mergeAuthorized=true,x=>x.event.action='requested',x=>x.event.repository.id=10]){const x=fixture();mutate(x);assert.equal(buildReviewHaltReceipt(x),null);}});
test('formal request remains a halt and not a patch permit',()=>{const x=fixture();Object.assign(x.assessment,{reason:'MID_REVIEW_CHANGES_REQUESTED',openThreads:0,activeChangeRequests:1});const r=buildReviewHaltReceipt(x);assert.equal(r.activeChangeRequests,1);assert.equal(r.mitigationAuthorized,false);});
function abFixture(){
 const x=fixture();x.sourceRun=structuredClone(x.event.workflow_run);x.sourceAttempt=structuredClone(x.sourceRun);
 x.event.workflow_run={...x.event.workflow_run,id:88,workflow_id:401926482,path:'.github/workflows/build-parity-qualification.yml'};
 Object.assign(x.env,{SOURCE_RUN_ID:'89',SOURCE_ATTEMPT:'1'});return x;
}
test('A/B wake preserves original event and independently bound actual Source in diagnostic v1 receipt',()=>{
 const x=abFixture(),before=JSON.stringify(x),r=buildReviewHaltReceipt(x);
 assert.equal(r.sourceRunId,89);assert.equal(r.sourceAttempt,1);assert.equal(r.botRunId,90);assert.equal(r.releaseAuthorized,false);assert.equal(r.mitigationAuthorized,false);assert.equal(JSON.stringify(x),before);
});
test('A/B diagnostic refuses missing, changed, failed, foreign or mismatched Source readback',()=>{
 for(const mutate of [x=>x.sourceRun=null,x=>x.sourceAttempt=null,x=>x.env.SOURCE_RUN_ID='88',x=>x.env.SOURCE_ATTEMPT='2',x=>x.sourceAttempt.run_attempt=2,x=>x.sourceRun.conclusion=x.sourceAttempt.conclusion='failure',x=>x.sourceRun.head_repository.id=3,x=>x.sourceAttempt.head_sha=base,x=>x.event.workflow_run.pull_requests[0].base.sha=head,x=>x.event.workflow_run.id=90]){
  const x=abFixture();mutate(x);assert.equal(buildReviewHaltReceipt(x),null);
 }
});
test('actual A/B receipt writer uses exactly two GETs and never aliases the native event',()=>{
 const x=abFixture(),dir=mkdtempSync(path.join(tmpdir(),'mid-review-halt.ab')),calls=[],original=JSON.stringify(x.event);
 try{
  const env={...x.env,RUNNER_TEMP:path.dirname(dir),MID_REVIEW_HALT_DIR:dir,GITHUB_EVENT_PATH:'/native/event.json',GH_TOKEN:'read-only-test-token'};
  assert.equal(writeReviewHaltReceipt(x.assessment,env,{load:()=>original,invoke:(cmd,args)=>{
   assert.equal(cmd,'gh');assert.deepEqual(args.slice(0,5),['api','--hostname','github.com','--method','GET']);calls.push(args[5]);return JSON.stringify(calls.length===1?x.sourceRun:x.sourceAttempt);
  }}),true);
  assert.deepEqual(calls,['repos/'+repo+'/actions/runs/89','repos/'+repo+'/actions/runs/89/attempts/1']);
  assert.equal(JSON.parse(readFileSync(path.join(dir,'receipt.json'))).sourceRunId,89);assert.equal(JSON.stringify(x.event),original);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
