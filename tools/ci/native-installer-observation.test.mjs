import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {claimIdentity} from './cd-atomic-claim.mjs';
import {observeNativeInstallerDispatch,nativeObservationGet,runNativeInstallerObservation} from './native-installer-observation.mjs';
import {historical601} from './git-native-shadow/native-claim-bridge-fixture.mjs';
import {observeHistoricalClaimBridge} from './git-native-shadow/native-claim-bridge-observer.mjs';
const REPO='MeteoMartini/MID',repo={id:1305110795,full_name:REPO},bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
const h=(kind,b)=>createHash(kind).update(b).digest('hex');
function fixture(stage='merge',workflowBytes=readFileSync(new URL('../../ci/github/staged/native-install-mid.yml',import.meta.url))){
 const root=mkdtempSync(join(tmpdir(),'mid-native-observation-test-'));
 const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 git('init','--quiet');git('config','user.name','Synthetic fixture');git('config','user.email','fixture@example.invalid');
 for(const name of ['package.json','package-lock.json','MID_BASELINE.json','MID_SOURCE_OF_TRUTH.md','src/index.js','worker/index.js','public/index.html','ios/App.swift']){mkdirSync(join(root,name,'..'),{recursive:true});writeFileSync(join(root,name),name==='package.json'?JSON.stringify({version:'0.9.85.603'}):'fixture '+name+'\n');}
 mkdirSync(join(root,'.github/workflows'),{recursive:true});writeFileSync(join(root,'.github/workflows/install-mid.yml'),workflowBytes);
 git('add','.');git('commit','--quiet','-m','base');const B=git('rev-parse','HEAD');
 writeFileSync(join(root,'src/index.js'),'changed native source\n');git('add','.');git('commit','--quiet','-m','MID Agent-Release PR #1164');const M=git('rev-parse','HEAD'),T=git('rev-parse','HEAD^{tree}'),H='e'.repeat(40),branch='chatgpt/v0.9.85.604-git-native-cutover';
 const helper=new URL('./git-native-shadow/',import.meta.url).pathname;
 const projection=JSON.parse(execFileSync('python3',['-I','-B','-c','import json,sys;sys.path.insert(0,sys.argv[1]);from git_tree_source import source_identity;print(json.dumps(source_identity(sys.argv[2],sys.argv[3])))',helper,root,M],{encoding:'utf8'}));
 const identity={schema:'mid.release-identity.v2',repository:REPO,repositoryId:repo.id,version:'0.9.85.604',pr:1164,baseSha:B,headSha:H,mergeSha:M,mergeTreeSha:T,workflowSha:B,sourceRunId:100,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:M,projection:projection.projection,sourceInventorySha256:projection.sourceInventorySha256,sourcePaths:projection.sourcePaths}};
 const scope={kind:'installer-dispatch',pr:1164,version:'0.9.85.603',epochSha:B,baseSha:B,headSha:M,round:0},ref=claimIdentity(scope).ref,C='1'.repeat(40),SC='2'.repeat(40);
 const receipt={schema:'mid.installer-dispatch-receipt.v2',state:'POST_RECEIPT_VALIDATED_READBACK_PENDING',runId:300,eventSha:M,releaseIdentity:identity,claimRef:ref,claimCommitSha:C,sourceRunId:100,publisherRunId:200,publisherAttempt:1,releaseAuthorized:false};
 const pr={number:1164,state:'closed',merged:true,draft:false,merged_by:bot,merged_at:'2026-12-12T00:02:00Z',merge_commit_sha:M,head:{sha:H,ref:branch,repo},base:{sha:B,ref:'main',repo}};
 const run={id:300,workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:M,repository:repo,head_repository:repo,actor:bot,triggering_actor:bot,run_attempt:1,status:'in_progress',conclusion:null};
 const records={
  'pulls/1164':pr,
  'actions/runs/100':{id:100,run_attempt:1,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',status:'completed',conclusion:'success',head_sha:H,head_branch:branch,repository:repo,head_repository:repo},
  'actions/runs/200':{id:200,run_attempt:1,workflow_id:358777143,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_branch:'main',head_sha:B,status:'completed',conclusion:'failure',repository:repo,head_repository:repo,run_started_at:'2026-12-12T00:00:00Z',updated_at:'2026-12-12T00:04:00Z'},
  ['git/commits/'+M]:{sha:M,tree:{sha:T},parents:[{sha:B}],message:'MID Agent-Release PR #1164'},
  ['contents/.github/workflows/install-mid.yml?ref='+M]:{type:'file',path:'.github/workflows/install-mid.yml',sha:h('sha1',Buffer.concat([Buffer.from('blob '+workflowBytes.length+'\0'),workflowBytes]))},
  ['actions/workflows/315863138/runs?head_sha='+M+'&per_page=100']:{total_count:1,workflow_runs:[run]},'actions/runs/300':run,
  'actions/runs/300/attempts/1/jobs?per_page=100':{total_count:1,jobs:[{id:400,name:'Release-Core, Build, Audit und iOS prüfen',run_id:300,run_attempt:1,head_sha:M,status:'in_progress',conclusion:null}]},
  'branches/main':{name:'main',protected:true,commit:{sha:M}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:B}}
 };
 const base=Buffer.from(JSON.stringify({version:'0.9.85.603'}));records['contents/package.json?ref='+B]={type:'file',path:'package.json',sha:h('sha1',Buffer.concat([Buffer.from('blob '+base.length+'\0'),base])),size:base.length,encoding:'base64',content:base.toString('base64')};
 const rules=JSON.parse(readFileSync(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url))).rules;
 for(const p of rules)records['rulesets/'+p.id]=p;
 const put=(scope,owner,sha,parent,time)=>{
  const id=claimIdentity(scope),record={schema:'mid.atomic-claim-record.v2',repository:REPO,...id,owner,actionAuthorized:false,releaseAuthorized:false},bytes=Buffer.from(JSON.stringify(record,null,2)+'\n'),blob=h('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes]));
  records['git/ref/'+id.ref.slice(5)]={ref:id.ref,object:{type:'commit',sha}};
  records['commits/'+sha]={sha,author:bot,parents:[{sha:parent}],files:[{filename:'.mid/cd-claim.json',status:'added',sha:blob}],commit:{author:{date:time},message:'MID CD claim '+h('sha256',bytes),verification:{verified:true,reason:'valid'}}};
  records['git/blobs/'+blob]={sha:blob,encoding:'base64',size:bytes.length,content:bytes.toString('base64')};
 };
 put(scope,'installer-dispatch:200:1:100',C,M,'2026-12-12T00:03:00Z');
 put({...scope,kind:'source-merge',headSha:H},'source-bot:200:1',SC,B,'2026-12-12T00:01:00Z');
 if(stage!=='merge'){
  mkdirSync(join(root,'.mid'));writeFileSync(join(root,'.mid/release-identity.json'),JSON.stringify(identity,null,2)+'\n');
  git('add','.');git('commit','--quiet','-m','Install MID v0.9.85.604');const I=git('rev-parse','HEAD'),IT=git('rev-parse','HEAD^{tree}');
  const bytes=Buffer.from(JSON.stringify(identity,null,2)+'\n'),blob=git('hash-object','.mid/release-identity.json');
  records['git/commits/'+I]={sha:I,tree:{sha:IT},parents:[{sha:M}]};
  records['git/trees/'+IT+'?recursive=1']={sha:IT,truncated:false,tree:[{path:'.mid/release-identity.json',type:'blob',mode:'100644',sha:blob,size:bytes.length}]};
  records['git/blobs/'+blob]={sha:blob,size:bytes.length,encoding:'base64',content:bytes.toString('base64')};
  records['commits/'+I]={sha:I,author:bot,committer:bot,parents:[{sha:M}],commit:{message:'Install MID v0.9.85.604',verification:{verified:false,reason:'unsigned'}}};
  records['branches/main'].commit.sha=I;if(stage==='promoted')records['branches/mid-stable'].commit.sha=I;
  git('checkout','--quiet',M);
 }
 const calls=[];
 const args={identity,branch,receipt,sourceRoot:root,get:async p=>{calls.push(p);assert.ok(Object.hasOwn(records,p),p);return {status:200,data:structuredClone(records[p])}}};
 return {args,records,calls,cleanup:()=>rmSync(root,{recursive:true,force:true})};
}
for(const [stage,want] of [['merge','MERGE_OBSERVED'],['installed','INSTALLED_REF_OBSERVED'],['promoted','PROMOTED_REF_OBSERVED']])test('native recovery tracks '+stage+' with original claims and raw Git, never release authority',async()=>{
 const f=fixture(stage);try{const r=await observeNativeInstallerDispatch(f.args);assert.equal(r.state,'OBSERVED_NATIVE_INSTALLER_TRACK_ONLY');assert.equal(r.deliveryStage,want);assert.equal(r.eventSha,f.args.identity.mergeSha);assert.equal(r.sourceProjectionVerified,true);assert.equal(r.receiptMatched,true);assert.equal(r.receiptOriginalVerified,false);for(const k of ['releaseAuthorized','replayAuthorized','writeAuthorized','claimAuthorized','reuseAuthorized','signatureVerified','productionChainVerified'])assert.equal(r[k],false);assert.equal(Object.hasOwn(r,'packageSha'),false);assert.ok(f.calls.length<=42,f.calls.length);assert.equal(f.calls.some(p=>/dispatches|rerun/.test(p)),false);}finally{f.cleanup();}
});
test('native recovery holds missing/conflicting receipt, forged claims, duplicate run, attempt and drift without mutation',async()=>{
 const cases=[
 f=>f.args.receipt=null,
 f=>f.args.receipt.packageSha=f.args.identity.mergeSha,
 f=>f.args.receipt.releaseIdentity={...f.args.identity,version:'0.9.85.605'},
 f=>f.args.receipt.eventSha=f.args.identity.baseSha,
 f=>f.args.receipt.publisherAttempt=2,
 f=>f.args.receipt.runId=301,
 f=>f.records['commits/'+'1'.repeat(40)].commit.verification.verified=false,
 f=>f.records['commits/'+'2'.repeat(40)].author={...bot,id:99},
 f=>f.records['actions/runs/200'].status='in_progress',
 f=>f.records['actions/runs/200'].head_sha=f.args.identity.headSha,
 f=>f.args.identity.workflowSha=f.args.identity.headSha,
 f=>f.records['actions/runs/100'].run_attempt=2,
 f=>f.records['contents/.github/workflows/install-mid.yml?ref='+f.args.identity.mergeSha].sha='f'.repeat(40),
 f=>f.records['commits/'+'1'.repeat(40)].files[0].sha='f'.repeat(40),
 f=>{const get=f.args.get;f.args.get=async p=>p.startsWith('git/ref/')?{status:403}:get(p);},
 f=>f.records['commits/'+'1'.repeat(40)].commit.author.date='2026-12-12T00:01:00Z',
 f=>f.records['rulesets/28564924'].enforcement='disabled',
 f=>{const p='actions/workflows/315863138/runs?head_sha='+f.args.identity.mergeSha+'&per_page=100';f.records[p].workflow_runs.push({...f.records['actions/runs/300'],id:301});f.records[p].total_count=2;},
 f=>f.records['actions/runs/300'].run_attempt=2,
 f=>{f.records['actions/runs/300'].status='completed';f.records['actions/runs/300'].conclusion='unverified';},
 f=>{f.records['actions/runs/300/attempts/1/jobs?per_page=100'].jobs[0].status='unverified';},
 f=>f.records['actions/runs/300/attempts/1/jobs?per_page=100'].total_count=2,
 f=>f.records['actions/runs/300/attempts/1/jobs?per_page=100'].jobs[0].head_sha=f.args.identity.baseSha,
 f=>f.records['branches/main'].commit.sha='f'.repeat(40),
 f=>f.args.identity.transport.sourceInventorySha256='f'.repeat(64),
 f=>{let n=0;const get=f.args.get;f.args.get=async p=>{const r=await get(p);if(p==='branches/main'&&++n===2)r.data.commit.sha='f'.repeat(40);return r;};},
 f=>{const get=f.args.get;let n=0;f.args.get=async p=>{const r=await get(p);if(p.startsWith('git/ref/tags/mid-cd-claims/installer-dispatch/')&&++n===2)r.data.object.sha='f'.repeat(40);return r;};},
 ];
 for(const mutate of cases){const f=fixture();try{mutate(f);await assert.rejects(observeNativeInstallerDispatch(f.args));assert.equal(f.calls.some(p=>/dispatches|rerun/.test(p)),false);}finally{f.cleanup();}}
});
test('native recovery wrapper rejects mutation and arbitrary endpoints before fetching',async()=>{
 let calls=0;const get=nativeObservationGet({GH_TOKEN:'x'.repeat(12)},async()=>{calls++;throw Error('must not fetch')});
 for(const p of ['https://foreign.invalid/','actions/workflows/315863138/dispatches','actions/runs/300/rerun','../branches/main','rulesets/1'])await assert.rejects(async()=>get(p));
 assert.equal(calls,0);await assert.rejects(runNativeInstallerObservation({identity:{}}));
});
test('historical Legacy observation remains on its original typed read-only path',async()=>{
 const f=historical601();const result=await observeHistoricalClaimBridge(f.args);assert.equal(result.state,'HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS');assert.equal(result.releaseAuthorized,false);assert.equal(result.replayAuthorized,false);
});

