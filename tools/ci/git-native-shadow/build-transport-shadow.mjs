import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {extractInstallerStep} from './installer-transport-shadow.mjs';

const version='0.9.85.598', sha=/^[a-f0-9]{40}$/, digest=/^[a-f0-9]{64}$/;
const pinned=Object.freeze({
  '.github/workflows/install-mid.yml':'f19bca35799d1b7402153fccde7c0e74f6fbb18f',
  'tools/ci/build-parity.mjs':'46bdbb399ca6cf0830722dca4a5de2ccf94f9cdd',
  'tools/ci/release-build-inputs.mjs':'d5ba37a7230fac6e5e9ac2d253a59990d5b7ffda',
  'scripts/prepare-release-repository.mjs':'077f44882a991b67368eb9f245408b9a3f6e48d7',
  'scripts/sync-version.mjs':'10af2be8d1e02f147c89496e463e6598ae2adcc4',
  'MID_RELEASE_TARGET.json':'d38c93adbf0e0a62c4f08436d608608a08d5219a',
  'package.json':'ba3be60cdde5f7cd657149cb878eec1844a47e06',
});
export const publicInputKeys=Object.freeze(['VITE_METAR_PROXY_URL','VITE_ALERT_PROXY_URL',
  'VITE_RADAR_PROXY_URL','VITE_WORKER_SAME_ORIGIN_PATH','VITE_WORKER_FALLBACK_URLS',
  'VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN','VITE_POSTHOG_PROJECT_TOKEN','VITE_POSTHOG_HOST']);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const readJson=(root,file)=>JSON.parse(readFileSync(join(root,file),'utf8'));

// No production variables or token values: exercise the canonical input resolver
// with an explicit, identical empty/public diagnostic profile in both roots.
export function parseDiagnosticInputs(text) {
  const rows=text.trimEnd().split('\n'), out={};
  assert.equal(rows.length,publicInputKeys.length);
  for(const row of rows){
    const at=row.indexOf('='), key=row.slice(0,at), value=row.slice(at+1);
    assert.ok(at>0 && publicInputKeys.includes(key) && !Object.hasOwn(out,key));
    assert.equal(value,key==='VITE_WORKER_SAME_ORIGIN_PATH'?'/api/mid-worker':'');
    out[key]=value;
  }
  return out;
}

export function compareTransportBuilds(legacy,direct,historical) {
  assert.match(historical.package,sha);assert.match(historical.merge,sha);
  assert.notEqual(historical.package,historical.merge);
  const a=legacy.manifest,b=direct.manifest;
  for(const [record, event, tree] of [[legacy,historical.package,historical.packageTree],[direct,historical.merge,historical.tree]]){
    const m=record.manifest;
    assert.equal(m.schema,'mid.build-parity.v1');assert.equal(m.releaseAuthorized,false);
    assert.equal(m.inputs.sourceSha,event);assert.equal(m.inputs.treeSha,tree);
    assert.equal(m.identity.sourceGitSha,event);assert.equal(m.identity.version,version);
    assert.equal(m.inputs.preparedVersion,version);assert.equal(m.inputs.node,'v24.24.0');
    assert.match(m.inputs.preparedLockSha,digest);assert.match(m.inputs.preparedTreeSha256,digest);
    assert.match(record.prepared.sourceInventorySha256,digest);
    assert.match(record.prepared.exactSha256,digest);
    assert.equal(record.prepared.version,version);
  }
  // The actual source identities stay distinct. Do not rewrite either manifest
  // or use compareBuilds (whose same-source contract must remain strict).
  const without=(obj,keys)=>Object.fromEntries(Object.entries(obj).filter(([k])=>!keys.includes(k)));
  assert.deepEqual(without(a.inputs,['sourceSha','treeSha']),without(b.inputs,['sourceSha','treeSha']));
  assert.deepEqual(without(legacy.prepared,['exactSha256']),without(direct.prepared,['exactSha256']));
  assert.deepEqual(without(a.identity,['sourceGitSha','builtAtUtc']),without(b.identity,['sourceGitSha','builtAtUtc']));
  const payload=m=>m.files.filter(f=>f.path!=='mid-build-identity.json').sort((x,y)=>x.path<y.path?-1:x.path>y.path?1:0);
  assert.deepEqual(payload(a),payload(b),'Production payload bytes differ');
  assert.ok(payload(a).some(f=>f.path.startsWith('assets/')&&f.path.endsWith('.js')));
  for(const m of [a,b])assert.equal(m.files.filter(f=>f.path==='mid-build-identity.json').length,1);
  return {schema:'mid.git-native-build-shadow.v1',diagnosticOnly:true,releaseAuthorized:false,reuseAuthorized:false,
    signatureVerified:false,preparedParity:true,payloadParity:true,fullArtifactParity:false,
    sourceIdentityDiffers:true,version,files:payload(a).length,bytes:payload(a).reduce((n,f)=>n+f.bytes,0),
    assetsSha256:a.identity.assetsSha256,preparedLockSha:a.inputs.preparedLockSha,
    preparedSourceSha256:legacy.prepared.sourceInventorySha256,
    observations:[legacy,direct].map(x=>({event:x.manifest.inputs.sourceSha,tree:x.manifest.inputs.treeSha,
      exactPreparationSha256:x.prepared.exactSha256,identity:x.manifest.identity,
      identityFileSha256:x.manifest.files.find(f=>f.path==='mid-build-identity.json').sha256})),
    toolchain:without(a.inputs,['sourceSha','treeSha']),
    limitations:['Historical same-run public diagnostic Vite inputs, not production variables.',
      'Original local build and byte inventory; no upload/download, native signer or deployment authority.']};
}

