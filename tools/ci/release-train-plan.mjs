#!/usr/bin/env node
// MID release train preflight is read-only and NEVER authorizes or performs merging.
import {readFile} from 'node:fs/promises';
import {analyzeVerifiedReleaseVersion,parseMidVersion} from './mid-release-version-proposal.mjs';
const SHA=/^[0-9a-f]{40}$/;
const REPO=/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const validRepo = value => typeof value === 'string' && REPO.test(value) && !value.split('/').some(p=>p==='.'||p==='..');
const SENSITIVE = /^(?:\.github\/|ci\/github\/|worker(?:-src)?\/|workflow-patches\/|tools\/ci\/|tools\/ruc\/|tools\/release\/|tools\/cloudflare\/|package(?:-lock)?\.json$|MID_(?:BASELINE|SOURCE_OF_TRUTH)|AGENTS\.md)/;

export function validateManifest(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.schema !== 1) throw Error('Invalid manifest schema');
  if (!SHA.test(raw.stableSha) || !SHA.test(raw.mainSha) || (raw.candidateMode !== 'parallel-preparation' && raw.stableSha !== raw.mainSha)) {
    throw Error('Expected stable and main must match and be full SHAs');
  }
  if (raw.candidateMode !== undefined && !['non-draft','draft-planning','parallel-preparation'].includes(raw.candidateMode)) throw Error('Invalid candidate mode');
  if (!Array.isArray(raw.changes) || raw.changes.length < 1 || raw.changes.length > 5) {
    throw Error('Release train must contain 1–5 independently reviewed changes');
  }
  const seen=new Set(),heads=new Set();
  for (const change of raw.changes) {
    if (!change || typeof change !== 'object' || !Number.isSafeInteger(change.pr) || change.pr < 1 || !SHA.test(change.headSha)) throw Error('Invalid PR or expected head SHA');
    if (seen.has(change.pr) || heads.has(change.headSha)) throw Error('Duplicated candidate');
    seen.add(change.pr);heads.add(change.headSha);
  }
  if(raw.candidateMode==='parallel-preparation')preparationManifest(raw);
  else if(Object.hasOwn(raw,'predecessor'))throw Error('Predecessor requires explicit parallel preparation');
  return raw;
}

function preparationManifest(m){
 const sha=x=>typeof x==='string'&&x.length===40&&SHA.test(x);
 if(!sha(m.stableSha)||!sha(m.mainSha)||Object.hasOwn(m,'versioning')||!Number.isSafeInteger(m.predecessor?.pr)||m.predecessor.pr<1||!sha(m.predecessor.headSha)||[m.stableSha,m.mainSha].includes(m.predecessor.headSha)||m.changes.some(c=>!sha(c.headSha)||c.pr===m.predecessor.pr||[m.predecessor.headSha,m.stableSha,m.mainSha].includes(c.headSha)))throw Error('Invalid parallel preparation manifest or version reservation');
}

