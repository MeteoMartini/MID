import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {selectQualification,verifyNativeHost,collectNativeRecheck} from './successor-recheck-native.mjs';
const base='a'.repeat(40),head='b'.repeat(40),merge='c'.repeat(40),repo={id:1305110795,full_name:'MeteoMartini/MID'},path='.github/workflows/release-timing-audit.yml';
const run=(p={})=>({id:42,workflow_id:402176162,path:'.github/workflows/attested-source-qualification.yml',head_sha:base,head_branch:'main',repository:repo,head_repository:repo,run_attempt:1,event:'workflow_run',status:'completed',conclusion:'success',...p});
const inventory=(...runs)=>({total_count:runs.length,workflow_runs:runs});
const deny=['recheckAuthorized','readyAuthorized','writeAuthorized','mergeAuthorized','releaseAuthorized','reuseAuthorized'];
const noAuth=r=>deny.forEach(k=>assert.equal(r[k],false,k));
const claim='refs/tags/mid-cd-claims/v0.9.85.597/'+createHash('sha256').update(JSON.stringify(['successor-ready',1140,'0.9.85.597',base,base,head,0])).digest('hex');
const plan=(p={})=>({state:'SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE',qualificationRunId:42,expectedAttempt:1,jobId:43,emptyPassJobId:44,candidate:{pr:1140,headSha:head,baseSha:base,version:'0.9.85.597',branch:'chatgpt/v0.9.85.597-test'},claimRef:claim,recheckAuthorized:false,mergeAuthorized:false,releaseAuthorized:false,reuseAuthorized:false,...p});
const inputs=(p={})=>({stableSha:base,version:'0.9.85.596',expectedCandidate:{pr:1140,headSha:head},get:async()=>inventory(run()),readLog:async()=>'',plan:async()=>plan(),pause:async()=>{},...p});
test('native discovery uniquely selects attempt 1, ignoring authentic skipped and manual qualifications',()=>{
 const r=selectQualification(inventory(run(),run({id:43,conclusion:'skipped'}),run({id:44,event:'workflow_dispatch'})),base);
 assert.equal(r.qualificationRunId,42);noAuth(r);
});
test('native discovery cannot replay or pick an ambiguous, failed, or unfinished qualification',()=>{
 for(const [inv,reason] of [[inventory(run({run_attempt:2})),'ALREADY_RECHECKED'],[inventory(run(),run({id:43})),'AMBIGUOUS_ORIGINAL'],[inventory(run({conclusion:'failure'})),'ORIGINAL_NOT_SUCCESSFUL'],[inventory(run({status:'in_progress',conclusion:null})),'ORIGINAL_NOT_TERMINAL'],[inventory(),'ORIGINAL_NOT_TERMINAL']]){
  const r=selectQualification(inv,base);assert.equal(r.reason,reason);noAuth(r);
 }
});
test('native discovery rejects incomplete, duplicate, foreign or mismatched identities',()=>{
 for(const inv of [{...inventory(run()),total_count:2},inventory(run(),run()),inventory(run({head_sha:head})),inventory(run({head_repository:{...repo,id:9}})),inventory(run({path:'wrong'})),inventory(run({event:'push'}))])assert.throws(()=>selectQualification(inv,base),/MID_NATIVE_RECHECK_/);
});
test('late enrollment waits only for bounded original terminal readback, then invokes exact planner once',async()=>{
 let reads=0,waits=0,plans=0;
 const r=await collectNativeRecheck(inputs({get:async()=>inventory(run(++reads<3?{status:'in_progress',conclusion:null}:{})),pause:async()=>{waits++},plan:async x=>{plans++;assert.equal(x.qualificationRunId,42);return plan()}}));
 assert.equal(reads,3);assert.equal(waits,2);assert.equal(plans,1);assert.equal(r.state,'SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE');noAuth(r);
});
test('native waiting is bounded and replay/ambiguity never invokes the planner',async()=>{
 let reads=0,waits=0;const never=async()=>{assert.fail('planner must not run')};
 const r=await collectNativeRecheck(inputs({get:async()=>{reads++;return inventory()},pause:async()=>{waits++},plan:never}));assert.equal(reads,6);assert.equal(waits,5);noAuth(r);
 for(const inv of [inventory(run({run_attempt:2})),inventory(run(),run({id:43}))])noAuth(await collectNativeRecheck(inputs({get:async()=>inv,plan:never})));
});
test('the existing planner remains mandatory: failed or altered plan never becomes evidence',async()=>{
 await assert.rejects(collectNativeRecheck(inputs({plan:async()=>{throw Error('MID_SUCCESSOR_RECHECK_NOT_EMPTY')}})),/RECHECK_NOT_EMPTY/);
 for(const patch of [{jobId:44},{expectedAttempt:2},{qualificationRunId:43},{claimRef:claim+'0'},{releaseAuthorized:true},{writeAuthorized:true},{readyAuthorized:true},{candidate:{...plan().candidate,branch:'chatgpt/v0x9x85x597-test'}},{candidate:{...plan().candidate,headSha:merge}},{candidate:{...plan().candidate,version:'0.9.85.598'}}])await assert.rejects(collectNativeRecheck(inputs({plan:async()=>plan(patch)})),/MID_NATIVE_RECHECK_/);
 await assert.rejects(collectNativeRecheck(inputs({expectedCandidate:{pr:1141,headSha:head}})),/EVENT_CANDIDATE_DRIFT/);
});
const bytes=Buffer.from('trusted Stable workflow\n'),hash=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const file={type:'file',path,encoding:'base64',sha:hash,size:bytes.length,content:bytes.toString('base64')};
const owner={id:75040651,login:'MeteoMartini'};
const pr={number:1140,state:'open',draft:true,head:{sha:head,ref:'chatgpt/v0.9.85.597-test',repo},base:{ref:'main',sha:base,repo},labels:[{name:'mid-cd-successor'}]};
const comment={id:57,body:'MID_NATIVE_SUCCESSOR_RECHECK '+head,user:owner,author_association:'OWNER',created_at:'2026-12-09T22:00:00Z',updated_at:'2026-12-09T22:00:00Z',issue_url:'https://api.github.com/repos/'+repo.full_name+'/issues/1140'};
const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repo.full_name,GITHUB_REPOSITORY_ID:String(repo.id),GITHUB_EVENT_NAME:'issue_comment',GITHUB_ACTOR:owner.login,GITHUB_ACTOR_ID:String(owner.id),GITHUB_SHA:base,GITHUB_WORKFLOW_SHA:base,GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_WORKFLOW_REF:repo.full_name+'/'+path+'@refs/heads/main',GITHUB_RUN_ID:'50',GITHUB_RUN_ATTEMPT:'1'};
const event={repository:repo,action:'created',sender:owner,comment,issue:{number:1140,state:'open',pull_request:{url:'https://api.github.com/repos/'+repo.full_name+'/pulls/1140'},labels:pr.labels}};
const get=async p=>p.startsWith('branches/')?{name:p.split('/')[1],protected:true,commit:{sha:base}}:p==='issues/comments/57'?comment:p==='pulls/1140'?pr:file;
const host=(p={})=>({env,event,stableSha:base,workflowBytes:bytes,get,...p});
test('owner comment is bound to the exact protected workflow and enrolled live candidate',async()=>{
 assert.deepEqual(await verifyNativeHost(host()),{candidate:{pr:1140,headSha:head},workflowBlob:hash});
 for(const bad of [{...event,action:'edited'},{...event,sender:{...owner,id:9}},{...event,comment:{...comment,user:{...owner,id:9}}},{...event,comment:{...comment,author_association:'MEMBER'}},{...event,comment:{...comment,body:'MID_NATIVE_SUCCESSOR_RECHECK '+head+'\n'}},{...event,comment:{...comment,body:'other'}},{...event,issue:{...event.issue,pull_request:null}},{...event,issue:{...event.issue,state:'closed'}}])await assert.rejects(verifyNativeHost(host({event:bad})),/COMMENT_EVENT/);
 for(const bad of [{...comment,body:'MID_NATIVE_SUCCESSOR_RECHECK '+merge},{...comment,issue_url:comment.issue_url+'1'},{...comment,updated_at:'2026-12-09T22:01:00Z'},{...comment,user:{...owner,id:9}}])await assert.rejects(verifyNativeHost(host({get:async p=>p==='issues/comments/57'?bad:get(p)})),/COMMENT_READBACK/);
 for(const bad of [{...pr,draft:false},{...pr,state:'closed'},{...pr,head:{...pr.head,repo:{...repo,id:9}}},{...pr,head:{...pr.head,sha:merge}},{...pr,base:{...pr.base,sha:merge}},{...pr,labels:[]},{...pr,labels:[{name:'mid-cd-successor'},{name:'mid-cd-successor'}]},{...pr,head:{...pr.head,ref:'foreign-branch'}}])await assert.rejects(verifyNativeHost(host({get:async p=>p==='pulls/1140'?bad:get(p)})),/PR_EVENT/);
});
test('PR-supplied workflow, unpublished Main and wrong actor cannot reach the planner',async()=>{
 for(const bad of [{...env,GITHUB_SHA:merge},{...env,GITHUB_WORKFLOW_SHA:merge},{...env,GITHUB_REF:'refs/pull/1140/merge'},{...env,GITHUB_REF_PROTECTED:'false'}])await assert.rejects(verifyNativeHost(host({env:bad})),/PROTECTED_BASE/);
 await assert.rejects(verifyNativeHost(host({env:{...env,GITHUB_WORKFLOW_REF:repo.full_name+'/'+path+'@refs/heads/foreign'}})),/WORKFLOW_REF/);
 await assert.rejects(verifyNativeHost(host({env:{...env,GITHUB_EVENT_NAME:'pull_request'}})),/EVENT/);
 await assert.rejects(verifyNativeHost(host({env:{...env,GITHUB_ACTOR_ID:'9'}})),/COMMENT_EVENT/);
});
test('the independently verified workflow content cannot be altered or normalized without its envelope',async()=>{
 for(const bad of [{...file,sha:head},{...file,content:Buffer.from('untrusted').toString('base64')},{...file,size:file.size+1},{content:bytes.toString()}])await assert.rejects(verifyNativeHost(host({get:async p=>p.startsWith('contents/')?bad:get(p)})),/WORKFLOW_BLOB/);
 await assert.rejects(verifyNativeHost(host({get:async p=>p==='branches/main'?{name:'main',protected:true,commit:{sha:head}}:get(p)})),/REF_DRIFT/);
});
test('manual audit mode is explicit, protected main only, and still read-only',async()=>{
 const manual={...env,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_SHA:base,GITHUB_WORKFLOW_SHA:base,GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_WORKFLOW_REF:repo.full_name+'/'+path+'@refs/heads/main'};
 const e={repository:repo,inputs:{successor_recheck:'true'}};
 assert.deepEqual(await verifyNativeHost(host({env:manual,event:e})),{candidate:null,workflowBlob:hash});
 await assert.rejects(verifyNativeHost(host({env:{...manual,GITHUB_REF_PROTECTED:'false'},event:e})),/PROTECTED_BASE/);
 await assert.rejects(verifyNativeHost(host({env:manual,event:{...e,inputs:{successor_recheck:'false'}}})),/DISPATCH/);
});
test('native observer is mirrored, triggered only by the explicit lane, and has no mutation capabilities',async()=>{
 const {readFile}=await import('node:fs/promises');
 const read=p=>readFile(new URL('../../'+p,import.meta.url),'utf8');
 const w=await read(path);assert.equal(w,await read('ci/github/workflows/release-timing-audit.yml'));
 assert.match(w,/issue_comment:\n    types: \[created\]/);
 assert.doesNotMatch(w,/pull_request(?:_target)?:|secrets\.|(?:actions|contents|pull-requests|issues|id-token|attestations): write/);
 const lane=w.slice(w.indexOf('\n  successor_recheck:'));
 assert.match(lane,/permissions:\n      actions: read\n      contents: read\n      pull-requests: read/);
 for(const term of ["contains(github.event.issue.labels.*.name, 'mid-cd-successor')",'test "$GITHUB_WORKFLOW_SHA" = "$sha"','MID_NATIVE_RECHECK_HOST_NOT_PUBLISHED','ref: ${{ steps.recheck_base.outputs.sha }}','persist-credentials: false','node tools/ci/successor-recheck-native.mjs','recheckAuthorized==false','releaseAuthorized==false'])assert.ok(lane.includes(term),term);
 assert.doesNotMatch(lane,/gh api --method (POST|PATCH|PUT|DELETE)|gh (pr|run|workflow) |git push/);
});

