// Native read-only Draft observation of the genuine promoted production consumer.
// This does not sign Git-native evidence or authorize production/reuse/cutover.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {collectClosedPredecessor} from '../release-reservation-observation.mjs';
import {inspectInstallerJobObservation} from '../release-chain-integrity.mjs';
import {installerReadApi} from '../installer-reuse-native.mjs';
import {collectProductionReference} from './production-reference-collector.mjs';
const repo='MeteoMartini/MID',sha=/^[a-f0-9]{40}$/;
const deny={diagnosticOnly:true,releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,productionChainVerified:false};
export function productionReferenceGet(path,invoke=execFileSync){
 assert.ok(/^(?:branches\/(?:main|mid-stable)|releases\/latest|git\/ref\/tags\/v0(?:\.\d+){3}|git\/commits\/[a-f0-9]{40}|actions\/runs\?head_sha=[a-f0-9]{40}&per_page=100|actions\/runs\/[1-9]\d*(?:\/attempts\/[1-9]\d*(?:\/jobs\?per_page=100)?|\/artifacts\?per_page=100)?)$/.test(path));
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(invoke('gh',['api','--hostname','github.com','--method','GET','repos/'+repo+'/'+path],{timeout:20000,maxBuffer:8388608,stdio:['ignore','pipe','pipe']})));}
 catch{throw Error('MID_PRODUCTION_REFERENCE_GET_UNVERIFIED');}
}
async function main(){
 const env=process.env,event=JSON.parse(readFileSync(env.GITHUB_EVENT_PATH,'utf8')),pr=event.pull_request;
 assert.equal(env.GITHUB_ACTIONS,'true');assert.equal(env.GITHUB_REPOSITORY,repo);assert.equal(env.GITHUB_REPOSITORY_ID,'1305110795');assert.equal(env.GITHUB_EVENT_NAME,'pull_request');assert.equal(env.GITHUB_JOB,'git-native-shadow-consumer');
 assert.equal(pr?.draft,true);assert.equal(pr.head?.repo?.full_name,repo);assert.equal(pr.base?.repo?.full_name,repo);assert.equal(pr.base.ref,'main');assert.match(pr.base.sha,sha);assert.match(pr.head.sha,sha);
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),pr.head.sha);
 const version=JSON.parse(readFileSync('package.json','utf8')).version;
 const get=async p=>productionReferenceGet(p),before=await collectClosedPredecessor({baseSha:pr.base.sha,version,get,inspectInstaller:inspectInstallerJobObservation});
 if(before.state!=='PREDECESSOR_CATALOG_CLOSURE_OBSERVED'){console.log('MID_NATIVE_PRODUCTION_REFERENCE '+JSON.stringify({...deny,state:before.state}));return;}
 const context={repo,repoId:1305110795,runId:before.installerRunId,attempt:before.installerAttempt,packageSha:before.packageSha};
 let proof;
 try{proof=await collectProductionReference({context,api:{get,download:installerReadApi().download}});}
 catch(e){if(e?.message==='MID_INSTALLER_REUSE_EVIDENCE_FRESHNESS'){console.log('MID_NATIVE_PRODUCTION_REFERENCE '+JSON.stringify({...deny,state:'HOLD_REFERENCE_EXPIRED',signatureVerified:false}));return;}throw e;}
 const after=await collectClosedPredecessor({baseSha:pr.base.sha,version,get,inspectInstaller:inspectInstallerJobObservation});assert.deepEqual(after,before);
 console.log('MID_NATIVE_PRODUCTION_REFERENCE '+JSON.stringify({...deny,state:'NATIVE_PRODUCTION_REFERENCE_VERIFIED',context,stableSha:pr.base.sha,version,
  subjectSha256:createHash('sha256').update(proof.bytes).digest('hex'),environmentSha:proof.evidence.manifest.inputs.environmentSha,
  signatureVerified:proof.signatureVerified,payloadBytesVerified:proof.payloadBytesVerified,producerReobserved:proof.producerReobserved,
  directProductionProfileMatched:false}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(e=>{console.error(/^MID_(?:INSTALLER_REUSE|PRODUCTION_REFERENCE)_[A-Z0-9_]+$/.test(e?.message??'')?e.message:'MID_PRODUCTION_REFERENCE_UNVERIFIED');process.exitCode=1;});
