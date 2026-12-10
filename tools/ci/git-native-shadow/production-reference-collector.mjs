// Read-only Q3e integration of the original production consumer checks.
// verifyOnline must execute the original pinned gh verification arguments.
// No execution, staging, activation, dispatch, signing or deployment adapter.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {inspectInstallerBuildProducer,verifyInstallerReuseSignature,installerReuseVerificationArgs} from '../installer-build-reuse.mjs';
import {verifiedSubjectMeta,verifyInstallerSigningChronology} from '../installer-reuse-native.mjs';
import {decodeInstallerJsonArchive,verifyInstallerPayloadArchive} from '../installer-reuse-transport.mjs';
import {inspectProductionProfile} from './production-profile-shadow.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const canonical=r=>Buffer.from(JSON.stringify(r,null,2)+'\n');
export async function verifyNativeProductionSignature(bytes,context,invoke=execFileSync){
 installerReuseVerificationArgs('subject.json',context); // validate identity before filesystem/process work
 assert.ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=2097152);
 const dir=mkdtempSync(join(tmpdir(),'mid-production-reference-'));
 try{
  const file=join(dir,'subject.json');writeFileSync(file,bytes,{flag:'wx',mode:0o600});
  const raw=invoke('gh',installerReuseVerificationArgs(file,context),{timeout:60000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']});
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
 }catch{throw Error('MID_PRODUCTION_REFERENCE_ONLINE_UNVERIFIED');}
 finally{rmSync(dir,{recursive:true,force:true});}
}
export async function collectProductionReference({context,api,verifyOnline=verifyNativeProductionSignature,now=Date.now(),verifyPayload=verifyInstallerPayloadArchive}){
 installerReuseVerificationArgs('subject.json',context);
 assert.ok(Number.isSafeInteger(now)&&now>0);
 assert.equal(typeof api?.get,'function');assert.equal(typeof api?.download,'function');
 assert.equal(typeof verifyOnline,'function');assert.equal(typeof verifyPayload,'function');
 const p='actions/runs/'+context.runId,ap=p+'/attempts/'+context.attempt;
 const snapshot=async()=>{const [run,attempt,jobs,artifacts]=await Promise.all([p,ap,ap+'/jobs?per_page=100',p+'/artifacts?per_page=100'].map(api.get));return {run,attempt,jobs,artifacts};};
 const before=await snapshot(),producer=inspectInstallerBuildProducer(before,context),meta=verifiedSubjectMeta(before,context);
 const raw=await api.download(meta.id);
 assert.ok(Buffer.isBuffer(raw)&&raw.length===meta.size&&'sha256:'+hash(raw)===meta.digest,'signed archive bytes');
 const report=decodeInstallerJsonArchive(raw,'subject.json',2097152),bytes=canonical(report);
 const verified=await verifyOnline(bytes,context);
 const evidence=verifyInstallerReuseSignature(bytes,verified,context,now);
 verifyInstallerSigningChronology(verified,meta);
 assert.deepEqual(evidence.observation,producer,'signed native producer drift');
 const payloadMeta=producer.artifacts.payload,payload=await api.download(payloadMeta.id);
 assert.ok(Buffer.isBuffer(payload)&&payload.length===payloadMeta.size&&'sha256:'+hash(payload)===payloadMeta.digest,'payload archive bytes');
 const payloadProof=await verifyPayload(payload,evidence.manifest);
 assert.equal(payloadProof?.releaseAuthorized,false);assert.equal(payloadProof?.testResultsReused,false);
 const after=await snapshot();
 assert.deepEqual(inspectInstallerBuildProducer(after,context),producer,'producer readback drift');
 assert.deepEqual(verifiedSubjectMeta(after,context),meta,'signer readback drift');
 return {bytes,verified,evidence,context,signatureVerified:true,payloadBytesVerified:true,producerReobserved:true,
  releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,testResultsReused:false};
}
export async function collectProductionProfile(options){
 const reference=await collectProductionReference(options);
 const result=inspectProductionProfile({...options,productionBytes:reference.bytes,verified:reference.verified});
 return {...result,signatureVerified:reference.signatureVerified,payloadBytesVerified:reference.payloadBytesVerified,producerReobserved:reference.producerReobserved};
}
