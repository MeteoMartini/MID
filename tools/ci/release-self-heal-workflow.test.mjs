import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,delimiter} from 'node:path';

// Exercise the actual mirrored shell blocks with a synthetic, GET-only gh transport.
// This is not a live retry, nor proof that GitHub implements an attempt CAS.
test('Self-Heal exact-attempt log transport and final readback fail closed without POST',async()=>{
 const active=await readFile(new URL('../../.github/workflows/release-self-heal.yml',import.meta.url),'utf8');
 const canonical=await readFile(new URL('../../ci/github/workflows/release-self-heal.yml',import.meta.url),'utf8');
 assert.equal(active,canonical);
 const extract=marker=>{
  const a=active.indexOf('          # '+marker+'_BEGIN'),b=active.indexOf('          # '+marker+'_END');
  assert.ok(a>=0&&b>a);return active.slice(a,b).trimEnd().split('\n').map(l=>l.slice(10)).join('\n');
 };
 const capture=extract('MID_RETRY_LOG_CAPTURE'),post=extract('MID_RETRY_POST_RECHECK');
 assert.doesNotMatch(capture+post,/--method POST|rerun-failed-jobs/);
 assert.equal((active.match(/gh api --method POST /g)||[]).length,1);
 assert.ok(active.indexOf('MID_RETRY_POST_RECHECK_END')<active.indexOf('gh api --method POST'));
 assert.doesNotMatch(active,/--log-failed[^\n]*2>&1|--log-failed[^\n]*\|\| true/);
 const dir=await mkdtemp(join(tmpdir(),'mid-heal-test-'));
 const head='a'.repeat(40),stable='b'.repeat(40),repository={id:1305110795,full_name:'MeteoMartini/MID'};
 const run={id:42,workflow_id:315863138,repository,head_repository:repository,path:'.github/workflows/install-mid.yml',event:'workflow_dispatch',head_branch:'main',head_sha:head,run_attempt:1,status:'completed',conclusion:'failure'};
 const job={id:100,name:'known failed',run_id:42,run_attempt:1,head_sha:head,head_branch:'main',status:'completed',conclusion:'failure'};
 const jobs={total_count:2,jobs:[job,{...job,id:101,name:'other',conclusion:'success'}]};
 const fake=[
 '#!/bin/bash','set -eu',
 'if [[ "$*" == "api --method GET repos/MeteoMartini/MID/actions/runs/42/attempts/1/jobs?per_page=100" ]]; then printf "%s" "$JOB_JSON"; printf "%s" "$JOB_STDERR" >&2; exit "$JOB_EXIT"; fi',
 'if [[ "$*" == "run view 42 --repo MeteoMartini/MID --attempt 1 --job 100 --log-failed" ]]; then if [[ "${DENY_LOG_DOWNLOAD:-0}" == 1 ]]; then exit 99; fi; printf "%s" "$LOG_TEXT"; printf "%s" "$LOG_STDERR" >&2; exit "$LOG_EXIT"; fi',
 'if [[ "$*" == "api --method GET repos/MeteoMartini/MID/git/ref/heads/main --jq .object.sha" ]]; then printf "%s" "$MAIN_SHA"; exit 0; fi',
 'if [[ "$*" == "api --method GET repos/MeteoMartini/MID/git/ref/heads/mid-stable --jq .object.sha" ]]; then printf "%s" "$STABLE_SHA"; exit 0; fi',
 'if [[ "$*" == "api --method GET repos/MeteoMartini/MID/actions/runs/42" ]]; then printf "%s" "$RUN_JSON"; exit 0; fi',
 'exit 99',''].join('\n');
 try{
  await writeFile(join(dir,'gh'),fake,{mode:0o700});
  const env={PATH:dir+delimiter+process.env.PATH,GITHUB_REPOSITORY:repository.full_name,RUN_ID:'42',RUN_ATTEMPT:'1',EXPECTED_HEAD_SHA:head,TRUSTED_STABLE_SHA:stable,MAIN_SHA:head,STABLE_SHA:stable,RUN_JSON:JSON.stringify(run),JOB_JSON:JSON.stringify(jobs),JOB_STDERR:'',JOB_EXIT:'0',LOG_TEXT:'HTTP 503 upstream temporarily unavailable',LOG_STDERR:'',LOG_EXIT:'0',GITHUB_OUTPUT:join(dir,'output'),scratch:dir,current_main:head};
  async function check(script,patch,expected,reason){
   await writeFile(env.GITHUB_OUTPUT,'');
   const r=spawnSync('bash',['-c','set -euo pipefail\n'+script+'\nprintf "QUALIFIED\\n"'],{env:{...env,...patch},encoding:'utf8',timeout:5000,maxBuffer:16384});
   if(r.error)throw r.error;
   assert.equal(r.status,0,JSON.stringify(patch)+': '+r.stderr);assert.equal(r.stdout.includes('QUALIFIED'),expected,JSON.stringify(patch));
   if(reason)assert.ok((await readFile(env.GITHUB_OUTPUT,'utf8')).includes('reason='+reason),JSON.stringify(patch));
   assert.ok(!(r.stdout+r.stderr).includes('HTTP 503'),'raw transport output escaped');
  }
  await check(capture,{},true);
  for(const [patch,reason] of [
   [{LOG_EXIT:'1'},'failed-log-transport-unqualified'],[{LOG_STDERR:'HTTP 503'},'failed-log-transport-unqualified'],
   [{LOG_TEXT:''},'failed-log-transport-unqualified'],[{LOG_TEXT:'UNKNOWN STEP HTTP 503'},'failed-log-transport-unqualified'],
   [{JOB_EXIT:'1'},'incomplete-job-inventory'],[{JOB_STDERR:'HTTP 503'},'incomplete-job-inventory'],
   [{JOB_JSON:'{}'},'incomplete-job-inventory'],[{JOB_JSON:JSON.stringify(jobs)+' {}'},'incomplete-job-inventory'],
   [{JOB_JSON:JSON.stringify({...jobs,total_count:3})},'incomplete-job-inventory'],
   [{JOB_JSON:JSON.stringify({...jobs,jobs:[job,{...jobs.jobs[1],run_attempt:2}]})},'incomplete-job-inventory'],
   [{JOB_JSON:JSON.stringify({...jobs,jobs:[job,{...jobs.jobs[1],id:100}]})},'incomplete-job-inventory'],
   [{JOB_JSON:JSON.stringify({...jobs,jobs:[job,{...jobs.jobs[1],conclusion:'cancelled'}]})},'cancelled-jobs-require-operator-provenance'],
   [{JOB_JSON:JSON.stringify({...jobs,jobs:[job,{...jobs.jobs[1],conclusion:'failure'}]})},'multiple-failed-jobs'],
   [{JOB_JSON:JSON.stringify({...jobs,jobs:[{...job,conclusion:'success'},jobs.jobs[1]]})},'no-failed-jobs']
  ])await check(capture,patch,false,reason);
  for(const conclusion of ['timed_out','action_required','neutral','stale','startup_failure'])
   await check(capture,{JOB_JSON:JSON.stringify({...jobs,jobs:[job,{...jobs.jobs[1],conclusion}]}),DENY_LOG_DOWNLOAD:'1'},false,'additional-job-conclusion-unqualified');
  for(const conclusion of ['unknown',null])
   await check(capture,{JOB_JSON:JSON.stringify({...jobs,jobs:[job,{...jobs.jobs[1],conclusion}]}),DENY_LOG_DOWNLOAD:'1'},false,'incomplete-job-inventory');
  for(const conclusion of ['success','skipped'])
   await check(capture,{JOB_JSON:JSON.stringify({...jobs,jobs:[job,{...jobs.jobs[1],conclusion}]})},true);
  await check(post,{},true);
  for(const patch of [{MAIN_SHA:'c'.repeat(40)},{STABLE_SHA:'c'.repeat(40)},{STABLE_SHA:head,TRUSTED_STABLE_SHA:head},
   ...[{run_attempt:2},{status:'in_progress',conclusion:null},{conclusion:'success'},{workflow_id:99},{repository:{...repository,id:1}},{head_repository:{...repository,id:1}},{head_sha:stable}].map(p=>({RUN_JSON:JSON.stringify({...run,...p})})),
   {RUN_JSON:JSON.stringify(run)+' {}'}])await check(post,patch,false);
 }finally{await rm(dir,{recursive:true,force:true});}
});