export async function inspectParallelPreparation(manifest,repository,read){
 const m=validateManifest(manifest);
 if(m.candidateMode!=='parallel-preparation'||typeof read!=='function'||repository!=='MeteoMartini/MID')throw Error('Explicit MID parallel preparation required');
 const sha=x=>typeof x==='string'&&x.length===40&&SHA.test(x);
 const pathOk=p=>typeof p==='string'&&p.length>0&&p.length<1024&&!p.includes('\\')&&!/[\x00-\x1f\x7f]/.test(p)&&p.split('/').every(s=>s!==''&&s!=='.'&&s!=='..');
 const pins=[m.predecessor,...m.changes], divergent=m.mainSha!==m.stableSha;
 const refs=()=>Promise.all([read('branches/main'),read('branches/mid-stable')]);
 const checkRefs=rs=>rs.every((r,i)=>r?.name===['main','mid-stable'][i]&&r.protected===true&&r.commit?.sha===[m.mainSha,m.stableSha][i]);
 const fingerprint=p=>JSON.stringify([p.number,p.state,p.draft,p.merged,p.head?.sha,p.head?.ref,p.head?.repo?.full_name,p.base?.ref,p.base?.sha,p.base?.repo?.full_name,p.merge_commit_sha]);
 const pr=async(pin,index)=>{
  const p=await read('pulls/'+pin.pr);
  if(p?.number!==pin.pr||p.head?.sha!==pin.headSha||!/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/.test(p.head?.ref??'')||p.head?.repo?.full_name!==repository||p.base?.repo?.full_name!==repository||p.base?.ref!=='main')throw Error('Parallel PR identity mismatch');
  if(index>0){if(p.state!=='open'||p.draft!==true||p.merged!==false||!sha(p.base.sha)||(!divergent&&p.base.sha!==m.stableSha))throw Error('Successor must remain an exact open Draft');}
  else if(!divergent){if(p.state!=='open'||p.draft!==false||p.merged!==false||p.base.sha!==m.stableSha)throw Error('Active predecessor must be exact Ready PR');}
  else if(p.state!=='closed'||p.merged!==true||p.draft!==false||p.base.sha!==m.stableSha||!sha(p.merge_commit_sha))throw Error('Diverged main requires an exact merged predecessor');
  return p;
 };
 const compare=async target=>{
  const c=await read('compare/'+m.stableSha+'...'+target+'?per_page=100&page=1');
  if(c?.status!=='ahead'||c.base_commit?.sha!==m.stableSha||c.merge_base_commit?.sha!==m.stableSha||c.behind_by!==0||!Number.isSafeInteger(c.ahead_by)||c.ahead_by<1||c.ahead_by>=100||c.total_commits!==c.ahead_by||!Array.isArray(c.commits)||c.commits.length!==c.ahead_by||c.commits.at(-1)?.sha!==target||c.commits.some(v=>!sha(v?.sha)||!Array.isArray(v.parents)||v.parents.length<1||v.parents.some(p=>!sha(p?.sha)))||new Set(c.commits.map(v=>v.sha)).size!==c.commits.length||!Array.isArray(c.files)||c.files.length<1||c.files.length>=300)throw Error('Incomplete or non-ancestral comparison');
  const files=c.files.map(f=>{
   if(!pathOk(f?.filename)||!['added','removed','modified','renamed','copied','changed','unchanged'].includes(f.status)||!sha(f.sha)||((f.status==='renamed'||f.status==='copied')&&!pathOk(f.previous_filename))||(f.previous_filename!=null&&!pathOk(f.previous_filename)))throw Error('Unsafe or incomplete comparison file');
   return [f.filename,f.status,f.sha,f.previous_filename??null];
  }).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
  if(new Set(files.map(f=>f[0])).size!==files.length)throw Error('Duplicate comparison path');
  return {commits:c.commits.map(v=>[v.sha,v.parents.map(p=>p.sha)]),files};
 };
 if(!checkRefs(await refs()))throw Error('Parallel preparation refs drifted or unprotected');
 const first=await Promise.all(pins.map(pr));
 const targets=[...pins.map(p=>p.headSha),...(divergent?[m.mainSha]:[])];
 const diffs=await Promise.all(targets.map(compare));
 const mergedTreePair=async()=>{
  const pair=await Promise.all([pins[0].headSha,first[0].merge_commit_sha].map(v=>read('git/commits/'+v)));
  if(pair.some((v,i)=>v?.sha!==[pins[0].headSha,first[0].merge_commit_sha][i]||!sha(v.tree?.sha))||pair[0].tree.sha!==pair[1].tree.sha||!Array.isArray(pair[1].parents)||pair[1].parents.length!==1||pair[1].parents[0]?.sha!==m.stableSha)throw Error('Predecessor squash tree mismatch');
  return pair[0].tree.sha;
 };
 let predecessorTree=null;
 if(divergent){
  const chain=diffs.at(-1).commits;
  if(chain.length>3||chain[0][0]!==first[0].merge_commit_sha||chain.some((c,i)=>c[1].length!==1||c[1][0]!==(i===0?m.stableSha:chain[i-1][0])))throw Error('Unverified predecessor release lineage');
  const bases=new Set([m.stableSha,...chain.map(c=>c[0])]);
  if(first.slice(1).some(p=>!bases.has(p.base.sha)))throw Error('Successor PR base is outside pinned predecessor chain');
  predecessorTree=await mergedTreePair();
 }
 const finalDiffs=await Promise.all(targets.map(compare));
 if(divergent&&await mergedTreePair()!==predecessorTree)throw Error('Predecessor tree drift');
 if(JSON.stringify(diffs)!==JSON.stringify(finalDiffs))throw Error('Comparison inventory drift');
 const final=await Promise.all(pins.map(pr));
 if(first.some((p,i)=>fingerprint(p)!==fingerprint(final[i]))||!checkRefs(await refs()))throw Error('Parallel preparation readback drift');
 const paths=d=>[...new Set(d.files.flatMap(f=>f[3]?[f[0],f[3]]:[f[0]]))].sort();
 const active=new Set([...paths(diffs[0]),...(divergent?paths(diffs.at(-1)):[])]);
 const owners=new Map(),conflicts=[];
 const overlaps=(a,b)=>a===b||a.startsWith(b+'/')||b.startsWith(a+'/');
 const candidates=m.changes.map((pin,i)=>{
  const files=paths(diffs[i+1]);
  for(const p of files){
   for(const a of active)if(overlaps(p,a))conflicts.push({path:p,pr:pin.pr,with:'predecessor',otherPath:a});
   for(const [a,owner] of owners)if(owner!==pin.pr&&overlaps(p,a))conflicts.push({path:p,pr:pin.pr,with:owner,otherPath:a});
   if(!owners.has(p))owners.set(p,pin.pr);
  }
  return {pr:pin.pr,headSha:pin.headSha,files};
 });
 // Advisory preparation focus only, in the coordinator's already prioritized
 // manifest order. A conflicting sibling must not idle a disjoint Draft.
 // All exact-head, comparison and ref checks above remain mandatory.
 const reviewFirst=[],deferred=[],selectedPaths=new Map(),preparationLimit=2;
 for(const candidate of candidates){
  const pin={pr:candidate.pr,headSha:candidate.headSha};
  if(conflicts.some(c=>c.pr===candidate.pr&&c.with==='predecessor')){
   deferred.push({...pin,reason:'PREDECESSOR_OVERLAP'});continue;
  }
  const withPr=[...selectedPaths].find(([,files])=>candidate.files.some(p=>files.some(q=>overlaps(p,q))))?.[0];
  if(withPr!==undefined){deferred.push({...pin,reason:'SELECTED_PATH_OVERLAP',withPr});continue;}
  if(reviewFirst.length>=preparationLimit){deferred.push({...pin,reason:'PREPARATION_CAPACITY'});continue;}
  reviewFirst.push(pin);selectedPaths.set(candidate.pr,candidate.files);
 }
 const preparationFocus={limit:preparationLimit,order:'manifest-order',reviewFirst,deferred,readyAuthorized:false,writeAuthorized:false,releaseAuthorized:false};
 return {plan:{schema:1,candidateMode:'parallel-preparation',state:conflicts.length?'PREPARATION_CONFLICT_REVIEW_REQUIRED':'PARALLEL_PREPARATION_OBSERVED',validForPreparationReview:conflicts.length===0,validForIntegrationReview:false,readyAuthorized:false,writeAuthorized:false,releaseAuthorized:false,requiresFreshPromotedStable:true,preparationFocus,conflicts,blockers:conflicts.map(c=>'Overlap '+c.path+' (#'+c.pr+')'),observations:['Advisory only; requalify exact successor on freshly promoted Stable. No version reservation.'],candidates:m.changes.map(c=>c.pr),totalChangedFiles:owners.size},current:{mainSha:m.mainSha,stableSha:m.stableSha,repository},verifiedCandidates:candidates};
}

