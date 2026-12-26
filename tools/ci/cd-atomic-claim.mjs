// Atomic reservation core for the existing authorized coordinator.
// Backend MUST implement GitHub POST /git/refs (create only), never upsert/PATCH.
// A claim is not permission to repair, mark Ready, skip QA, merge or deploy.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
const policySnapshot=JSON.parse(readFileSync(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url),'utf8'));
const SHA=/^[a-f0-9]{40}$/,hash=s=>createHash('sha256').update(s).digest('hex');
const keys=['kind','pr','version','epochSha','baseSha','headSha','round'];
const fail=()=>{throw Error('MID_CLAIM_SCOPE_INVALID')};
export function claimIdentity(scope){
 if(!scope||Object.keys(scope).sort().join('|')!==[...keys].sort().join('|')||!['review-round','successor-ready','build-ab','source-merge','installer-dispatch'].includes(scope.kind)||!Number.isSafeInteger(scope.pr)||scope.pr<1||typeof scope.version!=='string'||!/^(?:0|20\d\d)(?:\.(?:0|[1-9][0-9]*)){3}$/.test(scope.version)||!scope.version.split('.').every(p=>Number.isSafeInteger(Number(p)))||['epochSha','baseSha','headSha'].some(k=>typeof scope[k]!=='string'||!SHA.test(scope[k]))||scope.headSha===scope.baseSha||!Number.isSafeInteger(scope.round)||(scope.kind==='review-round'?scope.round<1||scope.round>4:scope.round!==0))fail();
 const canonical=Object.fromEntries(keys.map(k=>[k,scope[k]]));
 // A new repair head/base must not replenish the same epoch/version budget.
 const key=scope.kind==='review-round'?[scope.kind,scope.pr,scope.version,scope.round]:keys.map(k=>canonical[k]);
 return {scope:canonical,ref:scope.kind==='installer-dispatch'?'refs/tags/mid-cd-claims/installer-dispatch/'+hash(JSON.stringify([1305110795,315863138,scope.headSha])):'refs/tags/mid-cd-claims/v'+scope.version+'/'+hash(JSON.stringify(key))};
}
const hold=reason=>({schema:'mid.atomic-claim.v2',state:'HOLD',reason,acquired:false,actionAuthorized:false,releaseAuthorized:false});
export async function acquireAtomicClaim({scope,owner,createRecord,createRef,readRef,pause=s=>new Promise(r=>setTimeout(r,s*1000))}={}){
 let identity;try{identity=claimIdentity(scope)}catch{return hold('INVALID_SCOPE')}
 if(typeof owner!=='string'||!/^[A-Za-z0-9._:-]{1,160}$/.test(owner)||[createRecord,createRef,readRef].some(f=>typeof f!=='function'))return hold('INVALID_ADAPTER_OR_OWNER');
 const record={schema:'mid.atomic-claim-record.v2',repository:'MeteoMartini/MID',...identity,owner,actionAuthorized:false,releaseAuthorized:false};
 let commit;
 try{commit=await createRecord(JSON.stringify(record,null,2)+'\n');if(typeof commit!=='string'||!SHA.test(commit))return hold('RECORD_UNVERIFIED')}
 catch(error){return hold(['MID_CLAIM_POLICY_MISSING','MID_CLAIM_POLICY_UNVERIFIED'].includes(error?.message)?error.message:'RECORD_UNVERIFIED')}
 // Exactly ONE create attempt. Existing/uncertain claims are never reacquired,
 // even by the same owner. No lease expiry, refund, deletion or write retry.
 let created;
 try{created=await createRef(identity.ref,commit)}catch{return hold('CREATE_OUTCOME_UNKNOWN')}
 if(created?.status!==201||created.ref!==identity.ref||created.object?.type!=='commit'||created.object.sha!==commit)return hold(created?.status===422?'CREATE_REJECTED':'CREATE_OUTCOME_UNVERIFIED');
 // The create is already confirmed by its own exact 201 response. GitHub may
 // expose the new ref a moment later: at most two further GETs, no write.
 // A readable but different ref is terminal; exhaustion stays HOLD.
 for(const delay of [1,3,0]){
  let observed;
  try{observed=await readRef(identity.ref)}catch{
   if(!delay)return hold('READBACK_UNAVAILABLE');
   await pause(delay);continue;
  }
  if(observed?.ref!==identity.ref||observed.object?.type!=='commit'||observed.object.sha!==commit)return hold('READBACK_DRIFT');
  break;
 }
 return {schema:'mid.atomic-claim.v2',state:'CLAIM_ACQUIRED_ONCE',acquired:true,ref:identity.ref,commitSha:commit,scope:identity.scope,owner,actionAuthorized:false,releaseAuthorized:false};
}

