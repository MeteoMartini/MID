import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {isolatedPythonRuntime} from './offline-python-runtime.mjs';
import './offline-python-runtime.test.mjs';
import {runTransportShadow} from './installer-transport-shadow.mjs';
import './installer-transport-shadow.test.mjs';
import {runBuildShadow, publicInputKeys} from './build-transport-shadow.mjs';
import './build-transport-shadow.test.mjs';
import './dispatch-identity-shadow.test.mjs';
import {runBuildEvidenceShadow} from './build-evidence-shadow.mjs';
import './build-evidence-shadow.test.mjs';
import './production-profile-shadow.test.mjs';
import './production-reference-collector.test.mjs';
import './production-git-build.test.mjs';
import {inspectCutoverReferencePaths} from './shared-dispatch-shadow.mjs';
import './shared-dispatch-shadow.test.mjs';
import './native-claim-bridge-observer.test.mjs';
import './native-claim-bridge-host.test.mjs';
import './promotion-probe-intent.test.mjs';
import './publisher-fanin-shadow.test.mjs';
import './actions-artifact-shadow.test.mjs';
import './actions-artifact-consumer-shadow.test.mjs';
import {runOriginalDispatchEvidence} from './original-dispatch-evidence.mjs';

// Historical, independently observed GitHub tree metadata for released .598.
// This diagnostic is deliberately not a source/installer gate or a publisher.
const repo = 'MeteoMartini/MID';
const historical = Object.freeze({
  merge: '1d00e967a4d53e562fbcacde9698a34e8d6c0d2a',
  package: '29cc01b4b5f0267d4f629c48b62aa5dd7e19b0ec',
  tree: '360833c880f89a6aca9a379092076feeb0d325c0',
  paths: 4301, bytes: 52712563, archivePaths: 4245, archiveBytes: 28464324,
  expandedBytes: 52108831, distPaths: 151, workflowPaths: 56,
});
const sha = /^[a-f0-9]{40}$/;
const hash = /^[a-f0-9]{64}$/;
const trustedBranch = /^(chatgpt|codex)\/v\d+\.\d+\.\d+\.\d+-git-native-release-shadow$/;
const here = dirname(fileURLToPath(import.meta.url));

test('Git-native offline Python boundaries run in the existing source regression without credentials', {timeout: 60000}, () => {
  const home = mkdtempSync(join(tmpdir(), 'mid-git-native-offline-'));
  try {
    const {command,env} = isolatedPythonRuntime(process.env, home);
    const result = spawnSync(command, ['-B', '-m', 'unittest', 'discover', '-s', here, '-v'], {
      cwd: here, env,
      encoding: 'utf8', timeout: 50000, maxBuffer: 2 * 1024 * 1024,
    });
    assert.equal(result.status, 0, String(result.error || result.stderr).slice(-2000));
  } finally { rmSync(home, {recursive: true, force: true}); }
});

export function validateShadowReport(report) {
  const h = historical, s = report?.sourceIdentity, a = report?.legacyArchive;
  assert.equal(report?.schema, 'mid.git-native-shadow-result.v2');
  assert.equal(report.diagnosticOnly, true);
  for (const k of ['releaseAuthorized', 'reuseAuthorized', 'signatureVerified']) assert.equal(report[k], false);
  assert.equal(report.effectivePreparedParity, true);
  assert.equal(report.effectivePaths, h.paths);
  assert.equal(report.legacyPackageSha, h.package);
  assert.equal(s?.schema, 'mid.release-source-identity.v2');
  assert.equal(s.transport, 'git-tree-v2');
  assert.equal(s.sourceCommitSha, h.merge); assert.equal(s.sourceTreeSha, h.tree);
  assert.equal(s.projection, 'mid.prebuild-source.v1');
  assert.equal(s.sourcePaths, h.paths); assert.equal(s.materializedBytes, h.bytes);
  assert.equal(s.releaseAuthorized, false); assert.match(s.sourceInventorySha256, hash);
  assert.equal(a?.schema, 1); assert.equal(a.diagnosticOnly, true); assert.equal(a.releaseAuthorized, false);
  assert.equal(a.mergeSha, h.merge); assert.equal(a.packageSha, h.package); assert.equal(a.mergeTree, h.tree);
  assert.equal(a.contentParity, true); assert.equal(a.archiveExecutableModeParity, true);
  assert.equal(a.archivePaths, h.archivePaths); assert.equal(a.archiveBytes, h.archiveBytes);
  assert.equal(a.expandedBytes, h.expandedBytes); assert.equal(a.regeneratedDistPaths, h.distPaths);
  assert.equal(a.protectedWorkflowPaths, h.workflowPaths);
  assert.match(a.archiveSha256, hash); assert.match(a.manifestSha256, hash);
  return true;
}

