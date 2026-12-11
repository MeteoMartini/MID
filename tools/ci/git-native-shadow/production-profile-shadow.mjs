// Q3e read-only boundary: original signed production evidence versus diagnostic transport.
// This module performs no online verification, signing, dispatch or activation.
import assert from 'node:assert/strict';
import {inspectBuildSubject} from './build-evidence-shadow.mjs';
import {compareReleaseIdentity,validateReleaseIdentity} from './release-identity-v2.mjs';
import {verifyInstallerReuseSignature} from '../installer-build-reuse.mjs';

export function inspectProductionProfile({subjectBytes,expectedSubject,subjectSha256,productionBytes,verified,context,referenceIdentity,now}){
 assert.ok(Number.isSafeInteger(now)&&now>0);
 inspectBuildSubject(subjectBytes,expectedSubject,subjectSha256);
 const candidate=expectedSubject.releaseIdentity;
 validateReleaseIdentity(referenceIdentity);
 assert.equal(referenceIdentity.transport.kind,'legacy-zip-v1');
 // The signed production context binds the genuine package event, never a merge alias.
 assert.equal(context.packageSha,referenceIdentity.transport.packageSha);
 // Both transports must refer to the same explicitly bound logical release.
 const common=r=>Object.fromEntries(Object.entries(r).filter(([k])=>k!=='transport'));
 assert.deepEqual(common(candidate),common(referenceIdentity));
 if(candidate.transport.kind==='legacy-zip-v1')compareReleaseIdentity(candidate,referenceIdentity);
 // Preserve every original certificate, workflow, invocation, timestamp,
 // canonical byte, evidence schema and freshness check. verified must come
 // from a separately successful native online gh attestation verification.
 const production=verifyInstallerReuseSignature(productionBytes,verified,context,now);
 assert.equal(production.manifest.inputs.sourceSha,referenceIdentity.transport.eventSha);
 assert.equal(production.manifest.identity.sourceGitSha,referenceIdentity.transport.eventSha);
 assert.equal(production.manifest.identity.version,candidate.version);
 assert.equal(production.manifest.inputs.preparedVersion,candidate.version);
 const actual=expectedSubject.manifest.inputs,original=production.manifest.inputs;
 const sourceKeys=['lockSha','preparedVersion','preparedLockSha','preparedTreeSha256'];
 for(const k of sourceKeys)assert.equal(actual[k],original[k],'prepared production source: '+k);
 assert.deepEqual(expectedSubject.sourceInventory,production.sourceInventory);
 const differences=['environmentSha','node','npm','platform','arch','image'].filter(k=>actual[k]!==original[k]);
 return Object.freeze({schema:'mid.production-profile-shadow.v1',diagnosticOnly:true,
  state:differences.length?'DIAGNOSTIC_PRODUCTION_BUILD_REQUIRED':'DIAGNOSTIC_PRODUCTION_PROFILE_MATCH',
  differences,transport:candidate.transport.kind,
  onlineSignatureVerificationRequired:true,productionChainVerified:false,
  releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,testResultsReused:false});
}
