import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {syncGithubConfiguration} from './sync-github-workflows.mjs';

const root=new URL('../',import.meta.url),sourceRoot=path.join(new URL('../ci/github/',import.meta.url).pathname),tmp=await mkdtemp(path.join(tmpdir(),'mid-actions-v7-'));
const checkout='3d3c42e5aac5ba805825da76410c181273ba90b1',setup='8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce',python='6d4fd22b20465ccc0f7354476588e8df7c9ca0e0',codeql='536ab0cf61cdc964bbc218ac93b5274e7c297b2c',deployPages='368f82528645a54fb793d4d04e342629a3f51346',upload='cf430e030ddbb5b0abf93d22962f4752f3646cd9';
try{
 const workflows=path.join(tmp,'.github','workflows');await mkdir(workflows,{recursive:true});
 await writeFile(path.join(workflows,'apply-private-analytics.yml'),`name: extra\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - uses: actions/setup-node@2951748f4c016b747952f8ca7e75fc64f2f62b53 # v6.2.0\n      - uses: actions/setup-python@a26af69be951a213d495a4c3e4e4022e16d87065 # v5\n      - uses: actions/upload-artifact@b7c566a772e6b6bfb58ed0dc250532a479d7789f # v6.0.0\n      - uses: actions/deploy-pages@cd2ce8fcbc39b97be8ca5fce6e763baed58fa128 # v5.0.0\n`);
 await writeFile(path.join(workflows,'mid-code-revision.yml'),`name: revision\non:\n  push:\n    branches:\n      - main\n      - mid-stable\n  workflow_dispatch:\n    inputs:\n      task:\n        type: string\njobs:\n  install:\n    if: >-\n      (github.event_name == 'push' && github.ref == 'refs/heads/main') ||\n      (github.event_name == 'workflow_dispatch' && (inputs.task == 'install' || inputs.task == 'all'))\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@de0fac2e4500dabe0009e67214ff5f5447ce83dd # v6.0.2\n      - uses: actions/setup-node@v6\n      - uses: github/codeql-action/init@b374143c1149a9112b0c294e1934b07dc108205d # v4.37.6\n      - uses: github/codeql-action/analyze@b374143c1149a9112b0c294e1934b07dc108205d # v4.37.6\n`);
 const updated=await syncGithubConfiguration({root:tmp,sourceRoot});
 assert.deepEqual(await syncGithubConfiguration({root:tmp,sourceRoot}),[],'Erneuter Sync darf keine freigegebenen Pins oder Spiegel zurückändern.');
 assert.ok(updated.includes(path.join('workflows','apply-private-analytics.yml')),'Zusatzworkflow wurde nicht aktualisiert.');
 assert.ok(updated.includes(path.join('workflows','mid-code-revision.yml')),'Revisionsworkflow wurde nicht aktualisiert.');
 const revisionText=await readFile(path.join(workflows,'mid-code-revision.yml'),'utf8');
 assert.ok(!/branches:\s*\n\s*- main\s*\n\s*- mid-stable/m.test(revisionText),'Historischer Revisionsworkflow reagiert weiterhin auf main-Pushes.');
 assert.ok(!revisionText.includes("(github.event_name == 'push' && github.ref == 'refs/heads/main') ||\n      (github.event_name == 'workflow_dispatch'"),'Legacy-Installationsjob startet weiterhin automatisch auf main.');
 assert.ok(!revisionText.includes("github.event_name == 'workflow_dispatch' && (inputs.task == 'install' || inputs.task == 'all')"),'Entfernter manueller Legacy-Installer darf nicht wieder aktiviert werden.');
 assert.doesNotMatch(revisionText,/^  install:\s*$/m,'Obsoleter Revisions-Installationsjob darf nicht zurückkehren.');
 assert.match(revisionText,/run: npm run test:regressions/,'Vollständige Regressionsmatrix darf bei der Sync-Umstellung nicht verloren gehen.');
 const revisionPin=revisionText.split('  revision_source:\n')[1]?.split('  revision_regressions:\n')[0];
 assert.ok(revisionPin,'Revisionsquelle muss getrennt und prüfbar bleiben.');
 assert.match(revisionPin,/permissions:\s*\n\s*contents: read\s*\n/);
 assert.doesNotMatch(revisionPin,/git\/ref\/heads\/main/,'Rein lesende Revision darf nicht von einem unpromovierten Main abhängen.');
 for(const required of ['set -euo pipefail','if [ "$GITHUB_EVENT_NAME" = pull_request ]; then','sha="$GITHUB_SHA"','git/ref/heads/mid-stable','if [ "$GITHUB_EVENT_NAME" = push ]; then','test "$GITHUB_SHA" = "$stable"','sha="$stable"','[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || exit 1','echo "sha=$sha" >> "$GITHUB_OUTPUT"'])assert.ok(revisionPin.includes(required),`Revisions-SHA-Schutz fehlt: ${required}`);
 assert.match(revisionText,/ref: \$\{\{ needs\.revision_source\.outputs\.sha \}\}/);
 for(const file of ['apply-private-analytics.yml','mid-code-revision.yml','install-mid.yml','deploy.yml','dependency-audit.yml']){
  const text=await readFile(path.join(workflows,file),'utf8');
  if(/actions\/checkout@/.test(text))assert.ok(text.includes(`actions/checkout@${checkout} # v7.0.1`),`${file}: checkout v7 fehlt.`);
  if(/actions\/setup-node@/.test(text))assert.ok(text.includes(`actions/setup-node@${setup} # v7.2.0`),`${file}: setup-node v7 fehlt.`);
  if(/actions\/setup-python@/.test(text))assert.ok(text.includes(`actions/setup-python@${python} # v7.1.0`),`${file}: setup-python v7 fehlt.`);
  if(/actions\/upload-artifact@/.test(text))assert.ok(text.includes(`actions/upload-artifact@${upload} # v7.0.2`),`${file}: upload-artifact v7 fehlt.`);
  if(/actions\/deploy-pages@/.test(text))assert.ok(text.includes(`actions/deploy-pages@${deployPages} # v5.0.1`),`${file}: deploy-pages v5.0.1 fehlt.`);
  assert.ok(!/actions\/(?:checkout|setup-node)@v6\b/.test(text),`${file}: v6-Action blieb zurück.`);
  if(/github\/codeql-action\/(?:init|analyze)@/.test(text)){
   assert.ok(text.includes(`github/codeql-action/init@${codeql} # v4.39.7`),`${file}: CodeQL init 4.39.7 fehlt.`);
   assert.ok(text.includes(`github/codeql-action/analyze@${codeql} # v4.39.7`),`${file}: CodeQL analyze 4.39.7 fehlt.`);
  }
 }
}finally{await rm(tmp,{recursive:true,force:true})}
// Current release: every existing canonical/installed mirror retains the exact approved Node and Python pins.
const canonicalDir=new URL('../ci/github/workflows/',import.meta.url),activeDir=new URL('../.github/workflows/',import.meta.url);
const canonicalNames=(await readdir(canonicalDir)).filter(name=>/\.ya?ml$/i.test(name));
const activeNames=(await readdir(activeDir)).filter(name=>/\.ya?ml$/i.test(name));
let pythonRefs=0,nodeRefs=0;
for(const name of canonicalNames){
 const source=await readFile(new URL(name,canonicalDir),'utf8'),mirror=await readFile(new URL(name,activeDir),'utf8');
 assert.equal(mirror,source,`${name}: kanonischer und aktiver Workflow divergieren`);
 for(const match of source.matchAll(/actions\/setup-node@([^\s#]+)/g)){assert.equal(match[1],setup,`${name}: abweichender Node-Pin`);nodeRefs++}
 for(const match of source.matchAll(/actions\/setup-python@([^\s#]+)/g)){assert.equal(match[1],python,`${name}: abweichender Python-Pin`);pythonRefs++}
}
for(const name of activeNames){
 const source=await readFile(new URL(name,activeDir),'utf8');
 for(const match of source.matchAll(/actions\/setup-node@([^\s#]+)/g))assert.equal(match[1],setup,`${name}: abweichender aktiver Node-Pin`);
 for(const match of source.matchAll(/actions\/setup-python@([^\s#]+)/g))assert.equal(match[1],python,`${name}: abweichender aktiver Python-Pin`);
}
for(const name of ['install-mid.yml','deploy.yml'])assert.equal(await readFile(new URL('../workflow-patches/'+name,import.meta.url),'utf8'),await readFile(new URL(name,canonicalDir),'utf8'),`${name}: Legacy-Spiegel divergiert`);
assert.ok(pythonRefs>0,'kein kanonischer Python-Pin geprüft');
assert.ok(nodeRefs>0,'kein kanonischer Node-Pin geprüft');
const [pkgText,baselineText]=await Promise.all([readFile(new URL('../package.json',import.meta.url),'utf8'),readFile(new URL('../MID_BASELINE.json',import.meta.url),'utf8')]);
const pkg=JSON.parse(pkgText),baseline=JSON.parse(baselineText),test='scripts/test-github-actions-v7-sync-09570.mjs';
assert.equal(pkg.scripts?.['test:github-actions-v7-sync'],`node ${test}`);
assert.ok(baseline.requiredRegressionTests?.includes(test));
assert.ok(baseline.regressionTests?.includes(test));
console.log('Explizite GitHub-Workflow-Synchronisierung geprüft: freigegebene Actions werden SHA-gepinnt, die vollständige SHA-gebundene Revisionsmatrix bleibt erhalten und der entfernte Legacy-Installer bleibt inaktiv.');
