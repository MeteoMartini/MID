import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {observePromotionWakeup,promotionGet} from './release-train-wakeup.mjs';
const repo='MeteoMartini/MID',repoId=1305110795,runId=42,attempt=2,packageSha='a'.repeat(40),checkoutSha='b'.repeat(40),version='0.9.85.531',time='2026-11-29T09:30:22Z';
const event={runId,attempt,packageSha,checkoutSha},run='actions/runs/42',original=run+'/attempts/2',jobs=original+'/jobs?per_page=100',tag='git/ref/tags/v'+version,commit='git/commits/'+checkoutSha,latest='releases/latest',root='https://api.github.com/repos/'+repo+'/';
const inventoryPath='actions/runs?head_sha='+packageSha+'&per_page=100';
const stableTree='f'.repeat(40),treePath='git/trees/'+stableTree+'?recursive=1';
const names=['Release-ZIP prüfen und immutable Snapshot vorbereiten','Release-Core, Build, Audit und iOS prüfen',...[1,2,3,4].map(n=>'Release-Core-Regression · core-'+n+'/4'),...[1,2,3].map(n=>'Release-Heavy · heavy-unified-map · '+n+'/3'),'Release-Heavy · heavy-mountain-visual ·','Release-Heavy · heavy-native-map ·','Release-Heavy · heavy-browser-state ·','Vollständig geprüften Release sammeln und committen','GitHub-Pages-Artefakt parallel vorbereiten','Geprüften MID-Worker sicher automatisch veröffentlichen','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren',...[1,2,3].map(n=>'MID auf GitHub Pages veröffentlichen · Versuch '+n),...[1,2].map(n=>'Pages-Retry abkühlen · '+n)];
const base=()=>{const r={id:runId,workflow_id:315863138,name:'MID-Release aus ZIP installieren und veröffentlichen',path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:packageSha,run_attempt:attempt,status:'completed',conclusion:'success',repository:{id:repoId,full_name:repo},head_repository:{id:repoId,full_name:repo},created_at:time,run_started_at:time,updated_at:time};return {'branches/main':{name:'main',protected:true,commit:{sha:checkoutSha}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:checkoutSha}},[run]:structuredClone(r),[original]:structuredClone(r),[inventoryPath]:{total_count:3,workflow_runs:[structuredClone(r),{...structuredClone(r),id:43,event:'push',conclusion:'skipped'},{...structuredClone(r),id:44,workflow_id:999,path:'.github/workflows/other.yml',event:'schedule',conclusion:'failure'}]},[jobs]:{total_count:names.length,jobs:names.map((name,i)=>({id:i+1,name,run_id:runId,run_attempt:attempt,head_sha:packageSha,status:'completed',conclusion:['MID auf GitHub Pages veröffentlichen · Versuch 1','MID auf GitHub Pages veröffentlichen · Versuch 3','Pages-Retry abkühlen · 2','GitHub-Pages-Artefakt parallel vorbereiten'].includes(name)?'skipped':'success'}))},[commit]:{sha:checkoutSha,parents:[{sha:packageSha}],tree:{sha:stableTree}},[treePath]:{sha:stableTree,truncated:false,tree:[]},[latest]:{id:7,tag_name:'v'+version,target_commitish:checkoutSha,draft:false,prerelease:false,published_at:time},[tag]:{ref:'refs/tags/v'+version,object:{type:'commit',sha:checkoutSha}},backlog:{schema:1,repository:repo,mainSha:checkoutSha,stableSha:checkoutSha,state:'ADVISORY_STABLE_SNAPSHOT',blockers:[],releaseAuthorized:false,validForIntegrationReview:false,backlog:[{number:526,priority:1}]}};};
function noAuthority(r){for(const k of ['readyAuthorized','writeAuthorized','releaseAuthorized'])assert.equal(r[k],false,k);}
async function replay(mutate=()=>{},drift=()=>{},options={}){const data=base(),calls=[];let discoveries=0;mutate(data);const r=await observePromotionWakeup({event,stableVersion:version,get:async p=>{calls.push(p);const v=structuredClone(data[p]);drift(v,p,calls.filter(x=>x===p).length);return v;},discover:async()=>{discoveries++;return data.backlog;},...options});noAuthority(r);assert.ok(calls.length<=18);return {r,calls,discoveries};}
test('current successful promotion refreshes backlog once with exact 22 jobs; duplicate observation cannot write',async()=>{for(let i=0;i<2;i++){const {r,calls,discoveries}=await replay();assert.equal(r.state,'PROMOTION_OBSERVED_BACKLOG_REFRESHED');assert.equal(r.pagesAttempt,2);assert.equal(r.jobCount,22);assert.equal(r.stableSha,checkoutSha);assert.equal(calls.length,17);assert.equal(discoveries,1);}});
const negatives=[
 ['ambiguous second dispatch',d=>{d[inventoryPath].workflow_runs.push({...d[run],id:45});d[inventoryPath].total_count++},'HOLD_INSTALLER_INVENTORY'],
 ['failed second dispatch',d=>{d[inventoryPath].workflow_runs.push({...d[run],id:45,conclusion:'failure'});d[inventoryPath].total_count++},'HOLD_INSTALLER_INVENTORY'],
 ['active second dispatch',d=>{d[inventoryPath].workflow_runs.push({...d[run],id:45,status:'in_progress',conclusion:null});d[inventoryPath].total_count++},'HOLD_INSTALLER_INVENTORY'],
 ['active push installer',d=>{d[inventoryPath].workflow_runs[1].status='in_progress';d[inventoryPath].workflow_runs[1].conclusion=null},'HOLD_INSTALLER_INVENTORY'],
 ['foreign workflow path',d=>d[inventoryPath].workflow_runs[0].path='.github/workflows/foreign.yml','HOLD_INSTALLER_INVENTORY'],
 ['duplicate inventory ID',d=>d[inventoryPath].workflow_runs[2].id=runId,'HOLD_INSTALLER_INVENTORY'],
 ['truncated run inventory',d=>d[inventoryPath].total_count++,'HOLD_INSTALLER_INVENTORY'],
 ['wrong inventory SHA',d=>d[inventoryPath].workflow_runs[2].head_sha=checkoutSha,'HOLD_INSTALLER_INVENTORY'],
 ['inventory attempt mismatch',d=>d[inventoryPath].workflow_runs[0].run_attempt++,'HOLD_INSTALLER_INVENTORY'],
 ['inventory creation mismatch',d=>d[inventoryPath].workflow_runs[0].created_at='2026-11-29T09:30:21Z','HOLD_INSTALLER_INVENTORY'],
 ['invalid catalog id',d=>d[latest].id=0,'HOLD_RELEASE_CATALOG'],
 ['invalid publication stamp',d=>d[latest].published_at='bad','HOLD_RELEASE_CATALOG'],
 ['foreign repo',d=>d[run].repository.id=7,'HOLD_STALE_OR_FOREIGN_EVENT'],['foreign head repo',d=>d[run].head_repository.id=7,'HOLD_STALE_OR_FOREIGN_EVENT'],['wrong workflow id',d=>d[run].workflow_id=7,'HOLD_STALE_OR_FOREIGN_EVENT'],['push duplicate',d=>d[run].event='push','HOLD_STALE_OR_FOREIGN_EVENT'],['stale attempt',d=>d[run].run_attempt=3,'HOLD_STALE_OR_FOREIGN_EVENT'],['failed run',d=>d[run].conclusion='failure','HOLD_STALE_OR_FOREIGN_EVENT'],['original attempt mismatch',d=>d[original].run_attempt=1,'HOLD_ATTEMPT_MISMATCH'],['original update before start',d=>d[original].updated_at='2026-11-29T09:30:21Z','HOLD_ATTEMPT_MISMATCH'],['unprotected stable',d=>d['branches/mid-stable'].protected=false,'HOLD_REF_DRIFT'],['main diverged',d=>d['branches/main'].commit.sha=packageSha,'HOLD_REF_DRIFT'],['wrong stable parent',d=>d[commit].parents[0].sha=checkoutSha,'HOLD_PROMOTION_LINEAGE'],['multiple parents',d=>d[commit].parents.push({sha:checkoutSha}),'HOLD_PROMOTION_LINEAGE'],['catalog wrong SHA',d=>d[latest].target_commitish=packageSha,'HOLD_RELEASE_CATALOG'],['catalog draft',d=>d[latest].draft=true,'HOLD_RELEASE_CATALOG'],['tag stale',d=>d[tag].object.sha=packageSha,'HOLD_RELEASE_CATALOG'],['catalog absent',d=>delete d[latest],'HOLD_RELEASE_CATALOG'],['truncated jobs',d=>d[jobs].jobs.pop(),'HOLD_INSTALLER_GATES_UNVERIFIED'],['mixed job attempt',d=>d[jobs].jobs[0].run_attempt=1,'HOLD_INSTALLER_GATES_UNVERIFIED'],['duplicate job',d=>d[jobs].jobs[1].id=d[jobs].jobs[0].id,'HOLD_INSTALLER_GATES_UNVERIFIED'],['unknown topology',d=>d[jobs].jobs[0].name='unknown','HOLD_INSTALLER_GATES_UNVERIFIED'],['mandatory failed job',d=>d[jobs].jobs[0].conclusion='failure','HOLD_INSTALLER_GATES_UNVERIFIED'],['finalizer skipped',d=>d[jobs].jobs.find(x=>x.name.startsWith('Erfolgreichen')).conclusion='skipped','HOLD_INSTALLER_GATES_UNVERIFIED'],['catalog failed',d=>d[jobs].jobs.find(x=>x.name.includes('Release-Katalog')).conclusion='failure','HOLD_INSTALLER_GATES_UNVERIFIED'],['two Pages successes',d=>d[jobs].jobs.find(x=>x.name.endsWith('Versuch 1')).conclusion='success','HOLD_INSTALLER_GATES_UNVERIFIED'],['backlog drift',d=>d.backlog.stableSha=packageSha,'HOLD_BACKLOG_UNVERIFIED'],['backlog cannot grant authority',d=>d.backlog.releaseAuthorized=true,'HOLD_BACKLOG_UNVERIFIED'],['backlog has blockers',d=>d.backlog.blockers=['HOLD'],'HOLD_BACKLOG_UNVERIFIED'],
];
for(const [name,mutate,state] of negatives)test(name,async()=>{const {r,discoveries}=await replay(mutate);assert.equal(r.state,state);assert.equal(discoveries,state==='HOLD_BACKLOG_UNVERIFIED'?1:0);});
for(const [name,path,mutate] of [['main drift','branches/main',v=>v.commit.sha=packageSha],['run drift',run,v=>v.run_attempt++],['catalog drift',latest,v=>v.target_commitish=packageSha],['tag drift',tag,v=>v.object.sha=packageSha],['catalog replaced with same tag and SHA',latest,v=>v.id++],['publication timestamp drift',latest,v=>v.published_at='2026-11-29T09:30:23Z'],['second dispatch after discovery',inventoryPath,v=>{v.workflow_runs.push({...v.workflow_runs[0],id:45});v.total_count++}]])test(name,async()=>assert.equal((await replay(()=>{},(v,p,n)=>{if(p===path&&n===2)mutate(v);})).r.state,'HOLD_OBSERVATION_DRIFT'));
test('invalid event and read/discovery errors fail closed',async()=>{assert.equal((await replay(()=>{},()=>{},{event:{...event,runId:0}})).r.state,'HOLD_INVALID_INPUT');assert.equal((await replay(()=>{},()=>{},{get:async()=>{throw Error('offline');}})).r.state,'HOLD_READ_FAILED');assert.equal((await replay(()=>{},()=>{},{discover:async()=>{throw Error('offline');}})).r.state,'HOLD_READ_FAILED');});
function response(url,body,init={}){const r=new Response(body,{status:200,headers:{'content-type':'application/json'},...init});Object.defineProperty(r,'url',{value:url});return r;}
const issue='issues?state=open&sort=created&direction=asc&per_page=100&page=';
test('transport allows exact generated GET endpoints and legitimate issue pagination only',async()=>{let calls=0;const get=promotionGet(event,version,'synthetic',async(u,o)=>{calls++;assert.ok(u.startsWith(root));assert.equal(o.method,'GET');assert.equal(o.redirect,'error');assert.equal(o.headers.Authorization,'Bearer synthetic');assert.ok(o.signal instanceof AbortSignal);return u.endsWith(issue+'1')?response(u,JSON.stringify(Array(100).fill({})),{headers:{'content-type':'application/json',link:'<https://api.github.com/next>; rel="next"'}}):response(u,'{}');});assert.deepEqual(await get(run),{});assert.deepEqual(await get(inventoryPath),{});assert.equal((await get(issue+'1')).length,100);await assert.rejects(get(issue+'12'));await assert.rejects(get('https://other.invalid'));assert.equal(calls,3);});
for(const [name,make,path] of [['HTTP 429',u=>response(u,'{}',{status:429}),run],['redirect',u=>response(u,'{}',{status:302}),run],['foreign final URL',()=>response('https://other.invalid/','{}'),run],['wrong type',u=>response(u,'{}',{headers:{'content-type':'text/html'}}),run],['unexpected pagination',u=>response(u,'{}',{headers:{'content-type':'application/json',link:'<https://other.invalid>; rel="next"'}}),run],['inconsistent issue pagination',u=>response(u,'[]',{headers:{'content-type':'application/json',link:'<https://other.invalid>; rel="next"'}}),issue+'1'],['oversize',u=>response(u,new Uint8Array(4194305)),run],['invalid UTF-8',u=>response(u,new Uint8Array([0xff])),run],['invalid JSON',u=>response(u,'{'),run]])test('transport rejects '+name,async()=>{const get=promotionGet(event,version,'synthetic',async u=>make(u));await assert.rejects(get(path));});

