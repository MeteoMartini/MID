import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {claimIdentity} from './cd-atomic-claim.mjs';
import {validateReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';
import {verifyNativeRecoveryAuthority,NATIVE_607_BASE as B,NATIVE_RECOVERY_ROOT as ROOT} from './native-recovery-authority.mjs';
import {collectPublisherBoundSource} from './protected-source-attestation.mjs';
const own={id:1305110795,full_name:'MeteoMartini/MID'},bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
const H='b'.repeat(40),M='c'.repeat(40),R='d'.repeat(40);
function fixture({mergeOwner='source-bot:200:1'}={}){
 const identity={schema:'mid.release-identity.v2',repository:own.full_name,repositoryId:own.id,pr:1181,version:'0.9.85.607',baseSha:B,workflowSha:B,headSha:H,mergeSha:M,mergeTreeSha:'e'.repeat(40),sourceRunId:100,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:M,projection:'mid.prebuild-source.v1',sourceInventorySha256:'f'.repeat(64),sourcePaths:4400,recovery:{stableSha:B,predecessorRunId:49206049075,rootRunId:300,rootSha:R,failedBotRunId:200}}};
 const manifest={operation:'recover',pr:1181,headSha:H,baseSha:B,sourceRunId:100,failedBotRunId:200};
 const data={
 'actions/runs/300':{id:300,run_attempt:1,path:'.github/workflows/release-train-preflight.yml',event:'workflow_dispatch',head_branch:ROOT,head_sha:R,repository:own,head_repository:own,status:'completed',conclusion:'success',run_started_at:'2026-12-14T07:00:00Z',updated_at:'2026-12-14T07:05:00Z'},
 'actions/runs/300/approvals':[{state:'approved',user:{id:75040651},comment:'MID-RECOVERY-V1 '+R+' '+createHash('sha256').update(JSON.stringify(manifest)).digest('hex'),environments:[{id:29405966480,name:'mid-release-maintenance'}]}],
 ['branches/'+ROOT]:{name:ROOT,protected:true,commit:{sha:R}},
 'rulesets/28641040':{id:28641040,name:'MID Protected Recovery Root',source:own.full_name,source_type:'Repository',created_at:'2026-12-03T08:36:14.553Z',updated_at:'2026-12-03T08:36:14.597Z',target:'branch',enforcement:'active',bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}],rules:[{type:'deletion'},{type:'non_fast_forward'},{type:'update'}],conditions:{ref_name:{exclude:[],include:['refs/heads/'+ROOT]}}},
 'actions/runs/49206049075':{id:49206049075,run_attempt:1,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:B,status:'completed',conclusion:'failure',repository:own,head_repository:own},
 'actions/runs/200':{id:200,run_attempt:1,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:B,status:'completed',conclusion:'failure',repository:own,head_repository:own,run_started_at:'2026-12-14T06:00:00Z',updated_at:'2026-12-14T06:01:00Z'}
 };
 for(const pin of JSON.parse(readFileSync(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url))).rules)data['rulesets/'+pin.id]=pin;
 const sourceScope={kind:'source-merge',pr:1181,version:'0.9.85.606',epochSha:B,baseSha:B,headSha:H,round:0};
 function put(scope,owner,commit,parent,time){
  const id=claimIdentity(scope),record={schema:'mid.atomic-claim-record.v2',repository:own.full_name,...id,owner,actionAuthorized:false,releaseAuthorized:false};
  const bytes=Buffer.from(JSON.stringify(record,null,2)+'\n'),blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  data['git/ref/'+id.ref.slice(5)]={ref:id.ref,object:{type:'commit',sha:commit}};
  data['commits/'+commit]={sha:commit,author:bot,parents:[{sha:parent}],files:[{filename:'.mid/cd-claim.json',status:'added',sha:blob}],commit:{author:{date:time},message:'MID CD claim '+createHash('sha256').update(bytes).digest('hex'),verification:{verified:true,reason:'valid'}}};
  data['git/blobs/'+blob]={sha:blob,encoding:'base64',size:bytes.length,content:bytes.toString('base64')};
 }
 put(sourceScope,mergeOwner,'1'.repeat(40),B,'2026-12-14T06:00:30Z');
 put({...sourceScope,kind:'installer-dispatch',headSha:M},'native-recovery-dispatch:300:1:100','2'.repeat(40),M,'2026-12-14T07:02:00Z');
 const pr={number:1181,head:{sha:H},base:{sha:B},merge_commit_sha:M,merged_at:'2026-12-14T07:01:00Z'};
 const get=async p=>{assert.ok(Object.hasOwn(data,p),'unmodelled '+p);return structuredClone(data[p])};
 return {identity,data,get,pr};
}
test('consumed Source claim retains original failed owner and separate personally approved dispatch owner',async()=>{
 const f=fixture();assert.equal(validateReleaseIdentity(f.identity),true);
 const a=await verifyNativeRecoveryAuthority(f);assert.equal(a.sourcePublisherId,200);assert.equal(a.sourcePublisherAttempt,1);assert.equal(a.writeAuthorized,false);
 const before=JSON.stringify(f.data);
 const r=await collectPublisherBoundSource({pr:f.pr,eventSha:M,releaseIdentity:f.identity,get:f.get});
 assert.equal(r.sourceClaimSha,'1'.repeat(40));assert.equal(r.dispatchClaimSha,'2'.repeat(40));assert.equal(r.publisherRunId,300);assert.equal(r.publisherAttempt,1);assert.equal(r.sourceRunId,100);assert.equal(JSON.stringify(f.data),before);
});
const expectedRejections=new Map([
 ['unrelated PR',/MID_NATIVE_RECOVERY_SHAPE/],['wrong version',/MID_NATIVE_RECOVERY_SHAPE/],['wrong original failure',/MID_NATIVE_RECOVERY_SHAPE/],['wrong Stable',/MID_NATIVE_RECOVERY_SHAPE/],
 ['old failure successful',/MID_NATIVE_RECOVERY_PREDECESSOR/],['new publisher rerun',/MID_NATIVE_RECOVERY_FAILED_PUBLISHER/],['publisher still running',/MID_NATIVE_RECOVERY_FAILED_PUBLISHER/],['publisher wrong epoch',/MID_NATIVE_RECOVERY_FAILED_PUBLISHER/],
 ['native approval absent',/MID_NATIVE_RECOVERY_OWNER_APPROVAL/],['old approval challenge reused',/MID_NATIVE_RECOVERY_OWNER_APPROVAL/],['root rerun',/MID_NATIVE_RECOVERY_ROOT_RUN/],['root changed',/MID_NATIVE_RECOVERY_ROOT_REF/],
 ['claim forged',/publisher claim provenance/],['claim after failed publisher end',/publisher claim chronology/],['root starts before failed publisher ended',/publisher claim chronology/],['merge before owner-root start',/publisher claim chronology/],['dispatch after owner-root end',/publisher claim chronology/],['missing source publisher start',/publisher claim chronology/]
]);
for(const [name,mutate] of [
 ['unrelated PR',f=>f.identity.pr++],['wrong version',f=>f.identity.version='0.9.85.608'],['wrong original failure',f=>f.identity.transport.recovery.predecessorRunId++],['wrong Stable',f=>f.identity.transport.recovery.stableSha=H],
 ['old failure successful',f=>f.data['actions/runs/49206049075'].conclusion='success'],['new publisher rerun',f=>f.data['actions/runs/200'].run_attempt=2],['publisher still running',f=>f.data['actions/runs/200'].status='in_progress'],['publisher wrong epoch',f=>f.data['actions/runs/200'].head_sha=H],
 ['native approval absent',f=>f.data['actions/runs/300/approvals']=[]],['old approval challenge reused',f=>f.data['actions/runs/300/approvals'][0].comment+='x'],['root rerun',f=>f.data['actions/runs/300'].run_attempt=2],['root changed',f=>f.data['branches/'+ROOT].commit.sha=H],
 ['claim forged',f=>f.data['commits/'+'1'.repeat(40)].commit.verification.verified=false],['claim after failed publisher end',f=>f.data['commits/'+'1'.repeat(40)].commit.author.date='2026-12-14T06:01:01Z'],['root starts before failed publisher ended',f=>f.data['actions/runs/300'].run_started_at='2026-12-14T06:00:59Z'],['merge before owner-root start',f=>f.pr.merged_at='2026-12-14T06:59:59Z'],['dispatch after owner-root end',f=>f.data['commits/'+'2'.repeat(40)].commit.author.date='2026-12-14T07:05:01Z'],['missing source publisher start',f=>delete f.data['actions/runs/200'].run_started_at]
])test('consumed-source recovery rejects '+name,async()=>{const f=fixture();mutate(f);assert.ok(expectedRejections.has(name),'Missing production rejection matcher: '+name);await assert.rejects(collectPublisherBoundSource({pr:f.pr,eventSha:M,releaseIdentity:f.identity,get:f.get}),expectedRejections.get(name));});
test('completed recovery root never authorizes a fresh dispatch',async()=>{const f=fixture();await assert.rejects(verifyNativeRecoveryAuthority({...f,requireRunning:true}),/ROOT_RUN/)});

