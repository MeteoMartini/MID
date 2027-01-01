import './installer-pr-diagnostics.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {claimIdentity,acquireAtomicClaim,githubClaimTransport,claimStoreProtected,claimPolicyMatchesSnapshot,claimPolicyInstant} from './cd-atomic-claim.mjs';
import {readFile} from 'node:fs/promises';
const guardRows=JSON.parse(await readFile(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url),'utf8')).rules;
const sha=c=>c.repeat(40),scope={kind:'review-round',pr:1024,version:'0.9.85.558',epochSha:sha('a'),baseSha:sha('b'),headSha:sha('c'),round:1};
function backend(){const refs=new Map();let writes=0,records=0;return {refs,get writes(){return writes},get records(){return records},createRecord:async text=>{assert.equal(JSON.parse(text).releaseAuthorized,false);records++;return sha('d')},createRef:async(ref,id)=>{writes++;if(refs.has(ref))return {status:422};refs.set(ref,id);return {status:201,ref,object:{type:'commit',sha:id}}},readRef:async ref=>({ref,object:{type:'commit',sha:refs.get(ref)}})}}
test('100 concurrent callers yield exactly one winner, including identical owners',async()=>{const b=backend();const rows=await Promise.all(Array.from({length:100},()=>acquireAtomicClaim({scope,owner:'same-owner',...b})));assert.equal(rows.filter(r=>r.acquired).length,1);assert.equal(b.refs.size,1);assert.equal(b.writes,100);for(const r of rows){assert.equal(r.actionAuthorized,false);assert.equal(r.releaseAuthorized,false)}});
test('repair head/base changes cannot reset epoch/version round budget',()=>{assert.equal(claimIdentity(scope).ref,claimIdentity({...scope,baseSha:sha('e'),headSha:sha('f'),epochSha:sha('f')}).ref);assert.notEqual(claimIdentity(scope).ref,claimIdentity({...scope,round:2}).ref);assert.throws(()=>claimIdentity({...scope,round:5}));});
test('successor scope is bound to the exact candidate and base',()=>{const s={...scope,kind:'successor-ready',round:0};assert.notEqual(claimIdentity(s).ref,claimIdentity({...s,headSha:sha('f')}).ref);assert.notEqual(claimIdentity(s).ref,claimIdentity({...s,baseSha:sha('f')}).ref)});
test('a lost success response never retries or grants execution, even to original owner',async()=>{const b=backend();const r=await acquireAtomicClaim({scope,owner:'one',...b,createRef:async(ref,id)=>{await b.createRef(ref,id);throw Error('lost')}});assert.equal(r.reason,'CREATE_OUTCOME_UNKNOWN');assert.equal(b.writes,1);assert.equal((await acquireAtomicClaim({scope,owner:'one',...b})).reason,'CREATE_REJECTED');assert.equal(b.writes,2)});
for(const status of [200,202,204,403,409,422,500])test('only explicit create-only HTTP201 can win: '+status,async()=>{const b=backend();const r=await acquireAtomicClaim({scope,owner:'one',...b,createRef:async()=>({status})});assert.equal(r.acquired,false)});
test('bad response, ref/commit/type drift and failed readback cannot grant a claim',async()=>{for(const patch of [{ref:'refs/heads/main'},{object:{type:'tree',sha:sha('d')}},{object:{type:'commit',sha:sha('e')}}]){const b=backend();const r=await acquireAtomicClaim({scope,owner:'one',...b,createRef:async(ref,id)=>({...await b.createRef(ref,id),...patch})});assert.equal(r.acquired,false)}for(const readRef of [async()=>{throw Error('offline')},async()=>({ref:'other'})]){const b=backend();assert.equal((await acquireAtomicClaim({scope,owner:'one',...b,readRef,pause:async()=>{}})).acquired,false)}});
test('invalid scope/owner and record failure stop before reservation',async()=>{const b=backend();for(const s of [{...scope,round:0},{...scope,extra:true},{...scope,version:'0.9.85.0558'},{...scope,headSha:'bad'}])assert.equal((await acquireAtomicClaim({scope:s,owner:'one',...b})).acquired,false);assert.equal((await acquireAtomicClaim({scope,owner:'bad owner',...b})).acquired,false);assert.equal((await acquireAtomicClaim({scope,owner:'one',...b,createRecord:async()=>null})).acquired,false);assert.equal(b.writes,0)});