test('unrelated workflow after discovery is not a false conflict',async()=>{const {r}=await replay(()=>{},(v,p,n)=>{if(p===inventoryPath&&n===2){v.workflow_runs.push({...v.workflow_runs[2],id:46});v.total_count++}});assert.equal(r.state,'PROMOTION_OBSERVED_BACKLOG_REFRESHED');});

test('wakeup accepts genuine rerun clock pattern and rejects attempt-only final drift',async()=>{const change=d=>{for(const r of [d[run],d[inventoryPath].workflow_runs[0]]){r.run_started_at='2026-11-29T09:31:00Z';r.updated_at='2026-11-29T09:32:00Z'}Object.assign(d[original],d[run],{created_at:'2026-11-29T09:31:03Z',updated_at:'2026-11-29T09:32:01Z'});};assert.equal((await replay(change)).r.state,'PROMOTION_OBSERVED_BACKLOG_REFRESHED');assert.equal((await replay(change,(v,p,n)=>{if(p===original&&n===2)v.updated_at='2026-11-29T09:32:02Z'})).r.state,'HOLD_OBSERVATION_DRIFT');});

const signedVersion='0.9.85.594';
const signerName='Installer-Build unabhängig prüfen und signieren';
function signedWakeup(d){
 d[latest].tag_name='v'+signedVersion;
 d['git/ref/tags/v'+signedVersion]={...d[tag],ref:'refs/tags/v'+signedVersion};
 d[jobs].jobs.push({...d[jobs].jobs[0],id:99,name:signerName});
 d[jobs].total_count++;
 for(const j of d[jobs].jobs)if(j.name.startsWith('Release-Core-Regression · ')||j.name.startsWith('Release-Heavy · ')){
  j.steps=[{number:10,name:'Signierten Installer-Build vor Regressionen unabhängig prüfen',status:'completed',conclusion:'success'},{number:11,name:'Unveränderliche Consumerquittung übertragen',status:'completed',conclusion:'success'}];
 }
}
test('modern wakeup accepts exact signed 23-job topology without granting authority',async()=>{
 const {r,calls,discoveries}=await replay(signedWakeup,()=>{},{stableVersion:signedVersion});
 assert.equal(r.state,'PROMOTION_OBSERVED_BACKLOG_REFRESHED');assert.equal(r.jobCount,23);assert.equal(calls.length,17);assert.equal(discoveries,1);
});
for(const kind of ['missing signer','failed signer','missing consumer','failed consumer','missing receipt','skipped receipt','reordered receipt']){
 test('modern wakeup rejects '+kind+' before backlog discovery',async()=>{
  const {r,discoveries}=await replay(d=>{
   signedWakeup(d);
   const inv=d[jobs],signer=inv.jobs.find(j=>j.name===signerName),consumer=inv.jobs.find(j=>j.name.startsWith('Release-Core-Regression · '));
   if(kind==='missing signer'){inv.jobs=inv.jobs.filter(j=>j!==signer);inv.total_count--;}
   if(kind==='failed signer')signer.conclusion='failure';
   if(kind==='missing consumer')consumer.steps.shift();
   if(kind==='failed consumer')consumer.steps[0].conclusion='failure';
   if(kind==='missing receipt')consumer.steps.pop();
   if(kind==='skipped receipt')consumer.steps[1].conclusion='skipped';
   if(kind==='reordered receipt')consumer.steps[1].number=9;
  },()=>{},{stableVersion:signedVersion});
  assert.equal(r.state,'HOLD_INSTALLER_GATES_UNVERIFIED');assert.equal(discoveries,0);
 });
}
test('exact .573 bootstrap retains legacy profile while .574 requires signer',async()=>{
 for(const [v,state] of [['0.9.85.573','PROMOTION_OBSERVED_BACKLOG_REFRESHED'],['0.9.85.574','HOLD_INSTALLER_GATES_UNVERIFIED']]){
  const {r}=await replay(d=>{d[latest].tag_name='v'+v;d['git/ref/tags/v'+v]={...d[tag],ref:'refs/tags/v'+v};},()=>{},{stableVersion:v});
  assert.equal(r.state,state);
 }
});

