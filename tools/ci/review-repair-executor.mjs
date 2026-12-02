// Coordinator-side executor, using the existing GitHub connector, never a new
// workflow token or an extension of the Release App's agent-branch privileges.
import {createHash} from 'node:crypto';
import {collectReviewMitigationEvidence} from './review-halt-consumer.mjs';
const REPO='MeteoMartini/MID',SHA=/^[a-f0-9]{40}$/,HASH=/^[a-f0-9]{64}$/;
const digest=(bytes,algorithm='sha256')=>createHash(algorithm).update(bytes).digest('hex');
const blobSha=content=>digest('blob '+Buffer.byteLength(content)+'\0'+content,'sha1');
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error('MID_REPAIR_'+s)};
const flags={mergeAuthorized:false,releaseAuthorized:false,autoCloseThreads:false,externalCallsAuthorized:false};
const hold=reason=>({schema:'mid.review-repair.v1',state:'HOLD',reason,...flags});
const safe=p=>typeof p==='string'&&/^src\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.(?:ts|tsx|css)$/.test(p)&&!p.split('/').some(s=>s==='.'||s==='..')&&!/(?:^|\/)(?:auth|security|secrets|service-worker)(?:\/|\.)/i.test(p);
export function validateRepairPatch(patch,evidence,approvedPaths){
 const e=evidence;
 if(e?.state!=='REVIEW_MITIGATION_EVIDENCE_MATCHED_NO_AUTHORITY'||e.reason!=='AWAIT_AUTHENTICATED_RESERVATION_AND_INTAKE'||e.activeChangeRequests>0||!Number.isInteger(e.observedRounds)||e.observedRounds<0||e.observedRounds>=4||e.remainingObserved!==4-e.observedRounds)fail('HALT_OR_BUDGET_UNVERIFIED');
 if(!patch||patch.schema!=='mid.review-repair-patch.v1'||patch.pr!==e.pr||patch.headSha!==e.headSha||patch.baseSha!==e.baseSha||patch.version!==e.version||patch.reviewInventorySha256!==e.reviewInventorySha256||!HASH.test(patch.reviewInventorySha256??'')||!Array.isArray(approvedPaths)||approvedPaths.length<1||approvedPaths.length>5||new Set(approvedPaths).size!==approvedPaths.length||approvedPaths.some(p=>!safe(p))||!Array.isArray(patch.changes)||patch.changes.length<1||patch.changes.length>approvedPaths.length)fail('PATCH_SCOPE');
 const seen=new Set();let bytes=0;
 for(const c of patch.changes){
  if(!c||Object.keys(c).sort().join(',')!=='beforeBlobSha,content,path'||!safe(c.path)||!approvedPaths.includes(c.path)||seen.has(c.path)||!SHA.test(c.beforeBlobSha??'')||typeof c.content!=='string'||c.content.includes('\0')||Buffer.byteLength(c.content)>65536||(bytes+=Buffer.byteLength(c.content))>262144||blobSha(c.content)===c.beforeBlobSha)fail('PATCH_BYTES_OR_PATH');
  seen.add(c.path);
 }
 return digest(JSON.stringify(patch));
}
// The original head is the compare-and-swap boundary. A repair commit has ONE
// parent and carries the next budget trailer. With force:false two different
// repairs of the same head cannot both fast-forward. Budget and effect commit
// atomically, so no additional pre-claim or broad App branch bypass is needed.
export async function executeReviewRepair({evidenceInputs,patch,approvedPaths,transport}={}){
 if(!transport||['authorize','get','createBlob','createTree','createCommit','updateRef'].some(k=>typeof transport[k]!=='function'))return hold('TRANSPORT_UNAVAILABLE');
 let e,patchDigest;
 try{
  const actor=await transport.authorize();
  if(actor?.id!==75040651||actor.login!=='MeteoMartini'||!['admin','write','maintain'].includes(actor.permission))return hold('COORDINATOR_IDENTITY');
  // Always invoke the real native evidence collectors, never accept an input
  // boolean or a cached planner summary as permission to write.
  e=await collectReviewMitigationEvidence(evidenceInputs);
  if(e.state!=='REVIEW_MITIGATION_EVIDENCE_MATCHED_NO_AUTHORITY')return {...hold('NATIVE_HALT_OR_BUDGET_REQUIRED'),nativeReason:e.reason,nativeBudgetReason:e.budgetReason??null};
  patchDigest=validateRepairPatch(patch,e,approvedPaths);
 }catch{return hold('EVIDENCE_OR_PATCH_UNVERIFIED');}
 const inspect=async()=>{
  const now=await collectReviewMitigationEvidence(evidenceInputs);
  if(!equal(e,now))fail('FRESH_HALT_DRIFT');
  const ref=await transport.get('git/ref/heads/'+e.branch);
  if(ref?.ref!=='refs/heads/'+e.branch||ref.object?.type!=='commit'||ref.object.sha!==e.headSha)fail('HEAD_DRIFT');
 };
 let commitSha;
 try{
  await inspect();
  const head=await transport.get('git/commits/'+e.headSha);
  if(head?.sha!==e.headSha||!SHA.test(head.tree?.sha??''))fail('HEAD_COMMIT');
  const tree=await transport.get('git/trees/'+head.tree.sha+'?recursive=1');
  if(tree?.sha!==head.tree.sha||tree.truncated!==false||!Array.isArray(tree.tree)||tree.tree.length>12000||new Set(tree.tree.map(x=>x.path)).size!==tree.tree.length)fail('TREE_INCOMPLETE');
  for(const c of patch.changes){const old=tree.tree.find(x=>x.path===c.path);if(old?.type!=='blob'||old.mode!=='100644'||old.sha!==c.beforeBlobSha)fail('OLD_BLOB_DRIFT');}
  const entries=[];
  for(const c of patch.changes){const b=await transport.createBlob(c.content);if(b!==blobSha(c.content))fail('NEW_BLOB_UNVERIFIED');entries.push({path:c.path,mode:'100644',type:'blob',sha:b});}
  const treeSha=await transport.createTree(head.tree.sha,entries);if(!SHA.test(treeSha??''))fail('NEW_TREE_UNVERIFIED');
  const round=e.observedRounds+1;
  const message='MID bounded review repair PR #'+e.pr+'\n\nMID-Review-Mitigation: '+e.version+'/'+round+'-of-4\nMID-Review-Halt-Run: '+e.botRunId+'/'+e.botAttempt+'\nMID-Review-Inventory: '+e.reviewInventorySha256+'\nMID-Review-Patch: '+patchDigest;
  commitSha=await transport.createCommit(treeSha,e.headSha,message);if(!SHA.test(commitSha??''))fail('NEW_COMMIT_UNVERIFIED');
  const committed=await transport.get('git/commits/'+commitSha);
  if(committed?.sha!==commitSha||committed.tree?.sha!==treeSha||!equal(committed.parents?.map(p=>p.sha),[e.headSha])||committed.message!==message)fail('COMMIT_PARENT_OR_BUDGET_DRIFT');
  const written=await transport.get('git/trees/'+treeSha+'?recursive=1');
  const expected=new Map(tree.tree.filter(x=>x.type!=='tree').map(x=>[x.path,[x.mode,x.type,x.sha]]));
  entries.forEach(x=>expected.set(x.path,[x.mode,x.type,x.sha]));
  const actual=written?.tree?.filter(x=>x.type!=='tree');
  if(written?.sha!==treeSha||written.truncated!==false||!Array.isArray(actual)||actual.length!==expected.size||new Set(actual.map(x=>x.path)).size!==actual.length||actual.some(x=>!equal(expected.get(x.path),[x.mode,x.type,x.sha])))fail('UNRELATED_TREE_CHANGE');
  // Recheck the complete native halt and four-round history after creating all
  // reviewable Git objects and immediately before the single branch write.
  await inspect();
 }catch{return hold('PRECOMMIT_VERIFICATION_FAILED');}
 let outcome;
 try{outcome=await transport.updateRef(e.branch,e.headSha,commitSha);}catch{return {...hold('REF_OUTCOME_UNKNOWN'),candidateSha:commitSha};}
 if(outcome!==true)return {...hold('REF_REJECTED_OR_UNKNOWN'),candidateSha:commitSha};
 try{
  const ref=await transport.get('git/ref/heads/'+e.branch);
  if(ref?.ref!=='refs/heads/'+e.branch||ref.object?.type!=='commit'||ref.object.sha!==commitSha)return {...hold('REF_READBACK_DRIFT'),candidateSha:commitSha};
 }catch{return {...hold('REF_READBACK_UNAVAILABLE'),candidateSha:commitSha};}
 return {schema:'mid.review-repair.v1',state:'REPAIR_APPLIED_SOURCE_REQUALIFICATION_REQUIRED',pr:e.pr,branch:e.branch,previousHead:e.headSha,headSha:commitSha,round:e.observedRounds+1,maxRounds:4,patchSha256:patchDigest,...flags};
}

