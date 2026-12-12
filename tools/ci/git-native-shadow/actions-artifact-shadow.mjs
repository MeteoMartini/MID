// Q3d diagnostic transport primitives. No network, signing or release authority.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const repo='MeteoMartini/MID', repoId=1305110795;
const sha=/^[a-f0-9]{40}$/, digest=/^[a-f0-9]{64}$/;
const pos=n=>Number.isSafeInteger(n)&&n>0;
const maxBytes=41943040;
const modes=['legacy-zip-v1','git-tree-v2'], kinds=['subject','payload'];
// REST step numbers include Set up job; native producers 149455853874 and
// 149522730403 establish this exact workflow layout. Drift must fail closed.
const uploadStepNumbers=Object.freeze({'legacy-zip-v1 subject':10,'legacy-zip-v1 payload':11,'git-tree-v2 subject':12,'git-tree-v2 payload':13});
const hash=b=>createHash('sha256').update(b).digest('hex');
const require=(ok,code)=>assert.ok(ok,'MID_DRAFT_ARTIFACT_'+code);
function stamp(s){
  require(typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(s),'TIME');
  const t=Date.parse(s);
  require(Number.isFinite(t)&&new Date(t).toISOString()===s.replace(/Z$/,s.includes('.')?'Z':'.000Z'),'TIME');
  return t;
}
function inventory(x,key){
  require(Number.isSafeInteger(x?.total_count)&&x.total_count>0&&x.total_count<100&&
    Array.isArray(x[key])&&x[key].length===x.total_count&&x[key].every(a=>pos(a?.id))&&
    new Set(x[key].map(a=>a.id)).size===x.total_count,'INVENTORY');
  return x[key];
}
// Names are deterministic; a different run, attempt or transport never aliases.
export function draftArtifactName(c,mode,kind){
  require(pos(c?.runId)&&pos(c?.attempt)&&c.attempt<=20&&modes.includes(mode)&&kinds.includes(kind),'IDENTITY');
  return 'mid-git-native-shadow-'+mode+'-'+kind+'-'+c.runId+'-'+c.attempt;
}
export function inspectDraftArtifactMetadata({context:c,mode,kind,receipt,run,attempt,jobs,artifacts,now}){
  require(c?.repository===repo&&c.repositoryId===repoId&&c.workflowId===370984997&&sha.test(c.apiHead??'')&&c.apiHead===c.candidateHead&&
    sha.test(c.candidateHead??'')&&sha.test(c.candidateBase??'')&&c.candidateHead!==c.candidateBase&&
    typeof c.headBranch==='string'&&/^(chatgpt|codex)\/v\d+\.\d+\.\d+\.\d+-git-native-release-shadow$/.test(c.headBranch)&&pos(c.pr),'CONTEXT');
  const name=draftArtifactName(c,mode,kind);
  for(const r of [run,attempt]){
    require(r?.id===c.runId&&r.run_attempt===c.attempt&&r.workflow_id===c.workflowId&&r.head_sha===c.apiHead&&
      r.head_branch===c.headBranch&&r.event==='pull_request'&&r.path==='.github/workflows/unit-coverage.yml'&&
      r.repository?.id===repoId&&r.repository.full_name===repo&&r.head_repository?.id===repoId&&r.head_repository.full_name===repo&&
      (r.status==='in_progress'&&r.conclusion===null||r.status==='completed'&&r.conclusion==='success'),'RUN');
    require(Array.isArray(r.pull_requests)&&r.pull_requests.length===1&&r.pull_requests[0]?.number===c.pr&&
      r.pull_requests[0].head?.sha===c.candidateHead&&r.pull_requests[0].head?.ref===c.headBranch&&r.pull_requests[0].head?.repo?.id===repoId&&
      r.pull_requests[0].base?.sha===c.candidateBase&&r.pull_requests[0].base?.ref==='main'&&r.pull_requests[0].base?.repo?.id===repoId,'PR');
  }
  const jl=inventory(jobs,'jobs');
  require(jl.every(j=>j.run_id===c.runId&&j.run_attempt===c.attempt&&j.head_sha===c.apiHead),'JOB_IDENTITY');
  const producer=jl.filter(j=>j.name==='MID Draft · gezielte Regressionen');
  require(producer.length===1&&producer[0].status==='completed'&&producer[0].conclusion==='success'&&Array.isArray(producer[0].steps),'PRODUCER');
  const expectedNumber=uploadStepNumbers[mode+' '+kind];
  const steps=producer[0].steps;
  const s=steps.filter(s=>s.name==='Git-native Shadow '+mode+' '+kind+' upload');
  require(s.length===1&&s[0].number===expectedNumber&&steps.filter(step=>step.number===expectedNumber).length===1&&
    s[0].status==='completed'&&s[0].conclusion==='success','UPLOAD_STEP');
  const start=stamp(s[0].started_at),end=stamp(s[0].completed_at);
  require(Number.isSafeInteger(now)&&start<=end&&now>=end,'CHRONOLOGY');
  const matches=inventory(artifacts,'artifacts').filter(a=>a.name===name);
  require(matches.length===1,'ARTIFACT_COUNT');
  const a=matches[0],w=a.workflow_run;
  require(receipt?.name===name&&receipt.id===a.id&&typeof receipt.digest==='string'&&digest.test(receipt.digest)&&
    a.digest==='sha256:'+receipt.digest&&a.expired===false&&pos(a.size_in_bytes)&&a.size_in_bytes<=maxBytes&&
    w?.id===c.runId&&w.repository_id===repoId&&w.head_repository_id===repoId&&w.head_sha===c.apiHead&&w.head_branch===c.headBranch,'ARTIFACT_IDENTITY');
  const created=stamp(a.created_at),expires=stamp(a.expires_at);
  require(created>=start&&created<end+1000&&created<=now&&expires>now,'ARTIFACT_CHRONOLOGY');
  return Object.freeze({schema:'mid.draft-artifact-transport-shadow.v1',state:'DIAGNOSTIC_ARTIFACT_METADATA_MATCH',diagnosticOnly:true,
    mode,kind,name,artifactId:a.id,runId:c.runId,attempt:c.attempt,apiHead:c.apiHead,candidateHead:c.candidateHead,
    candidateBase:c.candidateBase,pr:c.pr,workflowId:c.workflowId,headBranch:c.headBranch,producerJobId:producer[0].id,
    uploadStepNumber:s[0].number,uploadStartedAt:s[0].started_at,uploadCompletedAt:s[0].completed_at,archiveSha256:receipt.digest,archiveBytes:a.size_in_bytes,
    createdAt:a.created_at,expiresAt:a.expires_at,nativeArtifactTransfer:false,signatureVerified:false,
    releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,replayAuthorized:false});
}
export function inspectDraftArtifact(input){
  const metadata=inspectDraftArtifactMetadata(input), archive=input.archive;
  require(Buffer.isBuffer(archive)&&archive.length===metadata.archiveBytes&&hash(archive)===metadata.archiveSha256,'ARCHIVE_BYTES');
  return Object.freeze({...metadata,state:'DIAGNOSTIC_OUTER_ARCHIVE_MATCH'});
}
// Revalidate after download, compare immutable identity; a changing sibling job is irrelevant.
export function inspectDraftArtifactReadback(before,after){
  require(after?.now>=before?.now,'READBACK_TIME');
  const first=inspectDraftArtifact(before),last=inspectDraftArtifact(after);
  assert.deepEqual(first,last,'MID_DRAFT_ARTIFACT_READBACK_DRIFT');
  return last;
}
