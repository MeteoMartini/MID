function independentProfileBeforeCutover(){
 const temp=mkdtempSync(join(tmpdir(),'mid-precutover-profile-'));
 try{
  const file=join(temp,'ci/github/workflows/install-mid.yml');mkdirSync(join(temp,'ci/github/workflows'),{recursive:true});
  writeFileSync(file,readFileSync(new URL('./fixtures/native-install-mid-before-data-plane.yml',import.meta.url)));
  execFileSync('git',['apply','--unidiff-zero','-'],{cwd:temp,input:readFileSync(new URL('../../docs/evidence/independent-data-installer.patch',import.meta.url)),stdio:'pipe'});
  return Buffer.from(readFileSync(file,'utf8').replaceAll('actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0','actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0'));
 }finally{rmSync(temp,{recursive:true,force:true})}
}
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {materializeNativeInstallerSource,nativeInstallerIdentity} from './native-installer-source.mjs';
import {dispatchNativeInstallerOnce,selectReleaseTransport} from './native-installer-dispatch.mjs';
import {isRegisteredNativeInstallerWorkflowBlob,installerInertJobNames} from './mid-installer-dispatch.mjs';
const REPO='MeteoMartini/MID',repo={id:1305110795,full_name:REPO},bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
const B='a'.repeat(40),H='b'.repeat(40),M='c'.repeat(40),T='d'.repeat(40),C='e'.repeat(40);
function fixture(){
 const identity={schema:'mid.release-identity.v2',repository:REPO,repositoryId:repo.id,version:'0.9.85.604',pr:1158,baseSha:B,headSha:H,mergeSha:M,mergeTreeSha:T,workflowSha:B,sourceRunId:100,sourceAttempt:2,transport:{kind:'git-tree-v2',eventSha:M,projection:'mid.prebuild-source.v1',sourceInventorySha256:'f'.repeat(64),sourcePaths:8}};
 const packageBytes=Buffer.from(JSON.stringify({version:'0.9.85.603'}));
 const packageBlob=createHash('sha1').update(Buffer.concat([Buffer.from('blob '+packageBytes.length+'\0'),packageBytes])).digest('hex');
 const branch='chatgpt/native';const records={
 ['contents/package.json?ref='+B]:{type:'file',path:'package.json',sha:packageBlob,size:packageBytes.length,encoding:'base64',content:packageBytes.toString('base64')},
 'pulls/1158':{number:1158,state:'closed',merged:true,draft:false,merged_by:bot,merge_commit_sha:M,head:{sha:H,ref:branch,repo},base:{sha:B,ref:'main',repo}},
 'actions/runs/100':{id:100,run_attempt:2,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',status:'completed',conclusion:'success',head_sha:H,head_branch:branch,repository:repo,head_repository:repo},
 'actions/runs/200':{id:200,run_attempt:1,workflow_id:358777143,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',status:'in_progress',head_sha:B,head_branch:'main',repository:repo,head_repository:repo},
 ['git/commits/'+M]:{sha:M,tree:{sha:T},parents:[{sha:B}],message:'MID Agent-Release PR #1158'},
 'actions/workflows/315863138':{id:315863138,path:'.github/workflows/install-mid.yml',state:'active'},
 ['contents/.github/workflows/install-mid.yml?ref='+M]:{type:'file',path:'.github/workflows/install-mid.yml',sha:createHash('sha1').update('blob '+readFileSync(new URL('../../ci/github/staged/native-install-mid.yml',import.meta.url)).length+'\0').update(readFileSync(new URL('../../ci/github/staged/native-install-mid.yml',import.meta.url))).digest('hex')},
 ['actions/workflows/315863138/runs?head_sha='+M+'&per_page=100']:{total_count:0,workflow_runs:[]},
 'branches/main':{protected:true,commit:{sha:M}},'branches/mid-stable':{protected:true,commit:{sha:B}},
 'actions/runs/300':{id:300,workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:M,repository:repo,head_repository:repo,actor:bot,triggering_actor:bot,run_attempt:1}
 };const posts=[],receipts=[],claims=[];
 const args={identity,branch,publisherRunId:200,publisherAttempt:1,get:async p=>{if(p.startsWith('git/ref/'))return {status:404,data:{message:'Not Found',documentation_url:'https://docs.github.com/rest/git/refs'}};assert.ok(Object.hasOwn(records,p),p);return {status:200,data:structuredClone(records[p])}},post:async(p,b)=>{posts.push([p,b]);return {status:200,data:{workflow_run_id:300,run_url:'https://api.github.com/repos/'+REPO+'/actions/runs/300',html_url:'https://github.com/'+REPO+'/actions/runs/300'}}},acquire:async(s,owner)=>{claims.push([s,owner]);const {claimIdentity}=await import('./cd-atomic-claim.mjs');return {acquired:true,ref:claimIdentity(s).ref,commitSha:C}},verifyClaim:async()=>{},recordReceipt:async r=>receipts.push(r)};
 return {args,records,posts,receipts,claims};
}
test('native dispatcher acquires once and persists typed receipt before observation',async()=>{const f=fixture();let persisted=false;const get=f.args.get;f.args.recordReceipt=async r=>{persisted=true;f.receipts.push(r)};f.args.get=async p=>{if(p==='actions/runs/300')assert.equal(persisted,true);return get(p)};const result=await dispatchNativeInstallerOnce(f.args);assert.equal(result.eventSha,M);assert.equal(f.posts.length,1);assert.equal(f.claims.length,1);assert.equal(f.claims[0][0].version,'0.9.85.603');assert.equal(f.posts[0][1].inputs.expected_event_sha,M);assert.equal(Object.hasOwn(f.posts[0][1].inputs,'expected_package_sha'),false);assert.equal(f.receipts[0].schema,'mid.installer-dispatch-receipt.v2');assert.equal(Object.hasOwn(f.receipts[0],'packageSha'),false)});
for(const [name,mutate] of [
 ['source attempt',f=>f.records['actions/runs/100'].run_attempt=1],['tree',f=>f.records['git/commits/'+M].tree.sha=B],['stable drift',f=>f.records['branches/mid-stable'].commit.sha=H],['existing installer',f=>f.records['actions/workflows/315863138/runs?head_sha='+M+'&per_page=100']={total_count:1,workflow_runs:[{id:999}]}],['publisher',f=>f.records['actions/runs/200'].head_sha=M],['legacy workflow profile',f=>f.records['contents/.github/workflows/install-mid.yml?ref='+M].sha=B],['foreign workflow path',f=>f.records['contents/.github/workflows/install-mid.yml?ref='+M].path='.github/workflows/other.yml']
])test('native '+name+' fails before claim/POST',async()=>{const f=fixture();mutate(f);await assert.rejects(dispatchNativeInstallerOnce(f.args));assert.equal(f.claims.length,0);assert.equal(f.posts.length,0)});
test('unknown claim absence fails closed',async()=>{const f=fixture(),get=f.args.get;f.args.get=p=>p.startsWith('git/ref/')?{status:404}:get(p);await assert.rejects(dispatchNativeInstallerOnce(f.args),/CLAIM_NOT_ABSENT/);assert.equal(f.posts.length,0)});
test('final ref drift after acquired claim forbids POST',async()=>{const f=fixture(),acquire=f.args.acquire;f.args.acquire=async(...a)=>{const c=await acquire(...a);f.records['branches/main'].commit.sha=H;return c};await assert.rejects(dispatchNativeInstallerOnce(f.args),/REF_DRIFT/);assert.equal(f.claims.length,1);assert.equal(f.posts.length,0)});
test('unknown POST never retries',async()=>{const f=fixture();let n=0;f.args.post=async()=>{n++;throw Error('network')};await assert.rejects(dispatchNativeInstallerOnce(f.args),/POST_UNKNOWN/);assert.equal(n,1);assert.equal(f.claims.length,1);assert.equal(f.receipts.length,0)});

test('native dispatcher observes receipt visibility without replaying claim or POST',async()=>{
 for(const mode of ['exact','404-then-exact','partial-then-exact','404-exhausted','wrong-sha','wrong-actor','wrong-attempt','403','429','500']){
  const f=fixture(),get=f.args.get,pauses=[];let reads=0;
  f.args.pause=async n=>pauses.push(n);
  f.args.get=async p=>{
   if(p!=='actions/runs/300')return get(p);
   assert.equal(f.receipts.length,1);reads++;
   if((mode==='404-then-exact'&&reads<3)||mode==='404-exhausted')return {status:404};
   if(mode==='partial-then-exact'&&reads===1)return {status:200,data:{...f.records[p],actor:null}};
   if(mode==='wrong-sha')return {status:200,data:{...f.records[p],head_sha:B}};
   if(mode==='wrong-actor')return {status:200,data:{...f.records[p],actor:{...bot,id:99}}};
   if(mode==='wrong-attempt')return {status:200,data:{...f.records[p],run_attempt:2}};
   if(['403','429','500'].includes(mode))return {status:Number(mode)};
   return get(p);
  };
  if(['exact','404-then-exact','partial-then-exact'].includes(mode))assert.equal((await dispatchNativeInstallerOnce(f.args)).runId,300);
  else await assert.rejects(dispatchNativeInstallerOnce(f.args),/MID_NATIVE_DISPATCH_RUN_/);
  assert.equal(f.claims.length,1,mode);assert.equal(f.posts.length,1,mode);assert.equal(f.receipts.length,1,mode);
  const expected=['404-then-exact','404-exhausted'].includes(mode)?3:mode==='partial-then-exact'?2:1;
  assert.equal(reads,expected,mode);assert.deepEqual(pauses,Array.from({length:expected-1},(_,i)=>i+1),mode);
 }
});

test('native materializer verifies raw Git projection and exact host inputs without ZIP',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'mid-native-runtime-')),root=join(tmp,'repo'),target=join(tmp,'stage');mkdirSync(root);mkdirSync(target);
 const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();
 try{
  git('init','--quiet');git('config','user.name','Synthetic fixture');git('config','user.email','fixture@example.invalid');
  for(const name of ['package.json','package-lock.json','MID_BASELINE.json','MID_SOURCE_OF_TRUTH.md','src/index.js','worker/index.js','public/index.html','ios/App.swift']){mkdirSync(join(root,name,'..'),{recursive:true});writeFileSync(join(root,name),name==='package.json'?JSON.stringify({version:'0.9.85.604'}):'fixture '+name+'\n');}
  writeFileSync(join(root,'MID-professional-replacement.zip'),'historical transport, never source');
  git('add','.');git('commit','--quiet','-m','fixture base');const base=git('rev-parse','HEAD');
  writeFileSync(join(root,'src/index.js'),'new exact native source\n');git('add','.');git('commit','--quiet','-m','fixture merge');
  const merge=git('rev-parse','HEAD'),tree=git('rev-parse','HEAD^{tree}');
  const helper=new URL('./git-native-shadow/',import.meta.url).pathname;
  const projection=JSON.parse(execFileSync('python3',['-I','-B','-c','import json,sys;sys.path.insert(0,sys.argv[1]);from git_tree_source import source_identity;print(json.dumps(source_identity(sys.argv[2],sys.argv[3])))',helper,root,merge],{encoding:'utf8'}));
  const identity={...fixture().args.identity,baseSha:base,workflowSha:base,mergeSha:merge,mergeTreeSha:tree,transport:{kind:'git-tree-v2',eventSha:merge,projection:projection.projection,sourceInventorySha256:projection.sourceInventorySha256,sourcePaths:projection.sourcePaths}};
  const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:REPO,GITHUB_REPOSITORY_ID:String(repo.id),GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_JOB:'prepare_release',GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_WORKFLOW_REF:REPO+'/.github/workflows/install-mid.yml@refs/heads/main',GITHUB_SHA:merge,GITHUB_WORKFLOW_SHA:merge,MID_RELEASE_TRANSPORT:'git-tree-v2',MID_RELEASE_IDENTITY_JSON:JSON.stringify(identity),GITHUB_ACTOR:bot.login};
  const event={repository:repo,inputs:{source_transport:'git-tree-v2',expected_event_sha:merge,release_identity:env.MID_RELEASE_IDENTITY_JSON}};
  assert.deepEqual(nativeInstallerIdentity(env,event),identity);
  for(const patch of [{GITHUB_ACTOR:'foreign'},{GITHUB_SHA:base},{MID_RELEASE_TRANSPORT:'legacy-zip-v1'}])assert.throws(()=>nativeInstallerIdentity({...env,...patch},event));
  assert.throws(()=>nativeInstallerIdentity(env,{...event,inputs:{...event.inputs,expected_package_sha:merge}}));
  assert.throws(()=>nativeInstallerIdentity(env,{...event,inputs:{...event.inputs,expected_event_sha:base}}));
  const result=materializeNativeInstallerSource({identity,root,target});assert.equal(result.releaseAuthorized,false);assert.equal(result.sourceInventorySha256,projection.sourceInventorySha256);assert.equal(readFileSync(join(target,'src/index.js'),'utf8'),'new exact native source\n');
  assert.throws(()=>readFileSync(join(target,'MID-professional-replacement.zip')),{code:'ENOENT'});
  assert.throws(()=>materializeNativeInstallerSource({identity,root,target}),/STAGING/);
  const empty=join(tmp,'empty');mkdirSync(empty);assert.throws(()=>materializeNativeInstallerSource({identity:{...identity,mergeTreeSha:B},root,target:empty}),/CHECKOUT/);
 }finally{rmSync(tmp,{recursive:true,force:true});}
});
test('legacy policy emits no native identity and native selection requires merge checkout',()=>{
 const root=mkdtempSync(join(tmpdir(),'mid-native-policy-'));try{mkdirSync(join(root,'tools/ci'),{recursive:true});const p=join(root,'tools/ci/release-transport-policy.json');writeFileSync(p,JSON.stringify({schema:'mid.release-transport-policy.v1',transport:'legacy-zip-v1'}));assert.deepEqual(selectReleaseTransport({},root),{transport:'legacy-zip-v1'});writeFileSync(p,JSON.stringify({schema:'mid.release-transport-policy.v1',transport:'git-tree-v2'}));assert.throws(()=>selectReleaseTransport({},root),/MERGED_CHECKOUT/);writeFileSync(p,JSON.stringify({schema:'mid.release-transport-policy.v1',transport:'unknown'}));assert.throws(()=>selectReleaseTransport({},root),/POLICY/);}finally{rmSync(root,{recursive:true,force:true});}
});

