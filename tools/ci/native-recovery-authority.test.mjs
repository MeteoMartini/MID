import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {validateReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';
import {NATIVE_RECOVERY_ROOT as root,NATIVE_RECOVERY_MAIN as base,NATIVE_RECOVERY_STABLE as stable,validateNativeRecoveryShape,recoveryStableSha,verifyNativeRecoveryAuthority} from './native-recovery-authority.mjs';
const own={id:1305110795,full_name:'MeteoMartini/MID'},head='b'.repeat(40),merge='c'.repeat(40),rootSha='d'.repeat(40);
function fixture(){
 const identity={schema:'mid.release-identity.v2',repository:own.full_name,repositoryId:own.id,pr:1165,version:'0.9.85.604',baseSha:base,workflowSha:base,headSha:head,mergeSha:merge,mergeTreeSha:'e'.repeat(40),sourceRunId:100,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:merge,projection:'mid.prebuild-source.v1',sourceInventorySha256:'f'.repeat(64),sourcePaths:4400,recovery:{stableSha:stable,predecessorRunId:48964386335,rootRunId:300,rootSha,failedBotRunId:200}}};
 const manifest={operation:'recover',pr:1165,headSha:head,baseSha:base,sourceRunId:100,failedBotRunId:200};
 const challenge='MID-RECOVERY-V1 '+rootSha+' '+createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
 const data={
 'actions/runs/300':{id:300,run_attempt:1,path:'.github/workflows/release-train-preflight.yml',event:'workflow_dispatch',head_branch:root,head_sha:rootSha,repository:own,head_repository:own,status:'in_progress',conclusion:null,run_started_at:'2026-12-12T13:00:00Z',updated_at:'2026-12-12T13:00:01Z'},
 'actions/runs/300/approvals':[{state:'approved',user:{id:75040651},comment:challenge,environments:[{id:7,name:'mid-release-maintenance'}]}],
 ['branches/'+root]:{name:root,protected:true,commit:{sha:rootSha}},
 'rulesets/28641040':{id:28641040,name:'MID Protected Recovery Root',source:own.full_name,source_type:'Repository',created_at:'2026-12-03T08:36:14.553Z',updated_at:'2026-12-03T08:36:14.597Z',target:'branch',enforcement:'active',bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}],rules:[{type:'deletion'},{type:'non_fast_forward'},{type:'update'}],conditions:{ref_name:{exclude:[],include:['refs/heads/'+root]}}},
 'actions/runs/48964386335':{id:48964386335,run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_sha:base,status:'completed',conclusion:'failure',repository:own,head_repository:own},
 'actions/runs/200':{id:200,run_attempt:1,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:base,status:'completed',conclusion:'failure',repository:own,head_repository:own}
 };let reads=0;return {identity,data,get:async p=>{reads++;assert.ok(Object.hasOwn(data,p),'unmodelled GET '+p);return structuredClone(data[p]);},count:()=>reads};
}
test('native recovery preserves actual PR base and distinct promoted Stable; grants no write authority',async()=>{const f=fixture();assert.equal(validateReleaseIdentity(f.identity),true);assert.equal(validateNativeRecoveryShape(f.identity).stableSha,stable);assert.equal(recoveryStableSha(f.identity),stable);assert.notEqual(f.identity.baseSha,stable);const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.writeAuthorized,false);assert.equal(r.releaseAuthorized,false);assert.equal(f.count(),12);});
test('ordinary identities retain exact existing base semantics',()=>{const f=fixture();delete f.identity.transport.recovery;assert.equal(validateReleaseIdentity(f.identity),true);assert.equal(recoveryStableSha(f.identity),base);});
for(const [name,mutate] of [
 ['foreign PR',f=>f.identity.pr++],['changed promoted Stable',f=>f.identity.transport.recovery.stableSha=head],['different failed predecessor',f=>f.identity.transport.recovery.predecessorRunId++],['different base',f=>f.identity.baseSha=head],['different workflow',f=>f.identity.workflowSha=head],['unknown recovery field',f=>f.identity.transport.recovery.extra=true],
 ['normal publisher impersonates root',f=>f.data['actions/runs/300'].path='.github/workflows/agent-source-release.yml'],['untrusted root branch',f=>f.data['actions/runs/300'].head_branch='chatgpt/untrusted'],['wrong root commit',f=>f.data['actions/runs/300'].head_sha=head],['foreign repository',f=>f.data['actions/runs/300'].repository={id:7}],['second root attempt',f=>f.data['actions/runs/300'].run_attempt=2],['drifted protected root',f=>f.data['branches/'+root].commit.sha=head],['unprotected root',f=>f.data['branches/'+root].protected=false],
 ['approval missing',f=>f.data['actions/runs/300/approvals']=[]],['wrong approver',f=>f.data['actions/runs/300/approvals'][0].user.id=7],['approval challenge drift',f=>f.data['actions/runs/300/approvals'][0].comment+='x'],['wrong environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].name='other'],
 ['disabled root guard',f=>f.data['rulesets/28641040'].enforcement='disabled'],['App root bypass',f=>f.data['rulesets/28641040'].bypass_actors.push({actor_id:5059236,actor_type:'Integration',bypass_mode:'always'})],['root exclusions',f=>f.data['rulesets/28641040'].conditions.ref_name.exclude=['refs/heads/*']],
 ['retried predecessor',f=>f.data['actions/runs/48964386335'].run_attempt=2],['successful predecessor',f=>f.data['actions/runs/48964386335'].conclusion='success'],['running failed publisher',f=>f.data['actions/runs/200'].status='in_progress'],['different publisher base',f=>f.data['actions/runs/200'].head_sha=head]
])test('recovery denies '+name,async()=>{const f=fixture();mutate(f);await assert.rejects(verifyNativeRecoveryAuthority({...f,requireRunning:true}),/MID_NATIVE_RECOVERY_/);});
test('root final-readback drift remains a terminal denial',async()=>{const f=fixture();let reads=0;const get=f.get;f.get=p=>{if(++reads===7)f.data['branches/'+root].commit.sha=head;return get(p);};await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_NATIVE_RECOVERY_/);});
test('completed root may be audited, never used to dispatch again',async()=>{const f=fixture();f.data['actions/runs/300'].status='completed';f.data['actions/runs/300'].conclusion='success';await verifyNativeRecoveryAuthority(f);await assert.rejects(verifyNativeRecoveryAuthority({...f,requireRunning:true}),/ROOT_RUN/);});

