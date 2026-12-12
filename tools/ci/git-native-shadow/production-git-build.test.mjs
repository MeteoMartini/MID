import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {profile} from './production-profile-shadow.test.mjs';
import {compareProductionGitBuild,productionBuildEnvironment,preflightProductionRunnerImage} from './production-git-build.mjs';
import {productionBuildObserver} from './build-transport-shadow.mjs';
function fixture(){
 const p=profile('direct'),reference=JSON.parse(p.productionBytes),manifest=p.expectedSubject.manifest;
 return {reference,direct:{manifest,prepared:{...reference.sourceInventory}},identity:{mergeSha:manifest.inputs.sourceSha,mergeTreeSha:manifest.inputs.treeSha}};
}
test('Q3f distinct source identities preserve exact prepared source and payload comparison',()=>{
 const f=fixture(),r=compareProductionGitBuild(f.reference,f.direct,f.identity);
 assert.equal(r.state,'PRODUCTION_GIT_PAYLOAD_PARITY_OBSERVED');assert.equal(r.fullArtifactParity,false);assert.equal(r.sourceIdentityDiffers,true);
 for(const k of ['releaseAuthorized','reuseAuthorized','writeAuthorized','testResultsReused','productionChainVerified'])assert.equal(r[k],false);
 for(const change of [f=>f.identity.mergeSha='a'.repeat(40),f=>f.identity.mergeTreeSha='b'.repeat(40),
  f=>f.direct.prepared.sourceInventorySha256='f'.repeat(64),f=>f.direct.manifest.inputs.preparedLockSha='f'.repeat(64)]){
  const c=fixture();change(c);assert.throws(()=>compareProductionGitBuild(c.reference,c.direct,c.identity));
 }
});
test('Q3f real configuration, runner, toolchain and payload drift never pass parity',()=>{
 for(const k of ['environmentSha','node','npm','platform','arch','image']){
  const f=fixture();f.direct.manifest.inputs[k]=k==='environmentSha'?'9'.repeat(64):'different';
  const r=compareProductionGitBuild(f.reference,f.direct,f.identity);assert.equal(r.state,'HOLD_PRODUCTION_PARITY');assert.deepEqual(r.inputDifferences,[k]);
 }
 const f=fixture(),m=f.direct.manifest;m.files.find(x=>x.path==='index.html').sha256='9'.repeat(64);
 const h=createHash('sha256');for(const row of m.files.filter(x=>x.path!=='mid-build-identity.json').sort((a,b)=>a.path<b.path?-1:1))h.update(row.path+'\0'+row.sha256+'\n');
 m.identity.assetsSha256=h.digest('hex');const raw=JSON.stringify(m.identity,null,2)+'\n';
 Object.assign(m.files.find(x=>x.path==='mid-build-identity.json'),{bytes:Buffer.byteLength(raw),sha256:createHash('sha256').update(raw).digest('hex')});
 const r=compareProductionGitBuild(f.reference,f.direct,f.identity);assert.equal(r.state,'HOLD_PRODUCTION_PARITY');assert.deepEqual(r.changedPayloadPaths,['index.html']);assert.equal(r.payloadParity,false);
});
test('Q3f application processes receive public build inputs but no controller credentials',()=>{
 const source={PATH:'/opt/node/bin:/usr/bin',ImageVersion:'20261210.1',LANG:'C.UTF-8',GH_TOKEN:'never',GITHUB_TOKEN:'never',AWS_SECRET_ACCESS_KEY:'never',NODE_OPTIONS:'--require=/evil',GIT_CONFIG_COUNT:'1',GIT_CONFIG_KEY_0:'credential.helper',GIT_CONFIG_VALUE_0:'evil',VITE_METAR_PROXY_URL:'https://public.example/api'};
 const e=productionBuildEnvironment(source,'/isolated/home','a'.repeat(40));
 for(const k of ['GH_TOKEN','GITHUB_TOKEN','AWS_SECRET_ACCESS_KEY','NODE_OPTIONS','GIT_CONFIG_KEY_0','GIT_CONFIG_VALUE_0'])assert.equal(e[k],undefined);
 assert.equal(e.GIT_CONFIG_COUNT,'0');assert.equal(e.GIT_CONFIG_GLOBAL,'/dev/null');assert.equal(e.HOME,'/isolated/home');assert.equal(e.VITE_ALERT_PROXY_URL,source.VITE_METAR_PROXY_URL);
 for(const extra of [{VITE_UNDECLARED:'x'},{VITE_METAR_PROXY_URL:'x\nGH_TOKEN=oops'},{ImageVersion:''}])assert.throws(()=>productionBuildEnvironment({...source,...extra},'/isolated/home','a'.repeat(40)));
 assert.ok(productionBuildObserver('0.9.85.601').includes('const expectedVersion="0.9.85.601";'));
 assert.throws(()=>productionBuildObserver("0.9.85.601';process.exit()"));
});
test('Q3f protected build remains opt-in, read-only and outside successor activation dependencies',()=>{
 const canonical=readFileSync(new URL('../../../ci/github/workflows/attested-source-qualification.yml',import.meta.url),'utf8');
 assert.equal(canonical,readFileSync(new URL('../../../.github/workflows/attested-source-qualification.yml',import.meta.url),'utf8'));
 const block=canonical.split('\n  verify_observation:')[1].split('\n  verify_build_ab:')[0];
 const installer=readFileSync(new URL('../../../ci/github/workflows/install-mid.yml',import.meta.url),'utf8');
 assert.equal(installer,readFileSync(new URL('../../../.github/workflows/install-mid.yml',import.meta.url),'utf8'));
 const core=installer.split('\n  verify_core:')[1].split('\n  attest_installer_build:')[0];
 const labels=section=>[...section.matchAll(/^    runs-on: ([^\r\n]+)$/gm)].map(m=>m[1]);
 assert.deepEqual(labels(core),['ubuntu-24.04']);assert.deepEqual(labels(block),labels(core));
 assert.doesNotMatch(block,/^\s*ImageVersion\s*:/m);
 const code=readFileSync(new URL('./production-git-build.mjs',import.meta.url),'utf8').split('\nasync function main(){')[1];
 assert.ok(code.indexOf('await collectProductionReference(')<code.indexOf('preflightProductionRunnerImage(reference.evidence,e)'));
 assert.match(code,/const result=preflight.state==='RUNNER_IMAGE_MATCHED'\?runProductionGitBuild\(/);
 assert.ok(code.indexOf('verifyInstallerReuseSignature(reference.bytes')<code.indexOf('MID_PRODUCTION_GIT_PREFLIGHT'));
 assert.ok(code.indexOf('assert.deepEqual(after,before)')<code.indexOf('MID_PRODUCTION_GIT_PREFLIGHT'));
 assert.ok(block.includes("steps.native_probe.outputs.build == 'true'"));
 assert.ok(block.includes('verify-protected-source-pilot.mjs')&&block.includes('promotion-probe-intent.mjs')&&block.indexOf('verify-protected-source-pilot.mjs')<block.indexOf('promotion-probe-intent.mjs'));
 assert.ok(block.includes("!cancelled() && steps.native_probe.outcome == 'success' && steps.native_probe_node.outcome == 'success' && steps.native_probe.outputs.bridge == 'true'"));
 assert.ok(code.includes('assertProbeRunInventory(')&&code.includes('MID_PRODUCTION_GIT_PREFLIGHT')&&code.lastIndexOf('assertProbeRunInventory(')<code.indexOf('MID_PRODUCTION_GIT_PREFLIGHT'));
 assert.ok(block.indexOf('verify-protected-source-pilot.mjs')<block.indexOf('production-git-build.mjs'));assert.ok(!canonical.includes('\n  verify_production_git_build:'));assert.ok(!block.includes('write')&&!block.includes('secrets.')&&!block.includes('id-token:'));
 assert.ok(canonical.includes('needs: [attest_source, verify_observation, verify_build_ab]'));
});

test('Q3f actual rolling image mismatch stops before a build and never claims parity',()=>{
 const f=fixture(),expected=f.reference.manifest.inputs.image;
 const matched=preflightProductionRunnerImage(f.reference,{ImageVersion:expected});
 assert.equal(matched.state,'RUNNER_IMAGE_MATCHED');assert.deepEqual(matched.inputDifferences,[]);
 const mismatch=preflightProductionRunnerImage(f.reference,{ImageVersion:'20261129.15.1'});
 assert.equal(mismatch.state,'HOLD_PRODUCTION_PARITY');assert.deepEqual(mismatch.inputDifferences,['image']);
 for(const r of [matched,mismatch]){
  assert.equal(r.referenceImage,expected);assert.equal(r.buildExecuted,false);assert.equal(r.diagnosticOnly,true);
  for(const key of ['releaseAuthorized','reuseAuthorized','writeAuthorized','testResultsReused','productionChainVerified'])assert.equal(r[key],false);
  for(const key of ['payloadParity','preparedParity','productionProfileMatched'])assert.equal(Object.hasOwn(r,key),false);
 }
 for(const env of [{},{ImageVersion:''},{ImageVersion:'local-unqualified'},{ImageVersion:'abc\nxyz'},{ImageVersion:expected,MID_BUILD_CONTAINER_IMAGE:'foreign'}])assert.throws(()=>preflightProductionRunnerImage(f.reference,env));
});