const nativeVersion='2026.12.29.6';
function nativeWakeup(d){
 signedWakeup(d);
 d[latest].tag_name='v'+nativeVersion;
 d['git/ref/tags/v'+nativeVersion]={...d[tag],ref:'refs/tags/v'+nativeVersion};
 for(const r of [d[run],d[original],d[inventoryPath].workflow_runs[0]])r.name='MID-Release installieren und veröffentlichen';
 for(const j of d[jobs].jobs)if(j.name.startsWith('MID auf GitHub Pages veröffentlichen · Versuch ')){
  j.steps=j.conclusion==='skipped'?[]:[{number:17,name:'GitHub-Pages-Deployment · Versuch 2',status:'completed',conclusion:'success'},{number:18,name:'Erfolgreichen Pages-Versuch markieren',status:'completed',conclusion:'success'}];
 }
 const record={schema:'mid.release-identity.v2',repository:repo,repositoryId:repoId,version:nativeVersion,pr:1570,baseSha:'c'.repeat(40),headSha:'d'.repeat(40),mergeSha:packageSha,mergeTreeSha:'e'.repeat(40),workflowSha:'c'.repeat(40),sourceRunId:52577907474,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:packageSha,projection:'mid.prebuild-source.v1',sourceInventorySha256:'0'.repeat(64),sourcePaths:5005}};
 const bytes=Buffer.from(JSON.stringify(record,null,2)+'\n');
 const blobSha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 d[treePath].tree=[{path:'.mid/release-identity.json',sha:blobSha,mode:'100644',type:'blob'}];
 d['git/blobs/'+blobSha]={sha:blobSha,size:bytes.length,encoding:'base64',content:bytes.toString('base64')};
 return blobSha;
}
test('Git-native promoted installer uses exact persistent identity, not legacy ZIP run name',async()=>{
 const {r,calls,discoveries}=await replay(nativeWakeup,()=>{},{stableVersion:nativeVersion});
 assert.equal(r.state,'PROMOTION_OBSERVED_BACKLOG_REFRESHED');assert.equal(r.jobCount,23);assert.equal(r.pagesAttempt,2);assert.equal(discoveries,1);
 assert.equal(calls.length,18);assert.ok(calls.includes(treePath));assert.equal(calls.filter(p=>p.startsWith('git/blobs/')).length,1);
});

