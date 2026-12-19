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
const nightlySection=jobSection(canonical,'nightly');
assert.doesNotMatch(nightlySection,/prepare-browser-runtimes|actions\/setup-python|python -m pip|playwright install/,'Nightly finalization must use the mandatory browser/RUC matrix without a second unused setup');
assert.match(nightlySection,/needs: \[revision_source, revision_regressions\]/);
assert.match(nightlySection,/test "\$SOURCE_RESULT" = success && test "\$MATRIX_RESULT" = success/,'All ten real regression shards remain mandatory');
assert.match(nightlySection,/steps\.verify\.outcome != 'success'/,'Failed matrix must fail Nightly');
assert.match(jobSection(canonical,'revision_regressions'),/actions\/setup-python/);
assert.match(jobSection(canonical,'performance'),/playwright install --with-deps chromium/);

// Execute the actual CI/Nightly gate, including Bash errexit semantics.
// A failed left operand of an AND list alone must never fall through to build.
for(const name of ['ci','nightly']){
 const section=jobSection(canonical,name);
 const gate=section.match(/^          test "\$SOURCE_RESULT" = success.*$/m)?.[0]?.trim();
 assert.ok(gate,'Missing executable source/matrix gate in '+name);
 for(const source of ['success','failure','skipped','cancelled'])for(const matrix of ['success','failure','skipped','cancelled']){
  const execute=()=>execFileSync('bash',['-e','-o','pipefail','-c',gate+'\nprintf "gate-passed\\n"'],
   {env:{...process.env,SOURCE_RESULT:source,MATRIX_RESULT:matrix},stdio:'pipe',timeout:5000});
  if(source==='success'&&matrix==='success')assert.equal(execute().toString(),'gate-passed\n');
  else assert.throws(execute,name+' must reject '+source+'/'+matrix);
 }
}
console.log('CI/Nightly source + matrix gates: 32 actual Bash fixtures PASS; only success/success reaches build.');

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

// Bind the actual maintenance workflow to one immutable released commit.
// Execute both versioned shells with isolated gh/git stubs; never use network or credentials.
const {mkdtempSync,mkdirSync,writeFileSync,rmSync}=await import('node:fs');
const {tmpdir}=await import('node:os');
const {join,delimiter}=await import('node:path');
function auditShell(document,name){
 const marker='name: '+name+'\n';
 assert.equal(document.split(marker).length,2,'Maintenance shell must have one exact owner');
 const section=document.split(marker)[1].split('\n      - ')[0];
 const shell=section.split('        run: |\n')[1];
 assert.ok(shell,'Missing maintenance identity shell');
 return shell.split('\n').filter(line=>line.trim()).map(line=>{
  assert.ok(line.startsWith('          '),'Unexpected maintenance shell indentation');
  return line.slice(10);
 }).join('\n');
}
assert.match(dependencyAuditCanonical,/ref: \$\{\{ steps\.stable\.outputs\.sha \}\}/);
assert.match(dependencyAuditCanonical,/persist-credentials: false/);
assert.doesNotMatch(dependencyAuditCanonical,/ref: mid-stable/,'A mutable checkout cannot bind a maintenance result');
const pinAudit=auditShell(dependencyAuditCanonical,'Tatsächliche Stable einmalig als unveränderlichen SHA binden');
const checkAudit=auditShell(dependencyAuditCanonical,'Tatsächlich geladenen Prüfstand gegen den gebundenen SHA prüfen');
const auditFixture=mkdtempSync(join(tmpdir(),'mid-audit-identity-'));
try{
 const bin=join(auditFixture,'bin');mkdirSync(bin);
 writeFileSync(join(bin,'gh'),['#!/bin/sh',
  '[ "$*" = "api repos/MeteoMartini/MID/git/ref/heads/mid-stable --jq .object.sha" ] || exit 23',
  '[ "$MID_TEST_API_FAILURE" = 0 ] || exit 24',
  'printf "%s\\n" "$MID_TEST_STABLE"',''].join('\n'),{mode:0o700});
 writeFileSync(join(bin,'git'),['#!/bin/sh',
  '[ "$*" = "rev-parse HEAD" ] || exit 25',
  'printf "%s\\n" "$MID_TEST_CHECKOUT"',''].join('\n'),{mode:0o700});
 const stable='a'.repeat(40),other='b'.repeat(40);
 let serial=0;
 function fixture({value=stable,checkout=value,apiFailure=false,pass=true}={}){
  const output=join(auditFixture,'output-'+serial++);
  writeFileSync(output,'');
  const env={...process.env,PATH:bin+delimiter+process.env.PATH,
   GITHUB_REPOSITORY:'MeteoMartini/MID',GITHUB_OUTPUT:output,GH_TOKEN:'fixture-no-credential',
   MID_TEST_STABLE:value,MID_TEST_CHECKOUT:checkout,MID_TEST_API_FAILURE:apiFailure?'1':'0'};
  const execute=()=>execFileSync('bash',['-e','-o','pipefail','-c',pinAudit],{env,stdio:'pipe',timeout:5000});
  if(pass){execute();assert.equal(readFileSync(output,'utf8'),'sha='+value+'\n');}
  else{assert.throws(execute);assert.equal(readFileSync(output,'utf8'),'','Invalid pin must emit no success output');}
  if(pass){
   const verify=()=>execFileSync('bash',['-e','-o','pipefail','-c',checkAudit],
    {env:{...env,EXPECTED_SHA:value},stdio:'pipe',timeout:5000});
   if(checkout===value)verify();else assert.throws(verify,'Different checkout must fail');
  }
 }
 fixture();
 fixture({value:'' ,pass:false});
 fixture({value:'invalid',pass:false});
 fixture({value:'A'.repeat(40),pass:false});
 fixture({value:stable+'\n'+other,pass:false});
 fixture({apiFailure:true,pass:false});
 fixture({checkout:other});
 console.log('Maintenance identity: actual immutable Stable pin and checkout shells; seven positive/negative fixtures PASS.');
}finally{rmSync(auditFixture,{recursive:true,force:true});}

// Frozen Logicc candidate: exercise original offline diagnostics in the existing mandatory regression.
const logiccWorker=fileURLToPath(new URL('../docs/implementation/logicc-gateway/worker.mjs',import.meta.url));
const logiccDiagnostics=fileURLToPath(new URL('../docs/implementation/logicc-gateway/diagnostics.test.mjs',import.meta.url));
execFileSync(process.execPath,['--check',logiccWorker],{stdio:'inherit',timeout:15000});
execFileSync(process.execPath,['--test',logiccDiagnostics],{stdio:'inherit',timeout:30000});

// Owner-only Logicc delivery: mandatory offline protocol checks, not live acceptance.
for(const name of ['upload-version','stage-existing']){
 const module=fileURLToPath(new URL('../docs/implementation/logicc-gateway/'+name+'.mjs',import.meta.url));
 const tests=fileURLToPath(new URL('../docs/implementation/logicc-gateway/'+name+'.test.mjs',import.meta.url));
 execFileSync(process.execPath,['--check',module],{stdio:'inherit',timeout:15000});
 execFileSync(process.execPath,['--test',tests],{stdio:'inherit',timeout:30000});
}
