function independentProfileBeforeCutover(){
 const temp=mkdtempSync(join(tmpdir(),'mid-precutover-profile-'));
 try{
  const file=join(temp,'ci/github/workflows/install-mid.yml');mkdirSync(join(temp,'ci/github/workflows'),{recursive:true});
  writeFileSync(file,readFileSync(new URL('./fixtures/native-install-mid-before-data-plane.yml',import.meta.url)));
  execFileSync('git',['apply','--unidiff-zero','-'],{cwd:temp,input:readFileSync(new URL('../../docs/evidence/independent-data-installer.patch',import.meta.url)),stdio:'pipe'});
  return Buffer.from(readFileSync(file,'utf8').replaceAll('actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0','actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0'));
 }finally{rmSync(temp,{recursive:true,force:true})}
}
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const gitBlob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const oldPin='949feb2413d6458794dcd2491c4babbbce0c15c1',newPin='8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce';
test('independent installer registration derives from exact promoted installer bytes and reviewed patch',()=>{
 const base=readFileSync(new URL('./fixtures/native-install-mid-before-data-plane.yml',import.meta.url));
 assert.equal(gitBlob(base),'be39a205c29eef23481544b38c9b2534be924955');
 const patch=readFileSync(new URL('../../docs/evidence/independent-data-installer.patch',import.meta.url));
 for(const path of ['.github/workflows/build-parity-qualification.yml','ci/github/workflows/build-parity-qualification.yml']){
  const workflow=readFileSync(new URL('../../'+path,import.meta.url),'utf8');
  for(const input of ['docs/evidence/independent-data-installer.patch','scripts/lib/cssRuleUsageDiagnostic.mjs','tools/ci/css-original-sheet-capture.test.mjs','tools/ci/independent-installer-profile.test.mjs','tools/ci/fixtures/native-install-mid-before-data-plane.yml'])assert.ok(workflow.includes('      - '+input+'\n'),'A/B trigger must cover '+input);
 }
 const files=patch.toString().match(/^diff --git .+$/gm);
 assert.deepEqual(files,['diff --git a/ci/github/workflows/install-mid.yml b/ci/github/workflows/install-mid.yml']);
 const dir=mkdtempSync(join(tmpdir(),'mid-installer-profile-'));
 try{
  const file=join(dir,'ci/github/workflows/install-mid.yml');mkdirSync(dirname(file),{recursive:true});writeFileSync(file,base);
  execFileSync('git',['apply','--unidiff-zero','--check','--whitespace=error-all','-'],{cwd:dir,input:patch,stdio:['pipe','pipe','pipe']});
  execFileSync('git',['apply','--unidiff-zero','--whitespace=error-all','-'],{cwd:dir,input:patch,stdio:['pipe','pipe','pipe']});
  const original=readFileSync(file);assert.equal(gitBlob(original),'579a89bc1d9c3ef133d59033ca62c35a8fef5655');
  assert.equal(original.toString().split(oldPin).length-1,6);
  const upgraded=Buffer.from(original.toString().replaceAll('actions/setup-node@'+oldPin+' # v7.1.0','actions/setup-node@'+newPin+' # v7.2.0'));
  assert.equal(gitBlob(upgraded),'82a850599d9645d89a7b622220000626d54f96a0');
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test('cutover installer preregistration is an exact patch, with independent route and Worker recovery',()=>{
 const source=independentProfileBeforeCutover();
 const staged=readFileSync(new URL('../../ci/github/staged/independent-data-cutover-install-mid.yml',import.meta.url));
 assert.equal(gitBlob(source),'82a850599d9645d89a7b622220000626d54f96a0');
 assert.equal(gitBlob(staged),'a62623978b539c9ae1caf5cbb686459a0a1ce698');
 const registry=readFileSync(new URL('./mid-installer-dispatch.mjs',import.meta.url),'utf8');assert.ok(registry.includes(gitBlob(staged)));
 const dir=mkdtempSync(join(tmpdir(),'mid-cutover-profile-'));
 try{
  const file=join(dir,'ci/github/workflows/install-mid.yml');mkdirSync(dirname(file),{recursive:true});writeFileSync(file,source);
  execFileSync('git',['apply','--unidiff-zero','--whitespace=error-all','-'],{cwd:dir,input:readFileSync(new URL('../../docs/evidence/independent-data-cutover-installer.patch',import.meta.url)),stdio:'pipe'});
  assert.deepEqual(readFileSync(file),staged);
  assert.ok(staged.toString().includes('needs: [install_build, deploy_worker]'));
  assert.ok(!staged.toString().includes("&& steps.rollback_data_routes.conclusion == 'success'"));
 }finally{rmSync(dir,{recursive:true,force:true})}
});