test('registered native workflow and selected transport bind all three operative mirrors',async()=>{
 const {createHash}=await import('node:crypto');const {installerInertJobNames}=await import('./mid-installer-dispatch.mjs');
 const staged=readFileSync(new URL('../../ci/github/staged/native-install-mid.yml',import.meta.url));
 const blob=createHash('sha1').update('blob '+staged.length+'\0').update(staged).digest('hex');
 assert.equal(installerInertJobNames(blob)?.length,15);
 const source=staged.toString('utf8');
 assert.ok(source.includes("- name: ZIP-Push ohne vollständigen Installer-Dispatch abweisen\n        if: github.event_name != 'workflow_dispatch'"));
 assert.ok(source.indexOf('ZIP-Push ohne vollständigen Installer-Dispatch abweisen')<source.indexOf('Ereignis-SHA gegen aktuelles main verifizieren'));
 assert.ok(source.includes('workflow_dispatch:')&&source.includes('options: [legacy-zip-v1, git-tree-v2]'));
 assert.ok(readFileSync(new URL('../ruc/resolve_fast_pages_base.py',import.meta.url),'utf8').includes("'"+blob+"': (CATALOG_SIGNER_JOB,)"));
 const active=readFileSync(new URL('../../ci/github/workflows/install-mid.yml',import.meta.url));
 assert.ok(active.equals(readFileSync(new URL('../../.github/workflows/install-mid.yml',import.meta.url))));
 assert.ok(active.equals(readFileSync(new URL('../../workflow-patches/install-mid.yml',import.meta.url))));
 const policy=JSON.parse(readFileSync(new URL('./release-transport-policy.json',import.meta.url)));
 assert.equal(policy.schema,'mid.release-transport-policy.v1');
 assert.equal(policy.transport,'git-tree-v2');
 assert.ok(active.equals(staged),'native activation requires the exact registered staged workflow in every mirror');
});

