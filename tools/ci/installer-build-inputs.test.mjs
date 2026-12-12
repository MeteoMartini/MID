import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,symlink,chmod} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {prepareInstallerBuildInputs,verifyInstallerBuildInputs,verifyInstallerInputsAfterCanonicalBuild,preparedSnapshot,installerSourceInventory,captureInputs,assertPreparedSnapshot} from './build-parity.mjs';
async function fixture({target=true,transport=true,hostEnv=process.env}={}){
 const root=await mkdtemp(path.join(tmpdir(),'mid-installer-input-')),from='0.9.85.572',to='0.9.85.573';
 const write=async(p,v)=>{await mkdir(path.dirname(path.join(root,p)),{recursive:true});await writeFile(path.join(root,p),typeof v==='string'?v:JSON.stringify(v,null,2)+'\n');};
 const git=(...args)=>execFileSync('git',args,{cwd:root,stdio:'pipe'});
 const pkg={version:from,scripts:{prebuild:'node prebuild.mjs'}},lock={version:from,packages:{'':{version:from}}};
 await write('package.json',pkg);await write('package-lock.json',lock);
 await write('MID_IOS_STATUS.json',{releaseVersion:from,updatedAt:'2026-12-05T00:00:00.000Z',other:1});
 await write('source.js','source');await write('.gitignore','node_modules/\nignored-input.txt\n');
 await write('dist/old.js','old output');await write('ios/App/App/public/old.js','old iOS output');
 if(target)await write('MID_RELEASE_TARGET.json',{fromVersion:from,toVersion:to,requireSourceOfTruth:true});
 if(transport)await write('MID-professional-replacement.zip','opaque transport fixture');
 await write('prebuild.mjs',`import {existsSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
if(!existsSync('MID_RELEASE_TARGET.json'))process.exit(0);
const t=JSON.parse(readFileSync('MID_RELEASE_TARGET.json')),p=JSON.parse(readFileSync('package.json')),l=JSON.parse(readFileSync('package-lock.json')),s=JSON.parse(readFileSync('MID_IOS_STATUS.json'));
p.version=t.toVersion;l.version=t.toVersion;l.packages[''].version=t.toVersion;s.releaseVersion=t.toVersion;s.updatedAt='2026-12-05T00:01:00.000Z';
for(const [n,v] of [['package.json',p],['package-lock.json',l],['MID_IOS_STATUS.json',s]])writeFileSync(n,JSON.stringify(v,null,2)+'\\n');
unlinkSync('MID_RELEASE_TARGET.json');`);
 git('init','-q','--template=');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');git('add','.');git('-c','commit.gpgsign=false','commit','-qm','original');
 if(transport)await rm(path.join(root,'MID-professional-replacement.zip'));
 await rm(path.join(root,'dist'),{recursive:true});await rm(path.join(root,'ios/App/App/public'),{recursive:true});
 // A synthetic Legacy repository owns its transport context. The real native
 // Installer identity belongs to the outer production checkout, never this fixture.
 const env={...hostEnv,MID_RELEASE_TRANSPORT:'legacy-zip-v1',MID_RELEASE_IDENTITY_JSON:'',ImageVersion:'fixture-image-1'};
 return {root,from,to,write,git,env,cleanup:()=>rm(root,{recursive:true,force:true})};
}
test('Legacy fixture isolates native host identity without changing the production environment',async()=>{
 const hostEnv={...process.env,MID_RELEASE_TRANSPORT:'git-tree-v2',MID_RELEASE_IDENTITY_JSON:'outer-production-identity'};
 const f=await fixture({hostEnv});try{
  assert.equal(f.env.MID_RELEASE_TRANSPORT,'legacy-zip-v1');assert.equal(f.env.MID_RELEASE_IDENTITY_JSON,'');
  const r=await prepareInstallerBuildInputs(f.root,f.env);
  assert.equal((await verifyInstallerBuildInputs(r,f.root,f.env)).preparedVersion,f.to);
  assert.equal(hostEnv.MID_RELEASE_TRANSPORT,'git-tree-v2');assert.equal(hostEnv.MID_RELEASE_IDENTITY_JSON,'outer-production-identity');
 }finally{await f.cleanup();}
});
test('Installer uses the actual canonical prebuild and proves complete prepared inputs with original transport identity',async()=>{
 const f=await fixture();try{
  await assert.rejects(captureInputs(f.root,f.env),/clean/);
  const record=await prepareInstallerBuildInputs(f.root,f.env),m=await verifyInstallerBuildInputs(record,f.root,f.env);
  assert.equal(m.preparedVersion,f.to);assert.equal(m.sourceSha,f.git('rev-parse','HEAD').toString().trim());
  assert.ok(record.preparation.sourceInventoryFiles>=6);assert.match(record.preparation.sourceInventorySha256,/^[a-f0-9]{64}$/);
  await f.write('dist/new.js','new output');await f.write('ios/App/App/public/new.js','copied output');
  await f.write('artifacts/dependency-audit.json',{diagnostic:true});
  await f.write('ios/App/App/capacitor.config.json',{generated:true});await f.write('ios/App/App/config.xml','generated');
  assert.deepEqual(await verifyInstallerBuildInputs(record,f.root,f.env),m);
  await assert.rejects(preparedSnapshot(f.root,f.to,{allowOutput:true}),/path|untracked/);
 }finally{await f.cleanup();}
});
test('already-versioned legacy Installer input retains complete source equality without a target',async()=>{
 const f=await fixture({target:false});try{
  const r=await prepareInstallerBuildInputs(f.root,f.env);assert.ok(r.legacySourceInventory);
  assert.equal((await verifyInstallerBuildInputs(r,f.root,f.env)).sourceSha,r.original.sourceSha);
  await f.write('ignored-input.txt','hidden mutation');await assert.rejects(verifyInstallerBuildInputs(r,f.root,f.env),/source changed/);
 }finally{await f.cleanup();}
});
for(const [name,mutate] of [
 ['source bytes',async f=>f.write('source.js','changed')],
 ['lockfile semantics',async f=>{const p=JSON.parse(await readFile(path.join(f.root,'package-lock.json')));p.extra=true;await f.write('package-lock.json',p);}],
 ['unknown source',async f=>f.write('other.js','new')],
 ['ignored source',async f=>f.write('ignored-input.txt','new')],
 ['source mode',async f=>chmod(path.join(f.root,'source.js'),0o755)],
 ['source symlink',async f=>{await rm(path.join(f.root,'source.js'));await symlink('package.json',path.join(f.root,'source.js'));}],
 ['iOS metadata',async f=>{const p=JSON.parse(await readFile(path.join(f.root,'MID_IOS_STATUS.json')));p.other=2;await f.write('MID_IOS_STATUS.json',p);}],
 ['iOS exact execution time',async f=>{const p=JSON.parse(await readFile(path.join(f.root,'MID_IOS_STATUS.json')));p.updatedAt='2026-12-05T00:02:00.000Z';await f.write('MID_IOS_STATUS.json',p);}]
])test('Installer denies '+name+' after capture before payload reuse',async()=>{
 const f=await fixture();try{const r=await prepareInstallerBuildInputs(f.root,f.env);await mutate(f);await assert.rejects(verifyInstallerBuildInputs(r,f.root,f.env));}finally{await f.cleanup();}
});
for(const [name,change] of [
 ['missing committed transport',async()=>{}],
 ['unrelated changed source',async f=>f.write('source.js','changed')],
 ['unexpected untracked source',async f=>f.write('other.js','new')],
 ['restored transport file',async f=>f.write('MID-professional-replacement.zip','must remain absent')],
 ['audit symlink',async f=>{await mkdir(path.join(f.root,'artifacts'));await symlink('../package.json',path.join(f.root,'artifacts/dependency-audit.json'));}]
])test('Installer initial capture rejects '+name,async()=>{
 const f=await fixture({transport:name!=='missing committed transport'});try{await change(f);await assert.rejects(prepareInstallerBuildInputs(f.root,f.env));}finally{await f.cleanup();}
});
test('normalized source inventory excludes only the specified outputs and explicit iOS timestamp',async()=>{
 const f=await fixture();try{
  await prepareInstallerBuildInputs(f.root,f.env);const a=await installerSourceInventory(f.root,f.to);
  const s=JSON.parse(await readFile(path.join(f.root,'MID_IOS_STATUS.json')));s.updatedAt='2026-12-05T00:03:00.000Z';await f.write('MID_IOS_STATUS.json',s);
  assert.deepEqual(await installerSourceInventory(f.root,f.to),a);
  await f.write('ignored-input.txt','still a source input');assert.notDeepEqual(await installerSourceInventory(f.root,f.to),a);
 }finally{await f.cleanup();}
});
test('source inventory rejects foreign version types and symlink roots',async()=>{
 const f=await fixture();try{
  await prepareInstallerBuildInputs(f.root,f.env);
  await assert.rejects(installerSourceInventory(f.root,[f.to]));
  const alias=f.root+'-link';await symlink(f.root,alias);try{await assert.rejects(installerSourceInventory(alias,f.to),/root/);}finally{await rm(alias);}
 }finally{await f.cleanup();}
});
test('output name prefixes cannot hide additional source inputs',async()=>{
 const f=await fixture();try{
  await prepareInstallerBuildInputs(f.root,f.env);const a=await installerSourceInventory(f.root,f.to);
  await f.write('artifacts/dependency-audit.json.extra','source');await f.write('dist-extra/code.js','source');
  assert.notDeepEqual(await installerSourceInventory(f.root,f.to),a);
 }finally{await f.cleanup();}
});
test('source inventory refuses directory links and oversized files without reading their content',async()=>{
 const f=await fixture();try{
  await prepareInstallerBuildInputs(f.root,f.env);await symlink('ios',path.join(f.root,'linked-dir'));
  await assert.rejects(installerSourceInventory(f.root,f.to),/links/);await rm(path.join(f.root,'linked-dir'));
  const {open}=await import('node:fs/promises'),handle=await open(path.join(f.root,'oversized.bin'),'wx');try{await handle.truncate(100000001);}finally{await handle.close();}
  await assert.rejects(installerSourceInventory(f.root,f.to),/budget/);
 }finally{await f.cleanup();}
});
test('normal npm build may repeat canonical prebuild without skipping lifecycle hooks',async()=>{
 const f=await fixture();try{
  const record=await prepareInstallerBuildInputs(f.root,f.env),s=JSON.parse(await readFile(path.join(f.root,'MID_IOS_STATUS.json')));
  await f.write('MID_IOS_STATUS.json',{...s,updatedAt:'2026-12-05T00:02:00.000Z'});
  await assert.rejects(verifyInstallerBuildInputs(record,f.root,f.env));
  const m=await verifyInstallerInputsAfterCanonicalBuild(record,f.root,f.env);assert.equal(m.preparedVersion,f.to);
  await f.write('MID_IOS_STATUS.json',{...s,updatedAt:'2026-12-05T00:02:00.000Z',other:2});
  await assert.rejects(verifyInstallerInputsAfterCanonicalBuild(record,f.root,f.env));
 }finally{await f.cleanup();}
});

