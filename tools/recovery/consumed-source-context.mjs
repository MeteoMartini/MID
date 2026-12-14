// Exact .607 incident adapter for the existing personally approved root.
// A consumed Source claim is historical provenance, NEVER a re-entry permit.
import {createHash} from 'node:crypto';
import {mkdtempSync,readFileSync,rmSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {nativeCandidateEnvironment} from './native-context.mjs';
import {nativeCandidateRun} from './native-git-transport.mjs';
const REPO='MeteoMartini/MID',RID=1305110795,BASE='a00739ef38c4b976a2eab23265c60161b4d2a430';
const FIRST=49206049075,OLD_HEAD='2402338c5a84e73bbee17989a6257084f1d5de0e';
const OLD_CLAIM='5bcbdf07311ccfc509311ecc82ddf7a86c40e48d',OLD_BLOB='2b85e00be6519d502eef8729f7798c73d8523ee0';
const OLD_REF='refs/tags/mid-cd-claims/v0.9.85.606/5e5ed96777075471c136b76961544d0a9bef58ecb8b7a5d8a6cd40aa838a0eae';
const fail=s=>{throw Error('MID_RECOVERY_CONSUMED_'+s)},sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s),pos=n=>Number.isSafeInteger(n)&&n>0;
const own=r=>r?.id===RID&&r.full_name===REPO,bot=r=>r?.id===333327823&&r.login==='mid-release-bot-meteomartini[bot]'&&r.type==='Bot';
const digest=(kind,x)=>createHash(kind).update(x).digest('hex');
const pins=()=>JSON.parse(readFileSync(new URL('./consumed-source-pins.json',import.meta.url),'utf8'));
const VERIFIERS=["tools/ci/premerge-ab-admission.mjs","tools/ci/protected-build-ab.mjs",".github/workflows/build-parity-qualification.yml","ci/github/workflows/build-parity-qualification.yml","tools/ci/native-installer-dispatch.mjs","tools/ci/native-recovery-authority.mjs","tools/ci/protected-source-attestation.mjs"];
const cache=new Map(),downloads=new Map();
const path=p=>'repos/'+REPO+'/'+p;
async function read(api,p){const r=await api('GET',path(p));if(r.status!==200)fail('READ');return r.data}
export function consumedSourceIncident(m,p=pins()){
 return m?.operation==='recover'&&m.pr===1181&&m.baseSha===BASE&&m.headSha===p.headSha;
}
function validatePins(p){
 if(p?.schema!=='mid.consumed-source-recovery-pins.v1'||p.pr!==1181||p.baseSha!==BASE||p.version!=='0.9.85.607'||!sha(p.headSha)||!sha(p.treeSha)||p.headSha===OLD_HEAD||p.originalFailedPublisher!==FIRST||!p.verifierBlobs||JSON.stringify(Object.keys(p.verifierBlobs).sort())!==JSON.stringify([...VERIFIERS].sort())||VERIFIERS.some(k=>!sha(p.verifierBlobs[k])))fail('PINS');
}
export function consumedRootPolicy(rule){
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(rule?.id!==28641040||rule.name!=='MID Protected Recovery Root'||rule.source!==REPO||rule.source_type!=='Repository'||rule.target!=='branch'||rule.enforcement!=='active'||!eq(rule.conditions?.ref_name,{exclude:[],include:['refs/heads/chatgpt/v0.9.85.562-protected-recovery']})||!eq(rule.rules?.map(x=>x.type).sort(),['deletion','non_fast_forward','update'])||(Object.hasOwn(rule,'bypass_actors')&&!eq(rule.bypass_actors,[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]))||!['2026-12-03T08:36:14.553Z','2026-12-03T09:36:14.553+01:00'].includes(rule.created_at)||!['2026-12-03T08:36:14.597Z','2026-12-03T09:36:14.597+01:00'].includes(rule.updated_at))fail('ROOT_POLICY');
 return true;
}
export function sourceClaimIdentity(head){
 if(!sha(head))fail('HEAD');
 const scope={kind:'source-merge',pr:1181,version:'0.9.85.606',epochSha:BASE,baseSha:BASE,headSha:head,round:0};
 return {scope,ref:'refs/tags/mid-cd-claims/v0.9.85.606/'+digest('sha256',JSON.stringify(Object.values(scope)))};
}
function blobBytes(f){
 if(f?.encoding!=='base64'||!sha(f.sha)||!pos(f.size)||f.size>8192||typeof f.content!=='string')fail('BLOB');
 const encoded=f.content.replace(/\r?\n/g,''),bytes=Buffer.from(encoded,'base64');
 if(bytes.length!==f.size||bytes.toString('base64')!==encoded||digest('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes]))!==f.sha)fail('BLOB');
 return bytes;
}
export async function inspectConsumedSourceClaim(api,head,publisher,{expectedCommit=null,expectedBlob=null}={}){
 const id=sourceClaimIdentity(head),r=await read(api,'git/ref/'+id.ref.slice(5));
 if(r.ref!==id.ref||r.object?.type!=='commit'||!sha(r.object.sha)||(expectedCommit&&r.object.sha!==expectedCommit))fail('CLAIM_REF');
 const c=await read(api,'commits/'+r.object.sha),v=c.commit?.verification;
 if(c.sha!==r.object.sha||!bot(c.author)||v?.verified!==true||v.reason!=='valid'||c.parents?.length!==1||c.parents[0].sha!==BASE||c.files?.length!==1||c.files[0].filename!=='.mid/cd-claim.json'||!['added','modified'].includes(c.files[0].status)||!sha(c.files[0].sha)||(expectedBlob&&c.files[0].sha!==expectedBlob))fail('CLAIM_COMMIT');
 const f=await read(api,'git/blobs/'+c.files[0].sha),bytes=blobBytes(f);
 const expected={schema:'mid.atomic-claim-record.v2',repository:REPO,...id,owner:'source-bot:'+publisher+':1',actionAuthorized:false,releaseAuthorized:false};
 if(f.sha!==c.files[0].sha||bytes.toString('utf8')!==JSON.stringify(expected,null,2)+'\n'||c.commit.message!=='MID CD claim '+digest('sha256',bytes))fail('CLAIM_BYTES');
 return {ref:id.ref,commitSha:c.sha,blobSha:f.sha,claimedAt:c.commit.author?.date};
}
function candidate(m){
 const p=pins();validatePins(p);if(!consumedSourceIncident(m,p))fail('SCOPE');
 if(cache.has(p.headSha))return cache.get(p.headSha);
 const dir=mkdtempSync(join(tmpdir(),'mid-consumed-source-')),env=nativeCandidateEnvironment(process.env,dir),run=nativeCandidateRun(dir,env);
 const git=(...args)=>run('git',args,{cwd:dir,encoding:'utf8',timeout:60000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}).trim();
 try{
  git('init','-q','--template=');git('config','core.hooksPath','/dev/null');git('remote','add','origin','https://github.com/'+REPO+'.git');git('fetch','--no-tags','--depth=1','origin',p.headSha);git('checkout','-q','--detach',p.headSha);
  if(git('rev-parse','HEAD')!==p.headSha||git('rev-parse','HEAD^{tree}')!==p.treeSha)fail('CHECKOUT');
  for(const [file,expected] of Object.entries(p.verifierBlobs)){const local=join(dir,file),stat=lstatSync(local);if(!stat.isFile()||stat.isSymbolicLink())fail('VERIFIER_BLOB');const bytes=readFileSync(local);if(digest('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes]))!==expected)fail('VERIFIER_BLOB')}
  const value={dir,run,git,import:p=>import(pathToFileURL(join(dir,p)).href)};cache.set(p.headSha,value);return value;
 }catch(e){rmSync(dir,{recursive:true,force:true});throw e}
}
// All following requests are reads. Exact same canonical Source claim is
// retained across original publisher, fresh owner approval and merge/dispatch.
export async function fenceConsumedSource(api,m,{pinned=pins()}={}){
 validatePins(pinned);if(!consumedSourceIncident(m,pinned)||!pos(m.sourceRunId)||!pos(m.failedBotRunId)||m.failedBotRunId===FIRST)fail('SCOPE');
 const [main,stable,pr,failed]=await Promise.all(['branches/main','branches/mid-stable','pulls/1181','actions/runs/'+m.failedBotRunId].map(p=>read(api,p)));
 if(main.name!=='main'||stable.name!=='mid-stable'||main.protected!==true||stable.protected!==true||main.commit?.sha!==BASE||stable.commit?.sha!==BASE)fail('REF_DRIFT');
 if(pr.number!==1181||pr.state!=='open'||pr.merged!==false||pr.draft!==false||pr.head?.sha!==pinned.headSha||pr.head?.ref!=='chatgpt/v0.9.85.607-utci-provenance-toolchain'||pr.base?.sha!==BASE||pr.base?.ref!=='main'||!own(pr.head?.repo)||!own(pr.base?.repo))fail('PR_DRIFT');
 if(failed.id!==m.failedBotRunId||failed.run_attempt!==1||failed.path!=='.github/workflows/agent-source-release.yml'||failed.event!=='workflow_run'||failed.head_sha!==BASE||failed.status!=='completed'||failed.conclusion!=='failure'||!own(failed.repository)||!own(failed.head_repository))fail('PUBLISHER');
 const current=await inspectConsumedSourceClaim(api,m.headSha,m.failedBotRunId);
 const original=await inspectConsumedSourceClaim(api,OLD_HEAD,FIRST,{expectedCommit:OLD_CLAIM,expectedBlob:OLD_BLOB});
 if(original.ref!==OLD_REF)fail('ORIGINAL_REF');
 for(const status of ['queued','in_progress','waiting']){
  const r=await read(api,'actions/workflows/315863138/runs?status='+status+'&per_page=100');
  if(r.total_count!==0||!Array.isArray(r.workflow_runs)||r.workflow_runs.length!==0)fail('ACTIVE_INSTALLER');
 }
 for(const p of ['git/ref/tags/v0.9.85.607','releases/tags/v0.9.85.607']){
  const r=await api('GET',path(p));if(r.status!==404||r.data?.message!=='Not Found'||typeof r.data.documentation_url!=='string')fail('PUBLICATION');
 }
 return {sourceClaim:current,originalClaim:original};
}
export function validateConsumedAdmission(ab,snapshot,pinned){
 if(ab?.schema!=='mid.premerge-ab-admission.v1'||ab.repository!==REPO||ab.repositoryId!==RID||ab.stage!=='pre_merge'||JSON.stringify(ab.snapshot)!==JSON.stringify(snapshot)||!pos(ab.runId)||!pos(ab.attempt)||ab.attempt>20||ab.applicable!==true||ab.exactPayloadBytesVerified!==true||ab.version!=='0.9.85.607'||ab.sourceTree!==pinned.treeSha||ab.releaseAuthorized!==false||ab.reuseAuthorized!==false||ab.ab?.state!=='FULL_REGRESSION_AB_OBSERVED'||ab.ab.slotsPerArm!==10||!pos(ab.ab.testExecutions))fail('AB');
 return true;
}
export async function consumedSourcePlan(api,m,host,pr,synthetic,{pinned=pins(),load=candidate}={}){
 validatePins(pinned);if(!consumedSourceIncident(m,pinned)||synthetic.tree?.sha!==pinned.treeSha)fail('PLAN_SCOPE');
 const before=await fenceConsumedSource(api,m,{pinned});
 for(const [file,expected] of Object.entries(pinned.verifierBlobs)){const f=await read(api,'contents/'+file+'?ref='+m.headSha);if(f.type!=='file'||f.path!==file||f.sha!==expected)fail('VERIFIER_BLOB')}
 const code=await load(m),{collectPremergeABAdmission}=await code.import('tools/ci/premerge-ab-admission.mjs');
 const snapshot={schema:'mid.merge-outcome-snapshot.v1',scope:{schema:'mid.merge-outcome-scope.v1',number:1181,headSha:m.headSha,baseSha:BASE,workflowSha:BASE,branch:pr.head.ref,botRunId:m.failedBotRunId,botAttempt:1},syntheticSha:synthetic.sha,treeSha:pinned.treeSha,stableSha:BASE};
 const ab=await collectPremergeABAdmission({snapshot,root:code.dir,get:p=>read(api,p),download:async id=>{
  if(!pos(id))fail('ARTIFACT');if(!downloads.has(id))downloads.set(id,code.run('gh',['api','--hostname','github.com',path('actions/artifacts/'+id+'/zip')],{encoding:null,timeout:60000,maxBuffer:41943041,stdio:['ignore','pipe','pipe']}));return downloads.get(id);
 },invoke:code.run,stage:'pre_merge'});
 validateConsumedAdmission(ab,snapshot,pinned);
 const after=await fenceConsumedSource(api,m,{pinned});if(JSON.stringify(before)!==JSON.stringify(after))fail('CLAIM_DRIFT');
 return {kind:'verified-consumed-source-607',headSha:m.headSha,treeSha:pinned.treeSha,sourceRunId:m.sourceRunId,sourceAttempt:1,abRunId:ab.runId,abAttempt:ab.attempt,rootSha:host.rootSha,...before};
}
export function validateDispatchSource(source,m,expectedSourceAttempt){
 if(expectedSourceAttempt!==1||source?.id!==m.sourceRunId||source.run_attempt!==expectedSourceAttempt||source.head_sha!==m.headSha||source.workflow_id!==358449552||source.path!=='.github/workflows/chatgpt-pr-gate.yml'||source.event!=='pull_request'||source.status!=='completed'||source.conclusion!=='success'||!own(source.repository)||!own(source.head_repository))fail('SOURCE_ATTEMPT');
 return true;
}
export async function dispatchConsumedSource(api,m,host,mergeSha,token,{load=candidate,pinned=pins(),expectedSourceAttempt}={}){
 const source=await read(api,'actions/runs/'+m.sourceRunId);
 validateDispatchSource(source,m,expectedSourceAttempt);
 const code=await load(m),{dispatchNativeInstallerOnce}=await code.import('tools/ci/native-installer-dispatch.mjs'),{acquireAtomicClaim,githubClaimTransport}=await code.import('tools/ci/cd-atomic-claim.mjs');
 const merge=await read(api,'git/commits/'+mergeSha);
 if(merge.parents?.length!==1||merge.parents[0].sha!==BASE||merge.tree?.sha!==pinned.treeSha)fail('MERGE_TREE');
 code.git('fetch','--no-tags','--depth=1','origin',mergeSha);
 const projection=JSON.parse(code.run('python3',['-I','-B','-c','import json,sys;sys.path.insert(0,sys.argv[1]);from git_tree_source import source_identity;print(json.dumps(source_identity(sys.argv[2],sys.argv[3])))',join(code.dir,'tools/ci/git-native-shadow'),code.dir,mergeSha],{encoding:'utf8',timeout:30000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}));
 const identity={schema:'mid.release-identity.v2',repository:REPO,repositoryId:RID,version:'0.9.85.607',pr:1181,baseSha:BASE,headSha:m.headSha,mergeSha,mergeTreeSha:pinned.treeSha,workflowSha:BASE,sourceRunId:m.sourceRunId,sourceAttempt:source.run_attempt,transport:{kind:'git-tree-v2',eventSha:mergeSha,projection:'mid.prebuild-source.v1',sourceInventorySha256:projection.sourceInventorySha256,sourcePaths:projection.sourcePaths,recovery:{stableSha:BASE,predecessorRunId:FIRST,rootRunId:host.runId,rootSha:host.rootSha,failedBotRunId:m.failedBotRunId}}};
 const t=()=>githubClaimTransport({token,baseSha:mergeSha});
 return dispatchNativeInstallerOnce({identity,branch:'chatgpt/v0.9.85.607-utci-provenance-toolchain',publisherRunId:host.runId,publisherAttempt:1,get:p=>api('GET',path(p)),post:(p,b)=>api('POST',path(p),b),acquire:(scope,owner)=>acquireAtomicClaim({scope,owner,...t()}),verifyClaim:async c=>{const x=t();await x.verifyPolicy();const r=await x.readRef(c.ref);if(r.ref!==c.ref||r.object?.sha!==c.commitSha||r.object?.type!=='commit')fail('DISPATCH_CLAIM')},recordReceipt:async r=>{const {writeFile}=await import('node:fs/promises');await writeFile(join(process.env.RUNNER_TEMP,'mid-native-recovery-dispatch.json'),JSON.stringify(r,null,2)+'\n',{flag:'wx',mode:0o600})},pause:n=>new Promise(r=>setTimeout(r,n*1000))});
}