import {dispatchNativeInstallerOnce} from './native-installer-dispatch.mjs';
import {readFileSync} from 'node:fs';
import {claimIdentity} from './cd-atomic-claim.mjs';
function dispatchFixture(){
 const f=fixture(),i=f.identity,bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
 const bytes=Buffer.from(JSON.stringify({version:'0.9.85.603'}));
 const hash=createHash('sha1').update(Buffer.from('blob '+bytes.length+'\0')).update(bytes).digest('hex');
 const profile=readFileSync(new URL('../../ci/github/staged/native-install-mid.yml',import.meta.url));
 const branch='chatgpt/v0.9.85.604-native-fixture-recovery';
 Object.assign(f.data,{
  ['contents/package.json?ref='+base]:{type:'file',path:'package.json',sha:hash,size:bytes.length,encoding:'base64',content:bytes.toString('base64')},
  'pulls/1165':{number:1165,state:'closed',merged:true,draft:false,merged_by:bot,merge_commit_sha:i.mergeSha,head:{sha:i.headSha,ref:branch,repo:own},base:{sha:base,ref:'main',repo:own}},
  'actions/runs/100':{id:100,run_attempt:1,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',status:'completed',conclusion:'success',head_sha:head,head_branch:branch,repository:own,head_repository:own},
  ['git/commits/'+merge]:{sha:merge,tree:{sha:i.mergeTreeSha},parents:[{sha:base}],message:'MID Agent-Release PR #1165'},
  'actions/workflows/315863138':{id:315863138,path:'.github/workflows/install-mid.yml',state:'active'},
  ['contents/.github/workflows/install-mid.yml?ref='+merge]:{type:'file',path:'.github/workflows/install-mid.yml',sha:createHash('sha1').update('blob '+profile.length+'\0').update(profile).digest('hex')},
  ['actions/workflows/315863138/runs?head_sha='+merge+'&per_page=100']:{total_count:0,workflow_runs:[]},
  'branches/main':{protected:true,commit:{sha:merge}},'branches/mid-stable':{protected:true,commit:{sha:stable}},
  'actions/runs/400':{id:400,workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:merge,repository:own,head_repository:own,actor:bot,triggering_actor:bot,run_attempt:1}
 });
 const claims=[],posts=[],receipts=[];
 const get=async p=>p.startsWith('git/ref/tags/mid-cd-claims/installer-dispatch/')?{status:404,data:{message:'Not Found',documentation_url:'https://docs.github.com/rest/git/refs'}}:{status:200,data:await f.get(p)};
 const args={identity:i,branch,publisherRunId:300,publisherAttempt:1,get,post:async(p,b)=>{posts.push([p,b]);return {status:200,data:{workflow_run_id:400,run_url:'https://api.github.com/repos/MeteoMartini/MID/actions/runs/400',html_url:'https://github.com/MeteoMartini/MID/actions/runs/400'}}},acquire:async(scope,owner)=>{claims.push([scope,owner]);return {acquired:true,ref:claimIdentity(scope).ref,commitSha:'f'.repeat(40)};},verifyClaim:async()=>{},recordReceipt:async r=>receipts.push(r)};
 return {...f,args,claims,posts,receipts};
}
test('native recovery dispatch keeps actual merge base, promoted Stable and typed root owner separate',async()=>{const f=dispatchFixture(),r=await dispatchNativeInstallerOnce(f.args);assert.equal(r.runId,400);assert.equal(f.claims.length,1);assert.equal(f.claims[0][0].baseSha,base);assert.equal(f.claims[0][1],'native-recovery-dispatch:300:1:100');assert.equal(f.posts.length,1);assert.equal(f.posts[0][1].inputs.expected_event_sha,merge);assert.equal(Object.hasOwn(f.posts[0][1].inputs,'expected_package_sha'),false);assert.equal(f.receipts[0].releaseIdentity.transport.recovery.stableSha,stable);});
for(const [name,mutate] of [
 ['missing native owner approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['wrong root publisher',f=>f.args.publisherRunId=200],
 ['wrong promoted Stable',f=>f.data['branches/mid-stable'].commit.sha=base],
 ['existing Installer',f=>f.data['actions/workflows/315863138/runs?head_sha='+merge+'&per_page=100']={total_count:1,workflow_runs:[{id:400}]}]
])test('recovery '+name+' prevents both reservation and POST',async()=>{const f=dispatchFixture();mutate(f);await assert.rejects(dispatchNativeInstallerOnce(f.args));assert.equal(f.claims.length,0);assert.equal(f.posts.length,0);});
test('recovery final Stable drift after reservation prevents POST',async()=>{const f=dispatchFixture(),acquire=f.args.acquire;f.args.acquire=async(...args)=>{const r=await acquire(...args);f.data['branches/mid-stable'].commit.sha=head;return r;};await assert.rejects(dispatchNativeInstallerOnce(f.args),/REF_DRIFT/);assert.equal(f.claims.length,1);assert.equal(f.posts.length,0);});
test('recovery unknown POST result never retries or replenishes its claim',async()=>{const f=dispatchFixture();let posts=0;f.args.post=async()=>{posts++;throw Error('response lost');};await assert.rejects(dispatchNativeInstallerOnce(f.args),/POST_UNKNOWN/);assert.equal(posts,1);assert.equal(f.claims.length,1);assert.equal(f.receipts.length,0);});

test('App-hidden root actors require the exact owner-verified policy snapshot',async()=>{const f=fixture();delete f.data['rulesets/28641040'].bypass_actors;await verifyNativeRecoveryAuthority(f);f.data['rulesets/28641040'].updated_at='2026-12-03T08:36:14.598Z';await assert.rejects(verifyNativeRecoveryAuthority(f),/ROOT_POLICY/);});

// Real host adapter: root proof endpoints and a measured 42+24 read ceiling.
import {nativeObservationGet} from './native-installer-observation.mjs';
import {createInstallerApi} from './mid-installer-dispatch.mjs';
test('typed recovery GET adapter admits only exact owner-root proof endpoints within 66 reads',async()=>{
 const f=fixture(),paths=[],fetcher=async(url,o)=>{assert.equal(o.method,'GET');assert.equal(o.redirect,'error');paths.push(url);const r=new Response('{}',{headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;};
 const get=nativeObservationGet({GH_TOKEN:'x'.repeat(12)},fetcher,f.identity);
 for(const p of ['branches/'+root,'rulesets/28641040','actions/runs/300/approvals'])await get(p);
 for(let i=3;i<66;i++)await get('branches/main');
 await assert.rejects(get('branches/main'),/REQUEST_LIMIT/);assert.equal(paths.length,66);
 for(const p of ['actions/runs/301/approvals','rulesets/1','branches/other','actions/runs/300/rerun'])await assert.rejects(async()=>get(p),/GET_PATH/);
 assert.equal(paths.length,66);
});
test('ordinary adapter cannot read recovery proof endpoints and preserves 42-read bound',async()=>{
 let calls=0;const get=nativeObservationGet({GH_TOKEN:'x'.repeat(12)},async(url)=>{calls++;const r=new Response('{}',{headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;});
 for(const p of ['branches/'+root,'rulesets/28641040','actions/runs/300/approvals'])await assert.rejects(async()=>get(p),/GET_PATH/);
 for(let i=0;i<42;i++)await get('branches/main');await assert.rejects(get('branches/main'),/REQUEST_LIMIT/);assert.equal(calls,42);
});
test('additional recovery read budget cannot authorize a mutation',async()=>{
 let calls=0;const api=createInstallerApi({GH_TOKEN:'x'.repeat(12)},async()=>{calls++;throw Error('must not fetch')},{nativeRecoveryReadOnly:true});
 for(const method of ['POST','PUT','PATCH','DELETE'])await assert.rejects(api(method,'branches/main',{}),/RECOVERY_READ_ONLY/);assert.equal(calls,0);
});

test('second exact counterrelease class preserves original failure, new base and new publisher epoch',async()=>{
 const f=fixture(),next='92304ec4639aeeb4c1ac5c98d786df2d330cc9de';
 f.identity.pr=1170;f.identity.baseSha=next;f.identity.workflowSha=next;
 f.data['actions/runs/200'].head_sha=next;
 const manifest={operation:'recover',pr:1170,headSha:head,baseSha:next,sourceRunId:100,failedBotRunId:200};
 f.data['actions/runs/300/approvals'][0].comment='MID-RECOVERY-V1 '+rootSha+' '+createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
 assert.equal(validateReleaseIdentity(f.identity),true);assert.equal((await verifyNativeRecoveryAuthority({...f,requireRunning:true})).stableSha,stable);
 // The old failed installer remains bound to its true 9fb epoch, never alias 923.
 f.data['actions/runs/48964386335'].head_sha=next;
 await assert.rejects(verifyNativeRecoveryAuthority({...f,requireRunning:true}),/PREDECESSOR/);
});
test('new base cannot be attached to historical PR1165 or an unrelated PR',()=>{for(const pr of [1165,1171]){const f=fixture();f.identity.pr=pr;f.identity.baseSha='92304ec4639aeeb4c1ac5c98d786df2d330cc9de';f.identity.workflowSha=f.identity.baseSha;assert.throws(()=>validateReleaseIdentity(f.identity),/SHAPE/);}});

import {workerIncident,independentWorkerIncident} from './worker-counterrelease-admission.mjs';
function workerAuthorityFixture(incident=workerIncident,version='0.9.85.609'){
 const f=fixture(),i=f.identity,r=i.transport.recovery;
 i.pr=incident.pr;i.version=version;i.baseSha=incident.main;i.workflowSha=i.baseSha;
 r.stableSha=incident.stable;r.predecessorRunId=incident.installer;
 f.data['actions/runs/'+incident.installer]={...f.data['actions/runs/48964386335'],id:incident.installer,head_sha:incident.merge};
 r.failedBotRunId=incident.publisher;
 f.data['actions/runs/'+incident.publisher]={...f.data['actions/runs/200'],id:incident.publisher,head_sha:incident.stable,conclusion:'success'};
 const m={operation:'recover',pr:i.pr,headSha:i.headSha,baseSha:i.baseSha,sourceRunId:i.sourceRunId,failedBotRunId:incident.publisher};
 f.data['actions/runs/300/approvals'][0].comment='MID-RECOVERY-V1 '+rootSha+' '+createHash('sha256').update(JSON.stringify(m)).digest('hex');
 return f;
}
test('exact .609 Worker counterrelease keeps installed base, original failed event and promoted Stable distinct',async()=>{
 const f=workerAuthorityFixture();assert.equal(validateReleaseIdentity(f.identity),true);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});
 assert.equal(r.stableSha,workerIncident.stable);assert.equal(r.writeAuthorized,false);assert.equal(r.releaseAuthorized,false);
});
for(const [name,mutate] of [
 ['foreign PR',f=>f.identity.pr++],['old version',f=>f.identity.version='0.9.85.608'],
 ['unrelated successful publisher',f=>f.identity.transport.recovery.failedBotRunId=200],
 ['old Source reused',f=>f.identity.sourceRunId=workerIncident.source],
 ['different original publisher outcome',f=>f.data['actions/runs/'+workerIncident.publisher].conclusion='failure'],
 ['installed base as failed event',f=>f.data['actions/runs/'+workerIncident.installer].head_sha=workerIncident.main],
 ['replayed failed attempt',f=>f.data['actions/runs/'+workerIncident.installer].run_attempt=2],
 ['missing actual approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['broader root bypass',f=>f.data['rulesets/28641040'].bypass_actors.push({actor_id:5059236,actor_type:'Integration',bypass_mode:'always'})]
])test('.609 authority rejects '+name,async()=>{const f=workerAuthorityFixture();mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_NATIVE_RECOVERY_/);});

test('actual .609 dispatch uses fresh claims and one POST with original .608 provenance, new Source and distinct Stable',async()=>{
 const f=dispatchFixture(),w=workerAuthorityFixture(),i=w.identity,branch='codex/v0.9.85.609-worker-visibility';
 Object.assign(f.data,w.data);f.args.identity=i;f.args.branch=branch;
 const bytes=Buffer.from(JSON.stringify({version:'0.9.85.608'}));
 f.data['contents/package.json?ref='+i.baseSha]={type:'file',path:'package.json',sha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),size:bytes.length,encoding:'base64',content:bytes.toString('base64')};
 f.data['pulls/1191']={...f.data['pulls/1165'],number:1191,head:{sha:i.headSha,ref:branch,repo:own},base:{sha:i.baseSha,ref:'main',repo:own}};
 f.data['actions/runs/100'].head_branch=branch;
 f.data['git/commits/'+merge].parents=[{sha:i.baseSha}];f.data['git/commits/'+merge].message='MID Agent-Release PR #1191';
 f.data['branches/mid-stable'].commit.sha=workerIncident.stable;
 const result=await dispatchNativeInstallerOnce(f.args);
 assert.equal(result.runId,400);assert.equal(f.claims.length,1);assert.equal(f.posts.length,1);
 assert.equal(f.claims[0][0].version,'0.9.85.608');assert.equal(f.claims[0][0].baseSha,workerIncident.main);
 assert.equal(f.receipts[0].releaseIdentity.transport.recovery.failedBotRunId,workerIncident.publisher);
 assert.equal(f.receipts[0].releaseIdentity.sourceRunId,100);assert.notEqual(i.sourceRunId,workerIncident.source);
 assert.equal(f.receipts[0].releaseIdentity.transport.recovery.predecessorRunId,workerIncident.installer);
});

test('.612 authority requires the exact original .611 installer and successful publisher',async()=>{
 const f=workerAuthorityFixture(independentWorkerIncident,'0.9.85.612');
 assert.equal(validateReleaseIdentity(f.identity),true);
 const observed=await verifyNativeRecoveryAuthority(f);
 assert.equal(observed.stableSha,independentWorkerIncident.stable);
 assert.equal(observed.releaseAuthorized,false);
 const wrong=workerAuthorityFixture(independentWorkerIncident,'0.9.85.612');
 wrong.identity.sourceRunId=independentWorkerIncident.source;
 await assert.rejects(verifyNativeRecoveryAuthority(wrong),/MID_NATIVE_RECOVERY_SHAPE/);
});

import {independentPagesIncident as pagesIncident} from './worker-counterrelease-admission.mjs';
function pagesRecoveryFixture(){
 const f=fixture(),i=pagesIncident;
 Object.assign(f.identity,{pr:i.pr,version:i.version,baseSha:i.main,workflowSha:i.main,sourceRunId:999});
 Object.assign(f.identity.transport.recovery,{stableSha:i.stable,predecessorRunId:i.installer,failedBotRunId:i.publisher});
 const m={operation:'recover',pr:i.pr,headSha:head,baseSha:i.main,sourceRunId:999,failedBotRunId:i.publisher};
 f.data['actions/runs/300/approvals'][0].comment='MID-RECOVERY-V1 '+rootSha+' '+createHash('sha256').update(JSON.stringify(m)).digest('hex');
 f.data['actions/runs/'+i.installer]={...f.data['actions/runs/48964386335'],id:i.installer,head_sha:i.merge};
 f.data['actions/runs/'+i.publisher]={...f.data['actions/runs/200'],id:i.publisher,path:i.publisherPath,event:i.publisherEvent,head_sha:i.publisherHead,conclusion:'success'};
 return f;
}
test('Pages incident binds original successful protected recovery and failed Installer',async()=>{
 const f=pagesRecoveryFixture();assert.equal(validateReleaseIdentity(f.identity),true);
 const result=await verifyNativeRecoveryAuthority({...f,requireRunning:true});
 assert.equal(result.stableSha,pagesIncident.stable);assert.equal(result.releaseAuthorized,false);assert.equal(result.writeAuthorized,false);
});
for(const [field,value] of [['path','.github/workflows/agent-source-release.yml'],['event','workflow_run'],['head_sha',stable],['run_attempt',2]])test('Pages recovery rejects changed original publisher '+field,async()=>{
 const f=pagesRecoveryFixture();f.data['actions/runs/'+pagesIncident.publisher][field]=value;
 await assert.rejects(verifyNativeRecoveryAuthority(f),/FAILED_PUBLISHER/);
});

import {browserIncident} from './browser-predeploy-recovery.mjs';
test('.616 predeploy original successful publisher and failed Installer bind actual new owner approval',async()=>{
 const f=workerAuthorityFixture(browserIncident,browserIncident.version);
 const result=await verifyNativeRecoveryAuthority({...f,requireRunning:true});
 assert.equal(result.stableSha,browserIncident.stable);assert.equal(result.releaseAuthorized,false);
 const wrong=workerAuthorityFixture(browserIncident,browserIncident.version);wrong.identity.sourceRunId=browserIncident.source;
 await assert.rejects(verifyNativeRecoveryAuthority(wrong),/MID_NATIVE_RECOVERY_SHAPE/);
});

import {signerIncident,signerSourcePaths} from '../recovery/signer-616-observe.mjs';
function signerAuthorityFixture(){
 const f=workerAuthorityFixture({...signerIncident,pr:9999,merge:signerIncident.main},signerIncident.version);
 const i=f.identity,r=i.transport.recovery;
 Object.assign(f.data['actions/runs/'+signerIncident.publisher],{head_sha:signerIncident.previousRoot,head_branch:signerIncident.rootBranch,workflow_id:401901750,path:signerIncident.publisherPath,event:signerIncident.publisherEvent});
 Object.assign(f.data['actions/runs/'+signerIncident.installer],{head_branch:'main',workflow_id:315863138});
 f.data['actions/runs/300/approvals'][0].environments[0].id=29405966480;
 const pin={schema:'mid.worker-recovery-candidate.v1',pr:i.pr,baseSha:i.baseSha,stableSha:r.stableSha,headSha:i.headSha,treeSha:i.mergeTreeSha,files:signerSourcePaths.map(path=>({path,sha:'a'.repeat(40)}))};
 const path='tools/recovery/worker-candidate-pins.json',key='contents/'+path+'?ref='+r.rootSha;
 const setPin=p=>{const bytes=Buffer.from(JSON.stringify({signerPredeploy:p}));f.data[key]={type:'file',path,encoding:'base64',size:bytes.length,sha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),content:bytes.toString('base64')};};
 setPin(pin);return {...f,pin,setPin,key};
}
test('Signer counterrelease identity requires a new owner-approved exact root pin and never grants authority by reading',async()=>{
 const f=signerAuthorityFixture();assert.equal(validateReleaseIdentity(f.identity),true);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,signerIncident.stable);assert.equal(r.writeAuthorized,false);assert.equal(r.releaseAuthorized,false);assert.equal(f.count(),14);
});
for(const [name,mutate] of [
 ['missing exact pin',f=>f.setPin(undefined)],['wrong pin PR',f=>{f.pin.pr++;f.setPin(f.pin);}],['wrong pin Head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],['wrong pin Tree',f=>{f.pin.treeSha='1'.repeat(40);f.setPin(f.pin);}],['extra pin file',f=>{f.pin.files.push({path:'unrelated',sha:'1'.repeat(40)});f.setPin(f.pin);}],['forged pin digest',f=>f.data[f.key].sha='1'.repeat(40)],['previous Source',f=>f.identity.sourceRunId=signerIncident.source],['wrong original publisher branch',f=>f.data['actions/runs/'+signerIncident.publisher].head_branch='main'],['wrong original workflow',f=>f.data['actions/runs/'+signerIncident.installer].workflow_id=1],['wrong owner environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].id=7]
])test('Signer authority denies '+name,async()=>{const f=signerAuthorityFixture();mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|616_SIGNER)_/);});

