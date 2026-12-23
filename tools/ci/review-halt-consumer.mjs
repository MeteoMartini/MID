// Read-only consumer of a real, attempt-bound bot artifact. Never a mitigation permit.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {runMidReviewGuard} from './mid-review-premerge-guard.mjs';
import {collectReviewBudget} from './review-mitigation-budget.mjs';
import {inspectRunAttemptClock,canonicalRunTime} from './run-attempt-clock.mjs';

const REPO='MeteoMartini/MID', RID=1305110795, SHA=/^[a-f0-9]{40}$/, HASH=/^[a-f0-9]{64}$/, BRANCH=/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/;
const LIMIT=65536, RECEIPT_LIMIT=8192;
const positive=x=>Number.isSafeInteger(x)&&x>0, uint=x=>Number.isSafeInteger(x)&&x>=0;
const sameRepo=x=>x?.id===RID&&x.full_name===REPO;
const keys=(x,expected)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===[...expected].sort().join('|');
const flags={signatureVerified:false,appIdentityVerified:false,nativeLockVerified:false,mitigationAuthorized:false,externalCallsAuthorized:false,writeAuthorized:false,mergeAuthorized:false,releaseAuthorized:false};
const hold=reason=>({schema:'mid.review-halt-consumer.v1',state:'HOLD',reason,...flags});
const timestamp=canonicalRunTime;
const runIdentity=(x,role)=>positive(x?.id)&&positive(x.run_attempt)&&SHA.test(x.head_sha??'')&&sameRepo(x.repository)&&sameRepo(x.head_repository)&&positive(x.actor?.id)&&positive(x.triggering_actor?.id)&&timestamp(x.created_at)&&timestamp(x.updated_at)&&Date.parse(x.created_at)<=Date.parse(x.updated_at)&&x.status==='completed'&&(role==='source'?x.workflow_id===358449552&&x.path==='.github/workflows/chatgpt-pr-gate.yml'&&x.event==='pull_request'&&x.conclusion==='success'&&BRANCH.test(x.head_branch??''):x.workflow_id===358777143&&x.path==='.github/workflows/agent-source-release.yml'&&x.event==='workflow_run'&&x.conclusion==='failure'&&x.head_branch==='main');
// Immutable identity is shared; each endpoint's clock and fingerprint remain separate.
const commonRunFields=x=>[x.id,x.run_attempt,x.workflow_id,x.path,x.event,x.status,x.conclusion,x.head_sha,x.head_branch,x.repository.id,x.head_repository.id,x.actor.id,x.triggering_actor.id,x.run_started_at,x.check_suite_id,x.name,x.pull_requests];
const fingerprint=x=>JSON.stringify([...commonRunFields(x),x.created_at,x.updated_at]);
const exactAttempt=(run,attempt,role)=>runIdentity(run,role)&&runIdentity(attempt,role)&&JSON.stringify(commonRunFields(run))===JSON.stringify(commonRunFields(attempt))&&inspectRunAttemptClock(run,attempt)!==null;
const page=(p,k)=>uint(p?.total_count)&&p.total_count<100&&Array.isArray(p[k])&&p[k].length===p.total_count;
const stepsExpected=[
 ['MID Release Bot Token erzeugen','success'],
 ['Geprüften PR robust identifizieren','success'],
 ['SHA-gebundenen Reviewguard des ausgeführten Workflows laden','success'],
 ['Node.js 22 für Review-Readback','success'],
 ['Geprüften Agent-PR automatisch zusammenführen','failure'],
 ['Release-App und exakten Repository-Scope lesend verifizieren','success'],
 ['Strukturierte Review-Halt-Quittung archivieren','success'],
 ['Zusammengeführten main-Stand laden','skipped'],
 ['Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen','skipped'],
 ['Bewährten MID-Installer explizit starten','skipped']
];
const faninStepsExpected=[
 ['SHA-gebundenen Reviewguard des ausgeführten Workflows laden','success'],
 ['Node.js 22 für Review-Readback','success'],
 ['Source und A/B vor jeder Schreibberechtigung zusammenführen','success'],
 ...stepsExpected.filter(([name])=>!['SHA-gebundenen Reviewguard des ausgeführten Workflows laden','Node.js 22 für Review-Readback'].includes(name))
];
export function inspectReviewHaltMetadata({source,sourceAttempt,bot,botAttempt,jobs,artifacts,pr,main,stable}={}){
 if(!exactAttempt(source,sourceAttempt,'source')||!exactAttempt(bot,botAttempt,'bot')||source.id===bot.id||source.actor.id!==bot.actor.id||source.triggering_actor.id!==bot.triggering_actor.id||Date.parse(inspectRunAttemptClock(source,sourceAttempt).completionBound)>Date.parse(bot.created_at))return hold('RUN_IDENTITY_UNVERIFIED');
 const head=source.head_sha,base=bot.head_sha,branch=source.head_branch,link=source.pull_requests?.[0];
 if(!Array.isArray(source.pull_requests)||source.pull_requests.length!==1||!positive(link?.number)||link.head?.sha!==head||link.head?.ref!==branch||link.head?.repo?.id!==RID||link.base?.sha!==base||link.base?.ref!=='main'||link.base?.repo?.id!==RID||head===base||pr?.number!==link.number||pr.state!=='open'||pr.draft!==false||pr.head?.sha!==head||pr.head?.ref!==branch||!sameRepo(pr.head?.repo)||pr.base?.sha!==base||pr.base?.ref!=='main'||!sameRepo(pr.base?.repo)||main?.protected!==true||stable?.protected!==true||main.commit?.sha!==base||stable.commit?.sha!==base)return hold('LIVE_PR_OR_REF_DRIFT');
 if(!page(artifacts,'artifacts'))return hold('ARTIFACT_INVENTORY_UNVERIFIED');
 const ids=new Set(),names=new Set(),want='mid-review-halt-'+bot.id+'-'+bot.run_attempt;
 for(const a of artifacts.artifacts){
  if(!positive(a?.id)||typeof a.name!=='string'||ids.has(a.id)||names.has(a.name)||a.workflow_run?.id!==bot.id||a.workflow_run?.repository_id!==RID||a.workflow_run?.head_repository_id!==RID||a.workflow_run?.head_sha!==base||a.workflow_run?.head_branch!=='main')return hold('ARTIFACT_INVENTORY_UNVERIFIED');
  ids.add(a.id);names.add(a.name);
 }
 const a=artifacts.artifacts.find(x=>x.name===want);
 if(!a)return hold('MISSING_HALT_ARTIFACT');
 if(a.expired!==false||!positive(a.size_in_bytes)||a.size_in_bytes>LIMIT||!/^sha256:[a-f0-9]{64}$/.test(a.digest??'')||!timestamp(a.created_at)||!timestamp(a.updated_at)||Date.parse(a.created_at)<Date.parse(bot.run_started_at)||Date.parse(a.updated_at)<Date.parse(a.created_at)||Date.parse(a.updated_at)>Math.min(Date.parse(bot.updated_at),Date.parse(botAttempt.updated_at)))return hold('ARTIFACT_METADATA_UNVERIFIED');
 if(!page(jobs,'jobs')||jobs.total_count!==1)return hold('BOT_JOB_INVENTORY_UNVERIFIED');
 const j=jobs.jobs[0];
 if(!positive(j?.id)||j.run_id!==bot.id||j.run_attempt!==bot.run_attempt||j.head_sha!==base||j.workflow_name!==bot.name||j.name!=='PR mergen, Release-ZIP erzeugen und Installer starten'||j.status!=='completed'||j.conclusion!=='failure'||!Array.isArray(j.steps))return hold('BOT_JOB_IDENTITY_UNVERIFIED');
 const steps=new Map(),numbers=new Set();
 for(const x of j.steps){if(typeof x?.name!=='string'||steps.has(x.name)||!positive(x.number)||numbers.has(x.number)||x.status!=='completed')return hold('BOT_STEP_INVENTORY_UNVERIFIED');steps.set(x.name,x);numbers.add(x.number);}
 let last=0;
 const profile=steps.has('Source und A/B vor jeder Schreibberechtigung zusammenführen')?faninStepsExpected:stepsExpected;
 for(const [name,conclusion] of profile){const x=steps.get(name);if(x?.conclusion!==conclusion||x.number<=last)return hold('BOT_STEP_OUTCOME_UNVERIFIED');last=x.number;}
 return {schema:'mid.review-halt-consumer.v1',state:'HALT_ARTIFACT_METADATA_OBSERVED',pr:link.number,headSha:head,baseSha:base,branch,sourceRunId:source.id,sourceAttempt:source.run_attempt,botRunId:bot.id,botAttempt:bot.run_attempt,botJobId:j.id,workflowSha:base,actorId:bot.actor.id,triggeringActorId:bot.triggering_actor.id,artifactId:a.id,artifactName:a.name,artifactBytes:a.size_in_bytes,artifactDigest:a.digest,sourceUpdatedAt:source.updated_at,botUpdatedAt:bot.updated_at,artifactUpdatedAt:a.updated_at,...flags};
}
// No archive extraction; bounded single ordinary member, CRC checked by stdlib.
const readZip=[
 'import io,stat,sys,zipfile',
 'raw=sys.stdin.buffer.read(65537)',
 'assert 0<len(raw)<=65536',
 'with zipfile.ZipFile(io.BytesIO(raw)) as z:',
 ' infos=z.infolist()',
 ' assert len(infos)==1',
 ' i=infos[0]',
 ' assert i.filename==i.orig_filename=="receipt.json" and not i.is_dir()',
 ' assert not (i.flag_bits & 1) and stat.S_IFMT(i.external_attr >> 16) in (0,stat.S_IFREG)',
 ' assert i.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED) and 0<i.file_size<=8192',
 ' with z.open(i) as f: data=f.read(8193)',
 ' assert len(data)==i.file_size and len(data)<=8192',
 ' sys.stdout.buffer.write(data)'
].join('\n');
const receiptKeys=['schema','repository','repositoryId','pr','headSha','baseSha','branch','sourceRunId','sourceAttempt','botRunId','botAttempt','workflowSha','jobKey','reason','openThreads','resolvedThreads','activeChangeRequests','reviewInventorySha256','signatureVerified','mitigationAuthorized','externalCallsAuthorized','writeAuthorized','mergeAuthorized','releaseAuthorized'];
export function verifyReviewHaltArchive(metadata,archive){
 if(metadata?.state!=='HALT_ARTIFACT_METADATA_OBSERVED'||!Buffer.isBuffer(archive)||archive.length<1||archive.length>LIMIT||archive.length!==metadata.artifactBytes||'sha256:'+createHash('sha256').update(archive).digest('hex')!==metadata.artifactDigest)return null;
 try{
  const raw=execFileSync('python3',['-I','-c',readZip],{input:archive,timeout:3000,maxBuffer:RECEIPT_LIMIT+1,stdio:['pipe','pipe','pipe']});
  if(!raw.length||raw.length>RECEIPT_LIMIT)return null;
  const r=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
  if(!keys(r,receiptKeys)||!raw.equals(Buffer.from(JSON.stringify(r)+'\n'))||r.schema!=='mid.review-halt-receipt.v1'||r.repository!==REPO||r.repositoryId!==RID||r.jobKey!=='merge_package_dispatch'||!['MID_REVIEW_OPEN_THREAD','MID_REVIEW_CHANGES_REQUESTED'].includes(r.reason)||!uint(r.openThreads)||!uint(r.resolvedThreads)||!uint(r.activeChangeRequests)||!HASH.test(r.reviewInventorySha256??'')||receiptKeys.filter(k=>k.endsWith('Authorized')||k==='signatureVerified').some(k=>r[k]!==false))return null;
  if(r.reason==='MID_REVIEW_OPEN_THREAD'?r.openThreads===0:r.openThreads!==0||r.activeChangeRequests===0)return null;
  for(const k of ['pr','headSha','baseSha','branch','sourceRunId','sourceAttempt','botRunId','botAttempt','workflowSha'])if(r[k]!==metadata[k])return null;
  return r;
 }catch{return null;}
}
export async function collectReviewHaltEvidence({sourceRunId,botRunId,get,download,freshGuard}={}){
 if(!positive(sourceRunId)||!positive(botRunId)||sourceRunId===botRunId||[get,download,freshGuard].some(f=>typeof f!=='function'))return hold('BAD_INPUT');
 const snapshot=async()=>{
  const [source,bot]=await Promise.all([get('actions/runs/'+sourceRunId),get('actions/runs/'+botRunId)]);
  if(source?.id!==sourceRunId||bot?.id!==botRunId||!positive(source.run_attempt)||!positive(bot.run_attempt)||!positive(source.pull_requests?.[0]?.number))return hold('RUN_IDENTITY_UNVERIFIED');
  const src='actions/runs/'+sourceRunId+'/attempts/'+source.run_attempt,b='actions/runs/'+botRunId+'/attempts/'+bot.run_attempt;
  const [sourceAttempt,botAttempt,jobs,artifacts,pr,main,stable]=await Promise.all([src,b,b+'/jobs?per_page=100','actions/runs/'+botRunId+'/artifacts?per_page=100','pulls/'+source.pull_requests[0].number,'branches/main','branches/mid-stable'].map(get));
  const metadata=inspectReviewHaltMetadata({source,sourceAttempt,bot,botAttempt,jobs,artifacts,pr,main,stable});
  if(metadata.state!=='HALT_ARTIFACT_METADATA_OBSERVED')return metadata;
  // Capture endpoint-specific fingerprints privately; never expand receipt schema.
  return {metadata,runFingerprints:[source,sourceAttempt,bot,botAttempt].map(fingerprint)};
 };
 try{
  const firstSnapshot=await snapshot();if(!firstSnapshot.metadata)return firstSnapshot;
  const first=firstSnapshot.metadata;
  const receipt=verifyReviewHaltArchive(first,await download(first.artifactId));if(!receipt)return hold('ARTIFACT_BYTES_OR_RECEIPT_UNVERIFIED');
  const guard=await freshGuard(first);
  if(guard?.ok!==false||guard.mergeAuthorized!==false||guard.releaseAuthorized!==false||guard.observedMainSha!==first.baseSha||guard.observedStableSha!==first.baseSha||['reason','openThreads','resolvedThreads','activeChangeRequests','reviewInventorySha256'].some(k=>guard[k]!==receipt[k]))return hold('FRESH_REVIEW_INVENTORY_DRIFT');
  const last=await snapshot();if(JSON.stringify(firstSnapshot)!==JSON.stringify(last))return hold('FINAL_READBACK_DRIFT');
  return {...first,state:'REVIEW_HALT_EVIDENCE_MATCHED',reason:receipt.reason,openThreads:receipt.openThreads,resolvedThreads:receipt.resolvedThreads,activeChangeRequests:receipt.activeChangeRequests,reviewInventorySha256:receipt.reviewInventorySha256,archiveDigestVerified:true,...flags};
 }catch{return hold('EVIDENCE_UNAVAILABLE');}
}
// Compose the existing native evidence collectors, never their caller-supplied summaries.
// The history is read before the halt consumer's final live review/PR/ref checks.
// This is an unsigned observation, not an atomic reservation or an execution decision.
export async function collectReviewMitigationEvidence({number,sourceRunId,botRunId,get,download,freshGuard,readVersion,readTarget,checkpoint=null}={}){
 const noAuthority={...flags,checkpointAuthenticated:false,budgetReserved:false};
 const result=(state,reason,extra={})=>({schema:'mid.review-mitigation-evidence.v1',state,reason,...extra,...noAuthority});
 if(!positive(number)||!positive(sourceRunId)||!positive(botRunId)||sourceRunId===botRunId||
    [get,download,freshGuard,readVersion,readTarget].some(f=>typeof f!=='function'))return result('HOLD','BAD_INPUT');
 try{
  const budget=await collectReviewBudget({number,get,readVersion,readTarget,checkpoint});
  if(budget.state!=='BUDGET_HISTORY_OBSERVED'||budget.checkpointAuthenticated!==false||budget.budgetReserved!==false||budget.mitigationAuthorized!==false||budget.externalCallsAuthorized!==false||budget.writeAuthorized!==false||budget.releaseAuthorized!==false||!uint(budget.observedRounds)||!positive(budget.remainingObserved)||budget.observedRounds+budget.remainingObserved!==4)return result('HOLD','REVIEW_BUDGET_NOT_AVAILABLE',{budgetReason:budget.reason});
  const evidence=await collectReviewHaltEvidence({sourceRunId,botRunId,get,download,freshGuard});
  if(evidence.state!=='REVIEW_HALT_EVIDENCE_MATCHED'||evidence.archiveDigestVerified!==true||Object.keys(flags).some(k=>evidence[k]!==false))return result('HOLD','REVIEW_HALT_NOT_MATCHED',{haltReason:evidence.reason});
  if(evidence.pr!==number||budget.pr!==number||evidence.headSha!==budget.head||evidence.baseSha!==budget.base||evidence.branch!==budget.branch||evidence.sourceRunId!==sourceRunId||evidence.botRunId!==botRunId)return result('HOLD','HALT_BUDGET_SCOPE_DRIFT');
  if(evidence.activeChangeRequests!==0)return result('HOLD','FORMAL_CHANGE_REQUEST_REQUIRES_DISPOSITION');
  if(evidence.reason!=='MID_REVIEW_OPEN_THREAD'||!positive(evidence.openThreads))return result('HOLD','NO_QUALIFIED_OPEN_THREADS');
  return result('REVIEW_MITIGATION_EVIDENCE_MATCHED_NO_AUTHORITY','AWAIT_AUTHENTICATED_RESERVATION_AND_INTAKE',{
   pr:number,headSha:evidence.headSha,baseSha:evidence.baseSha,branch:evidence.branch,version:budget.version,
   sourceRunId,sourceAttempt:evidence.sourceAttempt,botRunId,botAttempt:evidence.botAttempt,artifactId:evidence.artifactId,
   artifactDigest:evidence.artifactDigest,reviewInventorySha256:evidence.reviewInventorySha256,
   openThreads:evidence.openThreads,observedRounds:budget.observedRounds,remainingObserved:budget.remainingObserved
  });
 }catch{return result('HOLD','EVIDENCE_UNAVAILABLE');}
}
// Callable only from a protected, trusted main-workflow checkout. No event/trigger added.
async function main(){
 const [sourceId,botId,...extra]=process.argv.slice(2),env=process.env;
 if(extra.length||!/^[1-9]\d*$/.test(sourceId??'')||!/^[1-9]\d*$/.test(botId??'')||env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_REF!=='refs/heads/main'||!SHA.test(env.GITHUB_WORKFLOW_SHA??'')||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',timeout:2000,stdio:['ignore','pipe','ignore']}).trim()!==env.GITHUB_WORKFLOW_SHA)return hold('TRUSTED_CONSUMER_HOST_UNVERIFIED');
 const api=(p,limit)=>execFileSync('gh',['api','--method','GET','repos/'+REPO+'/'+p],{timeout:20000,maxBuffer:limit,stdio:['ignore','pipe','pipe']});
 return collectReviewHaltEvidence({sourceRunId:Number(sourceId),botRunId:Number(botId),get:async p=>JSON.parse(api(p,10*1024*1024).toString('utf8')),download:async id=>api('actions/artifacts/'+id+'/zip',LIMIT),freshGuard:async m=>runMidReviewGuard({...env,PR_NUMBER:String(m.pr),EXPECTED_HEAD_SHA:m.headSha,EXPECTED_BRANCH:m.branch,EXPECTED_SOURCE_BASE_SHA:m.baseSha})});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(JSON.stringify(await main(),null,2));}catch{console.log(JSON.stringify(hold('EVIDENCE_UNAVAILABLE'),null,2));}
}
