import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
const script=new URL('../cloudflare/worker_semantic_diff.mjs',import.meta.url).pathname;
test('original Installer detects data authority activation without inventing JavaScript changes',()=>{
 const dir=mkdtempSync(join(tmpdir(),'mid-worker-authority-'));
 try{
  const git=(...args)=>execFileSync('git',args,{cwd:dir,stdio:'pipe'});
  git('init','-q');git('config','user.email','fixture@example.invalid');git('config','user.name','MID fixture');
  mkdirSync(join(dir,'contracts'));const authority={repository:'MeteoMartini/MID-Data',publisherSha:'a'.repeat(40),activationQualified:false};
  writeFileSync(join(dir,'contracts/ruc-data-publisher.json'),JSON.stringify(authority));writeFileSync(join(dir,'old.js'),"const WORKER_VERSION='1';\nconst logic=true;\n");writeFileSync(join(dir,'new.js'),"const WORKER_VERSION='2';\nconst logic=true;\n");
  git('add','.');git('commit','-qm','fixture');git('update-ref','refs/remotes/origin/mid-stable',git('rev-parse','HEAD').toString().trim());
  let mode='';
  const run=()=>spawnSync(process.execPath,[script,'old.js','new.js'],{cwd:dir,encoding:'utf8',env:{...process.env,GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_JOB:'install_build',GITHUB_REF:'refs/heads/main',MID_RUC_DATA_PLANE_MODE:mode}});
  let r=run();assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).changed,false);
  writeFileSync(join(dir,'contracts/ruc-data-publisher.json'),JSON.stringify({...authority,activationQualified:true}));assert.notEqual(run().status,0);mode='independent-v1';r=run();assert.equal(r.status,0,r.stderr);const proof=JSON.parse(r.stdout);assert.equal(proof.changed,true);assert.equal(proof.configurationChanged,true);assert.equal(proof.beforeHash,proof.afterHash);
  const prior={publisherSha:'b'.repeat(40),decoderSha:'c'.repeat(40),manifestSha256:'d'.repeat(64),run:'2026-12-14T18:00:00Z',runId:49368471915,runAttempt:1};
  const active={...authority,activationQualified:true};
  writeFileSync(join(dir,'contracts/ruc-data-publisher.json'),JSON.stringify({...active,previousFast:prior}));
  git('add','contracts/ruc-data-publisher.json');git('commit','-qm','pin transitional original');git('update-ref','refs/remotes/origin/mid-stable',git('rev-parse','HEAD').toString().trim());
  r=run();assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).configurationChanged,false);
  writeFileSync(join(dir,'contracts/ruc-data-publisher.json'),JSON.stringify(active));
  r=run();assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).configurationChanged,true);assert.equal(JSON.parse(r.stdout).changed,true);

  writeFileSync(join(dir,'contracts/ruc-data-publisher.json'),JSON.stringify({...active,previousFast:prior,publisherProfiles:['e'.repeat(64)]}));
  r=run();assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).configurationChanged,true);
  writeFileSync(join(dir,'contracts/ruc-data-publisher.json'),JSON.stringify({...active,publisherProfiles:[['e'.repeat(64)]]}));assert.notEqual(run().status,0);
  writeFileSync(join(dir,'contracts/ruc-data-publisher.json'),JSON.stringify({...active,previousFast:prior,publisherAuthoritySignerSha:'e'.repeat(40)}));
  r=run();assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).configurationChanged,true);
  writeFileSync(join(dir,'contracts/ruc-data-publisher.json'),JSON.stringify({...active,publisherAuthoritySignerSha:'foreign'}));assert.notEqual(run().status,0);
  writeFileSync(join(dir,'contracts/ruc-data-publisher.json'),JSON.stringify({...authority,publisherSha:'foreign'}));assert.notEqual(run().status,0);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
