import {nativeIncident as workerIncident,nativeRecoveryPlan as workerRecoveryPlan,reserveNativeSource as reserveWorkerSource,dispatchNativeRecovery as dispatchWorkerRecovery,verifyWorkerIncidentPublisher,workerSourceWorkflowBlob,requireSignerPinBeforeMutation,signerQualificationScope,signerFailureCodes} from './worker-context.mjs';
import {consumedSourceIncident,consumedSourcePlan,dispatchConsumedSource,inspectConsumedSourceClaim,consumedRootPolicy} from './consumed-source-context.mjs';
// Independent manual recovery root. Deliberately imports no production claim code.
import {nativeIncident,nativeRecoveryPlan,reserveNativeSource,dispatchNativeRecovery} from './native-context.mjs';
import {isReservationContinuation,qualifyReservationContinuation,fenceReservationContinuation} from './reservation-continuation.mjs';
import {assessFailedReleaseEvidence,inspectPredeployFiles} from './predeploy-evidence.mjs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {isDeepStrictEqual as same} from 'node:util';
import {readFile,writeFile,appendFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export const REPO='MeteoMartini/MID', RID=1305110795;
export const ROOT='chatgpt/v0.9.85.562-protected-recovery';
const SOURCE_WORKFLOW_BLOB='0b0f19575020e95dd61bd16fe3a6e3b5c265d4a5';
// The .607 Source gate legitimately updates the pinned setup-node action and
// adds mandatory UTCI evidence upload; accept that reviewed blob only for the
// exact consumed incident head. The protected .606 base keeps its old pin.
export function sourceWorkflowQualified(workflow,m,ref){
 const expected=workerSourceWorkflowBlob(m,ref)??(consumedSourceIncident(m)&&ref===m.headSha?'cc8aa27e55a2360f84c9748e9f74a746b1ee2c4f':SOURCE_WORKFLOW_BLOB);
 if(![m.headSha,m.baseSha].includes(ref)||workflow?.type!=='file'||workflow.sha!==expected)throw Error('MID_RECOVERY_SOURCE_WORKFLOW');
 return true;
}
export const ENVIRONMENT='mid-release-maintenance';
const SHA=/^[a-f0-9]{40}$/,positive=x=>Number.isSafeInteger(x)&&x>0;
const fail=s=>{throw Error('MID_RECOVERY_'+s)};
const hash=s=>createHash('sha256').update(s).digest('hex');
const required=['Source-Kern vollständig prüfen',...[1,2,3,4].map(n=>`Core-Regression · core-${n}/4`),'Heavy-Regression · heavy-browser-state ·','Heavy-Regression · heavy-native-map ·','Heavy-Regression · heavy-mountain-visual ·',...[1,2,3].map(n=>`Heavy-Regression · heavy-unified-map · ${n}/3`),'Agent-Quellstand vollständig prüfen','Determine whether complete original RUC admission is required'];
const optional=['RUC +27h Kern, EPS und Gesamtpaket','Extremwetterpolygone · echte Browserpixel','Admit three genuine DWD 27h original runs, codec and contour (read-only)'];
export function manifest(raw){
 let m;try{m=JSON.parse(raw)}catch{fail('MANIFEST')}
 if(!m||Array.isArray(m)||Object.keys(m).sort().join('|')!=='baseSha|failedBotRunId|headSha|operation|pr|sourceRunId')fail('MANIFEST');
 if(!['recover','prepare-image'].includes(m.operation)||!SHA.test(m.baseSha)||!SHA.test(m.headSha)||!['pr','sourceRunId','failedBotRunId'].every(k=>positive(m[k])))fail('MANIFEST');
 return Object.fromEntries(['operation','pr','headSha','baseSha','sourceRunId','failedBotRunId'].map(k=>[k,m[k]]));
}
export function challenge(m,rootSha){if(!SHA.test(rootSha))fail('ROOT_SHA');return 'MID-RECOVERY-V1 '+rootSha+' '+hash(JSON.stringify(m))}
export function approved(history,m,host){
 if(host.repository!==REPO||host.repositoryId!==String(RID)||host.ref!=='refs/heads/'+ROOT||host.protected!=='true'||host.attempt!=='1'||!positive(Number(host.environmentId)))fail('HOST');
 if(!Array.isArray(history)||history.length!==1)fail('APPROVAL_HISTORY');
 const a=history[0];
 if(a.state!=='approved'||a.user?.id!==75040651||a.comment!==challenge(m,host.rootSha)||!Array.isArray(a.environments)||a.environments.length!==1||a.environments[0].id!==Number(host.environmentId)||a.environments[0].name!==ENVIRONMENT)fail('APPROVAL');
 return true;
}
export function sourceQualified(run,jobs,m){
 const own=r=>r?.id===RID&&r.full_name===REPO;
 if(run?.id!==m.sourceRunId||run.path!=='.github/workflows/chatgpt-pr-gate.yml'||run.event!=='pull_request'||run.head_sha!==m.headSha||run.status!=='completed'||run.conclusion!=='success'||!own(run.repository)||!own(run.head_repository)||!positive(run.run_attempt))fail('SOURCE');
 if(!Array.isArray(run.pull_requests)||run.pull_requests.length!==1||run.pull_requests[0].number!==m.pr||run.pull_requests[0].head?.sha!==m.headSha||run.pull_requests[0].base?.sha!==m.baseSha||run.pull_requests[0].base.ref!=='main'||run.pull_requests[0].head.repo?.id!==RID||run.pull_requests[0].base.repo?.id!==RID)fail('SOURCE_PR');
 if(!jobs||jobs.total_count!==16||jobs.jobs?.length!==16)fail('JOBS');
 const names=new Set(),ids=new Set();
 for(const j of jobs.jobs){
  if(names.has(j.name)||ids.has(j.id)||!positive(j.id)||j.run_id!==run.id||j.run_attempt!==run.run_attempt||j.head_sha!==m.headSha||j.status!=='completed')fail('JOBS');names.add(j.name);ids.add(j.id);
  if(required.includes(j.name)){if(j.conclusion!=='success')fail('REQUIRED_JOB')}
  else if(!optional.includes(j.name)||!['success','skipped'].includes(j.conclusion))fail('UNKNOWN_JOB');
 }
 if(required.some(n=>!names.has(n)))fail('MISSING_JOB');
}
export function claimPolicyInstant(value){
 if(typeof value!=='string')return null;
 const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})\.(\d{3})(Z|[+-]\d{2}:\d{2})$/.exec(value);
 if(!m)return null;
 const [y,mo,d,h,mi,se,ms]=m.slice(1,8).map(Number),zone=m[8];
 if(y<1||mo<1||mo>12||d<1||d>31||h>23||mi>59||se>59||zone==='-00:00')return null;
 const local=new Date(0);local.setUTCFullYear(y,mo-1,d);local.setUTCHours(h,mi,se,ms);
 if(local.getUTCFullYear()!==y||local.getUTCMonth()!==mo-1||local.getUTCDate()!==d)return null;
 let offset=0;
 if(zone!=='Z'){
  const zh=Number(zone.slice(1,3)),zm=Number(zone.slice(4,6));
  if(zh>23||zm>59)return null;
  offset=(zh*60+zm)*60000*(zone[0]==='+'?1:-1);
 }
 return local.getTime()-offset;
}
export function policies(live,pins){
 if(!Array.isArray(live)||live.length!==2||!Array.isArray(pins)||pins.length!==2)fail('POLICY');
 const expected=[['MID CD claim creation',['creation'],['Integration:1144995:always','Integration:5059236:always','User:75040651:always']],['MID CD claim immutable',['deletion','update'],['User:75040651:always']]];
 for(let i=0;i<2;i++){
  const p=pins[i],r=live[i],[name,types,actors]=expected[i];
  if(p.id!==[28565059,28564924][i]||p.name!==name||p.target!=='tag'||p.enforcement!=='active'||p.source!=='MeteoMartini/MID'||p.source_type!=='Repository'||!same(p.conditions,{ref_name:{exclude:[],include:['refs/tags/mid-cd-claims/**']}})||!same(p.rules.map(x=>x.type).sort(),types)||!same(p.bypass_actors.map(x=>x.actor_type+':'+x.actor_id+':'+x.bypass_mode).sort(),actors))fail('POLICY_PIN');
  for(const key of ['id','name','target','enforcement','source','source_type','conditions','rules'])if(!same(r[key],p[key]))fail('POLICY_DRIFT');
  for(const key of ['created_at','updated_at']){
   // Keep canonical UTC pins; compare exact strictly parsed instants, not offset spelling.
   const expectedInstant=claimPolicyInstant(p[key]),observedInstant=claimPolicyInstant(r[key]);
   if(expectedInstant===null||observedInstant===null||new Date(expectedInstant).toISOString()!==p[key]||observedInstant!==expectedInstant)fail('POLICY_TIME');
  }
  if(Object.hasOwn(r,'bypass_actors')&&!same(r.bypass_actors,p.bypass_actors))fail('POLICY_ACTORS');
 }
}
// Exact .616 browser-recovery root HTTP-call ledger after the independently
// reviewed immutable seven-object cache in worker-context.mjs. 161 original
// baseline reads; 31 SHA-addressed reads in one complete proof. Cold proof
// reads the seven immutable objects once (137 baseline); warm proof reads
// none of these 31 (130 baseline). Four PR polls plus merge-ref resolution
// add at most 6 and seven superseded A/B runs at most 28 per proof.
// Two fresh claim-absence reads, scope/app/policy/record CAS/readback = 13
// between phases. Merge/dispatch/readback = 61; separately bounded claim
// transport and subprocesses are not root-client requests. Never reserve
// before admission; this guard does not authorize an old consumed scope.
export const BROWSER_RECOVERY_REQUEST_BUDGET=Object.freeze({
 coldPreflight:171,warmPreflight:164,between:23,afterMergeBoundary:61,total:583
});
export function client(token,fetchImpl=fetch,execImpl=execFileSync,{nativeRecovery=false,browserPredeployRecovery=false}={}){
 if(typeof token!=='string'||token.length<12||/\s/.test(token))fail('TOKEN');
 if(browserPredeployRecovery&&!nativeRecovery)fail('REQUEST_BUDGET_SCOPE');
 const limit=browserPredeployRecovery?BROWSER_RECOVERY_REQUEST_BUDGET.total:nativeRecovery?475:100;let count=0;
 const budget=(needed,code)=>{
  if(!Number.isSafeInteger(needed)||needed<1)fail('REQUEST_BUDGET_SCOPE');
  if(count+needed>limit){
   const e=Error('MID_RECOVERY_'+code);
   e.requestBudget={limit,accepted:count,needed};
   throw e;
  }
 };
 const api=async(method,path,body)=>{
  if(!['GET','POST','PUT'].includes(method))fail(browserPredeployRecovery?'REQUEST_METHOD':'REQUEST');
  // GitHub SHA...SHA is a separator, not traversal. Admit only this exact
  // same-repository, full-SHA, bounded read; mutations keep the old guard.
  const comparison=method==='GET'&&typeof path==='string'&&/^repos\/MeteoMartini\/MID\/compare\/[a-f0-9]{40}\.\.\.[a-f0-9]{40}\?per_page=100&page=1$/.test(path);
  if(typeof path!=='string'||(path.includes('..')&&!comparison)||path.startsWith('/')||path.includes('://'))fail(browserPredeployRecovery?'REQUEST_PATH':'REQUEST');
  budget(1,browserPredeployRecovery?'REQUEST_LIMIT':'REQUEST');count++;
  const url='https://api.github.com/'+path;
  // The supported 2026 PR response omits merge_commit_sha. Pin ONLY exact
  // PR-detail GETs to the supported previous response contract. Neither
  // mutation APIs nor any other endpoint inherit this compatibility pin.
  const version=method==='GET'&&/^repos\/MeteoMartini\/MID\/pulls\/[1-9][0-9]*$/.test(path)?'2022-11-28':'2026-03-10';
  let r;try{r=await fetchImpl(url,{method,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':version,Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})}catch{fail('TRANSPORT_UNKNOWN')}
  if(!r.redirected&&r.url===url&&method==='POST'&&path.endsWith('/rerun-failed-jobs')&&r.status===201)return {status:201,data:null};
  if(r.redirected||r.url!==url||!/^application\/(?:json|vnd\.github\+json)(?:;|$)/.test(r.headers.get('content-type')??''))fail('RESPONSE');
  const reader=r.body?.getReader();if(!reader)fail('RESPONSE');let n=0,text='';const d=new TextDecoder('utf-8',{fatal:true});
  try{while(true){const x=await reader.read();if(x.done)break;if((n+=x.value.length)>4*1024*1024)fail('RESPONSE_LIMIT');text+=d.decode(x.value,{stream:true})}text+=d.decode()}finally{await reader.cancel();reader.releaseLock()}
  let data;try{data=JSON.parse(text)}catch{fail('JSON')};return{status:r.status,data};
 };
 api.readBotLog=async id=>{if(!positive(id))fail('BOT_LOG_ID');try{return execImpl('gh',['api','repos/'+REPO+'/actions/jobs/'+id+'/logs','--allow-escape-sequences'],{encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024,env:{...process.env,GH_TOKEN:token},stdio:['ignore','pipe','pipe']})}catch(e){const safe=String(e?.stderr??'').replaceAll(token,'[REDACTED]').replace(/(?:Bearer|token)\s+\S+/gi,'[REDACTED]').replace(/(?:gh[pousr]_|github_pat_)[A-Za-z0-9_]+/g,'[REDACTED]').slice(0,600);console.error(JSON.stringify({diagnostic:'bot-log-transport',code:typeof e?.code==='string'?e.code:null,status:Number.isInteger(e?.status)?e.status:null,signal:e?.signal??null,stderr:safe}));const http=String(e?.stderr??'').match(/HTTP (\d{3})/);const reason=http?'HTTP_'+http[1]:e?.code==='ENOENT'?'CLI_MISSING':e?.code==='ENOBUFS'?'SIZE_LIMIT':e?.code==='ETIMEDOUT'?'TIMEOUT':'UNAVAILABLE';fail('BOT_LOG_'+reason)}};
 api.requestCount=()=>count;
 api.requireRemaining=needed=>budget(needed,'REQUEST_BUDGET');
 return api;
}
const repo=path=>'repos/'+REPO+'/'+path;
const get=async(api,path)=>{const r=await api('GET',path);if(r.status!==200)fail('READ');return r.data};
// Only documented asynchronous mergeability permits bounded read-only polling.
export function recoveryPrReady(pr,m){
 const own=r=>r?.id===RID&&r.full_name===REPO;
 if(!pr||typeof pr!=='object'||Array.isArray(pr)||pr.number!==m.pr)fail('PR_NUMBER');
 if(pr.state!=='open'||pr.merged!==false||pr.draft!==false)fail('PR_STATE');
 if(pr.head?.sha!==m.headSha)fail('PR_HEAD');
 if(pr.base?.sha!==m.baseSha||pr.base?.ref!=='main')fail('PR_BASE');
 if(!own(pr.head?.repo)||!own(pr.base?.repo))fail('PR_REPOSITORY');
 if(typeof pr.head.ref!=='string'||!/^(chatgpt|codex|claude)\/v\d+\.\d+\.\d+\.\d+-[a-zA-Z0-9._-]+$/.test(pr.head.ref))fail('PR_BRANCH');
 if(pr.mergeable===false)fail('PR_CONFLICT');
 if(pr.mergeable===null){
  if(pr.merge_commit_sha!==null&&(typeof pr.merge_commit_sha!=='string'||!SHA.test(pr.merge_commit_sha)))fail('PR_SYNTHETIC_SHA');
  return false;
 }
 if(pr.mergeable!==true)fail('PR_MERGEABILITY');
 if(typeof pr.merge_commit_sha!=='string'||!SHA.test(pr.merge_commit_sha))fail('PR_SYNTHETIC_SHA');
 return true;
}
// Resolve missing PR summary metadata only through the exact native merge ref.
// Both immutable parents and the full source tree must independently agree.
export async function resolveRecoveryMergeRef(api,pr,m){
 if(pr?.mergeable!==true||(pr.merge_commit_sha!==null&&pr.merge_commit_sha!==undefined))return pr;
 // Validate every identity before resolving the absent summary field.
 recoveryPrReady({...pr,merge_commit_sha:m.headSha},m);
 const ref=await get(api,repo('git/ref/pull/'+m.pr+'/merge'));
 if(ref.ref!=='refs/pull/'+m.pr+'/merge'||ref.object?.type!=='commit'||typeof ref.object.sha!=='string'||!SHA.test(ref.object.sha))fail('PR_MERGE_REF');
 const synthetic=await get(api,repo('git/commits/'+ref.object.sha));
 const source=await get(api,repo('git/commits/'+m.headSha));
 if(synthetic.sha!==ref.object.sha||!same(synthetic.parents?.map(x=>x.sha),[m.baseSha,m.headSha])||!SHA.test(synthetic.tree?.sha)||source.sha!==m.headSha||source.tree?.sha!==synthetic.tree.sha)fail('PR_MERGE_REF_TREE');
 return {...pr,merge_commit_sha:ref.object.sha};
}
export async function readRecoveryPr(api,m,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
 const delays=[1000,2000,4000];
 for(let i=0;i<=delays.length;i++){
  const pr=await resolveRecoveryMergeRef(api,await get(api,repo('pulls/'+m.pr)),m);
  if(recoveryPrReady(pr,m))return pr;
  if(i===delays.length)fail('PR_MERGEABILITY_PENDING');
  await wait(delays[i]);
 }
 fail('PR_MERGEABILITY_PENDING');
}
// Main!=Stable is a distinct, owner-approved predeploy recovery class. It
// never relaxes ordinary A/B admission: any A/B trigger path remains blocked.
export async function predeployContext(api,m,stableSha,pr){
 const fixed={
  'tools/ci/protected-build-ab.mjs':'df0f4196b9718ebf5d316d60c769fed8049f1649',
  'tools/ci/premerge-ab-admission.mjs':'0865ce8a011cdd24b001c5a6fc32a5ff30a5fb38',
  'tools/ci/failed-release-evidence.mjs':'8f133566f43040fdae7a2ee0f76751a3cc36bbea'
 };
 for(const [path,pin] of Object.entries(fixed)){
  const file=await get(api,repo('contents/'+path+'?ref='+m.baseSha));
  if(file?.type!=='file'||file.sha!==pin)fail('PREDEPLOY_POLICY');
 }
 if(!positive(pr.changed_files)||pr.changed_files>300)fail('PREDEPLOY_FILES');
 const files=[];
 for(let page=1;page<=Math.ceil(pr.changed_files/100);page++){
  const batch=await get(api,repo('pulls/'+m.pr+'/files?per_page=100&page='+page));
  if(!Array.isArray(batch)||batch.length!==Math.min(100,pr.changed_files-(page-1)*100))fail('PREDEPLOY_FILES');
  files.push(...batch);
 }
 if(inspectPredeployFiles(files,pr.changed_files).length)fail('PREDEPLOY_AB_REQUIRED');
 const inventoryPath='actions/workflows/install-mid.yml/runs?per_page=100&head_sha='+m.baseSha;
 const inventory=await get(api,repo(inventoryPath));
 if(!Array.isArray(inventory.workflow_runs)||inventory.total_count!==inventory.workflow_runs.length||inventory.total_count>100)fail('PREDEPLOY_HISTORY');
 const candidates=inventory.workflow_runs.filter(r=>r.path==='.github/workflows/install-mid.yml'&&r.event==='workflow_dispatch');
 if(candidates.length!==1)fail('PREDEPLOY_HISTORY');
 const run=await get(api,repo('actions/runs/'+candidates[0].id));
 if(!positive(run.run_attempt)||run.run_attempt>4)fail('PREDEPLOY_HISTORY');
 const packet=await get(api,repo('commits/'+m.baseSha));
 if(packet.parents?.length!==1||!SHA.test(packet.parents[0]?.sha))fail('PREDEPLOY_LINEAGE');
 const source=await get(api,repo('commits/'+packet.parents[0].sha));
 const attempts=[];
 for(let attempt=1;attempt<=run.run_attempt;attempt++)attempts.push(await get(api,repo('actions/runs/'+run.id+'/attempts/'+attempt+'/jobs?per_page=100')));
 const finalRun=await get(api,repo('actions/runs/'+run.id)),finalInventory=await get(api,repo(inventoryPath));
 const main=await get(api,repo('branches/main')),stable=await get(api,repo('branches/mid-stable'));
 if(!same(run,finalRun)||!same(inventory,finalInventory))fail('PREDEPLOY_DRIFT');
 const evidence=assessFailedReleaseEvidence({main:m.baseSha,stable:stableSha,finalRefs:{main:main.commit?.sha,stable:stable.commit?.sha},packet,source,run,attempts,installerRuns:inventory});
 if(evidence.eligibleForReview!==true||evidence.reason!=='PREDEPLOY_FAILURE_CONFIRMED'||evidence.mergeAuthorized!==false||evidence.releaseAuthorized!==false)fail('PREDEPLOY_UNVERIFIED');
 // The immutable base pins the exact predecessor lineage; both repeated
 // preflights bind these complete observations before the one recovery PUT.
 return {kind:'verified-predeploy-no-ab-scope',stableSha,installerRunId:run.id,installerAttempt:run.run_attempt,
  requiresOriginalRuc:files.some(f=>/^tools\/ruc\/.*\.(py|mjs)$/.test(f.filename)),
  evidenceSha256:hash(JSON.stringify({run,attempts,inventory,files}))};
}
export async function preflight(api,m,host,{readOnlyObservation=false,signerExpected,workerPlan=workerRecoveryPlan}={}){
 const own=r=>r?.id===RID&&r.full_name===REPO;
 const self=await get(api,repo('actions/runs/'+host.runId));
 if(!positive(host.runId)||self.id!==host.runId||self.event!=='workflow_dispatch'||self.head_sha!==host.rootSha||self.head_branch!==ROOT||self.path!=='.github/workflows/release-train-preflight.yml'||self.run_attempt!==1||!own(self.repository)||!own(self.head_repository))fail('RUN_IDENTITY');
 if(!readOnlyObservation)approved(await get(api,repo('actions/runs/'+host.runId+'/approvals')),m,host);
 const root=await get(api,repo('branches/'+ROOT));
 if(root.name!==ROOT||root.protected!==true||root.commit?.sha!==host.rootSha)fail('ROOT_DRIFT');
 const main=await get(api,repo('branches/main')),stable=await get(api,repo('branches/mid-stable'));
 if(!main.protected||!stable.protected||main.commit?.sha!==m.baseSha||!SHA.test(stable.commit?.sha))fail('BASE_DRIFT');
 const predeploy=stable.commit.sha!==m.baseSha;
 if(predeploy&&m.operation!=='recover')fail('BASE_DRIFT');
 if(m.operation==='prepare-image')return {baseSha:m.baseSha};
 const pr=await readRecoveryPr(api,m);
 const consumed=consumedSourceIncident(m);
 // Every typed incident pins base and stable exactly. Only 2026.12.26.2 has both equal.
 const worker=workerIncident(m,stable.commit.sha);
 const native=worker||(predeploy&&nativeIncident(m,stable.commit.sha));
 if(consumed&&predeploy)fail('CONSUMED_CONTEXT');
 if(consumed||worker)consumedRootPolicy(await get(api,repo('rulesets/28641040')));
 const predeployEvidence=predeploy&&!native?await predeployContext(api,m,stable.commit.sha,pr):null;
 for(const ref of [m.headSha,m.baseSha]){const workflow=await get(api,repo('contents/.github/workflows/chatgpt-pr-gate.yml?ref='+ref));sourceWorkflowQualified(workflow,m,ref);}
 const sourceRun=await get(api,repo('actions/runs/'+m.sourceRunId)),sourceJobs=await get(api,repo('actions/runs/'+m.sourceRunId+'/jobs?per_page=100'));
 sourceQualified(sourceRun,sourceJobs,m);
 if(consumed&&sourceRun.run_attempt!==1)fail('CONSUMED_SOURCE_ATTEMPT');
 if(predeployEvidence?.requiresOriginalRuc&&sourceJobs.jobs.find(j=>j.name==='Admit three genuine DWD 27h original runs, codec and contour (read-only)')?.conclusion!=='success')fail('PREDEPLOY_ORIGINAL_RUC');
 const reviews=await get(api,repo('pulls/'+m.pr+'/reviews?per_page=100'));
 if(!Array.isArray(reviews)||reviews.length>=100||reviews.some(r=>r.state==='CHANGES_REQUESTED'))fail('REVIEWS');
 const q=await api('POST','graphql',{query:'query($owner:String!,$name:String!,$number:Int!){repository(owner:$owner,name:$name){pullRequest(number:$number){headRefOid isDraft state reviewThreads(first:100){pageInfo{hasNextPage} nodes{isResolved}}}}}',variables:{owner:'MeteoMartini',name:'MID',number:m.pr}});
 const review=q.data?.data?.repository?.pullRequest;
 if(q.status!==200||q.data.errors||review?.headRefOid!==m.headSha||review.state!=='OPEN'||review.isDraft!==false||review.reviewThreads?.pageInfo?.hasNextPage!==false||!Array.isArray(review.reviewThreads.nodes)||review.reviewThreads.nodes.some(x=>x.isResolved!==true))fail('REVIEW_THREADS');
 const synthetic=await get(api,repo('git/commits/'+pr.merge_commit_sha));
 if(synthetic.sha!==pr.merge_commit_sha||!same(synthetic.parents?.map(x=>x.sha),[m.baseSha,m.headSha])||!SHA.test(synthetic.tree?.sha))fail('TREE');
 const bot=await get(api,repo('actions/runs/'+m.failedBotRunId));
 if(worker){verifyWorkerIncidentPublisher(m,bot);}else{
 if(bot.path!=='.github/workflows/agent-source-release.yml'||bot.event!=='workflow_run'||bot.head_sha!==m.baseSha||bot.conclusion!=='failure'||bot.status!=='completed'||bot.run_attempt!==1||!own(bot.repository))fail('BOT');
 const jobs=await get(api,repo('actions/runs/'+m.failedBotRunId+'/jobs?per_page=100'));
 if(jobs.total_count!==1||jobs.jobs?.length!==1||jobs.jobs[0].conclusion!=='failure'||jobs.jobs[0].steps?.find(x=>x.name==='Geprüften Agent-PR automatisch zusammenführen')?.conclusion!=='failure'||jobs.jobs[0].steps.some(x=>x.name==='Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen'&&x.conclusion==='success'))fail('BOT_JOB');
 if(typeof api.readBotLog!=='function')fail('BOT_ASSOCIATION');
 const log=await api.readBotLog(jobs.jobs[0].id);
 const clean=log.replace(/\x1b\[[0-9;]*m/g,'');
 if(!new RegExp('(?:^|\\n)[^\\n]*EXPECTED_HEAD_SHA: '+m.headSha+'\\r?(?:\\n|$)').test(clean)||!new RegExp('(?:^|\\n)[^\\n]*PR_NUMBER: '+m.pr+'\\r?(?:\\n|$)').test(clean)||!new RegExp('(?:^|\\n)[^\\n]*EXPECTED_SOURCE_BASE_SHA: '+m.baseSha+'\\r?(?:\\n|$)').test(clean)||!clean.includes(consumed?'MID_MERGE_OUTCOME_UNVERIFIED':worker?'MID_REVIEW_INSTALLER_PROFILE_UNRECOGNIZED':native?'MID_REVIEW_SOURCE_DRIFT':predeploy?'MID_PREMERGE_AB_SNAPSHOT':'MID_SOURCE_CLAIM_MID_CLAIM_POLICY_UNVERIFIED'))fail('BOT_ASSOCIATION');
 }
 const consumedEvidence=consumed?await consumedSourcePlan(api,m,host,pr,synthetic):null;
 const nativeEvidence=native?{...await (worker?workerPlan:nativeRecoveryPlan)(api,m,host,pr,synthetic,...(signerQualificationScope(m)||[1523,1526,1562].includes(m.pr)?[{signerExpected}]:[])),sourceAttempt:sourceRun.run_attempt}:null;
 return{treeSha:synthetic.tree.sha,syntheticSha:synthetic.sha,baseSha:m.baseSha,...(predeployEvidence?{predeploy:predeployEvidence}:{}),...(nativeEvidence?{native:nativeEvidence}:{}),...(consumedEvidence?{consumedSource:consumedEvidence}:{})};
}
// Reconcile only the PR summary after ONE merge PUT. Incomplete native
// metadata permits at most two read-only waits; contradictions are terminal.
// No response, fixture or merge acknowledgement grants another mutation.
export async function readConfirmedRecoveryMerge(api,m,wait=ms=>new Promise(r=>setTimeout(r,ms))){
 const delays=[1000,2000];
 for(let i=0;i<=delays.length;i++){
  const pr=await get(api,repo('pulls/'+m.pr));
  if(pr.number!==m.pr||pr.head?.sha!==m.headSha||pr.base?.sha!==m.baseSha||pr.base?.ref!=='main')fail('MERGE_UNCONFIRMED');
  const actor=pr.merged_by;
  if((actor?.login!=null&&actor.login!=='mid-release-bot-meteomartini[bot]')||
     (actor?.type!=null&&actor.type!=='Bot')||(actor?.id!=null&&actor.id!==333327823)||
     (pr.merge_commit_sha!=null&&!SHA.test(pr.merge_commit_sha)))fail('MERGE_UNCONFIRMED');
  if(pr.merged===true&&pr.state==='closed'&&SHA.test(pr.merge_commit_sha??'')&&actor?.login==='mid-release-bot-meteomartini[bot]'&&actor.type==='Bot'&&actor.id===333327823)return pr;
  if(i===delays.length||!['open','closed'].includes(pr.state)||![true,false,null,undefined].includes(pr.merged))fail('MERGE_UNCONFIRMED');
  await wait(delays[i]);
 }
 fail('MERGE_UNCONFIRMED');
}
// The failed .616 root consumed BOTH old claims, without merging. They are
// historical evidence only. A new substantive candidate must have its own
// owner-pinned HEAD/tree, freshly qualified Source/A/B and new claim scope.
const failedBrowserRecovery=Object.freeze({
 head:'d607d78f73f50313252f8655851e0d356379a0cd',root:'be8c59c39c75753edae5eee4dff7bc27c74f3ebf',
 run:49541103240,approval:'MID-RECOVERY-V1 be8c59c39c75753edae5eee4dff7bc27c74f3ebf ee26cd19adf54e4b2296cfdc2a49d96a4a23718b88271f7af619c0364816c29c',
 records:[
  {ref:'refs/tags/mid-cd-claims/recovery/df57140ca30f303f75ec532bdd828ea42e69ac9f02ac4230784854692e605b33',
   commit:'a09dba2336b720d1849162ef9577bc7ad351fad8',tree:'5afb46851df5ff857ef7d3528cc4eebdeba339fc',
   message:'MID recovery 2028e124498715beeccb873eece78b92ac0f710a1a9ed9ce3394ce3c1ffdd1f4'},
  {ref:'refs/tags/mid-cd-claims/v0.9.85.615/7fb16c732fa8c6dbb9f603a3c08d36d0699b343e471c882fe91d2eb047d395c7',
   commit:'15e5862768cbdcd741af93961d65b40720883788',tree:'4b89382a37aba6ae1dbcfd3e6a3a45ca39f0cf93',
   message:'MID CD claim 4c677fde74c50d5eec045fa1975930ca0a1aff3d1f82040dfcd168c77de9e625'}
 ]
});
export async function fenceFailedBrowserClaims(api){
 for(const record of failedBrowserRecovery.records){
  const r=await get(api,repo('git/ref/'+record.ref.slice(5)));
  if(r.ref!==record.ref||r.object?.type!=='commit'||r.object.sha!==record.commit)fail('BROWSER_PREVIOUS_CLAIM_DRIFT');
 }
}
export async function verifyFailedBrowserRecovery(api,m){
 const previous=failedBrowserRecovery;
 if(m.pr!==1207||!workerIncident(m)||m.headSha===previous.head)fail('BROWSER_PREVIOUS_SCOPE');
 await fenceFailedBrowserClaims(api);
 for(const record of previous.records){
  // Git commit objects are bounded; exact SHA, signed tree and message bind
  // the independently reviewed old record bytes without a massive diff GET.
  const c=await get(api,repo('git/commits/'+record.commit));
  if(c.sha!==record.commit||c.tree?.sha!==record.tree||c.message!==record.message||!same(c.parents?.map(x=>x.sha),[m.baseSha])||c.author?.name!=='mid-release-bot-meteomartini[bot]'||c.verification?.verified!==true||c.verification.reason!=='valid')fail('BROWSER_PREVIOUS_CLAIM_SIGNATURE');
 }
 const run=await get(api,repo('actions/runs/'+previous.run));
 if(run.id!==previous.run||run.run_attempt!==1||run.head_sha!==previous.root||run.head_branch!==ROOT||run.path!=='.github/workflows/release-train-preflight.yml'||run.event!=='workflow_dispatch'||run.repository?.id!==RID||run.repository.full_name!==REPO||run.head_repository?.id!==RID||run.head_repository.full_name!==REPO||run.status!=='completed'||run.conclusion!=='failure')fail('BROWSER_PREVIOUS_RUN');
 const approvals=await get(api,repo('actions/runs/'+previous.run+'/approvals'));
 if(!Array.isArray(approvals)||approvals.length!==1||approvals[0].state!=='approved'||approvals[0].user?.id!==75040651||approvals[0].comment!==previous.approval||approvals[0].environments?.length!==1||approvals[0].environments[0].id!==29405966480||approvals[0].environments[0].name!=='mid-release-maintenance')fail('BROWSER_PREVIOUS_APPROVAL');
}
// Read-only absence is a guard, not a reservation or authority. The ordinary
// CASs still decide exclusivity. Existing claims require a separately reviewed
// continuation; this path must not create even orphan record objects.
export async function guardBrowserRecoveryClaims(api,m){
 if(m.pr!==1207||!workerIncident(m))fail('REQUEST_BUDGET_SCOPE');
 if(m.headSha===failedBrowserRecovery.head)fail('BROWSER_PREVIOUS_SCOPE');
 const b=BROWSER_RECOVERY_REQUEST_BUDGET;
 if(typeof api.requireRemaining!=='function')fail('REQUEST_BUDGET_UNAVAILABLE');
 api.requireRemaining(2*b.warmPreflight+b.between+b.afterMergeBoundary);
 const recovery='tags/mid-cd-claims/recovery/'+hash(JSON.stringify([m.pr,m.baseSha,m.headSha]));
 const source='tags/mid-cd-claims/v0.9.85.615/'+hash(JSON.stringify(['source-merge',m.pr,'0.9.85.615',m.baseSha,m.baseSha,m.headSha,0]));
 for(const tag of [recovery,source]){
  const r=await api('GET',repo('git/ref/'+tag));
  if(r.status!==404||r.data?.message!=='Not Found'||typeof r.data?.documentation_url!=='string')fail('CLAIM_NOT_ABSENT');
 }
}
// The ordinary native 475-request hard cap remains unchanged. Two complete
// fresh 31-read boundaries replace four; no mutable fact is cached.
// 21 outer calls (including 7 worst-case PR polling/merge-ref reads), plus
// 1 file inventory, 62 paired-boundary reads, 12 A/B outer reads, 2 workflow
// reads, 8 chosen run reads, 1 payload ancestry, 2 browser-smoke and at most
// 28 superseded checks = 137 per complete inspection.
// Between: absence(2), three five-ref fences(15), scope/app/policies(6),
// recovery record CAS/readback(5). After merge: former 61 + four exact
// protected-root pin reads from the twice-fenced native dispatch authority.
export const SIGNER_RECOVERY_REQUEST_BUDGET=Object.freeze({limit:475,basePreflight:109,maxSuperseded:7,perSuperseded:4,between:28,afterMergeBoundary:65});
export function signerPreflightBound(plan){
 const b=SIGNER_RECOVERY_REQUEST_BUDGET,n=plan?.native?.signerProof?.supersededRuns;
 if(!Array.isArray(n)||n.length>b.maxSuperseded||new Set(n.map(x=>x?.[0])).size!==n.length||n.some(x=>!Array.isArray(x)||x.length!==2||x.some(v=>!positive(v)))||!positive(plan.native.abRunId)||!positive(plan.native.abAttempt)||n.some(x=>x[0]===plan.native.abRunId))fail('SIGNER_AB_INVENTORY');
 return b.basePreflight+b.perSuperseded*n.length;
}
const signerOldClaims=Object.freeze([
 ['git/ref/tags/mid-cd-claims/recovery/2951dc7a8f8ffdd4bd6ebdd83e264ce17d3721d97c2a4a57b70eb3195b1a778c','4019ce190c2d9d513e7eaa84a385c1c62153eb70'],
 ['git/ref/tags/mid-cd-claims/v0.9.85.615/49744bb175d97bcf176ee063777be7d0aa08dc133bc0f94ff318700a1b9896f0','8e7868f598a53b9fa3a806fc90cfae1c847e6e89'],
 ['git/ref/tags/mid-cd-claims/installer-dispatch/7e4f1a8dbf3c30258dea9bb792895b73b386adaddd2264f865669f08b2429f56','39147576cade84ab1a1bdd2e221d65262a1c128f'],
 ['git/ref/tags/mid-cd-claims/recovery/df57140ca30f303f75ec532bdd828ea42e69ac9f02ac4230784854692e605b33','a09dba2336b720d1849162ef9577bc7ad351fad8'],
 ['git/ref/tags/mid-cd-claims/v0.9.85.615/7fb16c732fa8c6dbb9f603a3c08d36d0699b343e471c882fe91d2eb047d395c7','15e5862768cbdcd741af93961d65b40720883788']
]);
export async function fenceSignerClaims(api){
 for(const [path,sha] of signerOldClaims){
  const r=await get(api,repo(path));if(r.ref!=='refs/'+path.slice(8)||r.object?.type!=='commit'||r.object.sha!==sha)fail('SIGNER_PREVIOUS_CLAIM_DRIFT');
 }
}
export function assertSignerPreflightBudget(api,plan,{approvalReadPending=false}={}){
 const b=SIGNER_RECOVERY_REQUEST_BUDGET,bound=signerPreflightBound(plan),pending=approvalReadPending?1:0;
 if(typeof api.requireRemaining!=='function'||typeof api.requestCount!=='function'||api.requestCount()+pending>bound)fail('REQUEST_BUDGET_UNAVAILABLE');
 const requiredRemaining=pending+2*bound+b.between+b.afterMergeBoundary;
 api.requireRemaining(requiredRemaining);
 return {observedRequests:api.requestCount(),limit:b.limit,requiredRemaining,releaseAuthorized:false,writeAuthorized:false};
}
export async function guardSignerRecoveryClaims(api,m,host,plan){
 const p=plan?.native?.signerProof;
 if(!signerQualificationScope(m)||!SHA.test(host.rootSha??'')||host.rootSha==='027c60276f08b52258e17f6dc230289a0a5453b3'||Number(host.environmentId)!==29405966480||p?.schema!=='mid.signer-paired-boundary.v1'||p.rootSha!==host.rootSha||p.readCount!==62||p.releaseAuthorized!==false||p.writeAuthorized!==false||p.incidentObservationSha256!=='0d0773cc347b30e3fb7d70a5f9d8c210323e390d2537c1ae8711dbda971ea4c6'||!/^[a-f0-9]{64}$/.test(p.candidateObservationSha256??'')||plan.native.sourceRunId!==m.sourceRunId||plan.native.rootSha!==host.rootSha||plan.native.stableSha!=='377b6e473eb8f705292a1cec4048cfa436224362'||plan.native.headSha!==m.headSha||plan.native.treeSha!==plan.treeSha)fail('SIGNER_ADMISSION');
 // Reserve the whole remaining path BEFORE any mutation; the same bound
 // was checked before the native owner challenge and token minting.
 assertSignerPreflightBudget(api,plan);
 const recovery='tags/mid-cd-claims/recovery/'+hash(JSON.stringify([m.pr,m.baseSha,m.headSha]));
 const source='tags/mid-cd-claims/v0.9.85.615/'+hash(JSON.stringify(['source-merge',m.pr,'0.9.85.615',m.baseSha,m.baseSha,m.headSha,0]));
 for(const tag of [recovery,source]){
  const r=await api('GET',repo('git/ref/'+tag));
  if(r.status!==404||r.data?.message!=='Not Found'||typeof r.data?.documentation_url!=='string')fail('CLAIM_NOT_ABSENT');
 }
 await fenceSignerClaims(api);
}
// #1523: complete fresh outer pairs replace nested duplicate observations.
// Per inspection: 87 nominal + 6 existing PR settling reads + 4 per prior A/B.
// Between inspections: 11; merge/dispatch/readback: at most65. No cap increase.
export const LOG_CAPTURE_RECOVERY_REQUEST_BUDGET=Object.freeze({limit:475,basePreflight:93,maxSuperseded:7,perSuperseded:4,between:11,afterMergeBoundary:65});
// #1526 has one additional authenticated ancestor in each boundary: +2 per preflight.
export const PAGES_WEB_PROOF_RECOVERY_REQUEST_BUDGET=Object.freeze({...LOG_CAPTURE_RECOVERY_REQUEST_BUDGET,basePreflight:95});
export function logCapturePreflightBound(plan){
 return pairedPagesPreflightBound(plan,LOG_CAPTURE_RECOVERY_REQUEST_BUDGET,plan?.native?.logCaptureProof,'mid.pages-log-capture-paired-boundary.v1',48,'LOG_CAPTURE');
}
export function pagesWebProofPreflightBound(plan){
 return pairedPagesPreflightBound(plan,PAGES_WEB_PROOF_RECOVERY_REQUEST_BUDGET,plan?.native?.pagesWebProof,'mid.pages-web-proof-paired-boundary.v1',50,'PAGES_WEB_PROOF');
}
// The Worker incident uses the same number of fresh boundary reads as #1526. No budget increase.
export function workerOverridePreflightBound(plan){
 return pairedPagesPreflightBound(plan,PAGES_WEB_PROOF_RECOVERY_REQUEST_BUDGET,plan?.native?.workerOverrideProof,'mid.worker-override-paired-boundary.v1',50,'WORKER_OVERRIDE');
}
export function assertWorkerOverridePreflightBudget(api,plan,{approvalReadPending=false}={}){
 return assertPairedPagesBudget(api,PAGES_WEB_PROOF_RECOVERY_REQUEST_BUDGET,workerOverridePreflightBound(plan),approvalReadPending);
}
function pairedPagesPreflightBound(plan,b,p,schema,readCount,error){
 const n=p?.supersededRuns;
 if(p?.schema!==schema||p.rootSha!==plan.native.rootSha||p.readCount!==readCount||typeof p.observationSha256!=='string'||!/^[a-f0-9]{64}$/.test(p.observationSha256)||p.releaseAuthorized!==false||p.writeAuthorized!==false||!Array.isArray(n)||n.length>b.maxSuperseded||new Set(n.map(x=>x?.[0])).size!==n.length||n.some(x=>!Array.isArray(x)||x.length!==2||!x.every(positive)||x[1]>20)||!positive(plan.native.abRunId)||!positive(plan.native.abAttempt)||n.some(x=>x[0]===plan.native.abRunId))fail(error+'_AB_INVENTORY');
 return b.basePreflight+b.perSuperseded*n.length;
}
export function assertLogCapturePreflightBudget(api,plan,{approvalReadPending=false}={}){
 return assertPairedPagesBudget(api,LOG_CAPTURE_RECOVERY_REQUEST_BUDGET,logCapturePreflightBound(plan),approvalReadPending);
}
export function assertPagesWebProofPreflightBudget(api,plan,{approvalReadPending=false}={}){
 return assertPairedPagesBudget(api,PAGES_WEB_PROOF_RECOVERY_REQUEST_BUDGET,pagesWebProofPreflightBound(plan),approvalReadPending);
}
function assertPairedPagesBudget(api,b,bound,approvalReadPending){
 const pending=approvalReadPending?1:0;
 if(typeof api?.requestCount!=='function'||typeof api?.requireRemaining!=='function')fail('REQUEST_BUDGET_UNAVAILABLE');
 const count=api.requestCount();if(!Number.isSafeInteger(count)||count<0||count+pending>bound)fail('REQUEST_BUDGET');
 const needed=pending+2*bound+b.between+b.afterMergeBoundary;api.requireRemaining(needed);
 return {observedRequests:count,requiredRemaining:needed,writeAuthorized:false};
}
function pairedPagesGuard(m){
 if(!workerIncident(m))return null;
 if(m.pr===1523)return {budget:LOG_CAPTURE_RECOVERY_REQUEST_BUDGET,bound:logCapturePreflightBound,assert:assertLogCapturePreflightBudget,key:'logCaptureProof',diagnostic:'log-capture-root'};
 if(m.pr===1562)return {budget:PAGES_WEB_PROOF_RECOVERY_REQUEST_BUDGET,bound:workerOverridePreflightBound,assert:assertWorkerOverridePreflightBudget,key:'workerOverrideProof',diagnostic:'worker-override-root'};
 if(m.pr===1526)return {budget:PAGES_WEB_PROOF_RECOVERY_REQUEST_BUDGET,bound:pagesWebProofPreflightBound,assert:assertPagesWebProofPreflightBudget,key:'pagesWebProof',diagnostic:'pages-web-proof-root'};
 return null;
}
export async function recover(api,m,host,pins,{token,inspect=preflight,reserveSource=(...args)=>(workerIncident(args[1])?reserveWorkerSource:reserveNativeSource)(...args),dispatchSource=(...args)=>(workerIncident(args[1])?dispatchWorkerRecovery:dispatchNativeRecovery)(...args),dispatchConsumed=dispatchConsumedSource}={}){
 requireSignerPinBeforeMutation(m);
 const plan=await inspect(api,m,host);if(m.operation!=='recover')fail('OPERATION');
 const browser=m.pr===1207&&workerIncident(m);
 const signer=signerQualificationScope(m),pages=pairedPagesGuard(m);
 if(pages)pages.assert(api,plan);
 if(signer)await guardSignerRecoveryClaims(api,m,host,plan);
 const signerExpected=signer||pages?{abRunId:plan.native.abRunId,abAttempt:plan.native.abAttempt,supersededRuns:(pages?plan.native[pages.key]:plan.native.signerProof).supersededRuns}:undefined;
 if(browser){await guardBrowserRecoveryClaims(api,m);await verifyFailedBrowserRecovery(api,m);}
 const scope=await get(api,'installation/repositories?per_page=100');
 if(scope.total_count!==1||scope.repositories?.length!==1||scope.repositories[0].id!==RID||scope.repositories[0].full_name!==REPO)fail('APP_SCOPE');
 const app=await get(api,'apps/mid-release-bot-meteomartini');if(app.id!==5059236)fail('APP_ID');
 const live=await Promise.all([28565059,28564924].map(id=>get(api,repo('rulesets/'+id))));policies(live,pins);
 // This exact incident failed after the independent reservation, before the
 // FIRST Source claim. Its immutable reservation is retained, never recreated.
 const continuation=isReservationContinuation(m)?await qualifyReservationContinuation(api,m,host,plan,{approve:approved}):null;
 const ref='refs/tags/mid-cd-claims/recovery/'+hash(JSON.stringify([m.pr,m.baseSha,m.headSha]));
 if(!continuation){
 const bytes=JSON.stringify({schema:'mid.recovery-reservation.v1',manifest:m,treeSha:plan.treeSha,approval:challenge(m,host.rootSha),...(plan.predeploy?{predeploy:plan.predeploy}:{}),...(plan.native?{native:plan.native}:{}),...(plan.consumedSource?{consumedSource:plan.consumedSource}:{})});
 const blob=await api('POST',repo('git/blobs'),{content:bytes,encoding:'utf-8'});
 const blobSha=createHash('sha1').update('blob '+Buffer.byteLength(bytes)+'\0'+bytes).digest('hex');if(blob.status!==201||blob.data.sha!==blobSha)fail('RECORD');
 const tree=await api('POST',repo('git/trees'),{tree:[{path:'recovery.json',mode:'100644',type:'blob',sha:blobSha}]});if(tree.status!==201||!SHA.test(tree.data.sha))fail('RECORD');
 const record=await api('POST',repo('git/commits'),{message:'MID recovery '+hash(bytes),tree:tree.data.sha,parents:[m.baseSha]});if(record.status!==201||!SHA.test(record.data.sha)||record.data.tree?.sha!==tree.data.sha||!same(record.data.parents?.map(x=>x.sha),[m.baseSha]))fail('RECORD');
 // Reservation does not include run ID/attempt: restarting must not replenish it.
 const claim=await api('POST',repo('git/refs'),{ref,sha:record.data.sha});
 if(claim.status!==201||claim.data.ref!==ref||claim.data.object?.sha!==record.data.sha||claim.data.object?.type!=='commit')fail('CLAIM_UNKNOWN');
 const observed=await get(api,repo('git/ref/'+ref.slice(5)));if(observed.ref!==ref||observed.object?.sha!==record.data.sha||observed.object?.type!=='commit')fail('CLAIM_READBACK');
 }
 const again=await inspect(api,m,host,...(signer||pages?[{signerExpected}]:[]));if(!same(plan,again))fail('FINAL_DRIFT');
 policies(await Promise.all([28565059,28564924].map(id=>get(api,repo('rulesets/'+id)))),pins);
 if(plan.native){
  if(continuation)await fenceReservationContinuation(api,m,host,plan);
  if(browser){api.requireRemaining(BROWSER_RECOVERY_REQUEST_BUDGET.warmPreflight+BROWSER_RECOVERY_REQUEST_BUDGET.afterMergeBoundary+4);await fenceFailedBrowserClaims(api);}
  if(signer){api.requireRemaining(signerPreflightBound(plan)+SIGNER_RECOVERY_REQUEST_BUDGET.afterMergeBoundary+10);await fenceSignerClaims(api);}
  if(pages)api.requireRemaining(pages.bound(plan)+pages.budget.afterMergeBoundary);
  await reserveSource(api,m,host,token);
  const final=await inspect(api,m,host,...(signer||pages?[{signerExpected}]:[]));if(!same(plan,final))fail('NATIVE_FINAL_DRIFT');
 }
 if(browser){api.requireRemaining(BROWSER_RECOVERY_REQUEST_BUDGET.afterMergeBoundary+2);await fenceFailedBrowserClaims(api);}
 if(signer){api.requireRemaining(SIGNER_RECOVERY_REQUEST_BUDGET.afterMergeBoundary+5);await fenceSignerClaims(api);}
 if(pages)api.requireRemaining(pages.budget.afterMergeBoundary);
 // Exactly one merge PUT; after any uncertain result only GET reconciliation.
 let merge;try{merge=await api('PUT',repo('pulls/'+m.pr+'/merge'),{merge_method:'squash',sha:m.headSha,commit_title:'MID Agent-Release PR #'+m.pr})}catch{}
 const pr=await readConfirmedRecoveryMerge(api,m);
 const c=await get(api,repo('git/commits/'+pr.merge_commit_sha));
 if(c.tree?.sha!==plan.treeSha||!same(c.parents?.map(x=>x.sha),[m.baseSha]))fail('MERGE_TREE');
 const main=await get(api,repo('git/ref/heads/main')),stable=await get(api,repo('git/ref/heads/mid-stable'));
 if(main.object?.sha!==c.sha||stable.object?.sha!==(plan.native?.stableSha??plan.predeploy?.stableSha??m.baseSha)||(merge&&!(merge.status===200&&merge.data.merged===true&&merge.data.sha===c.sha)))fail('MERGE_DRIFT');
 if(plan.consumedSource){
  const preserved=await inspectConsumedSourceClaim(api,m.headSha,m.failedBotRunId);
  if(!same(preserved,plan.consumedSource.sourceClaim))fail('CONSUMED_CLAIM_DRIFT');
  const receipt=await dispatchConsumed(api,m,host,c.sha,token,{expectedSourceAttempt:plan.consumedSource.sourceAttempt});
  return {schema:'mid.recovery-result.v2',nativeCounterrelease:true,consumedSourceRecovery:true,mergeSha:c.sha,treeSha:plan.treeSha,claimRef:ref,sourceClaim:preserved,installerRunId:receipt.runId,rootApiRequests:api.requestCount?.(),resumeRequested:false,releaseAuthorized:false,stablePromoted:false};
 }
 if(plan.native){
  if(pages)api.requireRemaining(pages.budget.afterMergeBoundary-7);
  const receipt=await dispatchSource(api,m,host,c.sha,token,{expectedSourceAttempt:plan.native.sourceAttempt});
  return {schema:'mid.recovery-result.v2',nativeCounterrelease:true,mergeSha:c.sha,treeSha:plan.treeSha,claimRef:ref,...(continuation?{continuation}:{}),installerRunId:receipt.runId,rootApiRequests:api.requestCount?.(),resumeRequested:false,releaseAuthorized:false,stablePromoted:false};
 }
 const resumed=await api('POST',repo('actions/runs/'+m.failedBotRunId+'/rerun-failed-jobs'),{});
 if(resumed.status!==201)fail('RESUME_UNKNOWN');
 return{schema:'mid.recovery-result.v1',mergeSha:c.sha,treeSha:plan.treeSha,claimRef:ref,resumeRequested:true,releaseAuthorized:false,stablePromoted:false};
}
export async function cli(env=process.env){
 const m=manifest(env.MID_RECOVERY_MANIFEST??'');
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_EVENT_NAME!=='workflow_dispatch'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/release-train-preflight.yml@refs/heads/'+ROOT||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA)fail('HOST');
 const h={repository:env.GITHUB_REPOSITORY,repositoryId:env.GITHUB_REPOSITORY_ID,ref:env.GITHUB_REF,protected:env.GITHUB_REF_PROTECTED,rootSha:env.GITHUB_SHA,runId:Number(env.GITHUB_RUN_ID),attempt:env.GITHUB_RUN_ATTEMPT,environmentId:env.MID_RECOVERY_ENVIRONMENT_ID};
 if(env.MID_RECOVERY_PHASE==='challenge'){
  const text=challenge(m,h.rootSha);console.log(text);
  if(env.GITHUB_OUTPUT)await appendFile(env.GITHUB_OUTPUT,'operation='+m.operation+'\nchallenge='+text+'\n');return;
 }
 const api=client(env.GH_TOKEN,fetch,execFileSync,{nativeRecovery:nativeIncident(m,'b8d6fc27364fdc86dbec6d560ab727e1ff4394f0')||workerIncident(m)||consumedSourceIncident(m),browserPredeployRecovery:m.pr===1207&&workerIncident(m)});
 if(env.MID_RECOVERY_PHASE==='observe'){
  if(m.operation!=='recover')fail('OPERATION');
  const plan=await preflight(api,m,h,{readOnlyObservation:true});if(isReservationContinuation(m))await qualifyReservationContinuation(api,m,h,plan,{approve:approved});console.log('Complete read-only Source/PR/review/tree/bot-log preflight verified; no approval or write authority.');if(signerQualificationScope(m))console.log(JSON.stringify({diagnostic:'signer-root-read-only-budget',...assertSignerPreflightBudget(api,plan,{approvalReadPending:true})}));const pages=pairedPagesGuard(m);if(pages)console.log(JSON.stringify({diagnostic:pages.diagnostic+'-read-only-budget',...pages.assert(api,plan,{approvalReadPending:true})}));return;
 }
 if(env.MID_RECOVERY_PHASE==='preflight'){if(m.operation!=='recover')fail('OPERATION');const plan=await preflight(api,m,h);if(isReservationContinuation(m))await qualifyReservationContinuation(api,m,h,plan,{approve:approved});if(signerQualificationScope(m))console.log(JSON.stringify({diagnostic:'signer-root-approved-budget',...assertSignerPreflightBudget(api,plan)}));const pages=pairedPagesGuard(m);if(pages)console.log(JSON.stringify({diagnostic:pages.diagnostic+'-approved-budget',...pages.assert(api,plan)}));console.log('Native owner approval and pinned recovery preflight verified.');return}
 if(env.MID_RECOVERY_PHASE!=='execute')fail('PHASE');
 const pins=JSON.parse(await readFile(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url),'utf8')).rules;
 const result=await recover(api,m,h,pins,{token:env.GH_TOKEN});await writeFile(env.MID_RECOVERY_RESULT,JSON.stringify(result,null,2)+'\n',{flag:'wx',mode:0o600});if(result.nativeCounterrelease&&env.GITHUB_OUTPUT)await appendFile(env.GITHUB_OUTPUT,'native_dispatched=true\n');console.log(JSON.stringify(result));
}

// Only fixed validator codes leave the CLI; never raw subprocess detail.
const knownDownstreamFailures=new Set(["MID_CLAIM_BASE_UNVERIFIED","MID_CLAIM_BLOB_UNVERIFIED","MID_CLAIM_POLICY_MISSING","MID_CLAIM_POLICY_UNVERIFIED","MID_CLAIM_RECORD_UNVERIFIED","MID_CLAIM_REF_UNVERIFIED","MID_CLAIM_REQUEST_LIMIT","MID_CLAIM_RESPONSE_LIMIT","MID_CLAIM_RESPONSE_UNVERIFIED","MID_CLAIM_SCOPE_INVALID","MID_CLAIM_TREE_UNVERIFIED","MID_INSTALL_DISPATCH_BRIDGE_GET_CREDENTIAL","MID_INSTALL_DISPATCH_BRIDGE_GET_PATH","MID_INSTALL_DISPATCH_BRIDGE_POLICY_REQUEST_LIMIT","MID_INSTALL_DISPATCH_CHECKOUT","MID_INSTALL_DISPATCH_CLAIM_HOLD","MID_INSTALL_DISPATCH_CLAIM_READBACK","MID_INSTALL_DISPATCH_EXISTING_OR_UNKNOWN_RUN","MID_INSTALL_DISPATCH_HOST","MID_INSTALL_DISPATCH_INERT_VISIBILITY_EXHAUSTED","MID_INSTALL_DISPATCH_MERGE","MID_INSTALL_DISPATCH_MODE","MID_INSTALL_DISPATCH_OBSERVATION_CLAIM","MID_INSTALL_DISPATCH_OBSERVATION_IDENTITY","MID_INSTALL_DISPATCH_OBSERVATION_INVENTORY","MID_INSTALL_DISPATCH_OBSERVATION_READ","MID_INSTALL_DISPATCH_OBSERVATION_RECEIPT_CONFLICT","MID_INSTALL_DISPATCH_OBSERVATION_SCOPE","MID_INSTALL_DISPATCH_PACKAGE","MID_INSTALL_DISPATCH_PHASE_PATH","MID_INSTALL_DISPATCH_POST_UNKNOWN","MID_INSTALL_DISPATCH_PR_VISIBILITY_BUDGET","MID_INSTALL_DISPATCH_PUBLISHER","MID_INSTALL_DISPATCH_READBACK","MID_INSTALL_DISPATCH_RECEIPT_PATH","MID_INSTALL_DISPATCH_RECEIPT_UNVERIFIED","MID_INSTALL_DISPATCH_RECOVERY_READ_ONLY","MID_INSTALL_DISPATCH_REF_DRIFT","MID_INSTALL_DISPATCH_REQUEST_LIMIT","MID_INSTALL_DISPATCH_RESPONSE_BODY","MID_INSTALL_DISPATCH_RESPONSE_HOST","MID_INSTALL_DISPATCH_RESPONSE_LIMIT","MID_INSTALL_DISPATCH_RESPONSE_TYPE","MID_INSTALL_DISPATCH_RUN_READBACK","MID_INSTALL_DISPATCH_RUN_VISIBILITY_UNKNOWN","MID_INSTALL_DISPATCH_SCOPE","MID_INSTALL_DISPATCH_SOURCE","MID_INSTALL_DISPATCH_VERSION","MID_INSTALL_DISPATCH_WORKFLOW","MID_NATIVE_COUNTERRELEASE_CLAIM_BLOB","MID_NATIVE_COUNTERRELEASE_CLAIM_BYTES","MID_NATIVE_COUNTERRELEASE_CLAIM_POLICY","MID_NATIVE_COUNTERRELEASE_CLAIM_RECORD","MID_NATIVE_COUNTERRELEASE_CLAIM_REF","MID_NATIVE_COUNTERRELEASE_CLAIM_SIGNATURE","MID_NATIVE_COUNTERRELEASE_CONTEXT","MID_NATIVE_COUNTERRELEASE_DRIFT","MID_NATIVE_COUNTERRELEASE_FAILED_BOT","MID_NATIVE_COUNTERRELEASE_FAILED_ROOT","MID_NATIVE_COUNTERRELEASE_JOBS","MID_NATIVE_COUNTERRELEASE_JOB_OUTCOME","MID_NATIVE_COUNTERRELEASE_LINEAGE","MID_NATIVE_COUNTERRELEASE_POSSIBLE_DISPATCH","MID_NATIVE_COUNTERRELEASE_PR","MID_NATIVE_COUNTERRELEASE_PREPOST_PHASE","MID_NATIVE_COUNTERRELEASE_PRIOR_MERGE","MID_NATIVE_COUNTERRELEASE_REFS","MID_NATIVE_COUNTERRELEASE_SCOPE","MID_NATIVE_COUNTERRELEASE_SYNTHETIC","MID_NATIVE_DISPATCH_CLAIM_HOLD","MID_NATIVE_DISPATCH_CLAIM_NOT_ABSENT","MID_NATIVE_DISPATCH_CLAIM_READBACK","MID_NATIVE_DISPATCH_CONTEXT","MID_NATIVE_DISPATCH_HOST","MID_NATIVE_DISPATCH_HOST_IDENTITY","MID_NATIVE_DISPATCH_INSTALLER_INVENTORY","MID_NATIVE_DISPATCH_MERGE","MID_NATIVE_DISPATCH_MERGED_CHECKOUT","MID_NATIVE_DISPATCH_POLICY","MID_NATIVE_DISPATCH_POST_UNKNOWN","MID_NATIVE_DISPATCH_PUBLISHER","MID_NATIVE_DISPATCH_READBACK","MID_NATIVE_DISPATCH_RECOVERY_OWNER","MID_NATIVE_DISPATCH_REF_DRIFT","MID_NATIVE_DISPATCH_RUN_READBACK","MID_NATIVE_DISPATCH_RUN_VISIBILITY_UNKNOWN","MID_NATIVE_DISPATCH_SOURCE","MID_NATIVE_DISPATCH_WORKFLOW","MID_NATIVE_DISPATCH_WORKFLOW_PROFILE","MID_NATIVE_RECOVERY_DRIFT","MID_NATIVE_RECOVERY_FAILED_PUBLISHER","MID_NATIVE_RECOVERY_GET","MID_NATIVE_RECOVERY_OWNER_APPROVAL","MID_NATIVE_RECOVERY_PREDECESSOR","MID_NATIVE_RECOVERY_ROOT_POLICY","MID_NATIVE_RECOVERY_ROOT_REF","MID_NATIVE_RECOVERY_ROOT_RUN","MID_NATIVE_RECOVERY_SHAPE","MID_RELEASE_IDENTITY_V2_CONTEXT","MID_RELEASE_IDENTITY_V2_GIT_TRANSPORT","MID_RELEASE_IDENTITY_V2_LEGACY_CONSUMER","MID_RELEASE_IDENTITY_V2_LEGACY_TRANSPORT","MID_RELEASE_IDENTITY_V2_LINEAGE","MID_RELEASE_IDENTITY_V2_OBSERVATION_MISMATCH","MID_RELEASE_IDENTITY_V2_SHA","MID_RELEASE_IDENTITY_V2_TRANSPORT_KIND","MID_RELEASE_IDENTITY_V2_TREE_COMMIT_ALIAS"]);
for(const code of ["CONTEXT", "REFS", "PR", "LINEAGE", "PRIOR_MERGE", "FILES", "SYNTHETIC", "INSTALLER", "JOBS", "INVENTORY", "WORKFLOW", "CLAIM", "POLICY", "ORIGINAL_SOURCE", "DRIFT"])knownDownstreamFailures.add('MID_NATIVE_WORKER_'+code);
export function recoveryFailureCode(error){
 const message=typeof error?.message==='string'?error.message:'';
 if(/^MID_RECOVERY_[A-Z_]+$/.test(message)||knownDownstreamFailures.has(message)||signerFailureCodes.has(message))return message;
 if(message==='MID_NATIVE_DISPATCH_RUN_IDENTITY'||message.startsWith('MID_NATIVE_DISPATCH_RUN_IDENTITY_'))return 'MID_NATIVE_DISPATCH_RUN_IDENTITY';
 if(message.startsWith('MID_INSTALL_DISPATCH_PR_'))return 'MID_INSTALL_DISPATCH_PR_IDENTITY';
 return 'MID_RECOVERY_UNVERIFIED';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)cli().catch(e=>{
 const code=recoveryFailureCode(e);
 if(['MID_RECOVERY_REQUEST_LIMIT','MID_RECOVERY_REQUEST_BUDGET'].includes(code)){
  const b=e?.requestBudget;
  if(b&&['limit','accepted','needed'].every(k=>Number.isSafeInteger(b[k])&&b[k]>=0))console.error(JSON.stringify({diagnostic:'recovery-request-budget',limit:b.limit,accepted:b.accepted,needed:b.needed}));
 }
 console.error(code);process.exitCode=1;
});
