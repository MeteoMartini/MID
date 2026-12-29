import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nativeIncident,validateNativeCandidatePins,nativeRecoveryPlan,reserveNativeSource} from './worker-context.mjs';
const fixtureCollector=load=>async o=>(await (await load()).import('tools/ci/premerge-ab-admission.mjs')).collectPremergeABAdmission(o);
const own={id:1305110795,full_name:'MeteoMartini/MID'};
const base='ca957d0899ccb6b84c7fff307e7b273b3c924361',stable='b9ec2e1413b58fe59d6aa17ae1b98e9100d47683',head='b'.repeat(40),tree='c'.repeat(40),synthetic='d'.repeat(40);
function fixture(){const files=Array.from({length:31},(_,i)=>({path:'tools/path'+i+'.mjs',sha:String(i%10).repeat(40)}));const pinned={schema:'mid.worker-recovery-candidate.v1',pr:1191,baseSha:base,stableSha:stable,headSha:head,treeSha:tree,files};const m={operation:'recover',pr:1191,headSha:head,baseSha:base,sourceRunId:100,failedBotRunId:49289254162};const pr={number:1191,state:'open',merged:false,draft:false,changed_files:31,head:{sha:head,ref:'codex/v0.9.85.609-worker-visibility',repo:own},base:{sha:base,ref:'main',repo:own}};const rows=files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}));return {pinned,m,pr,rows};}
test('native incident excludes all ordinary roots, PRs and transport epochs',()=>{const f=fixture();assert.equal(nativeIncident(f.m,stable),true);for(const patch of [{pr:1},{baseSha:head},{operation:'prepare-image'}])assert.equal(nativeIncident({...f.m,...patch},stable),false);assert.equal(nativeIncident(f.m,base),false);});
test('owner-reviewed exact candidate file manifest is mandatory before loading code',()=>{const f=fixture();assert.equal(validateNativeCandidatePins(f.m,f.pr,f.rows,f.pinned),f.pinned);});
for(const [name,mutate] of [
 ['foreign repo',f=>f.pr.head.repo={id:7}],['retargeted PR',f=>f.pr.base.ref='other'],['duplicate pins',f=>f.pinned.files[1]=f.pinned.files[0]],['head',f=>f.m.headSha=tree],['base',f=>f.m.baseSha=tree],['version trust zone',f=>f.pinned.pr=7],['tree',f=>f.pinned.treeSha='bad'],['truncated file pins',f=>f.pinned.files.pop()],['truncated API files',f=>f.rows.pop()],['unknown file',f=>f.rows[0].filename='src/App.tsx'],['wrong blob',f=>f.rows[0].sha=head],['rename hidden',f=>f.rows[0].previous_filename='src/App.tsx'],['path escape',f=>f.pinned.files[0].path='../x'],['Draft',f=>f.pr.draft=true],['merged',f=>f.pr.merged=true]
])test('pins reject '+name,()=>{const f=fixture();mutate(f);assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.rows,f.pinned),/MID_RECOVERY_WORKER_/);});
test('native plan passes exact options to the injected collector with distinct Stable snapshot',async()=>{const f=fixture(),calls=[];const api=async(method,path)=>{calls.push([method,path]);assert.equal(method,'GET');return {status:200,data:f.rows};};let options;const load=async()=>({dir:'/tmp/fixture',run:()=>{throw Error('no subprocess');},import:async()=>({collectPremergeABAdmission:async o=>{options=o;return {schema:'mid.premerge-ab-admission.v1',repository:'MeteoMartini/MID',repositoryId:1305110795,stage:'pre_merge',version:'0.9.85.609',applicable:true,exactPayloadBytesVerified:true,snapshot:o.snapshot,releaseAuthorized:false,reuseAuthorized:false,runId:400,attempt:1,sourceTree:tree,ab:{state:'FULL_REGRESSION_AB_OBSERVED',slotsPerArm:10,testExecutions:2000}};}})});const result=await nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:tree}},{load,pinned:f.pinned,collect:fixtureCollector(load)});assert.equal(options.nativeRecovery,true);assert.equal(options.snapshot.scope.baseSha,base);assert.equal(options.snapshot.stableSha,stable);assert.equal(options.snapshot.syntheticSha,synthetic);assert.equal(result.kind,'verified-native-predeploy');assert.equal(result.abRunId,400);assert.equal(calls.length,1);});
test('mismatched API file evidence stops before importing candidate code',async()=>{const f=fixture();f.rows[0].sha=head;let loads=0;await assert.rejects(nativeRecoveryPlan(async()=>({status:200,data:f.rows}),f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:tree}},{pinned:f.pinned,load:async()=>{loads++;}}),/FILE_BLOB/);assert.equal(loads,0);});
test('default owner collector reads both inventories and rejects absent AB without importing candidate collector',async()=>{
 const f=fixture(),imports=[],calls=[];let qualifications=0;
 const pr={...f.pr,id:71,merge_commit_sha:synthetic};
 const data={
  'pulls/1191/files?per_page=100':f.rows,
  'pulls/1191':pr,
  'branches/main':{protected:true,commit:{sha:base}},
  'branches/mid-stable':{protected:true,commit:{sha:stable}},
  ['git/commits/'+synthetic]:{sha:synthetic,tree:{sha:tree},parents:[{sha:base},{sha:head}]},
  'pulls/1191/files?per_page=100&page=1':f.rows,
  ['actions/runs?head_sha='+head+'&per_page=100']:{total_count:1,workflow_runs:[{id:100,head_sha:head,path:'.github/workflows/chatgpt-pr-gate.yml',workflow_id:358449552}]},
  'actions/workflows/build-parity-qualification.yml':{id:401926482,path:'.github/workflows/build-parity-qualification.yml',state:'active'}
 };
 const api=async(method,path)=>{assert.equal(method,'GET');calls.push(path);const key=path.replace('repos/MeteoMartini/MID/','');assert.ok(Object.hasOwn(data,key));return{status:200,data:structuredClone(data[key])};};
 const load=async()=>({dir:'/tmp/fixture',run:()=>{throw Error('no subprocess authorized');},import:async path=>{
  imports.push(path);
  if(path==='tools/ci/native-repair-admission.mjs')return{qualifyNativeRepair:async options=>{qualifications++;assert.equal(options.head,head);assert.equal(options.synthetic,synthetic);assert.equal(options.prNumber,1191);return{schema:'mid.native-repair-admission.v1',main:base,stable,head,synthetic,qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false};}};
  if(path==='tools/ci/protected-build-ab.mjs')return{inspectABTriggerFiles:()=>[]};
  throw Error('candidate premerge collector must never be imported');
 }});
 await assert.rejects(nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:tree}},{load,pinned:f.pinned}),{name:'Error',message:'MID_RECOVERY_WORKER_AB'});
 assert.deepEqual(imports,['tools/ci/native-repair-admission.mjs','tools/ci/protected-build-ab.mjs']);
 assert.equal(qualifications,2);assert.equal(calls.length,15);
 assert.equal(calls.filter(p=>p.endsWith('/pulls/1191')).length,2);
 assert.equal(calls.filter(p=>p.endsWith('actions/workflows/build-parity-qualification.yml')).length,2);
});
test('Source reservation uses explicit recovery owner and preserves actual base without retry',async()=>{const f=fixture(),seen=[];const load=async()=>({import:async()=>({githubClaimTransport:()=>({}),acquireAtomicClaim:async p=>{seen.push(p);return {acquired:true};}})});await reserveNativeSource(null,f.m,{runId:300},'fixture-token',{load});assert.equal(seen.length,1);assert.equal(seen[0].owner,'native-recovery-source:300:1');assert.equal(seen[0].scope.baseSha,base);assert.equal(seen[0].scope.epochSha,base);assert.equal(seen[0].scope.version,'0.9.85.608');});
test('unknown or spent Source reservation never retries',async()=>{const f=fixture();let calls=0;await assert.rejects(reserveNativeSource(null,f.m,{runId:300},'fixture-token',{load:async()=>({import:async()=>({githubClaimTransport:()=>({}),acquireAtomicClaim:async()=>{calls++;return {acquired:false};}})})}),/SOURCE_RESERVATION/);assert.equal(calls,1);});

