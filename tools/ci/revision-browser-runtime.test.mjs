import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {qualifyRevisionBrowserRuntime} from './revision-browser-runtime.mjs';
import {planDraftRegression} from './mid-draft-regression-preflight.mjs';
const packages='b=2\na=1\n',digest=createHash('sha256').update('a=1\nb=2').digest('hex');
const pin={schema:'mid.ab-system-image.v1',image:'ghcr.io/meteomartini/mid-ab-system@sha256:'+'1'.repeat(64),qualified:true,enginesQualified:true,signatureVerified:true,registryPullVerified:true,applicationBuildReused:false,releaseAuthorized:false,node:'v22.23.5',playwright:'1.56.1',architecture:'linux/amd64',rootSha:'a'.repeat(40),runId:1,packageSha256:digest};
const actual={node:'v22.23.5',platform:'linux',arch:'x64',os:'ID=ubuntu\nVERSION_ID="24.04"\n',packages};
test('actual immutable inventory required; no release or application build reuse',()=>{const r=qualifyRevisionBrowserRuntime(pin,actual);assert.equal(r.packageSha256,digest);assert.equal(r.releaseAuthorized,false);assert.equal(r.applicationBuildReused,false);});
for(const field of ['qualified','enginesQualified','signatureVerified','registryPullVerified'])test('rejects missing original '+field,()=>assert.throws(()=>qualifyRevisionBrowserRuntime({...pin,[field]:false},actual)));
for(const patch of [{node:'v24.24.0'},{platform:'darwin'},{arch:'arm64'},{os:'ID=ubuntu\nVERSION_ID="26.04"\n'},{packages:'a=2\nb=2'}])test('rejects changed execution '+JSON.stringify(patch),()=>assert.throws(()=>qualifyRevisionBrowserRuntime(pin,{...actual,...patch})));
for(const patch of [{image:'ghcr.io/meteomartini/mid-ab-system:latest'},{releaseAuthorized:true},{applicationBuildReused:true},{rootSha:'main'},{runId:0}])test('rejects inadmissible source pin '+JSON.stringify(patch),()=>assert.throws(()=>qualifyRevisionBrowserRuntime({...pin,...patch},actual)));
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('revision and targeted native qualifier consume exactly the already qualified pin',()=>{
 const p=JSON.parse(read('ci/github/ab-system-image.json')),revision=read('.github/workflows/mid-code-revision.yml'),unit=read('.github/workflows/unit-coverage.yml');
 assert.equal(revision,read('ci/github/workflows/mid-code-revision.yml'));assert.equal(unit,read('ci/github/workflows/unit-coverage.yml'));
 const matrix=revision.split('  revision_regressions:')[1].split('  ci:')[0],probe=unit.split('  revision-browser-runtime:')[1].split('  git-native-shadow-consumer:')[0];
 for(const section of [matrix,probe]){assert.ok(section.includes('image: '+p.image));assert.ok(section.includes('MID_BROWSER_RUNTIME_PROFILE: qualified-immutable-v1'));assert.ok(section.includes('node tools/ci/revision-browser-runtime.mjs'));assert.ok(section.includes('node scripts/prepare-browser-runtimes.mjs'));assert.match(section,/defaults:\n\s+run:\n\s+shell: bash/);assert.doesNotMatch(section,/continue-on-error|secrets\.|packages: write|id-token: write|contents: write/);}
 assert.ok(matrix.includes('timeout-minutes: 30'));assert.ok(matrix.includes('timeout-minutes: 10'));assert.ok(matrix.includes('npm run test:regressions'));assert.ok(matrix.includes('python -m pip install'));assert.ok(probe.includes("needs.draft-regression-preflight.outputs.needs_revision_browser_image == 'true'"));
});
test('native qualifier is selected by every exact changed runtime input and no unrelated path',()=>{
 for(const p of ['.github/workflows/mid-code-revision.yml','ci/github/workflows/mid-code-revision.yml','.github/workflows/unit-coverage.yml','ci/github/workflows/unit-coverage.yml','ci/github/ab-system-image.json','tools/ci/revision-browser-runtime.mjs','tools/ci/revision-browser-runtime.test.mjs','scripts/prepare-browser-runtimes.mjs'])assert.equal(planDraftRegression([p]).requiresRevisionBrowserImage,true,p);
 for(const p of ['docs/mid-code-revision.yml','src/App.tsx','tools/ci/unrelated.mjs'])assert.equal(planDraftRegression([p]).requiresRevisionBrowserImage,false,p);
});

