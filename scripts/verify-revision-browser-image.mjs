import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

// Read-only revision admission, deliberately separate from A/B build identity.
// The runner pulls an immutable digest; the exact candidate's pin and OS
// package inventory must agree before the independent regression build runs.
export function verifyRevisionBrowserImage({env,pin,os,node,arch,packages}){
 assert.equal(env.GITHUB_ACTIONS,'true','revision image requires GitHub Actions');
 assert.match(env.GITHUB_WORKFLOW_REF??'',/^MeteoMartini\/MID\/\.github\/workflows\/mid-code-revision\.yml@refs\//);
 assert.equal(env.GITHUB_REPOSITORY,'MeteoMartini/MID');
 assert.equal(env.MID_BROWSER_RUNTIME_PROFILE,'qualified-immutable-v1');
 assert.match(env.MID_REVISION_BROWSER_IMAGE??'',/^ghcr\.io\/meteomartini\/mid-ab-system@sha256:[a-f0-9]{64}$/);
 assert.equal(pin.schema,'mid.ab-system-image.v1');
 assert.equal(pin.image,env.MID_REVISION_BROWSER_IMAGE);
 for(const field of ['qualified','enginesQualified','signatureVerified','registryPullVerified'])assert.equal(pin[field],true,field);
 for(const field of ['applicationBuildReused','releaseAuthorized'])assert.equal(pin[field],false,field);
 assert.equal(pin.consumerAuthentication,'ephemeral-github-packages-read');
 assert.match(pin.rootSha,/^[a-f0-9]{40}$/);assert.ok(Number.isSafeInteger(pin.runId)&&pin.runId>0);
 assert.equal(pin.node,'v22.23.5');assert.equal(node,pin.node);assert.equal(pin.playwright,'1.56.1');
 assert.equal(pin.architecture,'linux/amd64');assert.equal(arch,'x64');
 assert.match(os,/^ID=ubuntu$/m);assert.match(os,/^VERSION_ID="24\.04"$/m);
 assert.ok(Array.isArray(pin.packages)&&pin.packages.length>0&&pin.packages.every(x=>typeof x==='string'&&/^[^=\s]+=[^\s]+$/.test(x)));
 assert.equal(new Set(pin.packages).size,pin.packages.length);
 assert.equal(createHash('sha256').update(pin.packages.join('\n')).digest('hex'),pin.packageSha256);
 const actual=packages.trim().split('\n').sort();
 assert.deepEqual(actual,pin.packages,'System inventory differs from qualified image receipt');
 return {image:pin.image,qualifiedRoot:pin.rootSha,qualificationRun:pin.runId,packageSha256:pin.packageSha256};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const evidence=verifyRevisionBrowserImage({env:process.env,pin:JSON.parse(readFileSync(new URL('../ci/github/ab-system-image.json',import.meta.url),'utf8')),os:readFileSync('/etc/os-release','utf8'),node:process.version,arch:process.arch,packages:execFileSync('dpkg-query',['-W','-f=${Package}=${Version}\\n'],{encoding:'utf8',timeout:10000,maxBuffer:1048576})});
 console.log(JSON.stringify(evidence));
}
