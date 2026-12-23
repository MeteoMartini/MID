#!/usr/bin/env node
// Read-only resolution around the existing single SHA-bound merge PUT.
// Never retries a merge, dispatches, writes refs, or grants release authority.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const REPO='MeteoMartini/MID',RID=1305110795,SHA=/^[a-f0-9]{40}$/;
const BRANCH=/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/;
const fail=()=>{throw Error('MID_MERGE_OUTCOME_UNVERIFIED');};
const valid=x=>typeof x==='string'&&SHA.test(x);
const sameRepo=x=>x?.id===RID&&x.full_name===REPO;
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const keys=['schema','number','headSha','baseSha','branch','botLogin','workflowSha','botRunId','botAttempt'];
function identity(p){
 if(!p||Object.keys(p).sort().join('|')!==[...keys].sort().join('|')||p.schema!=='mid.merge-outcome-scope.v1'||!Number.isSafeInteger(p.number)||p.number<1||!valid(p.headSha)||!valid(p.baseSha)||p.headSha===p.baseSha||!BRANCH.test(p.branch??'')||!/^[-a-z0-9]+\[bot\]$/.test(p.botLogin??'')||p.workflowSha!==p.baseSha||!Number.isSafeInteger(p.botRunId)||p.botRunId<1||!Number.isSafeInteger(p.botAttempt)||p.botAttempt<1)fail();
}
function matchPR(p,s){return p?.number===s.number&&p.draft===false&&p.head?.sha===s.headSha&&p.head?.ref===s.branch&&sameRepo(p.head?.repo)&&p.base?.sha===s.baseSha&&p.base?.ref==='main'&&sameRepo(p.base?.repo);}
function refs(main,stable){if(main?.protected!==true||stable?.protected!==true||!valid(main.commit?.sha)||!valid(stable.commit?.sha))fail();}
const treeCommit=c=>valid(c?.sha)&&valid(c.tree?.sha)&&Array.isArray(c.parents)&&c.parents.every(p=>valid(p?.sha));
export async function prepareMergeOutcome({scope,get}={}){
 identity(scope);if(typeof get!=='function')fail();
 const pr=await get('pulls/'+scope.number),main=await get('branches/main'),stable=await get('branches/mid-stable');
 refs(main,stable);
 if(!matchPR(pr,scope)||pr.state!=='open'||pr.merged!==false||main.commit.sha!==scope.baseSha||!valid(pr.merge_commit_sha)||[scope.baseSha,scope.headSha].includes(pr.merge_commit_sha))fail();
 const synthetic=await get('git/commits/'+pr.merge_commit_sha);
 if(!treeCommit(synthetic)||synthetic.sha!==pr.merge_commit_sha||!equal(synthetic.parents.map(p=>p.sha),[scope.baseSha,scope.headSha]))fail();
 // Re-read live identities after deriving the immutable expected merge tree.
 const last=await get('pulls/'+scope.number),m=await get('branches/main'),s=await get('branches/mid-stable');
 refs(m,s);
 if(!matchPR(last,scope)||last.state!=='open'||last.merged!==false||last.merge_commit_sha!==pr.merge_commit_sha||m.commit.sha!==scope.baseSha||s.commit.sha!==stable.commit.sha)fail();
 return {schema:'mid.merge-outcome-snapshot.v1',scope:{...scope},syntheticSha:synthetic.sha,treeSha:synthetic.tree.sha,stableSha:stable.commit.sha};
}
export async function resolveMergeOutcome({scope,snapshot,get,responseSha=null}={}){
 identity(scope);if(typeof get!=='function'||!snapshot||Object.keys(snapshot).sort().join('|')!==['schema','scope','syntheticSha','treeSha','stableSha'].sort().join('|')||snapshot.schema!=='mid.merge-outcome-snapshot.v1'||!equal(scope,snapshot.scope)||![snapshot.syntheticSha,snapshot.treeSha,snapshot.stableSha].every(valid)||(responseSha!==null&&!valid(responseSha)))fail();
 const observe=async()=>{
  const pr=await get('pulls/'+scope.number),main=await get('branches/main'),stable=await get('branches/mid-stable');refs(main,stable);
  if(!matchPR(pr,scope)||pr.state!=='closed'||pr.merged!==true||!valid(pr.merge_commit_sha)||[scope.baseSha,scope.headSha,snapshot.syntheticSha].includes(pr.merge_commit_sha)||pr.merged_by?.login!==scope.botLogin||pr.merged_by?.type!=='Bot'||!Number.isSafeInteger(pr.merged_by?.id)||pr.merged_by.id<1||typeof pr.merged_at!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(pr.merged_at)||!Number.isFinite(Date.parse(pr.merged_at))||new Date(pr.merged_at).toISOString()!==pr.merged_at.replace('Z','.000Z')||main.commit.sha!==pr.merge_commit_sha||stable.commit.sha!==snapshot.stableSha||(responseSha!==null&&pr.merge_commit_sha!==responseSha))fail();
  const commit=await get('git/commits/'+pr.merge_commit_sha);
  if(!treeCommit(commit)||commit.sha!==pr.merge_commit_sha||commit.tree.sha!==snapshot.treeSha||!equal(commit.parents.map(p=>p.sha),[scope.baseSha])||typeof commit.message!=='string'||commit.message.split('\n')[0]!=='MID Agent-Release PR #'+scope.number)fail();
  return {mergeSha:commit.sha,treeSha:commit.tree.sha,main:main.commit.sha,stable:stable.commit.sha,mergedAt:pr.merged_at,mergedById:pr.merged_by.id};
 };
 const first=await observe(),last=await observe();if(!equal(first,last))fail();
 return {schema:'mid.merge-outcome-observation.v1',status:'EXACT_MERGE_READBACK_CONFIRMED',...first,transportOutcomeResolved:responseSha===null,mergeRetried:false,releaseAuthorized:false};
}
function nativeScope(env){
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==String(RID)||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_JOB!=='merge_package_dispatch'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/agent-source-release.yml@refs/heads/main'||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA||env.EXPECTED_WORKFLOW_SHA!==env.GITHUB_SHA||typeof env.GH_TOKEN!=='string'||env.GH_TOKEN.length<12||![env.PR_NUMBER,env.GITHUB_RUN_ID,env.GITHUB_RUN_ATTEMPT].every(x=>/^[1-9][0-9]{0,14}$/.test(x??''))||!/^[-a-z0-9]+$/.test(env.RELEASE_BOT_SLUG??''))fail();
 const scope={schema:'mid.merge-outcome-scope.v1',number:Number(env.PR_NUMBER),headSha:env.EXPECTED_HEAD_SHA,baseSha:env.EXPECTED_SOURCE_BASE_SHA,branch:env.EXPECTED_BRANCH,botLogin:env.RELEASE_BOT_SLUG+'[bot]',workflowSha:env.GITHUB_WORKFLOW_SHA,botRunId:Number(env.GITHUB_RUN_ID),botAttempt:Number(env.GITHUB_RUN_ATTEMPT)};identity(scope);
 if(execFileSync('git',['rev-parse','--verify','HEAD'],{encoding:'utf8',timeout:2000,stdio:['ignore','pipe','ignore']}).trim()!==scope.workflowSha)fail();return scope;
}
export async function runMergeOutcome(mode,env=process.env){
 const scope=nativeScope(env);
 const get=async p=>JSON.parse(execFileSync('gh',['api','--method','GET','repos/'+REPO+'/'+p],{encoding:'utf8',timeout:20000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}));
 if(mode==='prepare')return prepareMergeOutcome({scope,get});
 if(mode!=='resolve'||typeof env.MID_MERGE_SNAPSHOT!=='string'||env.MID_MERGE_SNAPSHOT.length>8192)fail();
 return resolveMergeOutcome({scope,snapshot:JSON.parse(env.MID_MERGE_SNAPSHOT),get,responseSha:env.MID_MERGE_RESPONSE_SHA??null});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(JSON.stringify(await runMergeOutcome(process.argv[2])));}
 catch{console.error('::error::MID_MERGE_OUTCOME_UNVERIFIED; no merge retry, packaging or dispatch authorized.');process.exitCode=1;}
}