import {mkdtempSync,mkdirSync,writeFileSync,rmSync,symlinkSync,readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {verifyQualificationCheckout} from './worker-context.mjs';
test('trusted owner pins reject modified local verifier bytes before PR execution',()=>{const f=fixture(),dir=mkdtempSync(join(tmpdir(),'mid-root-pins-'));try{for(const file of f.pinned.files){const bytes=Buffer.from(file.path+'\n');file.sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');const path=join(dir,file.path);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,bytes);}f.rows=f.pinned.files.map(x=>({filename:x.path,sha:x.sha,status:'modified'}));assert.equal(verifyQualificationCheckout(f.m,f.pr,f.rows,f.pinned,dir).writeAuthorized,false);writeFileSync(join(dir,f.pinned.files[0].path),'changed verifier');assert.throws(()=>verifyQualificationCheckout(f.m,f.pr,f.rows,f.pinned,dir),/QA_BLOB/);}finally{rmSync(dir,{recursive:true,force:true});}});
test('candidate symlinks cannot redirect owner-pinned local reads',()=>{const f=fixture(),dir=mkdtempSync(join(tmpdir(),'mid-root-link-'));try{const path=join(dir,f.pinned.files[0].path);mkdirSync(dirname(path),{recursive:true});symlinkSync('/etc/passwd',path);assert.throws(()=>verifyQualificationCheckout(f.m,f.pr,f.rows,f.pinned,dir),/QA_PATH/);}finally{rmSync(dir,{recursive:true,force:true});}});

for(const [name,patch] of [['wrong version',{version:'0.9.85.608'}],['wrong source tree',{sourceTree:head}],['unknown bytes',{exactPayloadBytesVerified:false}],['no full regressions',{ab:{state:'PARTIAL',slotsPerArm:10,testExecutions:1}}],['invalid run identity',{runId:0}],['invented authority',{releaseAuthorized:true}]])test('native plan rejects '+name+' from the collector interface',async()=>{const f=fixture();const load=async()=>({dir:'/tmp/fixture',run:()=>{throw Error('no subprocess');},import:async()=>({collectPremergeABAdmission:async o=>({schema:'mid.premerge-ab-admission.v1',repository:'MeteoMartini/MID',repositoryId:1305110795,stage:'pre_merge',version:'0.9.85.609',applicable:true,exactPayloadBytesVerified:true,snapshot:o.snapshot,releaseAuthorized:false,reuseAuthorized:false,runId:400,attempt:1,sourceTree:tree,ab:{state:'FULL_REGRESSION_AB_OBSERVED',slotsPerArm:10,testExecutions:2000},...patch})})});await assert.rejects(nativeRecoveryPlan(async()=>({status:200,data:f.rows}),f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:tree}},{load,pinned:f.pinned,collect:fixtureCollector(load)}),/MID_RECOVERY_WORKER_AB/);});

import {dispatchNativeRecovery} from './worker-context.mjs';
test('native dispatch adapter binds the real merge projection, Source attempt and receipt without invoking the failed publisher',async()=>{const f=fixture(),dir=mkdtempSync(join(tmpdir(),'mid-native-dispatch-'));let argumentsSeen;const calls=[];const merge='f'.repeat(40),api=async(method,path,body)=>{calls.push([method,path,body]);assert.equal(method,'GET');if(path.endsWith('/actions/runs/100'))return {status:200,data:{id:100,head_sha:head,status:'completed',conclusion:'success',run_attempt:2}};if(path.endsWith('/git/commits/'+merge))return {status:200,data:{sha:merge,tree:{sha:tree},parents:[{sha:base}]}};throw Error('unexpected API');};const load=async()=>({dir:'/tmp/fixture',git:(...a)=>{assert.deepEqual(a,['fetch','--no-tags','--depth=1','origin',merge]);},run:(cmd,args)=>{assert.equal(cmd,'python3');assert.equal(args.at(-1),merge);return JSON.stringify({sourceInventorySha256:'e'.repeat(64),sourcePaths:4400});},import:async path=>path.endsWith('native-installer-dispatch.mjs')?{dispatchNativeInstallerOnce:async a=>{argumentsSeen=a;const receipt={schema:'mid.installer-dispatch-receipt.v2',runId:400,releaseIdentity:a.identity};await a.recordReceipt(receipt);return receipt;}}:{acquireAtomicClaim:async()=>{throw Error('no claim in adapter test');},githubClaimTransport:()=>({})}});try{const result=await dispatchNativeRecovery(api,f.m,{runId:300,rootSha:head},merge,'fixture-token',{load,pinned:f.pinned,receiptDir:dir,expectedSourceAttempt:2});assert.equal(result.runId,400);assert.equal(argumentsSeen.publisherRunId,300);assert.equal(argumentsSeen.publisherAttempt,1);assert.equal(argumentsSeen.identity.baseSha,base);assert.equal(argumentsSeen.identity.sourceAttempt,2);assert.equal(argumentsSeen.identity.mergeSha,merge);assert.equal(argumentsSeen.identity.transport.sourceInventorySha256,'e'.repeat(64));assert.equal(argumentsSeen.identity.transport.recovery.stableSha,stable);assert.equal(argumentsSeen.identity.transport.recovery.predecessorRunId,49289628674);assert.equal(argumentsSeen.identity.transport.recovery.failedBotRunId,49289254162);assert.deepEqual(JSON.parse(readFileSync(join(dir,'mid-native-recovery-dispatch.json'),'utf8')),result);assert.equal(calls.length,2);}finally{rmSync(dir,{recursive:true,force:true});}});

test('Source attempt drift after preflight stops before claim, merge projection or dispatch',async()=>{const f=fixture();let dispatches=0;const api=async()=>({status:200,data:{id:100,head_sha:head,status:'completed',conclusion:'success',run_attempt:3}});const load=async()=>({import:async()=>({dispatchNativeInstallerOnce:async()=>{dispatches++;},acquireAtomicClaim:async()=>{dispatches++;},githubClaimTransport:()=>{dispatches++;}})});await assert.rejects(dispatchNativeRecovery(api,f.m,{runId:300,rootSha:head},'f'.repeat(40),'fixture-token',{load,pinned:f.pinned,expectedSourceAttempt:2}),/SOURCE_ATTEMPT/);assert.equal(dispatches,0);});

import {nativeCandidateEnvironment,nativeRecoveryDiagnostic} from './worker-context.mjs';
test('candidate environment retains existing network/TLS transport and strips production identity, tokens and injection',()=>{
 const transport={PATH:'/trusted/bin',HTTP_PROXY:'http://proxy.invalid:8080',HTTPS_PROXY:'http://proxy.invalid:8080',ALL_PROXY:'socks5://proxy.invalid:8080',NO_PROXY:'localhost',http_proxy:'http://proxy.invalid:8080',https_proxy:'http://proxy.invalid:8080',all_proxy:'socks5://proxy.invalid:8080',no_proxy:'localhost',SSL_CERT_FILE:'/trusted/ca.pem',SSL_CERT_DIR:'/trusted/certs',GIT_SSL_CAINFO:'/trusted/git-ca.pem'};
 const parent={...transport,GH_TOKEN:'secret',MID_RELEASE_IDENTITY_JSON:'production',GIT_DIR:'/foreign',GIT_CONFIG_COUNT:'1',GIT_SSL_NO_VERIFY:'true',NODE_TLS_REJECT_UNAUTHORIZED:'0',HOME:'/old'};
 assert.deepEqual(nativeCandidateEnvironment(parent,'/private'),{...transport,HOME:'/private',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_TERMINAL_PROMPT:'0'});
});
test('native diagnostics expose bounded phase/status but never raw subprocess, URL, token or stack',()=>{
 const e=Object.assign(new Error('Command with token SECRET and https://private.invalid'),{stderr:'HTTP 403 SECRET Authorization: Bearer SECRET',status:1,code:'EACCES'});
 for(const stage of ['candidate_checkout','collector_import','artifact_download','full_ab_evidence'])assert.equal(nativeRecoveryDiagnostic(stage,e).stage,stage);
 const d=nativeRecoveryDiagnostic('artifact_download',e),text=JSON.stringify(d);
 assert.equal(d.httpStatus,403);assert.equal(d.status,1);assert.equal(d.code,'EACCES');for(const denied of ['SECRET','Authorization','private.invalid','stack','stderr','message'])assert.equal(text.includes(denied),false);
});
test('candidate DNS failure has an explicit safe diagnosis and unknown stages cannot be injected',()=>{
 const d=nativeRecoveryDiagnostic('candidate_checkout',Object.assign(new Error('secret'),{stderr:'fatal: Could not resolve host: github.com',status:128}));
 assert.equal(d.reason,'DNS');assert.equal(d.status,128);assert.throws(()=>nativeRecoveryDiagnostic('untrusted-secret',new Error('secret')),/DIAGNOSTIC_STAGE/);
});
test('AB diagnostic family remains typed without echoing a caller-controlled detail',()=>{
 assert.equal(nativeRecoveryDiagnostic('full_ab_evidence',new Error('MID_PREMERGE_AB_SECRET_DETAIL')).reason,'MID_PREMERGE_AB_');
 assert.equal(JSON.stringify(nativeRecoveryDiagnostic('full_ab_evidence',new Error('MID_PREMERGE_AB_SECRET_DETAIL'))).includes('SECRET_DETAIL'),false);
});

test('proxy credentials are rejected without leaking values',()=>{for(const key of ['HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','http_proxy','https_proxy','all_proxy'])for(const value of ['http://user:SECRET@proxy.invalid','user:SECRET@proxy.invalid'])assert.throws(()=>nativeCandidateEnvironment({[key]:value},'/private'),e=>e.message==='MID_RECOVERY_WORKER_PROXY_CREDENTIALS');});

import {githubClaimTransport as realClaimTransport,acquireAtomicClaim as realAcquireClaim} from '../ci/cd-atomic-claim.mjs';
test('native root independently verifies through fresh bounded transport after all twelve acquisition requests',async()=>{
 const f=fixture(),merge='f'.repeat(40),dir=mkdtempSync(join(tmpdir(),'mid-native-real-claim-'));
 const rules=JSON.parse(readFileSync(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url),'utf8')).rules;
 const scopes=[];let acquisition,claim,networkCalls=0,transports=0,dispatches=0;
 const refData=ref=>({ref,object:{type:'commit',sha:'e'.repeat(40)}});
 const fetchImpl=async(url,o)=>{
  networkCalls++;const path=url.split('/repos/MeteoMartini/MID/')[1],body=o.body?JSON.parse(o.body):null;let data,status=200;
  if(path==='rulesets?per_page=100')data=rules;
  else if(path.startsWith('rulesets/'))data=rules.find(r=>r.id===Number(path.split('/')[1]));
  else if(path==='git/commits/'+merge)data={sha:merge,tree:{sha:'a'.repeat(40)}};
  else if(path==='git/blobs'){status=201;data={sha:createHash('sha1').update('blob '+Buffer.byteLength(body.content)+'\0').update(body.content).digest('hex')};}
  else if(path==='git/trees'){status=201;data={sha:'b'.repeat(40)};}
  else if(path==='git/commits'){status=201;data={sha:'e'.repeat(40),tree:{sha:body.tree},parents:body.parents.map(sha=>({sha})),message:body.message};}
  else if(path==='git/refs'){status=201;data=refData(body.ref);}
  else if(path.startsWith('git/ref/'))data=refData('refs/'+path.slice('git/ref/'.length));
  else throw Error('unexpected fixture path');
  const response=new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});Object.defineProperty(response,'url',{value:url});return response;
 };
 // The immutable Root's transport predates installer-dispatch scopes. Its
 // original source-merge namespace exercises the identical 12-request budget;
 // native dispatch's scope/claim identity remains covered by the Source tests.
 const scope={kind:'source-merge',pr:1191,version:'0.9.85.608',epochSha:base,baseSha:base,headSha:merge,round:0};
 const api=async(method,path)=>{assert.equal(method,'GET');if(path.endsWith('/actions/runs/100'))return {status:200,data:{id:100,head_sha:head,status:'completed',conclusion:'success',run_attempt:2}};if(path.endsWith('/git/commits/'+merge))return {status:200,data:{sha:merge,tree:{sha:tree},parents:[{sha:base}]}};throw Error('unexpected root fixture path');};
 const load=async()=>({dir:'/tmp/fixture',git:()=>{},run:()=>JSON.stringify({sourceInventorySha256:'e'.repeat(64),sourcePaths:4400}),import:async path=>path.endsWith('native-installer-dispatch.mjs')?{dispatchNativeInstallerOnce:async args=>{claim=await args.acquire(scope,'native-recovery-dispatch:300:1:100');assert.equal(claim.acquired,true);assert.equal(networkCalls,12);await assert.rejects(acquisition.readRef(claim.ref),/MID_CLAIM_REQUEST_LIMIT/);assert.equal(networkCalls,12);await args.verifyClaim(claim);assert.equal(networkCalls,16);dispatches++;await args.recordReceipt({runId:400});return {runId:400};}}:{acquireAtomicClaim:realAcquireClaim,githubClaimTransport:options=>{scopes.push(options.baseSha);transports++;const result=realClaimTransport({...options,fetchImpl});if(transports===1)acquisition=result;return result;}}});
 try{const result=await dispatchNativeRecovery(api,f.m,{runId:300,rootSha:head},merge,'synthetic-fixture-token',{load,pinned:f.pinned,receiptDir:dir,expectedSourceAttempt:2});assert.equal(result.runId,400);assert.equal(transports,2);assert.deepEqual(scopes,[merge,merge]);assert.equal(dispatches,1);assert.deepEqual(JSON.parse(readFileSync(join(dir,'mid-native-recovery-dispatch.json'),'utf8')),{runId:400});}
 finally{rmSync(dir,{recursive:true,force:true});}
});

test('closed first counterrelease cannot regain recovery admission in the second incident',()=>{assert.equal(nativeIncident({operation:'recover',pr:1165,baseSha:'9fb791352e7b11f89d243f644c3fce8c457f9cf9'},stable),false);const f=fixture();assert.throws(()=>validateNativeCandidatePins({...f.m,pr:1165},f.pr,f.rows,f.pinned),/PINS/);assert.throws(()=>validateNativeCandidatePins(f.m,{...f.pr,head:{...f.pr.head,ref:'chatgpt/v0.9.85.609-native-fixture-recovery'}},f.rows,f.pinned),/FILES/);});

test('second counterrelease diagnostic emits only its fixed family',()=>{assert.equal(nativeRecoveryDiagnostic('full_ab_evidence',new Error('MID_NATIVE_COUNTERRELEASE_CLAIM_SIGNATURE')).reason,'MID_NATIVE_COUNTERRELEASE_');assert.equal(JSON.stringify(nativeRecoveryDiagnostic('full_ab_evidence',new Error('MID_NATIVE_COUNTERRELEASE_SECRET'))).includes('SECRET'),false);});

test('owner-pinned counterrelease manifest rejects both too few and too many paths',()=>{for(const count of [9,11]){const f=fixture();f.pinned.files=Array.from({length:count},(_,i)=>({path:'tools/path'+i+'.mjs',sha:String(i%10).repeat(40)}));f.pr.changed_files=count;f.rows=f.pinned.files.map(x=>({filename:x.path,sha:x.sha,status:'modified'}));assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.rows,f.pinned),/MID_RECOVERY_WORKER_PINS/);}});
test('API scope cannot omit or append a path around the exact thirty-one owner pins',()=>{for(const count of [9,11]){const f=fixture();f.rows=Array.from({length:count},(_,i)=>({filename:'tools/path'+i+'.mjs',sha:String(i%10).repeat(40),status:'modified'}));assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.rows,f.pinned),/MID_RECOVERY_WORKER_FILES/);}});

import {verifyWorkerIncidentPublisher} from './worker-context.mjs';
function publisherFixture(){const {m}=fixture();const run={id:49289254162,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:stable,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};return {m,run};}
test('current pre-token HOLD uses only the original successful .608 publisher and failed Installer as provenance',()=>{
 const {m,run}=publisherFixture();assert.deepEqual(verifyWorkerIncidentPublisher(m,run),{originalPublisherRunId:49289254162,failedInstallerRunId:49289628674,releaseAuthorized:false,writeAuthorized:false});
});
for(const [name,mutate] of [
 ['unrelated successful publisher',f=>f.run.id++],['new failed merge manufactured',f=>f.run.conclusion='failure'],
 ['original Source reused',f=>f.m.sourceRunId=49286464151],['other manifest field',f=>f.m.failedBotRunId=200],
 ['wrong base',f=>f.run.head_sha=base],['retried original publisher',f=>f.run.run_attempt=2],['foreign repository',f=>f.run.repository={id:7}],['running publisher',f=>f.run.status='in_progress']
])test('original Worker provenance rejects '+name,()=>{const f=publisherFixture();mutate(f);assert.throws(()=>verifyWorkerIncidentPublisher(f.m,f.run),/MID_RECOVERY_WORKER_ORIGINAL_PUBLISHER/);});

test('independent RUC recovery binds the new PR, original publisher and exact file bytes',()=>{
 const pinned=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).independent;
 const m={operation:'recover',pr:1196,headSha:pinned.headSha,baseSha:pinned.baseSha,sourceRunId:100,failedBotRunId:49376023707};
 const pr={number:1196,state:'open',merged:false,draft:false,changed_files:pinned.files.length,
  head:{sha:pinned.headSha,ref:'codex/v0.9.85.612-independent-worker-compatibility',repo:own},
  base:{sha:pinned.baseSha,ref:'main',repo:own}};
 const rows=pinned.files.map(({path,sha})=>({filename:path,sha,status:'modified'}));
 const original={id:49376023707,run_attempt:1,path:'.github/workflows/agent-source-release.yml',
  head_sha:pinned.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(nativeIncident(m,pinned.stableSha),true);
 assert.equal(nativeIncident(m,pinned.baseSha),false);
 assert.equal(validateNativeCandidatePins(m,pr,rows,pinned),pinned);
 assert.deepEqual(verifyWorkerIncidentPublisher(m,original),{originalPublisherRunId:49376023707,failedInstallerRunId:49376242214,releaseAuthorized:false,writeAuthorized:false});
 assert.throws(()=>verifyWorkerIncidentPublisher({...m,sourceRunId:49370035816},original),/ORIGINAL_PUBLISHER/);
 assert.throws(()=>verifyWorkerIncidentPublisher(m,{...original,head_sha:pinned.baseSha}),/ORIGINAL_PUBLISHER/);
 assert.throws(()=>validateNativeCandidatePins(m,pr,rows.slice(1),pinned),/FILES/);
});

