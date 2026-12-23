import '../tools/cloudflare/worker_version_readiness.test.mjs';
import '../tools/ci/css-original-sheet-capture.test.mjs';
import '../tools/ci/independent-installer-profile.test.mjs';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {execFileSync,execFile} from 'node:child_process';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,symlink,rm,readFile,cp,rename} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {environmentFingerprint,validateManifest,compareBuilds,buildInventory,captureInputs,assertUnchangedInputs,validateReleaseTarget,preparedSnapshot,assertPreparedSnapshot} from '../tools/ci/build-parity.mjs';
const manifest=()=>{const m=({schema:'mid.build-parity.v1',releaseAuthorized:false,inputs:{sourceSha:'a'.repeat(40),treeSha:'b'.repeat(40),lockSha:'c'.repeat(64),environmentSha:'d'.repeat(64),node:'v22.23.5',npm:'10.9.9',platform:'linux',arch:'x64',image:'20261025.353.1'},files:[{path:'index.html',bytes:10,sha256:'e'.repeat(64)},{path:'version.json',bytes:0,sha256:'f'.repeat(64)}]});
  const sha=s=>createHash('sha256').update(s).digest('hex');
  m.identity={schema:'mid.web-build-identity.v1',version:'0.9.85.377',sourceGitSha:m.inputs.sourceSha,builtAtUtc:'2026-10-30T15:00:00.000Z',assetsSha256:sha(m.files.map(f=>f.path+'\0'+f.sha256+'\n').join('')),assetCount:2};
  const raw=JSON.stringify(m.identity,null,2)+'\n';m.files.push({path:'mid-build-identity.json',bytes:Buffer.byteLength(raw),sha256:sha(raw)});return m;};
test('identical independent inventories qualify bytes only, never authorize reuse',()=>{
  const a=manifest(),b=manifest();b.files.reverse();const result=compareBuilds(a,b);
  assert.equal(result.equivalent,true);assert.equal(result.reuseAuthorized,false);assert.equal(result.releaseAuthorized,false);
});
for(const key of Object.keys(manifest().inputs))test('changed build input rejected: '+key,()=>{
  const b=manifest();b.inputs[key]=['sourceSha','treeSha','lockSha','environmentSha'].includes(key)?'0'.repeat(b.inputs[key].length):'other';
  try{const result=compareBuilds(manifest(),b);assert.equal(result.equivalent,false);assert.deepEqual(result.inputDifferences,[key]);}catch(error){assert.match(error.message,/Invalid build identity/)}
});
test('changed, missing and additional files cannot hide behind unchanged filenames',()=>{
  for(const change of [m=>m.files[0].sha256='0'.repeat(64),m=>m.files[0].bytes++,m=>m.files.push({path:'extra',bytes:1,sha256:'0'.repeat(64)})]){
    const b=manifest();change(b);let result;try{result=compareBuilds(manifest(),b)}catch(error){assert.match(error.message,/identity|inventory/);continue}assert.equal(result.payloadEquivalent,false);
  }
  const b=manifest();b.files.pop();assert.throws(()=>compareBuilds(manifest(),b),/Incomplete/);
});
test('malformed, duplicate and traversal inventory is refused',()=>{
  for(const p of ['../x','/x','a/../x','a//x','a\\x','a\0x']){const b=manifest();b.files[0].path=p;assert.throws(()=>validateManifest(b),/Unsafe/)}
  const b=manifest();b.files.push({...b.files[0]});assert.throws(()=>validateManifest(b),/duplicate/);
  b.files.pop();b.inputs.extra='unknown';assert.throws(()=>validateManifest(b),/Unknown/);
});
test('VITE input order is deterministic; values remain absent; unrelated credentials are excluded',()=>{
  assert.equal(environmentFingerprint({VITE_A:'x',VITE_B:'y',TOKEN:'secret'}),environmentFingerprint({VITE_B:'y',VITE_A:'x'}));
  assert.notEqual(environmentFingerprint({VITE_A:'x'}),environmentFingerprint({VITE_A:'y'}));
  assert.notEqual(environmentFingerprint({VITE_A:'x'}),environmentFingerprint({VITE_A:'x',VITE_UNKNOWN:'z'}));
  assert.notEqual(environmentFingerprint({VITE_A:'x'}),environmentFingerprint({VITE_A:'x',VITE_lowercase:'z'}));
});
test('real inventory includes empty files and rejects symlinks',async()=>{
  const dir=await mkdtemp(path.join(tmpdir(),'mid-parity-'));
  try{await writeFile(path.join(dir,'index.html'),'ok');await writeFile(path.join(dir,'version.json'),'');await mkdir(path.join(dir,'assets'));
    await writeFile(path.join(dir,'assets','a.js'),'same bytes');const files=await buildInventory(dir);
    assert.equal(files.length,3);assert.equal(files.find(f=>f.path==='version.json').bytes,0);
    await symlink(path.join(dir,'index.html'),path.join(dir,'assets','unsafe'));await assert.rejects(buildInventory(dir),/Unsafe/);
  }finally{await rm(dir,{recursive:true,force:true})}
});
// The sole attestation permission verifies the existing immutable Browser
// image on the read-only qualification host, never to mint an attestation.
function assertReadOnlyQualificationAttestations(workflow){
  const block=workflow.match(/^  ab_base:\n([\s\S]*?)(?=^  [A-Za-z_][A-Za-z0-9_-]*:\s*$)/m);
  assert.ok(block,'exact read-only A/B base job missing');
  assert.match(block[1],/^    permissions:\n      contents: read\n      packages: read\n      attestations: read\n    steps:/m);
  assert.equal((workflow.match(/^[ \t]*attestations:/gm)||[]).length,1);
  assert.doesNotMatch(workflow,/attestations:\s*(?:write|none)/);
  assert.doesNotMatch(workflow,/secrets\.|id-token:|contents: write|packages: write|continue-on-error|workflow_run:/);
}
test('read-only image attestation permission cannot escape A/B base or grant write',async()=>{
  const workflow=await readFile(new URL('../.github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
  assert.doesNotThrow(()=>assertReadOnlyQualificationAttestations(workflow));
  for(const mutated of [
    workflow.replace('attestations: read','attestations: write'),
    workflow.replace('attestations: read','id-token: write'),
    workflow.replace('      attestations: read\n','').replace('  independent_build:\n','  independent_build:\n    permissions:\n      attestations: read\n'),
    workflow.replace('      attestations: read\n','      attestations: read\n      attestations: read\n'),
  ])assert.throws(()=>assertReadOnlyQualificationAttestations(mutated));
});
test('qualification workflow cannot deploy, consume foreign artifacts or bypass independent builds',async()=>{
  const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
  const workflow=await read('ci/github/workflows/build-parity-qualification.yml');
  assert.equal(workflow,await read('.github/workflows/build-parity-qualification.yml'));
  assert.match(workflow,/contents: read/);assertReadOnlyQualificationAttestations(workflow);
  assert.match(workflow,/copy: \[a, b\]/);assert.match(workflow,/fail-fast: false/);
  for(const token of ['npm ci','npm run build','needs: independent_build','ref: ${{ github.sha }}','digest-mismatch: error','mid-build-parity-${{ github.run_id }}-${{ github.run_attempt }}-a','mid-build-parity-${{ github.run_id }}-${{ github.run_attempt }}-b'])assert.ok(workflow.includes(token),token);
  const bot=await read('ci/github/workflows/agent-source-release.yml');
  assert.match(bot,/group: mid-agent-source-release\n  #.*\n  queue: max\n  cancel-in-progress: false/);
  assert.match(bot,/sha="\$\{EXPECTED_HEAD_SHA\}"/);
  const installer=await read('ci/github/workflows/install-mid.yml');
  assert.ok(installer.includes("needs.verify_core_shards.result == 'success'"));
  assert.ok(installer.includes('npm run test:regressions'));
});

test('real differing build timestamps remain visible without granting full byte identity',()=>{
 const a=manifest(),b=manifest();b.identity.builtAtUtc='2026-10-30T15:00:01.000Z';
 const raw=JSON.stringify(b.identity,null,2)+'\n',f=b.files.find(f=>f.path==='mid-build-identity.json');f.bytes=Buffer.byteLength(raw);f.sha256=createHash('sha256').update(raw).digest('hex');
 const result=compareBuilds(a,b);assert.equal(result.equivalent,false);assert.equal(result.payloadEquivalent,true);assert.equal(result.executionMetadataDiffers,true);assert.equal(result.reuseAuthorized,false);
 b.identity.assetsSha256='0'.repeat(64);assert.throws(()=>compareBuilds(a,b),/mismatch/);
});
test('ignored local environment files cannot enter a clean source fingerprint invisibly',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'mid-build-inputs-'));
 const git=(...args)=>execFileSync('git',args,{cwd:dir,stdio:'pipe'});
 try{
  git('init','-q');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');
  await writeFile(path.join(dir,'.gitignore'),'.env*\n');await writeFile(path.join(dir,'package-lock.json'),'{}\n');
  git('add','.');git('commit','-qm','fixture');assert.match((await captureInputs(dir,{})).sourceSha,/^[a-f0-9]{40}$/);
  await writeFile(path.join(dir,'.env.local'),'VITE_lowercase=hidden\n');
  assert.equal(git('status','--porcelain').toString(),'');
  await assert.rejects(captureInputs(dir,{}));
 }finally{await rm(dir,{recursive:true,force:true})}
});
test('Source optional remote npm cache cannot block exact Node setup or bypass mandatory installation',async()=>{
 const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
 const source=await read('ci/github/workflows/chatgpt-pr-gate.yml');
 assert.equal(source,await read('.github/workflows/chatgpt-pr-gate.yml'));
 const setups=[...source.matchAll(/uses: actions\/setup-node@([a-f0-9]{40})[^\n]*\n        with:\n([\s\S]*?)(?=\n\n|\n      -)/g)];
 const requiredSourceJobs=['source_core','core_regressions','heavy_regressions','ruc_native_source_detection','ruc_native_full_admission','ruc27_qualification','visual_extreme'];
 const jobHeaders=[...source.matchAll(/^  ([a-z0-9_]+):\s*$/gm)];
 const actualSetups=jobHeaders.filter((match,index)=>{
   const body=source.slice(match.index,jobHeaders[index+1]?.index??source.length);
   return /uses: actions\/setup-node@[a-f0-9]{40}/.test(body);
 }).map(match=>match[1]);
 assert.deepEqual(actualSetups.sort(),requiredSourceJobs.sort(),'All expected Source jobs including original RUC admission must retain their own pinned Node setup');
 assert.equal(setups.length,requiredSourceJobs.length);
 for(const [,sha,config] of setups){assert.equal(sha,'8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce');assert.match(config,/node-version: 22.23.5/);assert.match(config,/package-manager-cache: false/);assert.doesNotMatch(config,/\bcache: npm/)}
 for(const token of ['npm ci','npm run audit:dependencies','npm run audit:all','npm run build','npm run test:regressions','fail-fast: false','Agent-Quellstand vollständig prüfen'])assert.ok(source.includes(token),token);
 // Only the two exact, advisory timing uploads may fail without failing the gate.
 assert.equal(inspectSourceTimingUploads(source,await read('ci/github/workflows/install-mid.yml')),true);
});

// Security qualification is executed by the existing mandatory parity test runner;
// no production workflow, token permission or release gate is changed here.
await import('../tools/ci/attested-reuse-policy.test.mjs');

// Protected main-only signing pilot is qualified under the existing mandatory parity regression.
await import('../tools/ci/protected-source-attestation.test.mjs');

// Verify protected Sigstore observations under the existing mandatory parity regression.
await import('../tools/ci/verify-protected-source-pilot.test.mjs');