for(const stage of ['merge','installed','promoted'])test('native read-only host uses exact GET adapter within unchanged cap: '+stage,async()=>{
 const f=fixture(stage);try{const paths=[];const get=nativeObservationGet({GH_TOKEN:'x'.repeat(12)},async(url,options)=>{assert.equal(options.method,'GET');assert.equal(Object.hasOwn(options,'body'),false);assert.equal(options.redirect,'error');const path=url.split('/repos/MeteoMartini/MID/')[1];paths.push(path);assert.ok(Object.hasOwn(f.records,path),path);const r=new Response(JSON.stringify(f.records[path]),{status:200,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;});const result=await observeNativeInstallerDispatch({...f.args,get});assert.equal(result.state,'OBSERVED_NATIVE_INSTALLER_TRACK_ONLY');assert.ok(paths.length<=42,paths.length);if(stage!=='merge')assert.equal(paths.length,42);assert.equal(paths.some(p=>/dispatches|rerun/.test(p)),false);}finally{f.cleanup();}
});

test('native recovery may reobserve but cannot replay a failed Installer',async()=>{
 const f=fixture();try{const run=f.records['actions/runs/300'];run.status='completed';run.conclusion='failure';const job=f.records['actions/runs/300/attempts/1/jobs?per_page=100'].jobs[0];job.status='completed';job.conclusion='failure';const first=await observeNativeInstallerDispatch(f.args),second=await observeNativeInstallerDispatch(f.args);assert.deepEqual(first,second);assert.equal(first.runConclusion,'failure');assert.equal(first.replayAuthorized,false);assert.equal(first.releaseAuthorized,false);assert.equal(f.calls.some(p=>/dispatches|rerun/.test(p)),false);}finally{f.cleanup();}
});

test('native setup-node pin successor remains observation-only with original claims and raw Git',async()=>{
 const bytes=Buffer.from(readFileSync(new URL('./fixtures/native-install-mid-before-data-plane.yml',import.meta.url),'utf8').replaceAll('actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0','actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0'));
 assert.equal(h('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes])),'276f70cdf8e02c58b58a34c70200ca8b162cfeaf');
 const f=fixture('promoted',bytes);try{
  const r=await observeNativeInstallerDispatch(f.args);
  assert.equal(r.state,'OBSERVED_NATIVE_INSTALLER_TRACK_ONLY');assert.equal(r.deliveryStage,'PROMOTED_REF_OBSERVED');assert.equal(r.sourceProjectionVerified,true);
  for(const key of ['releaseAuthorized','replayAuthorized','writeAuthorized','claimAuthorized','reuseAuthorized','signatureVerified','productionChainVerified'])assert.equal(r[key],false);
  assert.equal(f.calls.some(p=>/dispatches|rerun/.test(p)),false);
 }finally{f.cleanup();}
});