test('.612 recovery reserves a distinct .611 source scope',async()=>{
 const p=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).independent;
 const manifest={operation:'recover',pr:p.pr,headSha:p.headSha,baseSha:p.baseSha,sourceRunId:100,failedBotRunId:49376023707};
 const calls=[];
 const load=async()=>({import:async()=>({githubClaimTransport:()=>({}),acquireAtomicClaim:async p=>{calls.push(p);return {acquired:true};}})});
 await reserveNativeSource(null,manifest,{runId:300},'fixture-token',{load});
 assert.deepEqual(calls.map(x=>x.scope),[{kind:'source-merge',pr:1196,version:'0.9.85.611',epochSha:p.baseSha,baseSha:p.baseSha,headSha:p.headSha,round:0}]);
});

test('Pages recovery pins original recovery publisher and every .613 source blob',()=>{
 const p=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).independentPages;
 const m={operation:'recover',pr:1198,headSha:p.headSha,baseSha:p.baseSha,sourceRunId:100,failedBotRunId:49389596040};
 const pr={number:1198,state:'open',merged:false,draft:false,changed_files:p.files.length,head:{sha:p.headSha,ref:'codex/v0.9.85.613-native-data-cutover',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 const files=p.files.map(({path,sha})=>({filename:path,sha,status:'modified'}));
 const run={id:49389596040,run_attempt:1,path:'.github/workflows/release-train-preflight.yml',head_sha:'6d35d56f33cbdfc336b14a1e7e6942abdc3343a6',head_branch:'chatgpt/v0.9.85.562-protected-recovery',event:'workflow_dispatch',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(nativeIncident(m,p.stableSha),true);assert.equal(nativeIncident(m,p.baseSha),false);
 assert.deepEqual(validateNativeCandidatePins(m,pr,files),p);
 assert.deepEqual(verifyWorkerIncidentPublisher(m,run),{originalPublisherRunId:49389596040,failedInstallerRunId:49392855635,releaseAuthorized:false,writeAuthorized:false});
 for(const field of ['path','head_sha','head_branch','event'])assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,[field]:'other'}),/ORIGINAL_PUBLISHER/);
 assert.throws(()=>validateNativeCandidatePins(m,pr,files.slice(1)),/FILES/);
 assert.throws(()=>verifyWorkerIncidentPublisher({...m,sourceRunId:49384453065},run),/ORIGINAL_PUBLISHER/);
});

import {verifyBrowserIsolationNativeAB} from './worker-context.mjs';
test('exact .616 browser predeploy incident and owner pin exclude changes and historical authority drift',()=>{
 const pins=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).browserPredeploy;
 const m={operation:'recover',pr:1207,headSha:pins.headSha,baseSha:pins.baseSha};
 const repo={id:1305110795,full_name:'MeteoMartini/MID'};
 const pr={number:1207,state:'open',merged:false,draft:false,changed_files:32,head:{sha:pins.headSha,ref:'codex/v0.9.85.616-native-browser-predeploy-recovery',repo},base:{sha:pins.baseSha,ref:'main',repo}};
 const rows=pins.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}));
 assert.equal(nativeIncident(m,pins.stableSha),true);
 assert.equal(nativeIncident(m,pins.baseSha),false);
 assert.equal(validateNativeCandidatePins(m,pr,rows).treeSha,pins.treeSha);
 assert.throws(()=>validateNativeCandidatePins({...m,headSha:'a'.repeat(40)},pr,rows),/PINS/);
 assert.throws(()=>validateNativeCandidatePins(m,{...pr,draft:true},rows),/FILES/);
});
test('native .616 requires the actual successful read-only browser step on exact A/B attempt',()=>{
 const context={runId:123,attempt:2,headSha:'a'.repeat(40)};
 const job={id:17,name:'Aktuelle geschützte A/B-Basis prüfen',run_id:123,run_attempt:2,head_sha:context.headSha,status:'completed',conclusion:'success',steps:[{name:'Exakte read-only Browserisolierung auf nativem Runner qualifizieren',number:6,status:'completed',conclusion:'success'}]};
 const jobs={total_count:25,jobs:[job,...Array.from({length:24},(_,i)=>({id:i+100,name:'other-'+i}))]};
 assert.deepEqual(verifyBrowserIsolationNativeAB(jobs,context),{jobId:17,step:6});
 for(const mutate of [j=>j.jobs[0].steps[0].conclusion='skipped',j=>j.jobs[0].steps=[],j=>j.jobs[0].run_attempt=1,j=>j.jobs[0].head_sha='b'.repeat(40),j=>j.jobs[0].steps.push(j.jobs[0].steps[0]),j=>j.total_count=24]){
  const altered=structuredClone(jobs);mutate(altered);
  assert.throws(()=>verifyBrowserIsolationNativeAB(altered,context),/BROWSER_ISOLATION/);
 }
});

import {browserCommitReader} from './worker-context.mjs';
test('.616 exact immutable Git commit projections deduplicate twelve observations without caching any mutable read',async()=>{
 const shas=['1','2','3','4','5','6','7'].map(x=>x.repeat(40)),counts=new Map(),mutable=['branches/main','branches/mid-stable','pulls/1207','actions/runs/49531296773','actions/runs/49531296773/artifacts?per_page=100','actions/runs/49541103240/approvals','rulesets/28641040','commits/'+shas[0],'git/ref/tags/mid-cd-claims/x','contents/.github/workflows/install-mid.yml?ref='+shas[0]];
 const read=async p=>{
  counts.set(p,(counts.get(p)??0)+1);
  if(p.startsWith('git/commits/'))return {sha:p.split('/').at(-1),tree:{sha:tree},parents:[{sha:base}],message:'exact',verification:{verified:true}};
  return {sequence:counts.get(p)};
 };
 const memory=new Map();
 // Four observations per full A/B, three distinct full controller proofs.
 for(let round=0;round<3;round++){
  const get=browserCommitReader(read,shas,memory);
  for(let n=0;n<4;n++){
   const rows=await Promise.all(shas.map(x=>get('git/commits/'+x)));
   assert.equal(rows[0].sha,shas[0]);assert.equal(rows[0].verification,undefined);
   for(const p of mutable)assert.equal((await get(p)).sequence,round*4+n+1);
  }
 }
 assert.equal(shas.reduce((n,x)=>n+counts.get('git/commits/'+x),0),7);
 for(const p of mutable)assert.equal(counts.get(p),12);
});
test('only exact allowed commit SHA paths are cached; aliases, alternate queries and signed commits are read live',async()=>{
 let n=0;const get=browserCommitReader(async p=>({sequence:++n}),[head]);
 for(const p of ['git/commits/main','git/commits/'+tree,'git/commits/'+head+'?x=1','commits/'+head,'branches/main']){assert.notEqual((await get(p)).sequence,(await get(p)).sequence);}
});
test('fresh returned projections are independent; caller mutation neither poisons cached SHA nor leaks verification',async()=>{
 let reads=0;const get=browserCommitReader(async()=>{reads++;return {sha:head,tree:{sha:tree},parents:[{sha:base}],message:'original',verification:{verified:true}}},[head]);
 const x=await get('git/commits/'+head);x.tree.sha=synthetic;x.parents[0].sha=synthetic;x.message='changed';
 assert.deepEqual(await get('git/commits/'+head),{sha:head,tree:{sha:tree},parents:[{sha:base}],message:'original'});assert.equal(reads,1);
});
test('concurrent exact immutable reads share a bounded request, new reader context does not inherit old readback',async()=>{
 let n=0;const read=async()=>{n++;return {sha:head,tree:{sha:tree},parents:[],message:'exact'}};
 const a=browserCommitReader(read,[head]);await Promise.all(Array.from({length:20},()=>a('git/commits/'+head)));assert.equal(n,1);
 await browserCommitReader(read,[head])('git/commits/'+head);assert.equal(n,2);
});
for(const [label,patch] of [['incorrect SHA',{sha:tree}],['invalid tree',{tree:{sha:'bad'}}],['invalid parent',{parents:[{sha:'bad'}]}],['duplicate parents',{parents:[{sha:base},{sha:base}]}],['missing message',{message:undefined}]]){
 test('immutable projection rejects '+label+' and never retries after invalid response',async()=>{
  let n=0;const g=browserCommitReader(async()=>{n++;return {sha:head,tree:{sha:tree},parents:[{sha:base}],message:'exact',...patch}},[head]);
  await assert.rejects(g('git/commits/'+head),/MID_RECOVERY_WORKER_IMMUTABLE_COMMIT/);
  await assert.rejects(g('git/commits/'+head),/MID_RECOVERY_WORKER_IMMUTABLE_COMMIT/);assert.equal(n,1);
 });
}
test('request guard reason is now visible without any transport or credential detail',()=>{
 assert.equal(nativeRecoveryDiagnostic('full_ab_evidence',new Error('MID_RECOVERY_REQUEST')).reason,'MID_RECOVERY_REQUEST');
 assert.equal(nativeRecoveryDiagnostic('full_ab_evidence',new Error('MID_RECOVERY_REQUEST_SECRET')).reason,null);
});

test('one recovery adapter cannot extend the seven-object immutable budget across changed pin sets',async()=>{
 const memory=new Map(),shas=['1','2','3','4','5','6','7'].map(x=>x.repeat(40));
 let n=0;const read=async p=>{n++;return {sha:p.split('/').at(-1),tree:{sha:tree},parents:[],message:'exact'}};
 const get=browserCommitReader(read,shas,memory);for(const h of shas)await get('git/commits/'+h);
 await assert.rejects(browserCommitReader(read,[head],memory)('git/commits/'+head),/IMMUTABLE_BUDGET/);
 assert.equal(n,7);assert.equal(memory.size,7);
});

import {signerQualificationContext,signerQualificationScope,requireSignerPinBeforeMutation} from './worker-context.mjs';
import {readFileSync as readSignerFixture} from 'node:fs';
const signerM={operation:'recover',pr:9999,baseSha:'ac7368c82179ddd42027bf787d0705c14f22fe48',headSha:'b'.repeat(40)};
const signerStable='377b6e473eb8f705292a1cec4048cfa436224362';
test('unassigned Signer context remains barred from protected mutation with no owner pin',()=>{
 assert.equal(signerQualificationScope(signerM),true);
 assert.equal(signerQualificationContext(signerM,signerStable,undefined),undefined);
 assert.equal(nativeIncident(signerM,signerStable),false);
 assert.throws(()=>requireSignerPinBeforeMutation(signerM),/SIGNER_OWNER_PIN_MISSING/);
 assert.doesNotThrow(()=>requireSignerPinBeforeMutation(fixture().m));
});
test('Signer exact owner pin remains qualification-only without independent admission; all existing scopes stay unchanged',()=>{
 const source=readSignerFixture(new URL('./worker-context.mjs',import.meta.url),'utf8');
 const paths=[...source.slice(source.indexOf('const signerPaths='),source.indexOf('export function signerQualificationScope')).matchAll(/'([^']+\.(?:mjs|json|md|yml))'/g)].map(x=>x[1]);
 assert.equal(paths.length,24);
 const pin={schema:'mid.worker-recovery-candidate.v1',pr:signerM.pr,baseSha:signerM.baseSha,headSha:signerM.headSha,stableSha:signerStable,treeSha:'c'.repeat(40),files:paths.map(path=>({path,sha:'a'.repeat(40)}))};
 const c=signerQualificationContext(signerM,signerStable,pin);
 assert.equal(c.qualificationOnly,true);assert.equal(c.installer,49575470231);
 for(const wrong of [{...pin,pr:1207},{...pin,headSha:'1'.repeat(40)},{...pin,treeSha:'invalid'},{...pin,files:pin.files.slice(1)},{...pin,files:pin.files.map((x,k)=>k===0?{...x,path:'other'}:x)}])assert.equal(signerQualificationContext(signerM,signerStable,wrong),undefined);
 assert.throws(()=>requireSignerPinBeforeMutation(signerM),/SIGNER_OWNER_PIN_MISSING/);
});

import {signerBoundaryProbe,signerPinnedABGet} from './worker-context.mjs';
function boundaryFixture(){
 const m=signerM,host={rootSha:'d'.repeat(40)},synthetic='e'.repeat(40),tree='c'.repeat(40),stable=signerStable;
 const b={schema:'mid.signer-native-repair-boundary.v1',main:m.baseSha,stable,head:m.headSha,synthetic,rootSha:host.rootSha,treeSha:tree,prNumber:m.pr,draft:false,readCount:31,candidateObservationSha256:'a'.repeat(64),incidentObservationSha256:'0d0773cc347b30e3fb7d70a5f9d8c210323e390d2537c1ae8711dbda971ea4c6',qualificationOnly:false,releaseAuthorized:false,writeAuthorized:false};
 const args={head:m.headSha,synthetic,prNumber:m.pr,event:'pull_request'};
 return {b,args,scope:{m,host,synthetic,tree,stable}};
}
test('protected boundary pairing passes only after two exact fresh ordered projections',async()=>{
 const f=boundaryFixture(),orders=[],p=signerBoundaryProbe(async a=>{orders.push(a.boundaryOrder);return structuredClone(f.b)},f.scope);
 assert.throws(p.finish,/SIGNER_BOUNDARY_PAIR/);
 await p.probe(f.args);assert.throws(p.finish,/SIGNER_BOUNDARY_PAIR/);
 await p.probe(f.args);const r=p.finish();assert.deepEqual(orders,['start','finish']);assert.equal(r.readCount,62);assert.equal(r.releaseAuthorized,false);assert.equal(r.writeAuthorized,false);
 await assert.rejects(p.probe(f.args),/SIGNER_BOUNDARY_CONTEXT/);
});
for(const [name,mutate] of [
 ['wrong root',b=>b.rootSha='1'.repeat(40)],['different candidate',b=>b.head='1'.repeat(40)],['wrong snapshot',b=>b.treeSha='1'.repeat(40)],['wrong prior evidence',b=>b.incidentObservationSha256='1'.repeat(64)],['authority claimed',b=>b.qualificationOnly=true],['unreviewed Draft',b=>b.draft=true],['partial read',b=>b.readCount=30]
])test('protected boundary denies '+name,async()=>{const f=boundaryFixture();mutate(f.b);const p=signerBoundaryProbe(async()=>structuredClone(f.b),f.scope);await assert.rejects(p.probe(f.args),/SIGNER_BOUNDARY_PROOF/);});
test('paired boundary detects candidate projection drift across independent A/B payload',async()=>{
 const f=boundaryFixture();let n=0;const p=signerBoundaryProbe(async()=>({...f.b,candidateObservationSha256:String(++n).repeat(64)}),f.scope);
 await p.probe(f.args);await assert.rejects(p.probe(f.args),/SIGNER_BOUNDARY_DRIFT/);
});
test('re-inspection reads fresh A/B inventory, rejects added or changed runs before expensive reads',async()=>{
 const head=signerM.headSha,path='actions/runs?head_sha='+head+'&per_page=100',expected={abRunId:99,abAttempt:1,supersededRuns:[[90,1]]};
 const rows=[{id:90,run_attempt:1,workflow_id:401926482},{id:99,run_attempt:1,path:'.github/workflows/build-parity-qualification.yml'},{id:1,workflow_id:4}];
 let n=0;const get=signerPinnedABGet(async()=>{n++;return {total_count:rows.length,workflow_runs:structuredClone(rows)}},head,expected);
 await get(path);await get('branches/main');assert.equal(n,2);
 rows[0].run_attempt=2;await assert.rejects(get(path),/SIGNER_AB_INVENTORY_DRIFT/);
 rows[0].run_attempt=1;rows.push({id:91,run_attempt:1,workflow_id:401926482});await assert.rejects(get(path),/SIGNER_AB_INVENTORY_DRIFT/);
});

