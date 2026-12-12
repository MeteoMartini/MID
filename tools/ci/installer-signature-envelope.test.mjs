import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {inspectInstallerSignatureEnvelope,inspectInstallerSignatureTimestamps,installerSignatureVerificationArgs} from './installer-signature-envelope.mjs';
const zip='b'.repeat(40),merge='a'.repeat(40),workflow='https://github.com/MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',invocation='https://github.com/MeteoMartini/MID/actions/runs/701/attempts/1';
const issuedAt='2026-12-10T18:00:00.500Z',notAfter='2026-12-10T19:00:00Z',now=Date.parse('2026-12-10T18:01:00Z');
const subject=Buffer.from('{"test":true}\n'),context=eventSha=>({eventSha,runId:701,attempt:1});
function fixture(eventSha=zip){return [{verificationResult:{signature:{certificate:{sourceRepositoryURI:'https://github.com/MeteoMartini/MID',sourceRepositoryIdentifier:'1305110795',sourceRepositoryDigest:eventSha,sourceRepositoryRef:'refs/heads/main',issuer:'https://token.actions.githubusercontent.com',runnerEnvironment:'github-hosted',buildSignerURI:workflow,buildSignerDigest:eventSha,buildConfigURI:workflow,buildConfigDigest:eventSha,buildTrigger:'workflow_dispatch',runInvocationURI:invocation}},statement:{_type:'https://in-toto.io/Statement/v1',predicateType:'https://slsa.dev/provenance/v1',subject:[{name:'subject.json',digest:{sha256:createHash('sha256').update(subject).digest('hex')}}],predicate:{runDetails:{metadata:{invocationId:invocation}}}},verifiedTimestamps:[{type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:'2026-12-10T18:00:00Z'}]}}];}
test('each exact event digest passes the same envelope and time checks, without cross-transport substitution',()=>{
 for(const [a,b] of [[zip,merge],[merge,zip]]){
  const v=inspectInstallerSignatureEnvelope(subject,fixture(a),context(a));
  assert.equal(inspectInstallerSignatureTimestamps(v,{issuedAt,notAfter},now),true);
  assert.throws(()=>inspectInstallerSignatureEnvelope(subject,fixture(a),context(b)),/MID_INSTALLER_REUSE_SIGNATURE$/);
  const args=installerSignatureVerificationArgs('subject.json',context(a));
  assert.deepEqual(args,['attestation','verify','subject.json','--hostname','github.com','--repo','MeteoMartini/MID','--signer-workflow','MeteoMartini/MID/.github/workflows/install-mid.yml','--signer-digest',a,'--source-ref','refs/heads/main','--source-digest',a,'--deny-self-hosted-runners','--format','json']);
 }
});
for(const key of ['sourceRepositoryURI','sourceRepositoryIdentifier','sourceRepositoryDigest','sourceRepositoryRef','issuer','runnerEnvironment','buildSignerURI','buildSignerDigest','buildConfigURI','buildConfigDigest','buildTrigger','runInvocationURI'])test('reject mismatched certificate '+key,()=>{
 const v=fixture();v[0].verificationResult.signature.certificate[key]='foreign';assert.throws(()=>inspectInstallerSignatureEnvelope(subject,v,context(zip)),/MID_INSTALLER_REUSE_SIGNATURE$/);
});
for(const [name,mutate] of [['wrong statement type',s=>s._type='other'],['wrong predicate type',s=>s.predicateType='other'],['multiple subjects',s=>s.subject.push(s.subject[0])],['wrong subject digest',s=>s.subject[0].digest.sha256='f'.repeat(64)]])test('reject '+name,()=>{
 const v=fixture();mutate(v[0].verificationResult.statement);assert.throws(()=>inspectInstallerSignatureEnvelope(subject,v,context(zip)),/MID_INSTALLER_REUSE_SIGNATURE$/);
});
test('predicate invocation mismatch remains distinct',()=>{const v=fixture();v[0].verificationResult.statement.predicate.runDetails.metadata.invocationId='foreign';assert.throws(()=>inspectInstallerSignatureEnvelope(subject,v,context(zip)),/MID_INSTALLER_REUSE_SIGNATURE_INVOCATION$/);});
test('subject size, bytes, ambiguous verifier and event context fail closed',()=>{
 for(const b of [Buffer.alloc(0),Buffer.alloc(2097153),null])assert.throws(()=>inspectInstallerSignatureEnvelope(b,fixture(),context(zip)),/MID_INSTALLER_REUSE_SIGNATURE_SUBJECT$/);
 for(const v of [[],[...fixture(),...fixture()]])assert.throws(()=>inspectInstallerSignatureEnvelope(subject,v,context(zip)),/MID_INSTALLER_REUSE_SIGNATURE$/);
 assert.throws(()=>inspectInstallerSignatureEnvelope(Buffer.from('different'),fixture(),context(zip)),/MID_INSTALLER_REUSE_SIGNATURE$/);
 for(const c of [{packageSha:zip,runId:701,attempt:1},{...context(zip),packageSha:zip},{...context(zip),attempt:21},{...context(zip),runId:702,attempt:0}])assert.throws(()=>inspectInstallerSignatureEnvelope(subject,fixture(),c),/MID_INSTALLER_REUSE_CONTEXT$/);
});
for(const [name,timestamps] of [['empty',[]],['too many',Array(17).fill({type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:issuedAt})],['too early',[{type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:'2026-12-10T17:59:59Z'}]],['too late',[{type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:notAfter}]],['future',[{type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:'2026-12-10T18:02:01Z'}]],['non-HTTPS',[{type:'Tlog',uri:'http://rekor.sigstore.dev',timestamp:issuedAt}]],['credentials',[{type:'Tlog',uri:'https://user:pass@rekor.sigstore.dev',timestamp:issuedAt}]],['invalid date',[{type:'Tlog',uri:'https://rekor.sigstore.dev',timestamp:'2026-02-30T18:00:00Z'}]]])test('reject timestamp '+name,()=>{assert.throws(()=>inspectInstallerSignatureTimestamps({verifiedTimestamps:timestamps},{issuedAt,notAfter},now),/MID_INSTALLER_REUSE_SIGNATURE_TIME$/);});
test('expired or invalid evidence freshness never passes timestamp validation',()=>{
 const v=fixture()[0].verificationResult;
 for(const w of [{issuedAt,notAfter:'2026-12-10T18:00:59Z'},{issuedAt,notAfter:'2026-12-10T21:00:00Z'},{issuedAt:'bad',notAfter}])assert.throws(()=>inspectInstallerSignatureTimestamps(v,w,now),/MID_INSTALLER_REUSE_EVIDENCE_FRESHNESS$/);
});

test('inclusive accepted envelope boundaries: attempt twenty and sixteen timestamps',()=>{
 const v=fixture();const invocation20=invocation.replace('/attempts/1','/attempts/20');
 v[0].verificationResult.signature.certificate.runInvocationURI=invocation20;
 v[0].verificationResult.statement.predicate.runDetails.metadata.invocationId=invocation20;
 const result=inspectInstallerSignatureEnvelope(subject,v,{...context(zip),attempt:20});
 result.verifiedTimestamps=Array.from({length:16},()=>({...result.verifiedTimestamps[0]}));
 assert.equal(inspectInstallerSignatureTimestamps(result,{issuedAt,notAfter},now),true);
 assert.ok(installerSignatureVerificationArgs('subject.json',{...context(zip),attempt:20}).includes(zip));
});