test('unrelated comments and invalid recheck requests cannot replace a pending valid recheck',async()=>{
 const {readFile}=await import('node:fs/promises');
 const w=await readFile(new URL('../../'+path,import.meta.url),'utf8');
 const compact=s=>s.replace(/\s+/g,' ').trim();
 const job=w.match(/  successor_recheck:\n    if: >-\n([\s\S]*?)\n    name:/);
 const group=w.match(/\nconcurrency:\n  group: >-\n([\s\S]*?)\n  cancel-in-progress: false\n/);
 assert.ok(job&&group,'existing observation group and admission required');
 const predicate=compact(job[1]);
 assert.equal(compact(group[1]),'${{ ('+predicate+" ) && 'mid-successor-recheck-observation' || (github.event_name == 'issue_comment' || inputs.successor_recheck == true) && format('mid-release-timing-ignored-{0}', github.run_id) || 'mid-release-timing-audit' }}");
 // Deterministic model of the exact source expression; not a hosted event test.
 const event={repository:'MeteoMartini/MID',name:'issue_comment',action:'created',ref:'refs/heads/main',protected:true,actor:'MeteoMartini',actorId:'75040651',senderId:75040651,userId:75040651,association:'OWNER',pr:true,state:'open',labels:['mid-cd-successor'],body:'MID_NATIVE_SUCCESSOR_RECHECK '+head,id:1};
 const manual={repository:event.repository,name:'workflow_dispatch',ref:'refs/heads/main',protected:true,recheck:true,id:2};
 const admit=e=>e.repository===event.repository&&e.ref==='refs/heads/main'&&e.protected===true&&((e.name==='workflow_dispatch'&&e.recheck===true)||(e.name==='issue_comment'&&e.action==='created'&&e.actor===event.actor&&e.actorId===event.actorId&&e.senderId===event.senderId&&e.userId===event.userId&&e.association==='OWNER'&&e.pr===true&&e.state==='open'&&e.labels.includes('mid-cd-successor')&&e.body.startsWith('MID_NATIVE_SUCCESSOR_RECHECK ')));
 const key=e=>admit(e)?'mid-successor-recheck-observation':(e.name==='issue_comment'||e.recheck===true)?'mid-release-timing-ignored-'+e.id:'mid-release-timing-audit';
 const recheck=key(event);
 assert.equal(recheck,'mid-successor-recheck-observation');
 assert.equal(key(manual),recheck);
 const invalid=[{...event,labels:[]},{...event,pr:false},{...event,state:'closed'},{...event,actor:'foreign'},{...event,actorId:'9'},{...event,senderId:9},{...event,userId:9},{...event,association:'MEMBER'},{...event,body:'ordinary comment'},{...event,ref:'refs/heads/other'},{...event,repository:'foreign/repo'},{...event,action:'edited'},{...manual,ref:'refs/heads/other'},{...manual,protected:false},{...manual,repository:'foreign/repo'}];
 const keys=invalid.map((e,i)=>key({...e,id:10+i}));
 assert.ok(keys.every(k=>k.startsWith('mid-release-timing-ignored-')&&k!==recheck));
 assert.equal(new Set(keys).size,invalid.length);
 assert.equal(key({...manual,recheck:false}),'mid-release-timing-audit');
 assert.equal(key({name:'workflow_run',id:99}),'mid-release-timing-audit');
});
