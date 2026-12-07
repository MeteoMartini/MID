import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {createExecutionObserver} from './regression-execution-observation.mjs';
const name='test-a.mjs',other='test-b.mjs',content='export {};\n';
const context={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_REPOSITORY_ID:'1305110795',GITHUB_RUN_ID:'123',GITHUB_RUN_ATTEMPT:'2',GITHUB_SHA:'a'.repeat(40),GITHUB_WORKFLOW_SHA:'b'.repeat(40),GITHUB_EVENT_NAME:'pull_request',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/chatgpt-pr-gate.yml@refs/pull/42/merge',GITHUB_JOB:'core_regressions'};
const run=(name,status=0)=>({name,status,signal:null});
async function fixture(fn){
 const root=await mkdtemp(path.join(tmpdir(),'mid-execution-observation-'));
 try{
  const git=(...args)=>execFileSync('git',args,{cwd:root,stdio:'pipe'}).toString().trim();
  git('init','-q');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');await mkdir(path.join(root,'scripts'));for(const n of [name,other])await writeFile(path.join(root,'scripts',n),content);git('add','.');git('commit','-qm','fixture');
  const opts={root,tests:[name,other],plan:{parallel:[name],serial:[other]},shard:'core-1/4',env:context};
  await fn(opts,git);
 }finally{await rm(root,{recursive:true,force:true});}
}
test('observes exact bytes and actual child results, not numeric API job ID or authority',()=>fixture(async(o,git)=>{
 const x=createExecutionObserver(o);let calls=0;
 await x.run(name,async n=>{calls++;return run(n);});await x.run(other,async n=>{calls++;return run(n,7);});const r=x.finish();
 assert.equal(calls,2);assert.equal(r.state,'EXECUTION_OBSERVED');assert.equal(r.checkoutSha,git('rev-parse','HEAD'));assert.equal(r.eventSha,context.GITHUB_SHA);assert.equal(r.workflowSha,context.GITHUB_WORKFLOW_SHA);assert.equal(r.jobKey,'core_regressions');assert.equal(r.jobId,undefined);assert.equal(r.runHeadSha,undefined);assert.equal(r.reuseAuthorized,false);assert.equal(r.releaseAuthorized,false);assert.equal(r.signatureVerified,false);assert.equal(r.results[0].sha256,createHash('sha256').update(content).digest('hex'));assert.equal(r.results[1].exitCode,7);
}));
test('all missing, mixed and changed observations remain HOLD, never change actual child result',()=>fixture(async o=>{
 for(const kind of ['missing','duplicate','wrong-name','signal','error','invalid-exit']){
  const x=createExecutionObserver(o);const result=kind==='wrong-name'?run(other):kind==='signal'?{...run(name,1),signal:'SIGTERM'}:kind==='error'?{...run(name,1),error:Error('untrusted')}:kind==='invalid-exit'?run(name,999):run(name);
  assert.equal(await x.run(name,async()=>result),result);if(kind!=='missing')await x.run(other,async n=>run(n));if(kind==='duplicate')await x.run(name,async n=>run(n));const r=x.finish();assert.equal(r.state,'HOLD_INCOMPLETE_OR_CHANGED_EXECUTION',kind);assert.equal(r.results,undefined);assert.equal(r.reuseAuthorized,false);
 }
 const x=createExecutionObserver(o);await x.run(name,async n=>{await writeFile(path.join(o.root,'scripts',n),'changed');return run(n);});await x.run(other,async n=>run(n));assert.equal(x.finish().state,'HOLD_INCOMPLETE_OR_CHANGED_EXECUTION');
}));
test('symlink, drift and foreign contexts cannot qualify evidence',()=>fixture(async(o,git)=>{
 for(const env of [{...context,GITHUB_JOB:'other'},{...context,GITHUB_RUN_ATTEMPT:'0'},{...context,GITHUB_REPOSITORY:'elsewhere/repo'},{...context,GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/other.yml@refs/heads/main'}])assert.equal(createExecutionObserver({...o,env}),null);
 assert.equal(createExecutionObserver({...o,plan:{parallel:[name],serial:[name]}}),null);
 const x=createExecutionObserver(o);await x.run(name,async n=>run(n));await x.run(other,async n=>run(n));git('commit','--allow-empty','-qm','drift');assert.equal(x.finish().state,'HOLD_INCOMPLETE_OR_CHANGED_EXECUTION');
 await rm(path.join(o.root,'scripts',name));await symlink(other,path.join(o.root,'scripts',name));const y=createExecutionObserver(o);await y.run(name,async n=>run(n));await y.run(other,async n=>run(n));assert.equal(y.finish().state,'HOLD_INCOMPLETE_OR_CHANGED_EXECUTION');
}));
test('Installer and map groups retain distinct identities and never infer real case plan',()=>fixture(async o=>{
 const env={...context,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',GITHUB_JOB:'verify_heavy'};
 const hashes=[];for(const mapGroup of ['1/3','2/3','3/3']){const x=createExecutionObserver({...o,env,shard:'heavy-unified-map',mapGroup});await x.run(name,async n=>run(n));await x.run(other,async n=>run(n));const r=x.finish();assert.equal(r.phase,'installer');assert.equal(r.mapGroup,mapGroup);assert.equal(r.casePlanSha256,undefined);hashes.push(r.executionPlanSha256);}assert.equal(new Set(hashes).size,3);assert.equal(createExecutionObserver({...o,env,shard:'heavy-unified-map',mapGroup:'4/3'}),null);
}));
test('real spawned Node children return unchanged success and failure codes',()=>fixture(async o=>{
 const {spawn}=await import('node:child_process');
 await writeFile(path.join(o.root,'scripts',other),'process.exit(7);\n');
 const x=createExecutionObserver(o);
 const execute=n=>new Promise((resolve,reject)=>{const child=spawn(process.execPath,[path.join(o.root,'scripts',n)],{cwd:o.root,stdio:'ignore'});child.on('error',reject);child.on('close',(code,signal)=>resolve({name:n,status:code,signal}));});
 const a=await x.run(name,execute),b=await x.run(other,execute),r=x.finish();
 assert.equal(a.status,0);assert.equal(b.status,7);assert.equal(r.state,'EXECUTION_OBSERVED');assert.deepEqual(r.results.map(v=>v.exitCode),[0,7]);assert.equal(r.reuseAuthorized,false);
}));

test('A/B observation is a distinct read-only context and cannot impersonate Source or Installer',()=>fixture(async o=>{
 for(const arm of ['a','b']){const env={...context,GITHUB_JOB:'ab_regression',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/build-parity-qualification.yml@refs/pull/42/merge',MID_AB_ARM:arm};const x=createExecutionObserver({...o,env});assert.ok(x);await x.run(name,async n=>run(n));await x.run(other,async n=>run(n));const r=x.finish();assert.equal(r.phase,'ab-'+arm);assert.equal(r.jobKey,'ab_regression');assert.equal(r.releaseAuthorized,false);assert.equal(createExecutionObserver({...o,env:{...env,GITHUB_JOB:'core_regressions'}}),null);assert.equal(createExecutionObserver({...o,env:{...env,MID_AB_ARM:'other'}}),null);}
}));