test('staged native last Pages retry fails without positive deployment marker',()=>{
 const source=readFileSync(new URL('../../ci/github/staged/native-install-mid.yml',import.meta.url),'utf8');
 const lane=source.split('\n  deploy_pages_3:')[1].split('\n  finalize_release:')[0];
 const guard="if: ${{ !cancelled() && steps.mark_deployed.outputs.deployed != 'true' }}";
 assert.equal(source.split(guard).length,2);
 assert.ok(lane.includes("id: mark_deployed\n        if: steps.deployment.outcome == 'success'")&&lane.indexOf(guard)>lane.indexOf('id: mark_deployed'));
 assert.ok(lane.slice(lane.indexOf(guard)).includes('exit 1'));
 assert.ok(!source.split('\n  deploy_pages_3:')[0].includes(guard));
});
test('native workflow profile is reread after claim and drift forbids POST',async()=>{const f=fixture(),acquire=f.args.acquire;f.args.acquire=async(...a)=>{const c=await acquire(...a);f.records['contents/.github/workflows/install-mid.yml?ref='+M].sha=B;return c};await assert.rejects(dispatchNativeInstallerOnce(f.args),/WORKFLOW_PROFILE/);assert.equal(f.claims.length,1);assert.equal(f.posts.length,0)});

test('native setup-node successor is exactly six verified action pins and no unrelated bytes',async()=>{
 const oldPin='actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0';
 const newPin='actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0';
 const blob=bytes=>createHash('sha1').update('blob '+Buffer.byteLength(bytes)+'\0').update(bytes).digest('hex');
 const staged=readFileSync(new URL('./fixtures/native-install-mid-before-data-plane.yml',import.meta.url),'utf8');
 // Permit the current predecessor or its eventual exact pin-only successor.
 // Reversing the pin delta must recover the immutable promoted .605 workflow.
 const original=staged.replaceAll(newPin,oldPin);
 assert.equal(blob(original),'be39a205c29eef23481544b38c9b2534be924955');
 assert.equal(original.split(oldPin).length-1,6);
 const successor=original.replaceAll(oldPin,newPin);
 assert.equal(blob(successor),'276f70cdf8e02c58b58a34c70200ca8b162cfeaf');
 assert.equal(successor.split(newPin).length-1,6);
 assert.equal(successor.replaceAll(newPin,oldPin),original);
 assert.ok(staged===original||staged===successor,'no mixed or unrelated staged profile');
 for(const bytes of [original,successor]){
  const hash=blob(bytes);assert.equal(isRegisteredNativeInstallerWorkflowBlob(hash),true);
  assert.deepEqual(installerInertJobNames(hash),installerInertJobNames(blob(original)));
  const f=fixture();f.records['contents/.github/workflows/install-mid.yml?ref='+M].sha=hash;
  const result=await dispatchNativeInstallerOnce(f.args);
  assert.equal(result.releaseAuthorized,false);assert.equal(f.claims.length,1);assert.equal(f.posts.length,1);
  assert.equal(f.posts[0][1].inputs.source_transport,'git-tree-v2');
 }
 for(const [from,to] of [[newPin,oldPin],['contents: read','contents: write'],['node-version: 22.23.5','node-version: 24'],['queue: max','queue: 1'],['Installer-Build unabhängig prüfen und signieren','Ungeprüften Build signieren']]){
  assert.ok(successor.includes(from));const changed=successor.replace(from,to);assert.notEqual(changed,successor);
  const hash=blob(changed);assert.equal(isRegisteredNativeInstallerWorkflowBlob(hash),false);
  assert.equal(installerInertJobNames(hash),null);
  const f=fixture();f.records['contents/.github/workflows/install-mid.yml?ref='+M].sha=hash;
  await assert.rejects(dispatchNativeInstallerOnce(f.args),/WORKFLOW_PROFILE/);
  assert.equal(f.claims.length,0);assert.equal(f.posts.length,0);
 }
 assert.equal(isRegisteredNativeInstallerWorkflowBlob('dc4cb28eda0c2bd579f5562b44d387c9f7e518f2'),false,'legacy setup-node profile must not become native');
});


