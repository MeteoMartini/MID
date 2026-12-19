import test from 'node:test';
import assert from 'node:assert/strict';
import {observeBrokerReservation,observePredecessorClosure} from './release-reservation-observation.mjs';
const head='b'.repeat(40),pack='a'.repeat(40),repo={id:1305110795,full_name:'MeteoMartini/MID'},root='https://api.github.com/repos/MeteoMartini/MID',stamp='2026-11-29T12:12:18Z';
const catalog='SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren',finalizer='Erfolgreichen Pages-/Worker-Release finalisieren';
function fixture(){
 const run={id:42,workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:pack,repository:repo,head_repository:repo,run_attempt:1,status:'completed',conclusion:'success',created_at:stamp,run_started_at:stamp,updated_at:stamp};
 const broker={...run,id:51,workflow_id:358777143,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:head,status:'in_progress',conclusion:null};
 const group={group_name:'mid-agent-source-release',group_url:root+'/actions/concurrency_groups/mid-agent-source-release',total_count:2,group_members:[{run_id:51,run_url:root+'/actions/runs/51',status:'in_progress'},{run_id:52,run_url:root+'/actions/runs/52',status:'pending'}]};
 const snap={refs:{main:{name:'main',protected:true,commit:{sha:head}},stable:{name:'mid-stable',protected:true,commit:{sha:head}}},release:{id:5,tag_name:'v0.9.85.532',target_commitish:head,draft:false,prerelease:false,published_at:stamp},tag:{ref:'refs/tags/v0.9.85.532',object:{type:'commit',sha:head}},installer:run,broker,group};
 return {baseSha:head,version:'0.9.85.532',before:structuredClone(snap),after:structuredClone(snap),stableCommit:{sha:head,parents:[{sha:pack}]},installerAttempt:structuredClone(run),installerJobs:{total_count:2,jobs:[catalog,finalizer].map((name,i)=>({name,id:100+i,run_id:42,run_attempt:1,head_sha:pack,status:'completed',conclusion:'success'}))},brokerRunId:51};
}
function verify(e,expected,fn=observeBrokerReservation){const r=fn(e);assert.equal(r.state,expected);assert.equal(r.holdsCurrentIdleGate,true);for(const k of ['leaseAcquired','readyAuthorized','mergeAuthorized','retryAuthorized','writeAuthorized','releaseAuthorized'])assert.equal(r[k],false);return r;}
const both=(e,f)=>{f(e.before);f(e.after);};
const cases=[
 ['invalid input',e=>e.baseSha='bad','HOLD_INVALID_INPUT'],
 ['invalid version',e=>e.version='0.9.85.0532','HOLD_INVALID_INPUT'],
 ['main/Stable drift before',e=>e.before.refs.main.commit.sha=pack,'HOLD_RELEASE_REF_DRIFT'],
 ['main/Stable drift after',e=>e.after.refs.stable.commit.sha=pack,'HOLD_RELEASE_REF_DRIFT'],
 ['stale event after promotion',e=>e.baseSha=pack,'HOLD_RELEASE_REF_DRIFT'],
 ['unprotected ref',e=>e.before.refs.main.protected=false,'HOLD_RELEASE_REF_DRIFT'],
 ['catalog gap despite Stable consensus',e=>both(e,s=>s.release.target_commitish=pack),'HOLD_CATALOG_NOT_CONFIRMED'],
 ['catalog stale tag',e=>both(e,s=>s.release.tag_name='v0.9.85.531'),'HOLD_CATALOG_NOT_CONFIRMED'],
 ['tag SHA drift',e=>e.after.tag.object.sha=pack,'HOLD_CATALOG_NOT_CONFIRMED'],
 ['annotated tag unknown',e=>both(e,s=>s.tag.object.type='tag'),'HOLD_CATALOG_NOT_CONFIRMED'],
 ['draft release',e=>both(e,s=>s.release.draft=true),'HOLD_CATALOG_NOT_CONFIRMED'],
 ['release replaced',e=>e.after.release.id++,'HOLD_CATALOG_NOT_CONFIRMED'],
 ['publication missing',e=>delete e.before.release.published_at,'HOLD_CATALOG_NOT_CONFIRMED'],
 ['publication invalid',e=>both(e,s=>s.release.published_at='2026-11-31T12:12:18Z'),'HOLD_CATALOG_NOT_CONFIRMED'],
 ['publication timestamp drift',e=>e.after.release.published_at='2026-11-29T12:12:19Z','HOLD_CATALOG_NOT_CONFIRMED'],
 ['foreign Stable parent',e=>e.stableCommit.parents.push({sha:head}),'HOLD_PACKAGE_LINEAGE'],
 ['installer still running',e=>both(e,s=>{s.installer.status='in_progress';s.installer.conclusion=null;}),'HOLD_INSTALLER_ATTEMPT'],
 ['installer retry drift',e=>e.after.installer.run_attempt++,'HOLD_INSTALLER_ATTEMPT'],
 ['original attempt mismatch',e=>e.installerAttempt.id++,'HOLD_INSTALLER_ATTEMPT'],
 ['wrong workflow',e=>both(e,s=>s.installer.workflow_id=999),'HOLD_INSTALLER_ATTEMPT'],
 ['invalid timestamp',e=>both(e,s=>s.installer.updated_at='2026-11-31T12:12:18Z'),'HOLD_INSTALLER_ATTEMPT'],
 ['incomplete job inventory',e=>e.installerJobs.total_count++,'HOLD_INSTALLER_INVENTORY'],
 ['mixed job attempt',e=>e.installerJobs.jobs[0].run_attempt++,'HOLD_INSTALLER_INVENTORY'],
 ['mixed job head',e=>e.installerJobs.jobs[0].head_sha=head,'HOLD_INSTALLER_INVENTORY'],
 ['duplicate job',e=>{e.installerJobs.jobs.push({...e.installerJobs.jobs[0]});e.installerJobs.total_count++},'HOLD_INSTALLER_INVENTORY'],
 ['catalog failed',e=>e.installerJobs.jobs[0].conclusion='failure','HOLD_CATALOG_OR_FINALIZER_JOB'],
 ['finalizer skipped',e=>e.installerJobs.jobs[1].conclusion='skipped','HOLD_CATALOG_OR_FINALIZER_JOB'],
 ['stale broker head',e=>both(e,s=>s.broker.head_sha=pack),'HOLD_BROKER_IDENTITY'],
 ['broker rerun',e=>both(e,s=>s.broker.run_attempt=2),'HOLD_BROKER_IDENTITY'],
 ['foreign broker repository',e=>both(e,s=>s.broker.repository={...repo,id:9}),'HOLD_BROKER_IDENTITY'],
 ['broker stopped',e=>e.after.broker.status='completed','HOLD_BROKER_IDENTITY'],
 ['wrong broker run',e=>e.brokerRunId=52,'HOLD_BROKER_IDENTITY'],
 ['no group evidence',e=>delete e.before.group,'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['empty group not a lease',e=>both(e,s=>{s.group.total_count=0;s.group.group_members=[]}),'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['wrong group',e=>both(e,s=>s.group.group_name='mid-pages'),'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['foreign group URL',e=>both(e,s=>s.group.group_url='https://example.invalid'),'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['second active writer',e=>both(e,s=>s.group.group_members[1].status='in_progress'),'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['pending broker',e=>both(e,s=>s.group.group_members[0].status='pending'),'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['job lease cannot stand in for broker workflow lease',e=>both(e,s=>Object.assign(s.group.group_members[0],{job_id:7,job_url:root+'/actions/jobs/7'})),'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['duplicate run member',e=>both(e,s=>s.group.group_members[1]={...s.group.group_members[0]}),'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['truncated group',e=>both(e,s=>s.group.total_count=3),'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['unknown member status',e=>both(e,s=>s.group.group_members[1].status='queued'),'HOLD_NATIVE_LOCK_UNVERIFIED'],
 ['queue membership drift',e=>{e.after.group.group_members.pop();e.after.group.total_count--},'HOLD_NATIVE_LOCK_DRIFT'],
];
for(const [name,mutate,state] of cases)test(name,()=>{const e=fixture();mutate(e);verify(e,state)});
test('valid synthetic lock is observation only',()=>verify(fixture(),'BROKER_LOCK_AND_CATALOG_OBSERVED_NO_ADMISSION'));
test('group ordering not used as a lease or priority',()=>{const e=fixture();e.after.group.group_members.reverse();verify(e,'BROKER_LOCK_AND_CATALOG_OBSERVED_NO_ADMISSION')});
test('repeat event has no side effects or authority',()=>{const e=fixture();assert.deepEqual(verify(e,'BROKER_LOCK_AND_CATALOG_OBSERVED_NO_ADMISSION'),verify(e,'BROKER_LOCK_AND_CATALOG_OBSERVED_NO_ADMISSION'))});
test('catalog completion alone cannot grant admission',()=>verify(fixture(),'PREDECESSOR_CATALOG_CLOSURE_OBSERVED',observePredecessorClosure));
test('missing input',()=>verify(undefined,'HOLD_INVALID_INPUT'));
test('catalog race: exit instead of waiting under lock; later observation still grants no permission',()=>{const e=fixture();both(e,s=>s.release.target_commitish=pack);verify(e,'HOLD_CATALOG_NOT_CONFIRMED');both(e,s=>s.release.target_commitish=head);verify(e,'BROKER_LOCK_AND_CATALOG_OBSERVED_NO_ADMISSION')});

// GitHub may create the attempt record after execution started on reruns.
test('installer rerun clocks differ but original identity and no-authority boundary remain',()=>{const e=fixture();both(e,s=>{s.installer.run_attempt=2;s.installer.run_started_at='2026-11-29T12:13:00Z';s.installer.updated_at='2026-11-29T12:14:00Z'});e.installerAttempt=structuredClone(e.before.installer);e.installerAttempt.created_at='2026-11-29T12:13:03Z';e.installerAttempt.updated_at='2026-11-29T12:14:01Z';for(const j of e.installerJobs.jobs)j.run_attempt=2;verify(e,'PREDECESSOR_CATALOG_CLOSURE_OBSERVED',observePredecessorClosure);for(const mutate of [x=>x.head_sha=head,x=>x.run_attempt=1,x=>x.run_started_at=stamp,x=>x.created_at='2026-11-29T12:11:00Z',x=>x.updated_at='2026-11-29T12:12:59Z',x=>x.created_at='2026-11-31T12:13:03Z']){const c=structuredClone(e);mutate(c.installerAttempt);verify(c,'HOLD_INSTALLER_ATTEMPT',observePredecessorClosure)}});

test('native persistent identity uses canonical raw Git blob and never downgrades malformed metadata',async()=>{
 const {createHash}=await import('node:crypto');
 const {collectStableReleaseIdentity}=await import('./release-reservation-observation.mjs');
 const e=fixture(),treeSha='c'.repeat(40);e.stableCommit.tree={sha:treeSha};
 const record={schema:'mid.release-identity.v2',repository:repo.full_name,repositoryId:repo.id,version:e.version,pr:100,baseSha:'1'.repeat(40),headSha:'2'.repeat(40),mergeSha:pack,mergeTreeSha:'3'.repeat(40),workflowSha:'4'.repeat(40),sourceRunId:600,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:pack,projection:'mid.prebuild-source.v1',sourceInventorySha256:'c'.repeat(64),sourcePaths:12}};
 const bytes=Buffer.from(JSON.stringify(record,null,2)+'\n'),oid=createHash('sha1').update(Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes])).digest('hex');
 const tree={sha:treeSha,truncated:false,tree:[{path:'.mid/release-identity.json',type:'blob',mode:'100644',sha:oid}]},blob={sha:oid,encoding:'base64',size:bytes.length,content:bytes.toString('base64')};
 const get=async p=>{if(p==='git/trees/'+treeSha+'?recursive=1')return tree;if(p==='git/blobs/'+oid)return blob;throw Error('unexpected GET');};
 assert.deepEqual(await collectStableReleaseIdentity(e.stableCommit,get),record);e.releaseIdentity=record;
 const closure=observePredecessorClosure(e);assert.equal(closure.state,'PREDECESSOR_CATALOG_CLOSURE_OBSERVED');assert.equal(Object.hasOwn(closure,'packageSha'),false);assert.equal(closure.eventSha,pack);
 for(const mutate of [()=>tree.truncated=true,()=>tree.tree[0].mode='100755',()=>blob.content=Buffer.from('bad').toString('base64'),()=>blob.sha='f'.repeat(40)]){
  const before=structuredClone({tree,blob});mutate();await assert.rejects(collectStableReleaseIdentity(e.stableCommit,get));Object.assign(tree,before.tree);Object.assign(blob,before.blob);
 }
 tree.tree=[];assert.equal(await collectStableReleaseIdentity(e.stableCommit,get),null);
});