import {targetCaptureIncident as tci,targetCapturePaths} from './target-capture-recovery.mjs';
function targetCaptureAuthorityFixture(){
 const f=fixture(),r=f.identity.transport.recovery;
 Object.assign(f.identity,{pr:tci.pr,version:tci.version,baseSha:tci.main,workflowSha:tci.main});
 Object.assign(r,{stableSha:tci.stable,predecessorRunId:tci.installer,failedBotRunId:tci.publisher});
 const m={operation:'recover',pr:f.identity.pr,headSha:f.identity.headSha,baseSha:f.identity.baseSha,sourceRunId:f.identity.sourceRunId,failedBotRunId:tci.publisher};
 f.data['actions/runs/300/approvals'][0].comment='MID-RECOVERY-V1 '+rootSha+' '+createHash('sha256').update(JSON.stringify(m)).digest('hex');
 f.data['actions/runs/300/approvals'][0].environments[0].id=29405966480;
 f.data['actions/runs/'+tci.installer]={id:tci.installer,run_attempt:1,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_sha:tci.main,status:'completed',conclusion:'failure',repository:own,head_repository:own};
 f.data['actions/runs/'+tci.publisher]={id:tci.publisher,run_attempt:1,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:tci.stable,status:'completed',conclusion:'success',repository:own,head_repository:own};
 const pin={schema:'mid.worker-recovery-candidate.v1',pr:tci.pr,baseSha:tci.main,stableSha:tci.stable,headSha:f.identity.headSha,treeSha:f.identity.mergeTreeSha,files:targetCapturePaths.map(path=>({path,sha:'a'.repeat(40)}))};
 const key='contents/tools/recovery/worker-candidate-pins.json?ref='+rootSha;
 const setPin=value=>{const bytes=Buffer.from(JSON.stringify({targetCapture622:value}));f.data[key]={type:'file',path:'tools/recovery/worker-candidate-pins.json',size:bytes.length,encoding:'base64',sha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),content:bytes.toString('base64')};};
 setPin(pin);return {...f,pin,key,setPin};
}
test('exact .622 capture recovery requires new native owner approval and exact independently protected candidate pin',async()=>{const f=targetCaptureAuthorityFixture();assert.equal(validateReleaseIdentity(f.identity),true);assert.equal(recoveryStableSha(f.identity),tci.stable);const result=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(result.releaseAuthorized,false);assert.equal(result.writeAuthorized,false);assert.equal(f.count(),14);});
for(const [name,change]of [
 ['different future PR',f=>f.identity.pr++],['old original Source proof',f=>f.identity.sourceRunId=tci.source],['foreign failed installer',f=>f.identity.transport.recovery.predecessorRunId++],
 ['transferred owner approval',f=>f.data['actions/runs/300/approvals'][0].comment+='old'],['different Environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].id=7],
 ['missing owner source pin',f=>f.setPin(undefined)],['wrong pin source',f=>{f.pin.headSha='a'.repeat(40);f.setPin(f.pin);}],['wrong pin tree',f=>{f.pin.treeSha='a'.repeat(40);f.setPin(f.pin);}],['extra pin field',f=>{f.pin.extra=true;f.setPin(f.pin);}],['missing pin file',f=>{f.pin.files.pop();f.setPin(f.pin);}],['foreign pin path',f=>{f.pin.files[0].path='unrelated';f.setPin(f.pin);}],
 ['failed original publisher',f=>f.data['actions/runs/'+tci.publisher].conclusion='failure'],['different publisher source',f=>f.data['actions/runs/'+tci.publisher].head_sha=tci.main],['second failed installer attempt',f=>f.data['actions/runs/'+tci.installer].run_attempt=2]
])test('.622 native authority denies '+name,async()=>{const f=targetCaptureAuthorityFixture();change(f);await assert.rejects(verifyNativeRecoveryAuthority({...f,requireRunning:true}),/MID_NATIVE_RECOVERY_|MID_NATIVE_TARGET_CAPTURE_/);});

import {inventoryIncident,inventoryRecoveryPaths,readInventoryRecoveryPin} from './native-inventory-recovery.mjs';
import {pagesFinalizerBaselineIncident as p1517,pagesFinalizerBaselinePaths as paths1517} from './native-inventory-recovery.mjs';
const p1523Original=JSON.parse(readFileSync(new URL('./fixtures/mid-pages-1517-prebuild-original.json',import.meta.url),'utf8'));
const p1523=p1523Original.incident,paths1523=p1523Original.paths;
const p1526Original=JSON.parse(readFileSync(new URL('./fixtures/mid-pages-1523-prebuild-original.json',import.meta.url),'utf8'));
const p1526=p1526Original.incident;
function prebuildAuthority(incident,paths,pinKey){
 const f=inventoryAuthorityFixture(incident,paths);
 f.data['actions/runs/'+incident.installer].run_attempt=3;
 Object.assign(f.data['actions/runs/'+incident.publisher],{path:incident.publisherPath,head_sha:incident.publisherHead,event:incident.publisherEvent});
 f.setPin=value=>{const b=Buffer.from(JSON.stringify({[pinKey]:value}));f.data[f.key]={type:'file',path:'tools/recovery/worker-candidate-pins.json',size:b.length,encoding:'base64',sha:createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),content:b.toString('base64')};};f.setPin(f.pin);
 return f;
}
function authority1517(){return prebuildAuthority(p1517,paths1517,'pagesFinalizerBaseline')}
function authority1523(){return prebuildAuthority(p1523,paths1523,'pagesLogCapture')}
function authority1526(){return prebuildAuthority(p1526,p1526Original.paths,'pagesWebProof')}
test('1526 authority requires its own new Root and exact exhausted original before native dispatch',async()=>{
 const f=authority1526();assert.equal(validateReleaseIdentity(f.identity),true);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,p1526.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
test('1517 authority binds exhausted native installer, successful original Root publisher and a fresh personal pin',async()=>{
 const f=authority1517();assert.equal(validateReleaseIdentity(f.identity),true);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,p1517.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [label,make,incident] of [['1517',authority1517,p1517],['1523',authority1523,p1523],['1526',authority1526,p1526]])for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong pin head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],
 ['extra path',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['consumed previous root',f=>f.identity.transport.recovery.rootSha=incident.previousRoot],
 ['missing approval',f=>f.data['actions/runs/300/approvals']=[]],['old challenge',f=>f.data['actions/runs/300/approvals'][0].comment+='old'],
 ['wrong environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].id=7],
 ['unexhausted installer',f=>f.data['actions/runs/'+incident.installer].run_attempt=2],['successful installer',f=>f.data['actions/runs/'+incident.installer].conclusion='success'],
 ['foreign predecessor',f=>f.identity.transport.recovery.predecessorRunId++],['old Source',f=>f.identity.sourceRunId=incident.source],
 ['ordinary publisher',f=>f.data['actions/runs/'+incident.publisher].path='.github/workflows/agent-source-release.yml'],
 ['wrong publisher head',f=>f.data['actions/runs/'+incident.publisher].head_sha=incident.stable],
 ['wrong publisher event',f=>f.data['actions/runs/'+incident.publisher].event='workflow_run'],
 ['failed publisher',f=>f.data['actions/runs/'+incident.publisher].conclusion='failure']
])test(label+' authority denies '+name,async()=>{const f=make();mutate(f);await assert.rejects(verifyNativeRecoveryAuthority({...f,requireRunning:true}),/MID_NATIVE_RECOVERY_|MID_NATIVE_INVENTORY_/);});
const legacyInventoryIncident=inventoryIncident,legacyInventoryPaths=inventoryRecoveryPaths;
function inventoryAuthorityFixture(inventoryIncident=legacyInventoryIncident,inventoryRecoveryPaths=legacyInventoryPaths){
 const f=workerAuthorityFixture({...inventoryIncident,merge:inventoryIncident.main},inventoryIncident.version);
 const i=f.identity,r=i.transport.recovery;
 const pin={schema:'mid.worker-recovery-candidate.v1',pr:i.pr,baseSha:i.baseSha,stableSha:r.stableSha,headSha:i.headSha,treeSha:i.mergeTreeSha,files:inventoryRecoveryPaths.map(path=>({path,sha:'a'.repeat(40)}))};
 const key='contents/tools/recovery/worker-candidate-pins.json?ref='+r.rootSha;
 const setPin=value=>{const b=Buffer.from(JSON.stringify({[inventoryIncident.pr===1513?'finalizerReadback':inventoryIncident.version==='2026.12.26.2'?'claimName2':inventoryIncident.version==='0.9.85.694'?'pagesBaseline694':inventoryIncident.version==='0.9.85.666'?'cssCheckpoint666':inventoryIncident.version==='0.9.85.663'?'runStatus663':inventoryIncident.version==='0.9.85.662'?'dispatchHold662':inventoryIncident.pr===1308?'mapBudget656':inventoryIncident.pr===1286?'inventory649':inventoryIncident.pr===1258?'inventory634':'inventory623']:value}));f.data[key]={type:'file',path:'tools/recovery/worker-candidate-pins.json',size:b.length,encoding:'base64',sha:createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),content:b.toString('base64')};};setPin(pin);
 f.data['actions/runs/300/approvals'][0].environments[0].id=29405966480;
 return {...f,pin,setPin,key};
}
test('exact .623 inventory counterrelease requires original failure and fresh personal owner/tree pin',async()=>{
 const f=inventoryAuthorityFixture();assert.equal(validateReleaseIdentity(f.identity),true);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,inventoryIncident.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [name,mutate]of [
 ['missing owner pin',f=>f.setPin(undefined)],['wrong pin head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],
 ['extra path',f=>{f.pin.files.push({path:'unrelated',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['pin blob forged',f=>f.data[f.key].sha='1'.repeat(40)],['previous root',f=>f.identity.transport.recovery.rootSha=inventoryIncident.previousRoot],
 ['old Source reused',f=>f.identity.sourceRunId=inventoryIncident.source],['wrong environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].id=7],
 ['missing personal approval',f=>f.data['actions/runs/300/approvals']=[]],['old Installer rerun',f=>f.data['actions/runs/'+inventoryIncident.installer].run_attempt=2],
 ['original claim repurposed',f=>f.identity.transport.recovery.failedBotRunId=200]
])test('.623 inventory authority denies '+name,async()=>{const f=inventoryAuthorityFixture();mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});

import {inventory634Incident,inventory634Paths} from './native-inventory-recovery.mjs';
test('.634 authority requires its own owner pin, exact original incident and personal native approval',async()=>{const f=inventoryAuthorityFixture(inventory634Incident,inventory634Paths);assert.equal(validateReleaseIdentity(f.identity),true);const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,inventory634Incident.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);});
for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],
 ['extra scope',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['old root',f=>f.identity.transport.recovery.rootSha=inventory634Incident.previousRoot],
 ['missing owner approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['wrong environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].id=7],
 ['original installer retry',f=>f.data['actions/runs/'+inventory634Incident.installer].run_attempt=2],
 ['reused old Source',f=>f.identity.sourceRunId=inventory634Incident.source]
])test('.634 authority rejects '+name,async()=>{const f=inventoryAuthorityFixture(inventory634Incident,inventory634Paths);mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});

import {inventory649Incident,inventory649Paths} from './native-inventory-recovery.mjs';
test('.649 authority requires its own owner pin, exact original incident and personal native approval',async()=>{const f=inventoryAuthorityFixture(inventory649Incident,inventory649Paths);assert.equal(validateReleaseIdentity(f.identity),true);const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,inventory649Incident.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);});
for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],
 ['extra scope',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['old root',f=>f.identity.transport.recovery.rootSha=inventory649Incident.previousRoot],
 ['missing owner approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['wrong environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].id=7],
 ['original installer retry',f=>f.data['actions/runs/'+inventory649Incident.installer].run_attempt=2],
 ['reused old Source',f=>f.identity.sourceRunId=inventory649Incident.source]
])test('.649 authority rejects '+name,async()=>{const f=inventoryAuthorityFixture(inventory649Incident,inventory649Paths);mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});

