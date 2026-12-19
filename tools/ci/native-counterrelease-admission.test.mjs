import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {counterrelease as i,counterreleasePaths,qualifyNativeCounterrelease} from './native-counterrelease-admission.mjs';
import {claimIdentity} from './cd-atomic-claim.mjs';
const head='a'.repeat(40),synthetic='b'.repeat(40),own={id:1305110795,full_name:'MeteoMartini/MID'},h=(a,b)=>createHash(a).update(b).digest('hex');
function fixture(){
 const rules=JSON.parse(readFileSync(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url))).rules;
 const steps=[['Echte native Freigabe und unabhängige Source-Prüfung vor Token-Minting','success'],['Vorhandene Release-App ausschließlich für MID','success'],['Erneut prüfen, einmal reservieren/mergen und bestehenden Bot fortsetzen','failure'],['Unveränderlichen Wartungsbeleg sichern','skipped'],['Native typisierte Dispatchquittung sichern','skipped']].map(([name,conclusion])=>({name,conclusion}));
 const data={
 'branches/main':{name:'main',protected:true,commit:{sha:i.main}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:i.stable}},
 ['pulls/'+i.pr]:{number:i.pr,state:'open',merged:false,head:{sha:head,ref:'chatgpt/v0.9.85.604-native-postmerge-counterrelease',repo:own},base:{ref:'main',sha:i.main,repo:own},merge_commit_sha:synthetic,changed_files:counterreleasePaths.length},
 ['git/commits/'+i.main]:{sha:i.main,tree:{sha:i.tree},parents:[{sha:i.parent}]},
 'pulls/1165':{number:1165,state:'closed',merged:true,draft:false,merge_commit_sha:i.main,head:{sha:i.priorHead,repo:own},base:{sha:i.parent,repo:own},merged_by:{id:333327823},merged_at:'2026-12-12T15:59:44Z'},
 ['pulls/'+i.pr+'/files?per_page=100']:counterreleasePaths.map(filename=>({filename,status:'modified',sha:'c'.repeat(40)})),
 ['git/commits/'+synthetic]:{sha:synthetic,parents:[{sha:i.main},{sha:head}],tree:{sha:'d'.repeat(40)}},
 ['actions/runs/'+i.rootRun]:{id:i.rootRun,run_attempt:1,path:'.github/workflows/release-train-preflight.yml',head_sha:i.root,head_branch:'chatgpt/v0.9.85.562-protected-recovery',event:'workflow_dispatch',status:'completed',conclusion:'failure',repository:own,head_repository:own},
 ['actions/runs/'+i.rootRun+'/attempts/1/jobs?per_page=100']:{total_count:4,jobs:[[150693896934,'recovery_plan','success'],[150693898761,'Änderungen gegen den aktuellen GitHub-Stand prüfen','skipped'],[150694426349,'protected_recovery','failure'],[150694427517,'protected_ab_image','skipped']].map(([id,name,conclusion])=>({id,name,conclusion,status:'completed',run_id:i.rootRun,run_attempt:1,head_sha:i.root,steps:id===150694426349?steps:[]}))},
 ['actions/runs/'+i.rootRun+'/artifacts?per_page=100']:{total_count:0,artifacts:[]},
 ['actions/workflows/315863138/runs?head_sha='+i.main+'&per_page=100']:{total_count:0,workflow_runs:[]},
 ['actions/runs/'+i.failedBot]:{id:i.failedBot,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:i.parent,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'failure',repository:own,head_repository:own},
 'rulesets/28565059':rules[0],'rulesets/28564924':rules[1]
 };
 for(const kind of ['source','dispatch']){
  const scope={kind:kind==='source'?'source-merge':'installer-dispatch',pr:1165,version:'0.9.85.603',epochSha:i.parent,baseSha:i.parent,headSha:kind==='source'?i.priorHead:i.main,round:0},identity=claimIdentity(scope),commit=kind==='source'?i.sourceClaim:i.dispatchClaim;
  const record={schema:'mid.atomic-claim-record.v2',repository:own.full_name,...identity,owner:(kind==='source'?'native-recovery-source:':'native-recovery-dispatch:')+i.rootRun+':1'+(kind==='source'?'':':'+i.sourceRun),actionAuthorized:false,releaseAuthorized:false};
  const bytes=Buffer.from(JSON.stringify(record,null,2)+'\n'),blob=h('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes]));
  data['git/ref/'+identity.ref.slice(5)]={ref:identity.ref,object:{type:'commit',sha:commit}};
  data['commits/'+commit]={sha:commit,author:{id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'},parents:[{sha:kind==='source'?i.parent:i.main}],files:[{filename:'.mid/cd-claim.json',status:'added',sha:blob}],commit:{verification:{verified:true,reason:'valid'},message:'MID CD claim '+h('sha256',bytes)}};
  data['git/blobs/'+blob]={sha:blob,encoding:'base64',size:bytes.length,content:bytes.toString('base64')};
 }
 let reads=0;return {data,options:{head,synthetic,prNumber:i.pr,event:'pull_request',get:async p=>{reads++;assert.ok(Object.hasOwn(data,p),'unmodelled GET '+p);return structuredClone(data[p]);}},count:()=>reads};
}
test('new counterrelease verifies exact prior merge, failed pre-POST root, signed claims and empty native inventory twice',async()=>{const f=fixture(),r=await qualifyNativeCounterrelease(f.options);assert.deepEqual(r,{schema:'mid.native-repair-admission.v1',main:i.main,stable:i.stable,head,synthetic,qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false});assert.equal(f.count(),40);});
const mutations=[
 ['main drift',d=>d['branches/main'].commit.sha=head],['stable drift',d=>d['branches/mid-stable'].commit.sha=head],['unprotected main',d=>d['branches/main'].protected=false],
 ['foreign candidate',d=>d['pulls/'+i.pr].head.repo={id:1}],['different head',d=>d['pulls/'+i.pr].head.sha=synthetic],['wrong candidate base',d=>d['pulls/'+i.pr].base.sha=head],['merged candidate',d=>d['pulls/'+i.pr].merged=true],
 ['wrong base tree',d=>d['git/commits/'+i.main].tree.sha=head],['wrong base parent',d=>d['git/commits/'+i.main].parents[0].sha=head],['prior PR unmerged',d=>d['pulls/1165'].merged=false],['foreign prior merge actor',d=>d['pulls/1165'].merged_by.id=7],
 ['unexpected source path',d=>d['pulls/'+i.pr+'/files?per_page=100'][0].filename='src/App.tsx'],['hidden rename',d=>d['pulls/'+i.pr+'/files?per_page=100'][0].previous_filename='src/App.tsx'],['missing source path',d=>d['pulls/'+i.pr+'/files?per_page=100'].pop()],
 ['wrong synthetic base',d=>d['git/commits/'+synthetic].parents[0].sha=head],['root retried',d=>d['actions/runs/'+i.rootRun].run_attempt=2],['root changed',d=>d['actions/runs/'+i.rootRun].head_sha=head],['root successful',d=>d['actions/runs/'+i.rootRun].conclusion='success'],
 ['incomplete original jobs',d=>d['actions/runs/'+i.rootRun+'/attempts/1/jobs?per_page=100'].jobs.pop()],['different failure phase',d=>d['actions/runs/'+i.rootRun+'/attempts/1/jobs?per_page=100'].jobs[2].steps[0].conclusion='failure'],
 ['receipt exists',d=>{d['actions/runs/'+i.rootRun+'/artifacts?per_page=100']={total_count:1,artifacts:[{}]};}],['installer inventory exists',d=>{d['actions/workflows/315863138/runs?head_sha='+i.main+'&per_page=100']={total_count:1,workflow_runs:[{}]};}],['incomplete empty inventory',d=>{delete d['actions/workflows/315863138/runs?head_sha='+i.main+'&per_page=100'].workflow_runs;}],
 ['unsigned dispatch claim',d=>d['commits/'+i.dispatchClaim].commit.verification.verified=false],['dispatch claim reassigned',d=>d['commits/'+i.dispatchClaim].author.id=7],['source claim wrong parent',d=>d['commits/'+i.sourceClaim].parents[0].sha=head],['claim policy weakened',d=>d['rulesets/28564924'].enforcement='disabled']
];
for(const [name,mutate]of mutations)test('counterrelease denies '+name,async()=>{const f=fixture();mutate(f.data);await assert.rejects(qualifyNativeCounterrelease(f.options),/MID_NATIVE_COUNTERRELEASE_/);});
test('counterrelease semantic second-read drift fails closed',async()=>{const f=fixture(),get=f.options.get;let reads=0;f.options.get=async p=>{if(p==='branches/main'&&++reads===2)f.data[p].commit.sha=head;return get(p);};await assert.rejects(qualifyNativeCounterrelease(f.options));});
test('counterrelease context excludes unrelated PR and manual dispatch before reads',async()=>{for(const patch of [{prNumber:1165},{event:'workflow_dispatch'},{head:'bad'}]){const f=fixture();await assert.rejects(qualifyNativeCounterrelease({...f.options,...patch}));assert.equal(f.count(),0);}});

function claimFixture(f,kind){const c=f.data['commits/'+(kind==='source'?i.sourceClaim:i.dispatchClaim)],blob=f.data['git/blobs/'+c.files[0].sha];return {c,blob,rewrite:mutate=>{const record=JSON.parse(Buffer.from(blob.content,'base64').toString('utf8'));mutate(record);const bytes=Buffer.from(JSON.stringify(record,null,2)+'\n'),sha=h('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes]));c.files[0].sha=sha;f.data['git/blobs/'+sha]={sha,encoding:'base64',size:bytes.length,content:bytes.toString('base64')};c.commit.message='MID CD claim '+h('sha256',bytes);}};}
for(const kind of ['source','dispatch'])for(const [name,mutate] of [
 ['unsigned',x=>x.c.commit.verification.verified=false],['unverified reason',x=>x.c.commit.verification.reason='unknown'],
 ['foreign author ID',x=>x.c.author.id=7],['foreign author login',x=>x.c.author.login='other'],['non-Bot author',x=>x.c.author.type='User'],
 ['wrong parent',x=>x.c.parents[0].sha=head],['extra parent',x=>x.c.parents.push({sha:head})],
 ['blob encoding',x=>x.blob.encoding='utf-8'],['blob size',x=>x.blob.size++],['blob bytes',x=>x.blob.content=Buffer.from('tampered').toString('base64')],['blob object ID',x=>x.blob.sha=head],
 ['record owner',x=>x.rewrite(r=>r.owner+=':other')],['record scope',x=>x.rewrite(r=>r.scope.pr=1170)],['record authority',x=>x.rewrite(r=>r.actionAuthorized=true)],['record schema',x=>x.rewrite(r=>r.schema='other')],
 ['commit digest',x=>x.c.commit.message+='x'],['claim path',x=>x.c.files[0].filename='other'],['claim status',x=>x.c.files[0].status='removed'],['extra file',x=>x.c.files.push({...x.c.files[0]})]
])test('counterrelease denies '+kind+' claim '+name,async()=>{const f=fixture();mutate(claimFixture(f,kind));await assert.rejects(qualifyNativeCounterrelease(f.options),/MID_NATIVE_COUNTERRELEASE_CLAIM_/);});
for(const [name,mutate]of [
 ['ID',r=>r.id++],['attempt',r=>r.run_attempt=2],['path',r=>r.path='.github/workflows/other.yml'],['head',r=>r.head_sha=head],['branch',r=>r.head_branch='other'],['event',r=>r.event='workflow_dispatch'],['status',r=>r.status='in_progress'],['conclusion',r=>r.conclusion='success'],['repository',r=>r.repository={id:1}],['head repository',r=>r.head_repository={id:1}]
])test('counterrelease denies original failed publisher '+name,async()=>{const f=fixture();mutate(f.data['actions/runs/'+i.failedBot]);await assert.rejects(qualifyNativeCounterrelease(f.options),/FAILED_BOT/);});
import {AB_TRIGGER_PATHS,inspectABTriggerFiles,abRunPrBound} from './protected-build-ab.mjs';
test('new counterrelease verifier and countertests always trigger complete A/B and both managed workflow mirrors',()=>{for(const path of ['tools/ci/native-counterrelease-admission.mjs','tools/ci/native-counterrelease-admission.test.mjs']){assert.ok(AB_TRIGGER_PATHS.includes(path));for(const status of ['added','modified','removed'])assert.deepEqual(inspectABTriggerFiles([{filename:path,status}],1),[path]);assert.deepEqual(inspectABTriggerFiles([{filename:'unrelated',previous_filename:path,status:'renamed'}],1),[path]);for(const workflow of ['ci/github/workflows/build-parity-qualification.yml','.github/workflows/build-parity-qualification.yml'])assert.ok(readFileSync(workflow,'utf8').includes('      - '+path+'\n'));}});

// Original attempt-2 clocks from run48998706908. The promotion association is
// synthetic test data; these checks grant no merge, promotion or retry authority.
function promotionClockFixture(){
 const source='f7eec86b2e29dcd397d34b54a39a0682c4b203ae';
 const run={id:48998706908,run_number:160,run_attempt:2,head_sha:source,head_branch:'chatgpt/v0.9.85.604-native-postmerge-counterrelease',
  workflow_id:401926482,path:'.github/workflows/build-parity-qualification.yml',event:'pull_request',name:'A/B fixture',status:'completed',conclusion:'success',
  repository:structuredClone(own),head_repository:structuredClone(own),pull_requests:[{number:1170}],
  created_at:'2026-12-12T16:37:48Z',run_started_at:'2026-12-12T17:01:21Z',updated_at:'2026-12-12T17:25:04Z'};
 const attempt={...structuredClone(run),created_at:'2026-12-12T17:01:22Z'};
 const association={id:1234,number:1170,headSha:source,headBranch:run.head_branch,baseBranch:'main',baseSha:i.main,mergeSha:'f'.repeat(40),mergedAt:'2026-12-12T20:00:00Z',repositoryId:own.id};
 return {run,attempt,options:{headSha:source,prNumber:1170,association,globalRun:run}};
}
test('post-promotion native attempt clock binds the unchanged original global run rather than a creation-before-start tolerance',()=>{
 const f=promotionClockFixture(),before=JSON.stringify(f),{globalRun,...globalOptions}=f.options;
 assert.equal(abRunPrBound(f.run,globalOptions),true);
 assert.equal(abRunPrBound(f.attempt,globalOptions),false,'a secondary record cannot authenticate its own run clock');
 assert.equal(abRunPrBound(f.attempt,f.options),true);
 assert.equal(JSON.stringify(f),before,'all original timestamp bytes remain unchanged');
 assert.equal(abRunPrBound(f.attempt,{headSha:f.options.headSha,prNumber:1170}),true,'premerge PR binding is unchanged');
});
for(const updated of ['2026-12-12T17:25:03Z','2026-12-12T17:25:05Z','2026-12-12T17:25:04.000Z'])test('post-promotion independent attempt metadata update stays causally before merge: '+updated,()=>{
 const f=promotionClockFixture();f.attempt.updated_at=updated;const before=JSON.stringify(f);
 assert.equal(abRunPrBound(f.attempt,f.options),true);assert.equal(JSON.stringify(f),before);
});
test('post-promotion attempt creation at global completion admits a later original metadata update',()=>{
 const f=promotionClockFixture();f.attempt.created_at=f.run.updated_at;f.attempt.updated_at='2026-12-12T17:25:06Z';
 const before=JSON.stringify(f);assert.equal(abRunPrBound(f.attempt,f.options),true);assert.equal(JSON.stringify(f),before);
});
for(const [name,mutate] of [
 ['missing global record',f=>delete f.options.globalRun],['null global record',f=>f.options.globalRun=null],
 ['different run number',f=>f.attempt.run_number++],['noncanonical completion instant',f=>f.attempt.updated_at='2026-12-12 17:25:05Z'],
 ['different run ID',f=>f.run.id++],['different attempt',f=>f.run.run_attempt++],['different workflow',f=>f.run.workflow_id++],
 ['different source',f=>f.run.head_sha='e'.repeat(40)],['different branch',f=>f.run.head_branch='other'],
 ['foreign global repository',f=>f.run.repository={id:1}],['foreign global head repository',f=>f.run.head_repository={id:1}],
 ['different global PR',f=>f.run.pull_requests=[{number:1165}]],
 ['secondary used as global',f=>f.options.globalRun=structuredClone(f.attempt)],
 ['invalid global chronology',f=>f.run.created_at='2026-12-12T17:01:22Z'],
 ['attempt predates global creation',f=>f.attempt.created_at='2026-12-12T16:37:47Z'],
 ['attempt created after completion',f=>f.attempt.created_at='2026-12-12T17:25:05Z'],
 ['attempt created after global completion with later own update',f=>{f.attempt.created_at='2026-12-12T17:25:05Z';f.attempt.updated_at='2026-12-12T17:25:06Z';}],
 ['different start instant',f=>f.attempt.run_started_at='2026-12-12T17:01:20Z'],
 ['attempt completed before start',f=>f.attempt.updated_at='2026-12-12T17:01:20Z'],
 ['global completed after merge',f=>f.run.updated_at='2026-12-12T20:00:01Z'],
 ['attempt completed after merge',f=>f.attempt.updated_at='2026-12-12T20:00:01Z'],
 ['invalid timestamp',f=>f.attempt.created_at='unknown']
])test('post-promotion attempt association rejects '+name,()=>{
 const f=promotionClockFixture();mutate(f);assert.equal(abRunPrBound(f.attempt,f.options),false);
});
