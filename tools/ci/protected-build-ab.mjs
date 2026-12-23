#!/usr/bin/env node
// Protected-main producer and independent consumer for actual full A/B tests,
// actual payload bytes and the real promoted Installer/Worker/Pages chain.
import {execFileSync,execFile} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {mkdtemp,readFile,writeFile,rm,appendFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolveProtectedSourceRequest} from './protected-source-attestation.mjs';
import {deriveExecutionExpectations} from './gate-parity-observation.mjs';
import {AB_SLOTS,verifyABRows} from './build-once-ab.mjs';
import {validateManifest,validateReleaseTarget} from './build-parity.mjs';
import {verifyArtifactDirectory} from './build-transfer-observation.mjs';
import {verificationArgs} from './verify-protected-source-pilot.mjs';
import {collectPromotedInstallerPayload,installerSnapshotEvent,installerSnapshotMaxBuffer} from './protected-installer-payload.mjs';
const REPO='MeteoMartini/MID',RID=1305110795,SHA=/^[a-f0-9]{40}$/;
const PILOT='.github/workflows/build-parity-qualification.yml',SIGNER='.github/workflows/attested-source-qualification.yml';
const hash=b=>createHash('sha256').update(b).digest('hex'),canonical=v=>JSON.stringify(v,null,2)+'\n';
const fail=s=>{throw Error('MID_PROTECTED_AB_'+s)};
const own=r=>r?.id===RID&&r.full_name===REPO;
const positive=n=>Number.isSafeInteger(n)&&n>0;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Empty historical run PR arrays require independently observed promotion provenance.
function abCanonicalTime(value){
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value))return NaN;
 const t=Date.parse(value);return Number.isFinite(t)&&new Date(t).toISOString()===value.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z')?t:NaN;
}
export async function collectPromotionABAssociation({request,signerSha,get}){
 if(!['mid.protected-promotion-trigger.v1','mid.protected-promotion-trigger.v2'].includes(request?.trigger?.schema)||request.trigger.stableSha!==signerSha||!SHA.test(signerSha??'')||!SHA.test(request.sourceSha??'')||!SHA.test(request.originalBaseSha??'')||!SHA.test(request.mergeSha??'')||!SHA.test(installerSnapshotEvent(request.trigger))||!positive(request.prNumber)||!positive(request.trigger.installerRunId)||!positive(request.trigger.installerAttempt)||!positive(request.sourceAttempt)||request.trigger.sourceAttempt!==request.sourceAttempt||!Number.isFinite(abCanonicalTime(request.mergedAt)))fail('PROMOTION_ASSOCIATION');
 const [head,merge,pr]=await Promise.all([get('commits/'+request.sourceSha+'/pulls?per_page=100&page=1'),get('commits/'+request.mergeSha+'/pulls?per_page=100&page=1'),get('pulls/'+request.prNumber)]);
 const validate=p=>{
  if(!positive(p?.id)||p.number!==request.prNumber||p.state!=='closed'||p.draft!==false||p.merged_at!==request.mergedAt||p.merge_commit_sha!==request.mergeSha||p.head?.sha!==request.sourceSha||p.base?.sha!==request.originalBaseSha||p.base?.ref!=='main'||typeof p.head?.ref!=='string'||!p.head.ref||!own(p.head?.repo)||!own(p.base?.repo))fail('PROMOTION_ASSOCIATION');
  return {id:p.id,number:p.number,headSha:p.head.sha,headBranch:p.head.ref,baseSha:p.base.sha,baseBranch:p.base.ref,mergeSha:p.merge_commit_sha,mergedAt:p.merged_at,repositoryId:RID};
 };
 if(!Array.isArray(head)||head.length<1||head.length>=100||head.some(p=>!positive(p?.id)||!positive(p.number))||new Set(head.map(p=>p.id)).size!==head.length||new Set(head.map(p=>p.number)).size!==head.length||!Array.isArray(merge)||merge.length!==1||pr?.merged!==true)fail('PROMOTION_ASSOCIATION');
 const identity=validate(pr);
 const original=head.filter(p=>p.number===request.prNumber);
 if(original.length!==1||!same(identity,validate(original[0]))||!same(identity,validate(merge[0])))fail('PROMOTION_ASSOCIATION');
 // GitHub can associate a non-default-branch Source head with a later Draft
 // that preserves it in its preparation ancestry. It is not a second original
 // promotion. Keep the actual introducing merge unique, and independently
 // authenticate every extra Draft and its complete forward ancestry instead
 // of choosing the first row or ignoring an unexplained association.
 const preparedIdentity=p=>[p?.id,p?.number,p?.state,p?.draft,p?.merged_at,p?.head?.sha,p?.head?.ref,p?.head?.repo?.id,p?.head?.repo?.full_name,p?.base?.sha,p?.base?.ref,p?.base?.repo?.id,p?.base?.repo?.full_name];
 for(const extra of head.filter(p=>p.number!==request.prNumber)){
  if(extra.state!=='open'||extra.draft!==true||extra.merged_at!==null||!own(extra.head?.repo)||!own(extra.base?.repo)||extra.base.ref!=='main'||!SHA.test(extra.base.sha??'')||!SHA.test(extra.head?.sha??'')||extra.head.sha===request.sourceSha||!/^(chatgpt|codex|claude)\/v\d+\.\d+\.\d+\.\d+-[A-Za-z0-9._-]+$/.test(extra.head.ref??''))fail('PROMOTION_ASSOCIATION');
  const live=await get('pulls/'+extra.number);
  if(live?.merged!==false||!same(preparedIdentity(extra),preparedIdentity(live)))fail('PROMOTION_ASSOCIATION');
  const lineage=await get('compare/'+request.sourceSha+'...'+extra.head.sha+'?per_page=100&page=1');
  if(lineage?.status!=='ahead'||lineage.base_commit?.sha!==request.sourceSha||lineage.merge_base_commit?.sha!==request.sourceSha||lineage.behind_by!==0||!positive(lineage.total_commits)||lineage.total_commits>=100||lineage.ahead_by!==lineage.total_commits||!Array.isArray(lineage.commits)||lineage.commits.length!==lineage.total_commits||lineage.commits.at(-1)?.sha!==extra.head.sha||lineage.commits.some(c=>!SHA.test(c?.sha??''))||new Set(lineage.commits.map(c=>c.sha)).size!==lineage.commits.length)fail('PROMOTION_ASSOCIATION');
  const final=await get('pulls/'+extra.number);
  if(final?.merged!==false||!same(preparedIdentity(extra),preparedIdentity(final)))fail('PROMOTION_ASSOCIATION');
 }
 return identity;
}
export function abRunPrBound(run,{headSha,prNumber,association,globalRun}){
 const prs=run?.pull_requests;
 if(!Array.isArray(prs)||prs.length>1)return false;
 if(prs.length===1&&prs[0]?.number!==prNumber)return false;
 if(!association)return prs.length===1;
 if(association.number!==prNumber||association.headSha!==headSha||association.repositoryId!==RID||!positive(association.id)||association.headBranch!==run.head_branch||association.baseBranch!=='main'||!SHA.test(association.baseSha??'')||!SHA.test(association.mergeSha??''))return false;
 const created=abCanonicalTime(run.created_at),started=abCanonicalTime(run.run_started_at),updated=abCanonicalTime(run.updated_at),merged=abCanonicalTime(association.mergedAt);
 if(![created,started,updated,merged].every(Number.isFinite)||started>updated||updated>merged)return false;
 if(globalRun!==undefined){
  // Creation/update timestamps belong to separate native metadata records.
  // Their original intervals must each precede merge; only exact run/start,
  // source/workflow/attempt identity can bind the original global execution.
  // The attempt record's creation still cannot follow global completion.
  const fields=['id','run_number','run_attempt','head_sha','head_branch','workflow_id','path','event','name','status','conclusion'];
  if(!globalRun||fields.some(k=>run[k]!==globalRun[k])||!own(globalRun.repository)||!own(globalRun.head_repository)||
     !abRunPrBound(globalRun,{headSha,prNumber,association})||run.run_started_at!==globalRun.run_started_at||
     created<abCanonicalTime(globalRun.created_at)||created>abCanonicalTime(globalRun.updated_at)||created>updated)return false;
 }else if(created>started)return false;
 if(prs.length===1){
  const p=prs[0];
  for(const [side,sha,ref] of [['head',association.headSha,association.headBranch],['base',association.baseSha,association.baseBranch]]){
   const part=p[side];if(part===undefined)continue;
   if(!part||part.sha!==sha||part.ref!==ref||part.repo?.id!==RID)return false;
  }
 }
 return true;
}
export function inspectABRun(run,jobs,artifacts,{headSha,prNumber,workflowId,association,globalRun}){
 if(!positive(run?.id)||!positive(run.run_attempt)||run.workflow_id!==workflowId||run.path!==PILOT||run.event!=='pull_request'||run.name!=='Zwei unabhängige MID-Builds ohne Wiederverwendungsfreigabe vergleichen'||run.status!=='completed'||run.conclusion!=='success'||run.head_sha!==headSha||!own(run.repository)||!own(run.head_repository)||!abRunPrBound(run,{headSha,prNumber,association,globalRun}))fail('RUN_IDENTITY');
 const names=['Aktuelle geschützte A/B-Basis prüfen','Unabhängiger Paritätsbuild · a','Unabhängiger Paritätsbuild · b','Vollständige Byte- und Eingabeparität vergleichen','Alle zwanzig A/B-Ausführungen unabhängig vergleichen',...['a','b'].flatMap(a=>AB_SLOTS.map(s=>'Vollständige A/B-Regression · '+a+' · '+s.slot))];
 if(jobs?.total_count!==25||jobs.jobs?.length!==25||new Set(jobs.jobs.map(j=>j.id)).size!==25||new Set(jobs.jobs.map(j=>j.name)).size!==25||jobs.jobs.some(j=>!positive(j.id)||!names.includes(j.name)||j.workflow_name!==run.name||j.status!=='completed'||j.conclusion!=='success'||j.run_id!==run.id||j.run_attempt!==run.run_attempt||j.head_sha!==headSha))fail('JOB_INVENTORY');
 for(const arm of ['a','b'])for(const slot of AB_SLOTS){
  const j=jobs.jobs.find(j=>j.name==='Vollständige A/B-Regression · '+arm+' · '+slot.slot),steps=j?.steps;
  const required=['Kanonische lokale Eingaben vorbereiten','Alle lokalen Eingaben und das wirklich verwendete Bundle erfassen','Unabhängige Build-Eingaben und Nutzbytes vergleichen','Alle obligatorischen Regressionen des unveränderten Shards ausführen','Tatsächliche Testausführung und verwendete Bytes versiegeln','Eigenständigen SHA-/Run-/Attempt-Beleg speichern'];
  if(!Array.isArray(steps)||new Set(steps.map(s=>s.name)).size!==steps.length||new Set(steps.map(s=>s.number)).size!==steps.length)fail('STEP_INVENTORY');
  let last=0;for(const name of required){const s=steps.find(s=>s.name===name);if(s?.status!=='completed'||s.conclusion!=='success'||!positive(s.number)||s.number<=last)fail('REGRESSION_STEP');last=s.number;}
  for(const [name,outcome] of [['A · eigenen Produktionsbuild vollständig erzeugen',arm==='a'?'success':'skipped'],['B · einmal erzeugtes Bundle desselben Runs laden',arm==='b'?'success':'skipped'],['B · sämtliche übertragenen Bytes vor Testausführung verifizieren',arm==='b'?'success':'skipped']])if(steps.find(s=>s.name===name)?.conclusion!==outcome)fail('BUILD_MODE_STEP');
 }
 if(!Number.isSafeInteger(artifacts?.total_count)||artifacts.total_count<25||artifacts.total_count>=100||artifacts.artifacts?.length!==artifacts.total_count||new Set(artifacts.artifacts.map(a=>a.id)).size!==artifacts.total_count||new Set(artifacts.artifacts.map(a=>a.name)).size!==artifacts.total_count||artifacts.artifacts.some(a=>!positive(a.id)||a.expired!==false||a.workflow_run?.id!==run.id||a.workflow_run?.repository_id!==RID||a.workflow_run?.head_repository_id!==RID||a.workflow_run?.head_sha!==headSha||!/^sha256:[a-f0-9]{64}$/.test(a.digest??'')||!positive(a.size_in_bytes)||a.size_in_bytes>40*1024*1024))fail('ARTIFACT_INVENTORY');
 const want=['mid-build-parity-'+run.id+'-'+run.run_attempt+'-a','mid-build-payload-'+run.id+'-'+run.run_attempt+'-a',...['a','b'].flatMap(a=>AB_SLOTS.map(s=>'mid-build-ab-'+run.id+'-'+run.run_attempt+'-'+a+'-'+s.slot))];
 if(want.some(n=>artifacts.artifacts.filter(a=>a.name===n).length!==1))fail('MISSING_ARTIFACT');
 return artifacts.artifacts.filter(a=>want.includes(a.name)).map(a=>({id:a.id,name:a.name,digest:a.digest,size:a.size_in_bytes})).sort((a,b)=>a.id-b.id);
}
const zipJsonScript=[
 'import io,json,stat,sys,zipfile',
 'raw=sys.stdin.buffer.read(8388609); assert 0<len(raw)<=8388608',
 'with zipfile.ZipFile(io.BytesIO(raw)) as z:',
 ' infos=z.infolist(); assert 0<len(infos)<=2 and len({i.filename for i in infos})==len(infos)',
 ' out={}',
 ' for i in infos:',
 '  assert i.filename==i.orig_filename and i.filename in ("build.json","transfer.json","receipt.json") and not i.is_dir() and not (i.flag_bits&1)',
 '  assert stat.S_IFMT(i.external_attr>>16) in (0,stat.S_IFREG) and i.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED) and 0<i.file_size<=4194304',
 '  data=z.read(i); assert len(data)==i.file_size; out[i.filename]=data.decode("utf-8",errors="strict")',
 ' print(json.dumps(out))'
].join('\n');
function parseArchive(meta,raw){
 if(!Buffer.isBuffer(raw)||raw.length!==meta.size||'sha256:'+hash(raw)!==meta.digest||raw.length>8388608)fail('ARCHIVE_DIGEST');
 const members=JSON.parse(execFileSync('python3',['-I','-S','-c',zipJsonScript],{input:raw,timeout:3000,maxBuffer:12582912,stdio:['pipe','pipe','pipe']}));
 return Object.fromEntries(Object.entries(members).map(([k,s])=>{const v=JSON.parse(s);if(canonical(v)!==s)fail('NONCANONICAL_ARCHIVE');return [k,v];}));
}
export function verifyProtectedABSignature(bytes,verified,sourceSha,{signingRunId,signingAttempt}={}){
 if(!Buffer.isBuffer(bytes)||bytes.length<1||bytes.length>4194304||!SHA.test(sourceSha??'')||
  !positive(signingRunId)||!positive(signingAttempt)||!Array.isArray(verified)||verified.length<1||verified.length>100)fail('SIGNATURE_INPUT');
 // Re-attesting immutable evidence legitimately returns older attestations of
 // the same digest. Count the CURRENT authenticated invocation, not all bundles.
 // gh's successful online verification, exact signer flags and every identity
 // and subject check remain mandatory. Never search backwards for any green.
 const signer='https://github.com/'+REPO+'/'+SIGNER+'@refs/heads/main';
 const expected='https://github.com/'+REPO+'/actions/runs/'+signingRunId+'/attempts/'+signingAttempt;
 let current=0;
 for(const result of verified){
  const v=result?.verificationResult,c=v?.signature?.certificate;
  if(c?.sourceRepositoryURI!=='https://github.com/'+REPO||String(c.sourceRepositoryIdentifier)!==String(RID)||
   c.sourceRepositoryDigest!==sourceSha||c.sourceRepositoryRef!=='refs/heads/main'||
   c.issuer!=='https://token.actions.githubusercontent.com'||c.buildSignerURI!==signer||c.buildSignerDigest!==sourceSha||
   c.buildConfigURI!==signer||c.buildConfigDigest!==sourceSha||c.buildTrigger!=='workflow_run'||c.runnerEnvironment!=='github-hosted'||
   !Array.isArray(v?.verifiedTimestamps)||!v.verifiedTimestamps.length||v.statement?._type!=='https://in-toto.io/Statement/v1'||
   v.statement.predicateType!=='https://slsa.dev/provenance/v1'||v.statement.subject?.length!==1||v.statement.subject[0]?.digest?.sha256!==hash(bytes))fail('SIGNATURE');
  const invocation=/^https:\/\/github\.com\/MeteoMartini\/MID\/actions\/runs\/([1-9][0-9]{0,14})\/attempts\/([1-9][0-9]{0,14})$/.exec(c.runInvocationURI??'');
  if(!invocation||!positive(Number(invocation[1]))||!positive(Number(invocation[2])))fail('SIGNATURE_INVOCATION');
  if(c.runInvocationURI===expected)current++;
 }
 if(current!==1)fail('SIGNATURE_CURRENT_ATTEMPT');
 return true;
}
// Reopened PRs can legitimately supersede a cancelled read-only pilot. Never
// search for a green run: only the unique newest native run may qualify.
export function selectABRun(matches,{headSha,prNumber,workflowId,association}){
 if(!Array.isArray(matches)||!matches.length||matches.length>8||new Set(matches.map(r=>r.id)).size!==matches.length||new Set(matches.map(r=>r.run_number)).size!==matches.length)fail('AMBIGUOUS_RUN');
 for(const r of matches)if(!positive(r.id)||!positive(r.run_number)||!positive(r.run_attempt)||r.workflow_id!==workflowId||r.path!==PILOT||r.event!=='pull_request'||r.head_sha!==headSha||!own(r.repository)||!own(r.head_repository)||!abRunPrBound(r,{headSha,prNumber,association}))fail('RUN_IDENTITY');
 const ordered=[...matches].sort((a,b)=>a.run_number-b.run_number);
 if(ordered.some((r,i)=>i>0&&r.id<=ordered[i-1].id))fail('RUN_ORDER');
 const latest=ordered.at(-1),superseded=ordered.slice(0,-1);
 if(latest.status!=='completed'||latest.conclusion!=='success')fail('LATEST_RUN_NOT_SUCCESS');
 if(superseded.some(r=>r.status!=='completed'||r.conclusion!=='cancelled'))fail('NONCANCELLED_PREDECESSOR');
 return {latest,superseded};
}
export function inspectSupersededABJobs(run,jobs){
 if(!positive(run?.id)||!positive(run.run_attempt)||run.status!=='completed'||run.conclusion!=='cancelled'||!Number.isSafeInteger(jobs?.total_count)||jobs.total_count<1||jobs.total_count>100||jobs.jobs?.length!==jobs.total_count||new Set(jobs.jobs.map(j=>j.id)).size!==jobs.total_count||jobs.jobs.some(j=>!positive(j.id)||j.run_id!==run.id||j.run_attempt!==run.run_attempt||j.head_sha!==run.head_sha||j.status!=='completed'||!['success','failure','cancelled','skipped'].includes(j.conclusion)))fail('SUPERSEDED_JOB_INVENTORY');
 return jobs.jobs.map(j=>({id:j.id,name:j.name,conclusion:j.conclusion,startedAt:j.started_at,completedAt:j.completed_at}));
}
// Negative evidence is not an empty run list. Exact paths mirror the protected
// A/B pull_request trigger; a renamed or deleted trigger path also requires QA.
export const AB_TRIGGER_PATHS=Object.freeze([
 "tools/ci/review-halt-receipt.mjs",
 "tools/ci/review-halt-receipt.test.mjs",
 "tools/ci/review-halt-consumer.mjs",
 "tools/ci/review-halt-consumer.test.mjs",

 "tools/ci/publisher-gate-fanin.mjs",
 "tools/ci/publisher-gate-fanin.test.mjs",
 "tools/ci/native-counterrelease-admission.mjs",
 "tools/ci/native-counterrelease-admission.test.mjs",
 "tools/ci/native-recovery-authority.mjs",
 "tools/ci/native-recovery-authority.test.mjs",
 "tools/ci/consumed-source-recovery.test.mjs",
 "tools/ci/mid-merge-diagnostic.mjs",
 "tools/ci/mid-merge-diagnostic.test.mjs",
 "tools/ci/native-repair-admission.mjs",
 "tools/ci/worker-counterrelease-admission.mjs",
 "tools/ci/worker-counterrelease-admission.test.mjs",
 "tools/ci/fixtures/installer-49289628674-1.json",
 "tools/ci/fixtures/installer-49376242214-1.json",
 "tools/ci/fixtures/installer-49392855635-1.json",

 "tools/ci/native-repair-admission.test.mjs",
 "tools/ci/native-inventory-recovery.mjs",
 "tools/ci/native-inventory-recovery.test.mjs",
 "tools/ci/protected-source-attestation.mjs",
 "tools/ci/protected-source-attestation.test.mjs",
 "tools/ci/build-once-ab.mjs",
 "scripts/lib/regression-execution-observation.mjs",
 "tools/ci/build-parity.mjs",
 "tools/ci/installer-build-inputs.test.mjs",
 "tools/ci/installer-build-reuse.mjs",
 "tools/ci/installer-signature-envelope.mjs",
 "tools/ci/installer-signature-envelope.test.mjs",
 "tools/ci/installer-payload-stage.mjs",
 "tools/ci/installer-payload-stage.test.mjs",
 "tools/ci/mid-installer-dispatch.mjs",
 "tools/ci/cd-atomic-claim.test.mjs",
 "tools/ci/git-native-shadow/native-claim-bridge-observer.mjs",
 "tools/ci/git-native-shadow/native-claim-bridge-observer.test.mjs",
 "tools/ci/git-native-shadow/native-claim-bridge-fixture.mjs",
 "tools/ci/git-native-shadow/native-claim-bridge-host.mjs",
 "tools/ci/git-native-shadow/native-claim-bridge-host.test.mjs",
 "tools/ci/git-native-shadow/promotion-probe-intent.mjs",
 "tools/ci/git-native-shadow/promotion-probe-intent.test.mjs",
 "tools/ci/git-native-shadow/qualification-plan.json",
 "tools/ci/git-native-shadow/production-git-build.mjs",
 "tools/ci/git-native-shadow/production-git-build.test.mjs",
 "tools/ci/git-native-shadow/native-qualification.test.mjs",
 "tools/ci/installer-build-reuse.test.mjs",
 "ci/github/staged/native-install-mid.yml",
 "tools/ci/native-installer-dispatch.mjs",
 "tools/ci/native-installer-source.mjs",
 "tools/ci/native-installer-runtime.test.mjs",
 "tools/ci/native-installer-observation.mjs",
 "tools/ci/native-installer-observation.test.mjs",
 "tools/ci/release-transport-policy.json",
 "tools/release/publish-verified-release-catalog.mjs",
 "tools/ci/verify-protected-source-pilot.mjs",
 "tools/ci/verify-protected-source-pilot.test.mjs",
 "tools/ci/git-native-shadow/production-reference-collector.test.mjs",
 "tests/unit/mid-github-release-catalog.test.ts",
 "tools/ci/installer-reuse-native.mjs",
 "tools/ci/installer-reuse-native.test.mjs",
 "tools/ci/release-chain-integrity.mjs",
 "tools/ci/release-chain-integrity.test.mjs",
 "tools/ci/release-reservation-observation.mjs",
 "tools/ci/installer-reuse-transport.mjs",
 "ci/github/workflows/install-mid.yml",
 ".github/workflows/install-mid.yml",
 "tools/ci/build-transfer-observation.mjs",
 "tools/ci/build-transfer-observation.test.mjs",
 "tools/ci/release-build-inputs.mjs",
 "scripts/test-build-parity-0985377.mjs",
 "docs/evidence/independent-data-installer.patch",
 "docs/evidence/independent-data-cutover-installer.patch",
 "ci/github/staged/independent-data-cutover-install-mid.yml",
 "scripts/lib/cssRuleUsageDiagnostic.mjs",
 "tools/ci/css-original-sheet-capture.test.mjs",
 "tools/ci/independent-installer-profile.test.mjs",
 "tools/cloudflare/worker_version_readiness.mjs",
 "tools/cloudflare/worker_version_readiness.test.mjs",
 "tools/ci/fixtures/native-install-mid-before-worker-visibility.yml",

 "tools/ci/fixtures/native-install-mid-before-data-plane.yml",
 "tools/ci/fixtures/ab-attempt-time-49154806573.json",
 "ci/github/workflows/build-parity-qualification.yml",
 ".github/workflows/build-parity-qualification.yml",
 "tools/ci/protected-build-ab.mjs",
 "tools/ci/protected-installer-payload.mjs",
 "tools/ci/mid-source-claim.mjs",
 "tools/ci/premerge-ab-admission.mjs",
 "tools/ci/premerge-ab-admission.test.mjs",
 "tools/ci/mid-merge-outcome.mjs",
 "tools/ci/attested-reuse-policy.mjs",
 "ci/github/workflows/agent-source-release.yml",
 ".github/workflows/agent-source-release.yml",
 "ci/github/workflows/attested-source-qualification.yml",
 ".github/workflows/attested-source-qualification.yml",
 "tools/ci/cd-atomic-claim.mjs",
 "tools/ci/git-native-shadow/build-transport-shadow.mjs",
 "tools/ci/git-native-shadow/dispatch-identity-shadow.mjs",
 "tools/ci/git-native-shadow/publisher-fanin-shadow.mjs",
 "tools/ci/git-native-shadow/production-reference-native.mjs",
 "tools/ci/git-native-shadow/actions-artifact-shadow.mjs",
 "tools/ci/git-native-shadow/release-identity-v2.mjs",
 "tools/ci/git-native-shadow/actions-artifact-consumer-shadow.mjs",
 "tools/ci/git-native-shadow/shared-dispatch-shadow.mjs",
 "tools/ci/git-native-shadow/build-evidence-shadow.mjs",
 "tools/ci/git-native-shadow/production-reference-collector.mjs",
 "tools/ci/git-native-shadow/production-profile-shadow.mjs",
 "tools/ci/git-native-shadow/original-dispatch-evidence.mjs",
 "tools/ci/git-native-shadow/offline-python-runtime.mjs",
 "tools/ci/git-native-shadow/installer-transport-shadow.mjs",
 "tools/ci/git-native-shadow/git_tree_source.py",
 "scripts/map-browser-shards.mjs",
 "scripts/test-installer-sharding-0985193.mjs",
 "scripts/test-regression-sharding-0985171.mjs",
 "scripts/test-unified-map-layers-0985167.mjs",
]);
export function inspectABTriggerFiles(files,count){
 if(!Number.isSafeInteger(count)||count<1||count>300||!Array.isArray(files)||files.length!==count)fail('TRIGGER_INVENTORY');
 const pathOk=p=>typeof p==='string'&&p.length>0&&!/[\\\x00-\x1f\x7f]/.test(p)&&p.split('/').every(s=>s!==''&&s!=='.'&&s!=='..');
 const seen=new Set(),matched=new Set();
 for(const f of files){
  if(!pathOk(f?.filename)||seen.has(f.filename)||!['added','removed','modified','renamed','copied','changed','unchanged'].includes(f.status))fail('TRIGGER_INVENTORY');
  if((['renamed','copied'].includes(f.status)||f.previous_filename!==undefined)&&!pathOk(f.previous_filename))fail('TRIGGER_INVENTORY');
  seen.add(f.filename);
  for(const name of [f.filename,f.previous_filename])if(AB_TRIGGER_PATHS.includes(name))matched.add(name);
 }
 return [...matched].sort();
}
export async function proveABNotApplicable({request,association,initial,get}){
 const endpoint='actions/runs?head_sha='+request.sourceSha+'&per_page=100';
 const sourcePath='.github/workflows/chatgpt-pr-gate.yml';
 const inventory=list=>{
  if(!Number.isSafeInteger(list?.total_count)||list.total_count<1||list.total_count>=100||!Array.isArray(list.workflow_runs)||list.workflow_runs.length!==list.total_count||new Set(list.workflow_runs.map(r=>r?.id)).size!==list.total_count||list.workflow_runs.some(r=>!positive(r?.id)||r.head_sha!==request.sourceSha))fail('ABSENCE_INVENTORY');
  if(list.workflow_runs.some(r=>r.path===PILOT||r.workflow_id===401926482))fail('ABSENCE_RUN_PRESENT');
  const source=list.workflow_runs.filter(r=>r.id===request.runId);
  if(source.length!==1||source[0].workflow_id!==358449552||source[0].path!==sourcePath||source[0].event!=='pull_request'||source[0].head_branch!==association.headBranch||!own(source[0].repository)||!own(source[0].head_repository)||source[0].run_attempt!==request.sourceAttempt||source[0].status!=='completed'||source[0].conclusion!=='success')fail('ABSENCE_SOURCE');
  return list.workflow_runs.map(r=>r.id).sort((a,b)=>a-b);
 };
 const checkPR=p=>{
  if(p?.number!==request.prNumber||p.id!==association.id||p.state!=='closed'||p.merged!==true||p.draft!==false||p.head?.sha!==request.sourceSha||p.head?.ref!==association.headBranch||p.base?.sha!==request.originalBaseSha||p.base?.ref!=='main'||p.merge_commit_sha!==request.mergeSha||p.merged_at!==request.mergedAt||!own(p.head?.repo)||!own(p.base?.repo)||!positive(p.changed_files)||p.changed_files>300)fail('ABSENCE_PR');
  return p.changed_files;
 };
 const before=inventory(initial),prPath='pulls/'+request.prNumber,count=checkPR(await get(prPath));
 const allFiles=[];
 for(let page=1;page<=Math.ceil(count/100);page++){
  const files=await get(prPath+'/files?per_page=100&page='+page);
  if(!Array.isArray(files)||files.length!==Math.min(100,count-(page-1)*100))fail('ABSENCE_FILES');
  allFiles.push(...files);
 }
 if(inspectABTriggerFiles(allFiles,count).length)fail('REQUIRED_RUN_MISSING');
 if(checkPR(await get(prPath))!==count||!same(before,inventory(await get(endpoint))))fail('ABSENCE_DRIFT');
 return true;
}
// One byte/execution verifier shared by pre-merge admission and post-promotion signing.
// Candidate producer bytes are inspected as immutable Git objects, never executed.
export function resolveABReleaseVersion(pkg,target){
 if(typeof pkg?.version!=='string'||!/^\d+\.\d+\.\d+\.\d+$/.test(pkg.version))fail('SOURCE_RELEASE_VERSION');
 if(target===null)return {version:pkg.version,prepared:false};
 if(typeof target?.fromVersion!=='string'||typeof target?.toVersion!=='string')fail('SOURCE_RELEASE_TARGET');
 try{return {version:validateReleaseTarget(target,pkg),prepared:true};}catch{fail('SOURCE_RELEASE_TARGET');}
}
export async function collectVerifiedABPayload({before,request,root,get,download,invoke=execFileSync,producerCodeSha=null,expectedSyntheticTree=null}){
 if(producerCodeSha!==null&&(typeof producerCodeSha!=='string'||!SHA.test(producerCodeSha)||producerCodeSha!==request.sourceSha))fail('PRODUCER_IDENTITY');
 if(expectedSyntheticTree!==null&&(typeof expectedSyntheticTree!=='string'||!SHA.test(expectedSyntheticTree)))fail('SYNTHETIC_TREE');
 const records=[],manifests=[];let total=0;
 const id=before.run.id,at=before.run.run_attempt;
 const payload=before.selected.find(a=>a.name.startsWith('mid-build-payload-'));
 for(const a of before.selected.filter(a=>a!==payload)){
  if((total+=a.size)>48*1024*1024)fail('TOTAL_DOWNLOAD_LIMIT');
  const members=parseArchive(a,await download(a.id));
  if(a.name.startsWith('mid-build-parity-')){if(!members['build.json']||members['receipt.json'])fail('SEED_MEMBERS');manifests.push(members['build.json']);}
  else{if(Object.keys(members).join()!=='receipt.json')fail('SLOT_MEMBERS');records.push(members['receipt.json']);}
 }
 if(manifests.length!==1||records.length!==20)fail('RECORD_INVENTORY');
 const seed=manifests[0];validateManifest(seed);const observation=records[0]?.execution;
 if(!SHA.test(observation?.eventSha??'')||!SHA.test(observation.workflowSha??'')||seed.inputs.sourceSha!==observation.eventSha)fail('SOURCE_CONTEXT');
 const synthetic=await get('git/commits/'+observation.eventSha);
 if(synthetic?.sha!==observation.eventSha||!same(synthetic.parents?.map(p=>p.sha),[request.originalBaseSha,request.sourceSha])||(expectedSyntheticTree!==null&&synthetic.tree?.sha!==expectedSyntheticTree))fail('SYNTHETIC_ANCESTRY');
 for(const sha of [...new Set([observation.eventSha,observation.workflowSha,request.originalBaseSha,request.sourceSha])])invoke('git',['fetch','--no-tags','--depth=2','origin',sha],{cwd:root,timeout:60000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']});
 let sourceRelease=null;
 if(producerCodeSha!==null){
  const git=(...args)=>invoke('git',args,{cwd:root,timeout:10000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}).toString('utf8');
  const targetPath='MID_RELEASE_TARGET.json',entry=git('ls-tree','-z',request.sourceSha,'--',targetPath);
  if(entry!==''&&!/^100644 blob [a-f0-9]{40}\tMID_RELEASE_TARGET\.json\x00$/.test(entry))fail('SOURCE_RELEASE_TARGET');
  sourceRelease=resolveABReleaseVersion(JSON.parse(git('show',request.sourceSha+':package.json')),entry===''?null:JSON.parse(git('show',request.sourceSha+':'+targetPath)));
  if(seed.identity.version!==sourceRelease.version||(sourceRelease.prepared?seed.inputs.preparedVersion!==sourceRelease.version:seed.inputs.preparedVersion!==undefined))fail('SOURCE_RELEASE_VERSION');
 }
 for(const file of [PILOT,'ci/github/workflows/build-parity-qualification.yml','tools/ci/build-once-ab.mjs','tools/ci/build-parity.mjs','tools/ci/build-transfer-observation.mjs','scripts/run-regressions.mjs']){
  const bytes=invoke('git',['show',observation.workflowSha+':'+file],{cwd:root,timeout:10000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']});
  const expected=producerCodeSha===null?readFileSync(path.join(root,file)):invoke('git',['show',producerCodeSha+':'+file],{cwd:root,timeout:10000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']});
  if(!Buffer.from(bytes).equals(Buffer.from(expected)))fail('PRODUCER_CODE_DRIFT');
 }
 const derived=await deriveExecutionExpectations({root,phase:'source',headSha:request.sourceSha,baseSha:request.originalBaseSha,eventSha:observation.eventSha,checkoutSha:observation.eventSha,workflowSha:observation.eventSha});
 const plans=AB_SLOTS.map(s=>({...s,...derived.expected.find(p=>p.shard===s.shard&&p.mapGroup===s.mapGroup)}));
 const context={sourceSha:observation.eventSha,workflowSha:observation.workflowSha,runId:id,attempt:at};
 const ab=verifyABRows({rows:records,seed,seedSha256:hash(canonical(seed)),plans,context});
 if((total+=payload.size)>64*1024*1024)fail('TOTAL_DOWNLOAD_LIMIT');
 const raw=await download(payload.id);if(!Buffer.isBuffer(raw)||raw.length!==payload.size||'sha256:'+hash(raw)!==payload.digest)fail('PAYLOAD_ARCHIVE');
 const dir=await mkdtemp(path.join(tmpdir(),'mid-protected-ab-'));
 try{
  const code=['import io,os,stat,sys,zipfile','raw=sys.stdin.buffer.read(41943041); assert 0<len(raw)<=41943040','total=0; seen=set()','with zipfile.ZipFile(io.BytesIO(raw)) as z:',' infos=z.infolist(); assert 0<len(infos)<=4096',' for i in infos:','  p=i.filename; parts=p.split("/"); assert p==i.orig_filename and not i.is_dir() and not(i.flag_bits&1) and p not in seen and all(s and s not in (".","..") and not s.startswith(".") for s in parts) and "\\\\" not in p','  assert stat.S_IFMT(i.external_attr>>16) in (0,stat.S_IFREG) and i.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED)','  total+=i.file_size; assert 0<=i.file_size<=33554432 and total<=33554432; seen.add(p)','  dest=os.path.join(sys.argv[1],*parts); os.makedirs(os.path.dirname(dest),exist_ok=True)','  with z.open(i) as src, open(dest,"xb") as dst:','   data=src.read(i.file_size+1); assert len(data)==i.file_size; dst.write(data)'].join('\n');
  invoke('python3',['-I','-S','-c',code,dir],{input:raw,timeout:10000,maxBuffer:8192,stdio:['pipe','pipe','pipe']});
  await verifyArtifactDirectory(dir,seed);
 }finally{await rm(dir,{recursive:true,force:true});}
 return {seed,ab,payload,synthetic,total,sourceRelease};
}
export async function collectProtectedAB({request,signerSha,root,get,download,downloadSnapshot=download,invoke=execFileSync}){
 const list=await get('actions/runs?head_sha='+request.sourceSha+'&per_page=100');
 if(!Number.isSafeInteger(list?.total_count)||list.total_count>=100||list.workflow_runs?.length!==list.total_count||new Set(list.workflow_runs.map(r=>r.id)).size!==list.total_count)fail('RUN_LIST');
 const matches=list.workflow_runs.filter(r=>r.path===PILOT&&r.event==='pull_request');
 if(matches.length===0){
  const association=await collectPromotionABAssociation({request,signerSha,get});
  await proveABNotApplicable({request,association,initial:list,get});
  return null;
 }
 const wf=await get('actions/workflows/build-parity-qualification.yml');
 if(!positive(wf?.id)||wf.path!==PILOT)fail('WORKFLOW_IDENTITY');
 const association=await collectPromotionABAssociation({request,signerSha,get});
 const expected={headSha:request.sourceSha,prNumber:request.prNumber,workflowId:wf.id,association};
 const chosen=selectABRun(matches,expected),id=chosen.latest.id,at=chosen.latest.run_attempt;
 const snapshot=async()=>{
  const [run,attempt,jobs,artifacts]=await Promise.all(['actions/runs/'+id,'actions/runs/'+id+'/attempts/'+at,'actions/runs/'+id+'/attempts/'+at+'/jobs?per_page=100','actions/runs/'+id+'/artifacts?per_page=100'].map(get));
  const observedAssociation=await collectPromotionABAssociation({request,signerSha,get});
  if(!same(association,observedAssociation))fail('PROMOTION_ASSOCIATION_DRIFT');
  const selected=inspectABRun(run,jobs,artifacts,expected);
  inspectABRun(attempt,jobs,artifacts,{...expected,globalRun:run});
  if(attempt.run_attempt!==at||run.run_attempt!==at||attempt.id!==id||run.id!==id)fail('ATTEMPT_DRIFT');
  const superseded=[];
  for(const old of chosen.superseded){
   const prior=await get('actions/runs/'+old.id),priorJobs=await get('actions/runs/'+old.id+'/attempts/'+old.run_attempt+'/jobs?per_page=100');
   if(prior.id!==old.id||prior.run_attempt!==old.run_attempt||prior.run_number!==old.run_number)fail('SUPERSEDED_RUN_DRIFT');
   selectABRun([prior,run],expected);
   superseded.push({runId:prior.id,attempt:prior.run_attempt,runNumber:prior.run_number,jobs:inspectSupersededABJobs(prior,priorJobs)});
  }
  return {run,attempt,jobs,artifacts,selected,superseded,association:observedAssociation};
 };
 const before=await snapshot();
 const {seed,ab,payload,synthetic}=await collectVerifiedABPayload({before,request,root,get,download,invoke});
 // Compare the independently verified A/B payload against the actual promoted installer snapshot.
 const version=JSON.parse(readFileSync(path.join(root,'package.json'),'utf8')).version;
 invoke('git',['fetch','--no-tags','--depth=2','origin',installerSnapshotEvent(request.trigger)],{cwd:root,timeout:60000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']});
 for(const file of ['.github/workflows/install-mid.yml','ci/github/workflows/install-mid.yml','tools/ci/release-snapshot.mjs']){
  const bytes=invoke('git',['show',installerSnapshotEvent(request.trigger)+':'+file],{cwd:root,timeout:10000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']});
  if(!Buffer.from(bytes).equals(readFileSync(path.join(root,file))))fail('INSTALLER_PRODUCER_CODE_DRIFT');
 }
 const installerPayload=await collectPromotedInstallerPayload({trigger:request.trigger,seed,version,get,download:downloadSnapshot,invoke});
 const finalList=await get('actions/runs?head_sha='+request.sourceSha+'&per_page=100');
 if(finalList?.total_count>=100||finalList.workflow_runs?.length!==finalList.total_count)fail('RUN_LIST');
 const finalChosen=selectABRun(finalList.workflow_runs.filter(r=>r.path===PILOT&&r.event==='pull_request'),expected);
 const identity=c=>[c.latest,...c.superseded].map(r=>[r.id,r.run_number,r.run_attempt,r.status,r.conclusion,r.head_branch,r.created_at,r.run_started_at,r.updated_at,r.pull_requests]);
 if(!same(identity(chosen),identity(finalChosen)))fail('RUN_LIST_DRIFT');
 const after=await snapshot();if(!same(before,after))fail('FINAL_NATIVE_DRIFT');
 return {schema:'mid.protected-build-ab.v2',repository:REPO,repositoryId:RID,signerSha,sourceHead:request.sourceSha,sourcePr:request.prNumber,promotion:request.trigger,promotionAssociation:association,sourceTree:synthetic.tree.sha,payloadArtifact:payload,observedArtifacts:before.selected,supersededRuns:before.superseded,ab,installerPayload,productionChainVerified:true,exactPayloadBytesVerified:true,reuseAuthorized:false,releaseAuthorized:false};
}
// Preserve every independent GET, but make existing Promise.all groups genuinely
// concurrent. Fixed cap, no cache/retry, exact repository and original transport bounds.
export function createProtectedAbGet(invoke=execFile){
 let active=0;const waiting=[];
 async function acquire(){
  if(active<4){active++;return;}
  await new Promise(resolve=>waiting.push(resolve));
 }
 function release(){const next=waiting.shift();if(next)next();else active--;}
 return async endpoint=>{
  await acquire();
  try{
   return await new Promise((resolve,reject)=>{
    const child=invoke('gh',['api','-X','GET','repos/'+REPO+'/'+endpoint],{encoding:'buffer',timeout:30000,maxBuffer:8388608},(error,stdout)=>{
     if(error){reject(error);return;}
     try{resolve(JSON.parse(stdout.toString('utf8')));}catch(error){reject(error);}
    });
    child.stdin?.end();
   });
  }finally{release();}
 };
}
async function main(){
 const env=process.env,mode=process.argv[2];
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_WORKFLOW_REF!==REPO+'/'+SIGNER+'@refs/heads/main'||env.GITHUB_WORKFLOW_SHA!==env.GITHUB_SHA||!SHA.test(env.GITHUB_SHA??'')||env.GITHUB_JOB!==(mode==='observe'?'attest_source':'verify_build_ab')||!['observe','verify'].includes(mode))fail('HOST');
 const api=(args,max=8388608)=>execFileSync('gh',['api',...args],{encoding:null,timeout:30000,maxBuffer:max,stdio:['ignore','pipe','pipe']});
 const get=createProtectedAbGet(),download=async id=>api(['-X','GET','repos/'+REPO+'/actions/artifacts/'+id+'/zip'],41943041);
 const downloadSnapshot=async(id,size)=>{
  if(!positive(id))fail('ARTIFACT_ID');
  const raw=api(['-X','GET','repos/'+REPO+'/actions/artifacts/'+id+'/zip'],installerSnapshotMaxBuffer(size));
  if(!Buffer.isBuffer(raw)||raw.length!==size)fail('SNAPSHOT_ARTIFACT_SIZE');
  return raw;
 };
 const request=await resolveProtectedSourceRequest(env);if(!request.trigger)fail('PROMOTION');
 const report=await collectProtectedAB({request,signerSha:env.GITHUB_SHA,root:process.cwd(),get,download,downloadSnapshot});
 if(!same(request,await resolveProtectedSourceRequest(env)))fail('PROMOTION_DRIFT');
 if(mode==='observe'){
  if(report===null){await appendFile(env.GITHUB_OUTPUT,'available=false\n');return;}
  await writeFile(path.join(env.RUNNER_TEMP,'mid-protected-ab.json'),canonical(report),{flag:'wx',mode:0o600});await appendFile(env.GITHUB_OUTPUT,'available=true\n');return;
 }
 if(report===null)fail('NO_AB_RUN');
 const inventory=await get('actions/runs/'+env.GITHUB_RUN_ID+'/artifacts?per_page=100');
 if(inventory?.total_count>=100||inventory.artifacts?.length!==inventory.total_count)fail('SIGNER_ARTIFACT_LIST');
 const artifacts=inventory.artifacts.filter(a=>a.name==='mid-protected-ab-'+env.GITHUB_RUN_ID+'-'+env.GITHUB_RUN_ATTEMPT);
 if(artifacts.length!==1)fail('SIGNER_ARTIFACT');
 const dir=await mkdtemp(path.join(tmpdir(),'mid-ab-signature-'));
 try{
  const a=artifacts[0],meta={size:a.size_in_bytes,digest:a.digest};
  // The signed subject has its own single fixed ZIP member.
  const raw=await download(a.id);if(raw.length!==meta.size||'sha256:'+hash(raw)!==meta.digest||raw.length>8388608)fail('SIGNED_ARCHIVE');
  const code='import io,sys,zipfile\nwith zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read(8388609))) as z:\n i=z.infolist(); assert len(i)==1 and i[0].filename==i[0].orig_filename=="mid-protected-ab.json" and i[0].file_size<=4194304\n sys.stdout.buffer.write(z.read(i[0]))';
  const bytes=execFileSync('python3',['-I','-S','-c',code],{input:raw,timeout:3000,maxBuffer:4194305});
  if(bytes.toString('utf8')!==canonical(report))fail('INDEPENDENT_REPORT_DRIFT');
  const file=path.join(dir,'subject.json');await writeFile(file,bytes,{flag:'wx',mode:0o600});
  const verified=JSON.parse(execFileSync('gh',verificationArgs(file,env.GITHUB_SHA),{encoding:'utf8',timeout:60000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}));
  const signingRunId=Number(env.GITHUB_RUN_ID),signingAttempt=Number(env.GITHUB_RUN_ATTEMPT);
  verifyProtectedABSignature(bytes,verified,env.GITHUB_SHA,{signingRunId,signingAttempt});
  console.log(JSON.stringify({schema:'mid.protected-ab-signature-verification.v2',signingRunId,signingAttempt,
   sourceSha:env.GITHUB_SHA,subjectSha256:hash(bytes),signatureVerified:true,releaseAuthorized:false,reuseAuthorized:false}));
  console.log('Native full A/B, actual payload bytes, promoted chain and independent Sigstore verification passed; no production reuse enabled.');
 }finally{await rm(dir,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(/^MID_PROTECTED_AB_[A-Z_]+$/.test(e?.message??'')?e.message:'MID_PROTECTED_AB_UNVERIFIED');process.exitCode=1;});