for(const [kind,state] of [['missing native identity','HOLD_INSTALLER_GATES_UNVERIFIED'],['truncated tree','HOLD_NATIVE_IDENTITY_UNVERIFIED'],['duplicate marker','HOLD_NATIVE_IDENTITY_UNVERIFIED'],['wrong blob digest','HOLD_NATIVE_IDENTITY_UNVERIFIED'],['wrong version','HOLD_INSTALLER_GATES_UNVERIFIED']]){
 test('Git-native wakeup rejects '+kind,async()=>{
  const {r,discoveries}=await replay(d=>{
   const blobSha=nativeWakeup(d);
   if(kind==='missing native identity')d[treePath].tree=[];
   if(kind==='truncated tree')d[treePath].truncated=true;
   if(kind==='duplicate marker')d[treePath].tree.push({...d[treePath].tree[0]});
   if(kind==='wrong blob digest')d['git/blobs/'+blobSha].content=Buffer.from('invalid').toString('base64');
   if(kind==='wrong version'){
    const record=JSON.parse(Buffer.from(d['git/blobs/'+blobSha].content,'base64'));
    record.version='2026.12.29.5';
    const bytes=Buffer.from(JSON.stringify(record,null,2)+'\n'),newSha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    d[treePath].tree[0].sha=newSha;d['git/blobs/'+newSha]={sha:newSha,size:bytes.length,encoding:'base64',content:bytes.toString('base64')};
   }
  },()=>{},{stableVersion:nativeVersion});
  assert.equal(r.state,state);assert.equal(discoveries,0);
 });
}
test('transport admits only the pinned commit tree and its exact identity blob',async()=>{
 const data=base(),blobSha=nativeWakeup(data),blobPath='git/blobs/'+blobSha;const calls=[];
 const get=promotionGet(event,nativeVersion,'synthetic',async u=>{const p=u.slice(root.length);calls.push(p);return response(u,JSON.stringify(data[p]));});
 await assert.rejects(get(treePath));await assert.rejects(get(blobPath));
 await get(commit);await assert.rejects(get('git/trees/'+'9'.repeat(40)+'?recursive=1'));
 await get(treePath);await assert.rejects(get('git/blobs/'+'9'.repeat(40)));await get(blobPath);
 assert.deepEqual(calls,[commit,treePath,blobPath]);
});

test('transport never expands an already observed identity tree to a different blob',async()=>{
 const data=base(),blobSha=nativeWakeup(data),secondSha='9'.repeat(40);
 const get=promotionGet(event,nativeVersion,'synthetic',async u=>response(u,JSON.stringify(data[u.slice(root.length)])));
 await get(commit);await get(treePath);
 data[treePath].tree[0].sha=secondSha;await assert.rejects(get(treePath),/identity tree drift/);
 await assert.rejects(get('git/blobs/'+secondSha));await get('git/blobs/'+blobSha);
});