// Invoke the original helpers in a fresh Node process with the isolated environment.
// For direct Git, explicitly use the non-Installer snapshot verifier: the existing
// Installer verifier requires a ZIP in the immutable Git commit and must NOT be bypassed.
const observe=String.raw`
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
const [phase,mode,receipt]=process.argv.slice(1),root=process.cwd();
const p=await import(pathToFileURL(join(root,'tools/ci/build-parity.mjs')));
const hash=b=>createHash('sha256').update(b).digest('hex');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const read=f=>JSON.parse(readFileSync(join(root,f),'utf8'));
const state=async()=>({sourceSha:git('rev-parse','HEAD'),treeSha:git('rev-parse','HEAD^{tree}'),
  lockSha:hash(readFileSync('package-lock.json')),environmentSha:p.environmentFingerprint(process.env),
  node:process.version,npm:execFileSync('npm',['--version'],{encoding:'utf8'}).trim(),
  platform:process.platform,arch:process.arch,image:await p.buildExecutionImage(process.env)});
const event=process.env.GITHUB_SHA;
const expectedVersion='0.9.85.598';
assert.equal(git('rev-parse','HEAD'),event);
const snapshot=async()=>{const a=await p.preparedSnapshot(root,expectedVersion,{allowOutput:true,installerTransport:mode==='legacy'});
  return {...a,...await p.installerSourceInventory(root,expectedVersion)};};
const normalized=o=>{const {exactSha256,...r}=o;return r;};
if(phase==='prepare'){
  const original=await state();
  const target=read('MID_RELEASE_TARGET.json');
  assert.equal(p.validateReleaseTarget(target,read('package.json')),expectedVersion);
  let canonical;
  if(mode==='legacy') canonical=await p.prepareInstallerBuildInputs(root,process.env);
  else {
    execFileSync('npm',['run','prebuild'],{cwd:root,env:process.env,stdio:'pipe',timeout:120000});
  }
  const prepared=await snapshot(),after=await state();
  p.assertUnchangedInputs(original,{...after,lockSha:original.lockSha});
  assert.equal(after.lockSha,prepared.lockSha);
  if(mode==='legacy'){
    assert.deepEqual(canonical.original,original);
    assert.deepEqual(canonical.preparation,prepared);
  }
  writeFileSync(receipt,JSON.stringify({original,prepared,canonical}),{flag:'wx'});
} else if(phase==='finish'){
  const saved=JSON.parse(readFileSync(receipt,'utf8')), prepared=await snapshot(),after=await state();
  assert.deepEqual(normalized(saved.prepared),normalized(prepared));
  p.assertUnchangedInputs(saved.original,{...after,lockSha:saved.original.lockSha});
  assert.equal(after.lockSha,prepared.lockSha);
  const inputs={...saved.original,preparedVersion:expectedVersion,preparedLockSha:prepared.lockSha,preparedTreeSha256:prepared.treeSha256};
  if(mode==='legacy')assert.deepEqual(await p.verifyInstallerInputsAfterCanonicalBuild(saved.canonical,root,process.env),inputs);
  const identity=read('dist/mid-build-identity.json');
  assert.equal(read('dist/version.json').version,expectedVersion);
  const manifest={schema:'mid.build-parity.v1',releaseAuthorized:false,inputs,identity,files:await p.buildInventory(join(root,'dist'))};
  p.validateManifest(manifest);
  process.stdout.write(JSON.stringify({manifest,prepared,savedExactSha256:saved.prepared.exactSha256}));
} else throw Error('Unknown diagnostic phase');
`;

