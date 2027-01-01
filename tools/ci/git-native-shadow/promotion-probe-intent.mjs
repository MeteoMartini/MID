// Read-only selection for the EXISTING protected qualification job.
// A reviewed plan nominates one release; it cannot reserve, publish or authorize it.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,appendFileSync} from 'node:fs';
import {isAbsolute} from 'node:path';
import {pathToFileURL} from 'node:url';
import {resolveProtectedSourceRequest} from '../protected-source-attestation.mjs';
const repo='MeteoMartini/MID',rid=1305110795,workflow='.github/workflows/attested-source-qualification.yml';
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const version=x=>typeof x==='string'&&/^(?:0|20\d\d)(?:\.(?:0|[1-9]\d*)){3}$/.test(x)&&x.split('.').every(p=>Number.isSafeInteger(Number(p)));
const pos=x=>Number.isSafeInteger(x)&&x>0;
const own=x=>x?.id===rid&&x.full_name===repo;
const fail=()=>{throw Error('MID_NATIVE_PROBE_INTENT_UNVERIFIED')};
const deny={diagnosticOnly:true,releaseAuthorized:false,writeAuthorized:false,reuseAuthorized:false,claimAuthorized:false,replayAuthorized:false};
const flags=(build,bridge,automatic=false,baseSha=null)=>Object.freeze({...deny,build,bridge,automatic,baseSha});
const yes=x=>x===true||x==='true';
const flag=x=>x===undefined||x===false||x==='false'||yes(x);
export function selectNativeProbe({env,event,currentVersion,plan}={}){
 if(env?.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==repo||env.GITHUB_REPOSITORY_ID!==String(rid)||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_JOB!=='verify_observation'||env.GITHUB_WORKFLOW_REF!==repo+'/'+workflow+'@refs/heads/main'||!sha(env.GITHUB_SHA)||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA||!version(currentVersion))fail();
 if(!own(event?.repository))fail();
 if(env.GITHUB_EVENT_NAME==='workflow_dispatch'){
  const i=event.inputs??{};
  if(!flag(i.native_build_probe)||!flag(i.native_claim_bridge_probe))fail();
  return flags(yes(i.native_build_probe),yes(i.native_claim_bridge_probe));
 }
 if(env.GITHUB_EVENT_NAME!=='workflow_run')fail();
 const r=event.workflow_run;
 if(!own(r?.repository)||!own(r?.head_repository)||r.workflow_id!==315863138||r.path!=='.github/workflows/install-mid.yml'||r.event!=='workflow_dispatch'||r.head_branch!=='main'||r.status!=='completed'||r.conclusion!=='success'||!pos(r.id)||!pos(r.run_attempt)||!sha(r.head_sha)||r.head_sha===env.GITHUB_SHA)fail();
 if(plan===null)return flags(false,false);
 if(!plan||Object.keys(plan).sort().join('|')!=='baseSha|probes|schema|version'||plan.schema!=='mid.git-native-probe-plan.v1'||!version(plan.version)||!sha(plan.baseSha)||JSON.stringify(plan.probes)!=='["production-git-build","historical-claim-bridge"]')fail();
 if(plan.version!==currentVersion)return flags(false,false);
 // Neither a workflow rerun nor repeated installer attempt is an automatic
 // probe replay. Later recovery needs independently reconciled evidence.
 if(env.GITHUB_RUN_ATTEMPT!=='1'||r.run_attempt!==1||plan.baseSha===env.GITHUB_SHA||plan.baseSha===r.head_sha)fail();
 return flags(true,true,true,plan.baseSha);
}
export function readNativeProbeIntent(env=process.env,load=readFileSync,invoke=execFileSync){
 if(!isAbsolute(env.GITHUB_EVENT_PATH??''))fail();
 const eventText=load(env.GITHUB_EVENT_PATH,'utf8');
 if(typeof eventText!=='string'||Buffer.byteLength(eventText)>4194304)fail();
 const event=JSON.parse(eventText);
 const [pkg,b,c]=['package.json','MID_BASELINE.json','contracts/index.json'].map(p=>JSON.parse(load(p,'utf8')));
 if(!version(pkg.version)||pkg.version!==b.version||pkg.version!==b.releaseVersion||pkg.version!==c.releaseVersion||!load('MID_SOURCE_OF_TRUTH.md','utf8').startsWith('# MID v'+pkg.version+' '))fail();
 if(invoke('git',['rev-parse','HEAD'],{encoding:'utf8',timeout:10000,stdio:['ignore','pipe','ignore']}).trim()!==env.GITHUB_SHA)fail();
 let plan=null;
 try{const raw=load('tools/ci/git-native-shadow/qualification-plan.json','utf8');if(Buffer.byteLength(raw)>4096)fail();plan=JSON.parse(raw);}
 catch(e){if(e?.code!=='ENOENT')throw e;}
 return {intent:selectNativeProbe({env,event,currentVersion:pkg.version,plan}),event,version:pkg.version};
}
export function assertProbeRunInventory(list,env){
 const rows=list?.workflow_runs,id=Number(env.GITHUB_RUN_ID);
 if(!pos(id)||env.GITHUB_RUN_ATTEMPT!=='1'||!pos(list?.total_count)||list.total_count>=100||!Array.isArray(rows)||rows.length!==list.total_count||rows.some(r=>!pos(r?.id)||r.head_sha!==env.GITHUB_SHA)||new Set(rows.map(r=>r.id)).size!==rows.length)fail();
 const related=rows.filter(r=>r.workflow_id===402176162||r.path===workflow);
 if(related.some(r=>r.workflow_id!==402176162||r.path!==workflow||!own(r.repository)||!own(r.head_repository)||r.head_branch!=='main'||!pos(r.run_attempt)))fail();
 const self=related.filter(r=>r.id===id);
 if(self.length!==1||self[0].event!=='workflow_run'||self[0].run_attempt!==1||self[0].status!=='in_progress'||self[0].conclusion!==null)fail();
 // Never auto-run a second probe after a previous non-inert qualification run.
 if(related.some(r=>r.id!==id&&(r.status!=='completed'||r.conclusion!=='skipped')))fail();
 return true;
}
export async function bindNativeProbe(intent,env,get,resolve=resolveProtectedSourceRequest){
 if(!intent||(!intent.build&&!intent.bridge)||typeof get!=='function')fail();
 const request=await resolve(env);
 if(intent.automatic){
  // The nominated Q3f/Q3g pair compares against a promoted legacy release.
  // Native promotions require their own typed production acceptance, never a package alias.
  if(request?.trigger?.schema!=='mid.protected-promotion-trigger.v1'||request.trigger.releaseIdentity!==undefined||request.originalBaseSha!==intent.baseSha||request.trigger.stableSha!==env.GITHUB_SHA||request.trigger.installerAttempt!==1)fail();
  assertProbeRunInventory(await get('actions/runs?head_sha='+env.GITHUB_SHA+'&per_page=100'),env);
 }else if(request?.trigger!==null)fail();
 if(!pos(request?.runId)||!pos(request?.prNumber))fail();
 return request;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const {intent}=readNativeProbeIntent();
  assert.ok(isAbsolute(process.env.GITHUB_OUTPUT??''));
  appendFileSync(process.env.GITHUB_OUTPUT,'build='+intent.build+'\nbridge='+intent.bridge+'\n');
 }catch{console.error('MID_NATIVE_PROBE_INTENT_UNVERIFIED');process.exitCode=1;}
}
