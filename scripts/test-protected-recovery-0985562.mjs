// Mandatory regression entry: semantic controller counterexamples, no credentials.
await import('../tools/recovery/controller.test.mjs');
await import('../tools/recovery/apt-prefetch.test.mjs');

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('GitHub runner context is confined to step scopes, never job-level env',async()=>{
 const w=await readFile(new URL('../ci/github/workflows/release-train-preflight.yml',import.meta.url),'utf8');
 for(const body of w.split(/^  [a-z_]+:\n/m).slice(1))assert.doesNotMatch(body.split('    steps:')[0],/runner\./);
 assert.match(w,/MID_RECOVERY_PHASE: execute\n          MID_RECOVERY_RESULT: \$\{\{ runner.temp \}\}/);
});

import {mkdtemp,mkdir,writeFile,symlink,realpath,rm,cp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {copyNodeRuntime} from '../tools/recovery/publish-ab-image.mjs';
test('Node runtime transport preserves npm/npx relocatability and detects host-bound links',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'mid-node-copy-')),source=path.join(root,'source'),old=path.join(root,'old-copy'),fixed=path.join(root,'fixed-copy');
 try{
  await mkdir(path.join(source,'bin'),{recursive:true});await mkdir(path.join(source,'lib/node_modules/npm/bin'),{recursive:true});
  for(const name of ['npm','npx']){await writeFile(path.join(source,'lib/node_modules/npm/bin',name+'-cli.js'),'fixture');await symlink('../lib/node_modules/npm/bin/'+name+'-cli.js',path.join(source,'bin',name));}
  // Reproduce the actual native failure: default cp binds links to source host.
  await cp(source,old,{recursive:true});assert.equal(await realpath(path.join(old,'bin/npm')),await realpath(path.join(source,'bin/npm')));
  await copyNodeRuntime(source,fixed);await rm(source,{recursive:true});
  for(const name of ['npm','npx'])assert.equal(await realpath(path.join(fixed,'bin',name)),path.join(fixed,'lib/node_modules/npm/bin',name+'-cli.js'));
  const foreign=path.join(root,'foreign');await writeFile(foreign,'foreign');await rm(path.join(fixed,'bin/npm'));await symlink(foreign,path.join(fixed,'bin/npm'));
  await assert.rejects(copyNodeRuntime(fixed,path.join(root,'rejected')),/Non-relocatable/);
  const external=path.join(root,'external-npm'),nested=path.join(root,'nested-link');
  await mkdir(path.join(external,'bin'),{recursive:true});await mkdir(path.join(nested,'bin'),{recursive:true});await mkdir(path.join(nested,'lib/node_modules'),{recursive:true});
  for(const name of ['npm','npx']){await writeFile(path.join(external,'bin',name+'-cli.js'),'external');await symlink('../lib/node_modules/npm/bin/'+name+'-cli.js',path.join(nested,'bin',name));}
  await symlink(external,path.join(nested,'lib/node_modules/npm'));
  await assert.rejects(copyNodeRuntime(nested,path.join(root,'nested-rejected')),/Non-relocatable/);
 }finally{await rm(root,{recursive:true,force:true})}
});
