import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {sourceGateCredit,INSTALLER_BUNDLE_TESTS} from '../../scripts/lib/source-gate-credit.mjs';
import {regressionShard} from '../../scripts/regression-shards.mjs';
const root=fileURLToPath(new URL('../..',import.meta.url));
const env=Object.freeze({GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main',GITHUB_JOB:'verify_heavy',MID_SOURCE_GATE_CREDIT:'51793751435/1'});
test('only the protected Installer test jobs accept a well-formed credit',()=>{
 assert.equal(sourceGateCredit(env),'51793751435/1');
 for(const change of [{GITHUB_ACTIONS:undefined},{GITHUB_REPOSITORY:'fork/MID'},{GITHUB_EVENT_NAME:'pull_request'},{GITHUB_JOB:'verify_core'},{GITHUB_WORKFLOW_REF:env.GITHUB_WORKFLOW_REF.replace('main','other')},
  {GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/chatgpt-pr-gate.yml@refs/heads/main'},{MID_SOURCE_GATE_CREDIT:undefined},{MID_SOURCE_GATE_CREDIT:'true'},{MID_SOURCE_GATE_CREDIT:'0/1'},{MID_SOURCE_GATE_CREDIT:'1/1\n'}])assert.equal(sourceGateCredit({...env,...change}),null,JSON.stringify(change));
});
test('a credited shard runs nothing except tests of the Installer bundle',async()=>{
 const temp=mkdtempSync(join(tmpdir(),'mid-credit-'));
 try{
  let bundle=0;
  for(const shard of ['core-1/4','core-2/4','core-3/4','core-4/4','heavy-native-map']){
   const own=(await regressionShard(root,shard)).filter(name=>INSTALLER_BUNDLE_TESTS.includes(name));bundle+=own.length;
   if(own.length)continue; // executes against the real production bundle in the Installer
   const r=spawnSync(process.execPath,['scripts/run-regressions.mjs'],{cwd:root,encoding:'utf8',timeout:60000,env:{...process.env,...env,GITHUB_JOB:shard.startsWith('core')?'verify_core_shards':'verify_heavy',MID_REGRESSION_SHARD:shard,RUNNER_TEMP:temp,GITHUB_STEP_SUMMARY:''}});
   assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/nicht wiederholt, 0 am Installer-Build/);assert.doesNotMatch(r.stdout,/Regression-Plan/);
  }
  assert.equal(bundle,INSTALLER_BUNDLE_TESTS.length);
 }finally{rmSync(temp,{recursive:true,force:true})}
});