// These are the already connected, repository-scoped GitHub operations used by
// ChatGPT. No credentials are accepted, returned, persisted or minted here.
export function githubConnectorRepairTransport(tools){
 const repo={repository_full_name:REPO};
 const unwrap=r=>{if(r?.isError||!r?.structuredContent)fail('CONNECTOR_RESPONSE');return r.structuredContent;};
 const get=async path=>{
  if(typeof path!=='string'||path.length>500||path.startsWith('/')||/(?:^|\/)\.\.?(?:\/|$)/.test(path)||! /^(?:git\/|actions\/|pulls\/|branches\/|compare\/|releases\/|contents\/)/.test(path))fail('CONNECTOR_ENDPOINT');
  return JSON.parse(unwrap(await tools.mcp__codex_apps__github_fetch({url:'https://api.github.com/repos/'+REPO+'/'+path})).content);
 };
 return {get,
  authorize:async()=>{const p=unwrap(await tools.mcp__codex_apps__github_get_user_login({}));if(p.id!==75040651||p.login!=='MeteoMartini')return null;const permission=unwrap(await tools.mcp__codex_apps__github_get_repo_collaborator_permission({...repo,username:p.login})).permission;return {id:p.id,login:p.login,permission};},
  createBlob:async content=>unwrap(await tools.mcp__codex_apps__github_create_blob({...repo,content,encoding:'utf-8'})).sha,
  createTree:async(base_tree_sha,tree_elements)=>unwrap(await tools.mcp__codex_apps__github_create_tree({...repo,base_tree_sha,tree_elements})).sha,
  createCommit:async(tree_sha,parent_sha,message)=>unwrap(await tools.mcp__codex_apps__github_create_commit({...repo,tree_sha,parent_sha,message})).sha,
  updateRef:async(branch_name,expected_sha,sha)=>unwrap(await tools.mcp__codex_apps__github_update_ref({...repo,branch_name,expected_sha,sha,force:false})).success===true
 };
}
