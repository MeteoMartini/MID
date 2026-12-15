import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inspectSigner616,signerObservationPaths as paths,SIGNER_OBSERVATION_READS} from './signer-616-observe.mjs';
const original=JSON.parse(readFileSync(new URL('./signer-616-original.fixture.json',import.meta.url),'utf8'));
const log='2026-12-15T15:26:28.8080674Z MID_INSTALLER_REUSE_ARTIFACT';
const fixture=()=>structuredClone(original);
const get=d=>async p=>{
 const k=Object.keys(paths).find(k=>paths[k]===p);
 assert.ok(k,p);return structuredClone(d[k]);
};
const inspect=d=>inspectSigner616(get(d),{readSignerLog:async id=>{assert.equal(id,152653340015);return log;}});
test('original facts qualify this one historical failure, never authorizing any write or replay',async()=>{
 const r=await inspect(fixture());
 assert.equal(r.observationSha256,'0d0773cc347b30e3fb7d70a5f9d8c210323e390d2537c1ae8711dbda971ea4c6');
 assert.equal(r.excessBytes,10292);assert.equal(r.readCount,48);assert.equal(r.readCount,2*SIGNER_OBSERVATION_READS);
 assert.equal(r.consumedClaimCommits.length,3);assert.equal(r.signerLogVerified,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
const cases=[
 ['advanced Main',d=>d.main.commit.sha='a'.repeat(40),'REFS'],
 ['advanced Stable',d=>d.stable.commit.sha='a'.repeat(40),'REFS'],
 ['wrong merge tree',d=>d.merge.tree.sha='a'.repeat(40),'MERGE'],
 ['unsigned merge',d=>d.merge.verification.verified=false,'MERGE'],
 ['wrong prior parent',d=>d.merge.parents[0].sha='a'.repeat(40),'MERGE'],
 ['unmerged prior PR',d=>d.pr.merged=false,'ORIGINAL_PR'],
 ['wrong bot merge',d=>d.pr.merged_by.id=1,'ORIGINAL_PR'],
 ['wrong source attempt',d=>d.source.run_attempt=2,'RUN'],
 ['wrong source repo',d=>d.source.head_repository.id=1,'RUN'],
 ['wrong original root',d=>d.root.head_sha='a'.repeat(40),'RUN'],
 ['wrong original approval owner',d=>d.approval[0].user.id=1,'PREVIOUS_APPROVAL'],
 ['wrong original challenge',d=>d.approval[0].comment+='x','PREVIOUS_APPROVAL'],
 ['admin bypass enabled',d=>d.approval[0].environments[0].can_admins_bypass=true,'PREVIOUS_APPROVAL'],
 ['root failed',d=>d.root.conclusion='failure','RUN'],
 ['missing protected root job',d=>d.rootJobs.jobs.pop(),'JOBS'],
 ['wrong installer status',d=>d.run.conclusion='success','RUN'],
 ['second installer attempt',d=>d.run.run_attempt=2,'RUN'],
 ['foreign installer head',d=>d.jobs.jobs[2].head_sha='f'.repeat(40),'JOB_OUTCOME'],
 ['extra installer job',d=>d.jobs.jobs.push(d.jobs.jobs[0]),'JOBS'],
 ['missing installer job',d=>d.jobs.jobs.pop(),'JOBS'],
 ['wrong signer failed step',d=>d.jobs.jobs[2].steps.find(s=>s.number===4).conclusion='success','STEP'],
 ['signature already executed',d=>d.jobs.jobs[2].steps.find(s=>s.number===5).conclusion='success','STEP'],
 ['worker already executed',d=>d.jobs.jobs[6].conclusion='success','JOB_OUTCOME'],
 ['skipped downstream job has steps',d=>d.jobs.jobs[6].steps.push({number:1,name:'x',status:'completed',conclusion:'success'}),'JOB_OUTCOME'],
 ['artifact not original',d=>d.artifacts.artifacts.find(x=>x.id===16896454147).digest='sha256:'+'1'.repeat(64),'ARTIFACT'],
 ['artifact too small',d=>d.artifacts.artifacts.find(x=>x.id===16896454147).size_in_bytes=41943040,'ARTIFACT'],
 ['artifact expired',d=>d.artifacts.artifacts[0].expired=true,'ARTIFACT'],
 ['artifact from wrong attempt identity',d=>d.artifacts.artifacts[0].workflow_run.head_sha='1'.repeat(40),'ARTIFACT'],
 ['artifact uploaded outside step',d=>d.jobs.jobs[1].steps.find(s=>s.name==='Unveränderlichen Snapshot übertragen').completed_at='2026-12-15T15:26:05Z','SNAPSHOT_SIZE'],
 ['retry already executed',d=>d.selfHealJobs.jobs[0].steps.find(s=>s.name==='Nur temporär klassifizierte Fehler automatisch erneut ausführen').conclusion='success','STEP'],
 ['competing installer',d=>{d.history.workflow_runs.push({...d.history.workflow_runs.find(x=>x.workflow_id===315863138),id:999});d.history.total_count++;},'COMPETING_INSTALLER'],
 ['incomplete history',d=>d.history.total_count++,'HISTORY'],
 ['recovery claim ref moved',d=>d.claimRef0.object.sha='1'.repeat(40),'CLAIM_REF'],
 ['source claim ref moved',d=>d.claimRef1.object.sha='1'.repeat(40),'CLAIM_REF'],
 ['dispatch claim ref moved',d=>d.claimRef2.object.sha='1'.repeat(40),'CLAIM_REF'],
 ['historic claim ref moved',d=>d.oldRef1.object.sha='1'.repeat(40),'CLAIM_REF'],
 ['dispatch claim signature invalid',d=>d.claim2.verification.verified=false,'CLAIM_SIGNATURE'],
 ['recovery claim tree drift',d=>d.claim0.tree.sha='1'.repeat(40),'CLAIM_SIGNATURE'],
 ['claim scope changed',d=>d.claim1.parents[0].sha='1'.repeat(40),'CLAIM_SIGNATURE'],
 ['claim creation policy changed',d=>d.rule0.bypass_actors.pop(),'CLAIM_POLICY'],
 ['claim immutable policy weakened',d=>d.rule1.rules.pop(),'CLAIM_POLICY']
];
for(const [name,mutate,reason] of cases)test('refuses '+name,async()=>{
 const d=fixture();mutate(d);await assert.rejects(inspect(d),new RegExp('MID_616_SIGNER_'+reason+'$'));
});
test('refuses drift across two complete observations',async()=>{
 const d=fixture();let calls=0;
 await assert.rejects(inspectSigner616(async p=>{
  const r=await get(d)(p);if(++calls>SIGNER_OBSERVATION_READS&&p===paths.run)r.updated_at='2026-12-15T15:26:34Z';return r;
 }),/READBACK_DRIFT/);
});
test('refuses contradictory exact log and never invents readback authority',async()=>{
 await assert.rejects(inspectSigner616(get(fixture()),{readSignerLog:async()=>log+'X'}),/SIGNER_LOG/);
 const r=await inspectSigner616(get(fixture()));assert.equal(r.signerLogVerified,false);assert.equal(r.releaseAuthorized,false);
});
test('read-only App omission of bypass actors uses exact unchanged policy identity, never an edited policy',async()=>{
 const d=fixture();delete d.rule0.bypass_actors;delete d.rule1.bypass_actors;delete d.approval[0].environments[0].can_admins_bypass;
 assert.equal((await inspect(d)).writeAuthorized,false);
 d.rule1.updated_at='2026-12-02T12:24:57.501Z';
 await assert.rejects(inspect(d),/CLAIM_POLICY/);
});

import {createHash} from 'node:crypto';
import {signerIncident,signerSourcePaths,qualifySignerRecovery,signerCorrectionParent} from './signer-616-observe.mjs';
function admissionFixture(){
 const historical=fixture(),i=signerIncident,prNumber=9999,head='b'.repeat(40),synthetic='c'.repeat(40),tree='d'.repeat(40),rootSha='e'.repeat(40),repo={id:1305110795,full_name:'MeteoMartini/MID'};
 const pin={schema:'mid.worker-recovery-candidate.v1',pr:prNumber,baseSha:i.main,stableSha:i.stable,headSha:head,treeSha:tree,files:signerSourcePaths.map(path=>({path,sha:'a'.repeat(40)}))};
 const path='tools/recovery/worker-candidate-pins.json',pinKey='contents/'+path+'?ref='+rootSha;
 const data={
  ['pulls/'+prNumber]:{number:prNumber,state:'open',merged:false,draft:true,head:{sha:head,ref:i.branch,repo},base:{sha:i.main,ref:'main',repo},merge_commit_sha:synthetic,changed_files:pin.files.length},
  ['pulls/'+prNumber+'/files?per_page=100']:pin.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'})),
  ['git/commits/'+head]:{sha:head,tree:{sha:tree},parents:[{sha:signerCorrectionParent}]},
  ['git/commits/'+synthetic]:{sha:synthetic,tree:{sha:tree},parents:[{sha:i.main},{sha:head}]},
  ['branches/'+i.rootBranch]:{name:i.rootBranch,protected:true,commit:{sha:rootSha}},
  'rulesets/28641040':{id:28641040,name:'MID Protected Recovery Root',source:repo.full_name,source_type:'Repository',created_at:'2026-12-03T08:36:14.553Z',updated_at:'2026-12-03T08:36:14.597Z',target:'branch',enforcement:'active',bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}],rules:[{type:'deletion'},{type:'non_fast_forward'},{type:'update'}],conditions:{ref_name:{exclude:[],include:['refs/heads/'+i.rootBranch]}}}
 };
 const setPin=p=>{const bytes=Buffer.from(JSON.stringify({signerPredeploy:p}));data[pinKey]={type:'file',path,encoding:'base64',size:bytes.length,sha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),content:bytes.toString('base64')};};
 setPin(pin);
 const request={head,synthetic,prNumber,event:'pull_request',get:async p=>Object.hasOwn(data,p)?structuredClone(data[p]):get(historical)(p)};
 return {request,data,pin,setPin,pinKey,pr:data['pulls/'+prNumber],files:data['pulls/'+prNumber+'/files?per_page=100'],candidate:data['git/commits/'+head],merge:data['git/commits/'+synthetic]};
}
test('next SHA-pinned fast-forward correction accepts only the actual v7 predecessor at both complete boundaries',async()=>{
 const predecessor='a84622533989fd8ada7cb522e244987a8e02b513',f=admissionFixture();
 f.candidate.parents=[{sha:predecessor}];
 const q=await qualifySignerRecovery(f.request);
 assert.equal(q.qualificationOnly,true);assert.equal(q.readCount,62);assert.equal(q.releaseAuthorized,false);assert.equal(q.writeAuthorized,false);
 for(const stale of ['e7d81f2727a9d653c6309fe44edab738fe0d9f14','01aceb651a511f07b91e72ec143077cf6bd76d12']){
  const old=admissionFixture();old.candidate.parents=[{sha:stale}];await assert.rejects(qualifySignerRecovery(old.request),/CANDIDATE_TREE/);
 }
 const merge=admissionFixture();merge.candidate.parents=[{sha:predecessor},{sha:signerIncident.main}];
 await assert.rejects(qualifySignerRecovery(merge.request),/CANDIDATE_TREE/);
});
test('Signer Source candidate requires exact protected pin and Git trees; read-only result',async()=>{
 const f=admissionFixture(),r=await qualifySignerRecovery(f.request);assert.equal(r.qualificationOnly,true);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong pin PR',f=>{f.pin.pr++;f.setPin(f.pin);}],['different blob',f=>f.files[0].sha='1'.repeat(40)],['unrelated path',f=>f.files[0].filename='unrelated'],['wrong candidate parent',f=>f.candidate.parents[0].sha='1'.repeat(40)],['direct base is not the pinned correction parent',f=>f.candidate.parents[0].sha=signerIncident.main],['wrong synthetic Tree',f=>f.merge.tree.sha='1'.repeat(40)],['wrong synthetic parent',f=>f.merge.parents[1].sha='1'.repeat(40)],['wrong source branch',f=>f.pr.head.ref='codex/unrelated'],['disabled root ruleset',f=>f.data['rulesets/28641040'].enforcement='disabled'],['forged root blob',f=>f.data[f.pinKey].sha='1'.repeat(40)],['replayed PR',f=>f.request.prNumber=1207]
])test('Signer Source candidate denies '+name,async()=>{const f=admissionFixture();mutate(f);await assert.rejects(qualifySignerRecovery(f.request),/MID_616_SIGNER_/);});

