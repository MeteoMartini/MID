import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {browserIncident as i,browserCounterreleasePaths as paths,qualifyBrowserRecovery} from './browser-predeploy-recovery.mjs';
import {qualifyNativeRepair} from './native-repair-admission.mjs';
const own={id:1305110795,full_name:'MeteoMartini/MID'},head='a'.repeat(40),synthetic='b'.repeat(40),tree='c'.repeat(40);
function fixture(){
 const orig=JSON.parse(readFileSync(new URL('../recovery/predeploy-616-original.fixture.json',import.meta.url)));
 const policy=JSON.parse(readFileSync(new URL('../../ci/github/rulesets/mid-cd-claim-observed.json',import.meta.url))).rules;
 const data={...orig.api,
  ['pulls/'+i.pr]:{number:i.pr,state:'open',merged:false,draft:true,head:{sha:head,ref:i.branch,repo:own},base:{sha:i.main,ref:'main',repo:own},merge_commit_sha:synthetic,changed_files:paths.length},
  ['pulls/'+i.pr+'/files?per_page=100']:paths.map(filename=>({filename,status:'modified',sha:tree})),
  ['git/commits/'+head]:{sha:head,tree:{sha:tree}},['git/commits/'+synthetic]:{sha:synthetic,tree:{sha:tree},parents:[{sha:i.main},{sha:head}]},
  ['actions/runs?head_sha='+i.merge+'&per_page=100']:{total_count:1,workflow_runs:[{...orig.api['actions/runs/'+i.installer],workflow_id:315863138}]},
  ['contents/.github/workflows/install-mid.yml?ref='+i.merge]:{type:'file',path:'.github/workflows/install-mid.yml',sha:i.workflow},
  ['contents/.github/workflows/install-mid.yml?ref='+head]:{type:'file',path:'.github/workflows/install-mid.yml',sha:i.candidateWorkflow},
  'rulesets/28565059':policy[0],'rulesets/28564924':policy[1]};
 for(const [id,parent,blob] of [
  ['a9f0fd87b1b55a68e363f239edfe7a80bea1847a',i.stable,'3ea5aa6c1e0c1ee8d88a58706088d1c3166f6d37'],
  ['ce37af2a3640ff40ffe4d38dfd4579c7676e16e8',i.merge,'a7ba793d5570a29811dda0526e373f5296d0b400']])
  data['commits/'+id]={sha:id,author:{id:333327823,type:'Bot'},commit:{verification:{verified:true,reason:'valid'}},parents:[{sha:parent}],files:[{filename:'.mid/cd-claim.json',sha:blob,status:'added'}]};
 const options={get:async p=>{assert.ok(Object.hasOwn(data,p),p);return structuredClone(data[p]);},head,synthetic,prNumber:i.pr,event:'pull_request'};
 return {data,options};
}
test('exact browser predeploy read-only admission via existing native entrypoint',async()=>{
 const f=fixture(),r=await qualifyNativeRepair(f.options);
 assert.deepEqual(r,{schema:'mid.native-repair-admission.v1',main:i.main,stable:i.stable,head,synthetic,qualificationOnly:true,releaseAuthorized:false,writeAuthorized:false});
});
for(const [name,mutate] of [
 ['Main drift',d=>d['branches/main'].commit.sha=head],
 ['wrong candidate branch',d=>d['pulls/'+i.pr].head.ref='codex/other'],
 ['wrong candidate tree',d=>d['git/commits/'+synthetic].tree.sha=head],
 ['changed profile',d=>d['contents/.github/workflows/install-mid.yml?ref='+head].sha=head],
 ['foreign path',d=>d['pulls/'+i.pr+'/files?per_page=100'][0].filename='secret'],
 ['old source retry',d=>d['actions/runs/'+i.source].run_attempt=2],
 ['old installer retry',d=>d['actions/runs/'+i.installer].run_attempt=2],
 ['extra installer',d=>{let v=d['actions/runs?head_sha='+i.merge+'&per_page=100'];v.total_count++;v.workflow_runs.push({...v.workflow_runs[0],id:5});}],
 ['unmarked inventory truncation',d=>d['actions/runs?head_sha='+i.merge+'&per_page=100'].total_count=101],
 ['missing original job',d=>d['actions/runs/'+i.installer+'/attempts/1/jobs?per_page=100'].jobs.pop()],
 ['consumed claim signature',d=>d['commits/ce37af2a3640ff40ffe4d38dfd4579c7676e16e8'].commit.verification.verified=false],
 ['claim policy drift',d=>d['rulesets/28565059'].enforcement='disabled']
])test('denies '+name,async()=>{const f=fixture();mutate(f.data);await assert.rejects(qualifyBrowserRecovery(f.options),/MID_NATIVE_BROWSER_|MID_616_OBSERVATION_/);});
test('second observation catches live candidate movement',async()=>{
 const f=fixture(),get=f.options.get;let reads=0;
 f.options.get=async p=>{let v=await get(p);if(p==='pulls/'+i.pr&&++reads===2)v.head.sha=tree;return v;};
 await assert.rejects(qualifyBrowserRecovery(f.options),/MID_NATIVE_BROWSER_PR/);
});