function targetCaptureRootFixture(){
 const paths=['MID_RELEASE_TARGET.json','MID_BASELINE.json','docs/releases/MID_RELEASE_NOTES_0.9.85.622.json','tools/ci/activate-release-successor.mjs','tools/ci/activate-release-successor.test.mjs','tools/ci/target-capture-recovery.mjs','tools/ci/native-repair-admission.mjs','tools/ci/native-repair-admission.test.mjs','tools/ci/native-recovery-authority.mjs','tools/ci/native-recovery-authority.test.mjs'];
 const base='fe5e80c130d42c2bdcc84614b94c1a620e477a2b',stable='8eb5ac8881bccf33eb3d29a192749906d1659067';
 const m={operation:'recover',pr:1223,headSha:head,baseSha:base,sourceRunId:100,failedBotRunId:50003065016},pinned={schema:'mid.worker-recovery-candidate.v1',pr:1223,baseSha:base,stableSha:stable,headSha:head,treeSha:tree,files:paths.map(path=>({path,sha:'a'.repeat(40)}))};
 const pr={number:1223,state:'open',merged:false,draft:false,changed_files:paths.length,head:{sha:head,ref:'codex/v0.9.85.622-native-target-recovery',repo:own},base:{sha:base,ref:'main',repo:own}};
 return {m,pinned,pr,stable,rows:pinned.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('new .622 capture context stays exact and preserves all historical contexts',()=>{const f=targetCaptureRootFixture();assert.equal(nativeIncident(f.m,f.stable),true);assert.equal(validateNativeCandidatePins(f.m,f.pr,f.rows,f.pinned),f.pinned);for(const patch of [{pr:1224},{baseSha:head},{operation:'prepare-image'}])assert.equal(nativeIncident({...f.m,...patch},f.stable),false);assert.equal(nativeIncident(f.m,head),false);});
test('new .622 root never loads candidate after absent, altered or duplicated capture failure line',async()=>{for(const log of ['', 'MID_INSTALLER_REUSE_CAPTURE_UNVERIFIED','2026-12-17T07:44:14.6143397Z MID_INSTALLER_REUSE_CAPTURE_UNVERIFIED\n2026-12-17T07:44:14.6143397Z MID_INSTALLER_REUSE_CAPTURE_UNVERIFIED']){const f=targetCaptureRootFixture();let gets=0;const api=async()=>{gets++;throw Error('no GET after rejected log');};api.readBotLog=async id=>{assert.equal(id,154134502798);return log;};await assert.rejects(nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:tree}},{pinned:f.pinned}),/TARGET_CAPTURE_LOG/);assert.equal(gets,0);}});
test('new .622 root still requires full independent two-arm A/B and unchanged source identity after original failure',async()=>{const f=targetCaptureRootFixture();let logs=0,options;const api=async(method,path)=>{assert.equal(method,'GET');assert.equal(path,'repos/MeteoMartini/MID/pulls/1223/files?per_page=100');return {status:200,data:f.rows};};api.readBotLog=async id=>{logs++;assert.equal(id,154134502798);return '2026-12-17T07:44:14.6143397Z MID_INSTALLER_REUSE_CAPTURE_UNVERIFIED\n';};const load=async()=>({dir:'/tmp/fixture',run:()=>{throw Error('no subprocess');},import:async()=>({})});const collect=async o=>{options=o;return {schema:'mid.premerge-ab-admission.v1',repository:own.full_name,repositoryId:own.id,stage:'pre_merge',version:'0.9.85.622',applicable:true,exactPayloadBytesVerified:true,snapshot:o.snapshot,releaseAuthorized:false,reuseAuthorized:false,runId:400,attempt:1,sourceTree:tree,ab:{state:'FULL_REGRESSION_AB_OBSERVED',slotsPerArm:10,testExecutions:2000}};};const result=await nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:tree}},{load,pinned:f.pinned,collect});assert.equal(logs,1);assert.equal(options.nativeRecovery,true);assert.equal(result.sourceRunId,100);assert.equal(result.stableSha,f.stable);assert.equal(result.headSha,head);});

import {verifyInventoryFailureLogs} from './worker-context.mjs';
test('.623 inventory owner pin admits only the exact frozen candidate and original successful publisher',()=>{
 const record=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))),p=record.inventory623;
 const m={operation:'recover',pr:1231,baseSha:p.baseSha,headSha:p.headSha,sourceRunId:999,failedBotRunId:50091534102};
 const own={id:1305110795,full_name:'MeteoMartini/MID'};
 const pr={number:1231,state:'open',merged:false,draft:false,changed_files:p.files.length,head:{sha:p.headSha,ref:'chatgpt/v0.9.85.623-inventory-recovery',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 const files=p.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}));
 assert.equal(nativeIncident(m,p.stableSha),true);assert.equal(nativeIncident({...m,pr:1232},p.stableSha),false);assert.equal(nativeIncident({...m,baseSha:'a'.repeat(40)},p.stableSha),false);assert.equal(nativeIncident(m,'a'.repeat(40)),false);
 assert.doesNotThrow(()=>validateNativeCandidatePins(m,pr,files,p));
 assert.throws(()=>validateNativeCandidatePins(m,{...pr,draft:true},files,p));
 assert.throws(()=>validateNativeCandidatePins(m,pr,files.slice(1),p));
 assert.throws(()=>validateNativeCandidatePins(m,pr,[{...files[0],sha:'a'.repeat(40)},...files.slice(1)],p));
 assert.throws(()=>validateNativeCandidatePins(m,pr,files,{...p,headSha:'a'.repeat(40)}));
 const run={id:50091534102,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:p.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 const observed=verifyWorkerIncidentPublisher(m,run);assert.equal(observed.releaseAuthorized,false);assert.equal(observed.writeAuthorized,false);
 assert.throws(()=>verifyWorkerIncidentPublisher({...m,sourceRunId:50088815046},run));
 assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,conclusion:'failure'}));
 assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,head_sha:p.baseSha}));
 assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,run_attempt:2}));
});
const inventoryLogOne='2026-12-17T15:44:50.0101254Z MID_INSTALLER_REUSE_INVENTORY',inventoryLogThree='2026-12-17T15:44:34.8948471Z MID_INSTALLER_REUSE_INVENTORY';
test('.623 inventory original log evidence is exact, bounded, and grants no authority',()=>{
 assert.deepEqual(verifyInventoryFailureLogs(inventoryLogOne+'\n',inventoryLogThree+'\n'),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const [a,b]of [[undefined,inventoryLogThree],[inventoryLogOne,null],['wrong',inventoryLogThree],[inventoryLogOne,inventoryLogThree.replace('INVENTORY','CAPTURE_UNVERIFIED')],[inventoryLogOne+'\n'+inventoryLogOne,inventoryLogThree],[inventoryLogOne,inventoryLogThree+'\n'+inventoryLogThree],['x'.repeat(4*1024*1024)+inventoryLogOne,inventoryLogThree]])assert.throws(()=>verifyInventoryFailureLogs(a,b),/MID_RECOVERY_WORKER_INVENTORY_LOG/);
});

import {verifyInventory634FailureLog} from './worker-context.mjs';
function inventory634RootFixture(){
 const record=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))),p=record.inventory634;
 const own={id:1305110795,full_name:'MeteoMartini/MID'};
 const m={operation:'recover',pr:1258,baseSha:p.baseSha,headSha:p.headSha,sourceRunId:999,failedBotRunId:50343416058};
 const pr={number:1258,state:'open',merged:false,draft:false,changed_files:p.files.length,head:{sha:p.headSha,ref:'codex/v0.9.85.634-native-inventory-readback-recovery',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 return {p,m,pr,own,files:p.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('.634 owner pin stays separate from .623 and cannot admit unpinned or drifted candidates',()=>{
 const {p,m,pr,own,files}=inventory634RootFixture();
 assert.equal(nativeIncident(m,p.stableSha),true);assert.equal(nativeIncident({...m,pr:1259},p.stableSha),false);assert.equal(nativeIncident({...m,baseSha:'a'.repeat(40)},p.stableSha),false);assert.equal(nativeIncident(m,'a'.repeat(40)),false);
 assert.doesNotThrow(()=>validateNativeCandidatePins(m,pr,files,p));
 for(const pin of [null,{...p,headSha:'a'.repeat(40)},{...p,files:p.files.slice(1)},{...p,treeSha:'bad'}])assert.throws(()=>validateNativeCandidatePins(m,pr,files,pin));
 assert.throws(()=>validateNativeCandidatePins(m,{...pr,draft:true},files,p));
 assert.throws(()=>validateNativeCandidatePins(m,pr,[{...files[0],sha:'a'.repeat(40)},...files.slice(1)],p));
 const run={id:50343416058,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:p.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(m,run).writeAuthorized,false);
 for(const change of [{run_attempt:2},{conclusion:'failure'},{head_sha:p.baseSha}])assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,...change}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...m,sourceRunId:50339704228},run));
});
test('.634 exact original failure log is bounded and not authority',()=>{
 const line='2026-12-18T16:59:40.5971922Z MID_INSTALLER_REUSE_INVENTORY';
 assert.deepEqual(verifyInventory634FailureLog(line+'\n'),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const bad of [null,'','wrong',line+'\n'+line,'x'.repeat(4*1024*1024)+line,line.replace('INVENTORY','ARTIFACT')])assert.throws(()=>verifyInventory634FailureLog(bad),/MID_RECOVERY_WORKER_INVENTORY_LOG/);
});

import {verifyInventory649FailureLog} from './worker-context.mjs';
function inventory649RootFixture(){
 const record=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))),p=record.inventory649;
 const own={id:1305110795,full_name:'MeteoMartini/MID'};
 const m={operation:'recover',pr:1286,baseSha:p.baseSha,headSha:p.headSha,sourceRunId:999,failedBotRunId:50693222961};
 const pr={number:1286,state:'open',merged:false,draft:false,changed_files:p.files.length,head:{sha:p.headSha,ref:'codex/v0.9.85.649-native-inventory-readback-recovery',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 return {p,m,pr,own,files:p.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('.649 owner pin stays separate from .623 and cannot admit unpinned or drifted candidates',()=>{
 const {p,m,pr,own,files}=inventory649RootFixture();
 assert.equal(nativeIncident(m,p.stableSha),true);assert.equal(nativeIncident({...m,pr:1287},p.stableSha),false);assert.equal(nativeIncident({...m,baseSha:'a'.repeat(40)},p.stableSha),false);assert.equal(nativeIncident(m,'a'.repeat(40)),false);
 assert.doesNotThrow(()=>validateNativeCandidatePins(m,pr,files,p));
 for(const pin of [null,{...p,headSha:'a'.repeat(40)},{...p,files:p.files.slice(1)},{...p,treeSha:'bad'}])assert.throws(()=>validateNativeCandidatePins(m,pr,files,pin));
 assert.throws(()=>validateNativeCandidatePins(m,{...pr,draft:true},files,p));
 assert.throws(()=>validateNativeCandidatePins(m,pr,[{...files[0],sha:'a'.repeat(40)},...files.slice(1)],p));
 const run={id:50693222961,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:p.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(m,run).writeAuthorized,false);
 for(const change of [{run_attempt:2},{conclusion:'failure'},{head_sha:p.baseSha}])assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,...change}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...m,sourceRunId:50691835401},run));
});
test('.649 exact original failure log is bounded and not authority',()=>{
 const line='2026-12-20T23:17:03.4469183Z MID_INSTALLER_REUSE_INVENTORY_ARTIFACTS_COUNT_MISMATCH';
 assert.deepEqual(verifyInventory649FailureLog(line+'\n'),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const bad of [null,'','wrong',line+'\n'+line,'x'.repeat(4*1024*1024)+line,line.replace('INVENTORY','ARTIFACT')])assert.throws(()=>verifyInventory649FailureLog(bad),/MID_RECOVERY_WORKER_INVENTORY_LOG/);
});

