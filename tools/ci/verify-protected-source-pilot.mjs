#!/usr/bin/env node
import {readRegularFile} from '../../scripts/lib/regular-file.mjs';
// MID read-only end-to-end validation of a protected signed Source observation.
// This module grants neither release nor test/build/artifact reuse authority.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,readdir,lstat,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {observeProtectedSource,PROTECTED_SOURCE_REQUIRED_JOBS,resolveProtectedSourceRequest,bindPromotionObservation} from './protected-source-attestation.mjs';
import {compareReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';

const REPO='MeteoMartini/MID', REPO_ID=1305110795;
const WORKFLOW='.github/workflows/attested-source-qualification.yml';
const SIGNER=REPO+'/'+WORKFLOW;
const SIGN_JOB='GitHub-Quellgates unabhängig prüfen und Beobachtung attestieren';
const SHA=/^[a-f0-9]{40}$/;
const positive=v=>Number.isSafeInteger(v)&&v>0;
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const fail=s=>{throw Error('Protected Source signature rejected: '+s)};
const hash=b=>createHash('sha256').update(b).digest('hex');
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

export function inspectSignedObservation({run,jobs,bytes,verified,independent},expected){
 const {signerSha,signingRunId,signingAttempt,sourceRunId,prNumber,now=Date.now(),trigger=null}=expected;
 const eventName=trigger===null?'workflow_dispatch':'workflow_run';
 if(!SHA.test(signerSha)||![signingRunId,signingAttempt,sourceRunId,prNumber].every(positive)||
    !Number.isFinite(now))fail('invalid expected identity');
 if(!object(run)||run.id!==signingRunId||run.run_attempt!==signingAttempt||
    run.head_sha!==signerSha||run.head_branch!=='main'||run.path!==WORKFLOW||
    run.event!==eventName||!['in_progress','completed'].includes(run.status)||
    (run.conclusion!==null&&run.conclusion!=='success')||
    run.repository?.id!==REPO_ID||run.repository?.full_name!==REPO||
    run.head_repository?.id!==REPO_ID||run.head_repository?.full_name!==REPO)
    fail('wrong signed workflow run');
 if(!object(jobs)||!Number.isSafeInteger(jobs.total_count)||
    !Array.isArray(jobs.jobs)||jobs.total_count!==jobs.jobs.length||jobs.jobs.length>5)
    fail('incomplete signer job list');
 const signer=jobs.jobs.filter(x=>x?.name===SIGN_JOB);
 if(signer.length!==1||signer[0].run_id!==signingRunId||
    signer[0].run_attempt!==signingAttempt||signer[0].head_sha!==signerSha||
    signer[0].status!=='completed'||signer[0].conclusion!=='success')
    fail('signer job not independently successful');
 if(!Buffer.isBuffer(bytes)||bytes.length<1||bytes.length>262144)fail('invalid signed bytes');
 let report;
 try{report=JSON.parse(bytes.toString('utf8'))}catch{fail('invalid JSON subject')}
 if(!object(report)||!Buffer.from(JSON.stringify(report,null,2)+'\n').equals(bytes))
    fail('noncanonical signed JSON');
 const keys=['schema','producerWorkflow','repo','repoId','signerSourceSha','sourceSha',
  'sourceTreeSha','originalBaseSha','sourceRunId','runAttempt','sourcePrNumber',
  'issuedAt','expiresAt','releaseAuthorized','reuseAuthorized','mandatoryJobs','optionalJobs','lineage',...(trigger===null?[]:['promotionTrigger'])];
 if(!equal(Object.keys(report).sort(),keys.sort())||
    report.schema!==(trigger===null?'mid.protected-source-observation.v3':'mid.protected-source-observation.v4')||
    (trigger!==null&&!equal(report.promotionTrigger,trigger))||
    report.producerWorkflow!==SIGNER||report.repo!==REPO||report.repoId!==REPO_ID||
    report.signerSourceSha!==signerSha||report.sourceRunId!==sourceRunId||
    report.sourcePrNumber!==prNumber||report.releaseAuthorized!==false||
    report.reuseAuthorized!==false)fail('schema/source/permissions mismatch');
 const lineage=report.lineage;
 if(!['mid.promoted-source-lineage.v1','mid.promoted-source-lineage.v2'].includes(lineage?.schema)||lineage.testedMergeTreeVerified!==false||lineage.installerEvidenceVerified!==false||lineage.reuseAuthorized!==false||lineage.releaseAuthorized!==false)fail('missing promoted lineage or fabricated execution proof');
 if(lineage.schema==='mid.promoted-source-lineage.v2'){
  try{compareReleaseIdentity(lineage.releaseIdentity,independent?.lineage?.releaseIdentity);}catch{fail('native release identity not independently matched');}
  const identity=lineage.releaseIdentity;
  if(identity.transport.kind!=='git-tree-v2'||lineage.eventSha!==identity.mergeSha||lineage.mergedSourceSha!==identity.mergeSha||lineage.mergedSourceTreeSha!==identity.mergeTreeSha||report.sourceSha!==identity.headSha||report.originalBaseSha!==identity.baseSha||report.sourceRunId!==identity.sourceRunId||report.runAttempt!==identity.sourceAttempt||report.sourcePrNumber!==identity.pr||Object.hasOwn(lineage,'packageCommitSha')||Object.hasOwn(lineage,'packageTreeSha'))fail('native source identity or legacy alias mismatch');
 }
 const issued=Date.parse(report.issuedAt),expires=Date.parse(report.expiresAt),
  created=Date.parse(run.created_at);
 if(![issued,expires,created].every(Number.isFinite)||
    new Date(issued).toISOString()!==report.issuedAt||
    new Date(expires).toISOString()!==report.expiresAt||
    issued<created-60000||issued>now+60000||expires-issued!==86400000||now>expires)
    fail('stale, future, or inconsistent observation timestamps');
 if(!object(independent)||independent.signerSourceSha!==signerSha||
    independent.sourceRunId!==sourceRunId||independent.sourcePrNumber!==prNumber)
    fail('fresh Source-Gate identity mismatch');
 const omitTime=v=>{const {issuedAt,expiresAt,...rest}=v;return rest};
 if(!equal(omitTime(report),omitTime(independent))||
    !Array.isArray(report.mandatoryJobs)||report.mandatoryJobs.length!==PROTECTED_SOURCE_REQUIRED_JOBS.length||
    !equal(report.mandatoryJobs.map(j=>j?.name),PROTECTED_SOURCE_REQUIRED_JOBS))
    fail('signed Source claims not equal to independently observed GitHub evidence');
 if(!Array.isArray(verified)||verified.length!==1)fail('missing or ambiguous Sigstore result');
 const result=verified[0]?.verificationResult,cert=result?.signature?.certificate;
 // sigstore-go certificate.Summary embeds Fulcio Extensions.sourceRepositoryURI.
 // Require the exact signed URI; a bare repository name or legacy alias is insufficient.
 if(!object(cert)||cert.sourceRepositoryURI!=='https://github.com/'+REPO||
    String(cert.sourceRepositoryIdentifier)!==String(REPO_ID)||
    cert.sourceRepositoryDigest!==signerSha||cert.sourceRepositoryRef!=='refs/heads/main'||
    !Array.isArray(result.verifiedTimestamps)||!result.verifiedTimestamps.length)
    fail('signed certificate identity/ref/digest mismatch');
 const statement=result.statement;
 if(statement?._type!=='https://in-toto.io/Statement/v1'||
    statement.predicateType!=='https://slsa.dev/provenance/v1'||
    !Array.isArray(statement.subject)||statement.subject.length!==1||
    statement.subject[0]?.digest?.sha256!==hash(bytes))
    fail('signed subject digest/predicate mismatch');
 return Object.freeze({schema:trigger===null?'mid.protected-source-verification.v3':'mid.protected-source-verification.v4',...(trigger===null?{}:{promotionTrigger:trigger}),
  signerSourceSha:signerSha,signingRunId,signingAttempt,sourceRunId,prNumber,
  subjectSha256:hash(bytes),mandatoryJobs:PROTECTED_SOURCE_REQUIRED_JOBS.length,signatureVerified:true,
  sourceReverified:true,promotedLineageReverified:true,testedMergeTreeVerified:false,installerEvidenceVerified:false,releaseAuthorized:false,reuseAuthorized:false});
}

export function verificationArgs(file,signerSha){
 if(typeof file!=='string'||!path.isAbsolute(file)||!SHA.test(signerSha))
    fail('unsafe verification arguments');
 return ['attestation','verify',file,'--repo',REPO,'--signer-workflow',SIGNER,
  '--signer-digest',signerSha,'--source-ref','refs/heads/main',
  '--source-digest',signerSha,'--deny-self-hosted-runners','--format','json'];
}
async function main(){
 const e=process.env;
 const request=await resolveProtectedSourceRequest(e);
 for(const field of ['GITHUB_RUN_ID','GITHUB_RUN_ATTEMPT'])
   if(!/^[1-9][0-9]{0,14}$/.test(e[field]||''))fail('invalid run/PR input: '+field);
 const signerSha=e.GITHUB_SHA,signingRunId=Number(e.GITHUB_RUN_ID),
  signingAttempt=Number(e.GITHUB_RUN_ATTEMPT),
  sourceRunId=request.runId,prNumber=request.prNumber;
 const gh=args=>execFileSync('gh',args,{encoding:'utf8',maxBuffer:4194304,
  stdio:['ignore','pipe','pipe']});
 const api=endpoint=>JSON.parse(gh(['api','-X','GET','repos/'+REPO+'/'+endpoint]));
 const run=api('actions/runs/'+signingRunId);
 const jobs=api('actions/runs/'+signingRunId+'/attempts/'+signingAttempt+'/jobs?per_page=100');
 const dir=await mkdtemp(path.join(tmpdir(),'mid-signed-observation-'));
 try{
  gh(['run','download',String(signingRunId),'--repo',REPO,'--name',
   'mid-protected-observation-'+signingRunId+'-'+signingAttempt,'--dir',dir]);
  const entries=await readdir(dir);
  if(entries.length!==1||entries[0]!=='mid-source-observation.json')
    fail('artifact filename/inventory mismatch');
  const file=path.join(dir,entries[0]),stat=await lstat(file);
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size<1||stat.size>262144)
    fail('unsafe attestation subject');
  const bytes=await readRegularFile(file,{max:262144,expected:stat});
  // Only a real zero-exit gh attestation verify result is accepted.
  const verified=JSON.parse(gh(verificationArgs(file,signerSha)));
  const independent=bindPromotionObservation(observeProtectedSource({runId:sourceRunId,prNumber,signerSha}),request);
  if(request.trigger!==null&&!equal(request,await resolveProtectedSourceRequest(e)))fail('promotion changed during independent verification');
  const verdict=inspectSignedObservation({run,jobs,bytes,verified,independent},
    {signerSha,signingRunId,signingAttempt,sourceRunId,prNumber,trigger:request.trigger});
  const after=api('actions/runs/'+signingRunId);
  for(const field of ['id','run_attempt','head_sha','head_branch','path','event'])
    if(after?.[field]!==run[field])fail('signer run race');
  console.log(JSON.stringify(verdict));
 }finally{await rm(dir,{recursive:true,force:true})}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))
 main().catch(error=>{console.error(error?.message||'fail-closed');process.exitCode=1});