// Two separate guards: create is allowed to known controllers; updates/deletes
// are NOT bypassable by either App. Only the repository owner retains recovery.
export function claimStoreProtected(creation,immutable){
 const check=(r,name,rules,actors)=>r?.target==='tag'&&r.enforcement==='active'&&r.name===name&&r.source_type==='Repository'&&r.source==='MeteoMartini/MID'&&JSON.stringify(r.conditions?.ref_name?.include)===JSON.stringify(['refs/tags/mid-cd-claims/**'])&&Array.isArray(r.conditions?.ref_name?.exclude)&&r.conditions.ref_name.exclude.length===0&&Array.isArray(r.rules)&&JSON.stringify(r.rules.map(v=>v.type).sort())===JSON.stringify([...rules].sort())&&Array.isArray(r.bypass_actors)&&JSON.stringify(r.bypass_actors.map(v=>v.actor_type+':'+v.actor_id+':'+v.bypass_mode).sort())===JSON.stringify([...actors].sort());
 return check(creation,'MID CD claim creation',['creation'],['Integration:5059236:always','Integration:1144995:always','User:75040651:always'])&&check(immutable,'MID CD claim immutable',['update','deletion'],['User:75040651:always']);
}
// Installation tokens cannot necessarily see bypass_actors. The repository
// owner's independently read snapshot becomes trusted only with this reviewed
// protected-main checkout. Pin immutable rule IDs and both server timestamps;
// any later policy update/recreation requires a newly reviewed snapshot. Never
// interpret an absent actor list as empty, or accept an arbitrary caller pin.
// Strict RFC3339 subset used by the GitHub policy contract: exact milliseconds,
// known offset, valid Gregorian calendar, no truncation or inferred timezone.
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
export function claimPolicyMatchesSnapshot(creation,immutable){
 const rows=[creation,immutable],pins=policySnapshot.rules;
 if(policySnapshot.schema!=='mid.claim-policy-snapshot.v1'||policySnapshot.repository!=='MeteoMartini/MID'||!Array.isArray(pins)||pins.length!==2||!claimStoreProtected(...pins))return false;
 const fields=['id','name','target','source_type','source','enforcement','conditions','rules','created_at','updated_at'];
 if([...rows,...pins].some(r=>['created_at','updated_at'].some(k=>claimPolicyInstant(r?.[k])===null)))return false;
 const project=r=>Object.fromEntries(fields.map(k=>[k,k==='created_at'||k==='updated_at'?claimPolicyInstant(r?.[k]):r?.[k]]));
 if(rows.some((r,i)=>!isDeepStrictEqual(project(r),project(pins[i]))))return false;
 return claimStoreProtected(...rows.map((r,i)=>Object.hasOwn(r,'bypass_actors')?r:{...r,bypass_actors:pins[i].bypass_actors}));
}
// Transport for the already authorized coordinator's existing token. GitHub
// branch rules, not caller booleans, enforce its right to create the claim ref.
export function githubClaimTransport({token,baseSha,fetchImpl=globalThis.fetch}={}){
 if(typeof token!=='string'||token.length<12||token.length>4096||/\s/.test(token)||typeof baseSha!=='string'||!SHA.test(baseSha)||typeof fetchImpl!=='function')fail();
 const root='https://api.github.com/repos/MeteoMartini/MID/';let calls=0,policy=false;
 const api=async(method,path,body)=>{
  // 12 for one complete acquisition plus the two bounded readback GETs.
  if(++calls>14)throw Error('MID_CLAIM_REQUEST_LIMIT');
  const r=await fetchImpl(root+path,{method,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10',Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
  if(r.redirected||r.url!==root+path||!/^application\/(?:json|vnd\.github\+json)(?:\s*;|$)/i.test(r.headers.get('content-type')??''))throw Error('MID_CLAIM_RESPONSE_UNVERIFIED');
  const reader=r.body?.getReader();if(!reader)throw Error('MID_CLAIM_RESPONSE_UNVERIFIED');
  let length=0,text='';const decoder=new TextDecoder('utf-8',{fatal:true});
  try{while(true){const {done,value}=await reader.read();if(done)break;if(!(value instanceof Uint8Array)||(length+=value.length)>1024*1024)throw Error('MID_CLAIM_RESPONSE_LIMIT');text+=decoder.decode(value,{stream:true})}text+=decoder.decode();}
  finally{try{await reader.cancel()}catch{}reader.releaseLock()}
  return {status:r.status,data:JSON.parse(text)};
 };
 const ensurePolicy=async(fresh=false)=>{
  if(policy&&!fresh)return;
  const list=await api('GET','rulesets?per_page=100');
  if(list.status!==200||!Array.isArray(list.data)||list.data.length>=100)throw Error('MID_CLAIM_POLICY_UNVERIFIED');
  const matches=['MID CD claim creation','MID CD claim immutable'].map(name=>list.data.filter(r=>r.name===name&&r.target==='tag'));
  if(matches.some(rows=>rows.length!==1||!Number.isSafeInteger(rows[0].id)||rows[0].id<1))throw Error('MID_CLAIM_POLICY_MISSING');
  const rules=[];for(const rows of matches){const r=await api('GET','rulesets/'+rows[0].id);if(r.status!==200)throw Error('MID_CLAIM_POLICY_UNVERIFIED');rules.push(r.data);}
  if(!claimPolicyMatchesSnapshot(...rules))throw Error('MID_CLAIM_POLICY_UNVERIFIED');policy=true;
 };
 return {
  verifyPolicy:async()=>{await ensurePolicy();return true;},
  createRecord:async bytes=>{
   if(typeof bytes!=='string'||Buffer.byteLength(bytes)>8192)fail();
   const record=JSON.parse(bytes),identity=claimIdentity(record.scope);
   const expected={schema:'mid.atomic-claim-record.v2',repository:'MeteoMartini/MID',...identity,owner:record.owner,actionAuthorized:false,releaseAuthorized:false};
   if(typeof record.owner!=='string'||!/^[A-Za-z0-9._:-]{1,160}$/.test(record.owner)||JSON.stringify(expected,null,2)+'\n'!==bytes)fail();
   await ensurePolicy();
   const base=await api('GET','git/commits/'+baseSha);
   if(base.status!==200||base.data.sha!==baseSha||!SHA.test(base.data.tree?.sha??''))throw Error('MID_CLAIM_BASE_UNVERIFIED');
   const blob=await api('POST','git/blobs',{content:bytes,encoding:'utf-8'});
   const blobSha=createHash('sha1').update('blob '+Buffer.byteLength(bytes)+'\0').update(bytes).digest('hex');
   if(blob.status!==201||blob.data.sha!==blobSha)throw Error('MID_CLAIM_BLOB_UNVERIFIED');
   const tree=await api('POST','git/trees',{base_tree:base.data.tree.sha,tree:[{path:'.mid/cd-claim.json',mode:'100644',type:'blob',sha:blobSha}]});
   if(tree.status!==201||!SHA.test(tree.data.sha??''))throw Error('MID_CLAIM_TREE_UNVERIFIED');
   const message='MID CD claim '+hash(bytes),commit=await api('POST','git/commits',{message,tree:tree.data.sha,parents:[baseSha]});
   if(commit.status!==201||!SHA.test(commit.data.sha??'')||commit.data.tree?.sha!==tree.data.sha||JSON.stringify(commit.data.parents?.map(p=>p.sha))!==JSON.stringify([baseSha])||commit.data.message!==message)throw Error('MID_CLAIM_RECORD_UNVERIFIED');
   return commit.data.sha;
  },
  createRef:async(ref,sha)=>{
   if(!/^refs\/tags\/mid-cd-claims\/(?:v(?:0|20\d\d)(?:\.(?:0|[1-9][0-9]*)){3}|installer-dispatch)\/[a-f0-9]{64}$/.test(ref??'')||!SHA.test(sha??''))fail();
   await ensurePolicy(true);
   const r=await api('POST','git/refs',{ref,sha});return {...r.data,status:r.status};
  },
  readRef:async ref=>{
   if(!/^refs\/tags\/mid-cd-claims\/(?:v(?:0|20\d\d)(?:\.(?:0|[1-9][0-9]*)){3}|installer-dispatch)\/[a-f0-9]{64}$/.test(ref??''))fail();
   const r=await api('GET','git/ref/'+ref.slice(5));if(r.status!==200)throw Error('MID_CLAIM_REF_UNVERIFIED');return r.data;
  }
 };
}