import {verifyMapBudget656FailureLog} from './worker-context.mjs';
function mapBudget656Fixture(){
 const p=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).mapBudget656;
 const m={operation:'recover',pr:1308,baseSha:p.baseSha,headSha:p.headSha,sourceRunId:999,failedBotRunId:50875727527};
 const pr={number:1308,state:'open',merged:false,draft:false,changed_files:p.files.length,head:{sha:p.headSha,ref:'codex/v0.9.85.656-map-shard-recovery',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 return {p,m,pr,files:p.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
const mapBudget656Log="2026-12-21T19:20:48.3356209Z Suite: 900.7 s; langsamste Prüfungen: test-unified-map-layers-0985167.mjs 900.6 s; test-geosphere-inca-nowcast.mjs 0.1 s\n2026-12-21T19:20:48.3578198Z ##[error]The action 'Vollständigen Heavy-Anteil des gleichen Releases prüfen' has timed out after 15 minutes.\n";
test('.656 owner admission binds the new exact head/tree and twenty-four blobs, with historical profiles retained',()=>{
 const f=mapBudget656Fixture();assert.equal(f.p.files.length,24);assert.equal(nativeIncident(f.m,f.p.stableSha),true);assert.equal(nativeIncident({...f.m,pr:1309},f.p.stableSha),false);assert.equal(nativeIncident(f.m,f.p.baseSha),false);
 assert.doesNotThrow(()=>validateNativeCandidatePins(f.m,f.pr,f.files));
 for(const p of [null,{...f.p,headSha:head},{...f.p,treeSha:'bad'},{...f.p,files:f.p.files.slice(1)}])assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.files,p));
 for(const patch of [{draft:true},{changed_files:11},{head:{...f.pr.head,sha:head}},{base:{...f.pr.base,sha:stable}}])assert.throws(()=>validateNativeCandidatePins(f.m,{...f.pr,...patch},f.files));
 assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,[{...f.files[0],sha:head},...f.files.slice(1)]));
 const run={id:50875727527,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:f.p.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(f.m,run).failedInstallerRunId,50875951403);
 for(const patch of [{run_attempt:2},{conclusion:'failure'},{head_sha:f.p.baseSha}])assert.throws(()=>verifyWorkerIncidentPublisher(f.m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...f.m,sourceRunId:50873226701},run));
 const records=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url)));
 assert.ok(records.inventory649);assert.ok(records.inventory634);assert.ok(records.inventory623);assert.ok(records.browserPredeploy);
});
test('.656 exact original timeout lines are bounded, unique and confer no authority',()=>{
 assert.deepEqual(verifyMapBudget656FailureLog(mapBudget656Log),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const log of [null,'','wrong',mapBudget656Log.split('\n')[0],mapBudget656Log+mapBudget656Log,mapBudget656Log.replace('900.7','900.6'),'x'.repeat(4*1024*1024)+mapBudget656Log])assert.throws(()=>verifyMapBudget656FailureLog(log),/MAP_BUDGET_LOG/);
});
test('.656 invalid original failure stops before API reads, candidate loading and any mutation',async()=>{
 const f=mapBudget656Fixture();let reads=0,loads=0;
 const api=async()=>{reads++;throw Error('must not read');};api.readBotLog=async id=>{assert.equal(id,157036114733);return mapBudget656Log.replace('15 minutes','16 minutes');};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:f.p.treeSha}},{load:async()=>{loads++;}}),/MAP_BUDGET_LOG/);assert.equal(reads,0);assert.equal(loads,0);
});
test('.656 original failure does not replace full independent two-arm A/B or the actual candidate admission',async()=>{
 const f=mapBudget656Fixture();let logs=0,admissions=0,collections=0;
 const api=async(method,path)=>{assert.equal(method,'GET');assert.equal(path,'repos/MeteoMartini/MID/pulls/1308/files?per_page=100');return {status:200,data:f.files};};api.readBotLog=async()=>{logs++;return mapBudget656Log;};
 const load=async()=>({dir:'/tmp/fixture',run:()=>{throw Error('no subprocess');},import:async()=>({qualifyNativeRepair:async()=>{admissions++;throw Error('fixture admission rejected');}})});
 const collect=async options=>{collections++;assert.equal(options.nativeRecovery,true);assert.equal(options.snapshot.stableSha,f.p.stableSha);return options.dependencies.qualifyNativeRepair();};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:f.p.treeSha}},{load,collect}),/fixture admission rejected/);
 assert.equal(logs,1);assert.equal(collections,1);assert.equal(admissions,1);
});
test('.656 new Source reservation keeps version655 and actual failed-Main epoch, without replaying original claims',async()=>{
 const f=mapBudget656Fixture(),calls=[];const load=async()=>({import:async()=>({githubClaimTransport:()=>({}),acquireAtomicClaim:async p=>{calls.push(p);return {acquired:true};}})});
 await reserveNativeSource(null,f.m,{runId:300},'fixture-token',{load});assert.equal(calls.length,1);assert.equal(calls[0].scope.version,'0.9.85.655');assert.equal(calls[0].scope.pr,1308);assert.equal(calls[0].scope.epochSha,f.p.baseSha);assert.equal(calls[0].scope.headSha,f.p.headSha);assert.equal(calls[0].owner,'native-recovery-source:300:1');
});

import {verifyDispatchHold662Log} from './worker-context.mjs';
import * as rootContext from './worker-context.mjs';
import {recoveryPrReady} from './controller.mjs';
const hold662Log='2026-12-23T14:32:27.7066739Z MID_NATIVE_DISPATCH_CLAIM_HOLD\n2026-12-23T14:32:27.7125862Z ##[error]Process completed with exit code 1.\n';
function dispatchHold662Fixture(){
 const p=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).dispatchHold662;
 const m={operation:'recover',pr:p.pr,baseSha:p.baseSha,headSha:p.headSha,sourceRunId:999,failedBotRunId:51356698382};
 const pr={number:p.pr,state:'open',merged:false,draft:false,mergeable:true,merge_commit_sha:synthetic,changed_files:p.files.length,head:{sha:p.headSha,ref:'claude/v0.9.85.662-installer-dispatch-recovery',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 return {p,m,pr,files:p.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('.662 owner admission binds exact head, tree and twelve blobs; historical profiles are retained',()=>{
 const f=dispatchHold662Fixture();assert.equal(f.p.files.length,12);assert.equal(f.p.files.some(x=>/^(?:src|\.github|ci)\//.test(x.path)),false);
 assert.equal(nativeIncident(f.m,f.p.stableSha),true);assert.equal(nativeIncident({...f.m,pr:f.p.pr+1},f.p.stableSha),false);assert.equal(nativeIncident(f.m,f.p.baseSha),false);
 assert.doesNotThrow(()=>validateNativeCandidatePins(f.m,f.pr,f.files));
 for(const p of [null,{...f.p,headSha:head},{...f.p,treeSha:'bad'},{...f.p,files:f.p.files.slice(1)}])assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.files,p));
 for(const patch of [{draft:true},{changed_files:11},{head:{...f.pr.head,sha:head}},{head:{...f.pr.head,ref:'claude/other'}},{base:{...f.pr.base,sha:stable}}])assert.throws(()=>validateNativeCandidatePins(f.m,{...f.pr,...patch},f.files));
 assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,[{...f.files[0],sha:head},...f.files.slice(1)]));
 const records=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url)));
 for(const k of ['mapBudget656','inventory649','inventory634','inventory623','browserPredeploy'])assert.ok(records[k]);
});
test('.662 binds the failed publisher without inventing an Installer; other incidents still need a successful publisher',()=>{
 const f=dispatchHold662Fixture();
 const run={id:51356698382,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:f.p.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'failure',repository:own,head_repository:own};
 const r=verifyWorkerIncidentPublisher(f.m,run);assert.equal(r.failedInstallerRunId,null);assert.equal(r.writeAuthorized,false);
 for(const patch of [{run_attempt:2},{conclusion:'success'},{head_sha:f.p.baseSha},{id:1}])assert.throws(()=>verifyWorkerIncidentPublisher(f.m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...f.m,sourceRunId:51353336133},run));
 const old=mapBudget656Fixture();assert.throws(()=>verifyWorkerIncidentPublisher(old.m,{...run,id:50875727527,head_sha:old.p.stableSha}));
 assert.equal(rootContext.workerSourceWorkflowBlob(f.m,f.m.headSha),'7ec802f28732a0d671b69469e630298d681f1d83');
 assert.equal(rootContext.workerSourceWorkflowBlob(old.m,old.m.headSha),'4db8d3c6c5ef96fa99390c7a94a55d2345f150f3');
});
test('.662 admits the operational claude zone but no other or unversioned branch',()=>{
 const f=dispatchHold662Fixture();assert.equal(recoveryPrReady(f.pr,f.m),true);
 for(const ref of ['claude/other','replit/v0.9.85.662-x','feature/v0.9.85.662-x','claude/v0.9.85.662-x/y'])assert.throws(()=>recoveryPrReady({...f.pr,head:{...f.pr.head,ref}},f.m),/PR_BRANCH/);
});
test('.662 original hold line is exact, unique and stops everything else when absent',async()=>{
 assert.deepEqual(verifyDispatchHold662Log(hold662Log),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const log of [null,'','wrong',hold662Log+hold662Log,hold662Log.replace('CLAIM_HOLD','POST_UNKNOWN'),'x'.repeat(4*1024*1024)+hold662Log])assert.throws(()=>verifyDispatchHold662Log(log),/DISPATCH_HOLD_LOG/);
 const f=dispatchHold662Fixture();let reads=0,loads=0;const api=async()=>{reads++;throw Error('must not read');};api.readBotLog=async id=>{assert.equal(id,158666006778);return 'other';};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:f.p.treeSha}},{load:async()=>{loads++;}}),/DISPATCH_HOLD_LOG/);assert.equal(reads,0);assert.equal(loads,0);
});
test('.662 reservation and dispatch use the new PR and the original Source as typed predecessor',async()=>{
 const f=dispatchHold662Fixture(),claims=[],sent=[];
 const load=async()=>({dir:'/tmp/fixture',git:()=>'',run:()=>JSON.stringify({sourceInventorySha256:'a'.repeat(64),sourcePaths:1}),import:async()=>({githubClaimTransport:()=>({}),acquireAtomicClaim:async p=>{claims.push(p);return {acquired:true};},dispatchNativeInstallerOnce:async p=>{sent.push(p);return {runId:7};}})});
 await reserveNativeSource(null,f.m,{runId:300},'fixture-token',{load});
 assert.equal(claims[0].scope.version,'0.9.85.661');assert.equal(claims[0].scope.pr,f.p.pr);assert.equal(claims[0].scope.epochSha,f.p.baseSha);assert.equal(claims[0].owner,'native-recovery-source:300:1');
 const merge='9'.repeat(40);
 const api=async(method,path)=>{assert.equal(method,'GET');return {status:200,data:path.endsWith('/runs/999')?{id:999,head_sha:f.m.headSha,status:'completed',conclusion:'success',run_attempt:1}:{parents:[{sha:f.m.baseSha}],tree:{sha:f.p.treeSha}}};};
 await rootContext.dispatchNativeRecovery(api,f.m,{runId:300,rootSha:head},merge,'fixture-token',{load,expectedSourceAttempt:1});
 const i=sent[0].identity;assert.equal(sent.length,1);assert.equal(sent[0].branch,'claude/v0.9.85.662-installer-dispatch-recovery');assert.equal(i.version,'0.9.85.662');
 assert.deepEqual(i.transport.recovery,{stableSha:f.p.stableSha,predecessorRunId:51353336133,rootRunId:300,rootSha:head,failedBotRunId:51356698382});
});