export function analyzeCandidates(manifest, current, pullRequests) {
  validateManifest(manifest);
  if(manifest.candidateMode==='parallel-preparation')throw Error('Parallel preparation is not integration review');
  const blockers=[], observations=[];
  const draftPlanning = manifest.candidateMode === 'draft-planning';
  if (current.mainSha !== manifest.mainSha || current.stableSha !== manifest.stableSha ||
      current.mainSha !== current.stableSha) blockers.push('Stale main/stable SHA: refresh from promoted Stable');
  const paths=new Map();
  for (const expected of manifest.changes) {
    const p=pullRequests.find(p=>p.number===expected.pr);
    if (!p) {blockers.push('Missing pull request #'+expected.pr);continue;}
    if (p.headSha !== expected.headSha || !SHA.test(p.headSha)) blockers.push('PR #'+p.number+' changed head');
    if (p.state !== 'open' || typeof p.draft !== 'boolean' || (!draftPlanning && p.draft) || p.merged !== false) blockers.push('PR #'+p.number+' not an eligible open candidate');
    if (!/^(?:chatgpt|codex|claude)\//.test(p.headRef ?? '')) blockers.push('PR #'+p.number+' unauthorized source branch');
    if (draftPlanning && p.draft) observations.push('Draft #'+p.number+' remains Draft; planning only, do not mark Ready to collect changes');
    if (p.base !== 'main' || p.headRepo !== current.repository) blockers.push('PR #'+p.number+' unexpected base or head repository');
    if (p.baseSha !== manifest.mainSha) blockers.push('PR #'+p.number+' baseline drift: integration review required');
    if (!Array.isArray(p.files) || p.files.length === 0) blockers.push('PR #'+p.number+' lacks verified file inventory');
    else {
      for (const filename of p.files) {
        if (typeof filename !== 'string' || filename.includes('..') || filename.startsWith('/')) {
          blockers.push('PR #'+p.number+' unsafe filename'); continue;
        }
        const previous=paths.get(filename);
        if (previous !== undefined) blockers.push('Overlapping file '+filename+' (#'+previous+' / #'+p.number+')');
        else paths.set(filename,p.number);
        if (SENSITIVE.test(filename)) observations.push('Sensitive path '+filename+' (#'+p.number+'); separate domain-specific review and integration gate');
      }
    }
  }
  return {schema:1,candidateMode:manifest.candidateMode ?? 'non-draft',releaseAuthorized:false,validForIntegrationReview:blockers.length===0,blockers,observations,
    candidates:manifest.changes.map(c=>c.pr),totalChangedFiles:paths.size,
    notice:'Read-only planning result; not a test, approval, merge authorization or release gate.'};
}
async function api(repository,path,token) {
  const response=await fetch('https://api.github.com/repos/'+repository+'/'+path,{
    headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',
      'User-Agent':'MID-release-train-preflight',...(token?{Authorization:'Bearer '+token}:{})},
    signal:AbortSignal.timeout(20000),
  });
  if (!response.ok) throw Error('GitHub read failed: HTTP '+response.status);
  return response.json();
}
export async function inspectRemoteSnapshot(manifest,repository,token) {
  if (!validRepo(repository)) throw Error('Invalid repository');
  validateManifest(manifest);
  if(manifest.candidateMode==='parallel-preparation')return inspectParallelPreparation(manifest,repository,path=>api(repository,path,token));
  const [main,stable]=await Promise.all([
    api(repository,'git/ref/heads/main',token),api(repository,'git/ref/heads/mid-stable',token),
  ]);
  const data=[];
  for (const change of manifest.changes) {
    const pr=await api(repository,'pulls/'+change.pr,token);
    if(pr.number!==change.pr||!Number.isSafeInteger(pr.changed_files)||pr.changed_files<1)
      throw Error('Invalid PR file inventory identity');
    const files=[],names=new Set();
    const pathOk=p=>typeof p==='string'&&p.length>0&&p.length<1024&&!p.includes('\\')&&!/[\x00-\x1f\x7f]/.test(p)&&p.split('/').every(s=>s!==''&&s!=='.'&&s!=='..');
    for (let page=1; page<=10; page++) {
      const list=await api(repository,'pulls/'+change.pr+'/files?per_page=100&page='+page,token);
      if(!Array.isArray(list)||list.length>100)throw Error('Missing or oversized file inventory');
      for(const f of list){
        if(!pathOk(f?.filename)||names.has(f.filename)||
           !['added','removed','modified','renamed','copied','changed','unchanged'].includes(f.status)||
           (['renamed','copied'].includes(f.status)&&!pathOk(f.previous_filename))||
           (f.previous_filename!=null&&!pathOk(f.previous_filename)))throw Error('Invalid or duplicate file inventory');
        names.add(f.filename);files.push(f);
      }
      if (list.length<100) break;
      if (page===10) throw Error('Incomplete file inventory');
    }
    if (!Number.isSafeInteger(pr.changed_files) || pr.changed_files !== files.length) throw Error('Incomplete file inventory');
    const fresh=await api(repository,'pulls/'+change.pr,token);
    const identity = p => JSON.stringify([p.number,p.state,p.draft,p.merged,p.head?.sha,p.head?.ref,p.head?.repo?.full_name,p.base?.ref,p.base?.sha,p.changed_files]);
    if (identity(pr)!==identity(fresh)) throw Error('PR changed during file inventory');
    data.push({number:pr.number,state:pr.state,draft:pr.draft,merged:pr.merged,
      headSha:pr.head?.sha,headRef:pr.head?.ref,headRepo:pr.head?.repo?.full_name,
      base:pr.base?.ref,baseSha:pr.base?.sha,fileCount:pr.changed_files,
      files:[...new Set(files.flatMap(f=>['renamed','copied'].includes(f.status)?[f.filename,f.previous_filename]:[f.filename]))]});
  }
  // Recheck every head after all inventories; a later PR fetch must not hide an earlier head update.
  for (const candidate of data) {
    const finalPr=await api(repository,'pulls/'+candidate.number,token);
    if (finalPr.number!==candidate.number||finalPr.changed_files!==candidate.fileCount||
        finalPr.head?.sha!==candidate.headSha || finalPr.head?.ref!==candidate.headRef ||
        finalPr.head?.repo?.full_name!==candidate.headRepo || finalPr.base?.ref!==candidate.base ||
        finalPr.base?.sha!==candidate.baseSha || finalPr.state!==candidate.state || finalPr.draft!==candidate.draft ||
        finalPr.merged!==candidate.merged) throw Error('PR changed before planning completed');
  }
  const [finalMain,finalStable]=await Promise.all([
    api(repository,'git/ref/heads/main',token),api(repository,'git/ref/heads/mid-stable',token),
  ]);
  if (main.object?.sha !== finalMain.object?.sha || stable.object?.sha !== finalStable.object?.sha) throw Error('Main/Stable changed during planning');
  const current={mainSha:main.object?.sha,stableSha:stable.object?.sha,repository};
  return {plan:analyzeCandidates(manifest,current,data),current,
    verifiedCandidates:data.map(p=>({pr:p.number,headSha:p.headSha,files:p.files}))};
}
// Preserve the original read-only result schema for existing callers and tests.
export async function inspectRemote(manifest,repository,token) {
 const result=await inspectRemoteSnapshot(manifest,repository,token);
 return result.plan;
}
// Read exact immutable Stable blobs, never a floating branch or PR-supplied version label.
export async function inspectStableVersion(repository,stableSha,token) {
 if(!validRepo(repository)||!SHA.test(stableSha))throw Error('Invalid immutable Stable version source');
 const paths=['package.json','MID_BASELINE.json','contracts/index.json'];
 const files=await Promise.all(paths.map(p=>api(repository,'contents/'+p+'?ref='+stableSha,token)));
 const sources=files.map((file,i)=>{
  if(file?.type!=='file'||file.encoding!=='base64'||!SHA.test(file.sha??'')||
     typeof file.content!=='string'||!file.content.trim())throw Error('Missing Stable version mirror: '+paths[i]);
  const buffer=Buffer.from(file.content.replace(/\s/g,''),'base64');
  if(!buffer.length)throw Error('Empty Stable version mirror: '+paths[i]);
  try{return JSON.parse(buffer.toString('utf8'))}
  catch{throw Error('Invalid Stable version mirror: '+paths[i])}
 });
 const [pkg,baseline,contracts]=sources;
 const v=pkg?.version;
 parseMidVersion(v);
 if(v!==baseline?.version||v!==baseline?.releaseVersion||v!==contracts?.releaseVersion)
  throw Error('Stable version mirrors disagree; block release proposal');
 return v;
}
export function prioritizeBacklog(items) {
 const priority=item=>{
  const ranks=[...new Set(item.labels.map(label=>/^(?:priority[: /-]*)?p([0-3])$/i.exec(label.name)?.[1]).filter(rank=>rank!==undefined).map(Number))];
  if(ranks.length===1)return {priority:ranks[0],prioritySource:'label'};
  if(ranks.length>1)return {priority:null,prioritySource:'unclassified',priorityConflict:'labels'};
  // Consume the entire leading bracket group before checking its final delimiter.
  // A malformed or glued-on later tag must not turn an earlier partial match into a priority.
  const title=item.title.trimStart();
  const prefix=/^(?:\[[^\[\]\r\n]+\][ \t]*)+/.exec(title)?.[0]??'';
  const rest=title.slice(prefix.length);
  if(!prefix||rest.startsWith('[')||(rest&&!/[ \t]$/.test(prefix)&&!rest.startsWith(':')))
   return {priority:null,prioritySource:'unclassified'};
  const tags=[...new Set(Array.from(prefix.matchAll(/\[P([0-3])\]/gi),m=>Number(m[1])))];
  if(tags.length>1)return {priority:null,prioritySource:'unclassified',priorityConflict:'title-tags'};
  return tags.length===1?{priority:tags[0],prioritySource:'title-tag'}:{priority:null,prioritySource:'unclassified'};
 };
 return items.map(item=>({number:item.number,title:item.title,labels:item.labels.map(label=>label.name).sort(),...priority(item),kind:item.pull_request?'pull-request':'issue'})).sort((a,b)=>(a.priority??4)-(b.priority??4)||a.number-b.number);
}

