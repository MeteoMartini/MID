import {publishedCatalogue} from './release-reservation-observation.mjs';
// Diagnostic first-parent history with verified published Stable integrations.
// No signed checkpoint, reservation, model call, write or release authority.
const REPO='MeteoMartini/MID', RID=1305110795, SHA=/^[a-f0-9]{40}$/, VERSION=/^(?:0|20\d\d)\.\d+\.\d+\.\d+$/, BRANCH=/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/;
const LIMIT=100, MAX_ROUNDS=4;
const flags={checkpointAuthenticated:false,budgetReserved:false,mitigationAuthorized:false,externalCallsAuthorized:false,writeAuthorized:false,releaseAuthorized:false};
const hold=reason=>({schema:'mid.review-mitigation-budget.v1',state:'HOLD',reason,observedRounds:null,remainingObserved:null,...flags});
const positive=x=>Number.isSafeInteger(x)&&x>0;
const sameRepo=x=>x?.id===RID&&x.full_name===REPO;
const identity=c=>({sha:c.sha,parents:c.parents.map(p=>p.sha),message:c.commit.message});
const validCommit=c=>SHA.test(c?.sha??'')&&Array.isArray(c.parents)&&c.parents.length>=1&&c.parents.length<=2&&c.parents.every(p=>SHA.test(p?.sha??''))&&new Set(c.parents.map(p=>p.sha)).size===c.parents.length&&typeof c.commit?.message==='string'&&c.commit.message.length<=65536;
const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);if([...x,...y].some(v=>!Number.isSafeInteger(v)))return false;for(let i=0;i<4;i++){if(x[i]!==y[i])return x[i]>y[i];}return false;};
const ancestry=(c,from,to)=>from!==to&&c?.status==='ahead'&&c.base_commit?.sha===from&&c.merge_base_commit?.sha===from&&c.behind_by===0&&positive(c.ahead_by)&&c.ahead_by<=LIMIT&&c.ahead_by===c.total_commits&&Array.isArray(c.commits)&&c.commits.length===c.ahead_by&&c.commits.at(-1)?.sha===to&&c.commits.every(v=>SHA.test(v?.sha??''))&&new Set(c.commits.map(v=>v.sha)).size===c.commits.length;
// Compare the complete relevant commit identity, not incidental API list order.
// Reject incomplete, duplicate, or changed histories before returning a budget observation.
const commitInventoryFingerprint=cs=>Array.isArray(cs)&&cs.length>0&&cs.length<=LIMIT&&cs.every(validCommit)&&new Set(cs.map(c=>c.sha)).size===cs.length?JSON.stringify(cs.map(identity).sort((a,b)=>a.sha.localeCompare(b.sha))):null;
const comparisonFingerprint=(c,from,to)=>ancestry(c,from,to)?commitInventoryFingerprint(c.commits):null;
const match=(p,n,head,base,branch)=>p?.number===n&&p.state==='open'&&p.draft===false&&p.head?.sha===head&&p.head?.ref===branch&&sameRepo(p.head?.repo)&&p.base?.sha===base&&p.base?.ref==='main'&&sameRepo(p.base?.repo);
function publication(p,sha){
 const version=p?.version,tag=p?.tag,release=p?.release;
 return VERSION.test(version??'')&&publishedCatalogue(release,tag,sha,version);
}
export function inspectReviewBudget({pr,main,stable,comparison,prCommits,publications,relations,target,checkpoint=null,final}={}){
 const n=pr?.number,head=pr?.head?.sha,base=pr?.base?.sha,branch=pr?.head?.ref;
 if(!positive(n)||!SHA.test(head??'')||!SHA.test(base??'')||!BRANCH.test(branch??'')||!match(pr,n,head,base,branch)||!match(final?.pr,n,head,base,branch)||main?.protected!==true||stable?.protected!==true||main.commit?.sha!==base||stable.commit?.sha!==base||final?.main!==base||final?.stable!==base)return hold('LIVE_REF_OR_PR_DRIFT');
 if(!VERSION.test(target?.fromVersion??'')||!VERSION.test(target?.toVersion??'')||!newer(target.toVersion,target.fromVersion)||target.requireSourceOfTruth!==true)return hold('TARGET_UNVERIFIED');
 if(!ancestry(comparison,base,head)||!positive(pr.commits)||pr.commits!==comparison.ahead_by||!Array.isArray(prCommits)||prCommits.length!==pr.commits||!comparison.commits.every(validCommit)||!prCommits.every(validCommit))return hold('HISTORY_INCOMPLETE');
 const bySha=new Map(comparison.commits.map(c=>[c.sha,c])),seenPR=new Set();
 for(const c of prCommits){if(seenPR.has(c.sha)||!bySha.has(c.sha)||JSON.stringify(identity(c))!==JSON.stringify(identity(bySha.get(c.sha))))return hold('PR_COMPARE_MISMATCH');seenPR.add(c.sha);}
 // Every candidate commit must occur exactly once on the first-parent spine.
 const rev=[],seen=new Set();let cursor=head;
 while(bySha.has(cursor)){if(seen.has(cursor))return hold('HISTORY_CYCLE');seen.add(cursor);const c=bySha.get(cursor);rev.push(c);cursor=c.parents[0].sha;}
 if(seen.size!==bySha.size||!SHA.test(cursor))return hold('NON_STABLE_SIDE_HISTORY');
 const root=cursor,spine=rev.reverse(),boundaries=[root];let current=root,rounds=0,checkpointMatched=false;
 if(checkpoint!==null&&(!checkpoint||checkpoint.schema!=='mid.review-budget-checkpoint.v1'||checkpoint.pr!==n||checkpoint.branch!==branch||checkpoint.version!==target.toVersion||checkpoint.root!==root||!SHA.test(checkpoint.head??'')||!Number.isSafeInteger(checkpoint.observedRounds)||checkpoint.observedRounds<0||checkpoint.observedRounds>MAX_ROUNDS))return hold('CHECKPOINT_SCOPE_MISMATCH');
 for(const c of spine){
  const trailers=c.commit.message.split(/\r?\n/).filter(line=>/^\s*MID-Review-Mitigation\b/i.test(line));
  if(c.parents.length===2){
   const next=c.parents[1].sha;
   if(bySha.has(next)||boundaries.includes(next)||trailers.length)return hold('UNTRUSTED_MERGE_OR_TRAILER');
   boundaries.push(next);current=next;
  }else if(trailers.length){
   if(trailers.length!==1||trailers[0]!=='MID-Review-Mitigation: '+target.toVersion+'/'+(rounds+1)+'-of-4'||rounds>=MAX_ROUNDS)return hold('ROUND_TRAILER_INVALID_OR_EXHAUSTED');
   rounds++;
  }
  if(checkpoint?.head===c.sha){if(checkpoint.observedRounds!==rounds)return hold('CHECKPOINT_COUNT_DRIFT');checkpointMatched=true;}
 }
 if(current!==base||!Array.isArray(publications)||publications.length!==boundaries.length||!Array.isArray(relations)||relations.length!==boundaries.length-1)return hold('STABLE_BOUNDARY_INCOMPLETE');
 for(let i=0;i<boundaries.length;i++){
  const p=publications[i];if(!publication(p,boundaries[i]))return hold('STABLE_PUBLICATION_UNVERIFIED');
  if(i>0&&(!newer(p.version,publications[i-1].version)||Date.parse(p.release.published_at)<Date.parse(publications[i-1].release.published_at)||!ancestry(relations[i-1],boundaries[i-1],boundaries[i])))return hold('STABLE_ANCESTRY_UNVERIFIED');
 }
 if(publications.at(-1).version!==target.fromVersion)return hold('TARGET_BASE_VERSION_DRIFT');
 if(checkpoint!==null&&!checkpointMatched)return hold('CHECKPOINT_HEAD_NOT_ON_SPINE');
 return {schema:'mid.review-mitigation-budget.v1',state:rounds===MAX_ROUNDS?'HOLD':'BUDGET_HISTORY_OBSERVED',reason:rounds===MAX_ROUNDS?'BUDGET_EXHAUSTED':checkpointMatched?'CHECKPOINT_CONTINUITY_OBSERVED_NOT_AUTHENTICATED':'NO_AUTHENTICATED_CHECKPOINT',pr:n,branch,head,base,root,version:target.toVersion,observedRounds:rounds,remainingObserved:MAX_ROUNDS-rounds,stableIntegrations:boundaries.length-1,stableBoundaries:boundaries,checkpointContinuityObserved:checkpointMatched,...flags};
}
// Evidence is read through injected GET-only adapters. No branch or PR state changes.
export async function collectReviewBudget({number,get,readVersion,readTarget,checkpoint=null}={}){
 if(!positive(number)||[get,readVersion,readTarget].some(f=>typeof f!=='function'))return hold('BAD_INPUT');
 try{
  const [pr,main,stable]=await Promise.all([get('pulls/'+number),get('branches/main'),get('branches/mid-stable')]);
  const head=pr?.head?.sha,base=pr?.base?.sha;
  if(!SHA.test(head??'')||!SHA.test(base??'')||!match(pr,number,head,base,pr.head.ref)||main.commit?.sha!==base||stable.commit?.sha!==base)return hold('LIVE_REF_OR_PR_DRIFT');
  const [comparison,prCommits,target]=await Promise.all([get('compare/'+base+'...'+head),get('pulls/'+number+'/commits?per_page=100'),readTarget(head)]);
  if(!ancestry(comparison,base,head)||!comparison.commits.every(validCommit))return hold('HISTORY_INCOMPLETE');
  const bySha=new Map(comparison.commits.map(c=>[c.sha,c])),rev=[],seen=new Set();let cursor=head;
  while(bySha.has(cursor)){if(seen.has(cursor))return hold('HISTORY_CYCLE');seen.add(cursor);const c=bySha.get(cursor);rev.push(c);cursor=c.parents[0].sha;}
  if(seen.size!==bySha.size)return hold('NON_STABLE_SIDE_HISTORY');
  const boundaries=[cursor,...rev.reverse().filter(c=>c.parents.length===2).map(c=>c.parents[1].sha)];
  if(boundaries.length>LIMIT||new Set(boundaries).size!==boundaries.length||boundaries.at(-1)!==base||boundaries.some(v=>!SHA.test(v)||bySha.has(v)))return hold('STABLE_BOUNDARY_INCOMPLETE');
  const publications=[],relations=[];
  for(let i=0;i<boundaries.length;i++){
   const sha=boundaries[i],version=await readVersion(sha);
   if(!VERSION.test(version??''))return hold('STABLE_PUBLICATION_UNVERIFIED');
   const [tag,release]=await Promise.all([get('git/ref/tags/v'+version),get('releases/tags/v'+version)]);
   const p={version,tag,release};if(!publication(p,sha))return hold('STABLE_PUBLICATION_UNVERIFIED');publications.push(p);
   if(i>0){const c=await get('compare/'+boundaries[i-1]+'...'+sha);if(!ancestry(c,boundaries[i-1],sha))return hold('STABLE_ANCESTRY_UNVERIFIED');relations.push(c);}
  }
  const firstComparison=comparisonFingerprint(comparison,base,head),firstCommits=commitInventoryFingerprint(prCommits);
  if(firstComparison===null||firstCommits===null||firstComparison!==firstCommits)return hold('PR_COMPARE_MISMATCH');
  const [p,m,st,lastComparison,lastCommits]=await Promise.all([get('pulls/'+number),get('branches/main'),get('branches/mid-stable'),get('compare/'+base+'...'+head),get('pulls/'+number+'/commits?per_page=100')]);
  if(comparisonFingerprint(lastComparison,base,head)!==firstComparison||commitInventoryFingerprint(lastCommits)!==firstCommits)return hold('COMMIT_HISTORY_READBACK_DRIFT');
  for(let i=0;i<boundaries.length;i++){const {version,tag,release}=publications[i], [t,l]=await Promise.all([get('git/ref/tags/v'+version),get('releases/tags/v'+version)]);if(JSON.stringify([t,l])!==JSON.stringify([tag,release]))return hold('PUBLICATION_READBACK_DRIFT');}
  const [fp,fm,fs]=await Promise.all([get('pulls/'+number),get('branches/main'),get('branches/mid-stable')]);
  if(!match(p,number,head,base,pr.head.ref)||p.commits!==pr.commits||m.protected!==true||st.protected!==true||m.commit?.sha!==base||st.commit?.sha!==base||fp?.commits!==pr.commits||fm.protected!==true||fs.protected!==true)return hold('LIVE_REF_OR_PR_DRIFT');
  return inspectReviewBudget({pr,main,stable,comparison,prCommits,publications,relations,target,checkpoint,final:{pr:fp,main:fm.commit?.sha,stable:fs.commit?.sha}});
 }catch{return hold('EVIDENCE_UNAVAILABLE');}
}
