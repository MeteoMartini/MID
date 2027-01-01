import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {existsSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,realpathSync,rmSync,appendFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {sourceGateCredit} from './lib/source-gate-credit.mjs';
import {IMAGE,assertInstallerBrowserHost,assertBrowserQualificationHost,assertSourceBrowserHost,assertSourceBrowserParents} from './verify-installer-browser-image.mjs';

const contextFields=['GITHUB_ACTIONS','GITHUB_REPOSITORY','GITHUB_REPOSITORY_ID','GITHUB_WORKFLOW_REF','GITHUB_WORKFLOW_SHA','GITHUB_HEAD_REF','GITHUB_BASE_REF','GITHUB_EVENT_NAME','GITHUB_REF','GITHUB_REF_PROTECTED','GITHUB_JOB','GITHUB_SHA','GITHUB_RUN_ID','GITHUB_RUN_ATTEMPT','MID_REGRESSION_SHARD','MID_MAP_QA_SHARD','MID_REGRESSION_VERBOSE'];
const publicInputs=['VITE_METAR_PROXY_URL','VITE_ALERT_PROXY_URL','VITE_RADAR_PROXY_URL','VITE_WORKER_SAME_ORIGIN_PATH','VITE_WORKER_FALLBACK_URLS','VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN','VITE_POSTHOG_PROJECT_TOKEN','VITE_POSTHOG_HOST'];
const runtimeFields={MID_BROWSER_RUNTIME_PROFILE:'qualified-immutable-v1',MID_INSTALLER_BROWSER_IMAGE:IMAGE,HOME:'/mid-browser-state/home',RUNNER_TEMP:'/mid-browser-state/runtime',GITHUB_EVENT_PATH:'/mid-event.json',GITHUB_STEP_SUMMARY:'/mid-browser-state/summary.md',CI:'true'};
const pathSafe=p=>typeof p==='string'&&/^\/[A-Za-z0-9_.\/-]+$/.test(p)&&!p.split('/').includes('..')&&!p.includes('//');
export function browserDockerArgs({env,workspace,scratch,event,uid,gid,mode,qualification=false,source=false,eventData}){
 assert.ok(!(qualification&&source));
 if(qualification)assertBrowserQualificationHost(env,env.GITHUB_SHA,eventData);else if(source)assertSourceBrowserHost(env,env.GITHUB_SHA,eventData);else assertInstallerBrowserHost(env,env.GITHUB_SHA);
 for(const p of [workspace,scratch,event])assert.ok(pathSafe(p),'Unsafe mount path');
 assert.ok(Number.isInteger(uid)&&uid>0&&Number.isInteger(gid)&&gid>0);
 assert.ok(mode==='prepare'||mode==='test');
 const state=join(scratch,'state'),mountSource=mode==='prepare'?workspace:join(scratch,'checkout');
 assert.notEqual(mountSource,state);
 const values={...Object.fromEntries(contextFields.map(k=>[k,env[k]??''])),...runtimeFields,GITHUB_WORKSPACE:workspace,...(source?{MID_REGRESSION_JOBS:'1'}:{}),...(mode==='test'&&!qualification?Object.fromEntries(publicInputs.map(k=>[k,env[k]??''])):{})};
 for(const value of Object.values(values))assert.ok(typeof value==='string'&&!/[\r\n\0]/.test(value));
 if(source&&mode==='test')assert.equal(env.MID_REGRESSION_JOBS,'1');
 const args=['run','--rm','--pull=never','--platform','linux/amd64','--user',uid+':'+gid,'--cap-drop=ALL','--security-opt=no-new-privileges','--shm-size=1g','--mount','type=bind,source='+mountSource+',target='+workspace+(mode==='prepare'?',readonly':''),'--mount','type=bind,source='+state+',target=/mid-browser-state','--mount','type=bind,source='+event+',target=/mid-event.json,readonly','--workdir',workspace];
 for(const [key,value] of Object.entries(values))args.push('--env',key+'='+value);
 const verify='node scripts/verify-installer-browser-image.mjs'+(qualification?' --qualification':source?' --source':'');
 args.push('--entrypoint','/bin/bash',IMAGE,'-euo','pipefail','-c',verify+' && '+(qualification||mode==='prepare'?'node scripts/prepare-browser-runtimes.mjs':'npm run test:regressions'));
 return args;
}
export function assertImageReadback(records){
 assert.ok(Array.isArray(records)&&records.length===1);
 const r=records[0];assert.equal(r.Os,'linux');assert.equal(r.Architecture,'amd64');
 assert.ok(Array.isArray(r.RepoDigests)&&r.RepoDigests.includes(IMAGE),'Image digest not observed');
 assert.match(r.Id??'',/^sha256:[a-f0-9]{64}$/);
 return {image:IMAGE,id:r.Id,os:r.Os,architecture:r.Architecture};
}
const checkedDir=p=>{assert.ok(pathSafe(p));assert.equal(realpathSync(p),p);const s=lstatSync(p);assert.ok(s.isDirectory()&&!s.isSymbolicLink());return p};
const checkedFile=p=>{assert.ok(pathSafe(p));assert.equal(realpathSync(p),p);const s=lstatSync(p);assert.ok(s.isFile()&&!s.isSymbolicLink());return s};
const expectedWrappers=['test-favorite-selection-browser-0985189.mjs','test-forecast-display-persistence-0985166.mjs','test-fourteen-css-lazy-0985339.mjs','test-ensemble-plot-browser-0952.mjs'].sort();
// The container is a test process, not an attestation authority. Keep its
// diagnostics byte-for-byte, but never accept foreign execution context or
// authority claims into the host artifact. A missing/HOLD observation stays
// diagnostic-only; the existing actual regression exit status is mandatory.
const observationFlags=['signatureVerified','reuseAuthorized','releaseAuthorized'];
const exactKeys=(value,keys)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).sort().join(',')===[...keys].sort().join(',');
function verifyTimingObservation(observation,report,env,source=false){
 const common=['schema','state',...observationFlags];
 assert.equal(observation?.schema,'mid.regression-execution-observation.v1');
 for(const key of observationFlags)assert.equal(observation[key],false);
 if(observation.state==='HOLD_INCOMPLETE_OR_CHANGED_EXECUTION'){
  assert.ok(exactKeys(observation,common));return;
 }
 assert.equal(observation.state,'EXECUTION_OBSERVED');
 assert.ok(exactKeys(observation,[...common,'phase','runId','attempt','eventSha','workflowSha','jobKey','shard','mapGroup','checkoutSha','executionPlanSha256','results']));
 assert.equal(observation.phase,source?'source':'installer');
 assert.equal(observation.jobKey,source?'heavy_regressions':'verify_heavy');
 for(const [key,value] of [['GITHUB_RUN_ID',observation.runId],['GITHUB_RUN_ATTEMPT',observation.attempt]]){
  assert.match(env[key]??'',/^[1-9]\d*$/);assert.ok(Number.isSafeInteger(value)&&value>0);assert.equal(value,Number(env[key]));
 }
 assert.equal(observation.eventSha,report.eventSha);
 assert.equal(observation.checkoutSha,report.eventSha);
 assert.match(env.GITHUB_WORKFLOW_SHA??'',/^[a-f0-9]{40}$/);assert.equal(observation.workflowSha,env.GITHUB_WORKFLOW_SHA);
 assert.equal(observation.shard,report.shard);assert.equal(observation.mapGroup,report.mapGroup);
 assert.match(observation.executionPlanSha256??'',/^[a-f0-9]{64}$/);
 assert.ok(Array.isArray(observation.results));
 assert.deepEqual(observation.results.map(x=>x.name).sort(),expectedWrappers);
 for(const row of observation.results){
  assert.ok(exactKeys(row,['name','sha256','exitCode']));
  assert.match(row.sha256??'',/^[a-f0-9]{64}$/);
  assert.ok(Number.isSafeInteger(row.exitCode)&&row.exitCode>=0&&row.exitCode<=255);
 }
 assert.equal(observation.results.filter(x=>x.exitCode!==0).length,report.failures);
}
export function copyBrowserTiming(runtime,hostTemp,sha,success,env=process.env,source=false){
 checkedDir(runtime);checkedDir(hostTemp);
 const reports=readdirSync(runtime).filter(n=>/^mid-regression-[A-Za-z0-9]+$/.test(n));
 if(success)assert.equal(reports.length,1,'Missing or ambiguous actual regression receipt');
 if(reports.length!==1)return null;
 const from=checkedDir(join(runtime,reports[0]));
 assert.deepEqual(readdirSync(from),['timings.json'],'Unexpected timing directory member');
 const file=join(from,'timings.json'),stat=checkedFile(file);
 assert.ok(stat.size>0&&stat.size<2097152);
 const bytes=readFileSync(file);
 assert.equal(bytes.length,stat.size);
 const report=JSON.parse(bytes.toString('utf8'));
 const fields=['schema','eventSha','shard','mapGroup','tests','failures','elapsedMs','timings'];
 assert.ok(exactKeys(report,Object.hasOwn(report,'executionObservation')?[...fields,'executionObservation']:fields));
 assert.equal(report.schema,1);
 assert.equal(report.eventSha,sha);assert.equal(report.shard,'heavy-browser-state');assert.equal(report.mapGroup,'');assert.equal(report.tests,4);
 assert.ok(Number.isInteger(report.failures)&&report.failures>=0&&report.failures<=4);
 assert.ok(Number.isFinite(report.elapsedMs)&&report.elapsedMs>=0);
 assert.ok(Array.isArray(report.timings)&&report.timings.every(x=>exactKeys(x,['name','ms'])&&Number.isFinite(x.ms)&&x.ms>=0));
 assert.deepEqual(report.timings.map(x=>x.name).sort(),expectedWrappers);
 if(success)assert.equal(report.failures,0);
 if(Object.hasOwn(report,'executionObservation'))verifyTimingObservation(report.executionObservation,report,env,source);
 const destination=mkdtempSync(join(hostTemp,'mid-regression-'));
 writeFileSync(join(destination,'timings.json'),bytes,{flag:'wx',mode:0o600});
 return destination;
}
// The existing Source upload step stays mandatory. Copy exactly the seven
// original outputs from the private checkout only after the actual test;
// check native identity on the host without granting attestation authority.
const sourceArtifacts=['results.json','shortterm-390-dark-next-utci.png','shortterm-390-dark-next-provider.png','shortterm-390-dark-next-missing.png','shortterm-1024-light-classic-utci.png','shortterm-1024-light-classic-provider.png','shortterm-1024-light-classic-missing.png'].sort();
export function copySourceBrowserArtifacts(copy,workspace,env,event,success){
 checkedDir(copy);checkedDir(workspace);
 const from=join(copy,'artifacts','shortterm-utci-browser');
 if(!existsSync(from)){assert.ok(!success,'Missing original Source browser artifacts');return null;}
 checkedDir(from);const names=readdirSync(from).sort();
 if(!success&&JSON.stringify(names)!==JSON.stringify(sourceArtifacts))return null;
 assert.deepEqual(names,sourceArtifacts,'Unexpected Source artifact inventory');
 const checked=[];
 for(const n of names){
  const file=join(from,n),stat=checkedFile(file);assert.ok(stat.size>0&&stat.size<=32*1024*1024);const b=readFileSync(file);assert.equal(b.length,stat.size);
  if(n==='results.json'){
   const report=JSON.parse(b.toString('utf8'));assert.equal(report.schema,'mid.shortterm-utci-browser-results.v1');
   assert.equal(report.head,env.GITHUB_SHA);assert.equal(report.eventSha,env.GITHUB_SHA);assert.equal(report.sourceHead,event.pull_request.head.sha);
   assert.deepEqual(report.provenance,{kind:'github-pr-synthetic-merge',eventName:'pull_request',signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false});
   assert.equal(report.profiles,24);assert.equal(report.scenarios,168);
  }else assert.deepEqual([...b.subarray(0,8)],[137,80,78,71,13,10,26,10]);
  checked.push([n,b]);
 }
 const parent=join(workspace,'artifacts');
 // The fresh host checkout may not have artifacts/. Create only this fixed,
 // owner-only directory after validating all original bytes; still reject
 // existing symlinks, non-directories and duplicate destinations.
 if(!existsSync(parent))mkdirSync(parent,{mode:0o700});
 checkedDir(parent);
 const destination=join(parent,'shortterm-utci-browser');
 mkdirSync(destination,{mode:0o700});
 for(const [n,b] of checked)writeFileSync(join(destination,n),b,{flag:'wx',mode:0o600});
 return destination;
}
const docker=(args,opts={})=>execFileSync('docker',args,{timeout:180000,stdio:'inherit',...opts});
function main(mode,qualification=false,source=false){
 assert.ok(mode==='prepare'||mode==='test');
 const env=process.env,workspace=checkedDir(env.GITHUB_WORKSPACE),hostTemp=checkedDir(env.RUNNER_TEMP),event=env.GITHUB_EVENT_PATH;
 assert.equal(process.cwd(),workspace);
 checkedFile(event);assert.ok(event.startsWith(hostTemp+'/')&&checkedFile(event).size<1048576);
 const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',timeout:10000}).trim(),eventData=qualification||source?JSON.parse(readFileSync(event,'utf8')):undefined;
 if(qualification)assertBrowserQualificationHost(env,head,eventData);else if(source){assertSourceBrowserHost(env,head,eventData);assertSourceBrowserParents(execFileSync('git',['cat-file','-p',head],{encoding:'utf8',timeout:10000,maxBuffer:1048576}),eventData);}else assertInstallerBrowserHost(env,head);
 const scratch=join(hostTemp,'mid-browser-isolation-'+env.GITHUB_RUN_ID+'-'+env.GITHUB_RUN_ATTEMPT),state=join(scratch,'state'),runtime=join(state,'runtime'),copy=join(scratch,'checkout');
 const credit=mode==='test'&&!qualification&&!source&&sourceGateCredit(env);
 if(credit){rmSync(scratch,{recursive:true,force:true});console.log('Source-Gate '+credit+' bestätigt denselben Git-Tree: heavy-browser-state nicht wiederholt.');return;}
 const imageReadback=()=>assertImageReadback(JSON.parse(docker(['image','inspect',IMAGE],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:10000,maxBuffer:1048576})));
 if(mode==='prepare'){
  mkdirSync(scratch,{mode:0o700});mkdirSync(state,{mode:0o700});mkdirSync(join(state,'home'),{mode:0o700});mkdirSync(runtime,{mode:0o700});
  const config=mkdtempSync(join(hostTemp,'mid-browser-registry-'));
  try{
   assert.ok(env.GH_TOKEN&&env.GITHUB_ACTOR,'Ephemeral read-only registry authentication required');
   const authEnv={...env,DOCKER_CONFIG:config};
   const login=spawnSync('docker',['login','ghcr.io','--username',env.GITHUB_ACTOR,'--password-stdin'],{input:env.GH_TOKEN+'\n',env:authEnv,stdio:['pipe','ignore','pipe'],timeout:30000});
   assert.equal(login.status,0,'Registry login failed');
   // Reverify original protected image provenance on the host, never in the browser container.
   execFileSync('gh',['attestation','verify','oci://'+IMAGE,'--repo','MeteoMartini/MID','--signer-workflow','MeteoMartini/MID/.github/workflows/release-train-preflight.yml','--source-digest','f1e005b2cfdd99851a150f85b33f5a73d9a26f28','--signer-digest','f1e005b2cfdd99851a150f85b33f5a73d9a26f28'],{env:authEnv,stdio:'inherit',timeout:90000});
   docker(['pull','--platform','linux/amd64',IMAGE],{env:authEnv});
  }finally{rmSync(config,{recursive:true,force:true})}
 }else{
  checkedDir(scratch);checkedDir(state);checkedDir(join(state,'home'));checkedDir(runtime);
  assert.ok(checkedFile(join(scratch,'prepared')).size<1024);
  assert.deepEqual(JSON.parse(readFileSync(join(scratch,'prepared'),'utf8')),imageReadback());
  // Copy the post-consumer checkout, including the actual verified payload
  // (or independently rebuilt dist). No original workspace is mounted rw.
  // This is a local copy only, not a second application build or transport.
  mkdirSync(copy,{mode:0o700});
  execFileSync('cp',['-a','--reflink=auto','--',workspace+'/.',copy],{stdio:'inherit',timeout:90000});
  assert.equal(execFileSync('git',['-C',copy,'rev-parse','HEAD'],{encoding:'utf8',timeout:10000}).trim(),env.GITHUB_SHA);
  if(source)assert.ok(!existsSync(join(copy,'artifacts','shortterm-utci-browser')),'Source browser outputs must be fresh');
 }
 const observed=imageReadback();
 const args=browserDockerArgs({env,workspace,scratch,event,uid:process.getuid(),gid:process.getgid(),mode,qualification,source,eventData});
 // docker run does not inherit host env; the arguments explicitly allowlist CI
 // provenance and public Vite inputs, and contain no token, socket or host HOME.
 let success=false;
 try{
  docker(args,{timeout:mode==='prepare'||qualification?240000:840000});
  if(mode==='prepare')writeFileSync(join(scratch,'prepared'),JSON.stringify(observed),{flag:'wx',mode:0o600});
  success=true;
 }finally{
  if(mode==='test'){
   try{
    if(!qualification)copyBrowserTiming(runtime,hostTemp,env.GITHUB_SHA,success,env,source);
    if(source)copySourceBrowserArtifacts(copy,workspace,env,eventData,success);
    const summary=join(state,'summary.md');
    if(existsSync(summary)&&checkedFile(summary).size<65536&&env.GITHUB_STEP_SUMMARY)appendFileSync(env.GITHUB_STEP_SUMMARY,readFileSync(summary));
   }finally{rmSync(scratch,{recursive:true,force:true});}
  }
 }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 assert.equal(process.argv.length,3);
 if(process.argv[2]==='qualify'){
  main('prepare',true);main('test',true);
  console.log(JSON.stringify({schema:'mid.browser-isolation-qualification.v1',image:IMAGE,headSha:process.env.GITHUB_SHA,actualEngines:['chromium','webkit'],isolatedReadOnlyPrepare:true,isolatedPrivateCopySmoke:true,qualificationOnly:true,releaseAuthorized:false}));
 }else if(process.argv[2]==='source-prepare'||process.argv[2]==='source-test')main(process.argv[2].slice(7),false,true);
 else main(process.argv[2]);
}