// Discovery is a read-only inventory, never a release-eligible manifest.
// Pin main/stable refs across two complete inventories and fail on drift or malformed items.
export async function discoverBacklog(repository,token,read=path=>api(repository,path,token)) {
  if (!validRepo(repository)||typeof read!=='function') throw Error('Invalid repository or read transport');
  const readRefs=async()=>Promise.all([
    read('git/ref/heads/main'),
    read('git/ref/heads/mid-stable'),
  ]);
  const getShas=refs=>refs.map(x=>x?.object?.sha);
  const start=getShas(await readRefs());
  if (!start.every(x=>SHA.test(x||''))) throw Error('Invalid discovery branch refs');
  const matchesPrUrl=item=>{
    const url=item.pull_request.url,prefix='https://api.github.com/repos/',suffix='/pulls/'+item.number;
    // GitHub owner/repository names are case-insensitive; the fixed origin,
    // path shape and issue number must still match exactly.
    return typeof url==='string'&&url.startsWith(prefix)&&url.endsWith(suffix)&&
      url.slice(prefix.length,-suffix.length).toLowerCase()===repository.toLowerCase();
  };
  const readInventory=async()=>{
    const rows=[],numbers=new Set();
    // At the 1,000-item cap, one empty sentinel page proves exact completion.
    // A nonempty sentinel is overflow, not permission to exceed the cap.
    for (let page=1; page<=11; page++) {
      const batch=await read('issues?state=open&sort=created&direction=asc&per_page=100&page='+page);
      if (!Array.isArray(batch)||batch.length>100) throw Error('Incomplete backlog inventory');
      if(page===11&&batch.length)throw Error('Incomplete backlog inventory (10 pages exceeded)');
      for (const item of batch) {
        if (!Number.isSafeInteger(item?.number)||item.number<1||numbers.has(item.number)||
            item.state!=='open'||!Array.isArray(item.labels)||
            typeof item.title!=='string'||item.labels.some(label=>!label||typeof label.name!=='string')||
            (Object.hasOwn(item,'pull_request')&&(!item.pull_request||typeof item.pull_request!=='object'||
              !matchesPrUrl(item))))
          throw Error('Invalid or duplicate backlog item during pagination');
        numbers.add(item.number);
        rows.push(item);
      }
      if (batch.length<100) return rows;
    }
    throw Error('Incomplete backlog inventory (10 pages exceeded)');
  };
  // Offset pagination is not atomic. Compare two independently complete inventories,
  // including the fields that determine membership and priority, not just the ranked output.
  const fingerprint=items=>JSON.stringify(items.map(item=>[
    item.number,item.title,item.pull_request?'pull-request':'issue',
    item.labels.map(label=>label.name).sort()
  ]).sort((a,b)=>a[0]-b[0]));
  const rows=await readInventory();
  const confirmation=await readInventory();
  if(fingerprint(rows)!==fingerprint(confirmation))
    throw Error('Backlog inventory changed between complete reads');
  const end=getShas(await readRefs());
  if (!end.every(x=>SHA.test(x||''))||start.some((x,i)=>x!==end[i]))
    throw Error('Main/Stable changed during backlog discovery');
  const same=start[0]===start[1];
  return {schema:1,repository,mainSha:start[0],stableSha:start[1],
    state:same?'ADVISORY_STABLE_SNAPSHOT':'HOLD_MAIN_STABLE_DIVERGED',
    blockers:same?[]:['MAIN_STABLE_DIVERGED'],
    releaseAuthorized:false,validForIntegrationReview:false,
    notice:'Two matching advisory inventories, not an atomic issue snapshot, not a release authorization.',
    backlog:prioritizeBacklog(rows)};
}