for(const version of ['0.9.85.558','2026.12.26.1'])test('native REST adapter fixes host/methods, preserves201 versus422, no PATCH or retry: '+version,async()=>{
 const calls=[];let record,blob;
 const {createHash}=await import('node:crypto');
 const fetchImpl=async(url,o)=>{
  calls.push([url,o]);assert.equal(o.redirect,'error');assert.equal(o.cache,'no-store');const input=o.body?JSON.parse(o.body):null;let status=201,data;
  if(url.endsWith('/rulesets?per_page=100')){status=200;data=guardRows;}
  else if(/\/rulesets\/2856(?:5059|4924)$/.test(url)){status=200;data=guardRows.find(r=>url.endsWith('/'+r.id));}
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
 const r=await acquireAtomicClaim({scope:{...scope,version},owner:'native-test',...transport});assert.equal(r.acquired,true);assert.equal(calls.length,12);assert.deepEqual(calls.map(c=>c[1].method),['GET','GET','GET','GET','POST','POST','POST','GET','GET','GET','POST','GET']);assert.equal(calls.some(c=>c[1].method==='PATCH'),false);
});
test('native adapter rejects missing token and arbitrary write destinations before network',async()=>{
 assert.throws(()=>githubClaimTransport({}));let calls=0;const t=githubClaimTransport({token:'synthetic-noncredential',baseSha:sha('a'),fetchImpl:async()=>{calls++;throw Error('network')}});await assert.rejects(t.createRef('refs/heads/main',sha('b')));await assert.rejects(t.readRef('refs/heads/main'));assert.equal(calls,0);
});


test('JSON response fields cannot override the actual HTTP create status',async()=>{
 const id=claimIdentity(scope);const t=githubClaimTransport({token:'synthetic-noncredential',baseSha:sha('a'),fetchImpl:async url=>{
 let status=422,data={status:201,ref:id.ref,object:{type:'commit',sha:sha('d')}};
 if(url.endsWith('/rulesets?per_page=100')){status=200;data=guardRows;}
 else if(/\/rulesets\/2856(?:5059|4924)$/.test(url)){status=200;data=guardRows.find(r=>url.endsWith('/'+r.id));}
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
test('hidden bypass actors require exact protected owner snapshot, never an empty-list assumption',()=>{
 const hidden=structuredClone(guardRows);hidden.forEach(r=>delete r.bypass_actors);
 assert.equal(claimPolicyMatchesSnapshot(...hidden),true);
 for(const mutate of [r=>r[0].id++,r=>r[0].updated_at='2026-12-02T13:27:22.672+01:00',r=>r[1].created_at='other',r=>r[1].conditions.ref_name.include=['refs/tags/**'],r=>r[1].bypass_actors=[]]){const rows=structuredClone(hidden);mutate(rows);assert.equal(claimPolicyMatchesSnapshot(...rows),false);}
 const visible=structuredClone(guardRows);visible[1].bypass_actors.push({actor_id:5059236,actor_type:'Integration',bypass_mode:'always'});assert.equal(claimPolicyMatchesSnapshot(...visible),false);
});
test('native adapter rechecks policy after record creation and stops before ref on policy drift',async()=>{
 let policyReads=0;const writes=[],{createHash}=await import('node:crypto');
 const fetchImpl=async(url,o)=>{
  let status=200,data;const body=o.body?JSON.parse(o.body):null;
  if(url.endsWith('/rulesets?per_page=100')){policyReads++;data=guardRows;}
  else if(url.endsWith('/rulesets/'+guardRows[0].id))data={...guardRows[0],...(policyReads===2?{updated_at:'changed'}:{})};
  else if(url.endsWith('/rulesets/'+guardRows[1].id))data=guardRows[1];
  else if(url.endsWith('/git/commits/'+sha('a')))data={sha:sha('a'),tree:{sha:sha('b')}};
  else{writes.push(url);status=201;if(url.endsWith('/git/blobs'))data={sha:createHash('sha1').update('blob '+Buffer.byteLength(body.content)+'\0').update(body.content).digest('hex')};else if(url.endsWith('/git/trees'))data={sha:sha('e')};else if(url.endsWith('/git/commits'))data={sha:sha('f'),tree:{sha:body.tree},parents:body.parents.map(sha=>({sha})),message:body.message};else throw Error('unexpected ref write');}
  const r=new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;
 };
 const result=await acquireAtomicClaim({scope,owner:'native-drift',...githubClaimTransport({token:'synthetic-noncredential',baseSha:sha('a'),fetchImpl})});
 assert.equal(result.acquired,false);assert.equal(policyReads,2);assert.equal(writes.length,3);assert.equal(writes.some(p=>p.endsWith('/git/refs')),false);
});
test('native policy compatibility probe is bounded GET-only even with hidden actors and an empty successor queue',async()=>{
 const calls=[];
 const t=githubClaimTransport({token:'synthetic-noncredential',baseSha:sha('a'),fetchImpl:async(url,o)=>{
  calls.push([url,o.method]);let data;
  if(url.endsWith('/rulesets?per_page=100'))data=guardRows;
  else{data=structuredClone(guardRows.find(r=>url.endsWith('/'+r.id)));delete data.bypass_actors;}
  const r=new Response(JSON.stringify(data),{status:200,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;
 }});
 assert.equal(await t.verifyPolicy(),true);assert.equal(await t.verifyPolicy(),true);
 assert.equal(calls.length,3);assert.equal(calls.every(([,method])=>method==='GET'),true);
});


test('owner snapshot uses exact canonical UTC API timestamps, not localized connector display',()=>{
 for(const row of guardRows)for(const key of ['created_at','updated_at']){
  assert.match(row[key],/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  assert.equal(new Date(row[key]).toISOString(),row[key]);
 }
});
test('original direct GitHub ruleset bytes with hidden actors match the protected owner snapshot',async()=>{
 const raw=JSON.parse(await readFile(new URL('../../tests/fixtures/github/claim-rulesets-20261203-raw.json',import.meta.url),'utf8'));
 assert.equal(raw.length,2);
 assert.equal(raw.every(row=>!Object.hasOwn(row,'bypass_actors')),true);
 assert.equal(claimPolicyMatchesSnapshot(...raw),true);
 for(const mutate of [rows=>rows[0].updated_at='2026-12-02T12:27:21.673Z',rows=>rows[1].created_at='2026-12-02T12:24:57.447Z',rows=>rows[1].bypass_actors=[]]){
  const changed=structuredClone(raw);mutate(changed);
  assert.equal(claimPolicyMatchesSnapshot(...changed),false);
 }
});


test('equivalent valid UTC and offset policy instants preserve exact owner binding',()=>{
 const rows=structuredClone(guardRows);rows[0].updated_at='2026-12-02T13:27:21.672+01:00';
 rows.forEach(r=>delete r.bypass_actors);
 assert.equal(claimPolicyMatchesSnapshot(...rows),true);
 assert.equal(claimPolicyInstant('2026-12-02T07:27:21.672-05:00'),claimPolicyInstant(guardRows[0].updated_at));
 rows[0].updated_at='2026-12-02T13:27:21.673+01:00';
 assert.equal(claimPolicyMatchesSnapshot(...rows),false);
});
test('policy clock rejects invalid calendar, offset, missing precision and silent truncation',()=>{
 for(const value of [null,1,'','2026-02-30T12:27:21.672Z','2026-13-02T12:27:21.672Z','2026-12-02T24:27:21.672Z','2026-12-02T12:60:21.672Z','2026-12-02T12:27:60.672Z','2026-12-02T12:27:21Z','2026-12-02T12:27:21.67Z','2026-12-02T12:27:21.6720Z','2026-12-02T12:27:21.672+24:00','2026-12-02T12:27:21.672+01:60','2026-12-02T12:27:21.672-00:00','2026-12-02T12:27:21.672']){
  assert.equal(claimPolicyInstant(value),null,String(value));
  const rows=structuredClone(guardRows);rows[0].updated_at=value;
  assert.equal(claimPolicyMatchesSnapshot(...rows),false,String(value));
 }
 assert.notEqual(claimPolicyInstant('2024-02-29T12:27:21.672Z'),null);
 assert.equal(claimPolicyInstant('2025-02-29T12:27:21.672Z'),null);
});

import {dispatchInstallerOnce,dispatchReceiptId,exactInstallerRun,packageVersion,persistInstallerReceipt,persistInstallerPhase,createInstallerApi,createHistoricalBridgeGet,runInstallerObservation} from './mid-installer-dispatch.mjs';
import {mkdtemp,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('native installer HTTP adapter enforces response identity, content type and request cap',async()=>{
 let calls=0;const mk=(status,body,type,url)=>{const r=new Response(body,{status,headers:{'content-type':type}});Object.defineProperty(r,'url',{value:url});return r};
 const env={GH_TOKEN:'synthetic-noncredential'};
 const api=createInstallerApi(env,async(url,o)=>{calls++;assert.equal(o.redirect,'error');assert.equal(o.method,'GET');return mk(200,'{"ok":true}','application/json',url)});
 for(let i=0;i<42;i++)assert.deepEqual(await api('GET','test'),{status:200,data:{ok:true}});
 await assert.rejects(api('GET','test'),/REQUEST_LIMIT/);assert.equal(calls,42);
 const foreign=createInstallerApi(env,async url=>mk(200,'{}','application/json','https://invalid.example/'));await assert.rejects(foreign('GET','test'),/RESPONSE_HOST/);
 const badType=createInstallerApi(env,async url=>mk(200,'{}','text/html',url));await assert.rejects(badType('GET','test'),/RESPONSE_TYPE/);
 const missing=createInstallerApi(env,async url=>mk(404,'{}','application/json',url));assert.deepEqual(await missing('GET','test'),{status:404});
 for(const code of [403,429]){const refused=createInstallerApi(env,async url=>mk(code,'{"message":"refused"}','application/json',url));assert.equal((await refused('GET','test')).status,code)}
 const large=createInstallerApi(env,async url=>mk(200,'x'.repeat(4*1024*1024+1),'application/json',url));await assert.rejects(large('GET','test'),/RESPONSE_LIMIT/);
 const invalid=createInstallerApi(env,async url=>mk(200,'{','application/json',url));await assert.rejects(invalid('GET','test'),SyntaxError);
});
test('receipt file is private, create-only and bound to run and attempt',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'mid-receipt-test-'));try{const env={RUNNER_TEMP:dir,GITHUB_RUN_ID:'123',GITHUB_RUN_ATTEMPT:'2'},receipt={runId:456,releaseAuthorized:false};await persistInstallerReceipt(env,receipt);const file=join(dir,'mid-installer-receipt-123-2.json');assert.deepEqual(JSON.parse(await readFile(file,'utf8')),receipt);assert.equal((await stat(file)).mode&0o777,0o600);await assert.rejects(persistInstallerReceipt(env,receipt));await assert.rejects(persistInstallerReceipt({...env,GITHUB_RUN_ID:'../bad'},receipt));}finally{await rm(dir,{recursive:true,force:true})}
});
import {createHash} from 'node:crypto';
test('installer version accepts real-sized canonical Contents objects and rejects corrupted provenance',()=>{
 const bytes=Buffer.from(JSON.stringify({version:'0.9.85.563',padding:'x'.repeat(55370)}));
 const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 const data={type:'file',path:'package.json',encoding:'base64',size:bytes.length,sha,content:bytes.toString('base64').replace(/.{60}/g,'$&\n')};
 assert.ok(data.content.length>65536);
 assert.equal(packageVersion({status:200,data}),'0.9.85.563');
 for(const change of [{sha:'0'.repeat(40)},{size:bytes.length+1},{path:'other.json'},{type:'symlink'},{encoding:'utf8'},{content:data.content+' '},{size:131073}])assert.throws(()=>packageVersion({status:200,data:{...data,...change}}),/MID_INSTALL_DISPATCH_VERSION/);
 assert.throws(()=>packageVersion({status:403,data}),/MID_INSTALL_DISPATCH_VERSION/);
});
const dispatchScope={kind:'installer-dispatch',pr:1088,version:'0.9.85.563',epochSha:sha('a'),baseSha:sha('b'),headSha:sha('c'),round:0};
test('Installer claim key is global per package, not PR, version, attempt, or workflow',()=>{
 const s=dispatchScope;assert.equal(claimIdentity(s).ref,claimIdentity({...s,pr:1090,version:'0.9.85.564',epochSha:sha('d'),baseSha:sha('e')}).ref);
 assert.notEqual(claimIdentity(s).ref,claimIdentity({...s,headSha:sha('f')}).ref);
});
function dispatchFixture({mode='normal',shared=backend(),workflowSha}={}){
 const s=dispatchScope,repo={id:1305110795,full_name:'MeteoMartini/MID'},bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'},sourceHead=sha('d'),branch='chatgpt/test',runId=123,receipt={workflow_run_id:runId,run_url:'https://api.github.com/repos/MeteoMartini/MID/actions/runs/123',html_url:'https://github.com/MeteoMartini/MID/actions/runs/123'};
 let posts=0,refs=0,reads=0,requests=0;
 const run={id:runId,workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:s.headSha,repository:repo,head_repository:repo,actor:bot,triggering_actor:bot,run_attempt:1};
 const skipped={...run,id:444,event:'push',status:'completed',conclusion:'skipped'};
 const skippedNames=['Release-ZIP prüfen und immutable Snapshot vorbereiten','Vollständig geprüften Release sammeln und committen','Geprüften MID-Worker sicher automatisch veröffentlichen','GitHub-Pages-Artefakt parallel vorbereiten','MID auf GitHub Pages veröffentlichen · Versuch 1','Pages-Retry abkühlen · 1','MID auf GitHub Pages veröffentlichen · Versuch 2','Pages-Retry abkühlen · 2','MID auf GitHub Pages veröffentlichen · Versuch 3','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren','Release-Core, Build, Audit und iOS prüfen','Release-Heavy · ${{ matrix.shard }} · ${{ matrix.map_group }}','Release-Core-Regression · ${{ matrix.shard }}'];
 const get=async path=>{
  requests++;
  let d;
  if(path==='pulls/1088')d={number:1088,state:'closed',merged:true,draft:false,merged_by:bot,merge_commit_sha:s.baseSha,head:{sha:sourceHead,ref:branch,repo},base:{sha:s.epochSha,ref:'main',repo}};
  else if(path==='actions/runs/456')d={id:456,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',status:'completed',conclusion:'success',head_sha:sourceHead,head_branch:branch,repository:repo,head_repository:repo};
  else if(path==='actions/runs/789')d={id:789,workflow_id:358777143,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',status:'in_progress',head_sha:s.epochSha,head_branch:'main',run_attempt:1,repository:repo,head_repository:repo};
  else if(path==='commits/'+s.headSha)d={sha:s.headSha,parents:[{sha:s.baseSha}],author:bot,committer:bot,commit:{message:'Prepare MID agent release from PR #1088'},files:[{filename:'MID-professional-replacement.zip',status:'modified'}]};
  else if(path==='git/commits/'+s.baseSha)d={sha:s.baseSha,parents:[{sha:s.epochSha}],message:'MID Agent-Release PR #1088'};
  else if(path==='actions/workflows/315863138')d={id:315863138,path:'.github/workflows/install-mid.yml',state:'active'};
  else if(path.includes('/runs?head_sha='))d=mode==='existing'?{total_count:1,workflow_runs:[run]}:mode.startsWith('skip')?{total_count:1,workflow_runs:[{...skipped,...(mode==='skipActor'?{actor:{}}:{})}]}:{total_count:0,workflow_runs:[]};
  else if(path.startsWith('contents/.github/workflows/install-mid.yml?ref=')){assert.equal(path,'contents/.github/workflows/install-mid.yml?ref='+s.headSha);d={type:'file',path:'.github/workflows/install-mid.yml',sha:workflowSha??(mode==='skipBlob'?sha('e'):mode.startsWith('skipNew')?'93ec7e7157a9ad98f0505f54ba2bd56f07267461':'e679cb19a517e74ccca7ba57e0008e71b46ba74d')}}
  else if(path==='actions/runs/444')d=mode==='skipRunId'?{...skipped,id:445}:skipped;
  else if(path==='actions/runs/444/attempts/1/jobs?per_page=100'){const names=((mode.startsWith('skipNew')||['dc4cb28eda0c2bd579f5562b44d387c9f7e518f2','f19bca35799d1b7402153fccde7c0e74f6fbb18f','276f70cdf8e02c58b58a34c70200ca8b162cfeaf'].includes(workflowSha))&&mode!=='skipNewLegacyJobs'||mode==='skipLegacyExtra')?[...skippedNames,'Installer-Build unabhängig prüfen und signieren']:skippedNames;const jobs=names.map((name,i)=>({id:i+1,name,run_id:444,run_attempt:1,status:'completed',conclusion:'skipped',steps:[]}));if(mode==='skipSteps')jobs[0].steps=[{}];if(mode==='skipDuplicate')jobs[1].name=jobs[0].name;if(mode==='skipMissing')jobs.pop();if(mode==='skipNewForeign')jobs.at(-1).name='Unknown job';if(mode==='skipNewExecuted')jobs.at(-1).steps=[{}];if(mode==='skipNewDuplicate')jobs.at(-1).name=jobs[0].name;if(mode==='skipNewActive')Object.assign(jobs.at(-1),{status:'completed',conclusion:'success'});d={total_count:names.length,jobs}}
  else if(path==='branches/main'){refs++;d={protected:true,commit:{sha:mode==='drift'&&refs>1?sha('e'):s.headSha}}}
  else if(path==='branches/mid-stable')d={protected:true,commit:{sha:s.epochSha}};
  else if(path==='actions/runs/123'){reads++;if(mode==='missing'||(mode==='lag'&&reads<3))return {status:404};d={...run,...(mode==='foreign'?{head_sha:sha('e')}:mode==='attempt'?{run_attempt:2}: {})}}
  else throw Error('unexpected GET '+path);
  return {status:200,data:d};
 };
 const args={scope:s,sourceRunId:456,publisherRunId:789,publisherAttempt:1,sourceHead,branch,get,acquire:(scope,owner)=>acquireAtomicClaim({scope,owner,...shared,...(mode==='claimLost'?{createRef:async(ref,id)=>{await shared.createRef(ref,id);throw Error('lost')}}:{})}),verifyClaim:async c=>{if(mode==='claimDrift')throw Error('claim drift');assert.equal(shared.refs.get(c.ref),c.commitSha)},post:async(path,body)=>{posts++;requests++;assert.equal(path,'actions/workflows/315863138/dispatches');assert.deepEqual(body,{ref:'main',inputs:{expected_package_sha:s.headSha}});if(mode==='lost')throw Error('lost');return {status:mode==='noReceipt'?204:200,data:{...receipt,...(mode==='url'?{run_url:'https://else.test'}:{})}}}};
 const receipts=[];args.recordReceipt=async value=>{if(mode==='sinkFail')throw Error('sink');receipts.push(value)};
 return {args,receipts,get posts(){return posts},get reads(){return reads},get requests(){return requests}};
}
test('exact receipt, delayed GET visibility and package-bound run; no repeated POST',async()=>{
 for(const mode of ['normal','lag']){const f=dispatchFixture({mode});const r=await dispatchInstallerOnce(f.args);assert.equal(r.runId,123);assert.equal(r.releaseAuthorized,false);assert.equal(f.posts,1);assert.equal(f.reads,mode==='lag'?3:1)}
});
test('receipt-bound partial auxiliary Run metadata settles by GET only, within the existing three-read limit',async()=>{
 for(const field of ['head_repository','actor','triggering_actor','run_attempt']){
  const f=dispatchFixture(),get=f.args.get;let reads=0,pauses=[];
  f.args.get=async path=>{const r=await get(path);if(path==='actions/runs/123'&&++reads<3)return {...r,data:{...r.data,[field]:null}};return r};
  f.args.pause=async n=>pauses.push(n);
  const result=await dispatchInstallerOnce(f.args);
  assert.equal(result.runId,123);assert.equal(result.releaseAuthorized,false);assert.equal(f.posts,1);assert.equal(f.receipts.length,1);assert.equal(reads,3);assert.deepEqual(pauses,[1,2]);
 }
});
test('persistent partial Run identity retains receipt and halts with safe predicate diagnostics',async()=>{
 const f=dispatchFixture(),get=f.args.get;let reads=0;
 f.args.get=async path=>{const r=await get(path);if(path==='actions/runs/123'){reads++;return {...r,data:{...r.data,triggering_actor:null}}}return r};
 await assert.rejects(dispatchInstallerOnce(f.args),{message:'MID_INSTALL_DISPATCH_RUN_IDENTITY_TRIGGERING_ACTOR'});
 assert.equal(reads,3);assert.equal(f.posts,1);assert.equal(f.receipts.length,1);
 await assert.rejects(dispatchInstallerOnce(f.args));assert.equal(f.posts,1);
});
test('complete foreign or missing core Run identity never receives a visibility retry',async()=>{
 const variants=[{id:124},{workflow_id:1},{path:'foreign.yml'},{event:'push'},{head_branch:'other'},{head_sha:sha('f')},{repository:null},{repository:{id:1,full_name:'foreign/repo'}},{head_repository:{id:1}},{actor:{id:1}},{triggering_actor:{type:'User'}},{run_attempt:2},{run_attempt:0}];
 for(const change of variants){
  const f=dispatchFixture(),get=f.args.get;let reads=0,pauses=0;
  f.args.get=async path=>{const r=await get(path);if(path==='actions/runs/123'){reads++;return {...r,data:{...r.data,triggering_actor:null,...change}}}return r};
  f.args.pause=async()=>pauses++;
  await assert.rejects(dispatchInstallerOnce(f.args),/^Error: MID_INSTALL_DISPATCH_RUN_IDENTITY_[A-Z_]+$/);
  assert.equal(reads,1);assert.equal(pauses,0);assert.equal(f.posts,1);assert.equal(f.receipts.length,1);
 }
});
test('partial metadata does not make transport errors retryable or refund a claim',async()=>{
 for(const status of [403,429,500]){
  const f=dispatchFixture(),get=f.args.get;let reads=0,pauses=0;
  f.args.get=async path=>{if(path==='actions/runs/123'){reads++;return {status}}return get(path)};
  f.args.pause=async()=>pauses++;
  await assert.rejects(dispatchInstallerOnce(f.args),/RUN_READBACK/);assert.equal(reads,1);assert.equal(pauses,0);assert.equal(f.posts,1);
 }
});
test('404 and partial metadata share one three-GET budget; later foreign metadata never settles',async()=>{
 for(const sequence of [['404','partial','good'],['partial','404','good'],['partial','partial','partial'],['partial','foreign','good'],['404','404','partial']]){
  const f=dispatchFixture(),get=f.args.get;let reads=0;
  f.args.get=async path=>{const r=await get(path);if(path!=='actions/runs/123')return r;const item=sequence[reads++];if(item==='404')return {status:404};if(item==='partial')return {...r,data:{...r.data,triggering_actor:null}};if(item==='foreign')return {...r,data:{...r.data,actor:{id:1,login:'other',type:'Bot'}}};return r};
  if(sequence[2]==='good'&&!sequence.includes('foreign'))await dispatchInstallerOnce(f.args);else await assert.rejects(dispatchInstallerOnce(f.args),/RUN_IDENTITY/);
  assert.equal(reads,sequence.includes('foreign')?2:3);assert.equal(f.posts,1);assert.equal(f.receipts.length,1);
 }
});
test('only a fully verified inert bot push is ignored by both fences',async()=>{
 for(const mode of ['skipGood','skipNewGood']){const good=dispatchFixture({mode});await dispatchInstallerOnce(good.args);assert.equal(good.posts,1)}
 for(const mode of ['skipActor','skipBlob','skipSteps','skipDuplicate','skipMissing','skipRunId','skipNewLegacyJobs','skipLegacyExtra','skipNewForeign','skipNewExecuted','skipNewDuplicate','skipNewActive']){const f=dispatchFixture({mode});await assert.rejects(dispatchInstallerOnce(f.args),/EXISTING_OR_UNKNOWN_RUN|INERT_VISIBILITY_EXHAUSTED/);assert.equal(f.posts,0)}
});
test('setup-node 7.2.0 exact signed graph preserves both inert fences',async()=>{
 const workflowSha='dc4cb28eda0c2bd579f5562b44d387c9f7e518f2';
 const good=dispatchFixture({mode:'skipNewGood',workflowSha});const receipt=await dispatchInstallerOnce(good.args);assert.equal(good.posts,1);assert.equal(receipt.releaseAuthorized,false);
 for(const mode of ['skipActor','skipSteps','skipDuplicate','skipMissing','skipRunId','skipNewLegacyJobs','skipNewForeign','skipNewExecuted','skipNewDuplicate','skipNewActive']){const f=dispatchFixture({mode,workflowSha});await assert.rejects(dispatchInstallerOnce(f.args),/EXISTING_OR_UNKNOWN_RUN|INERT_VISIBILITY_EXHAUSTED/);assert.equal(f.posts,0)}
});
test('native setup-node 7.2.0 exact profile preserves both inert fences',async()=>{
 const workflowSha='276f70cdf8e02c58b58a34c70200ca8b162cfeaf';
 const good=dispatchFixture({mode:'skipNewGood',workflowSha});const receipt=await dispatchInstallerOnce(good.args);assert.equal(good.posts,1);assert.equal(receipt.releaseAuthorized,false);
 for(const mode of ['skipActor','skipSteps','skipDuplicate','skipMissing','skipRunId','skipNewLegacyJobs','skipNewForeign','skipNewExecuted','skipNewDuplicate','skipNewActive']){const f=dispatchFixture({mode,workflowSha});await assert.rejects(dispatchInstallerOnce(f.args),/EXISTING_OR_UNKNOWN_RUN|INERT_VISIBILITY_EXHAUSTED/);assert.equal(f.posts,0)}
});
test('native setup-node 7.2.0 negative fixtures recover after only their declared defect is repaired',async t=>{
 const workflowSha='276f70cdf8e02c58b58a34c70200ca8b162cfeaf',jobsPath='actions/runs/444/attempts/1/jobs?per_page=100';
 const healthyJobs=(await dispatchFixture({mode:'skipNewGood',workflowSha}).args.get(jobsPath)).data.jobs;
 for(const mode of ['skipActor','skipSteps','skipDuplicate','skipMissing','skipRunId'])await t.test(mode,async()=>{
  const f=dispatchFixture({mode,workflowSha}),get=f.args.get;
  f.args.get=async path=>{
   const r=await get(path);
   if(mode==='skipActor'&&path.includes('/runs?head_sha='))r.data.workflow_runs[0].actor={...r.data.workflow_runs[0].triggering_actor};
   if(mode==='skipRunId'&&path==='actions/runs/444')r.data.id=444;
   if(path===jobsPath){
    if(mode==='skipSteps')r.data.jobs[0].steps=[];
    if(mode==='skipDuplicate')r.data.jobs[1].name=healthyJobs[1].name;
    if(mode==='skipMissing')r.data.jobs.push(structuredClone(healthyJobs[r.data.jobs.length]));
   }
   return r;
  };
  const receipt=await dispatchInstallerOnce(f.args);
  assert.equal(f.posts,1);assert.equal(receipt.releaseAuthorized,false);
 });
});
test('.594 bounded finalizer retry exact signed graph preserves both inert fences',async()=>{
 const workflowSha='f19bca35799d1b7402153fccde7c0e74f6fbb18f';
 const good=dispatchFixture({mode:'skipNewGood',workflowSha});const receipt=await dispatchInstallerOnce(good.args);assert.equal(good.posts,1);assert.equal(receipt.releaseAuthorized,false);
 for(const mode of ['skipActor','skipSteps','skipDuplicate','skipMissing','skipRunId','skipNewLegacyJobs','skipNewForeign','skipNewExecuted','skipNewDuplicate','skipNewActive']){const f=dispatchFixture({mode,workflowSha});await assert.rejects(dispatchInstallerOnce(f.args),/EXISTING_OR_UNKNOWN_RUN|INERT_VISIBILITY_EXHAUSTED/);assert.equal(f.posts,0)}
});
test('inert inventory with delayed receipt fits publisher request budget',async()=>{
 const f=dispatchFixture({mode:'skipGood'});const get=f.args.get;let receipts=0;
 f.args.get=async path=>{if(path==='actions/runs/123'&&++receipts<3){await get(path);return {status:404}}return get(path)};
 await dispatchInstallerOnce(f.args);assert.equal(f.posts,1);assert.equal(f.requests+1,28); // package GET belongs to native wrapper
});
test('validated receipt is recorded before readback, and sink failure never retries POST',async()=>{
 const f=dispatchFixture({mode:'missing'});await assert.rejects(dispatchInstallerOnce(f.args));assert.equal(f.receipts.length,1);assert.equal(f.receipts[0].runId,123);assert.equal(f.receipts[0].releaseAuthorized,false);assert.equal(f.posts,1);
 const s=dispatchFixture({mode:'sinkFail'});await assert.rejects(dispatchInstallerOnce(s.args));assert.equal(s.posts,1);assert.equal(s.reads,0);await assert.rejects(dispatchInstallerOnce(s.args));assert.equal(s.posts,1);
 const bad=dispatchFixture({mode:'noReceipt'});await assert.rejects(dispatchInstallerOnce(bad.args));assert.equal(bad.receipts.length,0);
});
test('unknown receipt or execution, foreign run, missing run, attempt drift, claim drift and ref drift cannot replay',async()=>{
 for(const mode of ['lost','noReceipt','url','foreign','missing','attempt','claimLost','claimDrift','drift','existing']){
  const f=dispatchFixture({mode});await assert.rejects(dispatchInstallerOnce(f.args));const first=f.posts;assert.equal(first,['lost','noReceipt','url','foreign','missing','attempt'].includes(mode)?1:0);
  await assert.rejects(dispatchInstallerOnce(f.args));assert.equal(f.posts,first);
 }
});
test('two protocol participants cannot dispatch the same ZIP twice',async()=>{
 const shared=backend(),a=dispatchFixture({shared}),b=dispatchFixture({shared});
 const r=await Promise.allSettled([dispatchInstallerOnce(a.args),dispatchInstallerOnce(b.args)]);
 assert.equal(r.filter(x=>x.status==='fulfilled').length,1);assert.equal(a.posts+b.posts,1);
});
function observationFixture(change=()=>{}){
 const f=dispatchFixture(),s=f.args.scope,identity=claimIdentity(s),claim=sha('e');
 const input={scope:s,sourceRunId:456,publisherRunId:789,publisherAttempt:1,sourceHead:f.args.sourceHead,branch:f.args.branch,claimCommitSha:claim};
 const bytes=Buffer.from(JSON.stringify({schema:'mid.atomic-claim-record.v2',repository:'MeteoMartini/MID',...identity,owner:'installer-dispatch:789:1:456',actionAuthorized:false,releaseAuthorized:false},null,2)+'\n');
 const recordFile={type:'file',path:'.mid/cd-claim.json',encoding:'base64',size:bytes.length,sha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),content:bytes.toString('base64')};
 const calls=[];
 const fetchImpl=async(url,o)=>{
  assert.equal(o.method,'GET');calls.push(url);const path=url.replace('https://api.github.com/repos/MeteoMartini/MID/','');let data,status=200;
  if(path==='rulesets?per_page=100')data=guardRows.map(x=>({id:x.id,name:x.name,target:x.target}));
  else if(path.startsWith('rulesets/'))data=structuredClone(guardRows.find(x=>x.id===Number(path.split('/')[1])));
  else if(path==='git/ref/'+identity.ref.slice(5))data={ref:identity.ref,object:{type:'commit',sha:claim}};
  else if(path==='git/commits/'+claim)data={sha:claim,parents:[{sha:s.baseSha}],message:'MID CD claim '+createHash('sha256').update(bytes).digest('hex')};
  else if(path==='contents/.mid/cd-claim.json?ref='+claim)data=structuredClone(recordFile);
  else if(path.includes('/runs?head_sha='))data={total_count:1,workflow_runs:[(await f.args.get('actions/runs/123')).data]};
  else data=(await f.args.get(path)).data;
  const response={data,status};change(path,response,input);const text=JSON.stringify(response.data),encoded=new TextEncoder().encode(text),stream=new ReadableStream({start(c){c.enqueue(encoded.slice(0,7));c.enqueue(encoded.slice(7));c.close()}});
  const r=new Response(stream,{status:response.status,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;
 };
 return{input,fetchImpl,calls};
}
test('native read-only recovery verifies immutable claim, lineage and singleton run with streamed HTTP',async()=>{
 const f=observationFixture();const r=await runInstallerObservation(f.input,{GH_TOKEN:'synthetic-noncredential'},f.fetchImpl);assert.equal(r.state,'OBSERVED_INSTALLER_RUN_ONLY');assert.equal(r.runId,123);assert.equal(r.receiptOriginalVerified,false);assert.equal(r.replayAuthorized,false);assert.equal(r.releaseAuthorized,false);assert.equal(f.calls.length,18);
});
test('streamed native dispatch transport preserves receipt file through delayed and failed readback',async()=>{
 for(const outcome of ['late','429','lost-post']){
  const dir=await mkdtemp(join(tmpdir(),'mid-native-dispatch-'));try{
   const f=dispatchFixture({mode:'skipGood'}),env={GH_TOKEN:'synthetic-noncredential',RUNNER_TEMP:dir,GITHUB_RUN_ID:'789',GITHUB_RUN_ATTEMPT:'1'};let reads=0,postCount=0,requests=0;
   const bytes=Buffer.from(JSON.stringify({version:f.args.scope.version,padding:'x'.repeat(55370)}));const pkg={type:'file',path:'package.json',encoding:'base64',size:bytes.length,sha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),content:bytes.toString('base64')};
   const api=createInstallerApi(env,async(url,o)=>{
    requests++;let r;const path=url.replace('https://api.github.com/repos/MeteoMartini/MID/','');
    if(o.method==='POST'){postCount++;if(outcome==='lost-post')throw Error('response lost');r=await f.args.post(path,JSON.parse(o.body))}
    else {assert.equal(o.method,'GET');if(path.startsWith('contents/package.json?'))r={status:200,data:pkg};else if(path==='actions/runs/123'&&++reads<3)r={status:outcome==='429'?429:404,data:{}};else r=await f.args.get(path)}
    const data=new TextEncoder().encode(JSON.stringify(r.data??{}));const response=new Response(new ReadableStream({start(c){c.enqueue(data.slice(0,17));c.enqueue(data.slice(17));c.close()}}),{status:r.status,headers:{'content-type':'application/json'}});Object.defineProperty(response,'url',{value:url});return response;
   });
   assert.equal(packageVersion(await api('GET','contents/package.json?ref='+f.args.scope.headSha)),f.args.scope.version);
   const args={...f.args,get:p=>api('GET',p),post:(p,b)=>api('POST',p,b),recordReceipt:r=>persistInstallerReceipt(env,r)};
   if(outcome==='late'){await dispatchInstallerOnce(args);assert.equal(requests,28)}else await assert.rejects(dispatchInstallerOnce(args));
   assert.equal(postCount,1);
   const file=join(dir,'mid-installer-receipt-789-1.json');if(outcome==='lost-post')await assert.rejects(readFile(file));else{const receipt=JSON.parse(await readFile(file,'utf8'));assert.equal(receipt.runId,123);assert.equal(receipt.releaseAuthorized,false)}
  }finally{await rm(dir,{recursive:true,force:true})}
 }
});
test('read-only recovery holds on missing claim, malformed record, source drift, ambiguous inventory or foreign run',async()=>{
 const cases=[
  (p,r)=>{if(p.startsWith('git/ref/'))r.status=404},
  (p,r)=>{if(p.startsWith('contents/.mid/'))r.data.content+='!'},
  (p,r)=>{if(p==='actions/runs/456')r.data.conclusion='failure'},
  (p,r)=>{if(p.includes('/runs?head_sha='))r.data.total_count=0},
  (p,r)=>{if(p.includes('/runs?head_sha=')){r.data.total_count=2;r.data.workflow_runs.push(r.data.workflow_runs[0])}},
  (p,r)=>{if(p==='actions/runs/123')r.data.head_sha=sha('f')},
  (p,r)=>{if(p==='actions/runs/123')r.data.run_attempt=2},
  (p,r)=>{if(p==='actions/runs/123')r.status=429}
 ];
 for(const change of cases){const f=observationFixture(change);await assert.rejects(runInstallerObservation(f.input,{GH_TOKEN:'synthetic-noncredential'},f.fetchImpl))}
 const conflict=observationFixture();conflict.input.originalReceipt={runId:999};await assert.rejects(runInstallerObservation(conflict.input,{GH_TOKEN:'synthetic-noncredential'},conflict.fetchImpl),/RECEIPT_CONFLICT/);
});

test('two shared visibility reads plus inert fences and delayed receipt fit all 30 requests',async()=>{
 for(const split of [false,true]){
 const f=dispatchFixture({mode:'skipGood'}),get=f.args.get;let prs=0,receipts=0,files=0,jobs=0;
 f.args.get=async path=>{const r=await get(path);
 if(path==='pulls/1088'){prs++;if(split?prs===1||prs===3:prs<3){r.data.state='open';r.data.merged=false;r.data.merged_by=null}}
 if(path.startsWith('contents/.github/workflows/'))files++;
 if(path.includes('/attempts/1/jobs'))jobs++;
 if(path==='actions/runs/123'&&++receipts<3)return {status:404};
 return r};
 await dispatchInstallerOnce(f.args);assert.equal(f.posts,1);assert.equal(f.requests+1,30);assert.equal(files,1);assert.equal(jobs,2);
 }
});
test('visibility budget exhausted before second fence cannot authorize POST',async()=>{
 const f=dispatchFixture({mode:'skipGood'}),get=f.args.get;let prs=0;
 f.args.get=async path=>{const r=await get(path);if(path==='pulls/1088'&&++prs!==3){r.data.state='open';r.data.merged=false;r.data.merged_by=null}return r};
 await assert.rejects(dispatchInstallerOnce(f.args),/MID_INSTALL_DISPATCH_PR_/);assert.equal(f.posts,0);assert.equal(prs,4);
});

// Regression for the real .571 pre-dispatch visibility collision. Native shape,
// no broad retry, no refund/replay, and no fabricated acceptance of pending jobs.
test('known bot push visibility settles before or after claim; still one POST',async()=>{
 for(const fence of [1,2])for(const kind of ['run','detail','jobs','jobStatus']){
  const f=dispatchFixture({mode:'skipGood'}),get=f.args.get;let lists=0,pauses=0,claims=0;
  const acquire=f.args.acquire;f.args.acquire=async(...a)=>{claims++;return acquire(...a)};
  f.args.get=async path=>{const r=await get(path);
   if(path.includes('/runs?head_sha=')){lists++;if(kind==='run'&&lists===fence){r.data.workflow_runs[0].status='in_progress';r.data.workflow_runs[0].conclusion=null}}
   if(path==='actions/runs/444'&&kind==='detail'&&lists===fence){r.data={...r.data,status:'queued',conclusion:null}}
   if(path.includes('/attempts/1/jobs')&&kind==='jobs'&&lists===fence){r.data.jobs=r.data.jobs.slice(0,7);r.data.total_count=7}
   if(path.includes('/attempts/1/jobs')&&kind==='jobStatus'&&lists===fence){r.data.jobs[0].status='queued';r.data.jobs[0].conclusion=null}
   return r};
  f.args.pause=async n=>{assert.equal(n,1);pauses++;assert.equal(f.posts,0);assert.equal(claims,fence===1?0:1)};
  await dispatchInstallerOnce(f.args);assert.equal(pauses,1);assert.equal(claims,1);assert.equal(f.posts,1);
 }
});
test('visibility exhaustion before claim has no reservation; after claim has no replay',async()=>{
 for(const fence of [1,2]){
  const f=dispatchFixture({mode:'skipGood'}),get=f.args.get;let lists=0,claims=0,pauses=[];
  const acquire=f.args.acquire;f.args.acquire=async(...a)=>{claims++;return acquire(...a)};
  f.args.get=async path=>{const r=await get(path);if(path.includes('/runs?head_sha=')&&++lists>=fence){r.data.workflow_runs[0].status='queued';r.data.workflow_runs[0].conclusion=null}return r};
  f.args.pause=async n=>{pauses.push(n)};
  await assert.rejects(dispatchInstallerOnce(f.args),/INERT_VISIBILITY_EXHAUSTED/);
  assert.deepEqual(pauses,[1,2,3,4]);assert.equal(claims,fence===1?0:1);assert.equal(f.posts,0);
 }
});
test('a dispatch appearing during settling is terminal; no pause on malformed identity or executed steps',async()=>{
 const paths=['actor','head','attempt','steps','duplicate','workflow'];
 for(const kind of paths){const f=dispatchFixture({mode:'skipGood'}),get=f.args.get;let pauses=0,claims=0;
  f.args.pause=async()=>{pauses++};f.args.acquire=async()=>{claims++;throw Error('must not claim')};
  f.args.get=async path=>{const r=await get(path);
   if(path.includes('/runs?head_sha=')){const run=r.data.workflow_runs[0];if(kind==='actor')run.actor={};if(kind==='head')run.head_sha=sha('e');if(kind==='attempt')run.run_attempt=2;if(kind==='workflow')run.workflow_id=1}
   if(path.includes('/attempts/1/jobs')){if(kind==='steps')r.data.jobs[0].steps=[{}];if(kind==='duplicate')r.data.jobs[1].id=r.data.jobs[0].id}
   return r};
  await assert.rejects(dispatchInstallerOnce(f.args),/EXISTING_OR_UNKNOWN_RUN/);assert.equal(pauses,0);assert.equal(claims,0);assert.equal(f.posts,0);
 }
 const f=dispatchFixture({mode:'skipGood'}),get=f.args.get;let lists=0;
 f.args.get=async path=>{const r=await get(path);if(path.includes('/runs?head_sha=')){lists++;if(lists===1){r.data.workflow_runs[0].status='queued';r.data.workflow_runs[0].conclusion=null}else r.data.workflow_runs.push({...r.data.workflow_runs[0],id:445,event:'workflow_dispatch'}),r.data.total_count=2}return r};
 await assert.rejects(dispatchInstallerOnce(f.args),/EXISTING_OR_UNKNOWN_RUN/);assert.equal(f.posts,0);
});
test('settling shares one budget across fences; refs are rechecked after the wait',async()=>{
 const f=dispatchFixture({mode:'skipGood'}),get=f.args.get;let lists=0,paused=0;
 f.args.get=async path=>{const r=await get(path);if(path.includes('/runs?head_sha=')){lists++;if([1,2,4,5].includes(lists)){r.data.workflow_runs[0].status='queued';r.data.workflow_runs[0].conclusion=null}}return r};
 f.args.pause=async n=>{assert.equal(n,++paused)};
 await dispatchInstallerOnce(f.args);assert.equal(paused,4);assert.equal(f.posts,1);assert.ok(f.requests+1<=42);
 const drift=dispatchFixture({mode:'skipGood'}),dg=drift.args.get;let wait=false;
 drift.args.get=async path=>{const r=await dg(path);if(path.includes('/runs?head_sha=')&&!wait){r.data.workflow_runs[0].status='queued';r.data.workflow_runs[0].conclusion=null}if(path==='branches/main'&&wait)r.data.commit.sha=sha('e');return r};
 drift.args.pause=async()=>{wait=true};await assert.rejects(dispatchInstallerOnce(drift.args),/REF_DRIFT/);assert.equal(drift.posts,0);
});

test('native HTTP cap covers maximal shared inventory, PR and receipt lag with one POST',async()=>{
 const f=dispatchFixture({mode:'skipGood'}),get=f.args.get;let lists=0,prs=0,receipts=0,calls=0;
 const api=createInstallerApi({GH_TOKEN:'synthetic-noncredential'},async(url,o)=>{
  calls++;const path=url.replace('https://api.github.com/repos/MeteoMartini/MID/','');let r;
  if(o.method==='POST')r=await f.args.post(path,JSON.parse(o.body));
  else{r=await get(path);
   if(path==='pulls/1088'&&++prs<3){r.data.state='open';r.data.merged=false;r.data.merged_by=null}
   if(path.includes('/runs?head_sha=')){lists++;if([1,2,4,5].includes(lists)){r.data.workflow_runs[0].status='queued';r.data.workflow_runs[0].conclusion=null}}
   if(path==='actions/runs/123'&&++receipts<3)r={status:404,data:{}};
  }
  const response=new Response(JSON.stringify(r.data),{status:r.status,headers:{'content-type':'application/json'}});Object.defineProperty(response,'url',{value:url});return response;
 });
 await dispatchInstallerOnce({...f.args,get:p=>api('GET',p),post:(p,b)=>api('POST',p,b)});
 assert.equal(f.posts,1);assert.equal(calls+1,42); // native wrapper also reads package.json once
});


const expectedInstallerPhases=["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","RECEIPT_PERSISTED","RUN_OBSERVED"];
const diagnosticCases=[["normal",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","RECEIPT_PERSISTED","RUN_OBSERVED"]],["lag",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","RECEIPT_PERSISTED","RUN_OBSERVED"]],["existing",0,["STARTED","HALT"]],["claimLost",0,["STARTED","CLAIM_INTENT","HALT"]],["claimDrift",0,["STARTED","CLAIM_INTENT","HALT"]],["drift",0,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","HALT"]],["lost",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","HALT"]],["noReceipt",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","HALT"]],["url",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","HALT"]],["foreign",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","RECEIPT_PERSISTED","HALT"]],["missing",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","RECEIPT_PERSISTED","HALT"]],["attempt",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","RECEIPT_PERSISTED","HALT"]],["sinkFail",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","HALT"]],["skipGood",1,["STARTED","CLAIM_INTENT","CLAIM_VERIFIED","FINAL_FENCE_AND_POST_INTENT","RECEIPT_PERSISTED","RUN_OBSERVED"]],["skipSteps",0,["STARTED","HALT"]]];
for(const [mode,posts,want] of diagnosticCases)test('installer phase diagnostic: '+mode,async()=>{
 const f=dispatchFixture({mode}),rows=[];
 f.args.recordPhase=async row=>rows.push(row);
 if(want.at(-1)==='HALT')await assert.rejects(dispatchInstallerOnce(f.args));else await dispatchInstallerOnce(f.args);
 assert.deepEqual(rows.map(r=>r.phase),want);assert.equal(f.posts,posts);
 for(const [i,row] of rows.entries()){
  assert.equal(row.lastAcknowledgedPhase,i===0?null:rows[i-1].phase);
  assert.equal(row.packageSha,f.args.scope.headSha);assert.equal(row.sourceHead,f.args.sourceHead);
  assert.equal(row.publisherRunId,f.args.publisherRunId);assert.equal(row.publisherAttempt,f.args.publisherAttempt);
  assert.equal(row.writeAuthorized,false);assert.equal(row.replayAuthorized,false);assert.equal(row.releaseAuthorized,false);
  assert.equal(row.claimRef,claimIdentity(f.args.scope).ref);
  assert.equal(row.reason===null,row.phase!=='HALT');
 }
 if(want.at(-1)==='HALT')assert.match(rows.at(-1).reason,/^MID_INSTALL_DISPATCH_[A-Z_]+$/);
});
for(const phase of expectedInstallerPhases)test('phase sink failure is fail closed: '+phase,async()=>{
 const f=dispatchFixture(),rows=[];
 f.args.recordPhase=async row=>{if(row.phase===phase)throw Error('synthetic sensitive text');rows.push(row)};
 await assert.rejects(dispatchInstallerOnce(f.args));
 const expectedPosts=['RECEIPT_PERSISTED','RUN_OBSERVED'].includes(phase)?1:0;
 assert.equal(f.posts,expectedPosts);assert.equal(rows.at(-1).phase,'HALT');
 assert.equal(rows.at(-1).reason,'MID_INSTALL_DISPATCH_UNVERIFIED');
 assert.equal(JSON.stringify(rows).includes('synthetic sensitive text'),false);
});
test('diagnostic checkpoints do not add API calls or change final fence to POST ordering',async()=>{
 const f=dispatchFixture(),g=dispatchFixture(),events=[];
 const get=f.args.get,post=f.args.post;
 f.args.get=async path=>{events.push('GET '+path);return get(path)};
 f.args.post=async(path,body)=>{events.push('POST');return post(path,body)};
 f.args.recordPhase=async row=>events.push(row.phase);
 await dispatchInstallerOnce(f.args);await dispatchInstallerOnce(g.args);
 assert.equal(f.requests,g.requests);assert.equal(f.posts,1);
 const pos=events.indexOf('POST');
 assert.equal(events[pos-1],'GET branches/mid-stable');
 assert.equal(events[pos-2],'GET branches/main');
});

test('phase files are private, create-only and run-attempt bound',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'mid-phase-test-'));try{
  const env={RUNNER_TEMP:dir,GITHUB_RUN_ID:'789',GITHUB_RUN_ATTEMPT:'1'},f=dispatchFixture(),rows=[];
  f.args.recordPhase=async row=>{rows.push(row);await persistInstallerPhase(env,row)};
  await dispatchInstallerOnce(f.args);assert.equal(rows.length,6);
  for(const row of rows){const file=join(dir,'mid-installer-phase-789-1-'+row.phase+'.json');assert.deepEqual(JSON.parse(await readFile(file,'utf8')),row);assert.equal((await stat(file)).mode&0o777,0o600)}
  await assert.rejects(persistInstallerPhase(env,rows[0]));
  for(const change of [{phase:'../../foreign'},{publisherAttempt:2},{publisherRunId:456},{releaseAuthorized:true},{replayAuthorized:true},{writeAuthorized:true}])await assert.rejects(persistInstallerPhase(env,{...rows[0],...change}));
 }finally{await rm(dir,{recursive:true,force:true})}
});


// Migration-only diagnostic adapter. Exercise the original protected HTTP
// transport, not a second GitHub client, and preserve the ordinary default.
test('Q3g bridge GET preserves genuine claim-ref 404 bodies, never exposing write paths',async()=>{
 const token='synthetic-noncredential',hash='a'.repeat(64);
 const path='git/ref/tags/mid-cd-claims/installer-dispatch/'+hash;
 const absent={message:'Not Found',status:'404',documentation_url:'https://docs.github.com/rest/git/refs#get-a-reference'};
 const calls=[];
 const get=createHistoricalBridgeGet({GH_TOKEN:token},async(url,options)=>{
  calls.push([url,options.method]);assert.equal(options.method,'GET');assert.equal(options.redirect,'error');assert.equal(options.cache,'no-store');
  const response=new Response(JSON.stringify(absent),{status:404,headers:{'content-type':'application/json; charset=utf-8'}});
  Object.defineProperty(response,'url',{value:url});return response;
 });
 assert.deepEqual(await get(path),{status:404,data:absent});
 assert.deepEqual(await get('branches/main'),{status:404});
 for(const forbidden of ['actions/workflows/315863138/dispatches','git/refs','git/ref/tags/mid-cd-claims/installer-dispatch/../bad','git/ref/tags/mid-cd-claims/installer-dispatch/'+hash.toUpperCase(),'pulls/1/merge','actions/runs?status=in_progress&per_page=100',null]){
  await assert.rejects(get(forbidden),/MID_INSTALL_DISPATCH_BRIDGE_GET_PATH/);
 }
 assert.equal(calls.length,2);
 assert.throws(()=>createHistoricalBridgeGet({GH_TOKEN:'bad'},async()=>{}),/BRIDGE_GET_CREDENTIAL/);
 assert.throws(()=>createHistoricalBridgeGet({GH_TOKEN:token},null),/BRIDGE_GET_CREDENTIAL/);
});
test('Q3g bridge GET permits only expected original legacy/claim/Installer lineage reads',async()=>{
 const h='a'.repeat(40),call=[];
 const paths=['branches/main','branches/mid-stable','releases/latest','git/ref/tags/v0.9.85.601',
 'git/commits/'+h,'actions/runs?head_sha='+h+'&per_page=100','actions/runs/48719433334',
 'actions/runs/48719433334/attempts/1','actions/runs/48719433334/attempts/1/jobs?per_page=100',
 'actions/workflows/315863138','actions/workflows/315863138/runs?head_sha='+h+'&event=workflow_dispatch&per_page=100',
 'contents/.mid/cd-claim.json?ref='+h,'pulls/1153','commits/'+h];
 const get=createHistoricalBridgeGet({GH_TOKEN:'synthetic-noncredential'},async(url,o)=>{
  call.push([url,o]);assert.equal(o.method,'GET');assert.equal(o.body,undefined);
  const x=new Response('{"shape":"diagnostic"}',{status:200,headers:{'content-type':'application/json'}});
  Object.defineProperty(x,'url',{value:url});return x;
 });
 for(const path of paths)assert.deepEqual(await get(path),{status:200,data:{shape:'diagnostic'}});
 assert.deepEqual(call.map(([url])=>url.replace('https://api.github.com/repos/MeteoMartini/MID/','')),paths);
 assert.equal(call.find(([url])=>url.endsWith('pulls/1153'))?.[1].headers['X-GitHub-Api-Version'],'2022-11-28');
 assert.equal(call.find(([url])=>url.endsWith('git/commits/'+h))?.[1].headers['X-GitHub-Api-Version'],'2026-03-10');
});
test('Q3g bridge GET rejects malformed/proxy 404, never treats 403/429 as absence',async()=>{
 const path='git/ref/tags/mid-cd-claims/installer-dispatch/'+'f'.repeat(64),token='synthetic-noncredential';
 const mk=(status,body,type,url,redirected=false)=>{
  const response=new Response(body,{status,headers:{'content-type':type}});
  Object.defineProperty(response,'url',{value:url});Object.defineProperty(response,'redirected',{value:redirected});return response;
 };
 const cases=[
  {status:403,body:'{"message":"Not Found","status":"404"}',expected:403},
  {status:429,body:'{"message":"Not Found","status":"404"}',expected:429},
  {status:404,body:'{}',expected:404},
  {status:404,body:'{',error:SyntaxError},
  {status:404,body:'<html>Not Found</html>',type:'text/html',error:/RESPONSE_TYPE/},
  {status:404,body:null,error:/RESPONSE_BODY/},
  {status:404,body:'{"message":"Not Found","status":"404"}',redirected:true,error:/RESPONSE_HOST/},
  {status:404,body:'{"message":"Not Found","status":"404"}',foreignUrl:true,error:/RESPONSE_HOST/}
 ];
 for(const item of cases){
  let calls=0;
  const get=createHistoricalBridgeGet({GH_TOKEN:token},async(url,o)=>{
   calls++;assert.equal(o.method,'GET');
   return mk(item.status,item.body,item.type??'application/json',item.foreignUrl?'https://untrusted.invalid/':url,item.redirected??false);
  });
  if(item.error)await assert.rejects(get(path),item.error);
  else {const r=await get(path);assert.equal(r.status,item.expected);assert.deepEqual(r.data,JSON.parse(item.body))}
  assert.equal(calls,1,'no retry after any denied/malformed read');
 }
});

test('visible-late claim readback retries GET only, bounded, and never repeats the create',async()=>{
 const b=backend(),pauses=[];let reads=0;
 const r=await acquireAtomicClaim({scope,owner:'one',...b,pause:async s=>pauses.push(s),readRef:async ref=>{if(++reads<3)throw Error('MID_CLAIM_REF_UNVERIFIED');return b.readRef(ref);}});
 assert.equal(r.acquired,true);assert.equal(reads,3);assert.deepEqual(pauses,[1,3]);assert.equal(b.writes,1);assert.equal(b.records,1);
});
test('exhausted readback stays HOLD and contradictory readback is terminal without another read',async()=>{
 const b=backend(),pauses=[];let reads=0;
 const lost=await acquireAtomicClaim({scope,owner:'one',...b,pause:async s=>pauses.push(s),readRef:async()=>{reads++;throw Error('offline');}});
 assert.equal(lost.acquired,false);assert.equal(lost.reason,'READBACK_UNAVAILABLE');assert.equal(reads,3);assert.deepEqual(pauses,[1,3]);assert.equal(b.writes,1);
 const c=backend();let drift=0;
 const other=await acquireAtomicClaim({scope,owner:'one',...c,pause:async()=>{throw Error('no pause');},readRef:async ref=>{drift++;return {ref,object:{type:'commit',sha:sha('e')}};}});
 assert.equal(other.reason,'READBACK_DRIFT');assert.equal(drift,1);assert.equal(c.writes,1);
});
test('unknown create outcome is not healed by readback',async()=>{
 const b=backend();let reads=0;
 const r=await acquireAtomicClaim({scope,owner:'one',...b,createRef:async(ref,id)=>{await b.createRef(ref,id);throw Error('lost');},readRef:async ref=>{reads++;return b.readRef(ref);}});
 assert.equal(r.reason,'CREATE_OUTCOME_UNKNOWN');assert.equal(reads,0);assert.equal(b.writes,1);
});
test('native transport admits exactly the two additional claim readbacks and still stops afterwards',async()=>{
 const calls=[];let missing=2,blob,commit;
 const {createHash}=await import('node:crypto');
 const fetchImpl=async(url,o)=>{
  calls.push(o.method);const input=o.body?JSON.parse(o.body):null;let status=201,data;
  if(url.endsWith('/rulesets?per_page=100')){status=200;data=guardRows;}
  else if(/\/rulesets\/2856(?:5059|4924)$/.test(url)){status=200;data=guardRows.find(r=>url.endsWith('/'+r.id));}
  else if(url.endsWith('/git/commits/'+sha('a'))){status=200;data={sha:sha('a'),tree:{sha:sha('b')}};}
  else if(url.endsWith('/git/blobs')){blob=createHash('sha1').update('blob '+Buffer.byteLength(input.content)+'\0').update(input.content).digest('hex');data={sha:blob};}
  else if(url.endsWith('/git/trees'))data={sha:sha('e')};
  else if(url.endsWith('/git/commits')){commit=sha('f');data={sha:commit,tree:{sha:input.tree},parents:input.parents.map(sha=>({sha})),message:input.message};}
  else if(url.endsWith('/git/refs'))data={ref:input.ref,object:{type:'commit',sha:input.sha}};
  else if(missing-->0){status=404;data={message:'Not Found'};}
  else {status=200;data={ref:'refs/'+url.split('/git/ref/')[1],object:{type:'commit',sha:commit}};}
  const r=new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});Object.defineProperty(r,'url',{value:url});return r;
 };
 const t=githubClaimTransport({token:'synthetic-noncredential',baseSha:sha('a'),fetchImpl});
 const r=await acquireAtomicClaim({scope,owner:'native-test',...t,pause:async()=>{}});
 assert.equal(r.acquired,true);assert.equal(calls.length,14);assert.equal(calls.filter(m=>m==='POST').length,4);
 await assert.rejects(t.readRef(claimIdentity(scope).ref),/MID_CLAIM_REQUEST_LIMIT/);
});
