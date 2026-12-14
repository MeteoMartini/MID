import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync,spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {inspectReviewHaltMetadata,verifyReviewHaltArchive,collectReviewHaltEvidence,collectReviewMitigationEvidence} from './review-halt-consumer.mjs';
import {executeReviewRepair,validateRepairPatch,githubConnectorRepairTransport} from './review-repair-executor.mjs';
const repo='MeteoMartini/MID',rid=1305110795,identity={id:rid,full_name:repo},base='a'.repeat(40),head='b'.repeat(40),branch='chatgpt/test',t0='2026-11-29T20:00:00Z',t1='2026-11-29T20:01:00Z',t2='2026-11-29T20:02:00Z',t3='2026-11-29T20:03:00Z';
const authority={signatureVerified:false,mitigationAuthorized:false,externalCallsAuthorized:false,writeAuthorized:false,mergeAuthorized:false,releaseAuthorized:false};
const receipt=()=>({schema:'mid.review-halt-receipt.v1',repository:repo,repositoryId:rid,pr:42,headSha:head,baseSha:base,branch,sourceRunId:89,sourceAttempt:1,botRunId:90,botAttempt:2,workflowSha:base,jobKey:'merge_package_dispatch',reason:'MID_REVIEW_OPEN_THREAD',openThreads:2,resolvedThreads:1,activeChangeRequests:0,reviewInventorySha256:'c'.repeat(64),...authority});
function zip(raw,kind='normal'){
 const code=['import io,sys,zipfile,stat','out=io.BytesIO()','kind=sys.argv[1]','data=sys.stdin.buffer.read()','with zipfile.ZipFile(out,"w",compression=zipfile.ZIP_DEFLATED) as z:',' i=zipfile.ZipInfo("../receipt.json" if kind=="traversal" else "receipt.json")',' if kind=="symlink": i.create_system=3; i.external_attr=(stat.S_IFLNK|0o777)<<16',' z.writestr(i,data)',' if kind=="extra": z.writestr("extra.json",data)','sys.stdout.buffer.write(out.getvalue())'].join('\n');
 return execFileSync('python3',['-I','-c',code,kind],{input:raw,stdio:['pipe','pipe','pipe'],maxBuffer:65536,timeout:3000});
}
const bytes=r=>Buffer.from(JSON.stringify(r)+'\n');
const digest=a=>'sha256:'+createHash('sha256').update(a).digest('hex');
function fixture(archive=zip(bytes(receipt()))){
 const common={repository:{...identity},head_repository:{...identity},actor:{id:123},triggering_actor:{id:123},status:'completed'};
 const source={...common,id:89,run_attempt:1,workflow_id:358449552,name:'MID-Agent-Quellstand prüfen',path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',conclusion:'success',head_sha:head,head_branch:branch,created_at:t0,run_started_at:t0,updated_at:t1,pull_requests:[{number:42,head:{sha:head,ref:branch,repo:{id:rid}},base:{sha:base,ref:'main',repo:{id:rid}}}]};
 const bot={...common,id:90,run_attempt:2,workflow_id:358777143,name:'Geprüften Agent-PR automatisch veröffentlichen',path:'.github/workflows/agent-source-release.yml',event:'workflow_run',conclusion:'failure',head_sha:base,head_branch:'main',created_at:t1,run_started_at:t1,updated_at:t3,pull_requests:[]};
 const steps=[['MID Release Bot Token erzeugen','success'],['Geprüften PR robust identifizieren','success'],['SHA-gebundenen Reviewguard des ausgeführten Workflows laden','success'],['Node.js 22 für Review-Readback','success'],['Geprüften Agent-PR automatisch zusammenführen','failure'],['Release-App und exakten Repository-Scope lesend verifizieren','success'],['Strukturierte Review-Halt-Quittung archivieren','success'],['Zusammengeführten main-Stand laden','skipped'],['Release-ZIP aus dem aktuellen main-Quellstand erzeugen und committen','skipped'],['Bewährten MID-Installer explizit starten','skipped']].map(([name,conclusion],i)=>({name,conclusion,number:i+1,status:'completed'}));
 const jobs={total_count:1,jobs:[{id:100,run_id:90,run_attempt:2,head_sha:base,workflow_name:bot.name,name:'PR mergen, Release-ZIP erzeugen und Installer starten',status:'completed',conclusion:'failure',steps}]};
 const artifacts={total_count:1,artifacts:[{id:101,name:'mid-review-halt-90-2',size_in_bytes:archive.length,digest:digest(archive),expired:false,created_at:t2,updated_at:t2,workflow_run:{id:90,repository_id:rid,head_repository_id:rid,head_branch:'main',head_sha:base}}]};
 const pr={number:42,state:'open',draft:false,head:{sha:head,ref:branch,repo:{...identity}},base:{sha:base,ref:'main',repo:{...identity}}},ref={protected:true,commit:{sha:base}};
 return {source,sourceAttempt:structuredClone(source),bot,botAttempt:structuredClone(bot),jobs,artifacts,pr,main:structuredClone(ref),stable:structuredClone(ref),archive};
}
const guard=()=>({ok:false,mergeAuthorized:false,releaseAuthorized:false,observedMainSha:base,observedStableSha:base,...Object.fromEntries(['reason','openThreads','resolvedThreads','activeChangeRequests','reviewInventorySha256'].map(k=>[k,receipt()[k]]))});
function input(f,mutate){let reads=0,downloads=0,guards=0;const map={'actions/runs/89':'source','actions/runs/89/attempts/1':'sourceAttempt','actions/runs/90':'bot','actions/runs/90/attempts/2':'botAttempt','actions/runs/90/attempts/2/jobs?per_page=100':'jobs','actions/runs/90/artifacts?per_page=100':'artifacts','pulls/42':'pr','branches/main':'main','branches/mid-stable':'stable'};
 return {sourceRunId:89,botRunId:90,get:async p=>{reads++;assert.ok(Object.hasOwn(map,p));return structuredClone(f[map[p]]);},download:async id=>{downloads++;assert.equal(id,101);return f.archive;},freshGuard:async()=>{guards++;if(mutate)mutate(f);return guard();},counts:()=>({reads,downloads,guards})};}
test('real ZIP bytes, metadata, fresh guard and final readback bind exact attempt; no authority',async()=>{const f=fixture(),m=inspectReviewHaltMetadata(f);assert.equal(m.state,'HALT_ARTIFACT_METADATA_OBSERVED');assert.deepEqual(verifyReviewHaltArchive(m,f.archive),receipt());const x=input(f),r=await collectReviewHaltEvidence(x);assert.equal(r.state,'REVIEW_HALT_EVIDENCE_MATCHED');assert.equal(r.botJobId,100);assert.equal(r.archiveDigestVerified,true);assert.equal(r.nativeLockVerified,false);assert.equal(r.appIdentityVerified,false);for(const k of Object.keys(authority))assert.equal(r[k],false);assert.deepEqual(x.counts(),{reads:18,downloads:1,guards:1});});
test('actual shipped fan-in step order retains complete halt artifact/consumer validation and strict countercases',async()=>{
 const f=fixture(),workflow=readFileSync(new URL('../../.github/workflows/agent-source-release.yml',import.meta.url),'utf8');
 const names=[...workflow.matchAll(/^      - name: (.+)$/gm)].map(m=>m[1]);
 const outcomes=new Map(f.jobs.jobs[0].steps.map(s=>[s.name,s.conclusion]));outcomes.set('Source und A/B vor jeder Schreibberechtigung zusammenführen','success');
 const steps=names.flatMap((name,i)=>outcomes.has(name)?[{name,number:i+1,status:'completed',conclusion:outcomes.get(name)}]:[]);
 f.jobs.jobs[0].steps=steps;assert.equal(inspectReviewHaltMetadata(f).state,'HALT_ARTIFACT_METADATA_OBSERVED');
 assert.equal((await collectReviewHaltEvidence(input(f))).state,'REVIEW_HALT_EVIDENCE_MATCHED');
 for(const mutate of [
  s=>s.find(x=>x.name==='Source und A/B vor jeder Schreibberechtigung zusammenführen').conclusion='failure',
  s=>s.find(x=>x.name==='Source und A/B vor jeder Schreibberechtigung zusammenführen').conclusion='skipped',
  s=>{const a=s.find(x=>x.name==='MID Release Bot Token erzeugen'),b=s.find(x=>x.name==='Source und A/B vor jeder Schreibberechtigung zusammenführen');[a.number,b.number]=[b.number,a.number]},
  s=>s.splice(s.findIndex(x=>x.name==='Strukturierte Review-Halt-Quittung archivieren'),1)
 ]){const x=structuredClone(f);mutate(x.jobs.jobs[0].steps);assert.equal(inspectReviewHaltMetadata(x).state,'HOLD')}
 const actor=structuredClone(f);actor.bot.actor={id:999};actor.botAttempt.actor={id:999};assert.equal(inspectReviewHaltMetadata(actor).state,'HOLD');
});
test('missing artifact stops before download',async()=>{const f=fixture();f.artifacts={total_count:0,artifacts:[]};const x=input(f),r=await collectReviewHaltEvidence(x);assert.equal(r.reason,'MISSING_HALT_ARTIFACT');assert.deepEqual(x.counts(),{reads:9,downloads:0,guards:0});});
test('foreign attempt, actor, PR, artifact or job state fail closed',()=>{for(const mutate of [f=>f.sourceAttempt.run_attempt=2,f=>f.botAttempt.actor.id=456,f=>f.pr.head.sha=base,f=>f.stable.commit.sha=head,f=>f.artifacts.total_count=2,f=>f.artifacts.artifacts[0].workflow_run.id=89,f=>f.artifacts.artifacts[0].expired=true,f=>f.artifacts.artifacts[0].digest='unknown',f=>f.jobs.jobs[0].run_attempt=1,f=>f.jobs.jobs[0].steps[6].conclusion='failure',f=>f.jobs.jobs[0].steps[8].conclusion='success',f=>f.jobs.jobs[0].steps[0].number=2]){const f=fixture();mutate(f);assert.equal(inspectReviewHaltMetadata(f).state,'HOLD');}});
test('rejects altered, extra, traversing, symlink, oversized and noncanonical receipt bytes',()=>{for(const a of [zip(bytes(receipt()),'extra'),zip(bytes(receipt()),'traversal'),zip(bytes(receipt()),'symlink'),zip(Buffer.alloc(8193,65)),zip(Buffer.from(JSON.stringify(receipt()))),zip(bytes({...receipt(),writeAuthorized:true})),zip(bytes({...receipt(),sourceAttempt:2})),zip(Buffer.from('{"schema":"bad",'+JSON.stringify(receipt()).slice(1)+'\n'))]){const f=fixture(a);assert.equal(verifyReviewHaltArchive(inspectReviewHaltMetadata(f),a),null);}const f=fixture(),a=Buffer.from(f.archive);a[5]^=1;assert.equal(verifyReviewHaltArchive(inspectReviewHaltMetadata(f),a),null);});
test('fresh review drift or final readback drift stops without writes or retries',async()=>{const f=fixture(),x=input(f);x.freshGuard=async()=>({...guard(),openThreads:1});assert.equal((await collectReviewHaltEvidence(x)).reason,'FRESH_REVIEW_INVENTORY_DRIFT');const y=input(f,v=>v.pr.head.sha=base);assert.equal((await collectReviewHaltEvidence(y)).reason,'FINAL_READBACK_DRIFT');const z=input(fixture());z.download=async()=>{throw Error('transport');};assert.equal((await collectReviewHaltEvidence(z)).reason,'EVIDENCE_UNAVAILABLE');});

function joinedFixture({rounds=1,changeRequests=0,staleScope=false}={}){
 const r=receipt();r.activeChangeRequests=changeRequests;
 const f=fixture(zip(bytes(r))),x=input(f),v='0.9.85.534',from='0.9.85.533';
 const budgetHead=staleScope?'d'.repeat(40):head;
 const cs=[];let parent=base;
 for(let i=1;i<=Math.max(1,rounds);i++){
  const sha=i===Math.max(1,rounds)?budgetHead:String(i).repeat(40);
  cs.push({sha,parents:[{sha:parent}],commit:{message:rounds?'fix\n\nMID-Review-Mitigation: '+v+'/'+i+'-of-4':'fix'}});parent=sha;
 }
 const p={...f.pr,head:{...f.pr.head,sha:budgetHead},commits:cs.length};
 const tag={ref:'refs/tags/v'+from,object:{type:'commit',sha:base}};
 const release={id:5,tag_name:'v'+from,target_commitish:base,draft:false,prerelease:false,published_at:t0};
 const compare={status:'ahead',base_commit:{sha:base},merge_base_commit:{sha:base},behind_by:0,ahead_by:cs.length,total_commits:cs.length,commits:cs};
 const map={['compare/'+base+'...'+budgetHead]:compare,'pulls/42/commits?per_page=100':cs,['git/ref/tags/v'+from]:tag,['releases/tags/v'+from]:release};
 let prReads=0,downloads=0,guards=0;
 const get=async path=>{
  if(path==='pulls/42'&&++prReads<=3)return structuredClone(p);
  if(Object.hasOwn(map,path))return structuredClone(map[path]);
  return x.get(path);
 };
 return {number:42,sourceRunId:89,botRunId:90,get,readVersion:async sha=>{assert.equal(sha,base);return from;},
  readTarget:async sha=>{assert.equal(sha,budgetHead);return {fromVersion:from,toVersion:v,requireSourceOfTruth:true};},
  download:async id=>{downloads++;return x.download(id);},
  freshGuard:async()=>{guards++;return {...guard(),activeChangeRequests:changeRequests};},
  counts:()=>({downloads,guards})};
}
test('real halt receipt joins native round history without any execution authority',async()=>{
 const x=joinedFixture(),r=await collectReviewMitigationEvidence(x);
 assert.equal(r.state,'REVIEW_MITIGATION_EVIDENCE_MATCHED_NO_AUTHORITY');
 assert.equal(r.observedRounds,1);assert.equal(r.remainingObserved,3);assert.equal(r.headSha,head);
 assert.equal(r.artifactId,101);assert.equal(r.sourceAttempt,1);assert.equal(r.botAttempt,2);
 for(const k of [...Object.keys(authority),'budgetReserved','checkpointAuthenticated','appIdentityVerified','nativeLockVerified'])assert.equal(r[k],false);
 assert.deepEqual(x.counts(),{downloads:1,guards:1});
});
test('exhausted history stops before download, scope drift and formal reviews cannot enter intake',async()=>{
 const a=joinedFixture({rounds:4}),ar=await collectReviewMitigationEvidence(a);
 assert.equal(ar.reason,'REVIEW_BUDGET_NOT_AVAILABLE');assert.equal(ar.budgetReason,'BUDGET_EXHAUSTED');assert.deepEqual(a.counts(),{downloads:0,guards:0});
 assert.equal((await collectReviewMitigationEvidence(joinedFixture({staleScope:true}))).reason,'HALT_BUDGET_SCOPE_DRIFT');
 assert.equal((await collectReviewMitigationEvidence(joinedFixture({changeRequests:1}))).reason,'FORMAL_CHANGE_REQUEST_REQUIRES_DISPOSITION');
});
test('fresh halt drift cannot be masked by valid budget; no repeat download',async()=>{
 const x=joinedFixture();x.freshGuard=async()=>({...guard(),openThreads:1});
 const r=await collectReviewMitigationEvidence(x);assert.equal(r.reason,'REVIEW_HALT_NOT_MATCHED');assert.equal(r.haltReason,'FRESH_REVIEW_INVENTORY_DRIFT');assert.equal(r.writeAuthorized,false);assert.equal(x.counts().downloads,1);
});

test('rerun endpoint-local clocks differ without weakening exact identity or source chronology',()=>{
 const f=fixture();f.source.run_started_at=f.sourceAttempt.run_started_at='2026-11-29T20:00:20Z';f.sourceAttempt.created_at='2026-11-29T20:00:23Z';
 f.bot.run_started_at=f.botAttempt.run_started_at='2026-11-29T20:01:20Z';f.botAttempt.created_at='2026-11-29T20:01:23Z';f.botAttempt.updated_at='2026-11-29T20:03:01Z';
 assert.equal(inspectReviewHaltMetadata(f).state,'HALT_ARTIFACT_METADATA_OBSERVED');
 for(const mutate of [x=>x.sourceAttempt.updated_at='2026-11-29T20:01:01Z',x=>x.sourceAttempt.run_started_at=t0,x=>x.botAttempt.created_at=t0,x=>x.botAttempt.updated_at=t1,x=>x.botAttempt.created_at='2026-11-31T20:01:23Z',x=>x.botAttempt.head_sha=head,x=>x.artifacts.artifacts[0].created_at=t1,x=>x.botAttempt.updated_at='2026-11-29T20:01:59Z']){
  const c=structuredClone(f);mutate(c);assert.equal(inspectReviewHaltMetadata(c).state,'HOLD');
 }
});
test('endpoint-local attempt-only and root creation drift are detected in final independent readback',async()=>{
 for(const mutate of [f=>f.botAttempt.updated_at='2026-11-29T20:03:01Z',f=>f.botAttempt.created_at='2026-11-29T20:01:01Z',f=>f.source.created_at='2026-11-29T19:59:59Z']){
  const f=fixture(),x=input(f,mutate);assert.equal((await collectReviewHaltEvidence(x)).reason,'FINAL_READBACK_DRIFT');
 }
});

function repairFixture(options={}){
 let current=joinedFixture(options),prReads=0;
 const inputs={...current,get:async p=>{if(p==='pulls/42'&&prReads++%5===0)current=joinedFixture(options);return current.get(p);},download:id=>current.download(id),freshGuard:()=>current.freshGuard()};
 const old='d'.repeat(40),newBlob=content=>createHash('sha1').update('blob '+Buffer.byteLength(content)+'\0'+content).digest('hex'),oldTree='e'.repeat(40),newTree='f'.repeat(40),newCommit='9'.repeat(40);
 const changes=[{path:'src/weather.ts',beforeBlobSha:old,content:'export const corrected = true;\n'}];
 const patch={schema:'mid.review-repair-patch.v1',pr:42,headSha:head,baseSha:base,version:'0.9.85.534',reviewInventorySha256:'c'.repeat(64),changes};
 const records=[],calls=[];let ref=head,commit;
 const transport={authorize:async()=>({id:75040651,login:'MeteoMartini',permission:'admin'}),get:async p=>{
  if(p==='git/ref/heads/'+branch)return {ref:'refs/heads/'+branch,object:{type:'commit',sha:ref}};
  if(p==='git/commits/'+head)return {sha:head,tree:{sha:oldTree}};
  if(p==='git/commits/'+newCommit)return commit;
  if(p==='git/trees/'+oldTree+'?recursive=1')return {sha:oldTree,truncated:false,tree:[{path:changes[0].path,type:'blob',mode:'100644',sha:old},{path:'AGENTS.md',mode:'100644',type:'blob',sha:old}]};
  if(p==='git/trees/'+newTree+'?recursive=1')return {sha:newTree,truncated:false,tree:[{path:changes[0].path,type:'blob',mode:'100644',sha:newBlob(changes[0].content)},{path:'AGENTS.md',mode:'100644',type:'blob',sha:old}]};
  throw Error('unexpected GET');
 },createBlob:async content=>{calls.push('blob');return newBlob(content);},createTree:async(b,entries)=>{calls.push('tree');assert.equal(b,oldTree);records.push(entries);return newTree;},createCommit:async(t,parent,message)=>{calls.push('commit');commit={sha:newCommit,tree:{sha:t},parents:[{sha:parent}],message};return newCommit;},updateRef:async(b,expected,id)=>{calls.push('ref');assert.equal(b,branch);assert.equal(expected,head);if(ref!==expected)return false;ref=id;return true;}};
 return {args:{evidenceInputs:inputs,patch,approvedPaths:['src/weather.ts'],transport},calls,records,get commit(){return commit;}};
}
test('operative connector repair atomically writes exact one-parent fix and next round, then requires all new Source gates',async()=>{
 const f=repairFixture(),r=await executeReviewRepair(f.args);
 assert.equal(r.state,'REPAIR_APPLIED_SOURCE_REQUALIFICATION_REQUIRED');assert.equal(r.round,2);assert.equal(r.mergeAuthorized,false);assert.equal(r.releaseAuthorized,false);assert.equal(r.autoCloseThreads,false);assert.deepEqual(f.calls,['blob','tree','commit','ref']);assert.deepEqual(f.commit.parents,[{sha:head}]);assert.match(f.commit.message,/MID-Review-Mitigation: 0\.9\.85\.534\/2-of-4/);assert.equal(f.records[0].length,1);
});
test('repair rejects formal CR, exhausted budget, wrong actor and governance scope before object writes',async()=>{
 for(const options of [{rounds:4},{changeRequests:1}]){const f=repairFixture(options),r=await executeReviewRepair(f.args);assert.equal(r.state,'HOLD');assert.equal(f.calls.length,0);}
 const f=repairFixture();f.args.transport.authorize=async()=>({id:333327823,login:'mid-release-bot-meteomartini[bot]',permission:'write'});assert.equal((await executeReviewRepair(f.args)).state,'HOLD');assert.equal(f.calls.length,0);
 const g=repairFixture();g.args.patch.changes[0].path='AGENTS.md';g.args.approvedPaths=['AGENTS.md'];assert.equal((await executeReviewRepair(g.args)).state,'HOLD');assert.equal(g.calls.length,0);
});
test('unrelated tree edits and wrong commit parent block before the branch write',async()=>{
 for(const which of ['tree','parent']){const f=repairFixture(),original=f.args.transport.get;f.args.transport.get=async p=>{const r=await original(p);if(which==='parent'&&p==='git/commits/'+'9'.repeat(40))r.parents=[{sha:base}];if(which==='tree'&&p==='git/trees/'+'f'.repeat(40)+'?recursive=1')r.tree[1].sha='1'.repeat(40);return r;};assert.equal((await executeReviewRepair(f.args)).state,'HOLD');assert.equal(f.calls.includes('ref'),false);}
});
test('a lost branch-write response is terminal: no retry, refund, review closure or second mutation',async()=>{const f=repairFixture();f.args.transport.updateRef=async()=>{f.calls.push('ref');throw Error('response lost');};const r=await executeReviewRepair(f.args);assert.equal(r.reason,'REF_OUTCOME_UNKNOWN');assert.equal(r.candidateSha,'9'.repeat(40));assert.equal(f.calls.filter(x=>x==='ref').length,1);});
test('repair connector adapter always leases non-force updates and never accepts credentials',async()=>{
 const calls=[],adapter=githubConnectorRepairTransport({mcp__codex_apps__github_update_ref:async args=>{calls.push(args);return {structuredContent:{success:true}};}});
 assert.equal(await adapter.updateRef(branch,head,base),true);assert.deepEqual(calls,[{repository_full_name:repo,branch_name:branch,expected_sha:head,sha:base,force:false}]);
 await assert.rejects(adapter.get('https://other.invalid/token'));await assert.rejects(adapter.get('../secrets'));
});

test('secret-free RPC bridge executes native connector-shaped readback and cannot mutate an ineligible Draft',async()=>{
 const {mkdtemp,writeFile,rm}=await import('node:fs/promises'),{tmpdir}=await import('node:os'),path=await import('node:path');
 const dir=await mkdtemp(path.join(tmpdir(),'mid-repair-rpc-')),file=path.join(dir,'task.json'),calls=[];
 try{
  await writeFile(file,JSON.stringify({schema:'mid.review-repair-task.v1',number:42,sourceRunId:89,botRunId:90,approvedPaths:['src/weather.ts'],patch:null}));
  const child=spawn(process.execPath,[new URL('./review-repair-rpc.mjs',import.meta.url).pathname,file],{stdio:['pipe','pipe','pipe']});
  let pending='',result,stderr='';child.stderr.on('data',x=>stderr+=x.toString());
  child.stdout.on('data',x=>{
   pending+=x.toString();let i;
   while((i=pending.indexOf('\n'))>=0){const line=pending.slice(0,i);pending=pending.slice(i+1);const q=JSON.parse(line);assert.equal(q.protocol,'mid.review-repair.rpc.v1');if(q.kind==='result'){result=q.result;continue;}
    calls.push(q.name);let data;
    if(q.name==='mcp__codex_apps__github_get_user_login')data={id:75040651,login:'MeteoMartini'};
    else if(q.name==='mcp__codex_apps__github_get_repo_collaborator_permission')data={permission:'admin'};
    else{assert.equal(q.name,'mcp__codex_apps__github_fetch');const p=q.args.url.split('/MeteoMartini/MID/')[1];assert.ok(['pulls/42','branches/main','branches/mid-stable'].includes(p));const f=fixture();data={content:JSON.stringify(p==='pulls/42'?{...f.pr,draft:true}:p==='branches/main'?f.main:f.stable)};}
    child.stdin.write(JSON.stringify({id:q.id,result:{structuredContent:data}})+'\n');
   }
  });
  const exit=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{child.kill();reject(Error('RPC test timeout'));},10000);child.on('error',reject);child.on('close',code=>{clearTimeout(timeout);resolve(code);});});
  assert.equal(exit,0,stderr);assert.equal(result?.state,'HOLD');assert.equal(result.releaseAuthorized,false);assert.equal(calls.length,5);assert.equal(calls.some(n=>/create|update/.test(n)),false);
 }finally{await rm(dir,{recursive:true,force:true});}
});