test('Source and Installer derive release build inputs from the same code', async () => {
  const {releaseBuildInputs, resolveReleaseBuildInputs} = await import('../tools/ci/release-build-inputs.mjs');
  const defaults = resolveReleaseBuildInputs({VITE_METAR_PROXY_URL: 'https://example.invalid'});
  assert.equal(defaults.VITE_RADAR_PROXY_URL, defaults.VITE_METAR_PROXY_URL);
  assert.equal(defaults.VITE_ALERT_PROXY_URL, defaults.VITE_METAR_PROXY_URL);
  assert.equal(defaults.VITE_WORKER_SAME_ORIGIN_PATH, '/api/mid-worker');
  for (const name of ['chatgpt-pr-gate.yml', 'install-mid.yml']) {
    const active = await readFile(new URL('../.github/workflows/' + name, import.meta.url), 'utf8');
    assert.equal(active, await readFile(new URL('../ci/github/workflows/' + name, import.meta.url), 'utf8'));
    const steps = active.split('\n      - name: ');
    const builds = steps.filter(step => step.includes('npm run build'));
    assert.equal(builds.length, 3);
    for (const build of builds) {
      // Installer capture/upload/independent consumer now runs between the
      // shared input loader and build. Only those explicit steps may intervene;
      // none may replace or override Vite configuration.
      const before=steps.slice(0,steps.indexOf(build)),inputIndex=before.findLastIndex(step=>step.includes('run: node tools/ci/release-build-inputs.mjs'));
      assert.ok(inputIndex>=0);
      const inputStep=before[inputIndex];
      for(const middle of before.slice(inputIndex+1)){
        assert.ok(['Kanonische Installer-Eingaben vor dem Build erfassen','Unveränderliche Eingabeaufzeichnung übertragen','Signierten Installer-Build vor Regressionen unabhängig prüfen','Unveränderliche Consumerquittung übertragen'].includes(middle.split('\n')[0]));
        assert.doesNotMatch(middle,/^\s*(?:export\s+)?VITE_\w+\s*[:=]/m);
      }
      assert.match(inputStep, /run: node tools\/ci\/release-build-inputs\.mjs/);
      assert.deepEqual([...inputStep.matchAll(/^          VITE_(\w+): .*$/gm)].map(match => match[1]), releaseBuildInputs);
      for (const key of releaseBuildInputs) assert.ok(inputStep.includes('VITE_' + key + ': ${{ vars.VITE_' + key + ' }}'));
      assert.doesNotMatch(build, /^ +VITE_\w+:/m);
    }
  }
});

test('failed installer evidence refuses false lineage, retries, deployment and stale refs', async () => {
  const {assessFailedReleaseEvidence} = await import('../tools/ci/failed-release-evidence.mjs');
  const main = 'a'.repeat(40), stable = 'b'.repeat(40), source = 'c'.repeat(40);
  const bot = {login: 'mid-release-bot-meteomartini[bot]'};
  const run = {id: 1, run_attempt: 1, path: '.github/workflows/install-mid.yml', head_branch: 'main',
    head_sha: main, event: 'workflow_dispatch', status: 'completed', conclusion: 'failure'};
  const names = ['Vollständig geprüften Release sammeln und committen', 'Geprüften MID-Worker sicher automatisch veröffentlichen',
    ...[1, 2, 3].map(i => 'MID auf GitHub Pages veröffentlichen · Versuch ' + i),
    'Erfolgreichen Pages-/Worker-Release finalisieren'];
  const jobs = names.map((name, i) => ({name, id: i+1, run_id: 1, status: 'completed', conclusion: 'skipped'}));
  jobs.push({name: 'Release-Core-Regression · core-3/4', id: 7, run_id: 1, status: 'completed', conclusion: 'failure'});
  const evidence = {main, stable, finalRefs: {main, stable}, source: {sha: source, parents: [{sha: stable}]},
    packet: {sha: main, parents: [{sha: source}], author: bot, committer: bot,
      files: [{filename: 'MID-professional-replacement.zip', status: 'added'}]},
    run, jobs: {total_count: jobs.length, jobs}, installerRuns: {total_count: 1, workflow_runs: [run]}};
  assert.deepEqual(assessFailedReleaseEvidence(evidence), {eligibleForReview: true,
    reason: 'PREDEPLOY_FAILURE_CONFIRMED', mergeAuthorized: false, releaseAuthorized: false});
  for (const change of [
    e => e.finalRefs.main = stable,
    e => e.packet.files.push({filename: 'src/App.tsx'}),
    e => e.source.parents[0].sha = main,
    e => e.run.run_attempt = 2,
    e => {e.installerRuns.workflow_runs.push({id: 99, status: 'in_progress'}); e.installerRuns.total_count++;},
    e => e.jobs.jobs.pop(),
    e => e.jobs.jobs[1].conclusion = 'failure',
    e => e.jobs.jobs[1].steps = [{conclusion: 'success'}],
  ]) {
    const altered = structuredClone(evidence);
    change(altered);
    assert.equal(assessFailedReleaseEvidence(altered).eligibleForReview, false);
  }
});

test('failed-release reader rejects a stale ref before requesting any installer evidence', async () => {
  const {auditFailedRelease} = await import('../tools/ci/audit-failed-release.mjs');
  const main = 'a'.repeat(40), stable = 'b'.repeat(40);
  const requested = [];
  const get = path => {
    requested.push(path);
    return {object: {sha: stable}};
  };
  await assert.rejects(auditFailedRelease({expectedMain: main, expectedStable: stable, installerId: '43522922451'}, get), /Live refs differ/);
  assert.deepEqual(requested, ['git/ref/heads/main', 'git/ref/heads/mid-stable']);
  await assert.rejects(auditFailedRelease({expectedMain: main, expectedStable: stable, installerId: '../2'}, get), /installer run ID/);
  assert.equal(requested.length, 2);
});

test('failed-release reader checks each attempt and rejects a retry racing the audit', async () => {
  const {auditFailedRelease} = await import('../tools/ci/audit-failed-release.mjs');
  const main = 'a'.repeat(40), stable = 'b'.repeat(40), source = 'c'.repeat(40);
  const runPath = 'actions/runs/42';
  const input = {expectedMain: main, expectedStable: stable, installerId: '42'};
  const jobPaths = [1, 2].map(i => runPath + '/attempts/' + i + '/jobs?per_page=100');
  const request = async (attempt, race = '') => {
    const requested = [];
    let runReads = 0;
    let inventoryReads = 0;
    const get = async path => {
      requested.push(path);
      if (path === 'git/ref/heads/main') return {object: {sha: main}};
      if (path === 'git/ref/heads/mid-stable') return {object: {sha: stable}};
      if (path === runPath) {
        const run_attempt = ++runReads === 2 && race === 'attempt' ? attempt + 1 : attempt;
        return {id: 42, run_attempt, status: 'completed', conclusion: 'failure'};
      }
      if (path === 'commits/' + main) return {sha: main, parents: [{sha: source}]};
      if (path.startsWith('actions/workflows/install-mid.yml/runs?')) {
        const total_count = ++inventoryReads === 2 && race === 'inventory' ? 2 : 1;
        return {total_count};
      }
      return {};
    };
    if (race === 'attempt') await assert.rejects(auditFailedRelease(input, get), /run changed during audit/);
    else if (race === 'inventory') await assert.rejects(auditFailedRelease(input, get), /inventory changed during audit/);
    else if (attempt === 2) {
      assert.equal((await auditFailedRelease(input, get)).eligibleForReview, false);
      assert.equal(runReads, 2);
    } else await assert.rejects(auditFailedRelease(input, get), /history outside audit bounds/);
    return requested.filter(path => path.includes('/attempts/'));
  };
  assert.deepEqual(await request(2), jobPaths);
  assert.deepEqual(await request(2, 'attempt'), jobPaths);
  assert.deepEqual(await request(2, 'inventory'), jobPaths);
  for (const attempt of [0, 11]) assert.deepEqual(await request(attempt), []);
});