function fixture() {
  const h = historical;
  return {schema: 'mid.git-native-shadow-result.v2', diagnosticOnly: true, releaseAuthorized: false,
    reuseAuthorized: false, signatureVerified: false, effectivePreparedParity: true, effectivePaths: h.paths,
    legacyPackageSha: h.package, sourceIdentity: {schema: 'mid.release-source-identity.v2', transport: 'git-tree-v2',
      sourceCommitSha: h.merge, sourceTreeSha: h.tree, projection: 'mid.prebuild-source.v1', sourcePaths: h.paths,
      materializedBytes: h.bytes, sourceInventorySha256: 'a'.repeat(64), releaseAuthorized: false},
    legacyArchive: {schema: 1, diagnosticOnly: true, releaseAuthorized: false, mergeSha: h.merge, packageSha: h.package,
      mergeTree: h.tree, archiveSha256: 'b'.repeat(64), contentParity: true, archiveExecutableModeParity: true,
      archivePaths: h.archivePaths, archiveBytes: h.archiveBytes, expandedBytes: h.expandedBytes,
      protectedWorkflowPaths: h.workflowPaths, regeneratedDistPaths: h.distPaths, manifestSha256: 'c'.repeat(64)}};
}

test('Git-native historical observation schema binds exact fixture and never grants release', () => {
  assert.equal(validateShadowReport(fixture()), true);
  for (const mutate of [r => r.releaseAuthorized = true, r => r.signatureVerified = true,
    r => r.sourceIdentity.sourceCommitSha = 'a'.repeat(40), r => r.sourceIdentity.sourceTreeSha = 'b'.repeat(40),
    r => r.sourceIdentity.sourcePaths++, r => r.sourceIdentity.sourceInventorySha256 = 'bad',
    r => r.legacyArchive.archiveBytes++, r => r.legacyArchive.contentParity = false,
    r => r.legacyArchive.protectedWorkflowPaths--, r => r.effectivePreparedParity = null]) {
    const r = fixture(); mutate(r); assert.throws(() => validateShadowReport(r));
  }
});

// The existing targeted preflight checks out the PR HEAD; the separate coverage
// job checks out GitHub's synthetic merge. Fetch historical objects only once.
export function selectedNativeJob(env) {
  return env.GITHUB_EVENT_NAME === 'pull_request' && env.GITHUB_WORKFLOW === 'MID Unit Coverage' &&
    env.GITHUB_JOB === 'draft-regression-preflight' && trustedBranch.test(env.GITHUB_HEAD_REF || '');
}

