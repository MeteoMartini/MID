import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const canonical=readFileSync(new URL('../ci/github/workflows/mid-code-revision.yml',import.meta.url),'utf8');
const mirrored=readFileSync(new URL('../.github/workflows/mid-code-revision.yml',import.meta.url),'utf8');
const browserJobs=['revision_regressions','ci','nightly','performance'];
function jobSection(document,name){
 const marker=`  ${name}:\n`,start=document.indexOf(marker);
 assert.ok(start>=0,`Revisionsjob fehlt: ${name}`);
 const after=start+marker.length,next=document.slice(after).search(/^  [a-z_]+:\s*$/m);
 return document.slice(after,next<0?undefined:after+next);
}
function requireCompatibleRunners(document){
 for(const name of browserJobs){
  const section=jobSection(document,name);
  assert.match(section,/^    runs-on: ubuntu-24\.04$/m,`Ungeprüfter Browser-Runner in ${name}`);
  assert.doesNotMatch(section,/^    runs-on: ubuntu-latest$/m,`Ungeprüftes ubuntu-latest in ${name}`);
 }
}
assert.equal(mirrored,canonical,'GitHub-Workflow-Mirror muss mit kanonischer Quelle übereinstimmen');
requireCompatibleRunners(canonical);
assert.equal((canonical.match(/^    runs-on: ubuntu-24\.04$/gm)||[]).length,4,'Genau vier vorgegebene Revisionsrunner gepinnt');
assert.match(jobSection(canonical,'revision_regressions'),/node scripts\/prepare-browser-runtimes\.mjs/);
assert.match(jobSection(canonical,'revision_regressions'),/npm run test:regressions/);
const ci=jobSection(canonical,'ci');
assert.doesNotMatch(ci,/prepare-browser-runtimes|actions\/setup-python|python -m pip|playwright install/);
assert.match(ci,/test "\$SOURCE_RESULT" = success && test "\$MATRIX_RESULT" = success/);
for(const check of ['npm run build','node --check worker/metar-proxy.js','npm run audit:dependencies','node scripts/check-build-budget.mjs']) assert.ok(ci.includes(check),check);
assert.match(jobSection(canonical,'nightly'),/node scripts\/prepare-browser-runtimes\.mjs/);
assert.match(jobSection(canonical,'performance'),/playwright install --with-deps chromium/);
const unsafe=canonical.replace('  revision_regressions:\n','  revision_regressions:\n');
const broken=unsafe.replace(/(  revision_regressions:\n[\s\S]*?)    runs-on: ubuntu-24\.04/,'$1    runs-on: ubuntu-latest');
assert.notEqual(broken,canonical,'Negativprobe muss den Runner wirklich verändern');
assert.throws(()=>requireCompatibleRunners(broken),/Ungeprüfter Browser-Runner/,'Ein ubuntu-latest-Rückfall muss entdeckt werden');

const dependencyAuditCanonical=readFileSync(new URL('../ci/github/workflows/dependency-audit.yml',import.meta.url),'utf8');
const dependencyAuditMirror=readFileSync(new URL('../.github/workflows/dependency-audit.yml',import.meta.url),'utf8');
function requireCompatibleDependencyAuditRunner(document){
 const section=jobSection(document,'audit');
 assert.match(section,/^    runs-on: ubuntu-24\.04$/m,'Ungeprüfter Dependency-Audit-Browser-Runner');
 assert.doesNotMatch(section,/^    runs-on: ubuntu-latest$/m,'Ungeprüfter Dependency-Audit-Browser-Runner');
 for(const originalCheck of ['npm run audit:all','npm run test:maintenance-08260','npm run test:regressions']){
  assert.ok(section.includes(originalCheck),`Pflichtprüfung im Dependency-Audit fehlt: ${originalCheck}`);
 }
}
assert.equal(dependencyAuditMirror,dependencyAuditCanonical,'Dependency-Audit: beide Workflowspiegel müssen byteidentisch sein');
requireCompatibleDependencyAuditRunner(dependencyAuditCanonical);
assert.equal((dependencyAuditCanonical.match(/^    runs-on: ubuntu-24\.04$/gm)||[]).length,1,'Dependency-Audit: genau ein expliziter kompatibler Browser-Runner');
const dependencyAuditBroken=dependencyAuditCanonical.replace(/^    runs-on: ubuntu-24\.04$/m,'    runs-on: ubuntu-latest');
assert.notEqual(dependencyAuditBroken,dependencyAuditCanonical,'Dependency-Audit-Negativfixture muss Runner verändern');
assert.throws(()=>requireCompatibleDependencyAuditRunner(dependencyAuditBroken),/Ungeprüfter Dependency-Audit-Browser-Runner/,'Dependency-Audit darf nicht auf ubuntu-latest zurückfallen');