test('canonical signed merge claim with wrong publisher/root/attempt owner is rejected specifically by owner binding',async()=>{
 for(const mergeOwner of ['native-recovery-source:300:1','source-bot:201:1','source-bot:200:2']){
  const f=fixture({mergeOwner});await assert.rejects(collectPublisherBoundSource({pr:f.pr,eventSha:M,releaseIdentity:f.identity,get:f.get}),/publisher merge scope/);
 }
});
test('historical incident and current failed Source publisher cannot collapse to the same run',()=>{
 const f=fixture();f.identity.transport.recovery.failedBotRunId=f.identity.transport.recovery.predecessorRunId;assert.throws(()=>validateReleaseIdentity(f.identity),/SHAPE/);
});
test('consumed chronology uses twice-verified root bounds even if initial publisher metadata differs',async()=>{
 const f=fixture(),get=f.get;f.data['actions/runs/300'].run_started_at='2026-12-14T07:01:30Z';let reads=0;
 f.get=async p=>{const r=await get(p);if(p==='actions/runs/300'&&++reads===1)r.run_started_at='2026-12-14T07:00:00Z';return r};
 await assert.rejects(collectPublisherBoundSource({pr:f.pr,eventSha:M,releaseIdentity:f.identity,get:f.get}),/publisher claim chronology/);assert.equal(reads,3);
});