import {observeSignerCandidate,SIGNER_CANDIDATE_BOUNDARY_READS} from './signer-616-observe.mjs';
test('each protected A/B boundary is a complete fresh 31-GET projection, not qualification or authority',async()=>{
 const f=admissionFixture(),get=f.request.get;let reads=0;
 f.request.get=async p=>{reads++;return get(p);};
 const a=await observeSignerCandidate(f.request),b=await observeSignerCandidate(f.request);
 assert.equal(SIGNER_CANDIDATE_BOUNDARY_READS,31);assert.equal(reads,62);assert.deepEqual(a,b);
 assert.equal(a.schema,'mid.signer-native-repair-boundary.v1');assert.equal(a.qualificationOnly,false);assert.equal(a.writeAuthorized,false);assert.equal(a.releaseAuthorized,false);
 const q=await qualifySignerRecovery(f.request);assert.equal(reads,124);assert.equal(q.qualificationOnly,true);assert.equal(q.readCount,62);assert.equal(q.candidateObservationSha256,a.candidateObservationSha256);
});
test('paired Source boundaries reject protected Root / pin or PR review-state drift',async()=>{
 const f=admissionFixture(),get=f.request.get;let reads=0;
 f.request.get=async p=>{if(++reads===32)f.pr.draft=false;return get(p);};
 await assert.rejects(qualifySignerRecovery(f.request),/CANDIDATE_DRIFT/);
});
test('standalone qualification brackets the original proof with the final exact owner pin read',async()=>{
 const f=admissionFixture(),get=f.request.get,reads=[];
 f.request.get=async p=>{reads.push(p);return get(p);};
 await qualifySignerRecovery(f.request);
 assert.equal(reads.length,62);assert.equal(reads[6],f.pinKey);assert.equal(reads.at(-1),f.pinKey);
});
test('candidate rejects missing or nonboolean Draft state',async()=>{
 const f=admissionFixture();delete f.pr.draft;await assert.rejects(qualifySignerRecovery(f.request),/CANDIDATE_PR/);
});
