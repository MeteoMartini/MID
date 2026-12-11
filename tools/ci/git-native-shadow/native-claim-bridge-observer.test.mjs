import test from 'node:test';
import assert from 'node:assert/strict';
import {readMergeSlot,observeHistoricalClaimBridge} from './native-claim-bridge-observer.mjs';
import {claimIdentity,claimPolicyMatchesSnapshot} from '../cd-atomic-claim.mjs';

// Exact .600 historical merge and derived alternate claim ref (11 Dec 2026).
const mergeSha='6fd03633b987413012cedab66814b3ce34ec6f19';
const canonicalRef='refs/tags/mid-cd-claims/installer-dispatch/ac9ea7c856aa1a4a02d2f8564d3ae185c6038c3854abf3a6d1d0010601324475';
const absent={status:404,data:{message:'Not Found',status:'404'}};
const empty={status:200,data:{total_count:0,workflow_runs:[]}};
const unrelated={id:123,head_sha:mergeSha,workflow_id:999,path:'.github/workflows/other.yml',event:'push',run_attempt:1,status:'completed',conclusion:'success'};
const inventory=(rows,count=rows.length)=>({status:200,data:{total_count:count,workflow_runs:rows}});
async function probe(ref=absent,runs=empty){
  const paths=[];
  const result=await readMergeSlot({mergeSha,canonicalRef,get:async path=>{paths.push(path);return path.startsWith('git/ref/')?ref:runs;}});
  assert.deepEqual(paths,['git/ref/'+canonicalRef.slice(5),'actions/runs?head_sha='+mergeSha+'&per_page=100']);
  for(const key of ['releaseAuthorized','writeAuthorized','replayAuthorized','claimAuthorized','reuseAuthorized','signatureVerified'])assert.equal(result[key],false,key);
  assert.equal(result.diagnosticOnly,true);
  return result;
}
test('genuine empty canonical namespace is observed, never authorized',async()=>{
  assert.equal((await probe()).state,'MERGE_SLOT_EMPTY_OBSERVED');
});
test('nonempty canonical claim halts',async()=>{
  assert.equal((await probe({status:200,data:{ref:canonicalRef,object:{type:'commit',sha:'a'.repeat(40)}}})).state,'HOLD_CANONICAL_SLOT_OCCUPIED');
});
test('only an explicit genuine 404 envelope establishes absence',async()=>{
  for(const ref of [{status:403,data:{}},{status:404,data:{}},{status:404,data:{message:'Not Found',status:'404',object:{}}},{status:200,data:{ref:'foreign',object:{type:'commit',sha:'a'.repeat(40)}}}])assert.equal((await probe(ref)).state,'HOLD_CANONICAL_REF_UNVERIFIED');
});
test('inventory rejects truncation, duplicate IDs, foreign SHA and malformed workflow identity',async()=>{
  for(const runs of [inventory([],1),inventory([],100),inventory([unrelated,unrelated]),inventory([{...unrelated,head_sha:'a'.repeat(40)}]),inventory([{...unrelated,path:null}]),{status:403,data:{}}])assert.equal((await probe(absent,runs)).state,'HOLD_MERGE_INVENTORY_UNVERIFIED');
});
test('any Installer ID or path blocks even if skipped, pending or mismatched',async()=>{
  for(const row of [{...unrelated,workflow_id:315863138},{...unrelated,path:'.github/workflows/install-mid.yml',status:'queued',conclusion:null},{...unrelated,workflow_id:315863138,path:'.github/workflows/install-mid.yml',conclusion:'skipped'}])assert.equal((await probe(absent,inventory([row]))).state,'HOLD_MERGE_INSTALLER_PRESENT');
});
test('other exact-SHA workflow runs remain in the deterministic readback fingerprint',async()=>{
  const r=await probe(absent,inventory([{...unrelated,id:124},unrelated]));assert.equal(r.state,'MERGE_SLOT_EMPTY_OBSERVED');assert.deepEqual(r.inventory.map(x=>x[0]),[123,124]);
});
test('read errors and invalid inputs remain fail-closed',async()=>{
  assert.equal((await readMergeSlot({mergeSha,canonicalRef,get:async()=>{throw Error('unknown');}})).state,'HOLD_READ_FAILED');
  assert.equal((await readMergeSlot({mergeSha,canonicalRef:'refs/tags/foreign',get:async()=>{throw Error('unexpected');}})).state,'HOLD_INVALID_INPUT');
  assert.equal((await observeHistoricalClaimBridge()).state,'HOLD_INVALID_INPUT');
});

