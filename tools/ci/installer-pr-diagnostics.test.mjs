import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyMergedInstallerPR,readMergedInstallerPR,createInstallerApi,dispatchReceiptId} from './mid-installer-dispatch.mjs';
const scope={prNumber:1091,merge:'a'.repeat(40),sourceHead:'b'.repeat(40),branch:'codex/example',workflow:'c'.repeat(40)};
const repo={id:1305110795,full_name:'MeteoMartini/MID'};
const good={number:1091,state:'closed',merged:true,draft:false,merged_by:{id:333327823,login:'mid-release-bot-meteomartini[bot]',type:'Bot'},merge_commit_sha:scope.merge,head:{sha:scope.sourceHead,ref:scope.branch,repo:{...repo}},base:{sha:scope.workflow,ref:'main',repo:{...repo}}};
test('exact merged identity accepted',()=>assert.doesNotThrow(()=>verifyMergedInstallerPR(good,scope)));
test('PR detail preserves merge SHA while dispatch preserves its original run receipt',async()=>{
 const calls=[];
 const api=createInstallerApi({GH_TOKEN:'synthetic-noncredential'},async(url,options)=>{
  const version=options.headers['X-GitHub-Api-Version'];calls.push({url,method:options.method,version});
  let data;
  if(url.endsWith('/pulls/1091')){data=structuredClone(good);if(version==='2026-03-10')delete data.merge_commit_sha}
  else{assert.equal(options.method,'POST');assert.equal(version,'2026-03-10');assert.deepEqual(JSON.parse(options.body),{ref:'main',inputs:{expected_package_sha:'d'.repeat(40)}});data={workflow_run_id:123,run_url:'https://api.github.com/repos/MeteoMartini/MID/actions/runs/123',html_url:'https://github.com/MeteoMartini/MID/actions/runs/123'}}
  const response=new Response(JSON.stringify(data),{status:200,headers:{'content-type':'application/json'}});Object.defineProperty(response,'url',{value:url});return response;
 });
 const pr=await api('GET','pulls/1091');verifyMergedInstallerPR(pr.data,scope);
 assert.equal(dispatchReceiptId(await api('POST','actions/workflows/315863138/dispatches',{ref:'main',inputs:{expected_package_sha:'d'.repeat(40)}})),123);
 assert.deepEqual(calls.map(c=>c.version),['2022-11-28','2026-03-10']);
 const missing=structuredClone(good);delete missing.merge_commit_sha;assert.throws(()=>verifyMergedInstallerPR(missing,scope),{message:'MID_INSTALL_DISPATCH_PR_MERGE_SHA'});
});
test('compatibility pin applies only to exact PR detail GETs',async()=>{
 const calls=[];const api=createInstallerApi({GH_TOKEN:'synthetic-noncredential'},async(url,options)=>{calls.push(options.headers['X-GitHub-Api-Version']);const response=new Response('{}',{headers:{'content-type':'application/json'}});Object.defineProperty(response,'url',{value:url});return response});
 for(const [method,path] of [['GET','pulls/1091'],['GET','pulls/1091/reviews'],['GET','pulls'],['GET','pulls/0'],['GET','actions/runs/123'],['GET','contents/package.json?ref='+scope.workflow],['POST','pulls/1091']])await api(method,path);
 assert.deepEqual(calls,['2022-11-28',...Array(6).fill('2026-03-10')]);
});
for(const [field,path,value] of [
['NUMBER',['number'],1092],['STATE',['state'],'open'],['MERGED',['merged'],false],['DRAFT',['draft'],true],
['BOT',['merged_by','id'],1],['MERGE_SHA',['merge_commit_sha'],'sensitive-response-value'],['HEAD_SHA',['head','sha'],'d'.repeat(40)],
['HEAD_BRANCH',['head','ref'],'foreign/x'],['HEAD_REPO',['head','repo','id'],1],['BASE_SHA',['base','sha'],'d'.repeat(40)],
['BASE_BRANCH',['base','ref'],'other'],['BASE_REPO',['base','repo','full_name'],'foreign/repo']]){
test(field+' fails closed with only a predicate name',()=>{let p=structuredClone(good),o=p;for(const k of path.slice(0,-1))o=o[k];o[path.at(-1)]=value;assert.throws(()=>verifyMergedInstallerPR(p,scope),{message:'MID_INSTALL_DISPATCH_PR_'+field});});
}
test('missing response fails closed without dumping data',()=>assert.throws(()=>verifyMergedInstallerPR(null,scope),/^Error: MID_INSTALL_DISPATCH_PR_NUMBER_STATE_MERGED_DRAFT_BOT_MERGE_SHA_HEAD_SHA_HEAD_BRANCH_HEAD_REPO_BASE_SHA_BASE_BRANCH_BASE_REPO$/));

async function observe(rows,{readError,pauseError}={}){
 let reads=0,delays=[];const read=async()=>{reads++;if(readError)throw readError;return structuredClone(rows[Math.min(reads-1,rows.length-1)])};
 const pause=async n=>{delays.push(n);if(pauseError)throw pauseError};
 try{return {result:await readMergedInstallerPR({...scope,read,pause}),reads,delays}}
 catch(error){return {error,reads,delays}}
}
const transitional=()=>({...structuredClone(good),state:'open',merged:false,merged_by:null,merge_commit_sha:'d'.repeat(40)});
test('immediately confirmed merge consumes one read and no wait',async()=>{let r=await observe([good]);assert.deepEqual([r.reads,r.delays],[1,[]]);assert.deepEqual(r.result,good)});
test('only GET reconciles two consistent unconfirmed snapshots then exact merge',async()=>{let r=await observe([transitional(),transitional(),good]);assert.equal(r.error,undefined);assert.equal(r.reads,3);assert.deepEqual(r.delays,[1,2]);assert.deepEqual(r.result,good)});
test('closed but merged-null snapshot can become fully confirmed',async()=>{let p=transitional();p.state='closed';p.merged=null;let r=await observe([p,good]);assert.equal(r.error,undefined);assert.equal(r.reads,2)});
test('persistent unconfirmed state holds after exactly three reads',async()=>{let r=await observe([transitional()]);assert.match(r.error.message,/^MID_INSTALL_DISPATCH_PR_/);assert.equal(r.reads,3)});
for(const [name,mutate] of [
 ['foreign head',p=>p.head.sha='e'.repeat(40)],['foreign base',p=>p.base.sha='e'.repeat(40)],
 ['foreign repository',p=>p.head.repo.id=1],['foreign branch',p=>p.head.ref='foreign/x'],
 ['draft',p=>p.draft=true],['foreign actor',p=>p.merged_by={id:1,login:'other',type:'Bot'}],
 ['invalid state',p=>p.state='archived']]){
 test(name+' holds immediately without probing',async()=>{let p=transitional();mutate(p);let r=await observe([p,good]);assert.ok(r.error);assert.equal(r.reads,1);assert.deepEqual(r.delays,[])});
}
test('confirmed merge with wrong bot or merge SHA is never a transient',async()=>{for(const key of ['merged_by','merge_commit_sha']){let p=structuredClone(good);p[key]=null;let r=await observe([p,good]);assert.ok(r.error);assert.equal(r.reads,1)}});
test('transport or delay failure cannot cause a retry',async()=>{let e=Error('fixture-network');let a=await observe([transitional(),good],{readError:e});assert.equal(a.error,e);assert.equal(a.reads,1);let b=await observe([transitional(),good],{pauseError:e});assert.equal(b.error,e);assert.equal(b.reads,1)});

