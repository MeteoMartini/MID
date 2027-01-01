import {validateNativeRecoveryShape} from '../native-recovery-authority.mjs';
// Qualification-only transport identity. Never grants release, write or reuse authority.
import {isDeepStrictEqual} from 'node:util';

const REPO='MeteoMartini/MID', RID=1305110795;
const sha=/^[a-f0-9]{40}$/, digest=/^[a-f0-9]{64}$/, version=/^(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}$/;
export const validReleaseVersion=v=>typeof v==='string'&&version.test(v)&&v.split('.').every(p=>Number.isSafeInteger(Number(p)));
const positive=v=>Number.isSafeInteger(v)&&v>0;
const exact=(v,ks)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).sort().join(',')===ks.split(',').sort().join(',');
const matches=(pattern,v)=>typeof v==='string'&&pattern.test(v);
const fail=reason=>{throw new Error('MID_RELEASE_IDENTITY_V2_'+reason)};

// A transport discriminator, not a signature, and not a replacement for any native
// source, review, protected workflow, claim, installer, deployment or stable check.
export function validateReleaseIdentity(r){
  if(!exact(r,'schema,repository,repositoryId,version,pr,baseSha,headSha,mergeSha,mergeTreeSha,workflowSha,sourceRunId,sourceAttempt,transport')||r.schema!=='mid.release-identity.v2'||r.repository!==REPO||r.repositoryId!==RID||!validReleaseVersion(r.version)||!positive(r.pr)||!positive(r.sourceRunId)||!positive(r.sourceAttempt)||r.sourceAttempt>20)fail('CONTEXT');
  for(const key of ['baseSha','headSha','mergeSha','mergeTreeSha','workflowSha'])if(!matches(sha,r[key]))fail('SHA');
  if([r.baseSha,r.headSha,r.mergeSha,r.workflowSha].includes(r.mergeTreeSha))fail('TREE_COMMIT_ALIAS');
  if(new Set([r.baseSha,r.headSha,r.mergeSha]).size!==3)fail('LINEAGE');
  const t=r.transport;
  if(t?.kind==='legacy-zip-v1'){
    if(!exact(t,'kind,eventSha,packageSha,archiveSha256')||!matches(sha,t.packageSha)||!matches(digest,t.archiveSha256)||t.eventSha!==t.packageSha||[r.baseSha,r.headSha,r.mergeSha,r.mergeTreeSha].includes(t.packageSha))fail('LEGACY_TRANSPORT');
  }else if(t?.kind==='git-tree-v2'){
    if(!exact(t,'kind,eventSha,projection,sourceInventorySha256,sourcePaths'+(Object.hasOwn(t,'recovery')?',recovery':''))||t.eventSha!==r.mergeSha||t.projection!=='mid.prebuild-source.v1'||!matches(digest,t.sourceInventorySha256)||!positive(t.sourcePaths)||t.sourcePaths>20000)fail('GIT_TRANSPORT');
    if(Object.hasOwn(t,'recovery'))validateNativeRecoveryShape(r);
  }else fail('TRANSPORT_KIND');
  return true;
}

// Callers must acquire the expected observation independently from authenticated,
// exact native sources. Equality alone does not establish that acquisition.
export function compareReleaseIdentity(record, independentlyObserved){
  validateReleaseIdentity(record);validateReleaseIdentity(independentlyObserved);
  if(!isDeepStrictEqual(record,independentlyObserved))fail('OBSERVATION_MISMATCH');
  return Object.freeze({schema:'mid.release-identity-observation.v2',diagnosticOnly:true,identityMatched:true,
    transport:record.transport.kind,eventSha:record.transport.eventSha,
    releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,signatureVerified:false});
}

// The legacy API is intentionally typed. A Git-native event cannot be passed to
// an unchanged package-SHA consumer by aliasing the merge commit as a ZIP commit.
export function legacyPackageSha(record){
  validateReleaseIdentity(record);
  if(record.transport.kind!=='legacy-zip-v1')fail('LEGACY_CONSUMER');
  return record.transport.packageSha;
}