// Reuse the unchanged observation algorithm for a genuinely promoted version.
// The historical two-build probe retains its fixed version and empty profile.
export function productionBuildObserver(version) {
  assert.match(version,/^(?:0|20\d\d)(?:\.\d+){3}$/);
  return observe.replace("const expectedVersion='0.9.85.598';",'const expectedVersion='+JSON.stringify(version)+';');
}

export function runBuildShadow({repoDir,direct,work,historical,run,imageVersion,afterBuilds}) {
  assert.equal(process.version,'v24.24.0');
  assert.equal(process.platform,'linux');assert.equal(process.arch,'x64');
  assert.match(imageVersion,/^[A-Za-z0-9._-]{1,100}$/);
  for(const ref of [historical.merge,historical.package])for(const [file,blob] of Object.entries(pinned))
    assert.equal(run('git',['rev-parse',ref+':'+file],repoDir).trim(),blob);
  const packageTree=run('git',['rev-parse',historical.package+'^{tree}'],repoDir).trim();
  const directGit=join(work,'direct-build');
  // Local disposable worktree only, no ref mutation; populate index without filters.
  run('git',['-c','core.hooksPath=/dev/null','worktree','add','--detach','--no-checkout',directGit,historical.merge],repoDir);
  run('git',['reset','--mixed',historical.merge],directGit);
  run('rsync',['-a','--exclude=.git',direct+'/',directGit+'/'],work);
  assert.equal(run('git',['rev-parse','HEAD'],directGit).trim(),historical.merge);
  assert.equal(run('git',['rev-parse','HEAD'],repoDir).trim(),historical.package);
  assert.ok(!existsSync(join(directGit,'MID-professional-replacement.zip')));
  assert.ok(!existsSync(join(repoDir,'MID-professional-replacement.zip')));
  const workflow=run('git',['show',historical.merge+':.github/workflows/install-mid.yml'],repoDir);
  const start=workflow.indexOf('\n  verify_core:');
  const end=workflow.indexOf('\n  attest_installer_build:',start);
  assert.ok(start>=0&&end>start);
  const core=workflow.slice(start,end);
  const scripts=['Lockfile und npm-Registry prüfen','Abhängigkeiten reproduzierbar installieren',
    'Produktionsbuild und Worker-Syntax verifizieren'].map(name=>extractInstallerStep(core,name));
  const home=join(work,'build-home');mkdirSync(home);
  const results=[];
  for(const [mode,root,event] of [['legacy',repoDir,historical.package],['direct',directGit,historical.merge]]){
    const env={HOME:home,GITHUB_ACTIONS:'true',GITHUB_SHA:event,TZ:'UTC',ImageVersion:imageVersion};
    const envFile=join(work,mode+'-vite.env');
    run('node',['tools/ci/release-build-inputs.mjs'],root,30000,{...env,GITHUB_ENV:envFile});
    Object.assign(env,parseDiagnosticInputs(readFileSync(envFile,'utf8')));
    run('bash',['-c',scripts[0]],root,30000,env);
    run('bash',['-c',scripts[1]],root,150000,env);
    const receipt=join(work,mode+'-preparation.json');
    run('node',['--input-type=module','-e',observe,'prepare',mode,receipt],root,60000,env);
    run('bash',['-c',scripts[2]],root,150000,env);
    results.push(JSON.parse(run('node',['--input-type=module','-e',observe,'finish',mode,receipt],root,60000,env)));
  }
  const parity=compareTransportBuilds(results[0],results[1],{...historical,packageTree});
  const evidence=afterBuilds?.({records:results,roots:[repoDir,directGit],work,run});
  return {...parity,...(evidence?{evidence}:{})};
}