test('native canonical Installer inputs require the exact Git identity and no committed ZIP',async()=>{
 const f=await fixture({transport:false});try{
  const merge=f.git('rev-parse','HEAD').toString().trim(),tree=f.git('rev-parse','HEAD^{tree}').toString().trim();
  const identity={schema:'mid.release-identity.v2',repository:'MeteoMartini/MID',repositoryId:1305110795,version:f.to,pr:100,baseSha:'1'.repeat(40),headSha:'2'.repeat(40),mergeSha:merge,mergeTreeSha:tree,workflowSha:'1'.repeat(40),sourceRunId:600,sourceAttempt:1,transport:{kind:'git-tree-v2',eventSha:merge,projection:'mid.prebuild-source.v1',sourceInventorySha256:'c'.repeat(64),sourcePaths:12}};
  const env={...f.env,MID_RELEASE_TRANSPORT:'git-tree-v2',MID_RELEASE_IDENTITY_JSON:JSON.stringify(identity)};
  assert.equal(f.git('ls-tree','HEAD','--','MID-professional-replacement.zip').toString(),'');
  for(const patch of [
   {MID_RELEASE_IDENTITY_JSON:''},
   {MID_RELEASE_IDENTITY_JSON:JSON.stringify({...identity,mergeTreeSha:'4'.repeat(40)})},
   {MID_RELEASE_TRANSPORT:'legacy-zip-v1'},
   {MID_RELEASE_TRANSPORT:'unknown'},
  ])await assert.rejects(prepareInstallerBuildInputs(f.root,{...env,...patch}));
  const record=await prepareInstallerBuildInputs(f.root,env),manifest=await verifyInstallerBuildInputs(record,f.root,env);
  assert.equal(manifest.sourceSha,merge);assert.equal(manifest.treeSha,tree);assert.equal(manifest.preparedVersion,f.to);
  await assert.rejects(verifyInstallerBuildInputs(record,f.root,{...env,MID_RELEASE_IDENTITY_JSON:''}));
  await f.write('source.js','foreign native source');await assert.rejects(verifyInstallerBuildInputs(record,f.root,env));
 }finally{await f.cleanup();}
});
