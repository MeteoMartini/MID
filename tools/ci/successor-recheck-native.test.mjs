import test from 'node:test';
import './successor-job-log.test.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {selectQualification,verifyNativeHost,collectNativeRecheck,nativeRecheckJson,originalQualificationInventory} from './successor-recheck-native.mjs';
const base='a'.repeat(40),head='b'.repeat(40),merge='c'.repeat(40),repo={id:1305110795,full_name:'MeteoMartini/MID'},path='.github/workflows/release-timing-audit.yml';
const run=(p={})=>({id:42,workflow_id:402176162,path:'.github/workflows/attested-source-qualification.yml',head_sha:base,head_branch:'main',repository:repo,head_repository:repo,run_attempt:1,event:'workflow_run',status:'completed',conclusion:'success',...p});
const inventory=(...runs)=>({total_count:runs.length,workflow_runs:runs});
const deny=['recheckAuthorized','readyAuthorized','writeAuthorized','mergeAuthorized','releaseAuthorized','reuseAuthorized'];
const noAuth=r=>deny.forEach(k=>assert.equal(r[k],false,k));
const claim='refs/tags/mid-cd-claims/v2026.12.25.1/'+createHash('sha256').update(JSON.stringify(['successor-ready',1144,'2026.12.25.1',base,base,head,0])).digest('hex');
const plan=(p={})=>({state:'SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE',qualificationRunId:42,expectedAttempt:1,jobId:43,emptyPassJobId:44,candidate:{pr:1144,headSha:head,baseSha:base,version:'2026.12.25.1',branch:'chatgpt/v2026.12.25.1-test'},claimRef:claim,recheckAuthorized:false,mergeAuthorized:false,releaseAuthorized:false,reuseAuthorized:false,...p});
const inputs=(p={})=>({stableSha:base,version:'0.9.85.597',expectedCandidate:{pr:1144,headSha:head},get:async()=>inventory(run()),readLog:async()=>'',plan:async()=>plan(),pause:async()=>{},...p});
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
test('the first operative transition from promoted .598 to .599 remains exact',async()=>{
 const candidate={...plan().candidate,pr:1145,version:'2026.12.25.2',branch:'chatgpt/v2026.12.25.2-test'};
 const futureClaim='refs/tags/mid-cd-claims/v2026.12.25.2/'+createHash('sha256').update(JSON.stringify(['successor-ready',1145,'2026.12.25.2',base,base,head,0])).digest('hex');
 const request=inputs({version:'2026.12.25.1',expectedCandidate:{pr:1145,headSha:head},plan:async()=>plan({candidate,claimRef:futureClaim})});
 const r=await collectNativeRecheck(request);
 assert.equal(r.state,'SUCCESSOR_EMPTY_PASS_RECHECK_ELIGIBLE');assert.equal(r.claimRef,futureClaim);noAuth(r);
 await assert.rejects(collectNativeRecheck({...request,plan:async()=>plan({candidate,claimRef:claim})}),/MID_NATIVE_RECHECK_/);
 await assert.rejects(collectNativeRecheck({...request,plan:async()=>plan({candidate:{...candidate,version:'2026.12.25.1'},claimRef:futureClaim})}),/MID_NATIVE_RECHECK_/);
});
test('native waiting is bounded and replay/ambiguity never invokes the planner',async()=>{
 let reads=0,waits=0;const never=async()=>{assert.fail('planner must not run')};
 const r=await collectNativeRecheck(inputs({get:async()=>{reads++;return inventory()},pause:async()=>{waits++},plan:never}));assert.equal(reads,6);assert.equal(waits,5);noAuth(r);
 for(const inv of [inventory(run({run_attempt:2})),inventory(run(),run({id:43}))])noAuth(await collectNativeRecheck(inputs({get:async()=>inv,plan:never})));
});
test('the existing planner remains mandatory: failed or altered plan never becomes evidence',async()=>{
 await assert.rejects(collectNativeRecheck(inputs({plan:async()=>{throw Error('MID_SUCCESSOR_RECHECK_NOT_EMPTY')}})),/RECHECK_NOT_EMPTY/);
 for(const patch of [{jobId:44},{expectedAttempt:2},{qualificationRunId:43},{claimRef:claim+'0'},{releaseAuthorized:true},{writeAuthorized:true},{readyAuthorized:true},{candidate:{...plan().candidate,branch:'chatgpt/v2026x12x25x1-test'}},{candidate:{...plan().candidate,headSha:merge}},{candidate:{...plan().candidate,version:'2026.12.25.2'}}])await assert.rejects(collectNativeRecheck(inputs({plan:async()=>plan(patch)})),/MID_NATIVE_RECHECK_/);
 await assert.rejects(collectNativeRecheck(inputs({expectedCandidate:{pr:1141,headSha:head}})),/EVENT_CANDIDATE_DRIFT/);
});
const bytes=Buffer.from('trusted Stable workflow\n'),hash=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const file={type:'file',path,encoding:'base64',sha:hash,size:bytes.length,content:bytes.toString('base64')};
const owner={id:75040651,login:'MeteoMartini'};
const pr={number:1144,state:'open',draft:true,head:{sha:head,ref:'chatgpt/v2026.12.25.1-test',repo},base:{ref:'main',sha:base,repo},labels:[{name:'mid-cd-successor'}]};
const comment={id:57,body:'MID_NATIVE_SUCCESSOR_RECHECK '+head,user:owner,author_association:'OWNER',created_at:'2026-12-09T22:00:00Z',updated_at:'2026-12-09T22:00:00Z',issue_url:'https://api.github.com/repos/'+repo.full_name+'/issues/1144'};
const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repo.full_name,GITHUB_REPOSITORY_ID:String(repo.id),GITHUB_EVENT_NAME:'issue_comment',GITHUB_ACTOR:owner.login,GITHUB_ACTOR_ID:String(owner.id),GITHUB_SHA:base,GITHUB_WORKFLOW_SHA:base,GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_WORKFLOW_REF:repo.full_name+'/'+path+'@refs/heads/main',GITHUB_RUN_ID:'50',GITHUB_RUN_ATTEMPT:'1'};
const event={repository:repo,action:'created',sender:owner,comment,issue:{number:1144,state:'open',pull_request:{url:'https://api.github.com/repos/'+repo.full_name+'/pulls/1144'},labels:pr.labels}};
const contentsRef=ref=>'contents/'+path+'?ref='+ref;
const get=async p=>{
 if(p==='branches/main'||p==='branches/mid-stable')return {name:p.split('/')[1],protected:true,commit:{sha:base}};
 if(p==='issues/comments/57')return comment;
 if(p==='pulls/1144')return pr;
 if(p===contentsRef(base)||p===contentsRef(head))return file;
 assert.fail('Unexpected GET '+p);
};
const host=(p={})=>({env,event,stableSha:base,workflowBytes:bytes,get,...p});
test('owner comment is bound to the exact protected workflow and enrolled live candidate',async()=>{
 const calls=[];
 const read=async p=>{calls.push(p);return get(p)};
 assert.deepEqual(await verifyNativeHost(host({get:read})),{candidate:{pr:1144,headSha:head},workflowBlob:hash});
 // Stable and GITHUB_WORKFLOW_SHA are required to be identical; their GET is deduplicated.
 assert.deepEqual(calls.filter(p=>p.startsWith('contents/')),[contentsRef(base),contentsRef(head)]);
 for(const bad of [{...event,action:'edited'},{...event,sender:{...owner,id:9}},{...event,comment:{...comment,user:{...owner,id:9}}},{...event,comment:{...comment,author_association:'MEMBER'}},{...event,comment:{...comment,body:'MID_NATIVE_SUCCESSOR_RECHECK '+head+'\n'}},{...event,comment:{...comment,body:'MID_NATIVE_SUCCESSOR_RECHECK garbage'}},{...event,comment:{...comment,body:'MID_NATIVE_SUCCESSOR_RECHECK '+head.toUpperCase()}},{...event,comment:{...comment,body:'other'}},{...event,issue:{...event.issue,pull_request:null}},{...event,issue:{...event.issue,state:'closed'}}])await assert.rejects(verifyNativeHost(host({event:bad})),/COMMENT_EVENT/);
 for(const bad of [{...comment,body:'MID_NATIVE_SUCCESSOR_RECHECK '+merge},{...comment,issue_url:comment.issue_url+'1'},{...comment,updated_at:'2026-12-09T22:01:00Z'},{...comment,user:{...owner,id:9}}])await assert.rejects(verifyNativeHost(host({get:async p=>p==='issues/comments/57'?bad:get(p)})),/COMMENT_READBACK/);
 for(const bad of [{...pr,draft:false},{...pr,state:'closed'},{...pr,head:{...pr.head,repo:{...repo,id:9}}},{...pr,head:{...pr.head,sha:merge}},{...pr,base:{...pr.base,sha:merge}},{...pr,labels:[]},{...pr,labels:[{name:'mid-cd-successor'},{name:'mid-cd-successor'}]},{...pr,head:{...pr.head,ref:'foreign-branch'}}])await assert.rejects(verifyNativeHost(host({get:async p=>p==='pulls/1144'?bad:get(p)})),/PR_EVENT/);
});
test('PR-supplied workflow, unpublished Main and wrong actor cannot reach the planner',async()=>{
 for(const bad of [{...env,GITHUB_SHA:merge},{...env,GITHUB_WORKFLOW_SHA:merge},{...env,GITHUB_REF:'refs/pull/1144/merge'},{...env,GITHUB_REF_PROTECTED:'false'}])await assert.rejects(verifyNativeHost(host({env:bad})),/PROTECTED_BASE/);
 await assert.rejects(verifyNativeHost(host({env:{...env,GITHUB_WORKFLOW_REF:repo.full_name+'/'+path+'@refs/heads/foreign'}})),/WORKFLOW_REF/);
 await assert.rejects(verifyNativeHost(host({env:{...env,GITHUB_EVENT_NAME:'pull_request'}})),/EVENT/);
 await assert.rejects(verifyNativeHost(host({env:{...env,GITHUB_ACTOR_ID:'9'}})),/COMMENT_EVENT/);
});
test('the independently verified workflow content cannot be altered or normalized without its envelope',async()=>{
 for(const ref of [base,head]){
  for(const bad of [{...file,sha:head},{...file,content:Buffer.from('untrusted').toString('base64')},{...file,size:file.size+1},{content:bytes.toString()},null]){
   await assert.rejects(verifyNativeHost(host({get:async p=>p===contentsRef(ref)?bad:get(p)})),/WORKFLOW_BLOB/);
  }
  await assert.rejects(verifyNativeHost(host({get:async p=>p===contentsRef(ref)?get(contentsRef(merge)):get(p)})),/Unexpected GET/);
 }
 await assert.rejects(verifyNativeHost(host({get:async p=>p==='branches/main'?{name:'main',protected:true,commit:{sha:head}}:get(p)})),/REF_DRIFT/);
});
test('manual audit mode is explicit, protected main only, and still read-only',async()=>{
 const manual={...env,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_SHA:base,GITHUB_WORKFLOW_SHA:base,GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_WORKFLOW_REF:repo.full_name+'/'+path+'@refs/heads/main'};
 const e={repository:repo,inputs:{successor_recheck:'true'}};
 const calls=[];
 assert.deepEqual(await verifyNativeHost(host({env:manual,event:e,get:async p=>{calls.push(p);return get(p)}})),{candidate:null,workflowBlob:hash});
 assert.deepEqual(calls.filter(p=>p.startsWith('contents/')),[contentsRef(base)]);
 await assert.rejects(verifyNativeHost(host({env:{...manual,GITHUB_REF_PROTECTED:'false'},event:e})),/PROTECTED_BASE/);
 await assert.rejects(verifyNativeHost(host({env:manual,event:{...e,inputs:{successor_recheck:'false'}}})),/DISPATCH/);
});
// Conservative text guard: reject broad write-all and any scalar write grant,
// including quoted scalars and flow mappings. The existing exact lane contract remains mandatory.
const forbiddenWorkflowPermissions=/\bwrite-all\b|(?:^|[\s{,])["']?[A-Za-z][\w-]*["']?\s*:\s*["']?write["']?(?=\s|[,}#]|$)/m;
test('workflow permissions guard rejects broad and explicit write grants',()=>{
 for(const bad of ['permissions: write-all',"permissions: 'write-all'",'permissions: "write-all"','permissions: { contents: write }','permissions:\n  deployments: write','permissions:\n  checks: "write"'])assert.match(bad,forbiddenWorkflowPermissions);
 for(const good of ['permissions: read-all','permissions: {}','permissions:\n  contents: read\n  pull-requests: read'])assert.doesNotMatch(good,forbiddenWorkflowPermissions);
});
test('native observer is mirrored, triggered only by the explicit lane, and has no mutation capabilities',async()=>{
 const {readFile}=await import('node:fs/promises');
 const read=p=>readFile(new URL('../../'+p,import.meta.url),'utf8');
 const w=await read(path);assert.equal(w,await read('ci/github/workflows/release-timing-audit.yml'));
 assert.match(w,/issue_comment:\n    types: \[created\]/);
 assert.doesNotMatch(w,/pull_request(?:_target)?:|secrets\.|(?:actions|contents|pull-requests|issues|id-token|attestations): write/);
 assert.doesNotMatch(w,forbiddenWorkflowPermissions);
 const lane=w.slice(w.indexOf('\n  successor_recheck:'));
 assert.match(lane,/permissions:\n      actions: read\n      contents: read\n      pull-requests: read/);
 for(const term of ["contains(github.event.issue.labels.*.name, 'mid-cd-successor')",'test "$GITHUB_WORKFLOW_SHA" = "$sha"','MID_NATIVE_RECHECK_HOST_NOT_PUBLISHED','ref: ${{ steps.recheck_base.outputs.sha }}','persist-credentials: false','node tools/ci/successor-recheck-native.mjs','recheckAuthorized==false','releaseAuthorized==false'])assert.ok(lane.includes(term),term);
 assert.doesNotMatch(lane,/gh api --method (POST|PATCH|PUT|DELETE)|gh (pr|run|workflow) |git push/);
});

test('every issue comment has a run-specific group before exact host validation',async()=>{
 const {readFile}=await import('node:fs/promises');
 const w=await readFile(new URL('../../'+path,import.meta.url),'utf8');
 const compact=s=>s.replace(/\s+/g,' ').trim();
 const job=w.match(/  successor_recheck:\n    if: >-\n([\s\S]*?)\n    name:/);
 const group=w.match(/\nconcurrency:\n  group: >-\n([\s\S]*?)\n  cancel-in-progress: false\n/);
 assert.ok(job&&group,'existing observation group and admission required');
 assert.match(job[1],/startsWith\(github.event.comment.body, 'MID_NATIVE_SUCCESSOR_RECHECK '\)/);
 assert.equal(compact(group[1]),"${{ github.event_name == 'issue_comment' && format('mid-successor-comment-{0}', github.run_id) || (github.repository == 'MeteoMartini/MID' && github.ref == 'refs/heads/main' && github.ref_protected == true && github.event_name == 'workflow_dispatch' && inputs.successor_recheck == true) && 'mid-successor-recheck-observation' || inputs.successor_recheck == true && format('mid-release-timing-ignored-{0}', github.run_id) || 'mid-release-timing-audit' }}");
 // Deterministic model of the exact workflow expression, not a hosted event test.
 // The prefilter cannot validate a full SHA; no comment shares any pending group.
 const event={repository:'MeteoMartini/MID',name:'issue_comment',action:'created',ref:'refs/heads/main',protected:true,actor:'MeteoMartini',actorId:'75040651',senderId:75040651,userId:75040651,association:'OWNER',pr:true,state:'open',labels:['mid-cd-successor'],body:'MID_NATIVE_SUCCESSOR_RECHECK '+head,id:1};
 const manual={repository:event.repository,name:'workflow_dispatch',ref:'refs/heads/main',protected:true,recheck:true,id:2};
 const admitManual=e=>e.repository===event.repository&&e.ref==='refs/heads/main'&&e.protected===true&&e.name==='workflow_dispatch'&&e.recheck===true;
 const key=e=>e.name==='issue_comment'?'mid-successor-comment-'+e.id:admitManual(e)?'mid-successor-recheck-observation':e.recheck===true?'mid-release-timing-ignored-'+e.id:'mid-release-timing-audit';
 const commentKey=key(event),manualKey=key(manual);
 assert.equal(commentKey,'mid-successor-comment-1');
 assert.equal(manualKey,'mid-successor-recheck-observation');
 assert.notEqual(key({...event,id:3}),commentKey);
 assert.notEqual(commentKey,manualKey);
 const invalid=[{...event,labels:[]},{...event,pr:false},{...event,state:'closed'},{...event,actor:'foreign'},{...event,actorId:'9'},{...event,senderId:9},{...event,userId:9},{...event,association:'MEMBER'},{...event,body:'ordinary comment'},{...event,body:'MID_NATIVE_SUCCESSOR_RECHECK garbage'},{...event,body:'MID_NATIVE_SUCCESSOR_RECHECK '+head+'\n'},{...event,body:'MID_NATIVE_SUCCESSOR_RECHECK '+head.toUpperCase()},{...event,body:'MID_NATIVE_SUCCESSOR_RECHECK '+merge},{...event,ref:'refs/heads/other'},{...event,repository:'foreign/repo'},{...event,action:'edited'},{...manual,ref:'refs/heads/other'},{...manual,protected:false},{...manual,repository:'foreign/repo'}];
 const keys=invalid.map((e,i)=>key({...e,id:10+i}));
 assert.ok(keys.every(k=>k!==commentKey&&k!==manualKey&&k!=='mid-release-timing-audit'));
 assert.equal(new Set(keys).size,invalid.length);
 assert.ok(keys.slice(0,16).every(k=>k.startsWith('mid-successor-comment-')));
 assert.ok(keys.slice(16).every(k=>k.startsWith('mid-release-timing-ignored-')));
 assert.equal(key({...manual,recheck:false}),'mid-release-timing-audit');
 assert.equal(key({name:'workflow_run',id:99}),'mid-release-timing-audit');
});

test('native JSON reads expose fixed diagnostic classes without payload or endpoint leakage',()=>{
 for(const [path,lane] of [['contents/a','CONTENTS'],['actions/runs','ACTIONS'],['branches/main','REFS'],['pulls/1','PULLS'],['git/ref/x','GIT'],['issues/comments/1','COMMENT'],['anything','OTHER']]){
  const calls=[];
  assert.deepEqual(nativeRecheckJson(path,(cmd,args,opts)=>{calls.push({cmd,args,opts});return '{"ok":true}'}),{ok:true});
  assert.equal(calls.length,1);assert.equal(calls[0].cmd,'gh');assert.deepEqual(calls[0].args,['api','--method','GET','repos/MeteoMartini/MID/'+path]);
  for(const [code,kind] of [['ETIMEDOUT','TIMEOUT'],['ENOBUFS','SIZE'],['EACCES','TRANSPORT']]){
   let n=0;assert.throws(()=>nativeRecheckJson(path,()=>{n++;throw Object.assign(Error('private'),{code,stderr:'private'})}),new RegExp('^Error: MID_NATIVE_RECHECK_'+lane+'_'+kind+'$'));assert.equal(n,1);
  }
  assert.throws(()=>nativeRecheckJson(path,()=>'{private'),new RegExp('^Error: MID_NATIVE_RECHECK_'+lane+'_JSON$'));
  assert.throws(()=>nativeRecheckJson(path,()=>{throw Object.assign(Error('private'),{stderr:'gh: Not Found (HTTP 404)',stdout:'{"status":"404","message":"Not Found"}'})}),e=>e.status===404&&e.message==='MID_NATIVE_RECHECK_'+lane+'_HTTP404');
 }
});

test('partial 404, permission failures and malformed API bytes are never absence',()=>{
 for(const e of [{status:404},{stderr:'(HTTP 404)'},{stdout:'{"status":"404","message":"Not Found"}'},{stderr:'(HTTP 404)',stdout:'invalid'},{stderr:'(HTTP 403)',stdout:'{"status":"404","message":"Not Found"}'}])assert.throws(()=>nativeRecheckJson('contents/x',()=>{throw e}),x=>x.status!==404&&x.message==='MID_NATIVE_RECHECK_CONTENTS_TRANSPORT');
});

test('original qualification discovery excludes noisy unrelated Actions runs at the API boundary',async()=>{
 let calls=[];const get=async path=>{calls.push(path);return inventory(run())};
 const result=await originalQualificationInventory(get,base);
 assert.equal(selectQualification(result,base).qualificationRunId,42);
 assert.deepEqual(calls,['actions/workflows/402176162/runs?head_sha='+base+'&event=workflow_run&per_page=100']);
 for(const row of [run({workflow_id:1}),run({path:'other.yml'}),run({event:'workflow_dispatch'}),run({event:'issue_comment'})])await assert.rejects(originalQualificationInventory(async()=>inventory(row),base),/ORIGINAL_SCOPE/);
});
test('scoped query preserves complete inventory, duplicate original and foreign-run protection',async()=>{
 for(const inv of [{...inventory(run()),total_count:100}, {...inventory(run()),total_count:2},inventory(run(),run()),inventory(run({head_sha:head}))])await assert.rejects(collectNativeRecheck(inputs({get:async()=>inv})),/MID_NATIVE_RECHECK_/);
 const duplicate=await collectNativeRecheck(inputs({get:async()=>inventory(run(),run({id:43}))}));
 assert.equal(duplicate.reason,'AMBIGUOUS_ORIGINAL');noAuth(duplicate);
});
