import {cp,mkdir,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {managedFiles,syncGithubConfiguration} from './sync-github-workflows.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pkg=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
const baseline=JSON.parse(await readFile(path.join(root,'MID_BASELINE.json'),'utf8'));
const failures=[];
const retiredAnalyticsWorkflow='apply-private-analytics.yml';
if(managedFiles.some(([source,target])=>source.endsWith('/'+retiredAnalyticsWorkflow)||target.endsWith('/'+retiredAnalyticsWorkflow)))failures.push('Historischer Private-Analytics-Workflow darf nicht in der Sync-Registry stehen.');
for(const directory of ['ci/github/workflows','.github/workflows']){
 if((await readdir(path.join(root,directory))).includes(retiredAnalyticsWorkflow))failures.push('Historischer Private-Analytics-Direktpush-Workflow muss entfernt bleiben: '+directory);
}
const prGate=await readFile(path.join(root,'ci/github/workflows/chatgpt-pr-gate.yml'),'utf8');
function sourceTimeBudgetValid(text){
 const from=text.indexOf('\n  source_core:'),to=text.indexOf('\n  core_regressions:');
 if(from<0||to<=from)return false;
 const core=text.slice(from,to),matrix=text.slice(to,text.indexOf('\n  heavy_regressions:',to));
 const outer=Number(core.match(/^    timeout-minutes: (\d+)/m)?.[1]);
 const stepLimit=name=>Number(core.slice(core.indexOf('- name: '+name)).split(/\n      - name:/)[0].match(/timeout-minutes: (\d+)/)?.[1]);
 const ruc=stepLimit('Drei native RUC-Läufe und Kartenaufnahme bis +27 h prüfen');
 const sourceBuild=stepLimit('Produktionsbuild und Runtime-Prüfungen durchführen');
 const coreTestStep=Number(matrix.slice(matrix.indexOf('- name: Disjunkten Core-Regressionsteil vollständig ausführen')).match(/timeout-minutes: (\d+)/)?.[1]);
 const shards=(matrix.match(/- shard: core-[1-4]\/4/g)||[]);
 // Only this exact terminal, non-authoritative timing upload may soft-fail.
 const diagnostic="      - name: Laufzeitbericht ohne Freigabewirkung speichern\n        if: always()\n        continue-on-error: true\n        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2\n        with:\n          name: mid-timings-core-shard-${{ strategy.job-index }}-${{ github.run_id }}-${{ github.run_attempt }}\n          path: ${{ runner.temp }}/mid-regression-*/timings.json\n          if-no-files-found: warn\n          retention-days: 7\n          include-hidden-files: false";
 const parts=matrix.split(diagnostic);
 const diagnosticValid=parts.length===2&&parts[1].trim()===''&&!parts[0].includes('continue-on-error')&&!core.includes('continue-on-error');
 return ruc===35&&sourceBuild===15&&outer>=ruc+sourceBuild+8&&outer<=60&&coreTestStep===13&&shards.length===4&&new Set(shards).size===4&&matrix.includes('fail-fast: false')&&diagnosticValid;
}
if(!sourceTimeBudgetValid(prGate))failures.push('Source-Job muss die kalibrierten Einzelgrenzen plus Setup/iOS/Paketierung innerhalb eines belegten festen 60-Minuten-Rahmens ermöglichen.');
function rucNativeAdmissionContractValid(text){
 const start=text.indexOf('\n  ruc_native_source_detection:');
 const full=text.indexOf('\n  ruc_native_full_admission:');
 const final=text.indexOf('\n  validate_source:');
 if(start<0||full<=start||final<=full)return false;
 const detector=text.slice(start,full);
 const core=text.slice(text.indexOf('\n  source_core:'),text.indexOf('\n  core_regressions:'));
 const admissionStep=section=>section.slice(section.indexOf(`          test "$(git rev-parse 'HEAD^1')" = "$EXPECTED_PR_BASE_SHA"`)).split('\n          echo "enabled=$enabled" >> "$GITHUB_OUTPUT"')[0];
 const sharedGuard=admissionStep(core);
 const validShared=sharedGuard.length>0&&sharedGuard===admissionStep(detector)&&
   sharedGuard.includes("git diff --quiet HEAD^1 HEAD -- tools/ci/ruc-source-admission-classifier.mjs tools/ci/ruc-source-admission-classifier.test.mjs tests/unit/mid-ruc-source-admission-classifier.test.ts scripts/test-github-workflow-bootstrap-08263.mjs ci/github/workflows/chatgpt-pr-gate.yml .github/workflows/chatgpt-pr-gate.yml")&&
   sharedGuard.includes('enabled="$(node tools/ci/ruc-source-admission-classifier.mjs)"')&&
   sharedGuard.includes('test "$result" = 1')&&sharedGuard.includes('enabled=true')&&
   sharedGuard.includes('case "$enabled" in true|false) ;; *) exit 1 ;; esac')&&
   core.includes('run: node --test tools/ci/ruc-source-admission-classifier.test.mjs');
 const job=text.slice(full,text.indexOf('\n  ruc27_qualification:',full));
 const gate=text.slice(final);
 return detector.includes("outputs:")&&detector.includes("enabled: ${{ steps.changed.outputs.enabled }}")&&
   validShared&&detector.includes("HEAD^2")&&detector.includes("EXPECTED_PR_BASE_SHA")&&
   job.includes("needs: [ruc_native_source_detection]")&&
   job.includes("if: needs.ruc_native_source_detection.outputs.enabled == 'true'")&&
   job.includes("timeout-minutes: 35")&&
   job.includes("--runs 3 --candidate-count 6 --admission")&&
   job.includes("node scripts/verify-ruc-composites.mjs ruc-original-admission-evidence")&&
   gate.includes("- ruc_native_source_detection")&&gate.includes("- ruc_native_full_admission")&&
   gate.includes("RUC_NATIVE_ADMISSION_REQUIRED")&&
   gate.includes('if [ "$RUC_NATIVE_ADMISSION_RESULT" != success ]')&&
   gate.includes('if [ "$RUC_NATIVE_DETECTION_RESULT" != success ]');
}
if(rucNativeAdmissionContractValid(prGate.replace('enabled="$(node tools/ci/ruc-source-admission-classifier.mjs)"','enabled=false')))failures.push('Ein entkoppelter oder manipuliert gekürzter Detektor muss fehlschlagen.');
if(rucNativeAdmissionContractValid(prGate.replace('test "$result" = 1','true')))failures.push('Ein Git-Fehler darf nicht als Nichtanwendbarkeit akzeptiert werden.');
if(!rucNativeAdmissionContractValid(prGate))failures.push('Original-RUC-Volladmission muss SHA-gebunden und im finalen Source-Gate verpflichtend sein.');
if(sourceTimeBudgetValid(prGate.replace('    timeout-minutes: 60','    timeout-minutes: 30')))failures.push('Der reproduzierte 30-Minuten-Abbruch darf nicht erneut als gültiges Zeitbudget gelten.');
if(sourceTimeBudgetValid(prGate.replace('        timeout-minutes: 35','        timeout-minutes: 20')))failures.push('Das belegte unzureichende 20-Minuten-Fenster muss abgewiesen werden.');
if(sourceTimeBudgetValid(prGate.replace('    timeout-minutes: 60','    timeout-minutes: 61')))failures.push('Die belegte Source-Ausführungsgrenze darf nicht stillschweigend wachsen.');
if(sourceTimeBudgetValid(prGate.replace('        timeout-minutes: 35','        timeout-minutes: 36')))failures.push('RUC-Einzelgrenze darf nicht stillschweigend verlängert werden.');
if(sourceTimeBudgetValid(prGate.replace('      - name: Produktionsbuild und Runtime-Prüfungen durchführen\n        shell: bash\n        timeout-minutes: 15','      - name: Produktionsbuild und Runtime-Prüfungen durchführen\n        shell: bash\n        timeout-minutes: 16')))failures.push('Source-Build-Einzelgrenze darf nicht erhöht werden.');
if(sourceTimeBudgetValid(prGate.replace('      - name: Disjunkten Core-Regressionsteil vollständig ausführen\n        shell: bash\n        timeout-minutes: 13','      - name: Disjunkten Core-Regressionsteil vollständig ausführen\n        shell: bash\n        timeout-minutes: 14')))failures.push('Core-Matrix-Einzelgrenze darf nicht erhöht werden.');
if(sourceTimeBudgetValid(prGate.replace('          - shard: core-4/4\n            map_group: \'\'\n','')))failures.push('Ein fehlender Core-Matrixjob darf nicht durch den Rest freigegeben werden.');
// Keep the exception exact: never soften a mandatory step, job or different upload.
const softFailMutations=[
 prGate.replace('    timeout-minutes: 20\n    permissions:', '    timeout-minutes: 20\n    continue-on-error: true\n    permissions:'),
 prGate.replace('      - name: Disjunkten Core-Regressionsteil vollständig ausführen\n','      - name: Disjunkten Core-Regressionsteil vollständig ausführen\n        continue-on-error: true\n'),
 prGate.replace('        if: always()\n        continue-on-error: true\n        uses: actions/upload-artifact@','        if: success()\n        continue-on-error: true\n        uses: actions/upload-artifact@'),
 prGate.replace('/mid-regression-*/timings.json','/**/*'),
 prGate.replace('          include-hidden-files: false\n\n  heavy_regressions:', '          include-hidden-files: false\n      - name: Extra\n        run: exit 0\n\n  heavy_regressions:')
];
for(const candidate of softFailMutations)if(candidate===prGate||sourceTimeBudgetValid(candidate))failures.push('Unerlaubte oder nicht wirksame Core-Soft-Fail-Mutation.');
if('preverify' in (pkg.scripts??{}))failures.push('Der reguläre Installationslauf darf aktive Workflowdateien nicht automatisch verändern.');
if(pkg.scripts?.['sync:github-workflows']!=='node scripts/sync-github-workflows.mjs')failures.push('Explizites Synchronisationsskript fehlt in package.json.');
if(!baseline.regressionTests?.includes('scripts/test-github-workflow-bootstrap-08263.mjs'))failures.push('Workflow-Paket-Regression fehlt in MID_BASELINE.json.');


// #945: the isolated read-only Fast diagnostic must upload only the exact visible staged tree.
function isolatedFastArtifactContractValid(text){
 const lines=text.split('\n');
 const count=line=>lines.filter(value=>value===line).length;
 const upload=text.split('      - name: Store ONLY immutable inactive short-lived diagnostic artifact\n');
 if(upload.length!==2)return false;
 // An exact reviewed staging/verification step must directly precede the upload.
 // Reject additional shell writes, intervening steps or a weakened build guard; any intentional change requires requalification.
 const reviewedBuild="      - name: Build authentic 0-6h deterministic and 5/15min native GRIBs\n        if: steps.choice.outputs.ready == 'true'\n        shell: bash\n        env:\n          FAST_RUN: ${{ steps.choice.outputs.run }}\n          MID_RUC_DOWNLOAD_WORKERS: '4'\n        run: |\n          set -euo pipefail\n          python tools/ruc/ruc_fast_lane_producer.py --run \"$FAST_RUN\" --stage .ruc-fast-grib-staging --output .ruc-fast-candidate\n          python tools/ruc/ruc_fast_pointer_staging.py --candidate .ruc-fast-candidate --output ruc-fast-shadow\n          python - <<'PY'\n          import json,sys\n          from pathlib import Path\n          sys.path.insert(0,'tools/ruc')\n          from ruc_fast_lane_producer import verify_candidate_manifest\n          from ruc_fast_pointer_staging import strict_budget,count_files\n          root=Path('.ruc-fast-candidate')\n          meta=json.loads((root/'fast-candidate.json').read_text())\n          assert verify_candidate_manifest(meta,root)=={'verifiedLocalBytes':True,'publicationAuthorized':False}\n          pointer=json.loads(next(Path('ruc-fast-shadow').rglob('latest.json')).read_text())\n          assert pointer['publicationAuthorized'] is False\n          assert pointer['productionEnabled'] is False\n          assert pointer['realtimeConsumerEnabled'] is False\n          assert pointer['consumerAdoptionVerified'] is False\n          assert strict_budget(0,count_files(Path('ruc-fast-shadow')))>0\n          print('Verified immutable 0-6h fast shadow; not published, not an app consumer.')\n          PY\n";
 if(!upload[0].endsWith(reviewedBuild)||upload[0].split('      - name: Build authentic 0-6h deterministic and 5/15min native GRIBs\n').length!==2)return false;
 const step=upload[1].split('\n      - name:')[0];
 // Pin the entire reviewed upload contract: no alternate inputs, retention, identity,
 // guard, action revision, compression or overwrite semantics without requalification.
 const reviewedUpload="        if: steps.choice.outputs.ready == 'true'\n        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2\n        with:\n          name: mid-ruc-fast-native-${{ github.run_id }}-${{ github.run_attempt }}\n          path: ruc-fast-shadow/\n          retention-days: 2\n          if-no-files-found: error\n          compression-level: 1";
 if(step!==reviewedUpload)return false;
 return !text.includes('.ruc-fast-shadow') &&
  count('          python tools/ruc/ruc_fast_pointer_staging.py --candidate .ruc-fast-candidate --output ruc-fast-shadow')===1 &&
  count("          pointer=json.loads(next(Path('ruc-fast-shadow').rglob('latest.json')).read_text())")===1 &&
  count("          assert strict_budget(0,count_files(Path('ruc-fast-shadow')))>0")===1 &&
  (text.match(/uses: actions\/upload-artifact@/g)||[]).length===1 &&
  (step.match(/^        if:/gm)||[]).length===1 &&
  /^        if: steps\.choice\.outputs\.ready == 'true'$/m.test(step) &&
  /^        uses: actions\/upload-artifact@[0-9a-f]{40}(?:[ \t]+#.*)?$/mi.test(step) &&
  !/^\s+continue-on-error:/m.test(step) &&
  (step.match(/^\s+path:/gm)||[]).length===1 &&
  /^          path: ruc-fast-shadow\/$/m.test(step) &&
  /^          if-no-files-found: error$/m.test(step) &&
  !/^\s+include-hidden-files:/m.test(step);
}
const isolatedFastDiagnostic=await readFile(path.join(root,'ci/github/workflows/mid-ruc-fast-lane-qualification.yml'),'utf8');
const activeFastDiagnostic=await readFile(path.join(root,'.github/workflows/mid-ruc-fast-lane-qualification.yml'),'utf8');
if(activeFastDiagnostic!==isolatedFastDiagnostic||!isolatedFastArtifactContractValid(isolatedFastDiagnostic))failures.push('Isolierter RUC-Fast-Diagnoseupload muss exakt denselben sichtbaren SHA-/Budget-geprüften Stagingbaum verwenden.');
const invalidFastArtifacts=[
 // retention increased
 isolatedFastDiagnostic.replace("retention-days: 2","retention-days: 90"),
 // retention default
 isolatedFastDiagnostic.replace("          retention-days: 2\n",""),
 // retention duplicate
 isolatedFastDiagnostic.replace("retention-days: 2","retention-days: 2\n          retention-days: 90"),
 // retention dynamic
 isolatedFastDiagnostic.replace("retention-days: 2","retention-days: ${{ inputs.retention }}"),
 // overwrite
 isolatedFastDiagnostic.replace("retention-days: 2","retention-days: 2\n          overwrite: true"),
 // artifact name
 isolatedFastDiagnostic.replace("name: mid-ruc-fast-native-","name: other-"),
 // name not attempt bound
 isolatedFastDiagnostic.replace("-${{ github.run_attempt }}",""),
 // compression
 isolatedFastDiagnostic.replace("compression-level: 1","compression-level: 9"),
 // action different SHA
 isolatedFastDiagnostic.replace("cf430e030ddbb5b0abf93d22962f4752f3646cd9","aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"),
 // conditional failure handling
 isolatedFastDiagnostic.replace("          retention-days: 2","          retention-days: 2\n        timeout-minutes: 1"),
 // unknown action input
 isolatedFastDiagnostic.replace("          retention-days: 2","          retention-days: 2\n          unexpected-input: true"),
 // duplicate if-no-files-found
 isolatedFastDiagnostic.replace("if-no-files-found: error","if-no-files-found: error\n          if-no-files-found: warn"),
 isolatedFastDiagnostic.replace("          PY\n      - name: Store ONLY","          PY\n          echo unverified > ruc-fast-shadow/extra.txt\n      - name: Store ONLY"),
 isolatedFastDiagnostic.replace("      - name: Store ONLY","      - name: Inject extra file\n        run: touch ruc-fast-shadow/extra.txt\n      - name: Store ONLY"),
 isolatedFastDiagnostic.replace(/(      - name: Store ONLY immutable inactive short-lived diagnostic artifact\n)        if:[^\n]+/,"$1        if: always()"),
 isolatedFastDiagnostic.replace(/(      - name: Store ONLY immutable inactive short-lived diagnostic artifact\n)        if:[^\n]+\n/,"$1"),
 isolatedFastDiagnostic.replace(/uses: actions\/upload-artifact@[0-9a-f]{40}/,"uses: actions/upload-artifact@v7"),
 isolatedFastDiagnostic.replace("      - name: Store ONLY immutable inactive short-lived diagnostic artifact\n","      - name: Store ONLY immutable inactive short-lived diagnostic artifact\n        continue-on-error: true\n"),
 isolatedFastDiagnostic.replace(/(      - name: Store ONLY immutable inactive short-lived diagnostic artifact\n        if:[^\n]+\n)(        uses: actions\/upload-artifact@[^\n]+\n)/,'      - name: Unrelated upload\n$2        with:\n          path: unrelated/\n$1        uses: actions/download-artifact@mutation-only\n'),
 isolatedFastDiagnostic.replace("--output ruc-fast-shadow","--output .ruc-fast-shadow"),
 isolatedFastDiagnostic.replace("Path('ruc-fast-shadow').rglob","Path('other').rglob"),
 isolatedFastDiagnostic.replace("count_files(Path('ruc-fast-shadow'))","count_files(Path('other'))"),
 isolatedFastDiagnostic.replace("path: ruc-fast-shadow/","path: .ruc-fast-grib-staging/"),
 isolatedFastDiagnostic.replace("path: ruc-fast-shadow/","path: ruc-fast-shadow/\n          include-hidden-files: true"),
 isolatedFastDiagnostic.replace("if-no-files-found: error","if-no-files-found: warn"),
 isolatedFastDiagnostic.replace("path: ruc-fast-shadow/","path: ruc-fast-shadow/\n          path: .")
];
for(const variant of invalidFastArtifacts)if(variant===isolatedFastDiagnostic||isolatedFastArtifactContractValid(variant))failures.push('Unsicherer isolierter RUC-Fast-Artefaktpfad wurde nicht abgelehnt.');

const managed=managedFiles.map(([sourceRelative])=>sourceRelative);
for(const relative of managed)await readFile(path.join(root,'ci','github',relative),'utf8');
const sourceRelease=await readFile(path.join(root,'ci','github','workflows','agent-source-release.yml'),'utf8');
const activeSourceRelease=await readFile(path.join(root,'.github','workflows','agent-source-release.yml'),'utf8');
if(activeSourceRelease!==sourceRelease)failures.push('MID Source-Release: kanonischer und aktiver Workflow müssen bytegleich sein.');
const installerDispatch=await readFile(path.join(root,'tools','ci','mid-installer-dispatch.mjs'),'utf8');
function trustedSourceReleaseTriggerValid(text){
 const event=text.split('\npermissions:')[0]??'';
 const body=text.split('\n  merge_package_dispatch:')[1]?.split('\n    runs-on:')[0]??'';
 const branches=event.split('\n    branches:\n')[1]?.match(/^      - '([^']+)'$/gm)??[];
 return event.includes("  workflow_run:\n") &&
   event.includes("      - MID ChatGPT/Codex Source-PR Gate\n") &&
   event.includes("      - completed\n") &&
   branches.length===3 &&
   branches[0]==="      - 'chatgpt/**'" &&
   branches[1]==="      - 'codex/**'" &&
   branches[2]==="      - 'claude/**'" &&
   body.includes("github.event.workflow_run.conclusion == 'success'") &&
   body.includes("github.event.workflow_run.event == 'pull_request'") &&
   body.includes("github.event.workflow_run.head_repository.full_name == github.repository") &&
   body.includes("startsWith(github.event.workflow_run.head_branch, 'chatgpt/')") &&
   body.includes("startsWith(github.event.workflow_run.head_branch, 'codex/')") &&
   body.includes("startsWith(github.event.workflow_run.head_branch, 'claude/')") &&
   text.includes('case "$RUN_HEAD_BRANCH" in') &&
   text.includes('chatgpt/*|codex/*|claude/*)') &&
   text.includes("steps.pr.outputs.already_merged != 'true'") &&
   text.includes('sha="${EXPECTED_HEAD_SHA}"') &&
   text.includes('node tools/ci/mid-review-premerge-guard.mjs') &&
   text.includes('node tools/ci/mid-source-claim.mjs') &&
   text.includes('node tools/ci/mid-installer-dispatch.mjs') &&
   text.includes('EXPECTED_PACKAGE_SHA: ${{ steps.package.outputs.package_sha || steps.pr.outputs.package_sha }}') &&
   installerDispatch.includes("{ref:'main',inputs:{expected_package_sha:zip}}");
}
if(!trustedSourceReleaseTriggerValid(sourceRelease))failures.push('Release-Folgeworkflow darf nur von erfolgreichen Source-PR-Gates auf chatgpt/*, codex/* oder claude/* ausgelöst werden.');
const hostileReleaseVariants=[
 ['Copilot-Release-Freigabe',sourceRelease.replace("      - 'codex/**'","      - 'copilot/**'")],
 ['ungeschützter Release-Trigger',sourceRelease.replace("    branches:\n      - 'chatgpt/**'\n      - 'codex/**'\n      - 'claude/**'\n",'')],
 ['zu enger Branch-Glob',sourceRelease.replace("      - 'chatgpt/**'","      - 'chatgpt/*'")],
 ['Release-Job für Copilot',sourceRelease.replace("startsWith(github.event.workflow_run.head_branch, 'codex/')","startsWith(github.event.workflow_run.head_branch, 'copilot/')")],
 ['ohne Source-Gate-Success',sourceRelease.replace("github.event.workflow_run.conclusion == 'success'","github.event.workflow_run.conclusion != 'cancelled'")],
 ['ohne PR-Vertrag',sourceRelease.replace("github.event.workflow_run.event == 'pull_request'","github.event.workflow_run.event != 'push'")],
 ['ohne SHA-Merge',sourceRelease.replace('sha="${EXPECTED_HEAD_SHA}"','sha="$RUN_HEAD_SHA"')],
 ['ohne Installer',sourceRelease.replace('node tools/ci/mid-installer-dispatch.mjs','echo no-installer')],
 ['fremdes Repository',sourceRelease.replace("github.event.workflow_run.head_repository.full_name == github.repository","true")],
 ['ohne Reviewguard',sourceRelease.replace('node tools/ci/mid-review-premerge-guard.mjs','echo no-reviewguard')],
 ['ohne atomaren Claim',sourceRelease.replace('node tools/ci/mid-source-claim.mjs','echo no-claim')],
 ['ohne Paket-SHA',sourceRelease.replace('EXPECTED_PACKAGE_SHA: ${{ steps.package.outputs.package_sha || steps.pr.outputs.package_sha }}','EXPECTED_PACKAGE_SHA: missing')]
];
for(const [name,mutant] of hostileReleaseVariants){
 if(mutant===sourceRelease||trustedSourceReleaseTriggerValid(mutant))failures.push('MID Source-Release: adversariale Negativprobe nicht zurückgewiesen: '+name);
}
for(const token of [
  '-f state=all',
  '.state == "open" or .merged_at != null',
  'already_merged=true',
  "steps.pr.outputs.already_merged != 'true'",
  'steps.merge.outputs.merge_sha || steps.pr.outputs.merge_sha'
])if(!sourceRelease.includes(token))failures.push(`Agent-Release-Recovery für bereits geschützte Merges fehlt: ${token}`);

// Exact script-name boundary is critical: verify:types and verify:vite are
// targeted checks, NOT the full Python-dependent "npm run verify" inventory.
// The validator still rejects any full verify/test:regressions without Python.
const fullInventoryCommand=/^\s*(?:run:\s*)?(?:MID_REGRESSION_SHARD=core\s+)?npm run (?:verify|test:regressions)(?=\s|$|[;&|])/m;
for(const safe of ['run: npm run verify:types','run: npm run verify:vite'])if(fullInventoryCommand.test(safe))failures.push('Targeted TypeScript/Vite checks are not full Python inventories: '+safe);
for(const full of ['run: npm run verify','npm run test:regressions'])if(!fullInventoryCommand.test(full))failures.push('Full Python-dependent inventory must remain detected: '+full);
// Every existing job that runs the full inventory also runs Python-backed RUC
// tests. Check each job, not just the first setup occurrence in a workflow.
for(const name of await readdir(path.join(root,'.github','workflows'))){
 if(!/\.ya?ml$/.test(name))continue;
 const text=await readFile(path.join(root,'.github','workflows',name),'utf8'),jobs=[...text.matchAll(/^  ([A-Za-z0-9_-]+):\s*$/gm)];
 for(let i=0;i<jobs.length;i++){
  const body=text.slice(jobs[i].index,jobs[i+1]?.index??text.length);
  const command=fullInventoryCommand.exec(body);
  if(!command)continue;
  if(/MID_REGRESSION_SHARD:\s*\$\{\{ matrix\.shard \}\}/.test(body)&&body.includes('heavy-'))continue;
  const setup=body.indexOf('uses: actions/setup-python@'),deps=body.indexOf('python -m pip install --disable-pip-version-check -r tools/ruc/requirements-pages.txt');
  if(setup<0||deps<setup||command.index<deps)failures.push(`RUC-Python-Testumgebung fehlt vor vollständigem Core-Gate: ${name}/${jobs[i][1]}`);
 }
}

// This retired .412-only QA must not generate skipped jobs for every regular
// src/RUC/coverage PR update. Current source and RUC gates remain independent.
const retiredP0P4Active=await readFile(path.join(root,'.github','workflows','mid-p0-p4-consolidated-qa.yml'),'utf8');
const retiredP0P4Canonical=await readFile(path.join(root,'ci','github','workflows','mid-p0-p4-consolidated-qa.yml'),'utf8');
if(retiredP0P4Active!==retiredP0P4Canonical)failures.push('Historischer P0–P4-Pilot muss aktiv und kanonisch byteidentisch bleiben.');
const retiredP0P4Header=retiredP0P4Active.split('\npermissions:\n')[0]+'\n';
const retiredP0P4PullBlock=retiredP0P4Header.match(/^  pull_request:\n((?: {4,}.*\n)*)/m)?.[1]??'';
const retiredP0P4Paths=retiredP0P4PullBlock.match(/^    paths:\n((?:      - .*\n)*)/m)?.[1]?.trimEnd().split('\n')??[];
const retiredP0P4Expected=[
 "      - '.github/workflows/mid-p0-p4-consolidated-qa.yml'",
 "      - 'ci/github/workflows/mid-p0-p4-consolidated-qa.yml'"
];
if(JSON.stringify(retiredP0P4Paths)!==JSON.stringify(retiredP0P4Expected))failures.push('Historische P0–P4-QA darf nicht mehr breit bei src/RUC/Tests-Pushes übersprungene PR-Jobs erzeugen.');
if(!/^    types: \[opened, reopened, synchronize\]$/m.test(retiredP0P4PullBlock))failures.push('Historische P0–P4-QA muss auf echte Workflow-Dateiänderungen reagieren.');

const temp=await mkdtemp(path.join(tmpdir(),'mid-workflow-package-'));
try{
 await cp(path.join(root,'ci'),path.join(temp,'ci'),{recursive:true});
 await mkdir(path.join(temp,'.github','workflows'),{recursive:true});
 await writeFile(path.join(temp,'.github','workflows','install-mid.yml'),'name: veraltet\n');
 await writeFile(path.join(temp,'.github','workflows','custom.yml'),'name: benutzerdefiniert\n');
 await mkdir(path.join(temp,'workflow-patches'),{recursive:true});
 for(const name of ['install-mid.yml','deploy.yml'])await writeFile(path.join(temp,'workflow-patches',name),'name: veralteter Transport\n');
 const first=await syncGithubConfiguration({root:temp});
 if(first.length!==managed.length+2)failures.push(`Explizite Synchronisierung aktualisierte ${first.length} statt ${managed.length+2} verwalteter Dateien/Transportspiegel.`);
 for(const relative of managed){
  const canonical=await readFile(path.join(temp,'ci','github',relative),'utf8');
  const installed=await readFile(path.join(temp,'.github',relative),'utf8');
  if(canonical!==installed)failures.push(`Explizite Synchronisierung hat ${relative} nicht korrekt übernommen.`);
 }
 const custom=await readFile(path.join(temp,'.github','workflows','custom.yml'),'utf8').catch(()=>null);
 if(custom!=='name: benutzerdefiniert\n')failures.push('Explizite Synchronisierung hat einen nicht von MID verwalteten Workflow verändert oder entfernt.');
 for(const name of ['install-mid.yml','deploy.yml']){
  const canonical=await readFile(path.join(temp,'ci','github','workflows',name),'utf8');
  const transport=await readFile(path.join(temp,'workflow-patches',name),'utf8');
  if(canonical!==transport)failures.push(`Transportspiegel ${name} nicht synchronisiert.`);
 }
 const second=await syncGithubConfiguration({root:temp});
 if(second.length!==0)failures.push('Explizite Synchronisierung ist nicht idempotent.');
}finally{await rm(temp,{recursive:true,force:true})}

if(failures.length){console.error('GitHub-Workflow-Paket-Prüfung fehlgeschlagen:\n- '+failures.join('\n- '));process.exit(1)}
await import('../tools/ci/release-self-heal-workflow.test.mjs');
console.log('Kanonisches GitHub-Workflow-Paket geprüft: Alt-Installer-kompatibel, explizit synchronisierbar, idempotent und ohne Veränderung fremder Workflows.');