test('container Git ownership trusts only the pinned current workspace, never all repositories',()=>{for(const p of ['.github/workflows/mid-code-revision.yml','.github/workflows/unit-coverage.yml']){const s=read(p);assert.ok(s.includes('test "$(pwd -P)" = "$GITHUB_WORKSPACE"'));assert.ok(s.includes('git config --global --add safe.directory "$GITHUB_WORKSPACE"'));assert.doesNotMatch(s,/safe\.directory[^\n]*["']\*["']/);}});

function revisionPythonStep(section){
 const value=section.match(/uses: actions\/setup-python@[^\n]+\n        with:\n(?:          [^\n]+\n)+/)?.[0];
 assert.ok(value,'native Python setup must exist');
 return value;
}
function requireRevisionPythonParity(matrix,probe){
 const actual=revisionPythonStep(matrix),qualified=revisionPythonStep(probe);
 assert.equal(actual,qualified,'production and native qualifier Python setup must be identical');
 assert.doesNotMatch(actual,/\n\s+cache(?:-dependency-path)?:/,'container setup must not execute a host-shebang pip cache launcher');
 for(const section of [matrix,probe]){assert.ok(section.includes('python -m pip install --disable-pip-version-check -r tools/ruc/requirements-pages.txt'),'original RUC dependencies and module-mode pip remain mandatory');assert.doesNotMatch(section,/python -m pip cache\b/,'cache-free Python setup must not depend on a cache API');}
}
test('production and native qualifier share uncached setup and real module-mode pip',()=>{
 const matrix=read('.github/workflows/mid-code-revision.yml').split('  revision_regressions:')[1].split('  ci:')[0];
 const probe=read('.github/workflows/unit-coverage.yml').split('  revision-browser-runtime:')[1].split('  git-native-shadow-consumer:')[0];
 requireRevisionPythonParity(matrix,probe);
 assert.ok(probe.includes('python -m pip --version'));
 assert.ok(probe.includes('Remapped launcher ENOENT rejected; actual module-mode pip starts: PASS'));
});
test('a production-only pip cache regression cannot pass native Python parity',()=>{
 const matrix=read('.github/workflows/mid-code-revision.yml').split('  revision_regressions:')[1].split('  ci:')[0];
 const probe=read('.github/workflows/unit-coverage.yml').split('  revision-browser-runtime:')[1].split('  git-native-shadow-consumer:')[0];
 const broken=matrix.replace("python-version: '3.12'","python-version: '3.12'\n          cache: 'pip'");
 assert.notEqual(broken,matrix);assert.throws(()=>requireRevisionPythonParity(broken,probe),/identical|cache launcher/);
});

test('native qualifier cannot reintroduce a probe-only cache API dependency',()=>{
 const matrix=read('.github/workflows/mid-code-revision.yml').split('  revision_regressions:')[1].split('  ci:')[0];
 const probe=read('.github/workflows/unit-coverage.yml').split('  revision-browser-runtime:')[1].split('  git-native-shadow-consumer:')[0];
 const broken=probe.replace('python -m pip --version','python -m pip --version\n          python -m pip cache dir');
 assert.notEqual(broken,probe);assert.throws(()=>requireRevisionPythonParity(matrix,broken),/cache API/);
});

// The productive ten-shard revision exposed four legacy CDP consumers that
// cannot discover Playwright from system paths. Every original failing script
// must execute in a subsequent native step with the prepared environment.
test('native qualifier covers the original four failed CDP consumers after runtime preparation',()=>{
 const probe=read('.github/workflows/unit-coverage.yml').split('  revision-browser-runtime:')[1].split('  git-native-shadow-consumer:')[0];
 const steps=probe.split('      - name: ');
 const prepare=steps.findIndex(s=>s.includes('node scripts/prepare-browser-runtimes.mjs'));
 const consumers=steps.findIndex(s=>s.includes('test -x "$CHROMIUM_PATH"'));
 assert.ok(prepare>=0&&consumers>prepare,'GITHUB_ENV must be consumed by a later step');
 for(const file of ['test-location-search-layers-0985293.mjs','test-push-settings-browser-0985286.mjs','test-search-browser-startup-0985365.mjs','test-popover-regression.mjs'])assert.ok(steps[consumers].includes('node scripts/'+file),file);
 assert.doesNotMatch(steps[consumers],/continue-on-error|CHROMIUM_PATH:/);
});
