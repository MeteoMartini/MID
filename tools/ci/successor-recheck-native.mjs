// Native, read-only host for the existing Stable successor recheck planner.
// No enrollment, retry, Ready, claim, release, or reuse authority.
import {isNextMidVersion} from './mid-release-version-proposal.mjs';
import {execFileSync} from 'node:child_process';
import {successorMissingTarget} from './activate-release-successor.mjs';
import {readSuccessorJobLog} from './successor-job-log.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const REPO='MeteoMartini/MID', RID=1305110795, OWNER_ID=75040651, OWNER='MeteoMartini', WORKFLOW='.github/workflows/release-timing-audit.yml';
const QUAL='.github/workflows/attested-source-qualification.yml', QID=402176162;
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const pos=x=>Number.isSafeInteger(x)&&x>0;
const own=r=>r?.id===RID&&r.full_name===REPO;
const deny={recheckAuthorized:false,readyAuthorized:false,writeAuthorized:false,mergeAuthorized:false,releaseAuthorized:false,reuseAuthorized:false};
const fail=s=>{throw Error('MID_NATIVE_RECHECK_'+s)};
const hold=reason=>({state:'SUCCESSOR_NATIVE_RECHECK_HOLD',reason,...deny});
const blobHash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
export function selectQualification(inventory,stableSha){
 const runs=inventory?.workflow_runs;
 if(!sha(stableSha)||!Array.isArray(runs)||!Number.isSafeInteger(inventory.total_count)||inventory.total_count<0||inventory.total_count>=100||runs.length!==inventory.total_count||new Set(runs.map(r=>r?.id)).size!==runs.length||runs.some(r=>!pos(r?.id)||r.head_sha!==stableSha))fail('INVENTORY');
 const related=runs.filter(r=>r.workflow_id===QID||r.path===QUAL);
 if(related.some(r=>r.workflow_id!==QID||r.path!==QUAL||r.head_branch!=='main'||!own(r.repository)||!own(r.head_repository)||!pos(r.run_attempt)||!['workflow_run','workflow_dispatch'].includes(r.event)))fail('ORIGIN');
 const original=related.filter(r=>r.event==='workflow_run'&&!(r.status==='completed'&&r.conclusion==='skipped'));
 if(original.length>1)return hold('AMBIGUOUS_ORIGINAL');
 if(!original.length)return hold('ORIGINAL_NOT_TERMINAL');
 const r=original[0];
 if(r.run_attempt!==1)return hold('ALREADY_RECHECKED');
 if(['queued','in_progress','requested','waiting','pending'].includes(r.status)&&r.conclusion===null)return hold('ORIGINAL_NOT_TERMINAL');
 if(r.status!=='completed'||r.conclusion!=='success')return hold('ORIGINAL_NOT_SUCCESSFUL');
 return {state:'ORIGINAL_SUCCESS_OBSERVED',qualificationRunId:r.id,...deny};
}
function verifyWorkflowBlob(file,expected){
 if(file?.type!=='file'||file.path!==WORKFLOW||file.encoding!=='base64'||file.sha!==expected||!pos(file.size)||file.size>65536||typeof file.content!=='string')fail('WORKFLOW_BLOB');
 const b64=file.content.replace(/\n/g,''),bytes=Buffer.from(b64,'base64');
 if(bytes.toString('base64')!==b64||bytes.length!==file.size||blobHash(bytes)!==expected)fail('WORKFLOW_BLOB');
}
export async function verifyNativeHost({env,event,stableSha,workflowBytes,get}){
 if(env?.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||!own(event?.repository)||!sha(stableSha)||!sha(env.GITHUB_SHA)||!sha(env.GITHUB_WORKFLOW_SHA)||!Buffer.isBuffer(workflowBytes)||!pos(Number(env.GITHUB_RUN_ID))||!pos(Number(env.GITHUB_RUN_ATTEMPT)))fail('HOST');
 const [main,stable]=await Promise.all(['branches/main','branches/mid-stable'].map(get));
 if([main,stable].some((r,i)=>r?.name!==['main','mid-stable'][i]||r.protected!==true||r.commit?.sha!==stableSha))fail('REF_DRIFT');
 if(env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_SHA!==stableSha||env.GITHUB_WORKFLOW_SHA!==stableSha)fail('PROTECTED_BASE');
 if(env.GITHUB_WORKFLOW_REF!==REPO+'/'+WORKFLOW+'@refs/heads/main')fail('WORKFLOW_REF');
 let candidate=null;
 if(env.GITHUB_EVENT_NAME==='workflow_dispatch'){
  if(![true,'true'].includes(event.inputs?.successor_recheck))fail('DISPATCH');
 }else if(env.GITHUB_EVENT_NAME==='issue_comment'){
  const c=event.comment,i=event.issue,marker=typeof c?.body==='string'?/^MID_NATIVE_SUCCESSOR_RECHECK ([a-f0-9]{40})$/.exec(c.body):null;
  const owner=u=>u?.id===OWNER_ID&&u.login===OWNER;
  if(event.action!=='created'||env.GITHUB_ACTOR!==OWNER||env.GITHUB_ACTOR_ID!==String(OWNER_ID)||!owner(event.sender)||!owner(c?.user)||c?.author_association!=='OWNER'||!pos(c?.id)||!pos(i?.number)||!i.pull_request||i.state!=='open'||!marker||c.body!=='MID_NATIVE_SUCCESSOR_RECHECK '+marker[1]||typeof c.created_at!=='string'||c.created_at!==c.updated_at)fail('COMMENT_EVENT');
  const [liveComment,p]=await Promise.all([get('issues/comments/'+c.id),get('pulls/'+i.number)]);
  if(liveComment?.id!==c.id||!owner(liveComment.user)||liveComment.author_association!=='OWNER'||liveComment.body!==c.body||liveComment.created_at!==c.created_at||liveComment.updated_at!==c.updated_at||liveComment.issue_url!=='https://api.github.com/repos/'+REPO+'/issues/'+i.number)fail('COMMENT_READBACK');
  if(p?.number!==i.number||p.state!=='open'||p.draft!==true||!own(p.head?.repo)||!own(p.base?.repo)||p.base.ref!=='main'||p.base.sha!==stableSha||p.head?.sha!==marker[1]||!/^(chatgpt|codex|claude)\/v\d+\.\d+\.\d+\.\d+-[A-Za-z0-9._-]+$/.test(p.head.ref)||!Array.isArray(p.labels)||p.labels.filter(l=>l?.name==='mid-cd-successor').length!==1)fail('PR_EVENT');
  candidate={pr:p.number,headSha:p.head.sha};
 }else fail('EVENT');
 // Only the protected default-branch workflow and Stable code execute.
 // The candidate workflow blob is retained as an additional independent guard.
 const hash=blobHash(workflowBytes),refs=[...new Set([stableSha,env.GITHUB_WORKFLOW_SHA,...(candidate?[candidate.headSha]:[])])];
 for(const ref of refs)verifyWorkflowBlob(await get('contents/'+WORKFLOW+'?ref='+ref),hash);
 return {candidate,workflowBlob:hash};
}
// Query the complete original qualification scope, not unrelated comment/schedule runs.
// Keep the existing completeness bound and reject any server-side filter mismatch.
export async function originalQualificationInventory(get,stableSha){
 if(typeof get!=='function'||!sha(stableSha))fail('INPUT');
 const result=await get('actions/workflows/'+QID+'/runs?head_sha='+stableSha+'&event=workflow_run&per_page=100');
 if(!Array.isArray(result?.workflow_runs)||result.workflow_runs.some(r=>r?.workflow_id!==QID||r.path!==QUAL||r.event!=='workflow_run'))fail('ORIGINAL_SCOPE');
 return result;
}
export async function collectNativeRecheck({stableSha,version,expectedCandidate=null,get,readLog,plan,pause=()=>new Promise(r=>setTimeout(r,10000))}){
 if(!sha(stableSha)||!/^(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}$/.test(version??'')||[get,readLog,plan,pause].some(f=>typeof f!=='function'))fail('INPUT');
 let selection;
 for(let i=0;i<6;i++){
  selection=selectQualification(await originalQualificationInventory(get,stableSha),stableSha);
  if(selection.reason!=='ORIGINAL_NOT_TERMINAL'||i===5)break;
  await pause();
 }
 if(selection.state!=='ORIGINAL_SUCCESS_OBSERVED')return selection;
 const result=await plan({stableSha,version,qualificationRunId:selection.qualificationRunId,get,readLog});
 const c=result?.candidate;
 if(!isNextMidVersion(version,c?.version)||c.headSha===stableSha||typeof c.branch!=='string'||!new RegExp('^(chatgpt|codex|claude)/v'+c.version.replaceAll('.','\\.')+'-[A-Za-z0-9._-]+$').test(c.branch))fail('PLAN_CANDIDATE');
 const claim='refs/tags/mid-cd-claims/v'+c.version+'/'+createHash('sha256').update(JSON.stringify(['successor-ready',c.pr,c.version,stableSha,stableSha,c.headSha,0])).digest('hex');
 if(result?.state!=='SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE'||result.qualificationRunId!==selection.qualificationRunId||result.expectedAttempt!==1||!pos(result.jobId)||!pos(result.emptyPassJobId)||result.jobId===result.emptyPassJobId||!pos(result.candidate?.pr)||!sha(result.candidate?.headSha)||result.candidate.baseSha!==stableSha||result.claimRef!==claim||['readyAuthorized','writeAuthorized'].some(k=>k in result&&result[k]!==false)||['recheckAuthorized','mergeAuthorized','releaseAuthorized','reuseAuthorized'].some(k=>result[k]!==false))fail('PLAN');
 if(expectedCandidate&&(result.candidate.pr!==expectedCandidate.pr||result.candidate.headSha!==expectedCandidate.headSha))fail('EVENT_CANDIDATE_DRIFT');
 return {...result,...deny};
}
// Fixed diagnostic classes only: never print endpoint, API body, CLI stderr or cause.
export function nativeRecheckJson(path,invoke=execFileSync){
 const lane=path.startsWith('contents/')?'CONTENTS':path.startsWith('actions/')?'ACTIONS':path.startsWith('branches/')?'REFS':path.startsWith('pulls')?'PULLS':path.startsWith('git/')?'GIT':path.startsWith('issues/')?'COMMENT':'OTHER';
 let raw;
 try{raw=invoke('gh',['api','--method','GET','repos/'+REPO+'/'+path],{encoding:'utf8',timeout:20000,maxBuffer:8388608,stdio:['ignore','pipe','pipe']});}
 catch(e){
  // Preserve the established HTTP404 proof for the planner, never broaden it.
  const missing=successorMissingTarget(e);
  if(missing)throw Object.assign(Error('MID_NATIVE_RECHECK_'+lane+'_HTTP404'),{status:404});
  const kind=e?.code==='ETIMEDOUT'?'TIMEOUT':e?.code==='ENOBUFS'?'SIZE':'TRANSPORT';
  fail(lane+'_'+kind);
 }
 try{return JSON.parse(raw);}catch{fail(lane+'_JSON');}
}
async function main(){
 const env=process.env, stableSha=env.MID_RECHECK_STABLE_SHA;
 const {planSuccessorRecheck}=await import('./activate-release-successor.mjs');
 if(!sha(stableSha)||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',timeout:10000}).trim()!==stableSha||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12)fail('CHECKOUT');
 const event=JSON.parse(readFileSync(env.GITHUB_EVENT_PATH,'utf8'));
 const get=async p=>nativeRecheckJson(p);
 const version=JSON.parse(readFileSync('package.json','utf8')).version;
 const baseline=JSON.parse(readFileSync('MID_BASELINE.json','utf8')),contracts=JSON.parse(readFileSync('contracts/index.json','utf8'));
 if(version!==baseline.version||version!==baseline.releaseVersion||version!==contracts.releaseVersion||!readFileSync('MID_SOURCE_OF_TRUTH.md','utf8').startsWith('# MID v'+version+' '))fail('VERSION_DRIFT');
 const host=await verifyNativeHost({env,event,stableSha,workflowBytes:readFileSync(WORKFLOW),get});
 const result=await collectNativeRecheck({stableSha,version,expectedCandidate:host.candidate,get,readLog:async j=>readSuccessorJobLog(j),plan:planSuccessorRecheck});
 console.log(JSON.stringify({schema:'mid.native-successor-recheck.v1',stableSha,version,workflowBlob:host.workflowBlob,observerRunId:Number(env.GITHUB_RUN_ID),observerAttempt:Number(env.GITHUB_RUN_ATTEMPT),event:env.GITHUB_EVENT_NAME,...result}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(/^MID_(?:NATIVE_RECHECK|SUCCESSOR)_[A-Z0-9_]+$/.test(e?.message??'')?e.message:'MID_NATIVE_RECHECK_UNVERIFIED');process.exitCode=1});
