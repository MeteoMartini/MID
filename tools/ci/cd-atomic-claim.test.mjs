import test from 'node:test';
import assert from 'node:assert/strict';
import {claimIdentity,acquireAtomicClaim,githubClaimTransport,claimStoreProtected} from './cd-atomic-claim.mjs';
import {readFile} from 'node:fs/promises';
const guardRows=await Promise.all(['creation','immutable'].map(async(part,i)=>({...JSON.parse(await readFile(new URL('../../ci/github/rulesets/mid-cd-claim-'+part+'.json',import.meta.url),'utf8')),id:i+1,source_type:'Repository',source:'MeteoMartini/MID'})));
const sha=c=>c.repeat(40),scope={kind:'review-round',pr:1024,version:'0.9.85.558',epochSha:sha('a'),baseSha:sha('b'),headSha:sha('c'),round:1};
function backend(){const refs=new Map();let writes=0,records=0;return {refs,get writes(){return writes},get records(){return records},createRecord:async text=>{assert.equal(JSON.parse(text).releaseAuthorized,false);records++;return sha('d')},createRef:async(ref,id)=>{writes++;if(refs.has(ref))return {status:422};refs.set(ref,id);return {status:201,ref,object:{type:'commit',sha:id}}},readRef:async ref=>({ref,object:{type:'commit',sha:refs.get(ref)}})}}
test('100 concurrent callers yield exactly one winner, including identical owners',async()=>{const b=backend();const rows=await Promise.all(Array.from({length:100},()=>acquireAtomicClaim({scope,owner:'same-owner',...b})));assert.equal(rows.filter(r=>r.acquired).length,1);assert.equal(b.refs.size,1);assert.equal(b.writes,100);for(const r of rows){assert.equal(r.actionAuthorized,false);assert.equal(r.releaseAuthorized,false)}});
test('repair head/base changes cannot reset epoch/version round budget',()=>{assert.equal(claimIdentity(scope).ref,claimIdentity({...scope,baseSha:sha('e'),headSha:sha('f'),epochSha:sha('f')}).ref);assert.notEqual(claimIdentity(scope).ref,claimIdentity({...scope,round:2}).ref);assert.throws(()=>claimIdentity({...scope,round:5}));});
test('successor scope is bound to the exact candidate and base',()=>{const s={...scope,kind:'successor-ready',round:0};assert.notEqual(claimIdentity(s).ref,claimIdentity({...s,headSha:sha('f')}).ref);assert.notEqual(claimIdentity(s).ref,claimIdentity({...s,baseSha:sha('f')}).ref)});
test('a lost success response never retries or grants execution, even to original owner',async()=>{const b=backend();const r=await acquireAtomicClaim({scope,owner:'one',...b,createRef:async(ref,id)=>{await b.createRef(ref,id);throw Error('lost')}});assert.equal(r.reason,'CREATE_OUTCOME_UNKNOWN');assert.equal(b.writes,1);assert.equal((await acquireAtomicClaim({scope,owner:'one',...b})).reason,'CREATE_REJECTED');assert.equal(b.writes,2)});
for(const status of [200,202,204,403,409,422,500])test('only explicit create-only HTTP201 can win: '+status,async()=>{const b=backend();const r=await acquireAtomicClaim({scope,owner:'one',...b,createRef:async()=>({status})});assert.equal(r.acquired,false)});
test('bad response, ref/commit/type drift and failed readback cannot grant a claim',async()=>{for(const patch of [{ref:'refs/heads/main'},{object:{type:'tree',sha:sha('d')}},{object:{type:'commit',sha:sha('e')}}]){const b=backend();const r=await acquireAtomicClaim({scope,owner:'one',...b,createRef:async(ref,id)=>({...await b.createRef(ref,id),...patch})});assert.equal(r.acquired,false)}for(const readRef of [async()=>{throw Error('offline')},async()=>({ref:'other'})]){const b=backend();assert.equal((await acquireAtomicClaim({scope,owner:'one',...b,readRef})).acquired,false)}});
test('invalid scope/owner and record failure stop before reservation',async()=>{const b=backend();for(const s of [{...scope,round:0},{...scope,extra:true},{...scope,version:'0.9.85.0558'},{...scope,headSha:'bad'}])assert.equal((await acquireAtomicClaim({scope:s,owner:'one',...b})).acquired,false);assert.equal((await acquireAtomicClaim({scope,owner:'bad owner',...b})).acquired,false);assert.equal((await acquireAtomicClaim({scope,owner:'one',...b,createRecord:async()=>null})).acquired,false);assert.equal(b.writes,0)});


