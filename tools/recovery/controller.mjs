// Independent manual recovery root. Deliberately imports no production claim code.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {isDeepStrictEqual as same} from 'node:util';
import {readFile,writeFile,appendFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export const REPO='MeteoMartini/MID', RID=1305110795;
export const ROOT='chatgpt/v0.9.85.562-protected-recovery';
const SOURCE_WORKFLOW_BLOB='0b0f19575020e95dd61bd16fe3a6e3b5c265d4a5';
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
export function client(token,fetchImpl=fetch,execImpl=execFileSync){
 if(typeof token!=='string'||token.length<12||/\s/.test(token))fail('TOKEN');let count=0;
 const api=async(method,path,body)=>{
  if(++count>100||!['GET','POST','PUT'].includes(method)||typeof path!=='string'||path.includes('..')||path.startsWith('/')||path.includes('://'))fail('REQUEST');
  const url='https://api.github.com/'+path;
  let r;try{r=await fetchImpl(url,{method,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10',Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})}catch{fail('TRANSPORT_UNKNOWN')}
  if(!r.redirected&&r.url===url&&method==='POST'&&path.endsWith('/rerun-failed-jobs')&&r.status===201)return {status:201,data:null};
  if(r.redirected||r.url!==url||!/^application\/(?:json|vnd\.github\+json)(?:;|$)/.test(r.headers.get('content-type')??''))fail('RESPONSE');
  const reader=r.body?.getReader();if(!reader)fail('RESPONSE');let n=0,text='';const d=new TextDecoder('utf-8',{fatal:true});
  try{while(true){const x=await reader.read();if(x.done)break;if((n+=x.value.length)>4*1024*1024)fail('RESPONSE_LIMIT');text+=d.decode(x.value,{stream:true})}text+=d.decode()}finally{await reader.cancel();reader.releaseLock()}
  let data;try{data=JSON.parse(text)}catch{fail('JSON')};return{status:r.status,data};
 };
 api.readBotLog=async id=>{if(!positive(id))fail('BOT_LOG_ID');try{return execImpl('gh',['api','repos/'+REPO+'/actions/jobs/'+id+'/logs','--allow-escape-sequences'],{encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024,env:{...process.env,GH_TOKEN:token},stdio:['ignore','pipe','pipe']})}catch(e){const safe=String(e?.stderr??'').replaceAll(token,'[REDACTED]').replace(/(?:Bearer|token)\s+\S+/gi,'[REDACTED]').replace(/(?:gh[pousr]_|github_pat_)[A-Za-z0-9_]+/g,'[REDACTED]').slice(0,600);console.error(JSON.stringify({diagnostic:'bot-log-transport',code:typeof e?.code==='string'?e.code:null,status:Number.isInteger(e?.status)?e.status:null,signal:e?.signal??null,stderr:safe}));const http=String(e?.stderr??'').match(/HTTP (\d{3})/);const reason=http?'HTTP_'+http[1]:e?.code==='ENOENT'?'CLI_MISSING':e?.code==='ENOBUFS'?'SIZE_LIMIT':e?.code==='ETIMEDOUT'?'TIMEOUT':'UNAVAILABLE';fail('BOT_LOG_'+reason)}};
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
export async function preflight(api,m,host,{readOnlyObservation=false}={}){
 const own=r=>r?.id===RID&&r.full_name===REPO;
 const self=await get(api,repo('actions/runs/'+host.runId));
 if(!positive(host.runId)||self.id!==host.runId||self.event!=='workflow_dispatch'||self.head_sha!==host.rootSha||self.head_branch!==ROOT||self.path!=='.github/workflows/release-train-preflight.yml'||self.run_attempt!==1||!own(self.repository)||!own(self.head_repository))fail('RUN_IDENTITY');
 if(!readOnlyObservation)approved(await get(api,repo('actions/runs/'+host.runId+'/approvals')),m,host);
 const root=await get(api,repo('branches/'+ROOT));
 if(root.name!==ROOT||root.protected!==true||root.commit?.sha!==host.rootSha)fail('ROOT_DRIFT');
 const main=await get(api,repo('branches/main')),stable=await get(api,repo('branches/mid-stable'));
 if(!main.protected||!stable.protected||main.commit?.sha!==m.baseSha||stable.commit?.sha!==m.baseSha)fail('BASE_DRIFT');
 if(m.operation==='prepare-image')return {baseSha:m.baseSha};
 const pr=await readRecoveryPr(api,m);
 for(const ref of [m.headSha,m.baseSha]){const workflow=await get(api,repo('contents/.github/workflows/chatgpt-pr-gate.yml?ref='+ref));if(workflow.type!=='file'||workflow.sha!==SOURCE_WORKFLOW_BLOB)fail('SOURCE_WORKFLOW');}
 sourceQualified(await get(api,repo('actions/runs/'+m.sourceRunId)),await get(api,repo('actions/runs/'+m.sourceRunId+'/jobs?per_page=100')),m);
 const reviews=await get(api,repo('pulls/'+m.pr+'/reviews?per_page=100'));
 if(!Array.isArray(reviews)||reviews.length>=100||reviews.some(r=>r.state==='CHANGES_REQUESTED'))fail('REVIEWS');
 const q=await api('POST','graphql',{query:'query($owner:String!,$name:String!,$number:Int!){repository(owner:$owner,name:$name){pullRequest(number:$number){headRefOid isDraft state reviewThreads(first:100){pageInfo{hasNextPage} nodes{isResolved}}}}}',variables:{owner:'MeteoMartini',name:'MID',number:m.pr}});
 const review=q.data?.data?.repository?.pullRequest;
 if(q.status!==200||q.data.errors||review?.headRefOid!==m.headSha||review.state!=='OPEN'||review.isDraft!==false||review.reviewThreads?.pageInfo?.hasNextPage!==false||!Array.isArray(review.reviewThreads.nodes)||review.reviewThreads.nodes.some(x=>x.isResolved!==true))fail('REVIEW_THREADS');
 const synthetic=await get(api,repo('git/commits/'+pr.merge_commit_sha));
 if(synthetic.sha!==pr.merge_commit_sha||!same(synthetic.parents?.map(x=>x.sha),[m.baseSha,m.headSha])||!SHA.test(synthetic.tree?.sha))fail('TREE');
 const bot=await get(api,repo('actions/runs/'+m.failedBotRunId));
 if(bot.path!=='.github/workflows/agent-source-release.yml'||bot.event!=='workflow_run'||bot.head_sha!==m.baseSha||bot.conclusion!=='failure'||bot.status!=='completed'||bot.run_attempt!==1||!own(bot.repository))fail('BOT');
 const jobs=await get(api,repo('actions/runs/'+m.failedBotRunId+'/jobs?per_page=100'));
 if(jobs.total_count!==1||jobs.jobs?.length!==1||jobs.jobs[0].conclusion!=='failure'||jobs.jobs[0].steps?.find(x=>x.name==='Geprüften Agent-PR automatisch zusammenführen')?.conclusion!=='failure'||jobs.jobs[0].steps.some(x=>x.name==='Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen'&&x.conclusion==='success'))fail('BOT_JOB');
 if(typeof api.readBotLog!=='function')fail('BOT_ASSOCIATION');
 const log=await api.readBotLog(jobs.jobs[0].id);
 const clean=log.replace(/\x1b\[[0-9;]*m/g,'');
 if(!new RegExp('(?:^|\\n)[^\\n]*EXPECTED_HEAD_SHA: '+m.headSha+'\\r?(?:\\n|$)').test(clean)||!new RegExp('(?:^|\\n)[^\\n]*PR_NUMBER: '+m.pr+'\\r?(?:\\n|$)').test(clean)||!new RegExp('(?:^|\\n)[^\\n]*EXPECTED_SOURCE_BASE_SHA: '+m.baseSha+'\\r?(?:\\n|$)').test(clean)||!clean.includes('MID_SOURCE_CLAIM_MID_CLAIM_POLICY_UNVERIFIED'))fail('BOT_ASSOCIATION');
 return{treeSha:synthetic.tree.sha,syntheticSha:synthetic.sha,baseSha:m.baseSha};
}
// Advanced states are observation-only; never request another publisher run.
export async function readAdvancedRecoveryDelivery(api,m,c,main,stable){
 const mainSha=main.object.sha,stableSha=stable.object.sha;
 let zipSha=mainSha,stage='zip-observed';
 if(stableSha!==m.baseSha){
  if(stableSha!==mainSha)fail('MERGE_DRIFT');
  const installed=await get(api,repo('git/commits/'+mainSha));
  if(installed.sha!==mainSha||installed.parents?.length!==1||!SHA.test(installed.parents[0].sha))fail('DELIVERY_INSTALL');
  zipSha=installed.parents[0].sha;stage='promotion-observed';
 }
 const delta=await get(api,repo('compare/'+c.sha+'...'+zipSha));
 if(delta.status!=='ahead'||delta.ahead_by!==1||delta.behind_by!==0||delta.total_commits!==1||delta.commits?.length!==1||delta.commits[0].sha!==zipSha||delta.commits[0].parents?.length!==1||delta.commits[0].parents[0].sha!==c.sha||delta.files?.length!==1||delta.files[0].filename!=='MID-professional-replacement.zip'||!['added','modified'].includes(delta.files[0].status))fail('DELIVERY_ZIP');
 if(await recoveryPublisherState(api,m)!=='track-only')fail('DELIVERY_PUBLISHER');
 if(stage==='promotion-observed'){
  const list=await get(api,repo('actions/runs?head_sha='+zipSha+'&per_page=100'));
  if(!positive(list.total_count)||list.total_count>=100||list.workflow_runs?.length!==list.total_count)fail('DELIVERY_INVENTORY');
  const runs=list.workflow_runs.filter(r=>r.path==='.github/workflows/install-mid.yml'&&r.event==='workflow_dispatch');
  if(runs.length!==1)fail('DELIVERY_INSTALLER');
  const r=runs[0];
  if(r.head_sha!==zipSha||r.status!=='completed'||r.conclusion!=='success'||!positive(r.id)||!positive(r.run_attempt)||r.repository?.id!==RID||r.repository.full_name!==REPO)fail('DELIVERY_INSTALLER');
  const jobs=await get(api,repo('actions/runs/'+r.id+'/jobs?per_page=100'));
  if(!Array.isArray(jobs.jobs)||jobs.total_count!==jobs.jobs.length||jobs.total_count>=100||new Set(jobs.jobs.map(j=>j.id)).size!==jobs.total_count||new Set(jobs.jobs.map(j=>j.name)).size!==jobs.total_count||jobs.jobs.some(j=>j.run_id!==r.id||j.run_attempt!==r.run_attempt||j.head_sha!==zipSha||j.status!=='completed'))fail('DELIVERY_JOBS');
  const mandatory=['Release-ZIP prüfen und immutable Snapshot vorbereiten','Release-Core, Build, Audit und iOS prüfen',...[1,2,3,4].map(n=>'Release-Core-Regression · core-'+n+'/4'),'Release-Heavy · heavy-mountain-visual ·','Release-Heavy · heavy-native-map ·','Release-Heavy · heavy-browser-state ·',...[1,2,3].map(n=>'Release-Heavy · heavy-unified-map · '+n+'/3'),'Vollständig geprüften Release sammeln und committen','Geprüften MID-Worker sicher automatisch veröffentlichen','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren'];
  if(mandatory.some(name=>!jobs.jobs.some(j=>j.name===name&&j.conclusion==='success'))||!jobs.jobs.some(j=>/^MID auf GitHub Pages veröffentlichen · Versuch [123]$/.test(j.name)&&j.conclusion==='success'))fail('DELIVERY_GATES');
 }
 const [againMain,againStable]=await Promise.all([get(api,repo('git/ref/heads/main')),get(api,repo('git/ref/heads/mid-stable'))]);
 if(!same(againMain,main)||!same(againStable,stable)||await recoveryPublisherState(api,m)!=='track-only')fail('DELIVERY_DRIFT');
 return {...c,trackOnly:true,deliveryStage:stage,packageSha:zipSha};
}

// Read-only bounded reconciliation after the single protected merge request.
// No additional claim, merge, or rerun is performed by either helper.
export async function readRecoveryMerged(api,m,plan,merge,ref,recordSha,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
 const own=r=>r?.id===RID&&r.full_name===REPO;
 const delays=[1000,2000,4000];
 for(let i=0;i<=delays.length;i++){
  const [pr,main,stable,claim]=await Promise.all([get(api,repo('pulls/'+m.pr)),get(api,repo('git/ref/heads/main')),get(api,repo('git/ref/heads/mid-stable')),get(api,repo('git/ref/'+ref.slice(5)))]);
  if(claim.ref!==ref||claim.object?.type!=='commit'||claim.object.sha!==recordSha)fail('CLAIM_READBACK');
  if(pr?.number!==m.pr||pr.draft!==false||pr.head?.sha!==m.headSha||pr.base?.sha!==m.baseSha||pr.base?.ref!=='main'||!own(pr.head?.repo)||!own(pr.base?.repo)||typeof pr.head.ref!=='string'||!/^(chatgpt|codex|claude)\/v\d+\.\d+\.\d+\.\d+-[a-zA-Z0-9._-]+$/.test(pr.head.ref))fail('MERGE_IDENTITY');
  if(main.ref!=='refs/heads/main'||main.object?.type!=='commit'||!SHA.test(main.object.sha)||stable.ref!=='refs/heads/mid-stable'||stable.object?.type!=='commit'||!SHA.test(stable.object.sha))fail('MERGE_DRIFT');
  if(pr.state==='open'&&pr.merged===false){
   if(main.object.sha!==m.baseSha||stable.object.sha!==m.baseSha)fail('MERGE_DRIFT');
   if(merge&&!(merge.status===200&&merge.data?.merged===true&&SHA.test(merge.data.sha)))fail('MERGE_UNCONFIRMED');
   if(i===delays.length)fail('MERGE_UNCONFIRMED');
   await wait(delays[i]);continue;
  }
  if(pr.state!=='closed'||pr.merged!==true||!SHA.test(pr.merge_commit_sha??'')||pr.merged_by?.login!=='mid-release-bot-meteomartini[bot]'||pr.merged_by.type!=='Bot'||pr.merged_by.id!==333327823)fail('MERGE_UNCONFIRMED');
  const c=await get(api,repo('git/commits/'+pr.merge_commit_sha));
  if(c.sha!==pr.merge_commit_sha||c.tree?.sha!==plan.treeSha||!same(c.parents?.map(x=>x.sha),[m.baseSha]))fail('MERGE_TREE');
  if(merge&&!(merge.status===200&&merge.data?.merged===true&&merge.data.sha===c.sha))fail('MERGE_DRIFT');
  if(main.object.sha!==c.sha||stable.object.sha!==m.baseSha)return readAdvancedRecoveryDelivery(api,m,c,main,stable);
  return c;
 }
 fail('MERGE_UNCONFIRMED');
}
export async function recoveryPublisherState(api,m){
 const own=r=>r?.id===RID&&r.full_name===REPO;
 const run=await get(api,repo('actions/runs/'+m.failedBotRunId));
 const validate=r=>r?.id===m.failedBotRunId&&r.workflow_id===358777143&&r.path==='.github/workflows/agent-source-release.yml'&&r.event==='workflow_run'&&r.head_branch==='main'&&r.head_sha===m.baseSha&&own(r.repository)&&own(r.head_repository)&&positive(r.run_attempt);
 if(!validate(run))fail('PUBLISHER_IDENTITY');
 const attempt=await get(api,repo('actions/runs/'+run.id+'/attempts/'+run.run_attempt));
 if(!validate(attempt)||attempt.run_attempt!==run.run_attempt||attempt.status!==run.status||attempt.conclusion!==run.conclusion)fail('PUBLISHER_DRIFT');
 if(run.run_attempt===1&&run.status==='completed'&&run.conclusion==='failure')return 'resume-once';
 if(run.run_attempt===2&&((['queued','in_progress','waiting','requested','pending'].includes(run.status)&&run.conclusion===null)||(run.status==='completed'&&run.conclusion==='success')))return 'track-only';
 fail('PUBLISHER_STATE');
}
// Independent create-only continuation reservation. The key is global to the
// original publisher run, not to the current PR, controller, approval or retry.
export function publisherContinuationRef(m){
 if(!positive(m?.failedBotRunId))fail('RESUME_SCOPE');
 return 'refs/tags/mid-cd-claims/publisher-resume/'+hash(JSON.stringify([RID,358777143,m.failedBotRunId,1]));
}
export async function verifyPublisherContinuation(api,ref,recordSha){
 const observed=await get(api,repo('git/ref/'+ref.slice(5)));
 if(observed.ref!==ref||observed.object?.sha!==recordSha||observed.object?.type!=='commit')fail('RESUME_CLAIM_READBACK');
}
export async function reservePublisherContinuation(api,m,recordSha){
 if(typeof recordSha!=='string'||!SHA.test(recordSha))fail('RESUME_SCOPE');
 const ref=publisherContinuationRef(m);
 // The immutable recovery record already binds the source, publisher run,
 // source tree and native approval. No duplicate record or mutable lock.
 const claim=await api('POST',repo('git/refs'),{ref,sha:recordSha});
 if(claim.status!==201||claim.data?.ref!==ref||claim.data?.object?.sha!==recordSha||claim.data?.object?.type!=='commit')fail('RESUME_CLAIM_UNKNOWN');
 await verifyPublisherContinuation(api,ref,recordSha);
 return ref;
}
export async function recover(api,m,host,pins){
 const plan=await preflight(api,m,host);if(m.operation!=='recover')fail('OPERATION');
 const scope=await get(api,'installation/repositories?per_page=100');
 if(scope.total_count!==1||scope.repositories?.length!==1||scope.repositories[0].id!==RID||scope.repositories[0].full_name!==REPO)fail('APP_SCOPE');
 const app=await get(api,'apps/mid-release-bot-meteomartini');if(app.id!==5059236)fail('APP_ID');
 const live=await Promise.all([28565059,28564924].map(id=>get(api,repo('rulesets/'+id))));policies(live,pins);
 const bytes=JSON.stringify({schema:'mid.recovery-reservation.v1',manifest:m,treeSha:plan.treeSha,approval:challenge(m,host.rootSha)});
 const blob=await api('POST',repo('git/blobs'),{content:bytes,encoding:'utf-8'});
 const blobSha=createHash('sha1').update('blob '+Buffer.byteLength(bytes)+'\0'+bytes).digest('hex');if(blob.status!==201||blob.data.sha!==blobSha)fail('RECORD');
 const tree=await api('POST',repo('git/trees'),{tree:[{path:'recovery.json',mode:'100644',type:'blob',sha:blobSha}]});if(tree.status!==201||!SHA.test(tree.data.sha))fail('RECORD');
 const record=await api('POST',repo('git/commits'),{message:'MID recovery '+hash(bytes),tree:tree.data.sha,parents:[m.baseSha]});if(record.status!==201||!SHA.test(record.data.sha)||record.data.tree?.sha!==tree.data.sha||!same(record.data.parents?.map(x=>x.sha),[m.baseSha]))fail('RECORD');
 // Reservation does not include run ID/attempt: restarting must not replenish it.
 const ref='refs/tags/mid-cd-claims/recovery/'+hash(JSON.stringify([m.pr,m.baseSha,m.headSha]));
 const claim=await api('POST',repo('git/refs'),{ref,sha:record.data.sha});
 if(claim.status!==201||claim.data.ref!==ref||claim.data.object?.sha!==record.data.sha||claim.data.object?.type!=='commit')fail('CLAIM_UNKNOWN');
 const observed=await get(api,repo('git/ref/'+ref.slice(5)));if(observed.ref!==ref||observed.object?.sha!==record.data.sha||observed.object?.type!=='commit')fail('CLAIM_READBACK');
 const again=await preflight(api,m,host);if(!same(plan,again))fail('FINAL_DRIFT');
 policies(await Promise.all([28565059,28564924].map(id=>get(api,repo('rulesets/'+id)))),pins);
 // Exactly one merge PUT; after any uncertain result only GET reconciliation.
 let merge;try{merge=await api('PUT',repo('pulls/'+m.pr+'/merge'),{merge_method:'squash',sha:m.headSha,commit_title:'MID Agent-Release PR #'+m.pr})}catch{}
 const c=await readRecoveryMerged(api,m,plan,merge,ref,record.data.sha);
 if(c.trackOnly)return{schema:'mid.recovery-result.v1',mergeSha:c.sha,treeSha:plan.treeSha,claimRef:ref,resumeRequested:false,deliveryStage:c.deliveryStage,releaseAuthorized:false,stablePromoted:false};
 const publisher=await recoveryPublisherState(api,m);
 if(publisher==='track-only')return{schema:'mid.recovery-result.v1',mergeSha:c.sha,treeSha:plan.treeSha,claimRef:ref,resumeRequested:false,releaseAuthorized:false,stablePromoted:false};
 // Reconcile immutable claim, merge and refs before reserving continuation.
 const current=await readRecoveryMerged(api,m,plan,merge,ref,record.data.sha);
 if(current.sha!==c.sha)fail('MERGE_DRIFT');
 if(current.trackOnly||await recoveryPublisherState(api,m)!=='resume-once')return{schema:'mid.recovery-result.v1',mergeSha:c.sha,treeSha:plan.treeSha,claimRef:ref,resumeRequested:false,...(current.deliveryStage?{deliveryStage:current.deliveryStage}:{}),releaseAuthorized:false,stablePromoted:false};
 // A successful POST /git/refs grants one cooperative continuation only.
 // A collision, lost response or invalid readback never grants another POST.
 policies(await Promise.all([28565059,28564924].map(id=>get(api,repo('rulesets/'+id)))),pins);
 const resumeClaimRef=await reservePublisherContinuation(api,m,record.data.sha);
 const latest=await readRecoveryMerged(api,m,plan,merge,ref,record.data.sha);
 if(latest.sha!==c.sha)fail('MERGE_DRIFT');
 const trackResult={schema:'mid.recovery-result.v1',mergeSha:c.sha,treeSha:plan.treeSha,claimRef:ref,resumeClaimRef,resumeRequested:false,...(latest.deliveryStage?{deliveryStage:latest.deliveryStage}:{}),releaseAuthorized:false,stablePromoted:false};
 if(latest.trackOnly)return trackResult;
 policies(await Promise.all([28565059,28564924].map(id=>get(api,repo('rulesets/'+id)))),pins);
 await verifyPublisherContinuation(api,resumeClaimRef,record.data.sha);
 if(await recoveryPublisherState(api,m)!=='resume-once')return trackResult;
 // GitHub has no documented attempt-CAS for rerun-failed-jobs. Native manual
 // reruns or other callers outside this claim protocol must not run in parallel.
 const resumed=await api('POST',repo('actions/runs/'+m.failedBotRunId+'/rerun-failed-jobs'),{});
 if(resumed.status!==201)fail('RESUME_UNKNOWN');
 return{...trackResult,resumeRequested:true};
}
export async function cli(env=process.env){
 const m=manifest(env.MID_RECOVERY_MANIFEST??'');
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_EVENT_NAME!=='workflow_dispatch'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/release-train-preflight.yml@refs/heads/'+ROOT||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA)fail('HOST');
 const h={repository:env.GITHUB_REPOSITORY,repositoryId:env.GITHUB_REPOSITORY_ID,ref:env.GITHUB_REF,protected:env.GITHUB_REF_PROTECTED,rootSha:env.GITHUB_SHA,runId:Number(env.GITHUB_RUN_ID),attempt:env.GITHUB_RUN_ATTEMPT,environmentId:env.MID_RECOVERY_ENVIRONMENT_ID};
 if(env.MID_RECOVERY_PHASE==='challenge'){
  const text=challenge(m,h.rootSha);console.log(text);
  if(env.GITHUB_OUTPUT)await appendFile(env.GITHUB_OUTPUT,'operation='+m.operation+'\nchallenge='+text+'\n');return;
 }
 const api=client(env.GH_TOKEN);
 if(env.MID_RECOVERY_PHASE==='observe'){
  if(m.operation!=='recover')fail('OPERATION');
  await preflight(api,m,h,{readOnlyObservation:true});console.log('Complete read-only Source/PR/review/tree/bot-log preflight verified; no approval or write authority.');return;
 }
 if(env.MID_RECOVERY_PHASE==='preflight'){if(m.operation!=='recover')fail('OPERATION');await preflight(api,m,h);console.log('Native owner approval and pinned recovery preflight verified.');return}
 if(env.MID_RECOVERY_PHASE!=='execute')fail('PHASE');
 const pins=JSON.parse(await readFile(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url),'utf8')).rules;
 const result=await recover(api,m,h,pins);await writeFile(env.MID_RECOVERY_RESULT,JSON.stringify(result,null,2)+'\n',{flag:'wx',mode:0o600});console.log(JSON.stringify(result));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)cli().catch(e=>{console.error(/^MID_RECOVERY_[A-Z_]+$/.test(e?.message??'')?e.message:'MID_RECOVERY_UNVERIFIED');process.exitCode=1});
