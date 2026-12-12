import test from 'node:test';
import assert from 'node:assert/strict';
import {selectNativeProbe,assertProbeRunInventory,bindNativeProbe} from './promotion-probe-intent.mjs';
const repo={id:1305110795,full_name:'MeteoMartini/MID'},h='a'.repeat(40),base='b'.repeat(40),pkg='c'.repeat(40);
const path='.github/workflows/attested-source-qualification.yml';
function fixture(){
 const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:repo.full_name,GITHUB_REPOSITORY_ID:String(repo.id),GITHUB_REF:'refs/heads/main',GITHUB_REF_PROTECTED:'true',GITHUB_JOB:'verify_observation',GITHUB_WORKFLOW_REF:repo.full_name+'/'+path+'@refs/heads/main',GITHUB_SHA:h,GITHUB_WORKFLOW_SHA:h,GITHUB_EVENT_NAME:'workflow_run',GITHUB_RUN_ATTEMPT:'1',GITHUB_RUN_ID:'123'};
 const event={repository:repo,workflow_run:{repository:repo,head_repository:repo,workflow_id:315863138,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',status:'completed',conclusion:'success',id:111,run_attempt:1,head_sha:pkg}};
 const plan={schema:'mid.git-native-probe-plan.v1',version:'0.9.85.603',baseSha:base,probes:['production-git-build','historical-claim-bridge']};
 const current={id:123,head_sha:h,workflow_id:402176162,path,repository:repo,head_repository:repo,head_branch:'main',run_attempt:1,event:'workflow_run',status:'in_progress',conclusion:null};
 return {env,event,plan,currentVersion:plan.version,current};
}
test('only the nominated promotion or explicit manual opt-in selects diagnostics',()=>{
 const f=fixture(),r=selectNativeProbe(f);assert.equal(r.diagnosticOnly,true);assert.equal(r.build,true);assert.equal(r.bridge,true);assert.equal(r.automatic,true);
 for(const k of ['releaseAuthorized','writeAuthorized','reuseAuthorized','claimAuthorized','replayAuthorized'])assert.equal(r[k],false);
 assert.equal(selectNativeProbe({...f,currentVersion:'0.9.85.604'}).build,false);
 assert.equal(selectNativeProbe({...f,plan:null}).bridge,false);
 const manual={...f,env:{...f.env,GITHUB_EVENT_NAME:'workflow_dispatch'},event:{repository:repo,inputs:{native_build_probe:'true',native_claim_bridge_probe:'false'}}};
 assert.equal(selectNativeProbe(manual).build,true);assert.equal(selectNativeProbe(manual).bridge,false);assert.equal(selectNativeProbe(manual).automatic,false);
});
test('foreign trigger, drifted host, malformed plan and automatic rerun fail closed',()=>{
 for(const mutate of [f=>f.env.GITHUB_REF_PROTECTED='false',f=>f.env.GITHUB_WORKFLOW_SHA=base,f=>f.env.GITHUB_RUN_ATTEMPT='2',f=>f.event.workflow_run.run_attempt=2,f=>f.event.workflow_run.conclusion='failure',f=>f.event.workflow_run.head_sha=h,f=>f.plan.baseSha=h,f=>f.plan.extra=true,f=>f.plan.probes.reverse(),f=>f.event.repository={id:2}]){
  const f=fixture();mutate(f);assert.throws(()=>selectNativeProbe(f));
 }
});
test('auto-probe inventory allows only current run and inert skipped predecessors',()=>{
 const f=fixture(),prior={...f.current,id:122,status:'completed',conclusion:'skipped'};
 assert.equal(assertProbeRunInventory({total_count:2,workflow_runs:[prior,f.current]},f.env),true);
 for(const rows of [[f.current,f.current],[f.current,{...prior,conclusion:'success'}],[f.current,{...prior,status:'queued',conclusion:null}],[{...f.current,run_attempt:2}],[{...f.current,head_sha:base}],[prior]])assert.throws(()=>assertProbeRunInventory({total_count:rows.length,workflow_runs:rows},f.env));
 assert.throws(()=>assertProbeRunInventory({total_count:100,workflow_runs:[f.current]},f.env));
});
test('promotion base and current protected workflow inventory bind independently resolved source',async()=>{
 const f=fixture(),intent=selectNativeProbe(f),request={runId:9,prNumber:8,originalBaseSha:base,trigger:{schema:'mid.protected-promotion-trigger.v1',stableSha:h,installerAttempt:1}};
 let calls=0;const get=async p=>{calls++;assert.equal(p,'actions/runs?head_sha='+h+'&per_page=100');return {total_count:1,workflow_runs:[f.current]};};
 assert.deepEqual(await bindNativeProbe(intent,f.env,get,async()=>request),request);assert.equal(calls,1);
 await assert.rejects(bindNativeProbe(intent,f.env,get,async()=>({...request,trigger:{...request.trigger,schema:'mid.protected-promotion-trigger.v2',releaseIdentity:{}}})));assert.equal(calls,1);
 await assert.rejects(bindNativeProbe(intent,f.env,get,async()=>({...request,originalBaseSha:h})));
});

test('exact installer trigger fields fail closed independently',()=>{for(const [k,v] of Object.entries({workflow_id:1,path:'.github/workflows/foreign.yml',event:'push',head_branch:'foreign',head_repository:{id:2},status:'in_progress',id:0})){const f=fixture();f.event.workflow_run[k]=v;assert.throws(()=>selectNativeProbe(f),k);}});
test('related run identities fail closed independently',()=>{for(const [k,v] of Object.entries({workflow_id:1,path:'.github/workflows/foreign.yml',repository:{id:2},head_repository:{id:2},head_branch:'foreign',run_attempt:0})){const f=fixture();const r={...f.current,[k]:v};assert.throws(()=>assertProbeRunInventory({total_count:1,workflow_runs:[r]},f.env),k);}});