test('independent data profiles are exact, preserve six-pin lineage and deny any unreviewed mutation',()=>{
 const raw=independentProfileBeforeCutover();
 const active=readFileSync(new URL('./fixtures/native-install-mid-before-worker-visibility.yml',import.meta.url));
 assert.equal(createHash('sha1').update('blob '+active.length+'\0').update(active).digest('hex'),'82a850599d9645d89a7b622220000626d54f96a0');
 const old='actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0',next='actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0';
 const original=raw.toString().replaceAll(next,old),successor=original.replaceAll(old,next);
 assert.equal(original.split(old).length-1,6);
 assert.equal(successor.replaceAll(next,old),original);
 for(const [text,expected] of [[original,'579a89bc1d9c3ef133d59033ca62c35a8fef5655'],[successor,'82a850599d9645d89a7b622220000626d54f96a0']]){
  const bytes=Buffer.from(text),sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  assert.equal(sha,expected);assert.equal(isRegisteredNativeInstallerWorkflowBlob(sha),true);
  assert.deepEqual(installerInertJobNames(sha),installerInertJobNames('be39a205c29eef23481544b38c9b2534be924955'));
  assert.equal(isRegisteredNativeInstallerWorkflowBlob(createHash('sha1').update('blob '+(bytes.length+1)+'\0').update(bytes).update('x').digest('hex')),false);
 }
});

test('a held dispatch claim reports only its fixed reason code and never posts',async()=>{
 const {reportClaimHold}=await import('./native-installer-dispatch.mjs');
 const lines=[],log=l=>lines.push(l);
 const held={acquired:false,reason:'READBACK_UNAVAILABLE'},won={acquired:true,ref:'r',commitSha:C};
 assert.equal(reportClaimHold(held,log),held);assert.equal(reportClaimHold(won,log),won);
 reportClaimHold({acquired:false,reason:'token ghs_secret\nfoo'},log);reportClaimHold(undefined,log);
 assert.deepEqual(lines,['MID_NATIVE_DISPATCH_CLAIM_REASON READBACK_UNAVAILABLE','MID_NATIVE_DISPATCH_CLAIM_REASON UNKNOWN','MID_NATIVE_DISPATCH_CLAIM_REASON UNKNOWN']);
 const f=fixture();f.args.acquire=async()=>held;await assert.rejects(dispatchNativeInstallerOnce(f.args),/CLAIM_HOLD/);assert.equal(f.posts.length,0);
});