test('native REST adapter fixes host/methods, preserves201 versus422, no PATCH or retry',async()=>{
 const calls=[];let record,blob;
 const {createHash}=await import('node:crypto');
 const fetchImpl=async(url,o)=>{
  calls.push([url,o]);assert.equal(o.redirect,'error');assert.equal(o.cache,'no-store');const input=o.body?JSON.parse(o.body):null;let status=201,data;
  if(url.endsWith('/rulesets')){status=200;data=guardRows;}
  else if(/\/rulesets\/[12]$/.test(url)){status=200;data=guardRows[Number(url.at(-1))-1];}
  else if(url.endsWith('/git/commits/'+sha('a'))){status=200;data={sha:sha('a'),tree:{sha:sha('b')}};}
  else if(url.endsWith('/git/blobs')){record=input.content;blob=createHash('sha1').update('blob '+Buffer.byteLength(record)+'\0').update(record).digest('hex');data={sha:blob};}
  else if(url.endsWith('/git/trees')){assert.equal(input.tree[0].sha,blob);data={sha:sha('e')};}
  else if(url.endsWith('/git/commits'))data={sha:sha('f'),tree:{sha:input.tree},parents:input.parents.map(sha=>({sha})),message:input.message};
  else if(url.endsWith('/git/refs'))data={ref:input.ref,object:{type:'commit',sha:input.sha}};
  else if(url.includes('/git/ref/tags/mid-cd-claims/')){status=200;data={ref:'refs/'+url.split('/git/ref/')[1],object:{type:'commit',sha:sha('f')}};}
  else throw Error('unexpected path');
  const response=new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});Object.defineProperty(response,'url',{value:url});return response;
 };
 const transport=githubClaimTransport({token:'synthetic-noncredential',baseSha:sha('a'),fetchImpl});
 const r=await acquireAtomicClaim({scope,owner:'native-test',...transport});assert.equal(r.acquired,true);assert.equal(calls.length,9);assert.deepEqual(calls.map(c=>c[1].method),['GET','GET','GET','GET','POST','POST','POST','POST','GET']);assert.equal(calls.some(c=>c[1].method==='PATCH'),false);
});
test('native adapter rejects missing token and arbitrary write destinations before network',async()=>{
 assert.throws(()=>githubClaimTransport({}));let calls=0;const t=githubClaimTransport({token:'synthetic-noncredential',baseSha:sha('a'),fetchImpl:async()=>{calls++;throw Error('network')}});await assert.rejects(t.createRef('refs/heads/main',sha('b')));await assert.rejects(t.readRef('refs/heads/main'));assert.equal(calls,0);
});


test('JSON response fields cannot override the actual HTTP create status',async()=>{
 const id=claimIdentity(scope);const t=githubClaimTransport({token:'synthetic-noncredential',baseSha:sha('a'),fetchImpl:async url=>{
 let status=422,data={status:201,ref:id.ref,object:{type:'commit',sha:sha('d')}};
 if(url.endsWith('/rulesets')){status=200;data=guardRows;}
 else if(/\/rulesets\/[12]$/.test(url)){status=200;data=guardRows[Number(url.at(-1))-1];}
 const r=new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r}});
 const r=await acquireAtomicClaim({scope,owner:'one',...t,createRecord:async()=>sha('d')});assert.equal(r.reason,'CREATE_REJECTED');assert.equal(r.acquired,false);
});


test('native source claim entry rejects untrusted host before any mutation',async()=>{
 const {acquireSourceMergeClaim}=await import('./mid-source-claim.mjs');
 await assert.rejects(acquireSourceMergeClaim({}));
});


test('claim tag guards reject deletion/update bypass and foreign/inactive/excluded policies',()=>{
 assert.equal(claimStoreProtected(...guardRows),true);
 for(const mutate of [r=>r[0].enforcement='evaluate',r=>r[0].source='other/repo',r=>r[0].conditions.ref_name.exclude=['*'],r=>r[1].rules.pop(),r=>r[1].bypass_actors.push({actor_id:5059236,actor_type:'Integration',bypass_mode:'always'}),r=>r[0].bypass_actors.push({actor_id:999,actor_type:'Integration',bypass_mode:'always'})]){const rows=structuredClone(guardRows);mutate(rows);assert.equal(claimStoreProtected(...rows),false);}
});
test('absent tag protection stops before any object or ref write',async()=>{
 const methods=[];const t=githubClaimTransport({token:'synthetic-noncredential',baseSha:sha('a'),fetchImpl:async(url,o)=>{methods.push(o.method);const r=new Response('[]',{status:200,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r}});
 const r=await acquireAtomicClaim({scope,owner:'one',...t});assert.equal(r.acquired,false);assert.deepEqual(methods,['GET']);
});
