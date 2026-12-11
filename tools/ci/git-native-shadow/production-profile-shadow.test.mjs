import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,readdir,rm,writeFile,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {installerNativeContext} from '../installer-reuse-native.mjs';
import {decodeInstallerJsonArchive,verifyInstallerPayloadArchive} from '../installer-reuse-transport.mjs';
import {INSTALLER_BUILD_STEPS,inspectInstallerBuildProducer,installerSnapshotSourceInventory,verifyCapturedInstallerBuild,createInstallerBuildEvidence,validateInstallerBuildEvidence,verifyInstallerReuseSignature,installerReuseVerificationArgs,compareInstallerConsumerInputs,collectInstallerBuildEvidence} from '../installer-build-reuse.mjs';
const h=b=>createHash('sha256').update(b).digest('hex'),canonical=x=>JSON.stringify(x,null,2)+'\n';
const SHA='a'.repeat(40),HASH='b'.repeat(64),version='0.9.85.573';
const ctx={repo:'MeteoMartini/MID',repoId:1305110795,runId:700,attempt:1,packageSha:SHA};
const t=n=>new Date(Date.parse('2026-12-05T10:00:00Z')+n*1000).toISOString();
const clone=x=>structuredClone(x);
function fixture(){
 const steps=INSTALLER_BUILD_STEPS.map((name,i)=>({name,number:i+1,status:'completed',conclusion:'success',started_at:t(i*2),completed_at:t(i*2+1)}));
 const job={id:701,name:'Release-Core, Build, Audit und iOS prüfen',run_id:700,run_attempt:1,head_sha:SHA,status:'completed',conclusion:'success',started_at:t(0),completed_at:t(30),steps};
 const run={id:700,run_attempt:1,head_sha:SHA,event:'workflow_dispatch',head_branch:'main',path:'.github/workflows/install-mid.yml',repository:{id:1305110795,full_name:'MeteoMartini/MID'},head_repository:{id:1305110795,full_name:'MeteoMartini/MID'},workflow_id:999,status:'in_progress',conclusion:null};
 const names={inputs:['mid-installer-inputs',6],build:['mid-installer-build',9],payload:['mid-installer-payload',10],snapshot:['mid-built',13]};
 const artifacts=Object.entries(names).map(([k,[prefix,i]],n)=>({id:801+n,name:prefix+'-700-1',digest:'sha256:'+h(k),size_in_bytes:100+n,expired:false,created_at:t(i*2),expires_at:t(86400),workflow_run:{id:700,repository_id:1305110795,head_repository_id:1305110795,head_branch:'main',head_sha:SHA}}));
 const native={run,attempt:clone(run),jobs:{total_count:1,jobs:[job]},artifacts:{total_count:4,artifacts}};
 const o=inspectInstallerBuildProducer(native,ctx);
 const original={sourceSha:SHA,treeSha:'c'.repeat(40),lockSha:HASH,environmentSha:HASH,node:'v22.23.5',npm:'10.9.9',platform:'linux',arch:'x64',image:'20261201.1'};
 const input={...original,preparedVersion:version,preparedLockSha:HASH,preparedTreeSha256:HASH};
 const bytes={'index.html':'<p>MID</p>','version.json':canonical({version})};
 const files=Object.entries(bytes).map(([path,b])=>({path,bytes:Buffer.byteLength(b),sha256:h(b)}));
 const assetHash=createHash('sha256');for(const f of files.sort((a,b)=>a.path<b.path?-1:1))assetHash.update(f.path+'\0'+f.sha256+'\n');
 const identity={schema:'mid.web-build-identity.v1',sourceGitSha:SHA,version,builtAtUtc:t(14.5),assetCount:2,assetsSha256:assetHash.digest('hex')};
 const identityRaw=canonical(identity);files.push({path:'mid-build-identity.json',bytes:Buffer.byteLength(identityRaw),sha256:h(identityRaw)});
 const manifest={schema:'mid.build-parity.v1',releaseAuthorized:false,inputs:input,files,identity};
 const iosRaw=canonical({releaseVersion:version,updatedAt:t(10),other:1});
 const sources=[{path:'package.json',bytes:2,sha256:h('{}'),executable:false},{path:'MID_IOS_STATUS.json',bytes:Buffer.byteLength(iosRaw),sha256:h(iosRaw),executable:false}];
 const parsed={sources,iosRaw,files:[...files].reverse(),identityRaw};
 const fp=installerSnapshotSourceInventory(parsed,version);
 const capture={schema:'mid.installer-build-inputs.v1',context:clone(ctx),capturedAt:t(10.5),record:{original,preparation:{version,exactSha256:HASH,treeSha256:HASH,lockSha:HASH,...fp}},releaseAuthorized:false,reuseAuthorized:false};
 const args={capture,manifest,parsed,observation:o,context:ctx,issuedAt:t(60),notAfter:t(3660)};
 return {native,o,capture,manifest,parsed,args,fp,inputs:input};
}
function verified(bytes){
 const workflow='https://github.com/MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',invocation='https://github.com/MeteoMartini/MID/actions/runs/700/attempts/1';
 return [{verificationResult:{signature:{certificate:{sourceRepositoryURI:'https://github.com/MeteoMartini/MID',sourceRepositoryIdentifier:'1305110795',sourceRepositoryDigest:SHA,sourceRepositoryRef:'refs/heads/main',issuer:'https://token.actions.githubusercontent.com',runnerEnvironment:'github-hosted',buildSignerURI:workflow,buildSignerDigest:SHA,buildConfigURI:workflow,buildConfigDigest:SHA,buildTrigger:'workflow_dispatch',runInvocationURI:invocation}},verifiedTimestamps:[{type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:t(60)}],statement:{_type:'https://in-toto.io/Statement/v1',predicateType:'https://slsa.dev/provenance/v1',subject:[{name:'subject.json',digest:{sha256:h(bytes)}}],predicate:{runDetails:{metadata:{invocationId:invocation}}}}}}];
}

