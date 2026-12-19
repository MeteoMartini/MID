import {readRegularFile} from '../../scripts/lib/regular-file.mjs';
// Full same-tree regression A/B pilot. Qualifies real reuse INSIDE this read-only
// workflow; no test result, production artifact or release gate is reused.
import {readFile,readdir,lstat,writeFile,realpath,rm,rename,cp,mkdtemp} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {compareBuilds,validateManifest} from './build-parity.mjs';
import {verifyArtifactDirectory} from './build-transfer-observation.mjs';
import {regressionSuite} from '../../scripts/regression-suite.mjs';
import {regressionShard} from '../../scripts/regression-shards.mjs';
import {regressionExecutionPlan} from '../../scripts/regression-execution.mjs';
const SHA=/^[a-f0-9]{40}$/,HASH=/^[a-f0-9]{64}$/;
const hash=s=>createHash('sha256').update(s).digest('hex'),canonical=x=>JSON.stringify(x,null,2)+'\n';
const fail=s=>{throw Error('MID_BUILD_AB_'+s)};
export const AB_SLOTS=Object.freeze([...Array.from({length:4},(_,i)=>({slot:'core-'+(i+1),shard:'core-'+(i+1)+'/4',mapGroup:''})),...['browser-state','native-map','mountain-visual'].map(s=>({slot:s,shard:'heavy-'+s,mapGroup:''})),...Array.from({length:3},(_,i)=>({slot:'map-'+(i+1),shard:'heavy-unified-map',mapGroup:(i+1)+'/3'}))]);
const noAuthority={signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false};
export async function deriveABPlans(root){
 await regressionSuite(root);const result=[];
 for(const s of AB_SLOTS){
  const tests=await regressionShard(root,s.shard),p=await regressionExecutionPlan(root,tests);
  result.push({...s,executionPlanSha256:hash(JSON.stringify({shard:s.shard,mapGroup:s.mapGroup,parallel:p.parallel,serial:p.serial})),tests:await Promise.all([...tests].sort().map(async name=>({name,sha256:hash(await readFile(path.join(root,'scripts',name)))})))});
 }
 return result;
}
export function verifyABRows({rows,seed,seedSha256,plans,context}){
 validateManifest(seed);
 if(!Array.isArray(rows)||rows.length!==20||!Array.isArray(plans)||plans.length!==10||!HASH.test(seedSha256??'')||!SHA.test(context?.sourceSha??'')||!SHA.test(context.workflowSha??'')||!Number.isSafeInteger(context.runId)||context.runId<1||!Number.isSafeInteger(context.attempt)||context.attempt<1||seed.inputs.sourceSha!==context.sourceSha)fail('CONTEXT_OR_INVENTORY');
 if(AB_SLOTS.some(s=>plans.filter(p=>p.slot===s.slot&&p.shard===s.shard&&p.mapGroup===s.mapGroup).length!==1))fail('PLAN_SLOTS');
 const testPlans=new Map();
 for(const p of plans){
  if(typeof p.executionPlanSha256!=='string'||!HASH.test(p.executionPlanSha256)||!Array.isArray(p.tests)||p.tests.length<1||p.tests.length>3000)fail('PLAN_TEST_INVENTORY');
  const expected=new Map();
  for(const t of p.tests){
   if(!t||typeof t.name!=='string'||!/^test-[a-zA-Z0-9._-]+\.mjs$/.test(t.name)||typeof t.sha256!=='string'||!HASH.test(t.sha256)||expected.has(t.name))fail('PLAN_TEST_INVENTORY');
   expected.set(t.name,t.sha256);
  }
  testPlans.set(p.slot,expected);
 }
 const seen=new Set(),counts={a:0,b:0},elapsed={a:[],b:[]};let executions=0;
 for(const r of rows){
  if(!['a','b'].includes(r?.arm)||seen.has(r.arm+'/'+r.slot))fail('DUPLICATE_OR_FOREIGN_SLOT');seen.add(r.arm+'/'+r.slot);
  const p=plans.find(p=>p.slot===r.slot),o=r.execution;
  if(!p||r.schema!=='mid.build-ab-slot.v1'||r.seedManifestSha256!==seedSha256||r.builtHere!==(r.arm==='a')||!Number.isSafeInteger(r.buildMs)||r.buildMs<0||r.buildMs>1800000||(r.arm==='b'&&r.buildMs!==0)||!Number.isFinite(r.elapsedMs)||r.elapsedMs<0||r.elapsedMs>1800000||o?.schema!=='mid.regression-execution-observation.v1'||o.state!=='EXECUTION_OBSERVED'||o.phase!=='ab-'+r.arm||o.jobKey!=='ab_regression'||o.shard!==p.shard||o.mapGroup!==p.mapGroup||o.runId!==context.runId||o.attempt!==context.attempt||o.eventSha!==context.sourceSha||o.checkoutSha!==context.sourceSha||o.workflowSha!==context.workflowSha||o.executionPlanSha256!==p.executionPlanSha256||Object.keys(noAuthority).some(k=>o[k]!==false))fail('EXECUTION_IDENTITY');
  const expected=testPlans.get(r.slot),observed=new Set();
  if(!Array.isArray(o.results)||o.results.length!==expected.size)fail('INCOMPLETE_OR_FAILED_TESTS');
  for(const t of o.results){
   if(!t||typeof t.name!=='string'||typeof t.sha256!=='string'||!HASH.test(t.sha256)||t.exitCode!==0||observed.has(t.name)||!expected.has(t.name)||expected.get(t.name)!==t.sha256)fail('INCOMPLETE_OR_FAILED_TESTS');
   observed.add(t.name);
  }
  if(!compareBuilds(seed,r.manifest).payloadEquivalent)fail('BUILD_INPUT_OR_PAYLOAD_DRIFT');
  counts[r.arm]++;executions+=o.results.length;elapsed[r.arm].push(r.elapsedMs);
 }
 if(counts.a!==10||counts.b!==10)fail('MISSING_ARM');
 return {schema:'mid.build-ab-result.v1',state:'FULL_REGRESSION_AB_OBSERVED',...context,seedManifestSha256:seedSha256,slotsPerArm:10,testExecutions:executions,independentConsumerBuilds:10,reusedConsumerBuilds:0,sharedProducerBuilds:1,sharedPayloadConsumers:10,independentReferenceBuilds:1,elapsedRegressionMs:elapsed,...noAuthority};
}
// A downloaded artifact must never be merged into the versioned dist tree.
export async function activateVerifiedPayload(root,staging,manifest){
 validateManifest(manifest);
 root=path.resolve(root);staging=path.resolve(staging);const target=path.join(root,'dist');
 if(await realpath(root)!==root||staging===target||staging.startsWith(target+path.sep)||target.startsWith(staging+path.sep))fail('PAYLOAD_STAGE_SCOPE');
 await verifyArtifactDirectory(staging,manifest); // before touching the checkout
 let previous;try{previous=await lstat(target);}catch(e){if(e.code!=='ENOENT')throw e;}
 if(previous&&(!previous.isDirectory()||previous.isSymbolicLink()))fail('PAYLOAD_TARGET_TYPE');
 // RUNNER_TEMP is a separate Docker bind mount. Copy into a private sibling
 // on the checkout filesystem, verify again, then rename only within it.
 const privateRoot=await mkdtemp(path.join(root,'.mid-ab-payload-')),prepared=path.join(privateRoot,'payload');
 try{
  await cp(staging,prepared,{recursive:true,force:false,errorOnExist:true,dereference:false,verbatimSymlinks:true});
  await verifyArtifactDirectory(prepared,manifest);
  await rm(target,{recursive:true,force:true});await rename(prepared,target);
  await verifyArtifactDirectory(target,manifest);
 }finally{await rm(privateRoot,{recursive:true,force:true});}
 return {state:'VERIFIED_PAYLOAD_INSTALLED_FOR_REGRESSION',...noAuthority};
}
async function json(file,max=8388608){const st=await lstat(file);if(!st.isFile()||st.isSymbolicLink()||st.size<1||st.size>max)fail('UNSAFE_FILE');const bytes=await readRegularFile(file,{max,expected:st});if(bytes.length!==st.size)fail('CHANGED_FILE');const v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));if(canonical(v)!==bytes.toString('utf8'))fail('NONCANONICAL_JSON');return {value:v,bytes};}
function nativeContext(env){
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!=='MeteoMartini/MID'||env.GITHUB_REPOSITORY_ID!=='1305110795'||!['ab_regression','ab_acceptance'].includes(env.GITHUB_JOB)||!['pull_request','workflow_dispatch'].includes(env.GITHUB_EVENT_NAME)||!/^MeteoMartini\/MID\/\.github\/workflows\/build-parity-qualification\.yml@refs\/(?:pull\/\d+\/merge|heads\/[A-Za-z0-9._/-]+)$/.test(env.GITHUB_WORKFLOW_REF??'')||![env.GITHUB_SHA,env.GITHUB_WORKFLOW_SHA].every(x=>SHA.test(x??''))||![env.GITHUB_RUN_ID,env.GITHUB_RUN_ATTEMPT].every(x=>/^[1-9]\d*$/.test(x??'')&&Number.isSafeInteger(Number(x)))||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()!==env.GITHUB_SHA)fail('NATIVE_HOST');
 return {sourceSha:env.GITHUB_SHA,workflowSha:env.GITHUB_WORKFLOW_SHA,runId:Number(env.GITHUB_RUN_ID),attempt:Number(env.GITHUB_RUN_ATTEMPT)};
}
async function main(){
 const [mode,seedFile,third,out]=process.argv.slice(2),env=process.env,ctx=nativeContext(env),seed=await json(seedFile);validateManifest(seed.value);
 if(mode==='verify-payload'&&env.GITHUB_JOB==='ab_regression'){await verifyArtifactDirectory(third,seed.value);return;}
 if(mode==='activate-payload'&&env.GITHUB_JOB==='ab_regression'&&env.MID_AB_ARM==='b'){console.log(JSON.stringify(await activateVerifiedPayload(process.cwd(),third,seed.value)));return;}
 if(mode==='seal'&&env.GITHUB_JOB==='ab_regression'){
  const manifest=await json(third),s=AB_SLOTS.find(s=>s.slot===env.MID_AB_SLOT);
  if(!s||!['a','b'].includes(env.MID_AB_ARM)||!compareBuilds(seed.value,manifest.value).payloadEquivalent)fail('LOCAL_PARITY');
  const candidates=[];for(const dir of await readdir(env.RUNNER_TEMP)){if(!/^mid-regression-[A-Za-z0-9]{6}$/.test(dir))continue;const r=await json(path.join(env.RUNNER_TEMP,dir,'timings.json'),4194304);if(r.value.shard===s.shard&&r.value.mapGroup===s.mapGroup)candidates.push(r.value);}
  if(candidates.length!==1||candidates[0].failures!==0)fail('MISSING_ACTUAL_EXECUTION');
  const r={schema:'mid.build-ab-slot.v1',arm:env.MID_AB_ARM,slot:s.slot,builtHere:env.MID_AB_ARM==='a',buildMs:Number(env.MID_AB_BUILD_MS),elapsedMs:candidates[0].elapsedMs,seedManifestSha256:hash(seed.bytes),manifest:manifest.value,execution:candidates[0].executionObservation};
  // Full independent plan/result validation is repeated in the acceptance job.
  await writeFile(out,canonical(r),{flag:'wx',mode:0o600});return;
 }
 if(mode==='accept'&&env.GITHUB_JOB==='ab_acceptance'){
  const rows=[];for(const arm of ['a','b'])for(const s of AB_SLOTS)rows.push((await json(path.join(third,'mid-build-ab-'+ctx.runId+'-'+ctx.attempt+'-'+arm+'-'+s.slot,'receipt.json'))).value);
  const r=verifyABRows({rows,seed:seed.value,seedSha256:hash(seed.bytes),plans:await deriveABPlans(process.cwd()),context:ctx});await writeFile(out,canonical(r),{flag:'wx',mode:0o600});console.log(JSON.stringify(r));return;
 }
 fail('CLI_MODE');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(/^MID_BUILD_AB_[A-Z_]+$/.test(e?.message??'')?e.message:'MID_BUILD_AB_UNVERIFIED');process.exitCode=1;});