test('canonical namespace is derived from the exact merge and inventory is immutable',async()=>{
  const foreign=canonicalRef.slice(0,-64)+'f'.repeat(64);let reads=0;
  assert.equal((await readMergeSlot({mergeSha,canonicalRef:foreign,get:async()=>{reads++;return absent;}})).state,'HOLD_INVALID_INPUT');
  assert.equal(reads,0);
  const result=await probe(absent,inventory([unrelated]));
  assert.ok(Object.isFrozen(result.inventory));assert.ok(Object.isFrozen(result.inventory[0]));
  assert.throws(()=>{result.inventory[0][0]=42;},TypeError);
});


// Historical .601 fixture, projected from the original native REST inventory,
// receipt 48714267951/2 job 149760922874 and Installer 48719433334/1.
// This is an offline GET-boundary fixture, NOT a new native observation.
// The workflow-filtered inventory and Contents envelope are reconstructed
// fixture projections, not verbatim REST responses. No verifier is mocked.
function historical601(){
 const repo={id:1305110795,full_name:'MeteoMartini/MID'};
 const bot={id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'};
 const S='5908efac038c60e16c05269fa7c2ba97e3a1ecf0',E='a4f273073afe73dd12a0e28c589a86f2aea0417a';
 const M='7880a21d6e42f319e20437961e6018dfe327c1b0',P='ed1b13c528b111fa99f16cd906502b1bb9a0b960';
 const C='cfc9a381d234e19b4fd27d3b0cce258a19ef9c3d',H='e81270876c8b6970d1ba352bdbd70a3f6d0ccc63';
 const sourceRunId=48712691710,publisherRunId=48714267951,publisherAttempt=2,runId=48719433334;
 const branch='chatgpt/v0.9.85.601-git-native-production-profile';
 const oldRef='refs/tags/mid-cd-claims/installer-dispatch/601b1f7bf88c3598a3cee9f85ee2c4ccd88521c51a498affc79b34203389d0f2';
 const newRef='refs/tags/mid-cd-claims/installer-dispatch/d2833c5a96f2768913aa16d139232e694be0773a5b1a76ae52470247327e6fb9';
 const legacyScope={kind:'installer-dispatch',pr:1153,version:'0.9.85.600',epochSha:E,baseSha:M,headSha:P,round:0};
 const originalReceipt={schema:'mid.installer-dispatch-receipt.v1',state:'POST_RECEIPT_VALIDATED_READBACK_PENDING',runId,packageSha:P,claimRef:oldRef,claimCommitSha:C,sourceRunId,publisherRunId,publisherAttempt,releaseAuthorized:false};
 const record={schema:'mid.atomic-claim-record.v2',repository:repo.full_name,scope:legacyScope,ref:oldRef,owner:'installer-dispatch:48714267951:2:48712691710',actionAuthorized:false,releaseAuthorized:false};
 const bytes=Buffer.from(JSON.stringify(record,null,2)+'\n');
 assert.equal(bytes.length,609);
 const installPath='.github/workflows/install-mid.yml';
 const common={repository:repo,head_repository:repo,status:'completed',conclusion:'success'};
 const run={...common,id:runId,name:'MID-Release aus ZIP installieren und veröffentlichen',workflow_id:315863138,path:installPath,event:'workflow_dispatch',head_branch:'main',head_sha:P,run_attempt:1,created_at:'2026-12-11T05:16:29Z',run_started_at:'2026-12-11T05:16:29Z',updated_at:'2026-12-11T05:37:44Z',check_suite_id:131704684787,actor:bot,triggering_actor:bot};
 const src={...common,id:sourceRunId,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',head_sha:H,head_branch:branch};
 const pub={...common,id:publisherRunId,workflow_id:358777143,path:'.github/workflows/agent-source-release.yml',event:'workflow_run',head_sha:E,head_branch:'main',run_attempt:publisherAttempt};
 const rules=[
  {id:28565059,name:'MID CD claim creation',target:'tag',source_type:'Repository',source:repo.full_name,enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/tags/mid-cd-claims/**']}},rules:[{type:'creation'}],created_at:'2026-12-02T13:27:21.452+01:00',updated_at:'2026-12-02T13:27:21.672+01:00',bypass_actors:[{actor_id:1144995,actor_type:'Integration',bypass_mode:'always'},{actor_id:5059236,actor_type:'Integration',bypass_mode:'always'},{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]},
  {id:28564924,name:'MID CD claim immutable',target:'tag',source_type:'Repository',source:repo.full_name,enforcement:'active',conditions:{ref_name:{exclude:[],include:['refs/tags/mid-cd-claims/**']}},rules:[{type:'deletion'},{type:'update'}],created_at:'2026-12-02T13:24:57.446+01:00',updated_at:'2026-12-02T13:24:57.500+01:00',bypass_actors:[{actor_id:75040651,actor_type:'User',bypass_mode:'always'}]}
 ];
 const unrelatedRows=[
  [48721167828,345121594,'mid-ruc-preprocess.yml','workflow_dispatch','success'],
  [48720086367,401901748,'release-timing-audit.yml','issue_comment','skipped'],
  [48719551418,401901748,'release-timing-audit.yml','issue_comment','skipped'],
  [48719533005,324311366,'dynamic/dependabot/dependabot-updates','dynamic','success'],
  [48719509993,401901748,'release-timing-audit.yml','issue_comment','skipped'],
  [48719409493,403017707,'mid-ruc-availability-observer.yml','workflow_run','skipped'],
  [48719403693,346022357,'mid-ruc-schedule-watchdog.yml','workflow_run','skipped'],
  [48719403680,401901748,'release-timing-audit.yml','workflow_run','skipped'],
  [48719403694,358777145,'release-self-heal.yml','workflow_run','skipped'],
  [48719403614,402176162,'attested-source-qualification.yml','workflow_run','skipped'],
  [48719395197,315863138,'install-mid.yml','push','skipped']
 ].map(([id,workflow_id,path,event,conclusion])=>({id,workflow_id,path:path.startsWith('dynamic/')?path:'.github/workflows/'+path,event,conclusion,status:'completed',head_sha:P}));
 const rows=[run,...unrelatedRows];
 const jobRows=[
  [149761918269,'Release-ZIP prüfen und immutable Snapshot vorbereiten'],
  [149762101170,'Release-Core, Build, Audit und iOS prüfen'],
  [149762521377,'Installer-Build unabhängig prüfen und signieren'],
  [149762668632,'Release-Heavy · heavy-native-map ·'],
  [149762668657,'Release-Core-Regression · core-3/4'],
  [149762668674,'Release-Core-Regression · core-4/4'],
  [149762668676,'Release-Core-Regression · core-1/4'],
  [149762668682,'Release-Core-Regression · core-2/4'],
  [149762668734,'Release-Heavy · heavy-unified-map · 2/3'],
  [149762668739,'Release-Heavy · heavy-browser-state ·'],
  [149762668813,'Release-Heavy · heavy-mountain-visual ·'],
  [149762668867,'Release-Heavy · heavy-unified-map · 3/3'],
  [149762668985,'Release-Heavy · heavy-unified-map · 1/3'],
  [149768806401,'Vollständig geprüften Release sammeln und committen'],
  [149768947919,'Geprüften MID-Worker sicher automatisch veröffentlichen'],
  [149768949970,'GitHub-Pages-Artefakt parallel vorbereiten','skipped'],
  [149769104089,'Pages-Retry abkühlen · 1'],
  [149769105126,'MID auf GitHub Pages veröffentlichen · Versuch 1','skipped'],
  [149769158363,'MID auf GitHub Pages veröffentlichen · Versuch 2'],
  [149770397005,'Erfolgreichen Pages-/Worker-Release finalisieren'],
  [149770397912,'MID auf GitHub Pages veröffentlichen · Versuch 3','skipped'],
  [149770398103,'Pages-Retry abkühlen · 2','skipped'],
  [149770545676,'SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren']
 ];
 const jobs=jobRows.map(([id,name,conclusion='success'])=>{
  const j={id,name,conclusion,status:'completed',run_id:runId,run_attempt:1,head_sha:P};
  if(/^Release-(Core-Regression|Heavy) · /.test(name)){
   const number=name.startsWith('Release-Core-Regression')?12:11;
   j.steps=['Signierten Installer-Build vor Regressionen unabhängig prüfen','Unveränderliche Consumerquittung übertragen'].map((name,i)=>({name,number:number+i,status:'completed',conclusion:'success'}));
  }
  return j;
 });
 const mp='actions/runs?head_sha='+M+'&per_page=100',pp='actions/runs?head_sha='+P+'&per_page=100';
 const oldPath='git/ref/'+oldRef.slice(5),newPath='git/ref/'+newRef.slice(5);
 const claimPath='contents/.mid/cd-claim.json?ref='+C,ip='actions/runs/'+runId,ap=ip+'/attempts/1',jp=ap+'/jobs?per_page=100';
 const filtered='actions/workflows/315863138/runs?head_sha='+P+'&event=workflow_dispatch&per_page=100';
 const ok=data=>({status:200,data}),ref=(name,sha)=>({ref:name,object:{type:'commit',sha}});
 const responses={
  'branches/main':ok({name:'main',protected:true,commit:{sha:S}}),
  'branches/mid-stable':ok({name:'mid-stable',protected:true,commit:{sha:S}}),
  'releases/latest':ok({id:477722952,published_at:'2026-12-11T05:37:38Z',tag_name:'v0.9.85.601',target_commitish:S,draft:false,prerelease:false}),
  'git/ref/tags/v0.9.85.601':ok(ref('refs/tags/v0.9.85.601',S)),
  ['git/commits/'+S]:ok({sha:S,parents:[{sha:P}]}),
  [mp]:ok({total_count:0,workflow_runs:[]}),
  [pp]:ok({total_count:12,workflow_runs:rows}),
  [ip]:ok(run),[ap]:ok(structuredClone(run)),[jp]:ok({total_count:23,jobs}),
  [newPath]:{status:404,data:{message:'Not Found',status:'404',documentation_url:'https://docs.github.com/rest/git/refs#get-a-reference'}},
  [oldPath]:ok(ref(oldRef,C)),
  ['git/commits/'+C]:ok({sha:C,parents:[{sha:M}],message:'MID CD claim 4879ee48ecd7848b7fad2aa07babffc21e08c54bfd2ccc68ba9214d8b584a04e'}),
  [claimPath]:ok({type:'file',path:'.mid/cd-claim.json',size:609,encoding:'base64',sha:'18f3448fe52417d3d512b72d5774b1eb9365e973',content:bytes.toString('base64')}),
  'pulls/1153':ok({number:1153,state:'closed',merged:true,draft:false,merged_by:bot,merge_commit_sha:M,head:{sha:H,ref:branch,repo},base:{sha:E,ref:'main',repo}}),
  ['actions/runs/'+sourceRunId]:ok(src),
  ['actions/runs/'+publisherRunId]:ok(pub),
  ['commits/'+P]:ok({sha:P,parents:[{sha:M}],author:bot,committer:bot,commit:{message:'Prepare MID agent release from PR #1153'},files:[{filename:'MID-professional-replacement.zip',status:'added'}]}),
  ['git/commits/'+M]:ok({sha:M,parents:[{sha:E}],message:'MID Agent-Release PR #1153'}),
  'actions/workflows/315863138':ok({id:315863138,path:installPath,state:'active'}),
  [filtered]:ok({total_count:1,workflow_runs:[run]})
 };
 const trace=[],counts=new Map();
 const f={S,E,M,P,C,H,oldRef,newRef,oldPath,newPath,claimPath,mp,pp,jp,filtered,run,ok,responses,rules,trace,counts,hook:null};
 f.args={stableSha:S,releaseVersion:'0.9.85.601',legacyScope,sourceRunId,publisherRunId,publisherAttempt,sourceHead:H,branch,claimCommitSha:C,originalReceipt,
  verifyPolicy:async()=>{trace.push('policy');return claimPolicyMatchesSnapshot(...rules);},
  get:async path=>{
   trace.push(path);counts.set(path,(counts.get(path)??0)+1);
   if(!Object.hasOwn(responses,path))throw Error('unexpected fixture GET '+path);
   const response=structuredClone(responses[path]);return f.hook?f.hook(path,response,counts.get(path)):response;
  }
 };
 return f;
}
async function checkBridge(f,state){
 const r=await observeHistoricalClaimBridge(f.args);
 assert.equal(r.state,state);
 assert.equal(r.diagnosticOnly,true);
 for(const key of ['releaseAuthorized','writeAuthorized','replayAuthorized','claimAuthorized','reuseAuthorized','signatureVerified'])assert.equal(r[key],false,key);
 return r;
}
test('real .601-shaped historical bridge observes original dispatch, never authorizes another transport',async()=>{
 const f=historical601();
 const scope=f.args.legacyScope;
 assert.equal(claimIdentity(scope).ref,f.oldRef);
 assert.equal(claimIdentity({...scope,baseSha:f.E,headSha:f.M}).ref,f.newRef);
 assert.notEqual(f.oldRef,f.newRef);
 const r=await checkBridge(f,'HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS');
 assert.equal(r.legacyReceiptMatched,true);
 assert.equal(r.installerRunId,48719433334);
 assert.equal(r.installerAttempt,1);
 assert.equal(r.legacyPackageSha,f.P);
 assert.equal(r.mergeSha,f.M);
 assert.equal(r.legacyClaimRef,f.oldRef);
 assert.equal(r.canonicalClaimRef,f.newRef);
 assert.equal(f.trace[0],'policy');
 assert.ok(f.trace.indexOf(f.newPath)<f.trace.indexOf(f.jp));
 assert.ok(f.trace.indexOf(f.jp)<f.trace.indexOf(f.oldPath));
 assert.equal(f.counts.get(f.newPath),2);
 assert.equal(f.counts.get(f.mp),2);
 assert.equal(f.counts.get(f.oldPath),2);
 assert.equal(f.trace.filter(x=>x==='policy').length,4);
});
test('non-distinct historical scope is rejected before API reads, without simulating SHA256 collisions',async()=>{
 const f=historical601();f.args.legacyScope={...f.args.legacyScope,epochSha:f.S};
 await checkBridge(f,'HOLD_LEGACY_SCOPE');assert.deepEqual(f.trace,[]);
 const sameHead=historical601();sameHead.args.legacyScope={...sameHead.args.legacyScope,headSha:sameHead.M};
 await checkBridge(sameHead,'HOLD_LEGACY_BRIDGE_UNVERIFIED');assert.deepEqual(sameHead.trace,[]);
});
test('historical bridge cannot interpret status-only, forbidden or occupied canonical claims as absent',async()=>{
 for(const [response,state] of [[{status:404},'HOLD_CANONICAL_REF_UNVERIFIED'],[{status:403,data:{message:'Not Found',status:'404'}},'HOLD_CANONICAL_REF_UNVERIFIED'],[{status:200,data:{ref:historical601().newRef,object:{type:'commit',sha:'a'.repeat(40)}}},'HOLD_CANONICAL_SLOT_OCCUPIED']]){
  const f=historical601();f.responses[f.newPath]=response;
  await checkBridge(f,state);assert.equal(f.counts.has(f.oldPath),false);
 }
});
test('historical bridge fails before legacy reads on policy, catalogue or signed-consumer gate failure',async()=>{
 const policy=historical601();policy.rules[0].updated_at='2026-12-02T13:27:22.672+01:00';
 await checkBridge(policy,'HOLD_LEGACY_BRIDGE_UNVERIFIED');assert.deepEqual(policy.trace,['policy']);
 const catalog=historical601();catalog.responses['releases/latest'].data.draft=true;
 await checkBridge(catalog,'HOLD_LEGACY_BRIDGE_UNVERIFIED');assert.equal(catalog.counts.has(catalog.oldPath),false);
 const gate=historical601();gate.responses[gate.jp].data.jobs.find(j=>j.name.startsWith('Release-Core-Regression')).steps[0].conclusion='failure';
 await checkBridge(gate,'HOLD_LEGACY_CLOSURE_UNVERIFIED');assert.equal(gate.counts.has(gate.oldPath),false);
});
test('historical bridge rejects immutable claim-byte or original receipt substitution',async()=>{
 const claim=historical601();claim.responses[claim.claimPath].data.content=Buffer.alloc(609,120).toString('base64');
 await checkBridge(claim,'HOLD_LEGACY_BRIDGE_UNVERIFIED');
 assert.equal(claim.counts.get(claim.claimPath),1);assert.equal(claim.counts.has(claim.filtered),false);
 const receipt=historical601();receipt.args.originalReceipt={...receipt.args.originalReceipt,runId:receipt.run.id+1};
 await checkBridge(receipt,'HOLD_LEGACY_BRIDGE_UNVERIFIED');
});
test('historical bridge refuses contradictory full and workflow-filtered installer inventory',async()=>{
 const f=historical601(),foreign={...f.run,id:f.run.id+1};
 f.args.originalReceipt=null;
 f.responses[f.filtered]=f.ok({total_count:1,workflow_runs:[foreign]});
 f.responses['actions/runs/'+foreign.id]=f.ok(foreign);
 await checkBridge(f,'HOLD_LEGACY_DISPATCH_UNVERIFIED');
});
test('historical bridge rejects a newly occupied native claim, unrelated run drift and incomplete inventory at final fence',async()=>{
 for(const variant of ['occupied','unrelated','incomplete']){
  const f=historical601();
  f.hook=(path,r,count)=>{
   if(count===2&&path===f.newPath&&variant==='occupied')return f.ok({ref:f.newRef,object:{type:'commit',sha:'a'.repeat(40)}});
   if(count===2&&path===f.mp&&variant==='unrelated')return f.ok({total_count:1,workflow_runs:[{id:123,head_sha:f.M,workflow_id:999,path:'.github/workflows/other.yml',event:'push',run_attempt:1,status:'completed',conclusion:'success'}]});
   if(count===2&&path===f.mp&&variant==='incomplete')return f.ok({total_count:1,workflow_runs:[]});
   return r;
  };
  await checkBridge(f,'HOLD_BRIDGE_DRIFT');
 }
});
