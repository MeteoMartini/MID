import {nativeCandidateRun,nativeGitError,nativeGitDiagnostic} from './native-git-transport.mjs';
import {collectOwnerPremergeABAdmission,ownerABFailureCodes} from './native-ab-admission.mjs';
// Existing protected maintenance root: exact Worker counterrelease incidents.
// Candidate pins preserve the historical .604/.607/.609 authorities.
// Candidate code is loaded only after ordinary Source/review preflight and
// exact owner-reviewed file/blob pins. No npm install or candidate build here.
import {mkdtempSync,lstatSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const REPO='MeteoMartini/MID';
const workerIncidents=[
 {pr:1191,base:'ca957d0899ccb6b84c7fff307e7b273b3c924361',stable:'b9ec2e1413b58fe59d6aa17ae1b98e9100d47683',
  version:'0.9.85.609',baseVersion:'0.9.85.608',publisher:49289254162,installer:49289628674,source:49286464151,
  branch:'codex/v0.9.85.609-worker-visibility',workflow:'cc8aa27e55a2360f84c9748e9f74a746b1ee2c4f',fileCount:31},
 {pr:1196,base:'d989ce1450c3c14a9b09e0d77365e681ddd02c7e',stable:'720cbb39a3689ca87e307f170053fea8ffc1bde6',
  version:'0.9.85.612',baseVersion:'0.9.85.611',publisher:49376023707,installer:49376242214,source:49370035816,
  branch:'codex/v0.9.85.612-independent-worker-compatibility',workflow:'c0aa1886ceda736f9831b571d37a136e17ab7546',fileCount:15},
 {pr:1198,base:'d415c8905de1051afc4252db3dad627295030c80',stable:'720cbb39a3689ca87e307f170053fea8ffc1bde6',
  version:'0.9.85.613',baseVersion:'0.9.85.612',publisher:49389596040,installer:49392855635,source:49384453065,
  publisherPath:'.github/workflows/release-train-preflight.yml',publisherHead:'6d35d56f33cbdfc336b14a1e7e6942abdc3343a6',publisherBranch:'chatgpt/v0.9.85.562-protected-recovery',publisherEvent:'workflow_dispatch',
  branch:'codex/v0.9.85.613-native-data-cutover',workflow:'c0aa1886ceda736f9831b571d37a136e17ab7546',fileCount:51},
 {pr:1207,base:'08d036d9181660527096d81b0b5ec61491e495d5',stable:'377b6e473eb8f705292a1cec4048cfa436224362',
  version:'0.9.85.616',baseVersion:'0.9.85.615',publisher:49515484158,installer:49515866348,source:49512646703,
  branch:'codex/v0.9.85.616-native-browser-predeploy-recovery',workflow:'d5c0667f66d7dbd864a7becf0043335a579d3cf7',fileCount:32},
];
function workerContext(m,stable){
 return workerIncidents.find(i=>m.operation==='recover'&&m.pr===i.pr&&m.baseSha===i.base&&(stable===undefined||stable===i.stable));
}
export function workerSourceWorkflowBlob(m){return workerContext(m)?.workflow;}

const fail=s=>{throw Error('MID_RECOVERY_WORKER_'+s)},sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const cache=new Map(),downloads=new Map();
// One process-local, read-only projection of SHA-addressed Git commit facts.
// Fresh PR, ref, approval, ruleset, run, artifact and signed-commit checks
// remain on the live adapter. Explicit pins restrict this to the .616 case.
const browserCommitCaches=new WeakMap();
export function browserCommitReader(read, immutableShas, memory=new Map()){
 if(typeof read!=='function'||!Array.isArray(immutableShas)||immutableShas.length<1||immutableShas.length>7||
    new Set(immutableShas).size!==immutableShas.length||immutableShas.some(x=>!sha(x))||!(memory instanceof Map))fail('IMMUTABLE_READER');
 const permitted=new Set(immutableShas);
 return async path=>{
  const match=typeof path==='string'&&/^git\/commits\/([a-f0-9]{40})$/.exec(path);
  if(!match||!permitted.has(match[1]))return read(path);
  const objectSha=match[1];
  if(!memory.has(objectSha)){
   if(memory.size>=7)fail('IMMUTABLE_BUDGET');
   // Cache only the immutable object fields used by the existing verifier.
   // No author/signature verification, ref, PR, run, or artifact status is
   // cached. Leave a rejected promise terminal within this reader.
   memory.set(objectSha,Promise.resolve().then(async()=>{
    const c=await read(path);
    if(c?.sha!==objectSha||!sha(c.tree?.sha)||!Array.isArray(c.parents)||c.parents.length>2||
       c.parents.some(p=>!sha(p?.sha))||new Set(c.parents.map(p=>p.sha)).size!==c.parents.length||
       typeof c.message!=='string')fail('IMMUTABLE_COMMIT');
    return {sha:c.sha,tree:{sha:c.tree.sha},parents:c.parents.map(p=>({sha:p.sha})),message:c.message};
   }));
  }
  return structuredClone(await memory.get(objectSha));
 };
}
function browserRecoveryRead(api,m,incident,synthetic){
 if(incident.pr!==1207)return p=>read(api,p);
 let memory=browserCommitCaches.get(api);
 if(!memory){memory=new Map();browserCommitCaches.set(api,memory);}
 const pins=[incident.base,incident.stable,'824f20cf0ec4543e189ff9add6b64d9caf8247e4',
  'a9f0fd87b1b55a68e363f239edfe7a80bea1847a','ce37af2a3640ff40ffe4d38dfd4579c7676e16e8',m.headSha,synthetic.sha];
 return browserCommitReader(p=>read(api,p),pins,memory);
}
function pins(m){
 const record=JSON.parse(readFileSync(new URL('./worker-candidate-pins.json',import.meta.url),'utf8'));
 return m.pr===1207?record.browserPredeploy:m.pr===1198?record.independentPages:m.pr===1196?record.independent:record;
}
// Preserve the runner's existing HTTPS transport, never production identity,
// credentials, Git injection or certificate-verification bypass settings.
export function nativeCandidateEnvironment(parent,home){
 const allowed=['PATH','HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','NO_PROXY','http_proxy','https_proxy','all_proxy','no_proxy','SSL_CERT_FILE','SSL_CERT_DIR','GIT_SSL_CAINFO'];
 for(const key of allowed.filter(k=>/^(?:https?|all)_proxy$/i.test(k))){
  const value=parent[key];if(typeof value!=='string'||!value)continue;
  let parsed;try{parsed=new URL(value.includes('://')?value:'http://'+value);}catch{fail('PROXY_CONFIG');}
  if(parsed.username||parsed.password)fail('PROXY_CREDENTIALS');
 }
 return {...Object.fromEntries(allowed.filter(k=>typeof parent[k]==='string'&&parent[k]).map(k=>[k,parent[k]])),HOME:home,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_TERMINAL_PROMPT:'0'};
}
export function nativeRecoveryDiagnostic(stage,error){
 if(!['candidate_checkout','collector_import','artifact_download','full_ab_evidence'].includes(stage))throw Error('MID_RECOVERY_WORKER_DIAGNOSTIC_STAGE');
 const stderr=typeof error?.stderr==='string'?error.stderr:Buffer.isBuffer(error?.stderr)?error.stderr.toString('utf8'):'';
 const http=stderr.match(/\bHTTP ([1-5][0-9]{2})\b/),message=typeof error?.message==='string'?error.message:'';
 const git=nativeGitDiagnostic(error);
 const family=/^MID_(?:NATIVE_REPAIR|NATIVE_COUNTERRELEASE|PREMERGE_AB|PROTECTED_AB)_/.exec(message)?.[0]??(message.startsWith('Gate parity observation rejected:')?'GATE_PARITY':null);
 return {schema:'mid.native-recovery-diagnostic.v1',stage,errorClass:['Error','TypeError','RangeError','SyntaxError'].includes(error?.name)?error.name:'OTHER',code:['ENOENT','EACCES','ENOBUFS','ETIMEDOUT','ERR_MODULE_NOT_FOUND'].includes(error?.code)?error.code:null,status:Number.isInteger(error?.status)&&error.status>=0&&error.status<=255?error.status:null,httpStatus:http?Number(http[1]):null,...(git?{gitOperation:git.operation,gitCause:git.cause}:{}),reason:git?'GIT':(ownerABFailureCodes.has(message)||['MID_RECOVERY_REQUEST','MID_RECOVERY_REQUEST_LIMIT','MID_RECOVERY_REQUEST_BUDGET','MID_RECOVERY_REQUEST_PATH','MID_RECOVERY_REQUEST_METHOD'].includes(message))?message:/Could not resolve host/.test(stderr)?'DNS':/SSL certificate problem/.test(stderr)?'TLS':/Failed to connect/.test(stderr)?'CONNECTION':/unknown flag/.test(stderr)?'CLI_CAPABILITY':family};
}
async function nativePhase(stage,run){try{return await run();}catch(e){const error=nativeGitError(e);console.error(JSON.stringify(nativeRecoveryDiagnostic(stage,error)));throw error;}}
// Legacy manifest field failedBotRunId binds the ONE original successful
// publisher whose .608 Installer failed; the new fan-in correctly holds refs
// before any token minting and must never manufacture a failed merge.
export function verifyWorkerIncidentPublisher(m,run){
 const incident=workerContext(m);
 if(!incident||m.failedBotRunId!==incident.publisher||m.sourceRunId===incident.source||!Number.isSafeInteger(m.sourceRunId)||m.sourceRunId<1||run?.id!==incident.publisher||run.run_attempt!==1||run.path!==(incident.publisherPath??'.github/workflows/agent-source-release.yml')||run.head_sha!==(incident.publisherHead??incident.stable)||run.head_branch!==(incident.publisherBranch??'main')||run.event!==(incident.publisherEvent??'workflow_run')||run.status!=='completed'||run.conclusion!=='success'||run.repository?.id!==1305110795||run.repository.full_name!==REPO||run.head_repository?.id!==1305110795||run.head_repository.full_name!==REPO)fail('ORIGINAL_PUBLISHER');
 return {originalPublisherRunId:incident.publisher,failedInstallerRunId:incident.installer,releaseAuthorized:false,writeAuthorized:false};
}
export function nativeIncident(m,stable){return Boolean(workerContext(m,stable));}
export function validateNativeCandidatePins(m,pr,files,p=pins(m)){
 const incident=workerContext(m);
 if(!incident||p?.schema!=='mid.worker-recovery-candidate.v1'||p.baseSha!==incident.base||p.stableSha!==incident.stable||p.pr!==incident.pr||m.headSha!==p.headSha||!sha(p.headSha)||!sha(p.treeSha)||!Array.isArray(p.files)||p.files.length!==incident.fileCount||new Set(p.files.map(f=>f.path)).size!==p.files.length)fail('PINS');
 if(pr.number!==incident.pr||pr.head?.sha!==p.headSha||pr.base?.sha!==incident.base||pr.base?.ref!=='main'||pr.head?.ref!==incident.branch||pr.head?.repo?.id!==1305110795||pr.base?.repo?.id!==1305110795||pr.head?.repo?.full_name!==REPO||pr.base?.repo?.full_name!==REPO||pr.state!=='open'||pr.merged!==false||pr.draft!==false||pr.changed_files!==p.files.length||!Array.isArray(files)||files.length!==p.files.length||new Set(files.map(x=>x.filename)).size!==p.files.length)fail('FILES');
 for(const expected of p.files){
  if(typeof expected.path!=='string'||expected.path.includes('..')||!sha(expected.sha))fail('PIN_PATH');
  const f=files.find(x=>x.filename===expected.path);
  if(!f||f.sha!==expected.sha||!['added','modified'].includes(f.status)||f.previous_filename!==undefined)fail('FILE_BLOB');
 }
 return p;
}
function candidate(m){
 const p=pins(m);if(!p||m.headSha!==p.headSha)fail('HEAD');
 if(cache.has(m.headSha))return cache.get(m.headSha);
 const dir=mkdtempSync(join(tmpdir(),'mid-native-root-'));
 const env=nativeCandidateEnvironment(process.env,dir);
 const run=nativeCandidateRun(dir,env);
 const git=(...args)=>run('git',args,{cwd:dir,encoding:'utf8',timeout:60000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}).trim();
 try{
  git('init','-q','--template=');git('config','core.hooksPath','/dev/null');git('remote','add','origin','https://github.com/'+REPO+'.git');git('fetch','--no-tags','--depth=1','origin',m.headSha);git('checkout','-q','--detach',m.headSha);
  if(git('rev-parse','HEAD')!==p.headSha||git('rev-parse','HEAD^{tree}')!==p.treeSha)fail('GIT');
  for(const f of p.files){const path=resolve(dir,f.path);if(!path.startsWith(dir+'/')||!lstatSync(path).isFile())fail('LOCAL_PATH');const bytes=readFileSync(path),hash=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(hash!==f.sha)fail('LOCAL_BLOB');}
  const value={dir,run,git,import:async path=>import(pathToFileURL(join(dir,path)).href)};cache.set(m.headSha,value);return value;
 }catch(e){console.error(JSON.stringify(nativeRecoveryDiagnostic('candidate_checkout',e)));rmSync(dir,{recursive:true,force:true});throw e;}
}
const repo=p=>'repos/'+REPO+'/'+p;
async function read(api,path){const r=await api('GET',repo(path));if(r.status!==200)fail('READ');return r.data;}
// In this one predeploy incident, ordinary A/B success is insufficient:
// the host must also have completed the exact read-only isolation smoke on
// the same real run attempt. The standard 25-job/payload gate remains intact.
export function verifyBrowserIsolationNativeAB(jobs,{runId,attempt,headSha}){
 const matches=jobs?.jobs?.filter(j=>j.name==='Aktuelle geschützte A/B-Basis prüfen');
 if(jobs?.total_count!==25||jobs.jobs.length!==25||matches?.length!==1)fail('BROWSER_ISOLATION');
 const job=matches[0];
 if((!Number.isSafeInteger(job.id)||job.id<1)||job.run_id!==runId||job.run_attempt!==attempt||job.head_sha!==headSha||job.status!=='completed'||job.conclusion!=='success'||!Array.isArray(job.steps))fail('BROWSER_ISOLATION');
 const steps=job.steps.filter(s=>s.name==='Exakte read-only Browserisolierung auf nativem Runner qualifizieren');
 const step=steps[0];
 if(steps.length!==1||(!Number.isSafeInteger(step?.number)||step.number<1)||step.status!=='completed'||step.conclusion!=='success')fail('BROWSER_ISOLATION');
 return {jobId:job.id,step:step.number};
}
export async function nativeRecoveryPlan(api,m,host,pr,synthetic,{load=candidate,pinned=pins(m),collect=collectOwnerPremergeABAdmission}={}){
 const incident=workerContext(m);if(!incident)fail('CONTEXT');
 const files=await read(api,'pulls/'+m.pr+'/files?per_page=100');
 validateNativeCandidatePins(m,pr,files,pinned);
 const code=await load(m),dependencies=await nativePhase('collector_import',async()=>({...await code.import('tools/ci/native-repair-admission.mjs'),...await code.import('tools/ci/protected-build-ab.mjs')}));
 const snapshot={schema:'mid.merge-outcome-snapshot.v1',scope:{schema:'mid.merge-outcome-scope.v1',number:m.pr,headSha:m.headSha,baseSha:m.baseSha,workflowSha:m.baseSha,branch:pr.head.ref,botRunId:m.failedBotRunId,botAttempt:1},syntheticSha:synthetic.sha,treeSha:synthetic.tree.sha,stableSha:incident.stable};
 const download=async id=>{
  if(!Number.isSafeInteger(id)||id<1)fail('ARTIFACT_ID');
  if(!downloads.has(id))downloads.set(id,nativePhase('artifact_download',()=>code.run('gh',['api','--hostname','github.com',repo('actions/artifacts/'+id+'/zip')],{encoding:null,timeout:60000,maxBuffer:40*1024*1024+1,stdio:['ignore','pipe','pipe']})));
  return downloads.get(id);
 };
 const ab=await nativePhase('full_ab_evidence',async()=>{const ab=await collect({snapshot,dependencies,root:code.dir,get:browserRecoveryRead(api,m,incident,synthetic),download,invoke:code.run,stage:'pre_merge',nativeRecovery:true});
 if(ab.schema!=='mid.premerge-ab-admission.v1'||ab.repository!==REPO||ab.repositoryId!==1305110795||ab.stage!=='pre_merge'||ab.applicable!==true||ab.exactPayloadBytesVerified!==true||ab.version!==incident.version||ab.sourceTree!==pinned.treeSha||!Number.isSafeInteger(ab.runId)||ab.runId<1||!Number.isSafeInteger(ab.attempt)||ab.attempt<1||ab.attempt>20||ab.ab?.state!=='FULL_REGRESSION_AB_OBSERVED'||ab.ab.slotsPerArm!==10||!Number.isSafeInteger(ab.ab.testExecutions)||ab.ab.testExecutions<1||ab.snapshot?.treeSha!==pinned.treeSha||ab.snapshot.scope.headSha!==m.headSha||ab.releaseAuthorized!==false||ab.reuseAuthorized!==false)fail('AB');return ab;});
 if(incident.pr===1207){
  const [run,jobs]=await Promise.all([read(api,'actions/runs/'+ab.runId),read(api,'actions/runs/'+ab.runId+'/attempts/'+ab.attempt+'/jobs?per_page=100')]);
  if(run.id!==ab.runId||run.run_attempt!==ab.attempt||run.head_sha!==m.headSha||run.status!=='completed'||run.conclusion!=='success')fail('BROWSER_ISOLATION');
  verifyBrowserIsolationNativeAB(jobs,{runId:ab.runId,attempt:ab.attempt,headSha:m.headSha});
 }
 return {kind:'verified-native-predeploy',stableSha:incident.stable,headSha:m.headSha,treeSha:pinned.treeSha,sourceRunId:m.sourceRunId,abRunId:ab.runId,abAttempt:ab.attempt,sourceTree:ab.sourceTree,rootSha:host.rootSha};
}
export async function reserveNativeSource(api,m,host,token,{load=candidate}={}){
 const incident=workerContext(m);if(!incident)fail('CONTEXT');
 const code=await load(m),{acquireAtomicClaim,githubClaimTransport}=await code.import('tools/ci/cd-atomic-claim.mjs');
 const transport=githubClaimTransport({token,baseSha:m.baseSha});
 const scope={kind:'source-merge',pr:m.pr,version:incident.baseVersion,epochSha:m.baseSha,baseSha:m.baseSha,headSha:m.headSha,round:0};
 const result=await acquireAtomicClaim({scope,owner:'native-recovery-source:'+host.runId+':1',...transport});
 if(result.acquired!==true)fail('SOURCE_RESERVATION');
 return result;
}
export async function dispatchNativeRecovery(api,m,host,mergeSha,token,{load=candidate,pinned=pins(m),receiptDir=process.env.RUNNER_TEMP,expectedSourceAttempt}={}){
 const incident=workerContext(m);if(!incident)fail('CONTEXT');
 const code=await load(m),{dispatchNativeInstallerOnce}=await code.import('tools/ci/native-installer-dispatch.mjs'),{acquireAtomicClaim,githubClaimTransport}=await code.import('tools/ci/cd-atomic-claim.mjs');
 const source=await read(api,'actions/runs/'+m.sourceRunId);
 if(source.id!==m.sourceRunId||source.head_sha!==m.headSha||source.status!=='completed'||source.conclusion!=='success'||!Number.isSafeInteger(source.run_attempt)||source.run_attempt<1||source.run_attempt>20||source.run_attempt!==expectedSourceAttempt)fail('SOURCE_ATTEMPT');
 const merge=await read(api,'git/commits/'+mergeSha);
 if(merge.parents?.length!==1||merge.parents[0].sha!==m.baseSha||merge.tree?.sha!==pinned.treeSha)fail('MERGE_TREE');
 // The canonical projection is computed from the independently fetched, actual
 // merge object, never from an alias for the previous Stable or old ZIP.
 code.git('fetch','--no-tags','--depth=1','origin',mergeSha);
 const projection=JSON.parse(code.run('python3',['-I','-B','-c','import json,sys;sys.path.insert(0,sys.argv[1]);from git_tree_source import source_identity;print(json.dumps(source_identity(sys.argv[2],sys.argv[3])))',join(code.dir,'tools/ci/git-native-shadow'),code.dir,mergeSha],{encoding:'utf8',timeout:30000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}));
 // workflowSha retains the production Source/claim epoch at actual PR base.
 // The separate recovery.rootSha binds the observed maintenance publisher HEAD;
 // its run, approval and signed claim owner are independently authenticated.
 const identity={schema:'mid.release-identity.v2',repository:REPO,repositoryId:1305110795,version:incident.version,pr:m.pr,baseSha:m.baseSha,headSha:m.headSha,mergeSha,mergeTreeSha:merge.tree.sha,workflowSha:m.baseSha,sourceRunId:m.sourceRunId,sourceAttempt:source.run_attempt,transport:{kind:'git-tree-v2',eventSha:mergeSha,projection:'mid.prebuild-source.v1',sourceInventorySha256:projection.sourceInventorySha256,sourcePaths:projection.sourcePaths,recovery:{stableSha:incident.stable,predecessorRunId:incident.installer,rootRunId:host.runId,rootSha:host.rootSha,failedBotRunId:m.failedBotRunId}}};
 const transport=githubClaimTransport({token,baseSha:mergeSha});
 const receipt=await dispatchNativeInstallerOnce({identity,branch:incident.branch,publisherRunId:host.runId,publisherAttempt:1,get:p=>api('GET',repo(p)),post:(p,b)=>api('POST',repo(p),b),acquire:(scope,owner)=>acquireAtomicClaim({scope,owner,...transport}),verifyClaim:async c=>{const verifier=githubClaimTransport({token,baseSha:mergeSha});await verifier.verifyPolicy();const r=await verifier.readRef(c.ref);if(r.ref!==c.ref||r.object?.type!=='commit'||r.object.sha!==c.commitSha)fail('DISPATCH_CLAIM');},recordReceipt:async r=>{const {writeFile}=await import('node:fs/promises');await writeFile(join(receiptDir,'mid-native-recovery-dispatch.json'),JSON.stringify(r,null,2)+'\n',{flag:'wx',mode:0o600});},pause:n=>new Promise(r=>setTimeout(r,n*1000))});
 return receipt;
}

export function verifyQualificationCheckout(m,pr,files,pinned,workspace){
 validateNativeCandidatePins(m,pr,files,pinned);
 for(const f of pinned.files){const path=resolve(workspace,f.path);if(!path.startsWith(resolve(workspace)+'/')||!lstatSync(path).isFile())fail('QA_PATH');const bytes=readFileSync(path),hash=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(hash!==f.sha)fail('QA_BLOB');}
 return {qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false,pinnedHeadSha:pinned.headSha,pinnedTreeSha:pinned.treeSha,fileBlobsVerified:true};
}
async function qualificationCli(env=process.env){
 const m={operation:'recover',pr:Number(env.PR_NUMBER),headSha:env.PR_HEAD,baseSha:env.PR_BASE};
 if(env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!=='1305110795'||env.GITHUB_EVENT_NAME!=='pull_request'||env.HEAD_REPO!==REPO||!workerContext(m)||!sha(env.PR_HEAD)||!sha(env.MID_RECOVERY_ROOT_SHA))fail('QA_HOST');
 const get=p=>JSON.parse(execFileSync('gh',['api','--hostname','github.com','--method','GET',repo(p)],{encoding:'utf8',timeout:20000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}));
 const root=await get('branches/chatgpt/v0.9.85.562-protected-recovery'),rule=await get('rulesets/28641040');
 if(root.name!=='chatgpt/v0.9.85.562-protected-recovery'||root.protected!==true||root.commit?.sha!==env.MID_RECOVERY_ROOT_SHA||rule.id!==28641040||rule.name!=='MID Protected Recovery Root'||rule.enforcement!=='active'||rule.target!=='branch'||rule.source!==REPO||rule.source_type!=='Repository'||JSON.stringify(rule.conditions?.ref_name)!==JSON.stringify({exclude:[],include:['refs/heads/chatgpt/v0.9.85.562-protected-recovery']})||JSON.stringify(rule.rules?.map(r=>r.type).sort())!==JSON.stringify(['deletion','non_fast_forward','update'])||(Object.hasOwn(rule,'bypass_actors')&&JSON.stringify(rule.bypass_actors)!==JSON.stringify([{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]))||!['2026-12-03T08:36:14.553Z','2026-12-03T09:36:14.553+01:00'].includes(rule.created_at)||!['2026-12-03T08:36:14.597Z','2026-12-03T09:36:14.597+01:00'].includes(rule.updated_at))fail('QA_ROOT_POLICY');
 const p=pins(m),pr=await get('pulls/'+m.pr),files=await get('pulls/'+m.pr+'/files?per_page=100');
 // This is QA admission only: the existing owner root's privileged preflight
 // still requires actual non-Draft Source, reviews, full A/B and native approval.
 const report=verifyQualificationCheckout(m,{...pr,draft:false},files,p,process.cwd());
 const after=await get('branches/chatgpt/v0.9.85.562-protected-recovery');if(after.commit?.sha!==env.MID_RECOVERY_ROOT_SHA||after.protected!==true)fail('QA_ROOT_DRIFT');console.log(JSON.stringify(report));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 if(process.argv[2]!=='qa-admission')throw Error('MID_RECOVERY_WORKER_QA_MODE');
 qualificationCli().catch(e=>{console.error(/^MID_RECOVERY_WORKER_[A-Z_]+$/.test(e?.message??'')?e.message:'MID_RECOVERY_WORKER_QA_UNVERIFIED');process.exitCode=1;});
}