import {verifyRunStatus663Log} from './worker-context.mjs';
const runStatus663Log='2026-12-23T20:40:55.8414646Z MID_INSTALLER_REUSE_RUN\n2026-12-23T20:40:55.8476886Z ##[error]Process completed with exit code 1.\n';
function runStatus663Fixture(){
 const p=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).runStatus663;
 const m={operation:'recover',pr:p.pr,baseSha:p.baseSha,headSha:p.headSha,sourceRunId:999,failedBotRunId:51432602715};
 const pr={number:p.pr,state:'open',merged:false,draft:false,mergeable:true,merge_commit_sha:synthetic,changed_files:p.files.length,head:{sha:p.headSha,ref:'claude/v0.9.85.663-installer-run-status-recovery',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 return {p,m,pr,files:p.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('.663 owner admission binds exact head, tree and ten blobs; historical profiles are retained',()=>{
 const f=runStatus663Fixture();assert.equal(f.p.files.length,10);assert.equal(f.p.files.some(x=>/^(?:src|\.github|ci|tools\/ruc)\//.test(x.path)),false);
 assert.equal(nativeIncident(f.m,f.p.stableSha),true);assert.equal(nativeIncident({...f.m,pr:f.p.pr+1},f.p.stableSha),false);assert.equal(nativeIncident(f.m,f.p.baseSha),false);
 assert.doesNotThrow(()=>validateNativeCandidatePins(f.m,f.pr,f.files));assert.equal(recoveryPrReady(f.pr,f.m),true);
 for(const p of [null,{...f.p,headSha:head},{...f.p,treeSha:'bad'},{...f.p,files:f.p.files.slice(1)}])assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.files,p));
 for(const patch of [{draft:true},{changed_files:11},{head:{...f.pr.head,sha:head}},{head:{...f.pr.head,ref:'claude/other'}},{base:{...f.pr.base,sha:stable}}])assert.throws(()=>validateNativeCandidatePins(f.m,{...f.pr,...patch},f.files));
 assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,[{...f.files[0],sha:head},...f.files.slice(1)]));
 const run={id:51432602715,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:f.p.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(f.m,run).failedInstallerRunId,51432842116);
 for(const patch of [{run_attempt:2},{conclusion:'failure'},{head_sha:f.p.baseSha}])assert.throws(()=>verifyWorkerIncidentPublisher(f.m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...f.m,sourceRunId:51428199113},run));
 assert.equal(rootContext.workerSourceWorkflowBlob(f.m,f.m.headSha),'7ec802f28732a0d671b69469e630298d681f1d83');
 const records=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url)));for(const k of ['dispatchHold662','mapBudget656','inventory649','inventory634','inventory623'])assert.ok(records[k]);
});
test('.663 original failure line is exact, unique and precedes every other read',async()=>{
 assert.deepEqual(verifyRunStatus663Log(runStatus663Log),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const log of [null,'','wrong',runStatus663Log+runStatus663Log,runStatus663Log.replace('REUSE_RUN','REUSE_CORE'),'x'.repeat(4*1024*1024)+runStatus663Log])assert.throws(()=>verifyRunStatus663Log(log),/RUN_STATUS_LOG/);
 const f=runStatus663Fixture();let reads=0,loads=0;const api=async()=>{reads++;throw Error('must not read');};api.readBotLog=async id=>{assert.equal(id,158931218784);return 'other';};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:f.p.treeSha}},{load:async()=>{loads++;}}),/RUN_STATUS_LOG/);assert.equal(reads,0);assert.equal(loads,0);
});

import {verifyCssCheckpoint666Log} from './worker-context.mjs';
const cssCheckpoint666Log='2026-12-24T08:06:23.7624939Z 1 von 275 Regressionstests fehlgeschlagen: test-favorites-profile-0985242.mjs\n2026-12-24T08:06:23.7783950Z ##[error]Process completed with exit code 1.\n';
function cssCheckpoint666Fixture(){
 const p=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).cssCheckpoint666;
 const m={operation:'recover',pr:p.pr,baseSha:p.baseSha,headSha:p.headSha,sourceRunId:999,failedBotRunId:51539714927};
 const pr={number:p.pr,state:'open',merged:false,draft:false,mergeable:true,merge_commit_sha:synthetic,changed_files:p.files.length,head:{sha:p.headSha,ref:'claude/v0.9.85.666-css-checkpoint-recovery',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 return {p,m,pr,files:p.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('.666 owner admission binds exact head, tree and twelve blobs; historical profiles are retained',()=>{
 const f=cssCheckpoint666Fixture();assert.equal(f.p.files.length,12);assert.equal(f.p.files.some(x=>/^(?:src|\.github|ci|tools\/ruc)\//.test(x.path)),false);
 assert.equal(nativeIncident(f.m,f.p.stableSha),true);assert.equal(nativeIncident({...f.m,pr:f.p.pr+1},f.p.stableSha),false);assert.equal(nativeIncident(f.m,f.p.baseSha),false);
 assert.doesNotThrow(()=>validateNativeCandidatePins(f.m,f.pr,f.files));assert.equal(recoveryPrReady(f.pr,f.m),true);
 for(const p of [null,{...f.p,headSha:head},{...f.p,treeSha:'bad'},{...f.p,files:f.p.files.slice(1)}])assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.files,p));
 for(const patch of [{draft:true},{changed_files:13},{head:{...f.pr.head,sha:head}},{head:{...f.pr.head,ref:'claude/other'}},{base:{...f.pr.base,sha:stable}}])assert.throws(()=>validateNativeCandidatePins(f.m,{...f.pr,...patch},f.files));
 assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,[{...f.files[0],sha:head},...f.files.slice(1)]));
 const run={id:51539714927,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:f.p.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(f.m,run).failedInstallerRunId,51540096024);
 for(const patch of [{run_attempt:2},{conclusion:'failure'},{head_sha:f.p.baseSha}])assert.throws(()=>verifyWorkerIncidentPublisher(f.m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...f.m,sourceRunId:51535495488},run));
 assert.equal(rootContext.workerSourceWorkflowBlob(f.m,f.m.headSha),'7ec802f28732a0d671b69469e630298d681f1d83');
 const records=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url)));for(const k of ['runStatus663','dispatchHold662','mapBudget656','inventory649','inventory634','inventory623'])assert.ok(records[k]);
});
test('.666 original failure line is exact, unique and precedes every other read',async()=>{
 assert.deepEqual(verifyCssCheckpoint666Log(cssCheckpoint666Log),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const log of [null,'','wrong',cssCheckpoint666Log+cssCheckpoint666Log,cssCheckpoint666Log.replace('1 von 275','2 von 275'),'x'.repeat(4*1024*1024)+cssCheckpoint666Log])assert.throws(()=>verifyCssCheckpoint666Log(log),/CSS_CHECKPOINT_LOG/);
 const f=cssCheckpoint666Fixture();let reads=0,loads=0;const api=async()=>{reads++;throw Error('must not read');};api.readBotLog=async id=>{assert.equal(id,159287528631);return 'other';};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:f.p.treeSha}},{load:async()=>{loads++;}}),/CSS_CHECKPOINT_LOG/);assert.equal(reads,0);assert.equal(loads,0);
});

import {verifyPagesBaseline694Logs} from './worker-context.mjs';
const pagesBaseline694Logs=['2026-12-25T20:44:15.7893540Z','2026-12-25T20:45:21.4164027Z'].map(at=>at+' ValueError: Pages deployment job or installer attempt does not match\n##[error]Process completed with exit code 1.\n');
function pagesBaseline694Fixture(){
 const p=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).pagesBaseline694;
 const m={operation:'recover',pr:p.pr,baseSha:p.baseSha,headSha:p.headSha,sourceRunId:999,failedBotRunId:51845220361};
 const pr={number:p.pr,state:'open',merged:false,draft:false,mergeable:true,merge_commit_sha:synthetic,changed_files:p.files.length,head:{sha:p.headSha,ref:'claude/v0.9.85.694-pages-baseline-recovery',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 return {p,m,pr,files:p.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('.694 owner admission binds exact head, tree and twelve blobs; historical profiles are retained',()=>{
 const f=pagesBaseline694Fixture();assert.equal(f.p.files.length,12);assert.equal(f.p.files.some(x=>/^(?:src|\.github|ci|worker|worker-src)\//.test(x.path)),false);
 assert.equal(nativeIncident(f.m,f.p.stableSha),true);assert.equal(nativeIncident({...f.m,pr:f.p.pr+1},f.p.stableSha),false);assert.equal(nativeIncident(f.m,f.p.baseSha),false);
 assert.doesNotThrow(()=>validateNativeCandidatePins(f.m,f.pr,f.files));assert.equal(recoveryPrReady(f.pr,f.m),true);
 for(const p of [null,{...f.p,headSha:head},{...f.p,treeSha:'bad'},{...f.p,files:f.p.files.slice(1)}])assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.files,p));
 for(const patch of [{draft:true},{changed_files:13},{head:{...f.pr.head,sha:head}},{head:{...f.pr.head,ref:'claude/other'}},{base:{...f.pr.base,sha:stable}}])assert.throws(()=>validateNativeCandidatePins(f.m,{...f.pr,...patch},f.files));
 assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,[{...f.files[0],sha:head},...f.files.slice(1)]));
 const run={id:51845220361,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:f.p.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(f.m,run).failedInstallerRunId,51845376442);
 for(const patch of [{run_attempt:2},{conclusion:'failure'},{head_sha:f.p.baseSha}])assert.throws(()=>verifyWorkerIncidentPublisher(f.m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...f.m,sourceRunId:51843748143},run));
 assert.equal(rootContext.workerSourceWorkflowBlob(f.m,f.m.headSha),'dfdaccb80ced78e6c10deadedf9492e87be9102a');
 const records=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url)));for(const k of ['cssCheckpoint666','runStatus663','dispatchHold662','mapBudget656','inventory649','inventory634','inventory623'])assert.ok(records[k]);
});
test('.694 original failure lines of both attempts are exact, unique, ordered and precede every other read',async()=>{
 const [a,b]=pagesBaseline694Logs;assert.deepEqual(verifyPagesBaseline694Logs(a,b),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const logs of [[b,a],[a,a],[a,null],['',b],[a+a,b],[a,b.replace('attempt','run')],[a,'x'.repeat(4*1024*1024)+b]])assert.throws(()=>verifyPagesBaseline694Logs(...logs),/PAGES_BASELINE_LOG/);
 const f=pagesBaseline694Fixture();let reads=0,loads=0;const ids=[],api=async()=>{reads++;throw Error('must not read');};api.readBotLog=async id=>{ids.push(id);return 'other';};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:f.p.treeSha}},{load:async()=>{loads++;}}),/PAGES_BASELINE_LOG/);assert.deepEqual(ids,[160285610179,160286009393]);assert.equal(reads,0);assert.equal(loads,0);
});
import {verifyClaimName2Log} from './worker-context.mjs';
const claimName2Line='2026-12-26T12:50:20.3586319Z ##[error]MID_SOURCE_CLAIM_CREATE_OUTCOME_UNKNOWN; merge remains blocked, no claim or merge retry.';
function claimName2Fixture(){
 const p=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url))).claimName2;
 const m={operation:'recover',pr:p.pr,baseSha:p.baseSha,headSha:p.headSha,sourceRunId:999,failedBotRunId:51950062208};
 const pr={number:p.pr,state:'open',merged:false,draft:false,mergeable:true,merge_commit_sha:synthetic,changed_files:p.files.length,head:{sha:p.headSha,ref:'claude/v2026.12.26.2-claim-name-recovery',repo:own},base:{sha:p.baseSha,ref:'main',repo:own}};
 return {p,m,pr,files:p.files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('2026.12.26.2 owner admission binds exact head, tree and fourteen blobs with Main equal to Stable',()=>{
 const f=claimName2Fixture();assert.equal(f.p.files.length,14);assert.equal(f.p.files.some(x=>/^(?:src|\.github|ci|worker|worker-src|scripts)\//.test(x.path)),false);
 assert.equal(f.p.baseSha,f.p.stableSha);assert.equal(nativeIncident(f.m,f.p.stableSha),true);assert.equal(nativeIncident({...f.m,pr:f.p.pr+1},f.p.stableSha),false);assert.equal(nativeIncident(f.m,stable),false);
 assert.doesNotThrow(()=>validateNativeCandidatePins(f.m,f.pr,f.files));assert.equal(recoveryPrReady(f.pr,f.m),true);
 for(const p of [null,{...f.p,headSha:head},{...f.p,treeSha:'bad'},{...f.p,files:f.p.files.slice(1)}])assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.files,p));
 for(const patch of [{draft:true},{changed_files:15},{head:{...f.pr.head,sha:head}},{head:{...f.pr.head,ref:'claude/other'}},{base:{...f.pr.base,sha:stable}}])assert.throws(()=>validateNativeCandidatePins(f.m,{...f.pr,...patch},f.files));
 const run={id:51950062208,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:f.p.baseSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'failure',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(f.m,run).failedInstallerRunId,null);
 for(const patch of [{run_attempt:2},{conclusion:'success'},{head_sha:stable}])assert.throws(()=>verifyWorkerIncidentPublisher(f.m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...f.m,sourceRunId:51949225702},run));
 assert.equal(rootContext.workerSourceWorkflowBlob(f.m,f.m.headSha),'dfdaccb80ced78e6c10deadedf9492e87be9102a');
 const records=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url)));for(const k of ['pagesBaseline694','cssCheckpoint666','runStatus663','dispatchHold662'])assert.ok(records[k]);
});
test('2026.12.26.2 original failure line is exact, unique and precedes every other read',async()=>{
 assert.deepEqual(verifyClaimName2Log(claimName2Line+'\n'),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const log of [null,'',claimName2Line+'\n'+claimName2Line,claimName2Line.replace('CREATE','X'),'x'.repeat(4*1024*1024)+claimName2Line])assert.throws(()=>verifyClaimName2Log(log),/CLAIM_NAME_LOG/);
 const f=claimName2Fixture();let reads=0;const ids=[],api=async()=>{reads++;throw Error('must not read');};api.readBotLog=async id=>{ids.push(id);return 'other';};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{rootSha:head},f.pr,{sha:synthetic,tree:{sha:f.p.treeSha}},{load:async()=>{throw Error('must not load')}}),/CLAIM_NAME_LOG/);assert.deepEqual(ids,[160619757241]);assert.equal(reads,0);
});


