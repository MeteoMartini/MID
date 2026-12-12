import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {qualifyReservationContinuation,fenceReservationContinuation,isReservationContinuation,validateOriginalReservationBytes} from './reservation-continuation.mjs';
import {recover,approved,challenge,client,REPO,RID,ROOT,ENVIRONMENT} from './controller.mjs';
import {acquireAtomicClaim} from '../ci/cd-atomic-claim.mjs';
const own={id:RID,full_name:REPO},old='af63eb497565b57456c7859246b8c8c79b791e09';
const m={operation:'recover',pr:1170,headSha:'f7eec86b2e29dcd397d34b54a39a0682c4b203ae',baseSha:'92304ec4639aeeb4c1ac5c98d786df2d330cc9de',sourceRunId:48998706958,failedBotRunId:48999678632};
const tree='a7259914ddb33c06d3eb2dad98d620eac11f5e4f',stable='b8d6fc27364fdc86dbec6d560ab727e1ff4394f0';
const ref='refs/tags/mid-cd-claims/recovery/463eec8d16ac83f2c1b79f471a6c278774716400ac505115a3812e0ac912e81d',commit='6c2a93f926fd9644691a5203d4db6f94ea87a26e',recordTree='c8d8f27e67a1c016b4466f7b828902c6987684dc',blob='30c79201a1ba5c039809c49fa89ccaa2fd04a3e4';
const sourceRef='refs/tags/mid-cd-claims/v0.9.85.603/180891930c720307caa5c5e19592bb2247c7754a89efb434e66bbfaa9544b953';
const hash=s=>createHash('sha256').update(s).digest('hex'),prefix='repos/'+REPO+'/';
const pins=JSON.parse(await readFile(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url))).rules;
function fixture(){
 const host={repository:REPO,repositoryId:String(RID),ref:'refs/heads/'+ROOT,protected:'true',attempt:'1',rootSha:'a'.repeat(40),runId:49007000000,environmentId:'29405966480'};
 const native={kind:'verified-native-predeploy',stableSha:stable,headSha:m.headSha,treeSha:tree,sourceRunId:m.sourceRunId,abRunId:48998706908,abAttempt:2,sourceTree:tree,rootSha:old,sourceAttempt:1};
 const record={schema:'mid.recovery-reservation.v1',manifest:m,treeSha:tree,approval:challenge(m,old),native};
 const bytes=JSON.stringify(record),plan={treeSha:tree,syntheticSha:'b'.repeat(40),baseSha:m.baseSha,native:{...native,rootSha:host.rootSha}};
 assert.equal(bytes.length,830);assert.equal(createHash('sha1').update('blob 830\0'+bytes).digest('hex'),blob);
 const history=[{state:'approved',user:{id:75040651},comment:challenge(m,old),environments:[{id:29405966480,name:ENVIRONMENT}]}];
 const steps=[['Echte native Freigabe und unabhängige Source-Prüfung vor Token-Minting','success'],['Vorhandene Release-App ausschließlich für MID','success'],['Erneut prüfen, einmal reservieren/mergen und bestehenden Bot fortsetzen','failure'],['Geschriebene Wartungs- und Dispatchbelege auch nach Fehler erfassen','success'],['Unveränderlichen Wartungsbeleg sichern','skipped'],['Native typisierte Dispatchquittung sichern','skipped']].map(([name,conclusion],i)=>({name,conclusion,number:i+1,status:'completed'}));
 const rows={
  ['git/ref/'+ref.slice(5)]:{ref,object:{type:'commit',sha:commit}},
  ['actions/runs/49006135581']:{id:49006135581,run_attempt:1,workflow_id:401901750,path:'.github/workflows/release-train-preflight.yml',event:'workflow_dispatch',head_branch:ROOT,head_sha:old,status:'completed',conclusion:'failure',repository:own,head_repository:own,run_started_at:'2026-12-12T17:49:39Z',updated_at:'2026-12-12T17:54:59Z'},
  ['actions/runs/49006135581/approvals']:history,
  ['actions/runs/49006135581/attempts/1/jobs?per_page=100']:{total_count:4,jobs:[[150734062403,'recovery_plan','success'],[150734063905,'Änderungen gegen den aktuellen GitHub-Stand prüfen','skipped'],[150734533623,'protected_recovery','failure'],[150734535747,'protected_ab_image','skipped']].map(([id,name,conclusion])=>({id,name,conclusion,status:'completed',run_id:49006135581,run_attempt:1,head_sha:old,...(name==='protected_recovery'?{steps}: {})}))},
  ['git/commits/'+commit]:{sha:commit,tree:{sha:recordTree},parents:[{sha:m.baseSha}],verification:{verified:true,reason:'valid'},author:{name:'mid-release-bot-meteomartini[bot]',email:'333327823+mid-release-bot-meteomartini[bot]@users.noreply.github.com',date:'2026-12-12T17:54:40Z'},message:'MID recovery '+hash(bytes)},
  ['git/trees/'+recordTree+'?recursive=1']:{sha:recordTree,truncated:false,tree:[{path:'recovery.json',mode:'100644',type:'blob',sha:blob,size:830}]},
  ['git/blobs/'+blob]:{sha:blob,encoding:'base64',size:830,content:Buffer.from(bytes).toString('base64')},
  ['branches/main']:{name:'main',protected:true,commit:{sha:m.baseSha}},['branches/mid-stable']:{name:'mid-stable',protected:true,commit:{sha:stable}},
  ['pulls/1170']:{number:1170,state:'open',merged:false,draft:false,head:{sha:m.headSha,ref:'chatgpt/v0.9.85.604-native-postmerge-counterrelease',repo:own},base:{sha:m.baseSha,ref:'main',repo:own}},
  ['actions/workflows/315863138/runs?head_sha='+m.baseSha+'&per_page=100']:{total_count:0,workflow_runs:[]},
 };
 for(const [name,sha] of [['controller.mjs','26c1cff8708698a4b76bae2222c6bcf191580da1'],['native-context.mjs','6774a77a67719533208b3e8c0fbeadd76806a018']])rows['contents/tools/recovery/'+name+'?ref='+old]={type:'file',path:'tools/recovery/'+name,sha};
 const diagnostic={schema:'mid.native-recovery-diagnostic.v1',stage:'full_ab_evidence',errorClass:'Error',code:null,status:128,httpStatus:null,reason:null};
 const log=['2026-12-12T17:53:28.8296424Z   MID_RECOVERY_PHASE: execute','2026-12-12T17:53:28.8295210Z   MID_RECOVERY_MANIFEST: '+JSON.stringify(m),'2026-12-12T17:54:54.7534583Z '+JSON.stringify(diagnostic),'2026-12-12T17:54:54.7535619Z MID_RECOVERY_UNVERIFIED'].join('\n');
 const state={claim:null,merged:false,log},calls=[];
 const missing=()=>({status:404,data:{message:'Not Found',documentation_url:'https://docs.github.com/rest'}});
 const api=async(method,path,body)=>{
  calls.push({method,path,body});assert(!['PATCH','DELETE'].includes(method));
  const p=path.startsWith(prefix)?path.slice(prefix.length):path;
  if(method==='GET'){
   if(p==='git/ref/'+sourceRef.slice(5))return state.claim?{status:200,data:{ref:sourceRef,object:{type:'commit',sha:state.claim}}}:missing();
   if(['git/ref/tags/v0.9.85.604','releases/tags/v0.9.85.604'].includes(p))return rows[p]?{status:200,data:structuredClone(rows[p])}:missing();
   if(p==='installation/repositories?per_page=100')return {status:200,data:{total_count:1,repositories:[own]}};
   if(p==='apps/mid-release-bot-meteomartini')return {status:200,data:{id:5059236}};
   if(p.startsWith('rulesets/'))return {status:200,data:structuredClone(pins.find(r=>r.id===Number(p.slice(9))))};
   if(p==='git/commits/'+'f'.repeat(40))return {status:200,data:{sha:'f'.repeat(40),tree:{sha:tree},parents:[{sha:m.baseSha}]}};
   if(p==='git/ref/heads/main')return {status:200,data:{object:{sha:state.merged?'f'.repeat(40):m.baseSha}}};
   if(p==='git/ref/heads/mid-stable')return {status:200,data:{object:{sha:stable}}};
   assert(Object.hasOwn(rows,p),'unexpected GET '+p);
   if(p==='pulls/1170'&&state.merged)return {status:200,data:{...rows[p],state:'closed',merged:true,merge_commit_sha:'f'.repeat(40),merged_by:{id:333327823,type:'Bot',login:'mid-release-bot-meteomartini[bot]'}}};
   return {status:200,data:structuredClone(rows[p])};
  }
  if(method==='PUT'&&p==='pulls/1170/merge'){state.merged=true;return {status:200,data:{merged:true,sha:'f'.repeat(40)}};}
  throw Error('UNAUTHORIZED_WRITE '+method+' '+p);
 };
 api.readBotLog=async id=>{assert.equal(id,150734533623);return state.log;};
 const inspect=async(_api,_m,h)=>{approved([{...history[0],comment:challenge(m,h.rootSha)}],m,h);return structuredClone(plan);};
 const reserveSource=async(_api,_m,h)=>{
  const r=await acquireAtomicClaim({scope:{kind:'source-merge',pr:m.pr,version:'0.9.85.603',epochSha:m.baseSha,baseSha:m.baseSha,headSha:m.headSha,round:0},owner:'native-recovery-source:'+h.runId+':1',
   createRecord:async()=>{calls.push({method:'POST',path:'SOURCE_RECORD'});return 'c'.repeat(40)},
   createRef:async(ref,sha)=>{calls.push({method:'POST',path:'SOURCE_REF',ref});if(state.claim)return {status:422};state.claim=sha;if(state.loseSourceResponse)throw Error('POST_OUTCOME_UNKNOWN');return {status:201,ref,object:{type:'commit',sha}};},
   readRef:async ref=>({ref,object:{type:'commit',sha:state.claim}})});
  if(!r.acquired)throw Error('MID_RECOVERY_NATIVE_SOURCE_RESERVATION');return r;
 };
 const dispatchSource=async(_api,_m,h)=>{calls.push({method:'DISPATCH',path:'NEW_NATIVE_INSTALLER',rootRunId:h.runId});return {runId:999};};
 return {host,record,plan,rows,state,calls,api,inspect,reserveSource,dispatchSource};
}
test('exact signed original reservation qualifies purely by GET with 25 bounded requests',async()=>{
 const f=fixture(),r=await qualifyReservationContinuation(f.api,m,f.host,f.plan,{approve:approved});
 assert.equal(r.reservationCommit,commit);assert.equal(r.writeAuthorized,false);assert.equal(r.releaseAuthorized,false);
 assert.equal(f.calls.length,25);assert(f.calls.every(c=>c.method==='GET'));
 await fenceReservationContinuation(f.api,m,f.host,f.plan);assert.equal(f.calls.length,33);
 const fences=['git/ref/'+ref.slice(5),'git/ref/'+sourceRef.slice(5),'branches/main','branches/mid-stable','pulls/1170','actions/workflows/315863138/runs?head_sha='+m.baseSha+'&per_page=100','git/ref/tags/v0.9.85.604','releases/tags/v0.9.85.604'];
 const original=['actions/runs/49006135581','actions/runs/49006135581/approvals','actions/runs/49006135581/attempts/1/jobs?per_page=100','contents/tools/recovery/controller.mjs?ref='+old,'contents/tools/recovery/native-context.mjs?ref='+old,'git/commits/'+commit,'git/trees/'+recordTree+'?recursive=1','git/blobs/'+blob,'actions/runs/49006135581'];
 assert.deepEqual(f.calls.map(c=>c.path.slice(prefix.length)),[...fences,...original,...fences,...fences]);
});
for(const [name,change,code] of [
 ['source consumed',f=>f.state.claim='c'.repeat(40),'SOURCE_CONSUMED'],['reservation ref',f=>f.rows['git/ref/'+ref.slice(5)].object.sha='e'.repeat(40),'RESERVATION_REF'],
 ['unsigned reservation',f=>f.rows['git/commits/'+commit].verification.verified=false,'RESERVATION_COMMIT'],['wrong signature',f=>f.rows['git/commits/'+commit].verification.reason='invalid','RESERVATION_COMMIT'],
 ['wrong author',f=>f.rows['git/commits/'+commit].author.email='other@example.test','RESERVATION_COMMIT'],['wrong parent',f=>f.rows['git/commits/'+commit].parents[0].sha='e'.repeat(40),'RESERVATION_COMMIT'],
 ['extra tree entry',f=>f.rows['git/trees/'+recordTree+'?recursive=1'].tree.push({}),'RESERVATION_TREE'],['truncated tree',f=>f.rows['git/trees/'+recordTree+'?recursive=1'].truncated=true,'RESERVATION_TREE'],
 ['tampered blob',f=>f.rows['git/blobs/'+blob].content=Buffer.from('x'.repeat(830)).toString('base64'),'BLOB'],
 ['corrupt blob containing duplicate JSON keys',f=>f.rows['git/blobs/'+blob].content=Buffer.from('{"schema":"x","schema":"mid.recovery-reservation.v1"}').toString('base64'),'BLOB'],
 ['old approval',f=>f.rows['actions/runs/49006135581/approvals'][0].comment+='x','MID_RECOVERY_APPROVAL'],
 ['original live',f=>f.rows['actions/runs/49006135581'].status='in_progress','ORIGINAL_RUN'],['original attempt2',f=>f.rows['actions/runs/49006135581'].run_attempt=2,'ORIGINAL_RUN'],
 ['wrong workflow ID',f=>f.rows['actions/runs/49006135581'].workflow_id++,'ORIGINAL_RUN'],['wrong original timestamp',f=>f.rows['actions/runs/49006135581'].updated_at='2026-12-12T17:55:00Z','ORIGINAL_RUN'],
 ['wrong original code',f=>f.rows['contents/tools/recovery/controller.mjs?ref='+old].sha='e'.repeat(40),'ORIGINAL_CODE'],
 ['original jobs incomplete',f=>f.rows['actions/runs/49006135581/attempts/1/jobs?per_page=100'].jobs.pop(),'ORIGINAL_JOBS'],
 ['receipt was uploaded',f=>f.rows['actions/runs/49006135581/attempts/1/jobs?per_page=100'].jobs[2].steps.at(-1).conclusion='success','ORIGINAL_STEPS'],
 ['wrong diagnostic phase',f=>f.state.log=f.state.log.replace('full_ab_evidence','candidate_checkout'),'ORIGINAL_LOG'],
 ['wrong diagnostic code',f=>f.state.log=f.state.log.replace('"status":128','"status":1'),'ORIGINAL_LOG'],
 ['different manifest',f=>f.state.log=f.state.log.replace('"pr":1170','"pr":1165'),'ORIGINAL_LOG'],
 ['main drift',f=>f.rows['branches/main'].commit.sha='e'.repeat(40),'REF_DRIFT'],['stable drift',f=>f.rows['branches/mid-stable'].commit.sha='e'.repeat(40),'REF_DRIFT'],
 ['PR merged',f=>f.rows['pulls/1170'].merged=true,'PR_DRIFT'],['PR head drift',f=>f.rows['pulls/1170'].head.sha='e'.repeat(40),'PR_DRIFT'],
 ['prior installer',f=>f.rows['actions/workflows/315863138/runs?head_sha='+m.baseSha+'&per_page=100']={total_count:1,workflow_runs:[{id:99}]},'INSTALLER_PRESENT'],
 ['tag exists',f=>f.rows['git/ref/tags/v0.9.85.604']={},'PUBLICATION_PRESENT'],['catalog exists',f=>f.rows['releases/tags/v0.9.85.604']={},'PUBLICATION_PRESENT']
])test('continuation rejects '+name+' without mutation',async()=>{const f=fixture();change(f);await assert.rejects(qualifyReservationContinuation(f.api,m,f.host,f.plan,{approve:approved}),{message:code.startsWith('MID_')?code:'MID_RECOVERY_CONTINUATION_'+code});assert(f.calls.every(c=>c.method==='GET'));});
test('fixed original canonical bytes and commit message pass the actual production byte validator',()=>{
 const bytes=Buffer.from(JSON.stringify(fixture().record));
 assert.doesNotThrow(()=>validateOriginalReservationBytes(bytes,'MID recovery '+hash(bytes)));
});
for(const [name,change] of [
 ['duplicate key',s=>s.replace('{"schema":','{"schema":"other","schema":')],
 ['noncanonical whitespace',s=>JSON.stringify(JSON.parse(s),null,2)],
 ['extra key',s=>JSON.stringify({...JSON.parse(s),extra:true})]
])test('fixed byte validator rejects '+name+' independently of the preceding pinned Git-blob guard',()=>{
 const bytes=Buffer.from(change(JSON.stringify(fixture().record)));
 assert.throws(()=>validateOriginalReservationBytes(bytes,'MID recovery '+hash(bytes)),{message:'MID_RECOVERY_CONTINUATION_RESERVATION_BYTES'});
});
test('fixed byte validator rejects a wrong commit message for original canonical bytes',()=>{
 const bytes=Buffer.from(JSON.stringify(fixture().record));
 assert.throws(()=>validateOriginalReservationBytes(bytes,'MID recovery '+'0'.repeat(64)),{message:'MID_RECOVERY_CONTINUATION_RESERVATION_BYTES'});
});
test('unknown HTTP absence and original run drift are fail-closed',async()=>{
 for(const drift of [false,true]){const f=fixture();let reads=0;const api=async(method,path,body)=>{const r=await f.api(method,path,body);if(path.endsWith('/'+sourceRef.slice(5))&&!drift)return {status:403,data:{message:'Forbidden'}};if(path.endsWith('/actions/runs/49006135581')&&++reads===2)r.data.updated_at='2026-12-12T17:55:00Z';return r;};api.readBotLog=f.api.readBotLog;await assert.rejects(qualifyReservationContinuation(api,m,f.host,f.plan,{approve:approved}),{message:'MID_RECOVERY_CONTINUATION_'+(drift?'ORIGINAL_DRIFT':'SOURCE_CONSUMED')});assert(f.calls.every(c=>c.method==='GET'));}
});
test('actual controller adopts no reservation write, consumes Source once, then merges and dispatches under NEW owner',async()=>{
 const f=fixture(),r=await recover(f.api,m,f.host,pins,f);
 assert.equal(r.claimRef,ref);assert.equal(r.continuation.reservationCommit,commit);
 assert.deepEqual(f.calls.filter(c=>c.method!=='GET').map(c=>c.path),['SOURCE_RECORD','SOURCE_REF',prefix+'pulls/1170/merge','NEW_NATIVE_INSTALLER']);
 assert.equal(f.calls.at(-1).rootRunId,f.host.runId);
});
test('lost Source claim POST consumes authority and never merges, dispatches or replays',async()=>{
 const f=fixture();f.state.loseSourceResponse=true;
 await assert.rejects(recover(f.api,m,f.host,pins,f),{message:'MID_RECOVERY_NATIVE_SOURCE_RESERVATION'});
 assert(f.state.claim);assert.equal(f.calls.filter(c=>c.path==='SOURCE_REF').length,1);assert(!f.state.merged);
 const before=f.calls.length;await assert.rejects(recover(f.api,m,{...f.host,runId:f.host.runId+1},pins,f),{message:'MID_RECOVERY_CONTINUATION_SOURCE_CONSUMED'});
 assert(f.calls.slice(before).every(c=>c.method==='GET'));
});
test('failure after the first Source claim cannot replay through a newly approved continuation run',async()=>{
 const f=fixture(),inspect=f.inspect;let phases=0;
 f.inspect=async(...args)=>{if(++phases===3)throw Error('FINAL_QUALIFICATION_FAILED');return inspect(...args);};
 await assert.rejects(recover(f.api,m,f.host,pins,f),{message:'FINAL_QUALIFICATION_FAILED'});
 assert(f.state.claim);assert(!f.state.merged);assert(!f.calls.some(c=>c.method==='DISPATCH'));
 f.inspect=inspect;const before=f.calls.length;
 await assert.rejects(recover(f.api,m,{...f.host,runId:f.host.runId+1},pins,f),{message:'MID_RECOVERY_CONTINUATION_SOURCE_CONSUMED'});
 assert(f.calls.slice(before).every(c=>c.method==='GET'));
});
test('last mutable fence blocks reference drift before the first Source mutation',async()=>{
 const f=fixture(),inspect=f.inspect;let phases=0;
 f.inspect=async(...args)=>{const r=await inspect(...args);if(++phases===2)f.rows['branches/main'].commit.sha='e'.repeat(40);return r;};
 await assert.rejects(recover(f.api,m,f.host,pins,f),{message:'MID_RECOVERY_CONTINUATION_REF_DRIFT'});
 assert(f.calls.every(c=>c.method==='GET'));
});
test('a missing new native owner approval still stops the actual controller before any mutation',async()=>{
 const f=fixture();f.inspect=async()=>approved([],m,f.host);
 await assert.rejects(recover(f.api,m,f.host,pins,f),{message:'MID_RECOVERY_APPROVAL_HISTORY'});assert.equal(f.calls.length,0);
});
test('old root/run replay, new attempts and changed native qualification never enter continuity',async()=>{
 for(const change of [f=>f.host.rootSha=old,f=>f.host.runId=49006135581,f=>f.host.attempt='2',f=>f.plan.native.abAttempt=1,f=>f.plan.native.sourceAttempt=2,f=>f.plan.native.rootSha=old]){
  const f=fixture();change(f);await assert.rejects(qualifyReservationContinuation(f.api,m,f.host,f.plan,{approve:approved}),{message:'MID_RECOVERY_CONTINUATION_SCOPE'});assert.equal(f.calls.length,0);
 }
});
test('two approved controller runs share one atomic Source claim; only one can merge or dispatch',async()=>{
 const f=fixture();let arrivals=0,release;const barrier=new Promise(r=>release=r),reserve=f.reserveSource;
 const reserveSource=async(...args)=>{if(++arrivals===2)release();await barrier;return reserve(...args);};
 const results=await Promise.allSettled([f.host,{...f.host,runId:f.host.runId+1}].map(h=>recover(f.api,m,h,pins,{...f,reserveSource})));
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(results.filter(r=>r.status==='rejected').length,1);
 assert.equal(results.find(r=>r.status==='rejected').reason.message,'MID_RECOVERY_NATIVE_SOURCE_RESERVATION');
 assert.equal(f.calls.filter(c=>c.method==='PUT').length,1);assert.equal(f.calls.filter(c=>c.method==='DISPATCH').length,1);
});
test('new schema fields or operation cannot silently enter the incident-only continuation',()=>{
 for(const other of [{...m,operation:'continue'},{...m,continuation:true},{...m,sourceRunId:m.sourceRunId+1},{...m,pr:1165}])assert.equal(isReservationContinuation(other),false);
 assert.equal(isReservationContinuation(m),true);
});
test('continuation trace measures 33 GETs and the native client enforces its configured 475-request ceiling',async()=>{
 const f=fixture();await qualifyReservationContinuation(f.api,m,f.host,f.plan,{approve:approved});await fenceReservationContinuation(f.api,m,f.host,f.plan);
 assert.equal(f.calls.length,33);assert(f.calls.every(c=>c.method==='GET'));
 const api=client('fixture-token-only',async(url)=>({status:200,url,redirected:false,headers:new Headers({'content-type':'application/json'}),body:new Response('{}').body}),undefined,{nativeRecovery:true});
 for(let i=0;i<475;i++)await api('GET',prefix+'branches/main');
 await assert.rejects(api('GET',prefix+'branches/main'),{message:'MID_RECOVERY_REQUEST'});
});