export function validateNativeContext(event, env, actualHead, baseType) {
  const pr = event.pull_request;
  assert.equal(selectedNativeJob(env), true);
  assert.equal(env.GITHUB_REPOSITORY, repo);
  assert.equal(event.repository?.full_name, repo); assert.equal(event.repository?.id, 1305110795);
  assert.equal(pr?.draft, true); assert.equal(pr.head.repo.full_name, repo); assert.equal(pr.base.repo.full_name, repo);
  assert.equal(pr.head.ref, env.GITHUB_HEAD_REF); assert.equal(pr.base.ref, 'main');
  assert.match(pr.head.sha, sha); assert.match(pr.base.sha, sha); assert.match(env.GITHUB_SHA, sha);
  assert.equal(env.HEAD_SHA, pr.head.sha); assert.equal(env.BASE_SHA, pr.base.sha);
  assert.equal(actualHead, pr.head.sha); assert.equal(baseType, 'commit');
  return true;
}

test('Native shadow selects only exact Draft-head job, not synthetic-merge coverage', () => {
  const head = 'a'.repeat(40), base = 'b'.repeat(40);
  const env = {GITHUB_EVENT_NAME:'pull_request', GITHUB_WORKFLOW:'MID Unit Coverage', GITHUB_JOB:'draft-regression-preflight',
    GITHUB_HEAD_REF:'chatgpt/v0.9.85.599-git-native-release-shadow', GITHUB_REPOSITORY:repo,
    GITHUB_SHA:'c'.repeat(40), HEAD_SHA:head, BASE_SHA:base};
  const event = {repository:{id:1305110795,full_name:repo},pull_request:{draft:true,
    head:{ref:env.GITHUB_HEAD_REF,sha:head,repo:{full_name:repo}},base:{ref:'main',sha:base,repo:{full_name:repo}}}};
  assert.equal(validateNativeContext(event,env,head,'commit'),true);
  assert.equal(selectedNativeJob({...env,GITHUB_JOB:'unit-coverage'}),false);
  for(const [e,v,actual,type] of [[event,env,env.GITHUB_SHA,'commit'],[event,{...env,BASE_SHA:head},head,'commit'],
    [event,{...env,HEAD_SHA:base},head,'commit'],[event,env,head,'blob'],
    [{...event,pull_request:{...event.pull_request,draft:false}},env,head,'commit'],
    [{...event,repository:{...event.repository,id:1}},env,head,'commit']]){
    assert.throws(()=>validateNativeContext(e,v,actual,type));
  }
});

