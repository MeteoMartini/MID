import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {inspectSignedObservation,verificationArgs} from './verify-protected-source-pilot.mjs';
import {PROTECTED_SOURCE_REQUIRED_JOBS} from './protected-source-attestation.mjs';

const SIGNER='a'.repeat(40),SOURCE='b'.repeat(40);
const NOW=Date.parse('2026-10-30T20:20:00.000Z');
const H=x=>createHash('sha256').update(x).digest('hex');
const clone=x=>structuredClone(x);
function fixture(){
 const mandatoryJobs=PROTECTED_SOURCE_REQUIRED_JOBS.map((name,i)=>({name,id:100+i,conclusion:'success'}));
 const report={schema:'mid.protected-source-observation.v3',
  producerWorkflow:'MeteoMartini/MID/.github/workflows/attested-source-qualification.yml',
  repo:'MeteoMartini/MID',repoId:1305110795,signerSourceSha:SIGNER,
  sourceSha:SOURCE,sourceTreeSha:'c'.repeat(40),originalBaseSha:'d'.repeat(40),
  sourceRunId:41116474513,runAttempt:1,sourcePrNumber:532,
  issuedAt:'2026-10-30T20:02:00.000Z',expiresAt:'2026-10-31T20:02:00.000Z',
  releaseAuthorized:false,reuseAuthorized:false,mandatoryJobs,optionalJobs:[],lineage:{schema:'mid.promoted-source-lineage.v1',mergedSourceSha:'e'.repeat(40),testedMergeTreeVerified:false,installerEvidenceVerified:false,reuseAuthorized:false,releaseAuthorized:false}};
 const bytes=Buffer.from(JSON.stringify(report,null,2)+'\n');
 const run={id:5001,run_attempt:1,head_sha:SIGNER,head_branch:'main',
  path:'.github/workflows/attested-source-qualification.yml',event:'workflow_dispatch',
  status:'in_progress',conclusion:null,created_at:'2026-10-30T20:01:00.000Z',
  repository:{id:1305110795,full_name:'MeteoMartini/MID'},
  head_repository:{id:1305110795,full_name:'MeteoMartini/MID'}};
 const jobs={total_count:2,jobs:[{name:'GitHub-Quellgates unabhängig prüfen und Beobachtung attestieren',
  id:1,run_id:5001,run_attempt:1,head_sha:SIGNER,status:'completed',conclusion:'success'},
  {name:'Verifizierte Source-Signatur unabhängig gegenprüfen',id:2,run_id:5001,
   run_attempt:1,head_sha:SIGNER,status:'in_progress',conclusion:null}]};
 const verified=[{verificationResult:{signature:{certificate:{
  sourceRepositoryURI:'https://github.com/MeteoMartini/MID',sourceRepositoryIdentifier:'1305110795',
  sourceRepositoryDigest:SIGNER,sourceRepositoryRef:'refs/heads/main'}},
  verifiedTimestamps:[{timestamp:'2026-10-30T20:03:00Z'}],
  statement:{_type:'https://in-toto.io/Statement/v1',
   predicateType:'https://slsa.dev/provenance/v1',
   subject:[{name:'mid-source-observation.json',digest:{sha256:H(bytes)}}]}}}];
 return {run,jobs,bytes,verified,independent:clone(report),
  expected:{signerSha:SIGNER,signingRunId:5001,signingAttempt:1,
    sourceRunId:41116474513,prNumber:532,now:NOW}};
}
test('synthetic signed-source observation verifies but grants zero production permission',()=>{
 const f=fixture(),result=inspectSignedObservation(f,f.expected);
 assert.equal(result.signatureVerified,true);
 assert.equal(result.sourceReverified,true);assert.equal(result.promotedLineageReverified,true);assert.equal(result.testedMergeTreeVerified,false);
 assert.equal(result.mandatoryJobs,13);
 assert.equal(result.reuseAuthorized,false);
 assert.equal(result.releaseAuthorized,false);
});
test('typed native signed Source lineage requires independently identical identity without legacy aliases',()=>{
 const f=fixture(),report=JSON.parse(f.bytes);
 const identity={schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version:'0.9.85.604',pr:report.sourcePrNumber,baseSha:report.originalBaseSha,headSha:report.sourceSha,mergeSha:'e'.repeat(40),mergeTreeSha:'f'.repeat(40),workflowSha:report.originalBaseSha,sourceRunId:report.sourceRunId,sourceAttempt:report.runAttempt,transport:{kind:'git-tree-v2',eventSha:'e'.repeat(40),projection:'mid.prebuild-source.v1',sourceInventorySha256:'1'.repeat(64),sourcePaths:4300}};
 report.lineage={...report.lineage,schema:'mid.promoted-source-lineage.v2',releaseIdentity:identity,eventSha:identity.mergeSha,mergedSourceTreeSha:identity.mergeTreeSha};
 const seal=()=>{f.bytes=Buffer.from(JSON.stringify(report,null,2)+'\n');f.verified[0].verificationResult.statement.subject[0].digest.sha256=H(f.bytes);};
 seal();f.independent=clone(report);assert.equal(inspectSignedObservation(f,f.expected).signatureVerified,true);
 for(const mutate of [r=>r.lineage.releaseIdentity.transport.sourceInventorySha256='2'.repeat(64),r=>r.lineage.eventSha='9'.repeat(40),r=>r.lineage.packageCommitSha=identity.mergeSha,r=>r.lineage.packageTreeSha=identity.mergeTreeSha,r=>r.runAttempt=2]){
  const copy=clone(report);mutate(report);seal();assert.throws(()=>inspectSignedObservation(f,f.expected));Object.keys(report).forEach(k=>delete report[k]);Object.assign(report,copy);
 }
});
test('actual gh verifier parameters restrict workflow, SHA and ref without --bundle',()=>{
 const args=verificationArgs('/tmp/mid-source-observation.json',SIGNER).join(' ');
 for(const token of ['--repo MeteoMartini/MID','--signer-digest '+SIGNER,
   '--source-ref refs/heads/main','--source-digest '+SIGNER,
   '--signer-workflow MeteoMartini/MID/.github/workflows/attested-source-qualification.yml',
   '--deny-self-hosted-runners','--format json'])assert.ok(args.includes(token),token);
 assert.doesNotMatch(args,/--bundle\b|--insecure/);
 assert.throws(()=>verificationArgs('relative.json',SIGNER));
});
test('untrusted signing actor, branch, attempt, repository, job or workflow is rejected',()=>{
 const mutations=[
  f=>f.run.head_sha=SOURCE,f=>f.run.head_branch='feature',
  f=>f.run.path='.github/workflows/other.yml',
  f=>f.run.event='pull_request',f=>f.run.run_attempt=2,
  f=>f.run.repository.id=7,f=>f.run.head_repository.full_name='other/repo',
  f=>f.run.status='queued',f=>f.jobs.total_count++,
  f=>f.jobs.jobs[0].conclusion='skipped',f=>f.jobs.jobs[0].run_attempt=2,
  f=>f.jobs.jobs.push(clone(f.jobs.jobs[0])),
  f=>f.expected.signingRunId=6001,f=>f.expected.signerSha=SOURCE
 ];
 for(const mutate of mutations){
  const f=fixture();mutate(f);assert.throws(()=>inspectSignedObservation(f,f.expected));
 }
});
test('signed JSON must match fresh GitHub evidence, timestamps and immutable permissions',()=>{
 const mutations=[
  f=>f.bytes=Buffer.concat([f.bytes,Buffer.from('x')]),
  f=>{const r=JSON.parse(f.bytes);r.schema='untrusted';f.bytes=Buffer.from(JSON.stringify(r,null,2)+'\n')},
  f=>{const r=JSON.parse(f.bytes);r.releaseAuthorized=true;f.bytes=Buffer.from(JSON.stringify(r,null,2)+'\n')},
  f=>{const r=JSON.parse(f.bytes);r.reuseAuthorized=true;f.bytes=Buffer.from(JSON.stringify(r,null,2)+'\n')},
  f=>{const r=JSON.parse(f.bytes);r.issuedAt='2026-10-29T19:00:00.000Z';f.bytes=Buffer.from(JSON.stringify(r,null,2)+'\n')},
  f=>{const r=JSON.parse(f.bytes);r.expiresAt='2026-10-31T21:02:00.000Z';f.bytes=Buffer.from(JSON.stringify(r,null,2)+'\n')},
  f=>f.independent.mandatoryJobs[0].id=999,
  f=>f.independent.sourceSha='f'.repeat(40),
  f=>f.independent.lineage.mergedSourceSha='f'.repeat(40),
  f=>{const r=JSON.parse(f.bytes);r.lineage.testedMergeTreeVerified=true;f.bytes=Buffer.from(JSON.stringify(r,null,2)+'\n')},
  f=>f.expected.prNumber=533
 ];
 for(const mutate of mutations){
  const f=fixture();mutate(f);assert.throws(()=>inspectSignedObservation(f,f.expected));
 }
});
test('fake, mismatched or ambiguous Sigstore certificates fail closed',()=>{
 const mutations=[
  f=>f.verified=[],f=>f.verified.push(clone(f.verified[0])),
  f=>f.verified[0].verificationResult.signature.certificate.sourceRepositoryURI='https://github.com/other/repo',
  f=>f.verified[0].verificationResult.signature.certificate.sourceRepositoryIdentifier='5',
  f=>f.verified[0].verificationResult.signature.certificate.sourceRepositoryDigest=SOURCE,
  f=>f.verified[0].verificationResult.signature.certificate.sourceRepositoryRef='refs/heads/dev',
  f=>f.verified[0].verificationResult.statement.predicateType='not-slsa',
  f=>f.verified[0].verificationResult.statement.subject=[],
  f=>f.verified[0].verificationResult.verifiedTimestamps=[]
 ];
 for(const mutate of mutations){
  const f=fixture();mutate(f);assert.throws(()=>inspectSignedObservation(f,f.expected));
 }
});
test('Fulcio repository URI must be exact; invented certificate aliases never substitute',()=>{
 for(const uri of [undefined,'MeteoMartini/MID','http://github.com/MeteoMartini/MID','https://github.com/MeteoMartini/MID/','https://github.com.evil.example/MeteoMartini/MID']){
  const f=fixture(),cert=f.verified[0].verificationResult.signature.certificate;
  cert.sourceRepository='MeteoMartini/MID';
  if(uri===undefined)delete cert.sourceRepositoryURI;else cert.sourceRepositoryURI=uri;
  assert.throws(()=>inspectSignedObservation(f,f.expected),/certificate identity/);
 }
});
test('canonical bytes reject whitespace aliases and JSON key duplicates',()=>{
 const f=fixture();f.bytes=Buffer.from(f.bytes.toString('utf8').trim());
 assert.throws(()=>inspectSignedObservation(f,f.expected));
 const g=fixture();g.bytes=Buffer.from(g.bytes.toString('utf8').replace(
  '"reuseAuthorized": false,','"reuseAuthorized": true,\n  "reuseAuthorized": false,'));
 assert.throws(()=>inspectSignedObservation(g,g.expected));
});
test('protected signer and read-only verifier are separate with no release/deploy permissions',async()=>{
 const read=p=>readFile(new URL('../../'+p,import.meta.url),'utf8');
 const workflow=await read('ci/github/workflows/attested-source-qualification.yml');
 assert.equal(workflow,await read('.github/workflows/attested-source-qualification.yml'));
 assert.match(workflow,/needs:\s*attest_source/);
 assert.match(workflow,/attestations: read/);
 assert.match(workflow,/actions: read/);
 assert.match(workflow,/pull-requests: read/);
 assert.match(workflow,/id-token: write/);
 assert.match(workflow,/attestations: write/);
 assert.match(workflow,/verify-protected-source-pilot\.mjs/);
 assert.doesNotMatch(workflow,/continue-on-error|deployments: write|pages: write/);
 const signerAndVerifier=workflow.split('\n  activate_successor:')[0];
 assert.doesNotMatch(signerAndVerifier,/contents: write|secrets\./);
});

test('event-bound Source signature must match independently resolved promotion, never a manual event',()=>{
 const f=fixture(),trigger={schema:'mid.protected-promotion-trigger.v1',installerRunId:12345,installerAttempt:1,packageSha:'e'.repeat(40),stableSha:f.expected.signerSha,sourceAttempt:1};
 const report={...JSON.parse(f.bytes),schema:'mid.protected-source-observation.v4',promotionTrigger:trigger};
 f.expected.trigger=trigger;f.run.event='workflow_run';f.independent=report;f.bytes=Buffer.from(JSON.stringify(report,null,2)+'\n');
 f.verified[0].verificationResult.statement.subject[0].digest.sha256=H(f.bytes);
 const v=inspectSignedObservation(f,f.expected);assert.equal(v.schema,'mid.protected-source-verification.v4');assert.equal(v.reuseAuthorized,false);assert.equal(v.releaseAuthorized,false);
 f.expected.trigger={...trigger,installerAttempt:2};assert.throws(()=>inspectSignedObservation(f,f.expected));
});