const verifyFinalizerReadbackLog=(...args)=>rootContext.verifyFinalizerReadbackLog(...args);
const finalizer28Manifest={operation:'recover',pr:1513,baseSha:'8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385',headSha:'a'.repeat(40),sourceRunId:999,failedBotRunId:52237216707};
const finalizer28Log='2026-12-28T06:24:38.6148469Z mid-stable wurde ohne Force auf 8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385 fast-forward-promoviert.\n2026-12-28T06:24:38.8275230Z ##[error]mid-stable zeigt auf ee4f96f7bc670527192136fffd8174615533ed6d statt auf den geprüften Release 8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385.\n';
test('finalizer runtime correction requires all24 exact owner-pinned paths; old22-path admission cannot transfer',()=>{
 const files=Array.from({length:24},(_,i)=>({path:'tools/path'+i+'.mjs',sha:String(i%10).repeat(40)}));
 const m=finalizer28Manifest,pinned={schema:'mid.worker-recovery-candidate.v1',pr:1513,baseSha:m.baseSha,stableSha:m.baseSha,headSha:m.headSha,treeSha:tree,files};
 const pr={number:1513,state:'open',merged:false,draft:false,changed_files:24,head:{sha:m.headSha,ref:'codex/v2026.12.28.2-finalizer-readback-recovery',repo:own},base:{sha:m.baseSha,ref:'main',repo:own}};
 const rows=files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}));
 assert.equal(validateNativeCandidatePins(m,pr,rows,pinned),pinned);
 assert.throws(()=>validateNativeCandidatePins(m,{...pr,changed_files:22},rows.slice(0,22),{...pinned,files:files.slice(0,22)}));
 assert.throws(()=>validateNativeCandidatePins(m,pr,rows,{...pinned,headSha:'b'.repeat(40)}));
 assert.throws(()=>validateNativeCandidatePins(m,pr,rows,{...pinned,files:[...files.slice(0,23),files[0]]}));
});
test('post-installed finalizer root binds current Stable and exact successful original publisher independently',()=>{
 const m=finalizer28Manifest,own={id:1305110795,full_name:'MeteoMartini/MID'};
 const run={id:52237216707,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:'ee4f96f7bc670527192136fffd8174615533ed6d',head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(nativeIncident(m,m.baseSha),true);assert.equal(nativeIncident(m,'b'.repeat(40)),false);
 assert.equal(verifyWorkerIncidentPublisher(m,run).failedInstallerRunId,52237425263);
 for(const patch of [{run_attempt:2},{conclusion:'failure'},{head_sha:m.baseSha},{head_branch:'claude/other'}])assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...m,sourceRunId:52236120261},run));
 assert.equal(rootContext.workerSourceWorkflowBlob(m,m.headSha),'802c19a720785739e823c875705d2c55d6280572');
});
test('post-installed finalizer log is exact, unique and checked before any API or candidate import',async()=>{
 assert.deepEqual(verifyFinalizerReadbackLog(finalizer28Log),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const log of [null,'',finalizer28Log+finalizer28Log,finalizer28Log.replace('fast-forward-promoviert.','other'),'x'.repeat(4*1024*1024)+finalizer28Log])assert.throws(()=>verifyFinalizerReadbackLog(log),/FINALIZER_READBACK_LOG/);
 let reads=0,loads=0;const api=async()=>{reads++;throw Error('must not read');};const ids=[];api.readBotLog=async id=>{ids.push(id);return 'other';};
 await assert.rejects(nativeRecoveryPlan(api,finalizer28Manifest,{}, {},{}, {load:async()=>{loads++;throw Error('must not import');},pinned:{}}),/FINALIZER_READBACK_LOG/);
 assert.deepEqual(ids,[161544222258]);assert.equal(reads,0);assert.equal(loads,0);
});


const pagesFinalizerManifest={operation:'recover',pr:1517,baseSha:'ee8209f4f20d2f431ba4f0dc1e77dc2504a55540',headSha:head,sourceRunId:999,failedBotRunId:52263692366};
const pagesFinalizerLogs=['2026-12-28T10:12:24.2711828Z','2026-12-28T10:13:27.7124055Z','2026-12-28T10:14:14.3245765Z'].map(at=>at+' ValueError: Pages deployment job or installer attempt does not match\n');
function pagesFinalizerRootFixture(){
 const m=pagesFinalizerManifest,files=Array.from({length:16},(_,n)=>({path:'tools/pages'+n+'.mjs',sha:String(n%10).repeat(40)}));
 const p={schema:'mid.worker-recovery-candidate.v1',pr:1517,baseSha:m.baseSha,stableSha:'8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385',headSha:m.headSha,treeSha:tree,files};
 const pr={number:1517,state:'open',merged:false,draft:false,changed_files:16,head:{sha:m.headSha,ref:'codex/v2026.12.28.2-pages-provenance-recovery',repo:own},base:{sha:m.baseSha,ref:'main',repo:own}};
 return {m,p,pr,rows:files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('Pages finalizer baseline recovery separates failed Main from published Stable and binds all16 blobs',()=>{
 const {m,p,pr,rows}=pagesFinalizerRootFixture();
 assert.equal(nativeIncident(m,p.stableSha),true);assert.equal(nativeIncident(m,m.baseSha),false);
 assert.equal(validateNativeCandidatePins(m,pr,rows,p),p);
 assert.throws(()=>validateNativeCandidatePins(m,{...pr,changed_files:14},rows.slice(0,14),{...p,files:p.files.slice(0,14)}),'previous14-path pin cannot transfer to required host selection');
 for(const patch of [{headSha:stable},{stableSha:m.baseSha},{baseSha:p.stableSha},{files:p.files.slice(1)},{treeSha:'bad'}])assert.throws(()=>validateNativeCandidatePins(m,pr,rows,{...p,...patch}));
 for(const patch of [{draft:true},{changed_files:17},{base:{...pr.base,sha:p.stableSha}},{head:{...pr.head,ref:'codex/other'}}])assert.throws(()=>validateNativeCandidatePins(m,{...pr,...patch},rows,p));
 assert.throws(()=>validateNativeCandidatePins(m,pr,[{...rows[0],sha:stable},...rows.slice(1)],p));
 assert.equal(rootContext.workerSourceWorkflowBlob(m,m.headSha),'802c19a720785739e823c875705d2c55d6280572');
});
test('Pages finalizer baseline requires exact successful native Root publisher without replaying consumed Source',()=>{
 const m=pagesFinalizerManifest,run={id:52263692366,run_attempt:1,path:'.github/workflows/release-train-preflight.yml',head_sha:'a025cdcaf4714387b7d8217137fdb4c1dc24a948',head_branch:'chatgpt/v0.9.85.562-protected-recovery',event:'workflow_dispatch',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(m,run).failedInstallerRunId,52273261914);
 for(const patch of [{run_attempt:2},{conclusion:'failure'},{head_sha:m.baseSha},{head_branch:'main'},{event:'workflow_run'},{path:'.github/workflows/agent-source-release.yml'}])assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...m,sourceRunId:52261075768},run));
});
test('Pages finalizer baseline requires each of three exact original prebuild failure logs before candidate import',async()=>{
 const verify=(...logs)=>rootContext.verifyPagesFinalizerBaselineLogs(...logs);
 assert.deepEqual(verify(...pagesFinalizerLogs),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const logs of [[...pagesFinalizerLogs].reverse(),pagesFinalizerLogs.slice(0,2),[pagesFinalizerLogs[0],pagesFinalizerLogs[0],pagesFinalizerLogs[2]],['',...pagesFinalizerLogs.slice(1)],[pagesFinalizerLogs[0]+pagesFinalizerLogs[0],...pagesFinalizerLogs.slice(1)],[pagesFinalizerLogs[0],null,pagesFinalizerLogs[2]],[pagesFinalizerLogs[0],pagesFinalizerLogs[1].replace('attempt','run'),pagesFinalizerLogs[2]],['x'.repeat(4*1024*1024)+pagesFinalizerLogs[0],...pagesFinalizerLogs.slice(1)]])assert.throws(()=>verify(...logs),/PAGES_FINALIZER_BASELINE_LOG/);
 const f=pagesFinalizerRootFixture();let reads=0,loads=0;const ids=[],api=async()=>{reads++;throw Error('must not read');};api.readBotLog=async id=>{ids.push(id);return 'other';};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{},f.pr,{},{pinned:f.p,load:async()=>{loads++;}}),/PAGES_FINALIZER_BASELINE_LOG/);
 assert.deepEqual(ids,[161655350174,161655956230,161656335403]);assert.equal(reads,0);assert.equal(loads,0);
});


const logCaptureManifest={operation:'recover',pr:1523,baseSha:'e043507bd23d406e434c60f9132b6800a0d70e0a',headSha:head,sourceRunId:999,failedBotRunId:52290237972};
const logCaptureLogs=["2026-12-28T12:12:23.7859099Z subprocess.CalledProcessError: Command '['gh', 'api', '--method', 'GET', 'repos/MeteoMartini/MID/actions/jobs/161544222258/logs']' returned non-zero exit status 1.\n", "2026-12-28T12:13:15.3687905Z subprocess.CalledProcessError: Command '['gh', 'api', '--method', 'GET', 'repos/MeteoMartini/MID/actions/jobs/161544222258/logs']' returned non-zero exit status 1.\n", "2026-12-28T12:14:05.2037170Z subprocess.CalledProcessError: Command '['gh', 'api', '--method', 'GET', 'repos/MeteoMartini/MID/actions/jobs/161544222258/logs']' returned non-zero exit status 1.\n"];
function logCaptureRootFixture(){
 const m=logCaptureManifest,files=Array.from({length:11},(_,n)=>({path:'tools/log-capture'+n+'.mjs',sha:String(n%10).repeat(40)}));
 const p={schema:'mid.worker-recovery-candidate.v1',pr:1523,baseSha:m.baseSha,stableSha:'8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385',headSha:m.headSha,treeSha:tree,files};
 const pr={number:1523,state:'open',merged:false,draft:false,changed_files:11,head:{sha:m.headSha,ref:'codex/v2026.12.28.2-pages-log-capture-recovery',repo:own},base:{sha:m.baseSha,ref:'main',repo:own}};
 return {m,p,pr,rows:files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('1523 log capture recovery requires exactly11 owner-pinned paths at the second unpromoted Main',()=>{
 const {m,p,pr,rows}=logCaptureRootFixture();assert.equal(nativeIncident(m,p.stableSha),true);assert.equal(nativeIncident(m,m.baseSha),false);assert.equal(validateNativeCandidatePins(m,pr,rows,p),p);
 for(const patch of [{headSha:stable},{stableSha:m.baseSha},{baseSha:p.stableSha},{files:p.files.slice(1)},{treeSha:'bad'}])assert.throws(()=>validateNativeCandidatePins(m,pr,rows,{...p,...patch}));
 for(const patch of [{draft:true},{changed_files:12},{base:{...pr.base,sha:p.stableSha}},{head:{...pr.head,ref:'codex/other'}}])assert.throws(()=>validateNativeCandidatePins(m,{...pr,...patch},rows,p));
 assert.throws(()=>validateNativeCandidatePins(m,pr,[{...rows[0],sha:stable},...rows.slice(1)],p));assert.equal(rootContext.workerSourceWorkflowBlob(m,m.headSha),'802c19a720785739e823c875705d2c55d6280572');
});
test('1523 requires the consumed original Root publisher and a fresh Source proof',()=>{
 const m=logCaptureManifest,run={id:52290237972,run_attempt:1,path:'.github/workflows/release-train-preflight.yml',head_sha:'8b6da63bbb547a4660e4fd741428545db850cc17',head_branch:'chatgpt/v0.9.85.562-protected-recovery',event:'workflow_dispatch',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(m,run).failedInstallerRunId,52292225980);
 for(const patch of [{run_attempt:2},{conclusion:'failure'},{head_sha:m.baseSha},{head_branch:'main'},{event:'workflow_run'},{path:'.github/workflows/agent-source-release.yml'}])assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...m,sourceRunId:52288494522},run));
});
test('1523 requires three exact original capture failures before candidate import',async()=>{
 const verify=(...logs)=>rootContext.verifyPagesLogCaptureLogs(...logs);
 assert.deepEqual(verify(...logCaptureLogs),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const logs of [[...logCaptureLogs].reverse(),logCaptureLogs.slice(0,2),[logCaptureLogs[0],logCaptureLogs[0],logCaptureLogs[2]],['',...logCaptureLogs.slice(1)],[logCaptureLogs[0]+logCaptureLogs[0],...logCaptureLogs.slice(1)],[logCaptureLogs[0],null,logCaptureLogs[2]],[logCaptureLogs[0],logCaptureLogs[1].replace('exit status 1','exit status 2'),logCaptureLogs[2]],['x'.repeat(4*1024*1024)+logCaptureLogs[0],...logCaptureLogs.slice(1)]])assert.throws(()=>verify(...logs),/PAGES_LOG_CAPTURE_LOG/);
 const f=logCaptureRootFixture();let reads=0,loads=0;const ids=[],api=async()=>{reads++;throw Error('must not read');};api.readBotLog=async id=>{ids.push(id);return 'other';};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{},f.pr,{},{pinned:f.p,load:async()=>{loads++;}}),/PAGES_LOG_CAPTURE_LOG/);assert.deepEqual(ids,[161718546102,161719017244,161719506194]);assert.equal(reads,0);assert.equal(loads,0);
});

