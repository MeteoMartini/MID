// Read-only consumption proof; never publisher, build-reuse or release authority.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export function qualifyRevisionBrowserRuntime(pin,{node,platform,arch,os,packages}){
 assert.equal(pin?.schema,'mid.ab-system-image.v1');
 assert.match(pin.image??'',/^ghcr\.io\/meteomartini\/mid-ab-system@sha256:[a-f0-9]{64}$/);
 for(const field of ['qualified','enginesQualified','signatureVerified','registryPullVerified'])assert.equal(pin[field],true,field);
 for(const field of ['applicationBuildReused','releaseAuthorized'])assert.equal(pin[field],false,field);
 assert.equal(pin.node,'v22.23.5');assert.equal(pin.playwright,'1.56.1');assert.equal(pin.architecture,'linux/amd64');
 assert.match(pin.rootSha??'',/^[a-f0-9]{40}$/);assert.ok(Number.isSafeInteger(pin.runId)&&pin.runId>0);
 assert.equal(node,pin.node);assert.equal(platform,'linux');assert.equal(arch,'x64');
 assert.match(os,/^ID=ubuntu$/m);assert.match(os,/^VERSION_ID="24\.04"$/m);
 assert.ok(typeof packages==='string'&&packages.length>0&&packages.length<=1048576);
 const inventory=packages.trim().split('\n').sort().join('\n');
 const packageSha256=createHash('sha256').update(inventory).digest('hex');
 assert.equal(packageSha256,pin.packageSha256,'Immutable package inventory changed');
 return {schema:'mid.revision.browser-image-consumption.v1',image:pin.image,node,platform,arch,packageSha256,
  originalImageRoot:pin.rootSha,originalImageRun:pin.runId,applicationBuildReused:false,releaseAuthorized:false};
}
function main(){
 const e=process.env,source=e.MID_EXPECTED_SOURCE_SHA;
 assert.equal(e.GITHUB_ACTIONS,'true');assert.equal(e.GITHUB_REPOSITORY,'MeteoMartini/MID');
 assert.match(source??'',/^[a-f0-9]{40}$/);
 assert.match(e.GITHUB_RUN_ID??'',/^[1-9][0-9]*$/);assert.match(e.GITHUB_RUN_ATTEMPT??'',/^[1-9][0-9]*$/);
 assert.ok(['revision_regressions','revision-browser-runtime'].includes(e.GITHUB_JOB));
 const workflow=e.GITHUB_JOB==='revision_regressions'?'mid-code-revision.yml':'unit-coverage.yml';
 assert.ok(e.GITHUB_WORKFLOW_REF?.startsWith('MeteoMartini/MID/.github/workflows/'+workflow+'@refs/'));
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',timeout:10000}).trim(),source);
 const pin=JSON.parse(readFileSync(new URL('../../ci/github/ab-system-image.json',import.meta.url),'utf8'));
 const report=qualifyRevisionBrowserRuntime(pin,{node:process.version,platform:process.platform,arch:process.arch,
  os:readFileSync('/etc/os-release','utf8'),packages:execFileSync('dpkg-query',['-W','-f=${Package}=${Version}\n'],{encoding:'utf8',timeout:15000,maxBuffer:1048576})});
 console.log(JSON.stringify({...report,sourceSha:source,runId:e.GITHUB_RUN_ID,runAttempt:e.GITHUB_RUN_ATTEMPT,job:e.GITHUB_JOB}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main();