import {mapBudget656Incident,mapBudget656Paths} from './native-inventory-recovery.mjs';
test('.656 map-budget recovery requires its own new native owner approval, original incident and exact independent head/tree pin',async()=>{
 const f=inventoryAuthorityFixture(mapBudget656Incident,mapBudget656Paths);assert.equal(validateReleaseIdentity(f.identity),true);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,mapBudget656Incident.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],
 ['wrong tree',f=>{f.pin.treeSha='1'.repeat(40);f.setPin(f.pin);}],
 ['extra scope',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['old root',f=>f.identity.transport.recovery.rootSha=mapBudget656Incident.previousRoot],
 ['missing native owner approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['transferred owner approval',f=>f.data['actions/runs/300/approvals'][0].comment+='old'],
 ['wrong environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].id=7],
 ['original Installer retry',f=>f.data['actions/runs/'+mapBudget656Incident.installer].run_attempt=2],
 ['reused old Source',f=>f.identity.sourceRunId=mapBudget656Incident.source],
 ['different failed publisher',f=>f.identity.transport.recovery.failedBotRunId++],
 ['different incident PR',f=>f.identity.pr++]
])test('.656 native recovery authority rejects '+name,async()=>{const f=inventoryAuthorityFixture(mapBudget656Incident,mapBudget656Paths);mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});

import {dispatchHold662Incident as hold662,dispatchHold662Paths} from './native-inventory-recovery.mjs';
function hold662Fixture(){
 // No installer exists for this incident; the typed predecessor is the original successful Source gate.
 const f=inventoryAuthorityFixture({...hold662,installer:hold662.predecessor},dispatchHold662Paths);
 Object.assign(f.data['actions/runs/'+hold662.predecessor],{path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',head_sha:hold662.originalHead,conclusion:'success'});
 f.data['actions/runs/'+hold662.publisher].conclusion='failure';
 return f;
}
test('.662 dispatch-hold recovery binds the original Source, the failed publisher, a new pin and a new personal approval',async()=>{
 const f=hold662Fixture();assert.equal(validateReleaseIdentity(f.identity),true);assert.equal(recoveryStableSha(f.identity),hold662.stable);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,hold662.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],['wrong tree',f=>{f.pin.treeSha='1'.repeat(40);f.setPin(f.pin);}],
 ['extra scope',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['old root',f=>f.identity.transport.recovery.rootSha=hold662.previousRoot],
 ['missing native owner approval',f=>f.data['actions/runs/300/approvals']=[]],['transferred owner approval',f=>f.data['actions/runs/300/approvals'][0].comment+='old'],
 ['wrong environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].id=7],
 ['reused old Source',f=>f.identity.sourceRunId=hold662.source],
 ['invented installer predecessor',f=>f.data['actions/runs/'+hold662.predecessor].path='.github/workflows/install-mid.yml'],
 ['foreign predecessor head',f=>f.data['actions/runs/'+hold662.predecessor].head_sha=hold662.main],
 ['failed original Source',f=>f.data['actions/runs/'+hold662.predecessor].conclusion='failure'],
 ['successful publisher',f=>f.data['actions/runs/'+hold662.publisher].conclusion='success'],
 ['different failed publisher',f=>f.identity.transport.recovery.failedBotRunId++],['different incident PR',f=>f.identity.pr++]
])test('.662 native recovery authority rejects '+name,async()=>{const f=hold662Fixture();mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});

import {runStatus663Incident as status663,runStatus663Paths} from './native-inventory-recovery.mjs';
test('.663 authority requires its own pin, the exact failed Installer and a new personal approval',async()=>{
 const f=inventoryAuthorityFixture(status663,runStatus663Paths);assert.equal(validateReleaseIdentity(f.identity),true);assert.equal(recoveryStableSha(f.identity),status663.stable);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,status663.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],['extra scope',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['old root',f=>f.identity.transport.recovery.rootSha=status663.previousRoot],['missing personal approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['transferred approval',f=>f.data['actions/runs/300/approvals'][0].comment+='old'],['retried installer',f=>f.data['actions/runs/'+status663.installer].run_attempt=2],
 ['successful installer',f=>f.data['actions/runs/'+status663.installer].conclusion='success'],['reused old Source',f=>f.identity.sourceRunId=status663.source],['different incident PR',f=>f.identity.pr++]
])test('.663 authority rejects '+name,async()=>{const f=inventoryAuthorityFixture(status663,runStatus663Paths);mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});

import {cssCheckpoint666Incident as css666,cssCheckpoint666Paths} from './native-inventory-recovery.mjs';
test('.666 authority requires its own pin, the exact failed Installer and a new personal approval',async()=>{
 const f=inventoryAuthorityFixture(css666,cssCheckpoint666Paths);assert.equal(validateReleaseIdentity(f.identity),true);assert.equal(recoveryStableSha(f.identity),css666.stable);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,css666.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],['extra scope',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['old root',f=>f.identity.transport.recovery.rootSha=css666.previousRoot],['missing personal approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['transferred approval',f=>f.data['actions/runs/300/approvals'][0].comment+='old'],['retried installer',f=>f.data['actions/runs/'+css666.installer].run_attempt=2],
 ['successful installer',f=>f.data['actions/runs/'+css666.installer].conclusion='success'],['reused old Source',f=>f.identity.sourceRunId=css666.source],['different incident PR',f=>f.identity.pr++]
])test('.666 authority rejects '+name,async()=>{const f=inventoryAuthorityFixture(css666,cssCheckpoint666Paths);mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});

import {pagesBaseline694Incident as baseline694,pagesBaseline694Paths} from './native-inventory-recovery.mjs';
const authority694=()=>{const f=inventoryAuthorityFixture(baseline694,pagesBaseline694Paths);f.data['actions/runs/'+baseline694.installer].run_attempt=2;return f;};
test('.694 authority requires its own pin, the exactly once repeated Installer and a new personal approval',async()=>{
 const f=authority694();assert.equal(validateReleaseIdentity(f.identity),true);assert.equal(recoveryStableSha(f.identity),baseline694.stable);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,baseline694.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],['extra scope',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['old root',f=>f.identity.transport.recovery.rootSha=baseline694.previousRoot],['missing personal approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['transferred approval',f=>f.data['actions/runs/300/approvals'][0].comment+='old'],['first installer attempt',f=>f.data['actions/runs/'+baseline694.installer].run_attempt=1],
 ['third installer attempt',f=>f.data['actions/runs/'+baseline694.installer].run_attempt=3],['successful installer',f=>f.data['actions/runs/'+baseline694.installer].conclusion='success'],
 ['reused old Source',f=>f.identity.sourceRunId=baseline694.source],['different incident PR',f=>f.identity.pr++]
])test('.694 authority rejects '+name,async()=>{const f=authority694();mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});
import {claimName2Incident as claim2,claimName2Paths} from './native-inventory-recovery.mjs';
function claim2Fixture(){
 // Main equals Stable: the publisher stopped before its reservation, so the predecessor is the original Source gate.
 const f=inventoryAuthorityFixture({...claim2,installer:claim2.predecessor},claimName2Paths);
 Object.assign(f.data['actions/runs/'+claim2.predecessor],{path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',head_sha:claim2.originalHead,conclusion:'success'});
 f.data['actions/runs/'+claim2.publisher].conclusion='failure';
 return f;
}
test('2026.12.26.2 claim-name recovery binds the original Source, the failed publisher, a new pin and a new personal approval',async()=>{
 const f=claim2Fixture();assert.equal(validateReleaseIdentity(f.identity),true);assert.equal(recoveryStableSha(f.identity),claim2.main);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,claim2.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [name,mutate] of [
 ['missing pin',f=>f.setPin(undefined)],['wrong head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],['extra scope',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['old root',f=>f.identity.transport.recovery.rootSha=claim2.previousRoot],['missing personal approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['transferred approval',f=>f.data['actions/runs/300/approvals'][0].comment+='old'],['reused old Source',f=>f.identity.sourceRunId=claim2.source],
 ['foreign predecessor head',f=>f.data['actions/runs/'+claim2.predecessor].head_sha=claim2.main],['successful publisher',f=>f.data['actions/runs/'+claim2.publisher].conclusion='success'],
 ['different incident PR',f=>f.identity.pr++]
])test('2026.12.26.2 claim-name authority rejects '+name,async()=>{const f=claim2Fixture();mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});


import {finalizerReadbackIncident as f28,finalizerReadbackPaths as paths28} from './native-inventory-recovery.mjs';
function authority28(){
 const f=inventoryAuthorityFixture(f28,paths28);
 f.data['actions/runs/'+f28.installer].head_sha=f28.installerHead;
 f.data['actions/runs/'+f28.publisher].head_sha=f28.publisherHead;
 return f;
}
test('post-installed finalizer authority keeps installer event and publisher base distinct from current Stable',async()=>{
 const f=authority28();assert.equal(validateReleaseIdentity(f.identity),true);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,f28.stable);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
});
for(const [name,mutate] of [
 ['old root',f=>f.identity.transport.recovery.rootSha=f28.previousRoot],['missing owner pin',f=>f.setPin(undefined)],
 ['wrong owner head',f=>{f.pin.headSha='1'.repeat(40);f.setPin(f.pin);}],
 ['extra scope',f=>{f.pin.files.push({path:'src/App.tsx',sha:'1'.repeat(40)});f.setPin(f.pin);}],
 ['missing native owner approval',f=>f.data['actions/runs/300/approvals']=[]],
 ['wrong native environment',f=>f.data['actions/runs/300/approvals'][0].environments[0].id=7],
 ['installer uses installed SHA',f=>f.data['actions/runs/'+f28.installer].head_sha=f28.main],
 ['publisher uses current Stable',f=>f.data['actions/runs/'+f28.publisher].head_sha=f28.stable],
 ['replayed installer attempt',f=>f.data['actions/runs/'+f28.installer].run_attempt=2],
 ['original source reused',f=>f.identity.sourceRunId=f28.source]
])test('post-installed finalizer authority denies '+name,async()=>{const f=authority28();mutate(f);await assert.rejects(verifyNativeRecoveryAuthority(f),/MID_(?:NATIVE_RECOVERY|NATIVE_INVENTORY)_/);});

test('1523 native authority binds the new original Root, exhausted attempts, pin and personal approval',async()=>{
 const f=authority1523();assert.equal(validateReleaseIdentity(f.identity),true);
 const result=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(result.stableSha,p1523.stable);assert.equal(result.releaseAuthorized,false);assert.equal(result.writeAuthorized,false);
});

test('1562 exact original installer epoch and personally approved candidate pin',async()=>{
 const {readFileSync}=await import('node:fs');
 const x=JSON.parse(readFileSync(new URL('./fixtures/mid-worker-1556-postinstall-original.json',import.meta.url),'utf8')),i=x.incident;
 const f=inventoryAuthorityFixture(i,x.paths);
 f.data['actions/runs/'+i.installer]=structuredClone(x.installer);
 f.data['actions/runs/'+i.publisher]=structuredClone(x.publisher);
 const b=Buffer.from(JSON.stringify({workerOverride:f.pin}));
 f.data[f.key]={type:'file',path:'tools/recovery/worker-candidate-pins.json',size:b.length,encoding:'base64',sha:createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),content:b.toString('base64')};
 assert.equal(validateReleaseIdentity(f.identity),true);
 const r=await verifyNativeRecoveryAuthority({...f,requireRunning:true});assert.equal(r.stableSha,i.stable);assert.equal(r.releaseAuthorized,false);
 f.data['actions/runs/'+i.installer].head_sha=i.main;
 await assert.rejects(verifyNativeRecoveryAuthority({...f,requireRunning:true}),/MID_NATIVE_RECOVERY_PREDECESSOR/);
});
