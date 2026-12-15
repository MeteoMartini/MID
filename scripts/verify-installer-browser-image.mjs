import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

// Only the browser test process enters this profile. The original Installer
// consumes the signed payload and verifies GitHub provenance on the host.
export const IMAGE='ghcr.io/meteomartini/mid-ab-system@sha256:1a95f0b6386920ce7704484cfc7e4cebd311cd05856091821f51208bf2127fe3';
const SHA=/^[a-f0-9]{40}$/;
export function assertInstallerBrowserHost(env,head){
 assert.equal(env.GITHUB_ACTIONS,'true');
 assert.equal(env.GITHUB_REPOSITORY,'MeteoMartini/MID');
 assert.equal(env.GITHUB_REPOSITORY_ID,'1305110795');
 assert.equal(env.GITHUB_WORKFLOW_REF,'MeteoMartini/MID/.github/workflows/install-mid.yml@refs/heads/main');
 assert.equal(env.GITHUB_EVENT_NAME,'workflow_dispatch');
 assert.equal(env.GITHUB_REF,'refs/heads/main');
 assert.equal(env.GITHUB_REF_PROTECTED,'true');
 assert.equal(env.GITHUB_JOB,'verify_heavy');
 assert.equal(env.MID_REGRESSION_SHARD,'heavy-browser-state');
 assert.equal(env.MID_MAP_QA_SHARD??'','');
 assert.match(env.GITHUB_SHA??'',SHA);
 assert.equal(env.GITHUB_WORKFLOW_SHA,env.GITHUB_SHA);
 assert.equal(head,env.GITHUB_SHA);
 assert.match(env.GITHUB_RUN_ID??'',/^[1-9][0-9]{0,14}$/);
 assert.match(env.GITHUB_RUN_ATTEMPT??'',/^[1-9][0-9]{0,2}$/);
 return true;
}
export function assertInstallerBrowserImage({env,head,pin,os,node,arch,packages}){
 assertInstallerBrowserHost(env,head);
 assert.equal(env.MID_BROWSER_RUNTIME_PROFILE,'qualified-immutable-v1');
 assert.equal(env.MID_INSTALLER_BROWSER_IMAGE,IMAGE);
 assert.equal(pin.schema,'mid.ab-system-image.v1');
 assert.equal(pin.image,IMAGE);
 assert.equal(pin.rootSha,'f1e005b2cfdd99851a150f85b33f5a73d9a26f28');
 assert.equal(pin.runId,47087666681);
 for(const field of ['qualified','enginesQualified','signatureVerified','registryPullVerified'])assert.equal(pin[field],true,field);
 for(const field of ['applicationBuildReused','releaseAuthorized'])assert.equal(pin[field],false,field);
 assert.equal(pin.consumerAuthentication,'ephemeral-github-packages-read');
 assert.equal(pin.node,'v22.23.5');assert.equal(node,pin.node);assert.equal(pin.playwright,'1.56.1');
 assert.equal(pin.architecture,'linux/amd64');assert.equal(arch,'x64');
 assert.match(os,/^ID=ubuntu$/m);assert.match(os,/^VERSION_ID="24\.04"$/m);
 assert.ok(Array.isArray(pin.packages)&&pin.packages.length&&pin.packages.every(x=>typeof x==='string'&&/^[^=\s]+=[^\s]+$/.test(x)));
 assert.equal(new Set(pin.packages).size,pin.packages.length);
 assert.equal(createHash('sha256').update(pin.packages.join('\n')).digest('hex'),pin.packageSha256);
 assert.deepEqual(packages.trim().split('\n').sort(),pin.packages,'Image package inventory differs');
 return {image:IMAGE,qualificationRun:pin.runId,packageSha256:pin.packageSha256};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const exec=(cmd,args)=>execFileSync(cmd,args,{encoding:'utf8',timeout:10000,maxBuffer:1048576});
 console.log(JSON.stringify(assertInstallerBrowserImage({env:process.env,head:exec('git',['rev-parse','HEAD']).trim(),pin:JSON.parse(readFileSync(new URL('../ci/github/ab-system-image.json',import.meta.url),'utf8')),os:readFileSync('/etc/os-release','utf8'),node:process.version,arch:process.arch,packages:exec('dpkg-query',['-W','-f=${Package}=${Version}\\n'])})));
}