console.log('MID-Revision: vier Revisionsrunner und Dependency-Audit auf Ubuntu 24.04, Spiegel, Pflichtregressionen und Negativproben geprüft.');

// Frozen Logicc candidate: exercise original offline diagnostics in the existing mandatory regression.
const logiccWorker=fileURLToPath(new URL('../docs/implementation/logicc-gateway/worker.mjs',import.meta.url));
const logiccDiagnostics=fileURLToPath(new URL('../docs/implementation/logicc-gateway/diagnostics.test.mjs',import.meta.url));
execFileSync(process.execPath,['--check',logiccWorker],{stdio:'inherit',timeout:15000});
execFileSync(process.execPath,['--test',logiccDiagnostics],{stdio:'inherit',timeout:30000});

// The read-only revision profile shares only the qualified system image.
const {verifyRevisionBrowserImage}=await import('./verify-revision-browser-image.mjs');
const {midBrowserDependencyRecovery}=await import('../tools/ci/browser-runtime-admission.mjs');
const pin=JSON.parse(readFileSync(new URL('../ci/github/ab-system-image.json',import.meta.url),'utf8'));
const rev=jobSection(canonical,'revision_regressions');
assert.ok(rev.includes(`image: ${pin.image}`));
assert.ok(rev.includes(`MID_REVISION_BROWSER_IMAGE: ${pin.image}`));
assert.match(rev,/MID_BROWSER_RUNTIME_PROFILE: qualified-immutable-v1/);
assert.match(rev,/packages: read/);
assert.doesNotMatch(rev,/packages: write|id-token: write|attestations: write|contents: write/);
assert.match(rev,/node scripts\/verify-revision-browser-image\.mjs/);
assert.ok(rev.indexOf('verify-revision-browser-image.mjs')<rev.indexOf('npm ci'));
for(const name of ['ci','nightly','performance']) assert.doesNotMatch(jobSection(canonical,name),/MID_REVISION_BROWSER_IMAGE|MID_BROWSER_RUNTIME_PROFILE/);
const env={GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/mid-code-revision.yml@refs/heads/main',MID_REVISION_BROWSER_IMAGE:pin.image,MID_BROWSER_RUNTIME_PROFILE:'qualified-immutable-v1'};
const fixture={env,pin,os:'ID=ubuntu\nVERSION_ID="24.04"\n',node:'v22.23.5',arch:'x64',packages:pin.packages.join('\n')};
assert.equal(verifyRevisionBrowserImage(fixture).image,pin.image);
for(const [field,value] of [['qualified',false],['signatureVerified',false],['registryPullVerified',false],['enginesQualified',false],['releaseAuthorized',true],['applicationBuildReused',true],['packageSha256','forged']])assert.throws(()=>verifyRevisionBrowserImage({...fixture,pin:{...pin,[field]:value}}));
for(const patch of [{GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/build-parity-qualification.yml@refs/heads/main'},{MID_REVISION_BROWSER_IMAGE:'ubuntu:latest'},{GITHUB_ACTIONS:'false'},{MID_BROWSER_RUNTIME_PROFILE:''}])assert.throws(()=>verifyRevisionBrowserImage({...fixture,env:{...env,...patch}}));
assert.throws(()=>verifyRevisionBrowserImage({...fixture,packages:pin.packages.slice(1).join('\n')}));
assert.throws(()=>verifyRevisionBrowserImage({...fixture,packages:fixture.packages+'\nunknown=1'}));
assert.throws(()=>verifyRevisionBrowserImage({...fixture,node:'v24.0.0'}));
assert.throws(()=>midBrowserDependencyRecovery('qualified-immutable-v1',true),/MID_IMMUTABLE_BROWSER_HOST_DEPENDENCIES_MISSING/);
assert.throws(()=>midBrowserDependencyRecovery('unknown',false),/MID_BROWSER_RUNTIME_PROFILE_INVALID/);
assert.equal(midBrowserDependencyRecovery('qualified-immutable-v1',false),false);
assert.equal(midBrowserDependencyRecovery(undefined,true),true);
assert.equal(midBrowserDependencyRecovery(undefined,false),false);
console.log('Qualified revision image: isolated workflow, immutable pin, required packages and no hidden apt fallback verified.');