import {inspectProductionProfile} from './production-profile-shadow.mjs';
import {expectedBuildSubject} from './build-evidence-shadow.mjs';

export function profile(mode='legacy'){
 const f=fixture(),proof=createInstallerBuildEvidence(f.args),productionBytes=Buffer.from(canonical(proof));
 const common={schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version,pr:12,baseSha:'1'.repeat(40),headSha:'2'.repeat(40),mergeSha:'3'.repeat(40),mergeTreeSha:'4'.repeat(40),workflowSha:'5'.repeat(40),sourceRunId:600,sourceAttempt:1};
 const referenceIdentity={...common,transport:{kind:'legacy-zip-v1',eventSha:SHA,packageSha:SHA,archiveSha256:HASH}};
 const id=mode==='legacy'?referenceIdentity:{...common,transport:{kind:'git-tree-v2',eventSha:common.mergeSha,projection:'mid.prebuild-source.v1',sourceInventorySha256:HASH,sourcePaths:2}};
 const manifest=clone(f.manifest);manifest.inputs.sourceSha=id.transport.eventSha;manifest.inputs.treeSha=mode==='legacy'?f.manifest.inputs.treeSha:id.mergeTreeSha;manifest.identity.sourceGitSha=id.transport.eventSha;const identityRaw=canonical(manifest.identity);const row=manifest.files.find(x=>x.path==='mid-build-identity.json');row.bytes=Buffer.byteLength(identityRaw);row.sha256=h(identityRaw);
 const expectedSubject=expectedBuildSubject({releaseIdentity:id,execution:{repository:'MeteoMartini/MID',repositoryId:1305110795,workflow:'MID Unit Coverage',job:'draft-regression-preflight',pr:99,candidateHead:'6'.repeat(40),candidateBase:'7'.repeat(40),runId:123,attempt:1},eventTreeSha:manifest.inputs.treeSha,manifest,prepared:{version,lockSha:manifest.inputs.preparedLockSha,treeSha256:manifest.inputs.preparedTreeSha256,...f.fp},payloadArchive:{sha256:HASH,bytes:100}});
 const subjectBytes=Buffer.from(canonical(expectedSubject));
 return {subjectBytes,expectedSubject,subjectSha256:h(subjectBytes),productionBytes,verified:verified(productionBytes),context:clone(ctx),referenceIdentity,now:Date.parse(t(61)),native:f.native};
}
test('Q3e both transport profiles bind original signed production without aliasing or release authority',()=>{
 for(const mode of ['legacy','direct']){const result=inspectProductionProfile(profile(mode));assert.equal(result.state,'DIAGNOSTIC_PRODUCTION_PROFILE_MATCH');for(const k of ['productionChainVerified','releaseAuthorized','reuseAuthorized','writeAuthorized','testResultsReused'])assert.equal(result[k],false);}
});
test('Q3e actual production profile differences require a new production build',()=>{
 for(const mode of ['legacy','direct'])for(const key of ['environmentSha','node','npm','platform','arch','image']){
  const f=profile(mode);f.expectedSubject.manifest.inputs[key]=key==='environmentSha'?'9'.repeat(64):'different';f.subjectBytes=Buffer.from(canonical(f.expectedSubject));f.subjectSha256=h(f.subjectBytes);
  const r=inspectProductionProfile(f);assert.equal(r.state,'DIAGNOSTIC_PRODUCTION_BUILD_REQUIRED');assert.deepEqual(r.differences,[key]);assert.equal(r.reuseAuthorized,false);
 }
});
test('Q3e wrong release/source/package/signature/freshness or canonical bytes fail closed',()=>{
 for(const mutate of [x=>x.referenceIdentity.headSha='8'.repeat(40),x=>x.context.packageSha=x.referenceIdentity.mergeSha,x=>x.verified=[],x=>x.now=Date.parse(t(4000)),x=>x.productionBytes=Buffer.from('{}'),x=>x.subjectSha256='0'.repeat(64),x=>x.referenceIdentity.transport.kind='git-tree-v2',x=>x.expectedSubject.sourceInventory.sourceInventoryFiles++]){const f=profile('direct');mutate(f);assert.throws(()=>inspectProductionProfile(f));}
 for(const key of ['lockSha','preparedLockSha','preparedTreeSha256']){const f=profile();f.expectedSubject.manifest.inputs[key]='9'.repeat(64);f.subjectBytes=Buffer.from(canonical(f.expectedSubject));f.subjectSha256=h(f.subjectBytes);assert.throws(()=>inspectProductionProfile(f));}
});
