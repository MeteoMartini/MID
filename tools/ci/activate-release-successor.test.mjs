import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {inspectReleaseSuccessor,activateReleaseSuccessor,successorJson,runSuccessorActivation,inspectUnenrolledSuccessors,successorMissingTarget,planSuccessorRecheck} from './activate-release-successor.mjs';
const base='a'.repeat(40),head='b'.repeat(40),version='0.9.85.557',own={id:1305110795,full_name:'MeteoMartini/MID'};
const target={fromVersion:version,toVersion:'0.9.85.558',requireSourceOfTruth:true};
function contents(value){const bytes=Buffer.from(JSON.stringify(value));return {path:'MID_RELEASE_TARGET.json',type:'file',encoding:'base64',size:bytes.length,sha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),content:bytes.toString('base64')};}
function fixture(){
 const p={number:42,node_id:'PR_native42',state:'open',draft:true,merged:false,head:{sha:head,ref:'chatgpt/v0.9.85.558-next',repo:own},base:{ref:'main',sha:base,repo:own},commits:1,changed_files:1,labels:[{name:'mid-cd-successor'}]};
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
  get:async p=>{calls.push(p);if(p.startsWith('git/ref/')){if(f.claimExists)return {};throw Object.assign(Error('verified404'),{status:404});}
   const value=structuredClone(f.data[p]);drift(value,p,calls.filter(x=>x===p).length);return value;},
  readLog:async id=>{assert.equal(id,1003);return f.log;}});
}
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
 ['unknown release target',d=>d['contents/MID_RELEASE_TARGET.json?ref='+head]=contents({...target,toVersion:'0.9.85.559'})],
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
const selected={pr:42,nodeId:'PR_native42',headSha:head,baseSha:base,branch:'chatgpt/v0.9.85.558-next',version:target.toVersion};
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

