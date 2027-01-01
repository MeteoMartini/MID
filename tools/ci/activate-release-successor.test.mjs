import test from 'node:test';
import './successor-job-log.test.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {inspectReleaseSuccessor,activateReleaseSuccessor,successorJson,runSuccessorActivation,inspectUnenrolledSuccessors,successorMissingTarget,planSuccessorRecheck,createSuccessorReadGet} from './activate-release-successor.mjs';
const base='a'.repeat(40),head='b'.repeat(40),version='0.9.85.557',own={id:1305110795,full_name:'MeteoMartini/MID'};
const target={fromVersion:version,toVersion:'2026.12.25.1',requireSourceOfTruth:true};
function contents(value){const bytes=Buffer.from(JSON.stringify(value));return {path:'MID_RELEASE_TARGET.json',type:'file',encoding:'base64',size:bytes.length,sha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),content:bytes.toString('base64')};}
function fixture(){
 const p={number:42,node_id:'PR_native42',state:'open',draft:true,merged:false,head:{sha:head,ref:'chatgpt/v2026.12.25.1-next',repo:own},base:{ref:'main',sha:base,repo:own},commits:1,changed_files:1,labels:[{name:'mid-cd-successor'}]};
 const listed=structuredClone(p);delete listed.merged;delete listed.commits;delete listed.changed_files;
 return {'branches/main':{name:'main',protected:true,commit:{sha:base}},'branches/mid-stable':{name:'mid-stable',protected:true,commit:{sha:base}},'pulls?state=open&base=main&per_page=100&page=1':[listed],'pulls/42':p,['contents/MID_RELEASE_TARGET.json?ref='+head]:contents(target),['compare/'+base+'...'+head+'?per_page=100&page=1']:{status:'ahead',base_commit:{sha:base},merge_base_commit:{sha:base},behind_by:0,ahead_by:1,total_commits:1,commits:[{sha:head}],files:[{filename:'app.ts'}]}};
}
async function replay(mutate=()=>{},drift=()=>{}){const data=fixture(),calls=[];mutate(data);return inspectReleaseSuccessor({stableSha:base,version,get:async p=>{calls.push(p);const value=structuredClone(data[p]);drift(value,p,calls.filter(x=>x===p).length);return value;}});}
test('real REST list omits merged/commit counts; exact fresh successor can request full Source qualification',async()=>{const r=await replay();assert.equal(r.pr,42);assert.equal(r.headSha,head);assert.equal(r.version,target.toVersion);});
test('empty queue and already Ready are idempotent no-actions',async()=>{assert.equal(await replay(d=>d['pulls?state=open&base=main&per_page=100&page=1']=[]),null);assert.equal(await replay(d=>d['pulls?state=open&base=main&per_page=100&page=1'][0].draft=false),null);});
test('a real next-version Draft without enrollment cannot silently pass as an empty queue',async()=>{
 const r=await replay(d=>{d['pulls?state=open&base=main&per_page=100&page=1'][0].labels=[];});
 assert.equal(r.state,'SUCCESSOR_PREPARATION_REQUIRED');
 assert.deepEqual(r.candidates,[{pr:42,headSha:head,baseSha:base,targetVersion:target.toVersion,blockers:['QUEUE_ENROLLMENT_REQUIRED']}]);
 for(const k of ['mergeAuthorized','releaseAuthorized','reuseAuthorized'])assert.equal(r[k],false);
 const a=adapters();a.inspect=async()=>r;
 assert.equal((await activateReleaseSuccessor(a)).state,r.state);assert.deepEqual(a.calls,[]);
});
test('historical branch names and invalid next targets get explicit preparation blockers without enrollment',async()=>{
 const rows=[{...fixture()['pulls/42'],labels:[],head:{sha:head,ref:'chatgpt/v0.9.85.526-legacy',repo:own}}];
 const calls=[];
 const result=await inspectUnenrolledSuccessors({rows,version,get:async path=>{calls.push(path);return contents({...target,toVersion:'0.9.85.560'});}});
 assert.deepEqual(result[0].blockers,['QUEUE_ENROLLMENT_REQUIRED','CANONICAL_BRANCH_REQUIRED','RELEASE_TARGET_REQUIRED']);
 assert.deepEqual(calls,['contents/MID_RELEASE_TARGET.json?ref='+head]);
});
test('old, foreign, non-Draft and verified missing targets do not imply a planned successor',async()=>{
 const p=fixture()['pulls/42'];
 for(const row of [{...p,draft:false},{...p,head:{...p.head,repo:{id:1,full_name:'foreign/repo'}}}]){
  assert.deepEqual(await inspectUnenrolledSuccessors({rows:[row],version,get:async()=>{throw Error('must not fetch foreign/Ready data');}}),[]);
 }
 assert.deepEqual(await inspectUnenrolledSuccessors({rows:[p],version,get:async()=>contents({...target,fromVersion:'0.9.85.556'})}),[]);
 assert.deepEqual(await inspectUnenrolledSuccessors({rows:[p],version,get:async()=>{throw Object.assign(Error('not found'),{status:404});}}),[]);
});
test('unreadable or altered target bytes never become an empty-queue success',async()=>{
 const p=fixture()['pulls/42'];
 for(const get of [async()=>{throw Object.assign(Error('forbidden'),{status:403});},async()=>{throw Error('timeout');},async()=>({...contents(target),sha:base})])
  await assert.rejects(inspectUnenrolledSuccessors({rows:[p],version,get}));
});
test('empty-queue discovery repeats complete inventory and protected refs before declaring absence',async()=>{
 for(const path of ['pulls?state=open&base=main&per_page=100&page=1','branches/main','branches/mid-stable'])
  await assert.rejects(replay(d=>d['pulls?state=open&base=main&per_page=100&page=1']=[],(v,p,n)=>{
   if(p===path&&n===2){if(Array.isArray(v))v.push(fixture()['pulls/42']);else v.commit.sha=head;}
  }));
});
test('native gh absence requires matching 404 body AND status; authentication and transport stay unresolved',()=>{
 const missing={stderr:'gh: Not Found (HTTP 404)',stdout:JSON.stringify({message:'Not Found',status:'404'})};
 assert.equal(successorMissingTarget(missing),true);
 for(const error of [{...missing,stdout:''},{...missing,stderr:'HTTP 403'}, {...missing,stdout:JSON.stringify({message:'Not Found',status:'403'})},{stderr:'timeout'},{}])
  assert.equal(successorMissingTarget(error),false);
});
function recheckFixture(){
 const data=fixture(),id=123,root='actions/runs/'+id;
 data[root]={id,workflow_id:402176162,run_attempt:1,path:'.github/workflows/attested-source-qualification.yml',event:'workflow_run',
  head_branch:'main',head_sha:base,status:'completed',conclusion:'success',repository:own,head_repository:own};
 data[root+'/attempts/1/jobs?per_page=100']={total_count:4,jobs:[
  'GitHub-Quellgates unabhängig prüfen und Beobachtung attestieren','Verifizierte Source-Signatur unabhängig gegenprüfen',
  'Signierte vollständige A/B-Abnahme unabhängig erneut prüfen','Exakten vorbereiteten Nachfolger einmalig zur Source-QA aktivieren'
 ].map((name,i)=>({id:1000+i,name,run_id:id,run_attempt:1,head_sha:base,status:'completed',conclusion:'success'}))};
 const log='2026-12-05T21:03:23.9854852Z '+JSON.stringify({state:'NO_QUEUED_SUCCESSOR',mergeAuthorized:false,releaseAuthorized:false,reuseAuthorized:false,claimPolicyVerified:true})+'\n';
 return {data,log,id,root};
}
async function recheckReplay(change=()=>{},drift=()=>{}){
 const f=recheckFixture(),calls=[];change(f);
 return planSuccessorRecheck({stableSha:base,version,qualificationRunId:f.id,
  get:async p=>{calls.push(p);if(p.startsWith('git/ref/tags/mid-cd-claims/')){if(f.claimExists)return {};throw Object.assign(Error('verified404'),{status:404});}
   const value=structuredClone(f.data[p]);drift(value,p,calls.filter(x=>x===p).length);return value;},
  readLog:async id=>{assert.equal(id,1003);return f.log;}});
}
function recheckWithoutAB(f){
 const jobs=f.data[f.root+'/attempts/1/jobs?per_page=100'].jobs;
 const steps=entries=>entries.map(([name,conclusion],i)=>({name,conclusion,status:'completed',number:i+1}));
 jobs[0].steps=steps([['Read-only Run-, PR-, Job- und Stable-Provenienz prüfen','success'],['Nur die authentifiziert geprüfte Beobachtung signieren','success'],['Subject für späteren unabhängigen Sigstore-Beleg sichern','success'],['Vollständiges A/B und echte Produktbytes nach Promotion unabhängig prüfen','success'],['Nur unabhängig geprüften A/B-Produktionskettenbeleg signieren','skipped'],['Signiertes A/B-Subject für unabhängigen Verbraucher sichern','skipped']]);
 jobs[1].steps=steps([['Originalsubject, Sigstore und frische GitHub-Source-Gates unabhängig prüfen','success']]);
 jobs[2].conclusion='skipped';jobs[2].steps=[];
 jobs[3].steps=steps([['Promotion erneut prüfen, Claim erwerben und einmalig Ready anfordern','success']]);
 const pack='c'.repeat(40),merge='d'.repeat(40),previous='e'.repeat(40),source='f'.repeat(40),stamp='2026-12-05T20:00:00Z',merged='2026-12-05T20:10:00Z',branch='chatgpt/v'+version+'-predecessor';
 const installer={id:5100,name:'MID-Release aus ZIP installieren und veröffentlichen',workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:pack,repository:own,head_repository:own,run_attempt:1,status:'completed',conclusion:'success',created_at:stamp,run_started_at:stamp,updated_at:stamp};
 const sourceRun={id:5101,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',head_sha:source,head_branch:branch,repository:own,head_repository:own,run_attempt:1,status:'completed',conclusion:'success',updated_at:stamp};
 const prior={id:430,number:43,state:'closed',draft:false,merged:true,merged_at:merged,merge_commit_sha:merge,head:{sha:source,ref:branch,repo:own},base:{sha:previous,ref:'main',repo:own},changed_files:1};
 const names=['Release-ZIP prüfen und immutable Snapshot vorbereiten','Release-Core, Build, Audit und iOS prüfen','Installer-Build unabhängig prüfen und signieren',...[1,2,3,4].map(n=>'Release-Core-Regression · core-'+n+'/4'),...[1,2,3].map(n=>'Release-Heavy · heavy-unified-map · '+n+'/3'),'Release-Heavy · heavy-mountain-visual ·','Release-Heavy · heavy-native-map ·','Release-Heavy · heavy-browser-state ·','Vollständig geprüften Release sammeln und committen','GitHub-Pages-Artefakt parallel vorbereiten','Geprüften MID-Worker sicher automatisch veröffentlichen','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren',...[1,2,3].map(n=>'MID auf GitHub Pages veröffentlichen · Versuch '+n),...[1,2].map(n=>'Pages-Retry abkühlen · '+n)];
 const installerJobs=names.map((name,i)=>({id:5200+i,name,run_id:installer.id,run_attempt:1,head_sha:pack,status:'completed',conclusion:/Versuch [23]$|Pages-Retry/.test(name)?'skipped':'success',steps:steps([['Signierten Installer-Build vor Regressionen unabhängig prüfen','success'],['Unveränderliche Consumerquittung übertragen','success']])}));
 const sourceInventory='actions/runs?head_sha='+source+'&per_page=100',files='pulls/43/files?per_page=100&page=1';
 Object.assign(f.data,{['git/commits/'+base]:{sha:base,tree:{sha:'9'.repeat(40)},parents:[{sha:pack}]},['git/trees/'+'9'.repeat(40)+'?recursive=1']:{sha:'9'.repeat(40),truncated:false,tree:[]},['commits/'+pack]:{sha:pack,parents:[{sha:merge}],files:[{filename:'MID-professional-replacement.zip',status:'added'}]},['git/commits/'+pack]:{sha:pack,tree:{sha:pack},parents:[{sha:merge}]},['actions/runs?head_sha='+pack+'&per_page=100']:{total_count:1,workflow_runs:[installer]},'actions/runs/5100':installer,'actions/runs/5100/attempts/1':structuredClone(installer),'actions/runs/5100/attempts/1/jobs?per_page=100':{total_count:installerJobs.length,jobs:installerJobs},'releases/latest':{id:7,tag_name:'v'+version,target_commitish:base,draft:false,prerelease:false,published_at:stamp},['git/ref/tags/v'+version]:{ref:'refs/tags/v'+version,object:{type:'commit',sha:base}},['commits/'+source+'/pulls?per_page=100&page=1']:[prior],['commits/'+merge+'/pulls?per_page=100&page=1']:[prior],'pulls/43':prior,[sourceInventory]:{total_count:1,workflow_runs:[sourceRun]},[files]:[{filename:'src/ordinary.ts',status:'modified'}]});
 return {jobs,sourceInventory,files};
}
test('late recheck accepts native A/B skip only with freshly proven promoted nonapplicability',async()=>{
 const r=await recheckReplay(recheckWithoutAB);
 assert.equal(r.state,'SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE');assert.equal(r.jobId,1000);
 for(const field of ['recheckAuthorized','mergeAuthorized','releaseAuthorized','reuseAuthorized'])assert.equal(r[field],false);
});
for(const [name,mutate] of [
 ['cancelled A/B verifier',(f,q)=>q.jobs[2].conclusion='cancelled'],
 ['missing producer proof',(f,q)=>delete q.jobs[0].steps],
 ['duplicate producer step',(f,q)=>q.jobs[0].steps.push(q.jobs[0].steps[0])],
 ['failed A/B observation',(f,q)=>q.jobs[0].steps[3].conclusion='failure'],
 ['contradictory A/B signing',(f,q)=>q.jobs[0].steps[4].conclusion='success'],
 ['independent Source proof skipped',(f,q)=>q.jobs[1].steps[0].conclusion='skipped'],
 ['controller step skipped',(f,q)=>q.jobs[3].steps[0].conclusion='skipped'],
 ['skipped verifier reports executed step',(f,q)=>q.jobs[2].steps=q.jobs[1].steps],
 ['required A/B path',(f,q)=>f.data[q.files][0].filename='tools/ci/protected-build-ab.mjs'],
 ['renamed required A/B path',(f,q)=>f.data[q.files][0]={filename:'src/ordinary.ts',previous_filename:'tools/ci/protected-build-ab.mjs',status:'renamed'}],
 ['existing A/B run',(f,q)=>{const a=f.data[q.sourceInventory];a.workflow_runs.push({...a.workflow_runs[0],id:99,workflow_id:401926482,path:'.github/workflows/build-parity-qualification.yml'});a.total_count++;}],
 ['incomplete source path inventory',(f,q)=>f.data['pulls/43'].changed_files=2],
 ['failed Installer catalog',(f,q)=>f.data['actions/runs/5100/attempts/1/jobs?per_page=100'].jobs.find(j=>j.name.startsWith('SHA-verifizierten')).conclusion='failure'],
 ['missing promoted catalog',(f,q)=>delete f.data['releases/latest']],
 ['foreign promoted PR',(f,q)=>f.data['pulls/43'].head.repo={id:1,full_name:'foreign/MID'}]
])test('conditional A/B recheck rejects '+name,async()=>assert.rejects(recheckReplay(f=>{const q=recheckWithoutAB(f);mutate(f,q);})));
test('conditional A/B recheck rejects changed Source run inventory between proofs',async()=>{
 let sourceInventory;
 await assert.rejects(recheckReplay(f=>{sourceInventory=recheckWithoutAB(f).sourceInventory;},(v,p,n)=>{
  if(p===sourceInventory&&n>=5){v.workflow_runs.push({...v.workflow_runs[0],id:99,workflow_id:999,path:'.github/workflows/other.yml'});v.total_count++;}
 }),/RECHECK_DRIFT/);
});
test('a late enrolled, fresh exact candidate yields only a read-only one-recheck plan',async()=>{
 const r=await recheckReplay();assert.equal(r.state,'SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE');
 assert.equal(r.jobId,1000);assert.equal(r.emptyPassJobId,1003);assert.equal(r.expectedAttempt,1);assert.equal(r.candidate.headSha,head);
 for(const field of ['recheckAuthorized','mergeAuthorized','releaseAuthorized','reuseAuthorized'])assert.equal(r[field],false);
});
for(const [name,change] of [
 ['already rerun',f=>f.data[f.root].run_attempt=2],
 ['manual attestation',f=>f.data[f.root].event='workflow_dispatch'],
 ['foreign origin',f=>f.data[f.root].repository={id:1}],
 ['stale promotion',f=>f.data[f.root].head_sha=head],
 ['failed run',f=>f.data[f.root].conclusion='failure'],
 ['missing verifier',f=>f.data[f.root+'/attempts/1/jobs?per_page=100'].jobs.pop()],
 ['failed independent verifier',f=>f.data[f.root+'/attempts/1/jobs?per_page=100'].jobs[1].conclusion='failure'],
 ['old attempt job',f=>f.data[f.root+'/attempts/1/jobs?per_page=100'].jobs[0].run_attempt=2],
 ['duplicate jobs',f=>f.data[f.root+'/attempts/1/jobs?per_page=100'].jobs[1]=f.data[f.root+'/attempts/1/jobs?per_page=100'].jobs[0]],
 ['actual prior activation',f=>f.log=f.log.replace('NO_QUEUED_SUCCESSOR','SUCCESSOR_READY_SOURCE_GATES_REQUIRED')],
 ['ambiguous original log',f=>f.log+=f.log],
 ['missing original log',f=>f.log=''],
 ['claim already present',f=>f.claimExists=true],
 ['missing candidate',f=>f.data['pulls?state=open&base=main&per_page=100&page=1']=[]]
])test('late recheck rejects '+name,async()=>assert.rejects(recheckReplay(change)));
test('late recheck rejects changed native run before returning its plan',async()=>{
 await assert.rejects(recheckReplay(()=>{},(v,p,n)=>{if(p==='actions/runs/123'&&n===2)v.run_attempt=2;}));
});
const negatives=[
 ['unknown queue length',d=>d['pulls?state=open&base=main&per_page=100&page=1']=Array(100).fill(d['pulls/42'])],
 ['two queued candidates',d=>d['pulls?state=open&base=main&per_page=100&page=1'].push({...d['pulls/42'],number:43})],
 ['removed detail queue label',d=>d['pulls/42'].labels=[]],
 ['duplicate detail queue label',d=>d['pulls/42'].labels.push({name:'mid-cd-successor'})],
 ['missing detail labels',d=>delete d['pulls/42'].labels],
 ['foreign repo',d=>d['pulls/42'].head.repo={id:1,full_name:'other/repo'}],
 ['stale branch base',d=>d['pulls/42'].base.sha=head],
 ['unprotected Stable',d=>d['branches/mid-stable'].protected=false],
 ['extra release target schema',d=>d['contents/MID_RELEASE_TARGET.json?ref='+head]=contents({...target,schema:1})],
 ['unknown release target',d=>d['contents/MID_RELEASE_TARGET.json?ref='+head]=contents({...target,toVersion:'0.9.85.558'})],
 ['missing SoT requirement',d=>d['contents/MID_RELEASE_TARGET.json?ref='+head]=contents({...target,requireSourceOfTruth:false})],
 ['not descended from promoted Stable',d=>d['compare/'+base+'...'+head+'?per_page=100&page=1'].merge_base_commit.sha=head],
 ['truncated compare',d=>d['compare/'+base+'...'+head+'?per_page=100&page=1'].commits=[]],
 ['truncated file inventory',d=>d['compare/'+base+'...'+head+'?per_page=100&page=1'].files=[]],
 ['active other source',d=>d['pulls?state=open&base=main&per_page=100&page=1'].push({...d['pulls/42'],number:43,draft:false,labels:[]})]
];
for(const [name,mutate] of negatives)test('successor blocks '+name,async()=>assert.rejects(replay(mutate)));
test('final PR, queue membership and protected refs are rechecked',async()=>{
 for(const [path,change] of [['pulls/42',v=>v.head.sha='c'.repeat(40)],['pulls?state=open&base=main&per_page=100&page=1',v=>v.pop()],['branches/main',v=>v.commit.sha=head]])await assert.rejects(replay(()=>{},(v,p,n)=>{if(p===path&&n===2)change(v);}));
});
test('target bytes require native Git blob identity, canonical base64 and bounded size',()=>{
 for(const change of [f=>f.sha=head,f=>f.size++,f=>f.content+='!',f=>f.type='symlink',f=>f.path='other']){const f=contents(target);change(f);assert.throws(()=>successorJson(f,'MID_RELEASE_TARGET.json'));}
});
const selected={pr:42,nodeId:'PR_native42',headSha:head,baseSha:base,branch:'chatgpt/v2026.12.25.1-next',version:target.toVersion};
function adapters(){const calls=[];return {calls,inspect:async()=>{calls.push('inspect');return selected;},claim:async()=>{calls.push('claim');return {acquired:true};},markReady:async()=>{calls.push('ready');return {id:selected.nodeId,isDraft:false,headRefOid:head};},readback:async()=>{calls.push('readback');return {...fixture()['pulls/42'],draft:false};}};}
test('one claim, one Ready, exact readback; never confers merge/reuse/release permission',async()=>{const a=adapters(),r=await activateReleaseSuccessor(a);assert.deepEqual(a.calls,['inspect','claim','inspect','ready','readback']);assert.equal(r.state,'SUCCESSOR_READY_SOURCE_GATES_REQUIRED');for(const k of ['mergeAuthorized','releaseAuthorized','reuseAuthorized'])assert.equal(r[k],false);});
test('lost Ready response is terminal and never retries or rolls back',async()=>{const a=adapters();a.markReady=async()=>{a.calls.push('ready');throw Error('lost');};await assert.rejects(activateReleaseSuccessor(a));assert.deepEqual(a.calls,['inspect','claim','inspect','ready']);});
test('claim rejection and postclaim drift prevent Ready',async()=>{const a=adapters();a.claim=async()=>({acquired:false});await assert.rejects(activateReleaseSuccessor(a));assert.equal(a.calls.includes('ready'),false);const b=adapters();let reads=0;b.inspect=async()=>++reads===1?selected:{...selected,headSha:'c'.repeat(40)};await assert.rejects(activateReleaseSuccessor(b));assert.equal(b.calls.includes('ready'),false);});
test('native Ready identity and final REST head/ref/repository drift reject',async()=>{for(const modify of [a=>a.markReady=async()=>({id:selected.nodeId,isDraft:true,headRefOid:head}),a=>a.readback=async()=>({...fixture()['pulls/42'],draft:false,head:{sha:head,ref:selected.branch,repo:{id:1}}})]){const a=adapters();modify(a);await assert.rejects(activateReleaseSuccessor(a));assert.equal(a.calls.filter(x=>x==='ready').length<=1,true);}});
test('untrusted runtime cannot read credentials, execute candidate code or mutate',async()=>{let calls=0;await assert.rejects(runSuccessorActivation({},()=>{calls++;throw Error('unexpected');}));assert.equal(calls,0);});
test('only the isolated post-verifier job receives the existing narrowly scoped App token',async()=>{
 const {readFile}=await import('node:fs/promises');
 const read=p=>readFile(new URL('../../'+p,import.meta.url),'utf8');
 const workflow=await read('ci/github/workflows/attested-source-qualification.yml');
 assert.equal(workflow,await read('.github/workflows/attested-source-qualification.yml'));
 const parts=workflow.split('\n  activate_successor:');assert.equal(parts.length,2);
 assert.doesNotMatch(parts[0],/secrets\.|permission-contents: write|permission-pull-requests: write/);
 const controller=parts[1];
 for(const field of ['needs: [attest_source, verify_observation, verify_build_ab]',"github.event_name == 'workflow_run'","needs.attest_source.result == 'success'","needs.verify_observation.result == 'success'",'ref: ${{github.sha}}','persist-credentials: false','owner: MeteoMartini','repositories: MID','permission-actions: read','permission-contents: write','permission-pull-requests: write','node tools/ci/activate-release-successor.mjs'])assert.ok(controller.includes(field),field);
 assert.doesNotMatch(controller,/id-token: write|attestations: write|permission-actions: write|administration:|continue-on-error|inputs\.|deploy-pages|workflow_dispatch/);
});

// Independent immutable target reads may overlap; never skip or retry a read.
test('bounded discovery drains a failed batch, and complete success stays sorted',async()=>{
 const rows=Array.from({length:9},(_,i)=>({...fixture()['pulls/42'],number:50-i,head:{sha:(i+1).toString(16).repeat(40),ref:'chatgpt/v2026.12.25.1-next',repo:own},labels:[]}));
 let active=0,peak=0,calls=[];
 const get=(bad=false)=>async path=>{
  const index=rows.findIndex(r=>path.endsWith(r.head.sha));assert.ok(index>=0);
  calls.push(index);peak=Math.max(peak,++active);
  try{
   await new Promise(resolve=>setTimeout(resolve,5+(9-index)));
   if(bad&&index===1)throw Error('timeout');
   if(index===3)throw Object.assign(Error('verified absence'),{status:404});
   return contents(target);
  }finally{active--;}
 };
 const result=await inspectUnenrolledSuccessors({rows,version,get:get()});
 assert.equal(peak,4);assert.equal(active,0);assert.deepEqual(calls,[0,1,2,3,4,5,6,7,8]);
 assert.deepEqual(result.map(r=>r.pr),[42,43,44,45,46,48,49,50]);
 calls=[];peak=0;await assert.rejects(inspectUnenrolledSuccessors({rows,version,get:get(true)}),/timeout/);
 assert.equal(peak,4);assert.equal(active,0);assert.deepEqual(calls,[0,1,2,3]);
});
test('controller asynchronous GET preserves native two-channel 404 proof and all transport bounds',async()=>{
 const env={MARKER:'fixture'},calls=[];let closed=0,active=0,peak=0;
 const missing=JSON.stringify({message:'Not Found',status:'404'});
 const invoke=(command,args,options,callback)=>{
  assert.equal(command,'gh');assert.deepEqual(args.slice(0,3),['api','--method','GET']);
  assert.ok(args[3].startsWith('repos/MeteoMartini/MID/'));assert.equal(options.env,env);
  assert.equal(options.encoding,'utf8');assert.equal(options.timeout,20000);assert.equal(options.maxBuffer,4194304);
  const path=args[3].slice('repos/MeteoMartini/MID/'.length);calls.push(path);peak=Math.max(peak,++active);
  setTimeout(()=>{active--;if(path.includes('ref='+head)||path==='missing')callback(Error('404'),missing,'gh: Not Found (HTTP 404)');
   else if(path.includes('ref='+base))callback(Error('403'),missing,'gh: Forbidden (HTTP 403)');
   else if(path==='bad')callback(null,'bad json','');else callback(null,JSON.stringify({path}),'');},5);
  return{stdin:{end(){closed++;}}};
 };
 const get=createSuccessorReadGet(env,invoke);
 assert.deepEqual(await Promise.all(['branches/main','branches/mid-stable'].map(get)),[{path:'branches/main'},{path:'branches/mid-stable'}]);assert.equal(peak,2);
 await assert.rejects(get('contents/MID_RELEASE_TARGET.json?ref='+head),e=>e.status===404);
 await assert.rejects(get('contents/MID_RELEASE_TARGET.json?ref='+base),e=>e.status===undefined);
 await assert.rejects(get('missing'),e=>e.status===undefined);
 await assert.rejects(get('bad'),SyntaxError);
 assert.equal(active,0);assert.equal(closed,6);assert.equal(calls.length,6);
});

test('real asynchronous child transport returns JSON and proves absence only from both native channels',async()=>{
 const get=createSuccessorReadGet(process.env,(_command,args,options,callback)=>{
  const mode=args[3].includes('ref='+head)?'process.stdout.write(JSON.stringify({message:"Not Found",status:"404"}));process.stderr.write("gh: Not Found (HTTP 404)");process.exitCode=1;':args[3].endsWith('/fail')?'process.exitCode=7;':'process.stdout.write(JSON.stringify({ok:true}));';
  return execFile(process.execPath,['-e',mode],options,callback);
 });
 assert.deepEqual(await get('branches/main'),{ok:true});
 await assert.rejects(get('contents/MID_RELEASE_TARGET.json?ref='+head),e=>e.status===404);
 await assert.rejects(get('fail'),e=>e.code===7&&e.status===undefined);
});