const selected = selectedNativeJob(process.env);
test('Git-native Draft: real released .598 Git/ZIP/prepared-tree parity (read-only)',
  {skip: selected ? false : 'only explicit Git-native shadow in targeted Draft preflight', timeout: 450000}, () => {
    const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
    const pr = event.pull_request;
    const scratch = mkdtempSync(join(tmpdir(), 'mid-git-native-native-'));
    // Do not pass GITHUB_TOKEN, GH_TOKEN, credentials, signing or deploy env to candidate processes.
    const env = {PATH: process.env.PATH, HOME: scratch, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8',
      GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_COUNT: '0',
      GIT_TERMINAL_PROMPT: '0', PYTHONDONTWRITEBYTECODE: '1'};
    const run = (cmd, args, cwd, timeout = 30000, extraEnv = {}) => {
      assert.ok(Object.keys(extraEnv).every(key => ['GITHUB_SHA','MID_SNAPSHOT_SHA','HOME','GITHUB_ACTIONS','GITHUB_ENV','TZ','ImageVersion',...publicInputKeys].includes(key)));
      const p = spawnSync(cmd, args, {cwd, env: {...env, ...extraEnv}, encoding: 'utf8', timeout, maxBuffer: 2 * 1024 * 1024});
      assert.equal(p.status, 0, `${cmd} failed: ${String(p.error || p.stderr).slice(0, 1000)}`);
      return p.stdout;
    };
    try {
      const exportEnabled=process.env.MID_GIT_NATIVE_ARTIFACT_EXPORT==='1';
      let exportDirectory=null;
      if(exportEnabled){
        assert.ok(/^\/[\w./-]+$/.test(process.env.RUNNER_TEMP??''));
        assert.ok(/^[1-9]\d*$/.test(process.env.GITHUB_RUN_ID??''));
        assert.ok(/^[1-9]\d*$/.test(process.env.GITHUB_RUN_ATTEMPT??''));
        exportDirectory=join(process.env.RUNNER_TEMP,'mid-git-native-shadow-'+process.env.GITHUB_RUN_ID+'-'+process.env.GITHUB_RUN_ATTEMPT);
      }
      assert.match(pr?.base?.sha, sha);
      validateNativeContext(event, process.env, run('git', ['rev-parse', 'HEAD']).trim(),
        run('git', ['cat-file', '-t', pr.base.sha]).trim());
      const references=inspectCutoverReferencePaths(run('git',['grep','-I','-l','-E','MID-professional-replacement\\.zip|expected_package_sha|EXPECTED_PACKAGE_SHA|packageSha|mid-installer-dispatch|legacy-zip-v1|git-tree-v2',pr.base.sha,'--','.github','ci','workflow-patches','tools','scripts','contracts','tests','docs','AGENTS.md','README.md','MID_CHATGPT_GITHUB_CONTRACT.md','MID_BASELINE.json','MID_SOURCE_OF_TRUTH.md','package.json']).trimEnd(),pr.base.sha);
      console.log('MID_GIT_NATIVE_CUTOVER_REFERENCE_INVENTORY ' + JSON.stringify(references));
      run('git', ['init', '-q'], scratch);
      run('git', ['-c', 'credential.helper=', 'fetch', '--no-tags', '--no-recurse-submodules', '--depth=2',
        `https://github.com/${repo}.git`, historical.package], scratch, 120000);
      const report = JSON.parse(run('python3', ['-B', join(here, 'git_tree_source.py'), '--repo', scratch,
        '--merge', historical.merge, '--package', historical.package], undefined, 60000));
      assert.equal(validateShadowReport(report), true);
      console.log('MID_GIT_NATIVE_HISTORICAL_SHADOW ' + JSON.stringify(report));
      const dispatch=runOriginalDispatchEvidence({repoDir:scratch,report,run});
      assert.equal(dispatch.state,'HOLD_ALREADY_DISPATCHED');
      console.log('MID_GIT_NATIVE_ORIGINAL_DISPATCH_EVIDENCE ' + JSON.stringify(dispatch));
      const {build,...transport} = runTransportShadow({repoDir:scratch, historical, sourceScript:join(here,'git_tree_source.py'), run,
        afterTransport: args => runBuildShadow({...args,imageVersion:process.env.ImageVersion,
          afterBuilds: records => runBuildEvidenceShadow({...records,report,exportDirectory,execution:{
            repository:repo,repositoryId:1305110795,workflow:process.env.GITHUB_WORKFLOW,job:process.env.GITHUB_JOB,
            pr:pr.number,candidateHead:pr.head.sha,candidateBase:pr.base.sha,runId:Number(process.env.GITHUB_RUN_ID),attempt:Number(process.env.GITHUB_RUN_ATTEMPT)}})})});
      assert.equal(build.evidence.state,'DIAGNOSTIC_LOCAL_ARTIFACT_ROUNDTRIP_MATCH');
      assert.equal(build.evidence.signatureVerified,false);
      console.log('MID_GIT_NATIVE_BUILD_EVIDENCE_SHADOW ' + JSON.stringify(build.evidence));
      assert.equal(build.payloadParity,true);
      assert.equal(build.releaseAuthorized,false);
      console.log('MID_GIT_NATIVE_BUILD_TRANSPORT_SHADOW ' + JSON.stringify(build));
      assert.equal(transport.installerPreparedParity, true);
      assert.equal(transport.snapshotRestoredParity, true);
      assert.equal(transport.releaseAuthorized, false);
      console.log('MID_GIT_NATIVE_INSTALLER_TRANSPORT_SHADOW ' + JSON.stringify(transport));
    } finally { rmSync(scratch, {recursive: true, force: true}); }
  });
