#!/usr/bin/env node
// Ready requests the original full Source gate; it is never test/merge approval.
import {execFileSync,execFile} from 'node:child_process';
import {validateReleaseTarget} from './build-parity.mjs';
import {readSuccessorJobLog} from './successor-job-log.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolveProtectedSourceRequest,resolvePromotionSource} from './protected-source-attestation.mjs';
import {collectClosedPredecessor,selectUniqueCompletedInstaller} from './release-reservation-observation.mjs';
import {inspectInstallerJobObservation} from './release-chain-integrity.mjs';
import {collectPromotionABAssociation,proveABNotApplicable} from './protected-build-ab.mjs';
import {acquireAtomicClaim,githubClaimTransport,claimIdentity} from './cd-atomic-claim.mjs';
const REPO='MeteoMartini/MID',RID=1305110795,SHA=/^[a-f0-9]{40}$/;
const own=r=>r?.id===RID&&r.full_name===REPO;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const positive=n=>Number.isSafeInteger(n)&&n>0;
const fail=reason=>{throw Error('MID_SUCCESSOR_'+reason)};
const identity=p=>[p?.number,p?.node_id,p?.state,p?.draft,p?.head?.sha,p?.head?.ref,p?.head?.repo?.id,p?.head?.repo?.full_name,p?.base?.sha,p?.base?.ref,p?.base?.repo?.id,p?.base?.repo?.full_name,p?.commits,p?.changed_files,p?.labels?.map(l=>l.name).sort()];
const listIdentity=list=>JSON.stringify(list.map(identity).sort((a,b)=>a[0]-b[0]));
const noRelease={mergeAuthorized:false,releaseAuthorized:false,reuseAuthorized:false};
// Discovery never enrolls, refreshes or executes a Draft. A next-version target
// is evidence of pending preparation, not permission to request Ready.
export async function inspectUnenrolledSuccessors({rows,version,get}){
 const next=version.split('.').map(Number);next[3]++;
 if(!Number.isSafeInteger(next[3]))fail('INPUT');
 const candidates=[];
 const eligible=rows.filter(p=>p.draft&&own(p.head?.repo)&&own(p.base?.repo)&&p.base.ref==='main'&&/^(chatgpt|codex|claude)\//.test(p.head.ref));
 // Immutable target reads can overlap. A failed batch still drains all
 // outstanding GETs and never starts another batch; no partial discovery.
 for(let offset=0;offset<eligible.length;offset+=4){
  const results=await Promise.allSettled(eligible.slice(offset,offset+4).map(async p=>{
   let file;
   try{file=await get('contents/MID_RELEASE_TARGET.json?ref='+p.head.sha)}
   catch(e){if(e?.status===404)return null;throw e;}
   const target=successorJson(file,'MID_RELEASE_TARGET.json');
   if(target?.fromVersion!==version)return null;
   let targetVersion=null;try{targetVersion=validateReleaseTarget(target,{version})}catch{/* Incomplete targets remain explicit preparation, never Ready. */}
   const canonical=new RegExp('^(chatgpt|codex|claude)/v'+next.join('.').replaceAll('.','\\.')+'-[A-Za-z0-9._-]+$').test(p.head.ref);
   return {pr:p.number,headSha:p.head.sha,baseSha:p.base.sha,
    targetVersion:typeof target.toVersion==='string'&&/^0(?:\.\d+){3}$/.test(target.toVersion)?target.toVersion:null,
    blockers:['QUEUE_ENROLLMENT_REQUIRED',...(!canonical?['CANONICAL_BRANCH_REQUIRED']:[]),
     ...(targetVersion!==next.join('.')?['RELEASE_TARGET_REQUIRED']:[])]};
  }));
  for(const result of results){
   if(result.status==='rejected')throw result.reason;
   if(result.value!==null)candidates.push(result.value);
  }
 }
 return candidates.sort((a,b)=>a.pr-b.pr);
}
// Every byte comes from an immutable GitHub contents response, never candidate execution.
export function successorJson(file,path){
 if(file?.type!=='file'||file.path!==path||file.encoding!=='base64'||!SHA.test(file.sha??'')||!positive(file.size)||file.size>65536||typeof file.content!=='string')fail('CONTENT_UNVERIFIED');
 const encoded=file.content.replace(/\n/g,''),bytes=Buffer.from(encoded,'base64');
 if(bytes.toString('base64')!==encoded||bytes.length!==file.size||createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')!==file.sha)fail('CONTENT_UNVERIFIED');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
export function successorMissingTarget(error){
 // gh's native error response must confirm 404 in both channels. A timeout,
 // permission failure, malformed body or uncertain transport is never absence.
 try{return /\(HTTP 404\)/.test(String(error?.stderr??''))&&
  JSON.parse(String(error?.stdout??'')).status==='404'&&
  JSON.parse(String(error?.stdout??'')).message==='Not Found';}catch{return false;}
}
// A native skipped A/B verifier alone is never evidence of nonapplicability.
// Require the original protected producer's precise step outcomes AND a fresh
// independent proof of the promoted Source scope, using the existing observers.
async function recheckABAbsence({stableSha,version,get,jobs,names}){
 const required=(job,expected)=>{
  const steps=job?.steps;
  if(!Array.isArray(steps)||new Set(steps.map(s=>s?.name)).size!==steps.length||new Set(steps.map(s=>s?.number)).size!==steps.length)fail('RECHECK_AB_STEPS');
  let last=0;
  for(const [name,outcome] of expected){
   const s=steps.find(s=>s?.name===name);
   if(s?.status!=='completed'||s.conclusion!==outcome||!positive(s.number)||s.number<=last)fail('RECHECK_AB_STEPS');
   last=s.number;
  }
 };
 const producer=jobs.find(j=>j.name===names[0]),sourceVerifier=jobs.find(j=>j.name===names[1]),ab=jobs.find(j=>j.name===names[2]),controller=jobs.find(j=>j.name===names[3]);
 if(!Array.isArray(ab.steps)||ab.steps.length!==0)fail('RECHECK_AB_STEPS');
 required(producer,[['Read-only Run-, PR-, Job- und Stable-Provenienz prüfen','success'],['Nur die authentifiziert geprüfte Beobachtung signieren','success'],['Subject für späteren unabhängigen Sigstore-Beleg sichern','success'],['Vollständiges A/B und echte Produktbytes nach Promotion unabhängig prüfen','success'],['Nur unabhängig geprüften A/B-Produktionskettenbeleg signieren','skipped'],['Signiertes A/B-Subject für unabhängigen Verbraucher sichern','skipped']]);
 required(sourceVerifier,[['Originalsubject, Sigstore und frische GitHub-Source-Gates unabhängig prüfen','success']]);
 required(controller,[['Promotion erneut prüfen, Claim erwerben und einmalig Ready anfordern','success']]);
 const stable=await get('git/commits/'+stableSha),packageSha=stable?.parents?.[0]?.sha;
 if(stable?.sha!==stableSha||stable.parents?.length!==1||!SHA.test(packageSha??'')||packageSha===stableSha)fail('RECHECK_AB_LINEAGE');
 const installer=selectUniqueCompletedInstaller(await get('actions/runs?head_sha='+packageSha+'&per_page=100'),packageSha);
 if(!installer)fail('RECHECK_AB_LINEAGE');
 // The REST Installer record is an input for independent readback, not a
 // reconstruction of an authenticated webhook or a new trigger authorization.
 const request=await resolvePromotionSource({event:{repository:installer.repository,workflow_run:installer},signerSha:stableSha,version,get,closePredecessor:collectClosedPredecessor,inspectInstaller:inspectInstallerJobObservation});
 const association=await collectPromotionABAssociation({request,signerSha:stableSha,get});
 const initial=await get('actions/runs?head_sha='+request.sourceSha+'&per_page=100');
 if(await proveABNotApplicable({request,association,initial,get})!==true)fail('RECHECK_AB_NOT_PROVEN');
 return {request,association,sourceRunIds:initial.workflow_runs.map(r=>r.id).sort((a,b)=>a-b)};
}
// Read-only handoff to the EXISTING coordinator/Actions job-rerun operation.
// Only a proven original empty pass can be reconsidered, once, on unchanged
// promoted code. This is not a new Ready path, dispatcher or retry of a write.
export async function planSuccessorRecheck({stableSha,version,qualificationRunId,get,readLog}={}){
 if(!SHA.test(stableSha??'')||!positive(qualificationRunId)||typeof get!=='function'||typeof readLog!=='function')fail('RECHECK_INPUT');
 const root='actions/runs/'+qualificationRunId;
 const read=async()=>{
  const run=await get(root),page=await get(root+'/attempts/1/jobs?per_page=100');
  if(run?.id!==qualificationRunId||run.workflow_id!==402176162||run.run_attempt!==1||
   run.path!=='.github/workflows/attested-source-qualification.yml'||run.event!=='workflow_run'||
   run.head_branch!=='main'||run.head_sha!==stableSha||run.status!=='completed'||run.conclusion!=='success'||
   !own(run.repository)||!own(run.head_repository)||!Array.isArray(page?.jobs)||page.total_count!==4||page.jobs.length!==4)fail('RECHECK_ORIGIN');
  const names=['GitHub-Quellgates unabhängig prüfen und Beobachtung attestieren','Verifizierte Source-Signatur unabhängig gegenprüfen',
   'Signierte vollständige A/B-Abnahme unabhängig erneut prüfen','Exakten vorbereiteten Nachfolger einmalig zur Source-QA aktivieren'];
  if(new Set(page.jobs.map(j=>j.id)).size!==4||new Set(page.jobs.map(j=>j.name)).size!==4||page.jobs.some(j=>
   !positive(j.id)||!names.includes(j.name)||j.run_id!==qualificationRunId||j.run_attempt!==1||j.head_sha!==stableSha||j.status!=='completed'||(j.conclusion!=='success'&&!(j.name===names[2]&&j.conclusion==='skipped'))))fail('RECHECK_VERIFIERS');
  const job=page.jobs.find(j=>j.name===names[3]);
  const log=await readLog(job.id);
  if(typeof log!=='string'||log.length>4194304)fail('RECHECK_LOG');
  const records=log.split(/\r?\n/).flatMap(line=>{
   const m=/^(?:\d{4}-\d\d-\d\dT[0-9:.]+Z )?(\{"state":.*\})$/.exec(line);
   if(!m)return [];try{return [JSON.parse(m[1])]}catch{fail('RECHECK_LOG')}
  });
  const empty={state:'NO_QUEUED_SUCCESSOR',...noRelease,claimPolicyVerified:true},record=records[0];
  const waiting=record?.state==='SUCCESSOR_PREPARATION_REQUIRED'&&record.claimPolicyVerified===true&&
   Object.keys(record).sort().join(',')===['state','candidates','mergeAuthorized','releaseAuthorized','reuseAuthorized','claimPolicyVerified'].sort().join(',')&&
   Object.keys(noRelease).every(k=>record[k]===false)&&Array.isArray(record.candidates)&&record.candidates.length>0&&record.candidates.length<100&&
   record.candidates.every(c=>positive(c?.pr)&&SHA.test(c.headSha??'')&&SHA.test(c.baseSha??'')&&Array.isArray(c.blockers)&&c.blockers.includes('QUEUE_ENROLLMENT_REQUIRED'));
  if(records.length!==1||(!same(record,empty)&&!waiting))fail('RECHECK_NOT_EMPTY');
  const abEvidence=page.jobs.find(j=>j.name===names[2]).conclusion==='skipped'?await recheckABAbsence({stableSha,version,get,jobs:page.jobs,names}):null;
  return {run,jobId:page.jobs.find(j=>j.name===names[0]).id,emptyPassJobId:job.id,jobs:page.jobs,log,abEvidence};
 };
 const first=await read();
 const selected=await inspectReleaseSuccessor({stableSha,version,get});
 if(selected===null||selected.state==='SUCCESSOR_PREPARATION_REQUIRED')fail('RECHECK_NO_CANDIDATE');
 const claim=claimIdentity({kind:'successor-ready',pr:selected.pr,version:selected.version,epochSha:stableSha,baseSha:selected.baseSha,headSha:selected.headSha,round:0});
 const absent=async()=>{try{await get('git/ref/'+claim.ref.slice(5));}catch(e){if(e?.status===404)return;throw e;}fail('RECHECK_CLAIM_EXISTS');};
 await absent();
 if(!same(first,await read())||!same(selected,await inspectReleaseSuccessor({stableSha,version,get})))fail('RECHECK_DRIFT');
 await absent();
 return {state:'SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE',qualificationRunId,jobId:first.jobId,emptyPassJobId:first.emptyPassJobId,
  expectedAttempt:1,candidate:selected,claimRef:claim.ref,recheckAuthorized:false,...noRelease};
}
export async function inspectReleaseSuccessor({stableSha,version,get}={}){
 if(!SHA.test(stableSha??'')||!/^0(?:\.(?:0|[1-9]\d*)){3}$/.test(version??'')||!version.split('.').every(p=>Number.isSafeInteger(Number(p)))||typeof get!=='function')fail('INPUT');
 const refs=async()=>{
  const rows=await Promise.all(['main','mid-stable'].map(b=>get('branches/'+b)));
  if(rows.some((r,i)=>r?.name!==['main','mid-stable'][i]||r.protected!==true||r.commit?.sha!==stableSha))fail('REF_DRIFT');
 };
 const list=async()=>{
  const rows=await get('pulls?state=open&base=main&per_page=100&page=1');
  if(!Array.isArray(rows)||rows.length>=100||rows.some(p=>!positive(p?.number)||p.state!=='open'||typeof p.draft!=='boolean'||!SHA.test(p.head?.sha??'')||!Array.isArray(p.labels)||p.labels.some(l=>typeof l?.name!=='string'))||new Set(rows.map(p=>p.number)).size!==rows.length)fail('QUEUE_INCOMPLETE');
  return rows;
 };
 await refs();const first=await list();
 const queued=first.filter(p=>p.labels.some(l=>l.name==='mid-cd-successor'));
 if(queued.length===0){
  const candidates=await inspectUnenrolledSuccessors({rows:first,version,get});
  const last=await list();await refs();
  if(listIdentity(first)!==listIdentity(last))fail('QUEUE_DRIFT');
  if(candidates.length)return {state:'SUCCESSOR_PREPARATION_REQUIRED',candidates,...noRelease};
  return null;
 }
 if(queued.length!==1)fail('QUEUE_AMBIGUOUS');
 const selected=queued[0];
 if(!selected.draft)return null; // Existing Ready is never replayed.
 if(first.some(p=>!p.draft&&own(p.head?.repo)&&/^(chatgpt|codex|claude)\//.test(p.head?.ref??'')))fail('ACTIVE_SOURCE_PR');
 const p=await get('pulls/'+selected.number),head=p?.head?.sha;
 if(!Array.isArray(p?.labels)||p.labels.some(l=>typeof l?.name!=='string')||!same(identity(selected)[14],identity(p)[14])||p.labels.filter(l=>l.name==='mid-cd-successor').length!==1)fail('QUEUE_LABEL_DRIFT');
 if(!same(identity(selected).slice(0,12),identity(p).slice(0,12))||p.state!=='open'||p.draft!==true||p.merged!==false||!own(p.head?.repo)||!own(p.base?.repo)||p.base.ref!=='main'||p.base.sha!==stableSha||!SHA.test(head??'')||head===stableSha||typeof p.node_id!=='string'||!/^PR_[A-Za-z0-9_-]{1,200}$/.test(p.node_id)||!positive(p.commits)||p.commits>=100||!positive(p.changed_files)||p.changed_files>=300)fail('CANDIDATE_IDENTITY');
 const target=successorJson(await get('contents/MID_RELEASE_TARGET.json?ref='+head),'MID_RELEASE_TARGET.json');
 let targetVersion;try{targetVersion=validateReleaseTarget(target,{version})}catch{fail('TARGET_UNVERIFIED')}
 const next=version.split('.').map(Number);next[3]++;
 if(!Number.isSafeInteger(next[3])||targetVersion!==next.join('.')||!new RegExp('^(chatgpt|codex|claude)/v'+target.toVersion.replaceAll('.','\\.')+'-[A-Za-z0-9._-]+$').test(p.head.ref))fail('TARGET_UNVERIFIED');
 const comparison=await get('compare/'+stableSha+'...'+head+'?per_page=100&page=1');
 if(comparison?.status!=='ahead'||comparison.base_commit?.sha!==stableSha||comparison.merge_base_commit?.sha!==stableSha||comparison.behind_by!==0||comparison.ahead_by!==p.commits||comparison.total_commits!==p.commits||!Array.isArray(comparison.commits)||comparison.commits.length!==p.commits||comparison.commits.at(-1)?.sha!==head||comparison.commits.some(c=>!SHA.test(c?.sha??''))||new Set(comparison.commits.map(c=>c.sha)).size!==p.commits||!Array.isArray(comparison.files)||comparison.files.length!==p.changed_files)fail('ANCESTRY_UNVERIFIED');
 const final=await get('pulls/'+p.number),last=await list();await refs();
 if(!same(identity(p),identity(final))||listIdentity(first)!==listIdentity(last))fail('QUEUE_DRIFT');
 return {pr:p.number,nodeId:p.node_id,headSha:head,baseSha:stableSha,branch:p.head.ref,version:target.toVersion,queueFingerprint:listIdentity(last)};
}
// Each adapter has one concrete responsibility; the production CLI below binds
// them to the existing protected promotion resolver, App and GitHub endpoints.
export async function activateReleaseSuccessor({inspect,claim,markReady,readback}={}){
 if([inspect,claim,markReady,readback].some(f=>typeof f!=='function'))fail('ADAPTER');
 const selected=await inspect();if(selected===null)return {state:'NO_QUEUED_SUCCESSOR',...noRelease};
 if(selected.state==='SUCCESSOR_PREPARATION_REQUIRED')return selected;
 const reservation=await claim(selected);
 if(reservation?.acquired!==true)fail('CLAIM_NOT_ACQUIRED');
 if(!same(selected,await inspect()))fail('PRE_READY_DRIFT');
 // Exactly one request, including on an ambiguous/failed outcome. No retry,
 // rollback, thread closure, PR edit, code write, merge or installer dispatch.
 const mutation=await markReady(selected);
 if(mutation?.id!==selected.nodeId||mutation.isDraft!==false||mutation.headRefOid!==selected.headSha)fail('READY_OUTCOME_UNVERIFIED');
 const final=await readback(selected);
 if(final?.number!==selected.pr||final.draft!==false||final.state!=='open'||final.head?.sha!==selected.headSha||final.base?.sha!==selected.baseSha||final.base?.ref!=='main'||final.head?.ref!==selected.branch||!own(final.head?.repo)||!own(final.base?.repo))fail('READY_READBACK_DRIFT');
 return {state:'SUCCESSOR_READY_SOURCE_GATES_REQUIRED',pr:selected.pr,headSha:selected.headSha,baseSha:selected.baseSha,version:selected.version,...noRelease};
}
// Production controller GET-only transport. Preserve exact repository, auth
// environment, timeout, buffer limit and double-channel target-absence proof.
// Mutation, claim transport and protected origin resolution remain separate.
export function createSuccessorReadGet(env,invoke=execFile){
 return path=>new Promise((resolve,reject)=>{
  const child=invoke('gh',['api','--method','GET','repos/'+REPO+'/'+path],
   {env,encoding:'utf8',timeout:20000,maxBuffer:4194304},(error,stdout,stderr)=>{
    if(error){
     if(/^contents\/MID_RELEASE_TARGET\.json\?ref=[a-f0-9]{40}$/.test(path)&&successorMissingTarget({stdout,stderr}))
      reject(Object.assign(Error('MID_SUCCESSOR_TARGET_ABSENT'),{status:404}));
     else reject(error);
     return;
    }
    try{resolve(JSON.parse(stdout))}catch(e){reject(e);}
   });
  child.stdin?.end();
 });
}
export async function runSuccessorActivation(env=process.env,invoke=execFileSync,load=readFileSync,readInvoke=execFile){
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_JOB!=='activate_successor'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/attested-source-qualification.yml@refs/heads/main'||!SHA.test(env.GITHUB_SHA??'')||env.GITHUB_WORKFLOW_SHA!==env.GITHUB_SHA||!positive(Number(env.GITHUB_RUN_ID))||!positive(Number(env.GITHUB_RUN_ATTEMPT))||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12)fail('HOST_UNVERIFIED');
 if(invoke('git',['rev-parse','HEAD'],{encoding:'utf8',timeout:10000}).trim()!==env.GITHUB_SHA)fail('CHECKOUT_DRIFT');
 const api=args=>JSON.parse(invoke('gh',['api',...args],{env,encoding:'utf8',timeout:20000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}));
 const get=createSuccessorReadGet(env,readInvoke);
 const version=JSON.parse(load('package.json','utf8')).version;
 const transport=githubClaimTransport({token:env.GH_TOKEN,baseSha:env.GITHUB_SHA});
 const inspect=async()=>{
  const origin=await resolveProtectedSourceRequest(env,invoke,load);
  if(origin.trigger?.stableSha!==env.GITHUB_SHA)fail('PROMOTION_UNVERIFIED');
  // Verify actual App visibility even when no successor is enrolled. This is
  // a read-only native compatibility probe, never a synthetic claim/write.
  await transport.verifyPolicy();
  return inspectReleaseSuccessor({stableSha:env.GITHUB_SHA,version,get});
 };
 const result=await activateReleaseSuccessor({inspect,
  claim:s=>acquireAtomicClaim({scope:{kind:'successor-ready',pr:s.pr,version:s.version,epochSha:env.GITHUB_SHA,baseSha:s.baseSha,headSha:s.headSha,round:0},owner:'successor:'+env.GITHUB_RUN_ID+':'+env.GITHUB_RUN_ATTEMPT,...transport}),
  markReady:async s=>{
   const r=api(['graphql','-f','query=mutation($id:ID!){markPullRequestReadyForReview(input:{pullRequestId:$id}){pullRequest{id isDraft headRefOid}}}','-f','id='+s.nodeId]);
   if(r.errors?.length)fail('READY_OUTCOME_UNVERIFIED');return r.data?.markPullRequestReadyForReview?.pullRequest;
  },readback:s=>get('pulls/'+s.pr)});
 return {...result,claimPolicyVerified:true};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  if(process.argv[2]==='--plan-recheck'){
   const [id,stableSha,version,...extra]=process.argv.slice(3);
   if(!/^[1-9][0-9]{0,14}$/.test(id??'')||extra.length)fail('RECHECK_INPUT');
   const gh=args=>execFileSync('gh',args,{encoding:'utf8',timeout:20000,maxBuffer:8388608,stdio:['ignore','pipe','pipe']});
   const get=async path=>{
    try{return JSON.parse(gh(['api','--method','GET','repos/'+REPO+'/'+path]));}
    catch(e){if(successorMissingTarget(e))throw Object.assign(Error('MID_SUCCESSOR_NATIVE_ABSENCE'),{status:404});throw e;}
   };
   console.log(JSON.stringify(await planSuccessorRecheck({stableSha,version,qualificationRunId:Number(id),get,
    readLog:async jobId=>readSuccessorJobLog(jobId)})));
  }else{
   if(process.argv.length!==2)fail('INPUT');
   console.log(JSON.stringify(await runSuccessorActivation()));
  }
 }
 catch(e){
  console.error(/^MID_SUCCESSOR_[A-Z_]{1,80}$/.test(e?.message??'')?e.message:'MID_SUCCESSOR_UNVERIFIED');process.exitCode=1;
 }
}