async function main() {
  const [file,repository] = process.argv.slice(2);
  if (!file || !repository) throw Error('Usage: release-train-plan.mjs <manifest.json> <owner/repo>');
  if (file==='--discover') {
    const inventory=await discoverBacklog(repository,process.env.GITHUB_TOKEN||'');
    process.stdout.write(JSON.stringify(inventory,null,2)+'\n');
    if(inventory.blockers.length){
      process.stderr.write('Release discovery HOLD: '+JSON.stringify(inventory.blockers)+'\n');
      process.exitCode=1;
    }
    return;
  }
  const manifest=validateManifest(JSON.parse(await readFile(file,'utf8')));
  const token=process.env.GITHUB_TOKEN || '';
  const snapshot=await inspectRemoteSnapshot(manifest,repository,token);
  const result={...snapshot.plan};
  if(Object.hasOwn(manifest,'versioning')){
    const version=await inspectStableVersion(repository,manifest.stableSha,token);
    const [lastMain,lastStable]=await Promise.all([
      api(repository,'git/ref/heads/main',token),
      api(repository,'git/ref/heads/mid-stable',token),
    ]);
    if(lastMain.object?.sha!==snapshot.current.mainSha||
       lastStable.object?.sha!==snapshot.current.stableSha)
      throw Error('Main/Stable drift during pinned version mirror readback');
    result.versionProposal=analyzeVerifiedReleaseVersion(manifest.versioning,{
      mainSha:snapshot.current.mainSha,stableSha:snapshot.current.stableSha,version,
    },snapshot);
  }
  process.stdout.write(JSON.stringify(result,null,2)+'\n');
  if(!(result.candidateMode==='parallel-preparation'?result.validForPreparationReview:result.validForIntegrationReview) || (result.versionProposal && !result.versionProposal.readyForIntegrationReview)){
    // A redirected machine-readable result must not suppress the fail-closed reason in CI logs.
    const reasons=[...result.blockers,...(result.versionProposal?.blockers??[])];
    process.stderr.write('Release train preflight BLOCKED: '+JSON.stringify(reasons.length?reasons:['candidate not eligible'])+'\n');
    process.exitCode=1;
  }
}
if (process.argv[1]?.endsWith('release-train-plan.mjs')) {
  main().catch(error=>{console.error('Release train preflight blocked: '+error.message);process.exitCode=1;});
}
