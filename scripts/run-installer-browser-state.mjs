import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {existsSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,realpathSync,renameSync,rmSync,appendFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {IMAGE,assertInstallerBrowserHost} from './verify-installer-browser-image.mjs';

const contextFields=['GITHUB_ACTIONS','GITHUB_REPOSITORY','GITHUB_REPOSITORY_ID','GITHUB_WORKFLOW_REF','GITHUB_WORKFLOW_SHA','GITHUB_EVENT_NAME','GITHUB_REF','GITHUB_REF_PROTECTED','GITHUB_JOB','GITHUB_SHA','GITHUB_RUN_ID','GITHUB_RUN_ATTEMPT','MID_REGRESSION_SHARD','MID_MAP_QA_SHARD','MID_REGRESSION_VERBOSE'];
const publicInputs=['VITE_METAR_PROXY_URL','VITE_ALERT_PROXY_URL','VITE_RADAR_PROXY_URL','VITE_WORKER_SAME_ORIGIN_PATH','VITE_WORKER_FALLBACK_URLS','VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN','VITE_POSTHOG_PROJECT_TOKEN','VITE_POSTHOG_HOST'];
const runtimeFields={MID_BROWSER_RUNTIME_PROFILE:'qualified-immutable-v1',MID_INSTALLER_BROWSER_IMAGE:IMAGE,HOME:'/mid-browser-state/home',RUNNER_TEMP:'/mid-browser-state',GITHUB_EVENT_PATH:'/mid-event.json',GITHUB_STEP_SUMMARY:'/mid-browser-state/summary.md',CI:'true'};
const pathSafe=p=>typeof p==='string'&&/^\/[A-Za-z0-9_.\/-]+$/.test(p)&&!p.split('/').includes('..')&&!p.includes('//');
export function browserDockerArgs({env,workspace,scratch,event,uid,gid,mode}){
 assertInstallerBrowserHost(env,env.GITHUB_SHA);
 for(const p of [workspace,scratch,event])assert.ok(pathSafe(p),'Unsafe mount path');
 assert.ok(Number.isInteger(uid)&&uid>0&&Number.isInteger(gid)&&gid>0);
 assert.ok(mode==='prepare'||mode==='test');
 const values={...Object.fromEntries(contextFields.map(k=>[k,env[k]??''])),...runtimeFields,GITHUB_WORKSPACE:workspace,...(mode==='test'?Object.fromEntries(publicInputs.map(k=>[k,env[k]??''])):{})};
 for(const value of Object.values(values))assert.ok(typeof value==='string'&&!/[\r\n\0]/.test(value));
 const args=['run','--rm','--pull=never','--platform','linux/amd64','--user',uid+':'+gid,'--cap-drop=ALL','--security-opt=no-new-privileges','--shm-size=1g','--mount','type=bind,source='+workspace+',target='+workspace+(mode==='prepare'?',readonly':''),'--mount','type=bind,source='+scratch+',target=/mid-browser-state','--mount','type=bind,source='+event+',target=/mid-event.json,readonly','--workdir',workspace];
 for(const [key,value] of Object.entries(values))args.push('--env',key+'='+value);
 args.push('--entrypoint','/bin/bash',IMAGE,'-euo','pipefail','-c',mode==='prepare'?'node scripts/verify-installer-browser-image.mjs && node scripts/prepare-browser-runtimes.mjs':'node scripts/verify-installer-browser-image.mjs && npm run test:regressions');
 return args;
}
export function assertImageReadback(records){
 assert.ok(Array.isArray(records)&&records.length===1);
 const r=records[0];assert.equal(r.Os,'linux');assert.equal(r.Architecture,'amd64');
 assert.ok(Array.isArray(r.RepoDigests)&&r.RepoDigests.includes(IMAGE),'Image digest not observed');
}
const checkedDir=p=>{assert.ok(pathSafe(p));assert.equal(realpathSync(p),p);const s=lstatSync(p);assert.ok(s.isDirectory()&&!s.isSymbolicLink());return p};
const checkedFile=p=>{assert.ok(pathSafe(p));assert.equal(realpathSync(p),p);const s=lstatSync(p);assert.ok(s.isFile()&&!s.isSymbolicLink());return s};
const docker=(args,opts={})=>execFileSync('docker',args,{timeout:180000,stdio:'inherit',...opts});
function main(mode){
 assert.ok(mode==='prepare'||mode==='test');
 const env=process.env,workspace=checkedDir(env.GITHUB_WORKSPACE),hostTemp=checkedDir(env.RUNNER_TEMP),event=env.GITHUB_EVENT_PATH;
 assert.equal(process.cwd(),workspace);assertInstallerBrowserHost(env,execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',timeout:10000}).trim());
 checkedFile(event);assert.ok(event.startsWith(hostTemp+'/')&&checkedFile(event).size<1048576);
 const scratch=join(hostTemp,'mid-browser-isolation-'+env.GITHUB_RUN_ID+'-'+env.GITHUB_RUN_ATTEMPT);
 const imageReadback=()=>assertImageReadback(JSON.parse(docker(['image','inspect',IMAGE],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:10000,maxBuffer:1048576})));
 if(mode==='prepare'){
  mkdirSync(scratch,{mode:0o700});mkdirSync(join(scratch,'home'),{mode:0o700});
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
  checkedDir(scratch);checkedDir(join(scratch,'home'));
  assert.equal(checkedFile(join(scratch,'prepared')).size,IMAGE.length);
  assert.equal(readFileSync(join(scratch,'prepared'),'utf8'),IMAGE);
 }
 imageReadback();
 const args=browserDockerArgs({env,workspace,scratch,event,uid:process.getuid(),gid:process.getgid(),mode});
 // docker run does not inherit host env; the arguments explicitly allowlist CI
 // provenance and public Vite inputs, and contain no token, socket or host HOME.
 let success=false;
 try{
  docker(args,{timeout:mode==='prepare'?240000:840000});
  if(mode==='prepare')writeFileSync(join(scratch,'prepared'),IMAGE,{flag:'wx',mode:0o600});
  success=true;
 }finally{
  if(mode==='test'){
   const reports=readdirSync(scratch).filter(n=>/^mid-regression-[A-Za-z0-9]+$/.test(n));
   if(success)assert.equal(reports.length,1,'Missing or ambiguous actual regression receipt');
   if(reports.length===1){
    const from=checkedDir(join(scratch,reports[0]));
    assert.ok(checkedFile(join(from,'timings.json')).size<2097152);
    const report=JSON.parse(readFileSync(join(from,'timings.json'),'utf8'));
    assert.equal(report.eventSha,env.GITHUB_SHA);assert.equal(report.shard,'heavy-browser-state');assert.equal(report.mapGroup,'');assert.equal(report.tests,4);
    if(success)assert.equal(report.failures,0);
    const destination=join(hostTemp,reports[0]);assert.ok(!existsSync(destination));renameSync(from,destination);
   }
   const summary=join(scratch,'summary.md');
   if(existsSync(summary)&&checkedFile(summary).size<65536&&env.GITHUB_STEP_SUMMARY)appendFileSync(env.GITHUB_STEP_SUMMARY,readFileSync(summary));
   rmSync(scratch,{recursive:true,force:true});
  }
 }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main(process.argv[2]);