test('all captured inputs must still match after the independent build',()=>{
 const inputs=manifest().inputs;
 assert.doesNotThrow(()=>assertUnchangedInputs(inputs,{...inputs}));
 for(const key of Object.keys(inputs))assert.throws(()=>assertUnchangedInputs(inputs,{...inputs,[key]:'changed'}),new RegExp(key));
 const missing={...inputs};delete missing.npm;
 assert.throws(()=>assertUnchangedInputs(inputs,missing),/inventory/);
 assert.throws(()=>assertUnchangedInputs(inputs,{...inputs,unknown:'new'}),/inventory/);
});
test('only the wall-clock timestamp is excluded from payload parity, not version or unknown metadata',()=>{
 const a=manifest(),b=manifest();b.identity.version='0.9.85.378';
 const refresh=m=>{const raw=JSON.stringify(m.identity,null,2)+'\n',f=m.files.find(f=>f.path==='mid-build-identity.json');f.bytes=Buffer.byteLength(raw);f.sha256=createHash('sha256').update(raw).digest('hex')};
 refresh(b);const result=compareBuilds(a,b);assert.equal(result.equivalent,false);assert.equal(result.payloadEquivalent,false);assert.deepEqual(result.identityDifferences,['version']);
 b.identity.extra='unknown';refresh(b);assert.throws(()=>validateManifest(b),/metadata/);
});
test('independent parity builds use the identical eight canonical release inputs without remote npm cache',async()=>{
 const {releaseBuildInputs}=await import('../tools/ci/release-build-inputs.mjs');
 const w=await readFile(new URL('../.github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
 const step=w.split('\n      - name: ').find(s=>s.includes('run: node tools/ci/release-build-inputs.mjs'));
 assert.ok(step);assert.deepEqual([...step.matchAll(/^          VITE_(\w+): .*$/gm)].map(m=>m[1]),releaseBuildInputs);
 for(const k of releaseBuildInputs)assert.ok(step.includes('VITE_'+k+': ${{ vars.VITE_'+k+' }}'));
 assert.ok(w.includes('package-manager-cache: false'));assert.doesNotMatch(w,/\bcache: npm/);assert.ok(w.includes('- tools/ci/release-build-inputs.mjs'));
});

// The independent runner must verify actual transferred bytes, not just manifests.
await import('../tools/ci/build-transfer-observation.test.mjs');
test('artifact transfer remains bounded, same-run, diagnostic and nonprivileged',async()=>{
 const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
 const w=await read('ci/github/workflows/build-parity-qualification.yml');
 assert.equal(w,await read('.github/workflows/build-parity-qualification.yml'));
 assert.match(w,/permissions:\n  contents: read\n/);assertReadOnlyQualificationAttestations(w);assert.doesNotMatch(w,/pull_request_target:|\n\s+(?:run-id|github-token|overwrite):/);
 const payload='mid-build-payload-${{ github.run_id }}-${{ github.run_attempt }}-a';
 assert.equal(w.split('name: '+payload).length-1,3,'one producer, independent transfer check and explicitly gated B consumer');
 const upload=w.split('\n      - name: ').find(s=>s.includes('path: dist/'));
 assert.ok(upload);assert.match(upload,/if: matrix\.copy == 'a'/);assert.match(upload,/retention-days: 1/);assert.match(upload,/include-hidden-files: false/);assert.match(upload,/if-no-files-found: error/);
 const download=w.split('\n      - name: ').find(s=>s.includes('path: ${{ env.MID_AB_TEMP }}/payload-a'));
 assert.ok(download);assert.ok(download.includes(payload));assert.match(download,/digest-mismatch: error/);
 const seal=w.indexOf('build-transfer-observation.mjs seal '),transfer=w.indexOf('build-transfer-observation.mjs verify '),compare=w.indexOf('build-parity.mjs compare ');
 assert.ok(seal>w.indexOf('build-parity.mjs inventory ')&&seal<w.indexOf('path: dist/')&&transfer>w.indexOf('path: ${{ env.MID_AB_TEMP }}/payload-a')&&compare>transfer);
 assert.ok(w.includes('needs: independent_build'));assert.ok(w.includes('copy: [a, b]'));
 assert.equal((w.match(/path: dist\//g)||[]).length,1);assert.equal((w.match(/node-version: 22\.23\.5/g)||[]).length,4,'independent producer, byte verifier, A/B workers and acceptance share the pinned Node');
 assert.equal((w.match(/\$RUNNER_TEMP\/payload-a/g)||[]).length,1,'initial byte-only comparator has one payload read; A/B execution is separately bounded');
 for(const token of ['- tools/ci/build-transfer-observation.mjs','- tools/ci/build-transfer-observation.test.mjs','"$RUNNER_TEMP/a/transfer.json"','"$RUNNER_TEMP/b/transfer.json"','"$RUNNER_TEMP/transfer-result.json"'])assert.ok(w.includes(token),token);
});


test('target preparation preserves original identity and detects all later source or lock drift',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'mid-target-parity-'));
 const git=(...args)=>execFileSync('git',args,{cwd:root,stdio:'pipe'}),from='0.9.85.537',to='0.9.85.538';
 const pkg={version:from,dependencies:{fixture:'1.0.0'}},lock={version:from,packages:{'':{version:from,dependencies:pkg.dependencies},'node_modules/fixture':{version:'1.0.0'}}},target={fromVersion:from,toVersion:to,requireSourceOfTruth:true};
 const write=(p,v)=>writeFile(path.join(root,p),JSON.stringify(v,null,2)+'\n');
 try{
  git('init','-q');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');
  await write('package.json',pkg);await write('package-lock.json',lock);await write('MID_RELEASE_TARGET.json',target);
  await write('MID_IOS_STATUS.json',{releaseVersion:from,updatedAt:'2026-11-29T00:00:00.000Z',other:1});
  await writeFile(path.join(root,'unrelated.js'),'original');git('add','.');git('commit','-qm','original');
  const original=await captureInputs(root,{});
  assert.equal(validateReleaseTarget(target,pkg),to);
  for(const t of [{...target,fromVersion:to},{...target,toVersion:from},{...target,extra:true},null])assert.throws(()=>validateReleaseTarget(t,pkg),/target/);
  const preparedLock=structuredClone(lock);preparedLock.version=to;preparedLock.packages[''].version=to;
  await write('package.json',{...pkg,version:to});await write('package-lock.json',preparedLock);
  await rm(path.join(root,'MID_RELEASE_TARGET.json'));
  await write('MID_IOS_STATUS.json',{releaseVersion:to,updatedAt:'2026-11-30T00:00:00.000Z',other:1});
  const a=await preparedSnapshot(root,to);assert.notEqual(a.lockSha,original.lockSha);
  assert.equal(git('rev-parse','HEAD').toString().trim(),original.sourceSha);
  assertPreparedSnapshot(a,await preparedSnapshot(root,to,{allowOutput:true}));
  await write('MID_IOS_STATUS.json',{releaseVersion:to,updatedAt:'2026-11-30T00:00:01.000Z',other:1});
  const b=await preparedSnapshot(root,to);assert.equal(a.treeSha256,b.treeSha256);assert.notEqual(a.exactSha256,b.exactSha256);
  assert.throws(()=>assertPreparedSnapshot(a,b),/changed/);
  await write('MID_IOS_STATUS.json',{releaseVersion:to,updatedAt:'2026-11-30T00:00:01.000Z',other:2});
  await assert.rejects(preparedSnapshot(root,to),/iOS/);
  await write('MID_IOS_STATUS.json',{releaseVersion:to,updatedAt:'2026-11-30T00:00:00.000Z',other:1});
  await write('package-lock.json',{...preparedLock,extra:true});await assert.rejects(preparedSnapshot(root,to),/lockfile/);
  await write('package-lock.json',preparedLock);await write('package.json',{...pkg,version:to,extra:true});await assert.rejects(preparedSnapshot(root,to),/package/);
  await write('package.json',{...pkg,version:to});await writeFile(path.join(root,'unrelated.js'),'changed');await assert.rejects(preparedSnapshot(root,to),/path/);
  await writeFile(path.join(root,'unrelated.js'),'original');await writeFile(path.join(root,'unexpected.js'),'new');await assert.rejects(preparedSnapshot(root,to),/untracked/);
  await rm(path.join(root,'unexpected.js'));await write('MID_RELEASE_TARGET.json',target);await assert.rejects(preparedSnapshot(root,to),/not consumed/);
 }finally{await rm(root,{recursive:true,force:true})}
});
test('prepared source identity participates in cross-build comparison',()=>{
 const a=manifest(),b=manifest();
 for(const m of [a,b])Object.assign(m.inputs,{preparedVersion:m.identity.version,preparedLockSha:'a'.repeat(64),preparedTreeSha256:'b'.repeat(64)});
 assert.equal(compareBuilds(a,b).payloadEquivalent,true);
 b.inputs.preparedTreeSha256='c'.repeat(64);
 assert.equal(compareBuilds(a,b).payloadEquivalent,false);
 assert.deepEqual(compareBuilds(a,b).inputDifferences,['preparedTreeSha256']);
 b.inputs.preparedVersion='0.9.85.999';assert.throws(()=>validateManifest(b),/version/);
});

// Qualification-only: compare exact regression slot and execution evidence; never authorize reuse.
await import('../tools/ci/gate-parity-observation.test.mjs');

// Source and Installer use identical attempt/shard diagnostic namespaces; upload is not a gate.
function inspectSourceTimingUploads(source,installer){
 const fail=s=>{throw Error('Source timing observation: '+s)};
 const job=(doc,name)=>{const a=doc.indexOf('\n  '+name+':\n');if(a<0)fail('missing '+name);const tail=doc.slice(a+1),next=tail.slice(1).search(/\n  [a-z][a-z0-9_]*:\n/);return next<0?tail:tail.slice(0,next+1)};
 const inventory=(text)=>[...text.matchAll(/^          - shard: ([^\n]+)(?:\n            map_group: '([^'\n]*)')?$/gm)].map(x=>[x[1],x[2]??null]);
 const expectedCore=Array.from({length:4},(_,i)=>['core-'+(i+1)+'/4','']);
 const expectedHeavy=[['heavy-browser-state',''],['heavy-native-map',''],['heavy-mountain-visual',''],...[1,2,3].map(i=>['heavy-unified-map',i+'/3'])];
 for(const [a,b,prefix,expected] of [['core_regressions','verify_core_shards','core-shard-',expectedCore],['heavy_regressions','verify_heavy','',expectedHeavy]]){
  const s=job(source,a),i=job(installer,b),raw='mid-timings-'+prefix+'$'+'{{ strategy.job-index }}-$'+'{{ github.run_id }}-$'+'{{ github.run_attempt }}';
  const installerExpected=prefix?expected.map(([name])=>[name,null]):expected;
  if(JSON.stringify(inventory(s))!==JSON.stringify(expected)||JSON.stringify(inventory(i))!==JSON.stringify(installerExpected))fail('matrix identity/order '+a);
  const marker='      - name: Laufzeitbericht ohne Freigabewirkung speichern\n';
  if(s.split(marker).length!==2||i.split(marker).length!==2)fail('missing or duplicate upload '+a);
  const step=s.split(marker)[1],prior=s.split(marker)[0];
  // The Source browser-state shard now executes the exact same mandatory
  // wrappers in the attested private container; other shards still run npm
  // directly. Its job token may only read the image and its attestation.
  const scope=prefix?'    permissions:\n      contents: read\n':'    permissions:\n      contents: read\n      packages: read\n      attestations: read\n';
  const permissions=s.match(/^    permissions:\n(?:^      [^\n]+\n)+/m);
  const execution=prefix?'        run: npm run test:regressions\n':[
   '        run: |',
   '          if [ "$MID_REGRESSION_SHARD" = \'heavy-browser-state\' ]; then',
   '            node scripts/run-installer-browser-state.mjs source-test',
   '          else',
   '            npm run test:regressions',
   '          fi',
   ''
  ].join('\n');
  if(permissions?.[0]!==scope||prior.split(execution).length!==2)fail('required tests/read scope '+a);
  if(!prefix){
   const preparation=[
    '      - name: Verpflichtende Browserlaufzeiten separat vorbereiten',
    "        if: matrix.shard == 'heavy-browser-state'",
    '        timeout-minutes: 10',
    '        env:',
    '          GH_TOKEN: $'+'{{ github.token }}',
    '          MID_REGRESSION_SHARD: $'+'{{ matrix.shard }}',
    '          MID_MAP_QA_SHARD: $'+'{{ matrix.map_group }}',
    '        run: node scripts/run-installer-browser-state.mjs source-prepare',
    ''
   ].join('\n');
   if(prior.split(preparation).length!==2||prior.indexOf(preparation)>=prior.indexOf(execution)||
      (prior.match(/GH_TOKEN:/g)||[]).length!==1||
      (prior.match(/source-test/g)||[]).length!==1||
      (prior.match(/source-prepare/g)||[]).length!==1)fail('unsafe browser isolation '+a);
  }
  const expectedUpload=['        if: always()','        continue-on-error: true','        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2','        with:','          name: '+raw,'          path: $'+'{{ runner.temp }}/mid-regression-*/timings.json','          if-no-files-found: warn','          retention-days: 7','          include-hidden-files: false'].join('\n');
  if(step.trimEnd()!==expectedUpload)fail('unsafe upload '+a);
  if(!i.includes('          name: '+raw)||!i.includes('          path: $'+'{{ runner.temp }}/mid-regression-*/timings.json'))fail('Installer namespace drift');
  if(/secrets\.|contents: write|id-token:|attestations:|overwrite:|github-token:|run-id:/.test(step))fail('privilege or cross-run transport '+a);
 }
 if((source.match(/name: mid-timings-/g)||[]).length!==2)fail('unexpected upload');
 if((source.match(/continue-on-error/g)||[]).length!==2)fail('soft failure outside the two exact diagnostic uploads');
 return true;
}
function sourceTimingNegativeCases(s,i){
return [
 [s.replace('mid-timings-core-shard-$'+'{{ strategy.job-index }}-$'+'{{ github.run_id }}-$'+'{{ github.run_attempt }}','mid-timings-core-shard-$'+'{{ strategy.job-index }}-$'+'{{ github.run_id }}'),i],
 [s.replace("            map_group: '3/3'","            map_group: '2/3'"),i],
 [s,i.replace("            map_group: '3/3'","            map_group: '2/3'")],
 [s.replace('/mid-regression-*/timings.json','/**/*'),i],
 [s.replace('        continue-on-error: true\n        uses: actions/upload-artifact@','        continue-on-error: false\n        uses: actions/upload-artifact@'),i],
 [s.replace('          include-hidden-files: false','          include-hidden-files: false\n          github-token: $'+'{{ secrets.TEST }}'),i],
 [s.replace('        run: npm run test:regressions\n      - name: Laufzeitbericht','        run: echo skipped\n      - name: Laufzeitbericht'),i],
 [s+'\n# name: mid-timings-extra\n',i],
 [s.replace('        run: npm run test:regressions\n      - name: Laufzeitbericht','        continue-on-error: true\n        run: npm run test:regressions\n      - name: Laufzeitbericht'),i],
 [s.replace('  core_regressions:\n','  core_regressions:\n    continue-on-error: true\n'),i],
 [s.replace('          include-hidden-files: false','          include-hidden-files: false\n        run: echo unsafe'),i],
 [s.replace('        if: always()\n        continue-on-error: true','        if: success()\n        continue-on-error: true'),i],
 [s.replace('node scripts/run-installer-browser-state.mjs source-test','echo skipped browser'),i],
 [s.replace('            npm run test:regressions','            echo skipped heavy'),i],
 [s.replace('node scripts/run-installer-browser-state.mjs source-prepare','echo skipped image'),i],
 [s.replace("if [ \"$MID_REGRESSION_SHARD\" = 'heavy-browser-state' ]","if [ \"$MID_REGRESSION_SHARD\" != 'heavy-browser-state' ]"),i],
 [s.replace('      packages: read','      packages: write'),i],
 [s.replace('      attestations: read','      attestations: write'),i],
 [s.replace('      attestations: read\n',''),i],
 [s.replace('        timeout-minutes: 13\n        env:','        timeout-minutes: 13\n        continue-on-error: true\n        env:'),i]
];}
test('Source persists all ten timing observations without changing gate outcomes',async()=>{
 const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
 const [s,m,i]=await Promise.all(['.github/workflows/chatgpt-pr-gate.yml','ci/github/workflows/chatgpt-pr-gate.yml','.github/workflows/install-mid.yml'].map(read));
 assert.equal(s,m);assert.equal(inspectSourceTimingUploads(s,i),true);
 for(const [a,b] of sourceTimingNegativeCases(s,i)){assert.ok(a!==s||b!==i,'Each adversarial mutation must change the actual workflow');assert.throws(()=>inspectSourceTimingUploads(a,b),/Source timing observation:/);}
});

// Diagnostic execution evidence; never a source or installer admission decision.
await import('./lib/regression-execution-observation.test.mjs');

const {AB_SLOTS,verifyABRows,activateVerifiedPayload}=await import('../tools/ci/build-once-ab.mjs');
function abFixture(){
 const seed=manifest(),context={sourceSha:seed.inputs.sourceSha,workflowSha:'b'.repeat(40),runId:123,attempt:2};
 const plans=AB_SLOTS.map((s,i)=>({...s,executionPlanSha256:createHash('sha256').update(s.slot).digest('hex'),tests:[{name:'test-slot-'+i+'.mjs',sha256:'c'.repeat(64)}]}));
 const seedSha256='d'.repeat(64),rows=['a','b'].flatMap(arm=>plans.map(p=>({schema:'mid.build-ab-slot.v1',arm,slot:p.slot,builtHere:arm==='a',buildMs:arm==='a'?1500:0,elapsedMs:500,seedManifestSha256:seedSha256,manifest:structuredClone(seed),execution:{schema:'mid.regression-execution-observation.v1',state:'EXECUTION_OBSERVED',phase:'ab-'+arm,jobKey:'ab_regression',shard:p.shard,mapGroup:p.mapGroup,runId:context.runId,attempt:context.attempt,eventSha:context.sourceSha,checkoutSha:context.sourceSha,workflowSha:context.workflowSha,executionPlanSha256:p.executionPlanSha256,results:p.tests.map(t=>({...t,exitCode:0})),signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false}})));
 return {rows,seed,seedSha256,plans,context};
}
test('full A/B requires actual exact execution in all twenty slots and complete payload/input parity',()=>{const r=verifyABRows(abFixture());assert.equal(r.state,'FULL_REGRESSION_AB_OBSERVED');assert.equal(r.testExecutions,20);assert.equal(r.independentConsumerBuilds,10);assert.equal(r.reusedConsumerBuilds,0);assert.equal(r.signatureVerified,false);assert.equal(r.reuseAuthorized,false);assert.equal(r.releaseAuthorized,false);});
for(const [name,mutate] of [
 ['missing slot',f=>f.rows.pop()],['duplicate slot',f=>f.rows[1]=f.rows[0]],['foreign arm',f=>f.rows[0].arm='c'],['mixed attempt',f=>f.rows[0].execution.attempt++],['foreign checkout',f=>f.rows[0].execution.checkoutSha='e'.repeat(40)],['different plan',f=>f.rows[0].execution.executionPlanSha256='e'.repeat(64)],['omitted test',f=>f.rows[0].execution.results=[]],['failed test',f=>f.rows[0].execution.results[0].exitCode=1],['changed test bytes',f=>f.rows[0].execution.results[0].sha256='f'.repeat(64)],['changed Node',f=>f.rows[0].manifest.inputs.node='other'],['changed VITE inputs',f=>f.rows[0].manifest.inputs.environmentSha='f'.repeat(64)],['changed dependency lock',f=>f.rows[0].manifest.inputs.lockSha='f'.repeat(64)],['foreign producer manifest',f=>f.rows[0].seedManifestSha256='f'.repeat(64)],['B rebuilds secretly',f=>f.rows[10].builtHere=true],['unverified signature claim',f=>f.rows[0].execution.signatureVerified=true]
])test('full A/B rejects '+name,()=>{const f=abFixture();mutate(f);assert.throws(()=>verifyABRows(f));});

function abReplaceSlotTests(f,tests){
 const plan=f.plans[0];plan.tests=tests;
 for(const row of f.rows.filter(row=>row.slot===plan.slot))row.execution.results=tests.map(t=>({...t,exitCode:0}));
}
test('full A/B rejects a foreign test with no digest, including absent digest on both sides',()=>{
 for(const mutate of [
  f=>{f.rows[0].execution.results[0]={name:'test-foreign.mjs',exitCode:0};},
  f=>{delete f.plans[0].tests[0].sha256;for(const row of f.rows.filter(row=>row.slot===f.plans[0].slot))delete row.execution.results[0].sha256;},
  f=>abReplaceSlotTests(f,[{name:'test-x.mjs',sha256:'A'.repeat(64)}]),
  f=>abReplaceSlotTests(f,[{name:'test-x.mjs',sha256:'short'}]),
  f=>abReplaceSlotTests(f,[{name:'not-a-regression.mjs',sha256:'c'.repeat(64)}]),
  f=>abReplaceSlotTests(f,[{name:5,sha256:'c'.repeat(64)}]),
  f=>abReplaceSlotTests(f,[]),
  f=>abReplaceSlotTests(f,[{name:'test-duplicate.mjs',sha256:'c'.repeat(64)},{name:'test-duplicate.mjs',sha256:'d'.repeat(64)}]),
  f=>{delete f.plans[0].executionPlanSha256;for(const row of f.rows.filter(row=>row.slot===f.plans[0].slot))delete row.execution.executionPlanSha256;},
  f=>{f.plans[0].executionPlanSha256='bad';for(const row of f.rows.filter(row=>row.slot===f.plans[0].slot))row.execution.executionPlanSha256='bad';},
  f=>{f.rows[0].execution.results[0]=null;},
  f=>{f.rows[0].execution.results[0].sha256=['c'.repeat(64)];},
  f=>{abReplaceSlotTests(f,[{name:'test-a.mjs',sha256:'c'.repeat(64)},{name:'test-b.mjs',sha256:'d'.repeat(64)}]);f.rows[0].execution.results[1]=f.rows[0].execution.results[0];}
 ]){const f=abFixture();mutate(f);assert.throws(()=>verifyABRows(f),/MID_BUILD_AB_(PLAN_TEST_INVENTORY|INCOMPLETE_OR_FAILED_TESTS|EXECUTION_IDENTITY)/);}
});
test('full A/B exact set comparison is order independent and bounded by existing test inventory limit',()=>{
 const f=abFixture(),tests=Array.from({length:3000},(_,i)=>({name:'test-bound-'+i+'.mjs',sha256:'c'.repeat(64)}));
 abReplaceSlotTests(f,tests);
 const expected=verifyABRows(f);assert.equal(expected.testExecutions,6018);
 f.rows[0].execution.results.reverse();assert.deepEqual(verifyABRows(f),expected);
 abReplaceSlotTests(f,[...tests,{name:'test-overflow.mjs',sha256:'c'.repeat(64)}]);
 assert.throws(()=>verifyABRows(f),/MID_BUILD_AB_PLAN_TEST_INVENTORY/);
});

test('full A/B workflow executes both complete ten-slot matrices and verifies transferred bytes before reused tests',async()=>{
 const s=await readFile(new URL('../ci/github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
 assert.match(s,/arm: \[a, b\]/);for(const slot of AB_SLOTS)assert.ok(s.includes(slot.slot));
 assert.match(s,/needs: \[ab_regression, compare\]/);assert.ok(s.indexOf('verify-payload')<s.indexOf('run: npm run test:regressions'));assert.match(s,/merge-multiple: false/);assert.match(s,/if: matrix.arm == 'a'/);assert.match(s,/if: matrix.arm == 'b'/);
 assert.doesNotMatch(s,/continue-on-error|secrets\.|contents: write|id-token: write|pages: write/);
});

const {inspectABRun,verifyProtectedABSignature,selectABRun,inspectSupersededABJobs,collectPromotionABAssociation}=await import('../tools/ci/protected-build-ab.mjs');
function nativeABFixture(){
 const own={id:1305110795,full_name:'MeteoMartini/MID'},headSha='a'.repeat(40),run={id:123,name:'Zwei unabhängige MID-Builds ohne Wiederverwendungsfreigabe vergleichen',run_attempt:2,workflow_id:999,path:'.github/workflows/build-parity-qualification.yml',event:'pull_request',status:'completed',conclusion:'success',head_sha:headSha,repository:own,head_repository:own,pull_requests:[{number:42}]};
 const names=['Aktuelle geschützte A/B-Basis prüfen','Unabhängiger Paritätsbuild · a','Unabhängiger Paritätsbuild · b','Vollständige Byte- und Eingabeparität vergleichen','Alle zwanzig A/B-Ausführungen unabhängig vergleichen',...['a','b'].flatMap(a=>AB_SLOTS.map(s=>'Vollständige A/B-Regression · '+a+' · '+s.slot))];
 const required=['Kanonische lokale Eingaben vorbereiten','Alle lokalen Eingaben und das wirklich verwendete Bundle erfassen','Unabhängige Build-Eingaben und Nutzbytes vergleichen','Alle obligatorischen Regressionen des unveränderten Shards ausführen','Tatsächliche Testausführung und verwendete Bytes versiegeln','Eigenständigen SHA-/Run-/Attempt-Beleg speichern'];
 const jobs={total_count:25,jobs:names.map((name,i)=>({id:i+1,name,workflow_name:'Zwei unabhängige MID-Builds ohne Wiederverwendungsfreigabe vergleichen',run_id:123,run_attempt:2,head_sha:headSha,status:'completed',conclusion:'success',steps:[...required.map((name,i)=>({name,number:i+1,status:'completed',conclusion:'success'})),...['A · eigenen Produktionsbuild vollständig erzeugen','B · einmal erzeugtes Bundle desselben Runs laden','B · sämtliche übertragenen Bytes vor Testausführung verifizieren'].map((step,k)=>({name:step,number:10+k,status:'completed',conclusion:name.includes(' · a · ')?k===0?'success':'skipped':k===0?'skipped':'success'}))]}))};
 const artifactNames=['mid-build-parity-123-2-a','mid-build-payload-123-2-a',...['a','b'].flatMap(a=>AB_SLOTS.map(s=>'mid-build-ab-123-2-'+a+'-'+s.slot)),...['extra1','extra2','extra3']];
 const artifacts={total_count:25,artifacts:artifactNames.map((name,i)=>({id:i+1,name,expired:false,size_in_bytes:100,digest:'sha256:'+'c'.repeat(64),workflow_run:{id:123,repository_id:1305110795,head_repository_id:1305110795,head_sha:headSha}}))};
 return {run,jobs,artifacts,expected:{headSha,prNumber:42,workflowId:999}};
}
test('protected A/B signer requires all25 native jobs, exact A/build and B/transfer steps and22 artifact identities',()=>{const f=nativeABFixture();assert.equal(inspectABRun(f.run,f.jobs,f.artifacts,f.expected).length,22);});
for(const [name,mutate] of [['wrong native run name',f=>f.run.name='MID Build Parity Qualification'],['workflow definition name substituted for native job run name',f=>f.jobs.jobs[0].workflow_name='MID Build Parity Qualification'],['missing native job',f=>f.jobs.jobs.pop()],['failed native job',f=>f.jobs.jobs[4].conclusion='failure'],['skipped actual regression',f=>f.jobs.jobs[5].steps[3].conclusion='skipped'],['B actually rebuilt',f=>f.jobs.jobs.find(j=>j.name.includes(' · b · ')).steps[6].conclusion='success'],['mixed artifact head',f=>f.artifacts.artifacts[0].workflow_run.head_sha='e'.repeat(40)],['expired artifact',f=>f.artifacts.artifacts[0].expired=true],['duplicate artifact',f=>f.artifacts.artifacts[1].id=1],['foreign repository',f=>f.run.repository.id=1],['incomplete artifact page',f=>f.artifacts.total_count++]])test('protected A/B rejects '+name,()=>{const f=nativeABFixture();mutate(f);assert.throws(()=>inspectABRun(f.run,f.jobs,f.artifacts,f.expected));});
const signatureBytes=Buffer.from('subject'),signatureSha='a'.repeat(40),signatureInvocation={signingRunId:47568464895,signingAttempt:2};
function signatureFixture(attempt=2,runId=47568464895){
 const signer='https://github.com/MeteoMartini/MID/.github/workflows/attested-source-qualification.yml@refs/heads/main';
 return {verificationResult:{signature:{certificate:{sourceRepositoryURI:'https://github.com/MeteoMartini/MID',sourceRepositoryIdentifier:'1305110795',
  sourceRepositoryDigest:signatureSha,sourceRepositoryRef:'refs/heads/main',issuer:'https://token.actions.githubusercontent.com',
  buildSignerURI:signer,buildSignerDigest:signatureSha,buildConfigURI:signer,buildConfigDigest:signatureSha,
  buildTrigger:'workflow_run',runnerEnvironment:'github-hosted',runInvocationURI:'https://github.com/MeteoMartini/MID/actions/runs/'+runId+'/attempts/'+attempt}},
  verifiedTimestamps:[{}],statement:{_type:'https://in-toto.io/Statement/v1',predicateType:'https://slsa.dev/provenance/v1',
   subject:[{digest:{sha256:createHash('sha256').update(signatureBytes).digest('hex')}}]}}};
}
test('protected A/B certificate binds the exact digest, repo, signer SHA, ref and verified timestamp',()=>{
 const verified=[signatureFixture()];
 assert.equal(verifyProtectedABSignature(signatureBytes,verified,signatureSha,signatureInvocation),true);
 for(const mutate of [v=>v[0].verificationResult.verifiedTimestamps=[],v=>v[0].verificationResult.signature.certificate.sourceRepositoryRef='refs/pull/42/merge',v=>v[0].verificationResult.statement.subject[0].digest.sha256='b'.repeat(64)]){
  const v=structuredClone(verified);mutate(v);assert.throws(()=>verifyProtectedABSignature(signatureBytes,v,signatureSha,signatureInvocation));
 }
});
test('identical re-attested bytes select only the exact current certified invocation, in either order',()=>{
 for(const verified of [[signatureFixture(1),signatureFixture(2)],[signatureFixture(2),signatureFixture(1)],
  [signatureFixture(1,47568464894),signatureFixture(2)]])
  assert.equal(verifyProtectedABSignature(signatureBytes,verified,signatureSha,signatureInvocation),true);
});
test('no historical green substitution or duplicate current invocation can satisfy A/B signature identity',()=>{
 for(const verified of [[],[signatureFixture(1)],[signatureFixture(2,47568464894)],[signatureFixture(2),signatureFixture(2)],Array.from({length:101},()=>signatureFixture(1))])
  assert.throws(()=>verifyProtectedABSignature(signatureBytes,verified,signatureSha,signatureInvocation));
 for(const expected of [undefined,{}, {signingRunId:0,signingAttempt:2},{signingRunId:47568464895,signingAttempt:0},
  {signingRunId:Number.MAX_SAFE_INTEGER+1,signingAttempt:2}])
  assert.throws(()=>verifyProtectedABSignature(signatureBytes,[signatureFixture()],signatureSha,expected));
});
for(const [field,value] of [['issuer','https://foreign.invalid'],['buildSignerURI','https://github.com/other/repo/workflow'],
 ['buildSignerDigest','b'.repeat(40)],['buildConfigURI','https://github.com/other/repo/workflow'],['buildConfigDigest','b'.repeat(40)],
 ['buildTrigger','pull_request'],['runnerEnvironment','self-hosted'],['sourceRepositoryURI','https://github.com/other/repo'],
 ['sourceRepositoryIdentifier','1'],['sourceRepositoryDigest','b'.repeat(40)],
 ['runInvocationURI',undefined],['runInvocationURI','https://github.com/other/repo/actions/runs/47568464895/attempts/2'],
 ['runInvocationURI','https://github.com/MeteoMartini/MID/actions/runs/047568464895/attempts/2'],
 ['runInvocationURI','https://github.com/MeteoMartini/MID/actions/runs/47568464895/attempts/02']])
 test('every A/B verified result retains strict '+field+' identity '+String(value),()=>{
  const v=[signatureFixture(1),signatureFixture(2)];v[0].verificationResult.signature.certificate[field]=value;
  assert.throws(()=>verifyProtectedABSignature(signatureBytes,v,signatureSha,signatureInvocation));
 });
test('protected A/B cannot receive a deploy token or run on untrusted PR code',async()=>{
 const s=await readFile(new URL('../ci/github/workflows/attested-source-qualification.yml',import.meta.url),'utf8'),verifier=s.split('\n  verify_build_ab:')[1].split('\n  activate_successor:')[0];
 assert.match(verifier,/attestations: read/);assert.match(verifier,/ref: \$\{\{github.sha\}\}/);assert.match(verifier,/protected-build-ab\.mjs verify/);assert.doesNotMatch(verifier,/secrets\.|contents: write|id-token: write|attestations: write|continue-on-error/);
 assert.match(s,/needs: \[attest_source, verify_observation, verify_build_ab\]/);assert.match(s,/needs.verify_build_ab.result == 'success'/);assert.match(s,/ab_available == 'false' && needs.verify_build_ab.result == 'skipped'/);
});

function supersededFixture(){
 const f=nativeABFixture(),old={...f.run,id:122,run_number:10,conclusion:'cancelled'},latest={...f.run,id:123,run_number:11};
 return {...f,matches:[latest,old],old,latest};
}
test('native reopened pilot selects unique newest success and retains cancelled predecessor',()=>{const f=supersededFixture(),r=selectABRun(f.matches,f.expected);assert.equal(r.latest.id,123);assert.deepEqual(r.superseded.map(r=>r.id),[122]);});
for(const [name,mutate] of [
 ['newest failed cannot fall back to old green',f=>{f.old.conclusion='success';f.latest.conclusion='failure';}],
 ['newest pending',f=>f.latest.status='queued'],
 ['older still running',f=>f.old.status='in_progress'],
 ['older failed is not silently discarded',f=>f.old.conclusion='failure'],
 ['older successful is ambiguous',f=>f.old.conclusion='success'],
 ['duplicate number',f=>f.old.run_number=f.latest.run_number],
 ['inverted native ordering',f=>f.old.id=124],
 ['foreign old PR',f=>{f.old.pull_requests=[{number:99}];}],
 ['foreign old repository',f=>{f.old.repository={id:1,full_name:'x/y'};}]
])test('reopened A/B rejects '+name,()=>{const f=supersededFixture();mutate(f);assert.throws(()=>selectABRun(f.matches,f.expected));});
test('superseded job evidence is complete, terminal and attempt-bound; partial success is no acceptance',()=>{
 const f=supersededFixture(),jobs={total_count:1,jobs:[{id:500,name:'seed-b',run_id:122,run_attempt:f.old.run_attempt,head_sha:f.old.head_sha,status:'completed',conclusion:'success'}]};
 assert.equal(inspectSupersededABJobs(f.old,jobs)[0].conclusion,'success');
 for(const mutate of [j=>j.total_count++,j=>j.jobs[0].status='in_progress',j=>j.jobs[0].run_attempt++,j=>j.jobs[0].conclusion=null]){const j=structuredClone(jobs);mutate(j);assert.throws(()=>inspectSupersededABJobs(f.old,j));}
});

const {buildExecutionImage}=await import('../tools/ci/build-parity.mjs');
test('pinned A/B container fingerprints actual OS packages across host rollout and rejects package drift',async()=>{
 const env={GITHUB_ACTIONS:'true',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/build-parity-qualification.yml@refs/pull/42/merge',MID_BUILD_CONTAINER_IMAGE:'ubuntu@sha256:'+'a'.repeat(64),ImageVersion:'20261129.15.1'},deps={readOS:async()=> 'ID=ubuntu\nVERSION_ID="24.04"\n',packages:()=> 'git=1\nlibc6=2\n'};
 const a=await buildExecutionImage(env,deps);assert.equal(a,await buildExecutionImage({...env,ImageVersion:'20261122.9.1'},deps));assert.notEqual(a,await buildExecutionImage(env,{...deps,packages:()=> 'git=2\nlibc6=2\n'}));
 assert.equal(await buildExecutionImage({ImageVersion:'host-1'}),'host-1');
 for(const e of [{...env,MID_BUILD_CONTAINER_IMAGE:'ubuntu:latest'},{...env,GITHUB_ACTIONS:'false'},{...env,GITHUB_WORKFLOW_REF:'foreign/workflow'}])await assert.rejects(buildExecutionImage(e,deps));
 await assert.rejects(buildExecutionImage(env,{...deps,readOS:async()=> 'ID=debian\nVERSION_ID="12"\n'}));await assert.rejects(buildExecutionImage(env,{...deps,packages:()=> ''}));
});
test('all A/B consumers retain one immutable qualified system and every existing gate',async()=>{
 const s=await readFile(new URL('../ci/github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
 const prepared=s.includes('image: ghcr.io/meteomartini/mid-ab-system@sha256:');
 const pins=[...s.matchAll(/image: ((?:ubuntu|ghcr\.io\/meteomartini\/mid-ab-system)@sha256:[a-f0-9]{64})/g)].map(m=>m[1]);
 assert.equal(pins.length,4);assert.equal(new Set(pins).size,1);assert.equal((s.match(/MID_BUILD_CONTAINER_IMAGE:/g)||[]).length,4);
 assert.equal((s.match(/Eigentümer des isolierten Container-Checkouts prüfen/g)||[]).length,4);assert.match(s,/realpath/);assert.match(s,/chown --/);assert.doesNotMatch(s,/safe\.directory/);
 assert.equal((s.match(/MID_AB_TEMP: \/__w\/_temp/g)||[]).length,4);assert.doesNotMatch(s,/runner\.temp/);assert.match(s,/test \"\$RUNNER_TEMP\" = \"\$MID_AB_TEMP\"/);
 if(prepared){
  const pin=await qualifiedSystemPin();assert.ok(pins.every(p=>p===pin.image));
  assert.equal((s.match(/Qualifizierte Container-Systembasis prüfen/g)||[]).length,4);assert.doesNotMatch(s,/apt-get|install-deps/);
  assert.equal((s.match(/username: \$\{\{ github.actor \}\}/g)||[]).length,4);assert.equal((s.match(/password: \$\{\{ github.token \}\}/g)||[]).length,4);assert.match(s,/packages: read/);
 }else{
  assert.equal((s.match(/Identische Container-Systemabhängigkeiten bereitstellen/g)||[]).length,4);assert.equal((s.match(/playwright@1\.56\.1 -- playwright install-deps chromium webkit/g)||[]).length,4);assert.match(s,/libnss3/);
 }
 assert.doesNotMatch(s,/container:\n      image: (?:ubuntu:|ghcr\.io\/[^\n]*:latest)/);
});
async function qualifiedSystemPin(){
 const p=JSON.parse(await readFile(new URL('../ci/github/ab-system-image.json',import.meta.url),'utf8'));
 assert.equal(p.schema,'mid.ab-system-image.v1');assert.match(p.image,/^ghcr\.io\/meteomartini\/mid-ab-system@sha256:[a-f0-9]{64}$/);
 for(const field of ['qualified','signatureVerified','registryPullVerified','enginesQualified'])assert.equal(p[field],true,field);
 assert.equal(p.base,'ubuntu@sha256:261d8cb462e9e7dba34577fd5e443220b1d9cc650157958bbab4523a5c5124e2');assert.equal(p.snapshot,'20261203T040000Z');
 assert.equal(p.node,'v22.23.5');assert.equal(p.playwright,'1.56.1');assert.equal(p.architecture,'linux/amd64');assert.equal(p.applicationBuildReused,false);assert.equal(p.releaseAuthorized,false);
 assert.match(p.rootSha,/^[a-f0-9]{40}$/);assert.ok(Number.isSafeInteger(p.runId)&&p.runId>0);assert.deepEqual(p.engines,['chromium','webkit']);
 const {recipe}=await import('../tools/recovery/publish-ab-image.mjs');assert.equal(p.recipeSha256,createHash('sha256').update(recipe).digest('hex'));
 assert.ok(Array.isArray(p.packages)&&p.packages.length>20);assert.equal(new Set(p.packages).size,p.packages.length);assert.deepEqual(p.packages,[...p.packages].sort());
 assert.equal(p.packageSha256,createHash('sha256').update(p.packages.join('\n')).digest('hex'));
 return p;
}

async function payloadActivationFixture(){
 const root=await mkdtemp(path.join(tmpdir(),'mid-ab-stage-')),stage=path.join(root,'staging'),target=path.join(root,'dist'),m=manifest();
 await mkdir(stage);await mkdir(target);await writeFile(path.join(target,'old-asset.js'),'old');
 const bytes={'index.html':Buffer.from('0123456789'),'version.json':Buffer.alloc(0)};
 for(const e of m.files.filter(e=>e.path!=='mid-build-identity.json')){e.bytes=bytes[e.path].length;e.sha256=createHash('sha256').update(bytes[e.path]).digest('hex');}
 m.identity.assetsSha256=createHash('sha256').update(m.files.filter(e=>e.path!=='mid-build-identity.json').map(e=>e.path+'\0'+e.sha256+'\n').join('')).digest('hex');
 bytes['mid-build-identity.json']=Buffer.from(JSON.stringify(m.identity,null,2)+'\n');const e=m.files.find(e=>e.path==='mid-build-identity.json');e.bytes=bytes[e.path].length;e.sha256=createHash('sha256').update(bytes[e.path]).digest('hex');
 for(const [name,b] of Object.entries(bytes))await writeFile(path.join(stage,name),b);
 return {root,stage,target,m};
}
test('B installs only verified staging bytes and removes stale tracked dist assets',async()=>{const f=await payloadActivationFixture();try{const r=await activateVerifiedPayload(f.root,f.stage,f.m);assert.equal(r.reuseAuthorized,false);assert.equal(await readFile(path.join(f.target,'index.html'),'utf8'),'0123456789');await assert.rejects(readFile(path.join(f.target,'old-asset.js')),{code:'ENOENT'});}finally{await rm(f.root,{recursive:true,force:true});}});
test('B corrupt staging cannot remove the existing checkout bundle',async()=>{const f=await payloadActivationFixture();try{await writeFile(path.join(f.stage,'index.html'),'corrupt');await assert.rejects(activateVerifiedPayload(f.root,f.stage,f.m));assert.equal(await readFile(path.join(f.target,'old-asset.js'),'utf8'),'old');}finally{await rm(f.root,{recursive:true,force:true});}});
test('B rejects a symlink target and overlapping staging without following or deleting it',async()=>{const f=await payloadActivationFixture();try{await assert.rejects(activateVerifiedPayload(f.root,f.target,f.m));await rm(f.target,{recursive:true});await symlink(f.stage,f.target);await assert.rejects(activateVerifiedPayload(f.root,f.stage,f.m));assert.equal(await readFile(path.join(f.stage,'index.html'),'utf8'),'0123456789');}finally{await rm(f.root,{recursive:true,force:true});}});

test('B activates verified payload across the separate Linux temp bind mount without EXDEV', {skip:process.platform!=='linux'},async()=>{
 const f=await payloadActivationFixture(),cross=await mkdtemp('/dev/shm/mid-ab-cross-');
 try{
  await cp(f.stage,cross,{recursive:true});
  await assert.rejects(rename(cross,path.join(f.root,'cross-mount-probe')),{code:'EXDEV'});
  await activateVerifiedPayload(f.root,cross,f.m);
  assert.equal(await readFile(path.join(f.target,'index.html'),'utf8'),'0123456789');
  assert.equal(await readFile(path.join(cross,'index.html'),'utf8'),'0123456789');
 }finally{await rm(cross,{recursive:true,force:true});await rm(f.root,{recursive:true,force:true});}
});

test('signed snapshot provisioning remains pinned before package fetch, moved once only after qualification',async()=>{
 const s=await readFile(new URL('../ci/github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
 assert.equal(s,await readFile(new URL('../.github/workflows/build-parity-qualification.yml',import.meta.url),'utf8'));
 if(s.includes('image: ghcr.io/meteomartini/mid-ab-system@sha256:')){
  await qualifiedSystemPin();const {recipe}=await import('../tools/recovery/publish-ab-image.mjs');
  assert.ok(recipe.indexOf('APT::Snapshot "20261203T040000Z";')<recipe.indexOf('RUN apt-get update'));
  assert.match(recipe,/playwright@1\.56\.1 -- playwright install-deps chromium webkit/);assert.doesNotMatch(recipe,/AllowUnauthenticated|Check-Valid-Until|trusted=yes/);
  assert.doesNotMatch(s,/apt-get/);
 }else{
  const setups=s.split('      - name: Identische Container-Systemabhängigkeiten bereitstellen').slice(1);assert.equal(setups.length,4);
  for(const setup of setups){const block=setup.split('      - name:')[0],pin=block.indexOf('APT::Snapshot "20261203T040000Z";');assert.ok(pin>=0&&pin<block.indexOf('APT::Update::Error-Mode=any update'));assert.match(block,/\/etc\/apt\/apt.conf.d\/50-mid-ab-snapshot/);assert.doesNotMatch(block,/AllowUnauthenticated|Check-Valid-Until|trusted=yes/);}
 }
 const module=await readFile(new URL('../tools/ci/build-parity.mjs',import.meta.url),'utf8');assert.match(module,/image:await buildExecutionImage/);
});
test('snapshot TLS verification uses public roots and signed CA installation without bypass',async()=>{
 const s=await readFile(new URL('../ci/github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
 if(s.includes('image: ghcr.io/meteomartini/mid-ab-system@sha256:')){
  await qualifiedSystemPin();const {recipe}=await import('../tools/recovery/publish-ab-image.mjs');
  const producer=await readFile(new URL('../tools/recovery/publish-ab-image.mjs',import.meta.url),'utf8');
  assert.match(producer,/tls.rootCertificates/);assert.ok(recipe.indexOf('COPY public-roots.pem')<recipe.indexOf('RUN apt-get update'));
  assert.match(recipe,/Acquire::https::CaInfo "\/opt\/mid-provision\/public-roots.pem"/);assert.match(recipe,/Signed-By: \/usr\/share\/keyrings\/ubuntu-archive-keyring.gpg/);assert.match(recipe,/URIs: https:\/\/snapshot\.ubuntu\.com\/ubuntu\/20261203T040000Z\//);assert.match(recipe,/ca-certificates/);assert.doesNotMatch(recipe,/Verify-Peer=false|Verify-Host=false|AllowUnauthenticated|trusted=yes/);
 }else{
  const blocks=s.split('      - name: Identische Container-Systemabhängigkeiten bereitstellen').slice(1);assert.equal(blocks.length,4);
  for(const tail of blocks){const b=tail.split('      - name:')[0];assert.ok(b.indexOf('rootCertificates')<b.indexOf('APT::Update::Error-Mode=any update'));assert.match(b,/test -x \/__e\/node24\/bin\/node/);assert.equal((b.match(/Acquire::https::CaInfo=/g)||[]).length,2);assert.doesNotMatch(b,/Verify-Peer=false|Verify-Host=false|AllowUnauthenticated|trusted=yes/);}
 }
});

// The published, digest-qualified system image moves provisioning only.
// Actual dpkg inventories still participate in every A/B input identity.
test('prepared A/B image requires exact qualified repository pin and actual package identity',async()=>{
 const image='ghcr.io/meteomartini/mid-ab-system@sha256:'+'1'.repeat(64);
 const env={GITHUB_ACTIONS:'true',GITHUB_WORKFLOW_REF:'MeteoMartini/MID/.github/workflows/build-parity-qualification.yml@refs/pull/42/merge',MID_BUILD_CONTAINER_IMAGE:image};
 const pin={schema:'mid.ab-system-image.v1',image,qualified:true,signatureVerified:true,registryPullVerified:true,applicationBuildReused:false,releaseAuthorized:false,node:'v22.23.5',playwright:'1.56.1',architecture:'linux/amd64',rootSha:'a'.repeat(40),runId:1};
 const deps={readOS:async()=> 'ID=ubuntu\nVERSION_ID="24.04"\n',packages:()=> 'git=1\nlibc6=2\n',readImagePin:async()=>JSON.stringify(pin)};
 const a=await buildExecutionImage(env,deps);assert.ok(a.startsWith(image+';dpkg='));assert.notEqual(a,await buildExecutionImage(env,{...deps,packages:()=> 'git=2\nlibc6=2\n'}));
 for(const field of ['qualified','signatureVerified','registryPullVerified'])await assert.rejects(buildExecutionImage(env,{...deps,readImagePin:async()=>JSON.stringify({...pin,[field]:false})}));
 for(const patch of [{image:image.replace('1','2')},{rootSha:'bad'},{runId:0},{node:'v24.0.0'},{architecture:'linux/arm64'},{releaseAuthorized:true}])await assert.rejects(buildExecutionImage(env,{...deps,readImagePin:async()=>JSON.stringify({...pin,...patch})}));
 await assert.rejects(buildExecutionImage({...env,MID_BUILD_CONTAINER_IMAGE:image.replace('meteomartini/','foreign/')},deps));
 await assert.rejects(buildExecutionImage(env,{...deps,readImagePin:async()=>{throw Error('missing pin')}}));
});


function promotionAssociationFixture(){
 const own={id:1305110795,full_name:'MeteoMartini/MID'},sourceSha='a'.repeat(40),originalBaseSha='b'.repeat(40),mergeSha='c'.repeat(40),signerSha='d'.repeat(40),packageSha='e'.repeat(40),mergedAt='2026-12-03T13:53:51Z';
 const request={sourceSha,originalBaseSha,mergeSha,mergedAt,prNumber:42,sourceAttempt:1,trigger:{schema:'mid.protected-promotion-trigger.v1',stableSha:signerSha,packageSha,installerRunId:33,installerAttempt:1,sourceAttempt:1}};
 const pr={id:1234,number:42,state:'closed',draft:false,merged:true,merged_at:mergedAt,merge_commit_sha:mergeSha,head:{sha:sourceSha,ref:'chatgpt/v0.9.85.562-example',repo:own},base:{sha:originalBaseSha,ref:'main',repo:own}};
 const response={head:[structuredClone(pr)],merge:[structuredClone(pr)],pr:structuredClone(pr)};
 delete response.head[0].merged;delete response.merge[0].merged;
 const get=async p=>p==='commits/'+sourceSha+'/pulls?per_page=100&page=1'?response.head:p==='commits/'+mergeSha+'/pulls?per_page=100&page=1'?response.merge:p==='pulls/42'?response.pr:Promise.reject(Error('unexpected GET '+p));
 return {request,signerSha,response,get};
}
const associationCases=[
 ['missing head association',f=>f.response.head=[]],['missing merge association',f=>f.response.merge=[]],['multiple head associations',f=>f.response.head.push(structuredClone(f.response.head[0]))],['wrong PR identity',f=>f.response.merge[0].id++],['foreign head repo',f=>f.response.head[0].head.repo.id=9],['wrong base',f=>f.response.pr.base.sha='f'.repeat(40)],['wrong merge',f=>f.response.merge[0].merge_commit_sha='f'.repeat(40)],['unmerged PR',f=>f.response.pr.merged=false],['open PR',f=>f.response.pr.state='open'],['draft PR',f=>f.response.pr.draft=true],['wrong source attempt',f=>f.request.trigger.sourceAttempt=2],['manual request',f=>f.request.trigger=null],['signer drift',f=>f.request.trigger.stableSha='f'.repeat(40)],['invalid date',f=>f.request.mergedAt='2026-02-31T12:00:00Z'],['changed branch',f=>f.response.head[0].head.ref='chatgpt/other']
];
test('historical empty native A/B PR array requires exact protected promotion association and pre-merge timestamps',async()=>{
 const p=promotionAssociationFixture(),a=await collectPromotionABAssociation(p),f=nativeABFixture(),run={...f.run,run_number:10,head_branch:a.headBranch,created_at:'2026-12-03T11:20:31Z',run_started_at:'2026-12-03T11:20:31Z',updated_at:'2026-12-03T11:54:26Z',pull_requests:[]},expected={...f.expected,association:a};
 assert.equal(inspectABRun(run,f.jobs,f.artifacts,expected).length,22);
 assert.equal(selectABRun([run],expected).latest.id,run.id);
 assert.throws(()=>selectABRun([run],f.expected));
 assert.throws(()=>inspectABRun(run,f.jobs,f.artifacts,f.expected));
 for(const mutate of [r=>delete r.pull_requests,r=>r.pull_requests=[{number:999}],r=>r.pull_requests=[{number:42},{number:42}],r=>r.head_branch='chatgpt/foreign',r=>r.updated_at='2026-12-03T13:53:52Z',r=>r.run_started_at='2026-12-03T11:20:30Z',r=>r.created_at='2026-02-31T11:20:31Z',r=>delete r.updated_at,r=>r.pull_requests=[{number:42,head:{sha:'f'.repeat(40),ref:a.headBranch,repo:{id:1305110795}}}]]){
  const bad=structuredClone(run);mutate(bad);assert.throws(()=>selectABRun([bad],expected));assert.throws(()=>inspectABRun(bad,f.jobs,f.artifacts,expected));
 }
});
for(const [name,mutate] of associationCases)test('protected A/B association rejects '+name,async()=>{const f=promotionAssociationFixture();mutate(f);await assert.rejects(()=>collectPromotionABAssociation(f),/MID_PROTECTED_AB_PROMOTION_ASSOCIATION/);});

// GitHub includes a prepared descendant PR when an original, squash-merged
// Source head is retained in that preparation's ancestry (native 49256132443/2).
function preparedAssociationFixture(){
 const f=promotionAssociationFixture(),original=f.get,head='f'.repeat(40),own={id:1305110795,full_name:'MeteoMartini/MID'};
 const extra={id:1235,number:43,state:'open',draft:true,merged_at:null,head:{sha:head,ref:'chatgpt/v0.9.85.563-prepared',repo:own},base:{sha:f.signerSha,ref:'main',repo:own}};
 f.response.head.push(extra);f.response.extra={...structuredClone(extra),merged:false};
 f.response.lineage={status:'ahead',base_commit:{sha:f.request.sourceSha},merge_base_commit:{sha:f.request.sourceSha},behind_by:0,ahead_by:1,total_commits:1,commits:[{sha:head}]};
 f.get=async path=>path==='pulls/43'?f.response.extra:path===`compare/${f.request.sourceSha}...${head}?per_page=100&page=1`?f.response.lineage:original(path);
 return f;
}
test('historical Source association admits only independently proven prepared descendant while exact original merge stays unique',async()=>{
 const f=preparedAssociationFixture(),expected=await collectPromotionABAssociation(promotionAssociationFixture());
 assert.deepEqual(await collectPromotionABAssociation(f),expected,'descendant grants no promotion or Source authority');
 f.response.head.reverse();assert.deepEqual(await collectPromotionABAssociation(f),expected,'never select the first associated PR');
});
const preparedAssociationCases=[
 ['missing original',f=>f.response.head.shift()],['duplicate original',f=>f.response.head.push(structuredClone(f.response.head[0]))],
 ['duplicate descendant',f=>f.response.head.push(structuredClone(f.response.head[1]))],['full possibly truncated inventory',f=>f.response.head=Array(100).fill(f.response.head[1])],
 ['foreign descendant',f=>f.response.head[1].head.repo.id=9],['foreign base',f=>f.response.head[1].base.repo.id=9],
 ['non-main base',f=>f.response.head[1].base.ref='other'],['external branch',f=>f.response.head[1].head.ref='copilot/prepared'],
 ['ready descendant',f=>f.response.head[1].draft=false],['closed descendant',f=>f.response.head[1].state='closed'],
 ['already merged descendant',f=>f.response.head[1].merged_at='2026-12-03T14:00:00Z'],['same head ambiguity',f=>f.response.head[1].head.sha=f.request.sourceSha],
 ['live head drift',f=>f.response.extra.head.sha='9'.repeat(40)],['live branch drift',f=>f.response.extra.head.ref='chatgpt/v0.9.85.563-other'],
 ['diverged lineage',f=>f.response.lineage.status='diverged'],['foreign lineage base',f=>f.response.lineage.base_commit.sha='9'.repeat(40)],
 ['wrong merge base',f=>f.response.lineage.merge_base_commit.sha='9'.repeat(40)],['behind original',f=>f.response.lineage.behind_by=1],
 ['empty lineage',f=>f.response.lineage.commits=[]],['truncated lineage',f=>f.response.lineage.total_commits=2],
 ['wrong terminal commit',f=>f.response.lineage.commits[0].sha='9'.repeat(40)],['merge association still ambiguous',f=>f.response.merge.push(structuredClone(f.response.head[1]))]
];
for(const [name,mutate] of preparedAssociationCases)test('prepared association rejects '+name,async()=>{const f=preparedAssociationFixture();mutate(f);await assert.rejects(()=>collectPromotionABAssociation(f),/MID_PROTECTED_AB_PROMOTION_ASSOCIATION/);});
test('prepared association does not reinterpret unavailable original lineage as permission',async()=>{
 const f=preparedAssociationFixture(),get=f.get;f.get=async path=>path.startsWith('compare/')?Promise.reject(Object.assign(Error('forbidden'),{status:403})):get(path);
 await assert.rejects(()=>collectPromotionABAssociation(f));
});
test('prepared association rejects identity drift only after the immutable lineage comparison',async()=>{
 const f=preparedAssociationFixture(),get=f.get;let reads=0;
 f.get=async path=>{
  const result=await get(path);
  return path==='pulls/43'&&++reads===2?{...result,head:{...result.head,sha:'9'.repeat(40)}}:result;
 };
 await assert.rejects(()=>collectPromotionABAssociation(f),/MID_PROTECTED_AB_PROMOTION_ASSOCIATION/);
 assert.equal(reads,2,'the final independent read must actually execute');
});

const {parseInstallerSnapshot,comparePromotedInstallerPayload,installerBuildTimeWithinStep}=await import('../tools/ci/protected-installer-payload.mjs');
function installerPayloadFixture(mode='good'){
 const seed=manifest(),pkg='9'.repeat(40),sha=v=>createHash('sha256').update(v).digest('hex');
 const contents={'index.html':'0123456789','version.json':''};
 for(const f of seed.files.filter(f=>f.path!=='mid-build-identity.json')){f.sha256=sha(contents[f.path]);f.bytes=Buffer.byteLength(contents[f.path]);}
 seed.identity.assetsSha256=sha(seed.files.filter(f=>f.path!=='mid-build-identity.json').map(f=>f.path+'\0'+f.sha256+'\n').join(''));
 contents['mid-build-identity.json']=JSON.stringify(seed.identity,null,2)+'\n';
 Object.assign(seed.files.at(-1),{bytes:Buffer.byteLength(contents['mid-build-identity.json']),sha256:sha(contents['mid-build-identity.json'])});
 contents['mid-build-identity.json']=JSON.stringify({...seed.identity,sourceGitSha:pkg,builtAtUtc:'2026-10-30T15:02:00.000Z'},null,2)+'\n';
 const raw=execFileSync('python3',['-I','-S','-c',[
 'import gzip,hashlib,io,json,sys,tarfile,zipfile',
 'v=json.load(sys.stdin); d={"dist/"+p:s.encode() for p,s in v["contents"].items()}; d["package.json"]=b"{}"',
 'if v["mode"]=="prefix": d["dist/index.html/child"]=b"x"',
 'manifest={"schema":1,"event":v["pkg"],"files":{p:hashlib.sha256(b).hexdigest() for p,b in d.items()}}',
 'a=io.BytesIO()',
 'with tarfile.open(fileobj=a,mode="w:gz") as t:',
 ' for p,b in d.items():',
 '  i=tarfile.TarInfo("./"+p); i.size=len(b); t.addfile(i,io.BytesIO(b))',
 ' if v["mode"]=="link":',
 '  i=tarfile.TarInfo("./extra"); i.type=tarfile.SYMTYPE; i.linkname="dist/index.html"; t.addfile(i)',
 ' if v["mode"]=="duplicate":',
 '  i=tarfile.TarInfo("./dist/index.html"); i.size=len(d["dist/index.html"]); t.addfile(i,io.BytesIO(d["dist/index.html"]))',
 ' if v["mode"]=="escape":',
 '  i=tarfile.TarInfo("../outside"); i.size=1; t.addfile(i,io.BytesIO(b"x"))',
 'if v["mode"]=="trailing": a=io.BytesIO(gzip.compress(gzip.decompress(a.getvalue())+b"X"+bytes(511)))',
 'manifest["archiveSha256"]=hashlib.sha256(a.getvalue()).hexdigest()',
 'if v["mode"]=="wrong-hash": manifest["files"]["package.json"]="0"*64',
 'if v["mode"]=="wrong-event": manifest["event"]="0"*40',
 'mb=json.dumps(manifest).encode()',
 'if v["mode"]=="duplicate-json": mb=mb[:-1]+b\', "schema": 1}\'',
 'z=io.BytesIO()',
 'with zipfile.ZipFile(z,"w",compression=zipfile.ZIP_DEFLATED) as out:',
 ' out.writestr("manifest.json",mb); out.writestr("release.tar.gz",a.getvalue())',
 ' if v["mode"]=="extra-zip": out.writestr("extra","x")',
 'sys.stdout.buffer.write(z.getvalue())'
 ].join('\n')],{input:JSON.stringify({contents,pkg,mode}),maxBuffer:1048576});
 return {seed,raw,meta:{size:raw.length,digest:'sha256:'+sha(raw),packageSha:pkg,buildStartedAt:'2026-10-30T15:01:00Z',buildCompletedAt:'2026-10-30T15:03:00Z'},version:seed.identity.version};
}
test('installer build identity respects GitHub second-resolution step boundary',()=>{
 const start='2026-12-03T19:23:18Z',end='2026-12-03T19:23:23Z';
 for(const t of ['2026-12-03T19:23:18.000Z','2026-12-03T19:23:23.000Z','2026-12-03T19:23:23.819Z','2026-12-03T19:23:23.999Z'])assert.equal(installerBuildTimeWithinStep(t,start,end),true,t);
 for(const t of ['2026-12-03T19:23:17.999Z','2026-12-03T19:23:24.000Z','invalid'])assert.equal(installerBuildTimeWithinStep(t,start,end),false,t);
 assert.equal(installerBuildTimeWithinStep('2026-12-03T19:23:23.820Z',start,'2026-12-03T19:23:23.819Z'),false);
 assert.equal(installerBuildTimeWithinStep('2026-12-03T19:23:23.819Z',start,'2026-12-03T19:23:23.819Z'),true);
 assert.equal(installerBuildTimeWithinStep('2026-12-03T19:23:23.819Z','2026-12-03T19:23:24Z',end),false);
});
test('promoted installer snapshot bytes match complete A/B payload without conflating build identity or authority',()=>{
 const f=installerPayloadFixture(),parsed=parseInstallerSnapshot(f.raw,f.meta),r=comparePromotedInstallerPayload(f.seed,parsed,f.meta,f.version);
 assert.equal(r.identicalPayloadFiles,2);assert.equal(r.comparedFiles,3);assert.equal(r.payloadBytesEquivalent,true);assert.equal(r.fullArtifactBytesEquivalent,false);assert.equal(r.inputParityVerified,false);assert.equal(r.reuseAuthorized,false);assert.equal(r.releaseAuthorized,false);assert.notEqual(r.sourceIdentity.sourceGitSha,r.installerIdentity.sourceGitSha);
 for(const mutate of [p=>p.files[0].sha256='0'.repeat(64),p=>p.files.pop(),p=>p.files.push(p.files[0]),p=>p.identityRaw=p.identityRaw.replace(f.meta.packageSha,f.seed.inputs.sourceSha),p=>p.identityRaw=p.identityRaw.replace('15:02:00','16:02:00'),p=>p.identityRaw=p.identityRaw.replace(f.version,'0.9.85.999')]){
  const p=structuredClone(parsed);mutate(p);assert.throws(()=>comparePromotedInstallerPayload(f.seed,p,f.meta,f.version),/MID_PROTECTED_AB_INSTALLER_/);
 }
 assert.throws(()=>parseInstallerSnapshot(f.raw,{...f.meta,digest:'sha256:'+'0'.repeat(64)}),/ARCHIVE_DIGEST/);
});
for(const mode of ['link','duplicate','escape','wrong-hash','wrong-event','duplicate-json','extra-zip','prefix','trailing'])test('installer snapshot rejects '+mode,()=>{const f=installerPayloadFixture(mode);assert.throws(()=>parseInstallerSnapshot(f.raw,f.meta),/ARCHIVE_CONTENT/);});

// A missing native run must never silently turn a required A/B into an optional gate.
const {AB_TRIGGER_PATHS,proveABNotApplicable,inspectABTriggerFiles}=await import('../tools/ci/protected-build-ab.mjs');
test('absence policy matches both exact protected workflow path filters',async()=>{
 for(const path of ['../ci/github/workflows/build-parity-qualification.yml','../.github/workflows/build-parity-qualification.yml']){
  const bytes=await readFile(new URL(path,import.meta.url),'utf8');
  const block=bytes.split('    paths:\n')[1]?.split('\n\n')[0];
  assert.ok(block);assert.deepEqual(block.split('\n').map(s=>s.trim().replace(/^- /,'')),AB_TRIGGER_PATHS);
 }
});
function absenceFixture(){
 const repo={id:1305110795,full_name:'MeteoMartini/MID'},head='a'.repeat(40),base='b'.repeat(40),merge='c'.repeat(40),branch='chatgpt/v0.9.85.563-qa';
 const request={sourceSha:head,originalBaseSha:base,mergeSha:merge,prNumber:42,runId:71,sourceAttempt:1,mergedAt:'2026-12-03T12:00:00Z'},association={id:420,headBranch:branch};
 const pr={number:42,id:420,state:'closed',merged:true,draft:false,head:{sha:head,ref:branch,repo},base:{sha:base,ref:'main',repo},merge_commit_sha:merge,merged_at:request.mergedAt,changed_files:1};
 const initial={total_count:1,workflow_runs:[{id:71,workflow_id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml',event:'pull_request',head_sha:head,head_branch:branch,repository:repo,head_repository:repo,run_attempt:1,status:'completed',conclusion:'success'}]};
 const f={request,association,initial,pr,files:[{filename:'src/ordinary.ts',status:'modified'}],final:structuredClone(initial),calls:[]};
 f.get=async path=>{f.calls.push(path);if(path==='pulls/42')return f.pr;if(path.startsWith('pulls/42/files?'))return f.files.slice((Number(path.split('page=').at(-1))-1)*100,Number(path.split('page=').at(-1))*100);if(path.startsWith('actions/runs?'))return f.final;throw Error('unexpected GET');};return f;
}
test('positive nonapplicability permits ordinary release without A/B',async()=>{const f=absenceFixture();assert.equal(await proveABNotApplicable(f),true);assert.equal(f.calls.length,4);});
test('complete 101-path inventory is paginated',async()=>{const f=absenceFixture();f.files=Array.from({length:101},(_,i)=>({filename:'src/f'+i,status:'added'}));f.pr.changed_files=101;assert.equal(await proveABNotApplicable(f),true);assert.equal(f.calls.length,5);});
for(const [name,mutate] of [
 ['required path',f=>f.files[0].filename=AB_TRIGGER_PATHS[0]],['removed trigger',f=>{f.files[0]={filename:AB_TRIGGER_PATHS[1],status:'removed'};}],['renamed trigger',f=>{f.files[0]={filename:'new.txt',previous_filename:AB_TRIGGER_PATHS[2],status:'renamed'};}],['missing previous filename',f=>f.files[0].status='renamed'],['incomplete paths',f=>f.pr.changed_files=2],['too many paths',f=>f.pr.changed_files=301],['wrong PR head',f=>f.pr.head.sha='d'.repeat(40)],['missing source run',f=>{f.initial={total_count:0,workflow_runs:[]};}],['foreign source run',f=>f.initial.workflow_runs[0].workflow_id=1],['late AB run',f=>{f.final.workflow_runs.push({...f.final.workflow_runs[0],id:72,path:'.github/workflows/build-parity-qualification.yml'});f.final.total_count=2;}],['run inventory drift',f=>{f.final.workflow_runs.push({...f.final.workflow_runs[0],id:72});f.final.total_count=2;}],['duplicate filenames',f=>{f.pr.changed_files=2;f.files.push({...f.files[0]});}],['malformed inventory',f=>f.initial.total_count=2]
])test('absence guard rejects '+name,async()=>{const f=absenceFixture();mutate(f);await assert.rejects(proveABNotApplicable(f));});

test('manifest hashes and versions remain primitive strings after resealing the actual inventory',()=>{
 const sha=s=>createHash('sha256').update(s).digest('hex');
 const reseal=m=>{
  const assets=m.files.filter(f=>f.path!=='mid-build-identity.json').sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
  m.identity.assetCount=assets.length;m.identity.assetsSha256=sha(assets.map(f=>f.path+'\0'+f.sha256+'\n').join(''));
  const raw=JSON.stringify(m.identity,null,2)+'\n';m.files=[...assets,{path:'mid-build-identity.json',bytes:Buffer.byteLength(raw),sha256:sha(raw)}];return m;
 };
 for(const key of ['treeSha','lockSha','environmentSha','preparedLockSha','preparedTreeSha256'])for(const wrap of [v=>[v],v=>[[v]]]){
  const m=manifest();if(key.startsWith('prepared'))Object.assign(m.inputs,{preparedLockSha:'1'.repeat(64),preparedTreeSha256:'2'.repeat(64),preparedVersion:m.identity.version});
  m.inputs[key]=wrap(m.inputs[key]);assert.throws(()=>validateManifest(JSON.parse(JSON.stringify(reseal(m)))));
 }
 for(const wrap of [v=>[v],v=>[[v]]]){
  const m=manifest();m.files[0].sha256=wrap(m.files[0].sha256);assert.throws(()=>validateManifest(JSON.parse(JSON.stringify(reseal(m)))));
  const v=manifest();v.identity.version=wrap(v.identity.version);assert.throws(()=>validateManifest(JSON.parse(JSON.stringify(reseal(v)))));
  const direct=manifest();direct.inputs.sourceSha=wrap(direct.inputs.sourceSha);direct.identity.sourceGitSha=direct.inputs.sourceSha;assert.throws(()=>validateManifest(reseal(direct)));
  const prepared=manifest();Object.assign(prepared.inputs,{preparedLockSha:'1'.repeat(64),preparedTreeSha256:'2'.repeat(64),preparedVersion:wrap(prepared.identity.version)});prepared.identity.version=prepared.inputs.preparedVersion;assert.throws(()=>validateManifest(reseal(prepared)));
 }
 const valid=manifest();assert.equal(validateManifest(valid),valid);
 const prepared=manifest();Object.assign(prepared.inputs,{preparedLockSha:'1'.repeat(64),preparedTreeSha256:'2'.repeat(64),preparedVersion:prepared.identity.version});assert.equal(validateManifest(prepared),prepared);
});

test('one shared complete trigger inventory catches modified, removed, renamed and copied trust-chain paths',()=>{
 for(const name of AB_TRIGGER_PATHS){
  assert.deepEqual(inspectABTriggerFiles([{filename:name,status:'modified'}],1),[name]);
  for(const status of ['renamed','copied'])assert.deepEqual(inspectABTriggerFiles([{filename:'elsewhere.txt',previous_filename:name,status}],1),[name]);
 }
 assert.deepEqual(inspectABTriggerFiles([{filename:'src/ordinary.ts',status:'modified'}],1),[]);
 assert.deepEqual(inspectABTriggerFiles(Array.from({length:300},(_,i)=>({filename:'src/f'+i,status:'added'})),300),[]);
 for(const files of [[{filename:'src/a',status:'unknown'}],[{filename:'../unsafe',status:'modified'}],[{filename:'a//b',status:'modified'}],[{filename:'a\\b',status:'modified'}],[{filename:'line\nfeed',status:'modified'}],[{filename:'a',status:'renamed'}],[{filename:'a',previous_filename:null,status:'modified'}],[{filename:'a',status:'added'},{filename:'a',status:'removed'}]])assert.throws(()=>inspectABTriggerFiles(files,files.length));
 assert.throws(()=>inspectABTriggerFiles([],0));assert.throws(()=>inspectABTriggerFiles([{filename:'a',status:'modified'}],2));
});

// Native pre-merge admission is part of the existing parity/Source regression.
await import('../tools/ci/premerge-ab-admission.test.mjs');

// Installer input equivalence never grants signature or reuse authority.
await import('../tools/ci/installer-build-inputs.test.mjs');

// Independent same-run producer and executing-consumer boundary.
await import('../tools/ci/installer-build-reuse.test.mjs');

// Execute the real adapter with isolated GET-only transport fixtures.
await import('../tools/ci/installer-reuse-native.test.mjs');
await import('../tools/ci/native-installer-observation.test.mjs');

// A workflow change must independently qualify the exact new graph in both
// the publisher's inert-push guard and the RUC's catalog-only observer.
test('current Installer workflow mirrors have an explicitly reviewed inert and catalog profile',async()=>{
 const {installerInertJobNames}=await import('../tools/ci/mid-installer-dispatch.mjs');
 const paths=['.github/workflows/install-mid.yml','ci/github/workflows/install-mid.yml','workflow-patches/install-mid.yml'];
 const [bytes,...mirrors]=await Promise.all(paths.map(p=>readFile(new URL('../'+p,import.meta.url))));
 assert.ok(mirrors.every(b=>b.equals(bytes)));
 const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 const profile=installerInertJobNames(blob);assert.ok(profile,'unreviewed installer workflow blob');
 const signer='Installer-Build unabhängig prüfen und signieren';
 const signed=bytes.toString('utf8').includes('  attest_installer_build:\n');
 assert.equal(profile.length,signed?15:14);assert.equal(profile.includes(signer),signed);
 assert.equal(installerInertJobNames('f'.repeat(40)),null);
 const resolver=await readFile(new URL('../tools/ruc/resolve_fast_pages_base.py',import.meta.url),'utf8');
 assert.ok(resolver.includes("'"+blob+"': "+(signed?'(CATALOG_SIGNER_JOB,)':'()')),'missing exact RUC catalog profile');
});

await import('../tools/ci/native-recovery-authority.test.mjs');

await import('../tools/ci/consumed-source-recovery.test.mjs');

// Publisher metadata rendezvous; native Source and A/B remain independent.
await import('../tools/ci/publisher-gate-fanin.test.mjs');
// Every active release stage must admit the same agent namespaces.
await import('../tools/ci/agent-branch-zones.test.mjs');


test('protected A/B read transport runs only bounded independent GETs, never caches or retries',async()=>{
 const {createProtectedAbGet}=await import('../tools/ci/protected-build-ab.mjs');
 let active=0,peak=0,closed=0;const calls=[];
 const invoke=(command,args,options,callback)=>{
  assert.equal(command,'gh');assert.deepEqual(args.slice(0,3),['api','-X','GET']);
  assert.ok(args[3].startsWith('repos/MeteoMartini/MID/'));
  assert.equal(options.timeout,30000);assert.equal(options.maxBuffer,8388608);assert.equal(options.encoding,'buffer');
  const endpoint=args[3].slice('repos/MeteoMartini/MID/'.length);calls.push(endpoint);
  active++;peak=Math.max(active,peak);
  setTimeout(()=>{
   active--;
   if(endpoint==='403'){callback(Object.assign(Error('forbidden'),{code:1}),Buffer.alloc(0));return;}
   callback(null,Buffer.from(endpoint==='invalid'?'bad json':JSON.stringify({endpoint})));
  },10);
  return{stdin:{end(){closed++;}}};
 };
 const get=createProtectedAbGet(invoke);
 const first=await Promise.all(['a','b','c','d','e','f','a'].map(get));
 assert.deepEqual(first.map(x=>x.endpoint),['a','b','c','d','e','f','a']);
 assert.equal(peak,4);assert.equal(active,0);assert.equal(closed,7);
 assert.deepEqual(calls,['a','b','c','d','e','f','a']);
 await assert.rejects(get('403'),/forbidden/);await assert.rejects(get('invalid'),SyntaxError);
 assert.deepEqual(await get('a'),{endpoint:'a'});
 assert.equal(calls.filter(x=>x==='403').length,1);assert.equal(calls.filter(x=>x==='invalid').length,1);
 assert.equal(calls.filter(x=>x==='a').length,3);assert.equal(active,0);assert.equal(closed,10);
});

test('real asynchronous execFile preserves Buffer output and non-zero handling',async()=>{
 const {createProtectedAbGet}=await import('../tools/ci/protected-build-ab.mjs');
 const get=createProtectedAbGet((_cmd,args,opts,cb)=>execFile(process.execPath,['-e',args[3].endsWith('/fail')?'process.exit(7)':'process.stdout.write(JSON.stringify({ok:true}))'],opts,cb));
 assert.deepEqual(await get('ok'),{ok:true});
 await assert.rejects(get('fail'),error=>error.code===7);
});

test('A/B qualification admits up to twelve standard runners without reducing the two-arm ten-slot matrix',async()=>{
 const active=await readFile(new URL('../.github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
 const mirror=await readFile(new URL('../ci/github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
 assert.equal(active,mirror);assert.equal((active.match(/max-parallel:/g)||[]).length,1);
 assert.match(active,/fail-fast: false\s+max-parallel: 12\s+matrix:\s+slot: \[map-1, map-2, map-3, native-map, browser-state, core-1, core-3, core-2, core-4, mountain-visual\]\s+arm: \[a, b\]/);
 assert.match(active,/needs: \[ab_regression, compare\]/);
});

test('normal A/B base rejects immutable planner byte drift before the matrix, with no change to recovery authority',async()=>{
  const workflow=await readFile(new URL('../.github/workflows/build-parity-qualification.yml',import.meta.url),'utf8');
  assert.equal(workflow,await readFile(new URL('../ci/github/workflows/build-parity-qualification.yml',import.meta.url),'utf8'));
  const block=workflow.match(/^ {12}# BEGIN immutable planner compatibility \(normal A\/B lane\)\n([\s\S]*?)^ {12}# END immutable planner compatibility \(normal A\/B lane\)$/m);
  assert.ok(block,'early immutable planner guard must be inside normal A/B base job');
  assert.ok(workflow.indexOf(block[0])<workflow.indexOf('  independent_build:'));
  assert.match(workflow,/  independent_build:\n    needs: ab_base/);
  const guard=block[1].split('\n').map(l=>l.slice(12)).join('\n');
  const plannerCode=await readFile(new URL('../tools/ci/gate-parity-observation.mjs',import.meta.url),'utf8');
  const trusted=plannerCode.match(/const PLAN_MODULES=(\[[^;\n]+\]);/);
  assert.ok(trusted);
  const paths=trusted[1].match(/'([^']+)'/g).map(s=>s.slice(1,-1));
  assert.equal(paths.length,5);
  assert.deepEqual([...guard.matchAll(/^    (scripts\/[^\s]+\.mjs)$/gm)].map(m=>m[1]).sort(),[...paths].sort());
  const dir=await mkdtemp(path.join(tmpdir(),'mid-ab-planner-'));
  const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  const commit=msg=>{git('add','-A');git('commit','-qm',msg);return git('rev-parse','HEAD');};
  const run=(base,head,stable=base)=>execFileSync('bash',['-euo','pipefail','-c',guard],{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe'],env:{...process.env,base,stable_base:stable,GITHUB_SHA:head}});
  const rejects=(base,head,reason)=>assert.throws(()=>run(base,head),e=>e.status===1&&(!reason||String(e.stdout).includes(reason)));
  try{
    git('init','-q');git('config','user.email','fixture@example.test');git('config','user.name','fixture');
    for(const file of paths){await mkdir(path.dirname(path.join(dir,file)),{recursive:true});await writeFile(path.join(dir,file),'original '+file+'\n');}
    const base=commit('base');
    await writeFile(path.join(dir,'unrelated.txt'),'unrelated');
    const same=commit('unrelated');
    assert.doesNotThrow(()=>run(base,same));
    for(const file of paths){
      git('reset','--hard',same);
      await writeFile(path.join(dir,file),'changed\n');
      const drift=commit('drift '+file);
      rejects(base,drift,'MID_BUILD_AB_PLANNER_DRIFT: '+file);
      // The separate, already qualified recovery path is not widened or reclassified.
      assert.doesNotThrow(()=>run(base,drift,same));
    }
    git('reset','--hard',same);
    await rm(path.join(dir,paths[3]));const deleted=commit('delete');rejects(base,deleted,'MID_BUILD_AB_PLANNER_UNVERIFIED');
    git('reset','--hard',same);
    await rm(path.join(dir,paths[3]));await symlink(paths[0],path.join(dir,paths[3]));const link=commit('symlink');rejects(base,link,'MID_BUILD_AB_PLANNER_UNVERIFIED');
    git('reset','--hard',same);
    git('update-index','--chmod=+x',paths[3]);git('commit','-qm','mode only');
    const mode=git('rev-parse','HEAD');assert.doesNotThrow(()=>run(base,mode));
    rejects(base,same);
    assert.throws(()=>run('f'.repeat(40),mode));
  }finally{await rm(dir,{recursive:true,force:true});}
});