test('1523 protected A/B boundaries require exactly two fresh full24-read observations',async()=>{
 const f=logCaptureRootFixture(),scope={m:f.m,host:{rootSha:head},synthetic,tree,stable:f.p.stableSha};
 const args={head:f.m.headSha,synthetic,prNumber:1523,event:'pull_request'};
 const b={schema:'mid.pages-log-capture-boundary.v1',main:f.m.baseSha,stable:f.p.stableSha,head:f.m.headSha,synthetic,prNumber:1523,treeSha:tree,rootSha:head,draft:false,readCount:24,observationSha256:'a'.repeat(64),qualificationOnly:false,releaseAuthorized:false,writeAuthorized:false};
 const orders=[],pair=rootContext.logCaptureBoundaryProbe(async a=>{orders.push(a.boundaryOrder);return {...b}},scope);
 assert.throws(pair.finish,/LOG_CAPTURE_BOUNDARY_PAIR/);await pair.probe(args);assert.throws(pair.finish,/LOG_CAPTURE_BOUNDARY_PAIR/);
 await pair.probe(args);assert.deepEqual(orders,['start','finish']);const proof=pair.finish();assert.equal(proof.readCount,48);assert.equal(proof.observationSha256,b.observationSha256);assert.equal(proof.writeAuthorized,false);assert.equal(proof.releaseAuthorized,false);
 await assert.rejects(pair.probe(args),/LOG_CAPTURE_BOUNDARY_CONTEXT/);
 for(const field of ['main','stable','head','synthetic','prNumber','treeSha','rootSha','draft','readCount','observationSha256','qualificationOnly','releaseAuthorized','writeAuthorized']){
  const bad={...b,[field]:typeof b[field]==='boolean'?!b[field]:typeof b[field]==='number'?b[field]+1:'bad'};
  const p=rootContext.logCaptureBoundaryProbe(async()=>bad,scope);await assert.rejects(p.probe(args),/LOG_CAPTURE_BOUNDARY_PROOF/,field);
 }
 let n=0;const drift=rootContext.logCaptureBoundaryProbe(async()=>({...b,observationSha256:String(++n).repeat(64)}),scope);
 await drift.probe(args);await assert.rejects(drift.probe(args),/LOG_CAPTURE_BOUNDARY_DRIFT/);
});

const webProofManifest={operation:'recover',pr:1526,baseSha:'a9a198a92b26805a2a0a9db2a6ba6a344ee03097',headSha:head,sourceRunId:999,failedBotRunId:52314472699};
const webProofLogs=['2026-12-28T14:34:32.5617699Z','2026-12-28T14:35:40.2275936Z','2026-12-28T14:36:41.6445801Z'].map(t=>t+' ValueError: public proof files missing from Pages archive\n');
function webProofRootFixture(){
 const f=logCaptureRootFixture(),m=webProofManifest,p={...f.p,pr:1526,baseSha:m.baseSha};
 const pr={...f.pr,number:1526,base:{...f.pr.base,sha:m.baseSha},head:{...f.pr.head,ref:'codex/v2026.12.28.2-pages-web-proof-recovery'}};
 return {...f,m,p,pr};
}
test('1526 Root binds exactly11 paths to its third unpromoted Main and existing workflow',()=>{
 const f=webProofRootFixture();assert.equal(nativeIncident(f.m,f.p.stableSha),true);assert.equal(validateNativeCandidatePins(f.m,f.pr,f.rows,f.p),f.p);
 for(const patch of [{baseSha:logCaptureManifest.baseSha},{stableSha:f.m.baseSha},{files:f.p.files.slice(1)}])assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.rows,{...f.p,...patch}));
 assert.throws(()=>validateNativeCandidatePins(f.m,{...f.pr,draft:true},f.rows,f.p));assert.equal(rootContext.workerSourceWorkflowBlob(f.m,f.m.headSha),'802c19a720785739e823c875705d2c55d6280572');
});
test('1526 Root authenticates the consumed approved Root publisher and refuses original Source reuse',()=>{
 const m=webProofManifest,run={id:52314472699,run_attempt:1,path:'.github/workflows/release-train-preflight.yml',head_sha:'31e084e20891530c8802b0a55bb00f2a57334185',head_branch:'chatgpt/v0.9.85.562-protected-recovery',event:'workflow_dispatch',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(m,run).failedInstallerRunId,52316322000);
 for(const patch of [{id:52290237972},{run_attempt:2},{conclusion:'failure'},{head_sha:m.baseSha},{head_branch:'main'},{event:'workflow_run'}])assert.throws(()=>verifyWorkerIncidentPublisher(m,{...run,...patch}));
 assert.throws(()=>verifyWorkerIncidentPublisher({...m,sourceRunId:52312224971},run));
});
test('1526 Root requires all three exact archive-layout failures before candidate import',async()=>{
 const verify=(...logs)=>rootContext.verifyPagesWebProofLogs(...logs);
 assert.deepEqual(verify(...webProofLogs),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const logs of [[...webProofLogs].reverse(),webProofLogs.slice(0,2),[webProofLogs[0],webProofLogs[0],webProofLogs[2]],['',...webProofLogs.slice(1)],[webProofLogs[0]+webProofLogs[0],...webProofLogs.slice(1)],[webProofLogs[0],null,webProofLogs[2]],[webProofLogs[0],webProofLogs[1].replace('archive','site'),webProofLogs[2]],['x'.repeat(4*1024*1024)+webProofLogs[0],...webProofLogs.slice(1)]])assert.throws(()=>verify(...logs),/PAGES_WEB_PROOF_LOG/);
 const f=webProofRootFixture(),ids=[];let reads=0,loads=0;const api=async()=>{reads++;throw Error('must not read')};api.readBotLog=async id=>{ids.push(id);return 'other'};
 await assert.rejects(nativeRecoveryPlan(api,f.m,{},f.pr,{},{pinned:f.p,load:async()=>{loads++}}),/PAGES_WEB_PROOF_LOG/);assert.deepEqual(ids,[161799605749,161800325450,161800811071]);assert.equal(reads,0);assert.equal(loads,0);
});
test('1526 protected A/B uses exactly two independent complete25-read boundaries',async()=>{
 const f=webProofRootFixture(),scope={m:f.m,host:{rootSha:head},synthetic,tree,stable:f.p.stableSha},args={head:f.m.headSha,synthetic,prNumber:1526,event:'pull_request'};
 const b={schema:'mid.pages-web-proof-boundary.v1',main:f.m.baseSha,stable:f.p.stableSha,head:f.m.headSha,synthetic,prNumber:1526,treeSha:tree,rootSha:head,draft:false,readCount:25,observationSha256:'a'.repeat(64),qualificationOnly:false,releaseAuthorized:false,writeAuthorized:false};
 const orders=[],pair=rootContext.pagesWebProofBoundaryProbe(async a=>{orders.push(a.boundaryOrder);return {...b}},scope);
 assert.throws(pair.finish,/PAGES_WEB_PROOF_BOUNDARY_PAIR/);await pair.probe(args);assert.throws(pair.finish,/PAGES_WEB_PROOF_BOUNDARY_PAIR/);await pair.probe(args);
 const result=pair.finish();assert.deepEqual(orders,['start','finish']);assert.equal(result.schema,'mid.pages-web-proof-paired-boundary.v1');assert.equal(result.readCount,50);assert.equal(result.observationSha256,b.observationSha256);assert.equal(result.releaseAuthorized,false);assert.equal(result.writeAuthorized,false);await assert.rejects(pair.probe(args),/PAGES_WEB_PROOF_BOUNDARY_CONTEXT/);
 for(const field of ['schema','main','stable','head','synthetic','prNumber','treeSha','rootSha','draft','readCount','observationSha256','qualificationOnly','releaseAuthorized','writeAuthorized']){
  const bad={...b,[field]:typeof b[field]==='boolean'?!b[field]:typeof b[field]==='number'?b[field]+1:'bad'},p=rootContext.pagesWebProofBoundaryProbe(async()=>bad,scope);await assert.rejects(p.probe(args),/PAGES_WEB_PROOF_BOUNDARY_PROOF/,field);
 }
 let n=0;const drift=rootContext.pagesWebProofBoundaryProbe(async()=>({...b,observationSha256:String(++n).repeat(64)}),scope);await drift.probe(args);await assert.rejects(drift.probe(args),/PAGES_WEB_PROOF_BOUNDARY_DRIFT/);
});

const workerOverrideManifest={operation:'recover',pr:1562,baseSha:'676821ff6e99d68fda9bf629757ab59150d72c30',headSha:head,sourceRunId:999,failedBotRunId:52486306021};
const workerStageLog=[
 '2026-12-29T09:10:15.5524677Z ╰  SUCCESS  Deployed mid-data-proxy version e439db76-271d-4cde-888d-f7975a585f89 at 0% and version 9c45b9fe-72ab-453a-b438-359db3e96a88 at 100% (0.99 sec)',
 '2026-12-29T09:10:39.3752755Z Error: health meldet 2026.12.28.4 statt 2026.12.29.3',
 '2026-12-29T09:10:42.6063331Z ╰  SUCCESS  Deployed mid-data-proxy version 9c45b9fe-72ab-453a-b438-359db3e96a88 at 100% (0.26 sec)'
];
const workerSelfHealLog='2026-12-29T09:11:05.1311233Z ##[notice]Installer source/event/branch/SHA does not match protected current main; no retry.';
function workerOverrideFixture(){
 const m=workerOverrideManifest,files=Array.from({length:25},(_,n)=>({path:'tools/worker-recovery'+n+'.mjs',sha:String(n%10).repeat(40)}));
 const p={schema:'mid.worker-recovery-candidate.v1',pr:1562,baseSha:m.baseSha,stableSha:'9d448182ca9955185a61f81fc93667bdb1fba93e',headSha:m.headSha,treeSha:tree,files};
 const pr={number:1562,state:'open',merged:false,draft:false,changed_files:25,head:{sha:m.headSha,ref:'chatgpt/v2026.12.29.4-worker-override-recovery',repo:own},base:{sha:m.baseSha,ref:'main',repo:own}};
 return {m,p,pr,rows:files.map(f=>({filename:f.path,sha:f.sha,status:'modified'}))};
}
test('1562 Root verifies exact original Worker rollback, self-heal hold, and 25 pinned files',async()=>{
 const f=workerOverrideFixture();assert.equal(nativeIncident(f.m,f.p.stableSha),true);assert.equal(validateNativeCandidatePins(f.m,f.pr,f.rows,f.p),f.p);
 assert.throws(()=>validateNativeCandidatePins(f.m,f.pr,f.rows,{...f.p,files:f.p.files.slice(1)}));
 assert.equal(rootContext.workerSourceWorkflowBlob(f.m,f.m.headSha),'802c19a720785739e823c875705d2c55d6280572');
 const run={id:52486306021,run_attempt:1,path:'.github/workflows/agent-source-release.yml',head_sha:f.p.stableSha,head_branch:'main',event:'workflow_run',status:'completed',conclusion:'success',repository:own,head_repository:own};
 assert.equal(verifyWorkerIncidentPublisher(f.m,run).failedInstallerRunId,52486456776);
 assert.throws(()=>verifyWorkerIncidentPublisher({...f.m,sourceRunId:52485162460},run));
 assert.throws(()=>verifyWorkerIncidentPublisher(f.m,{...run,head_sha:f.m.baseSha}));
 assert.deepEqual(rootContext.verifyWorkerOverrideLogs(workerStageLog.join('\n'),workerSelfHealLog),{originalFailureVerified:true,writeAuthorized:false,releaseAuthorized:false});
 for(const stage of [[...workerStageLog].reverse(),workerStageLog.slice(0,2),[...workerStageLog,workerStageLog[2]],workerStageLog.map(x=>x.replace('2026.12.28.4','2026.12.29.3'))])assert.throws(()=>rootContext.verifyWorkerOverrideLogs(stage.join('\n'),workerSelfHealLog),/WORKER_OVERRIDE_LOG/);
 for(const heal of ['',workerSelfHealLog+'\n'+workerSelfHealLog,workerSelfHealLog.replace('no retry','retried')])assert.throws(()=>rootContext.verifyWorkerOverrideLogs(workerStageLog.join('\n'),heal),/WORKER_OVERRIDE_LOG/);
 let loads=0;const api=async()=>assert.fail('no API read before log admission');api.readBotLog=async()=> 'not original';
 await assert.rejects(nativeRecoveryPlan(api,f.m,{},f.pr,{},{pinned:f.p,load:async()=>{loads++}}),/WORKER_OVERRIDE_LOG/);assert.equal(loads,0);
});
test('1562 protected A/B: exactly two independent complete 25-read boundaries',async()=>{
 const f=workerOverrideFixture(),scope={m:f.m,host:{rootSha:head},synthetic,tree,stable:f.p.stableSha},args={head:f.m.headSha,synthetic,prNumber:1562,event:'pull_request'};
 const b={schema:'mid.worker-override-boundary.v1',main:f.m.baseSha,stable:f.p.stableSha,head:f.m.headSha,synthetic,prNumber:1562,treeSha:tree,rootSha:head,draft:false,readCount:25,observationSha256:'a'.repeat(64),qualificationOnly:false,releaseAuthorized:false,writeAuthorized:false};
 const orders=[],pair=rootContext.workerOverrideBoundaryProbe(async a=>{orders.push(a.boundaryOrder);return {...b}},scope);
 assert.throws(pair.finish,/WORKER_OVERRIDE_BOUNDARY_PAIR/);await pair.probe(args);await pair.probe(args);assert.deepEqual(orders,['start','finish']);assert.equal(pair.finish().readCount,50);assert.equal(pair.finish().releaseAuthorized,false);
 for(const field of ['schema','main','stable','head','synthetic','prNumber','treeSha','rootSha','draft','readCount','observationSha256','qualificationOnly','releaseAuthorized','writeAuthorized']){
  const bad={...b,[field]:typeof b[field]==='boolean'?!b[field]:typeof b[field]==='number'?b[field]+1:'bad'},p=rootContext.workerOverrideBoundaryProbe(async()=>bad,scope);await assert.rejects(p.probe(args),/WORKER_OVERRIDE_BOUNDARY_PROOF/,field);
 }
 let n=0;const drift=rootContext.workerOverrideBoundaryProbe(async()=>({...b,observationSha256:String(++n).repeat(64)}),scope);await drift.probe(args);await assert.rejects(drift.probe(args),/WORKER_OVERRIDE_BOUNDARY_DRIFT/);
});
