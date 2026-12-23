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
export function assertBrowserQualificationHost(env,head,event){
 assert.equal(env.GITHUB_ACTIONS,'true');
 assert.equal(env.GITHUB_REPOSITORY,'MeteoMartini/MID');
 assert.equal(env.GITHUB_REPOSITORY_ID,'1305110795');
 assert.equal(env.GITHUB_EVENT_NAME,'pull_request');
 // The earlier browser incident stays historically reproducible. The
 // successor is read-only and bound to its actual PR/base/branch, not a
 // general PR pattern. Protected root admission separately pins head/tree.
 const scope=event?.number===1207
  ? {pr:1207,branch:'codex/v0.9.85.616-native-browser-predeploy-recovery',base:'08d036d9181660527096d81b0b5ec61491e495d5'}
  : event?.number===1211
   ? {pr:1211,branch:'codex/v0.9.85.616-native-signer-predeploy-recovery',base:'ac7368c82179ddd42027bf787d0705c14f22fe48'} : null;
 assert.ok(scope,'Unqualified browser recovery PR');
 const ref='refs/pull/'+scope.pr+'/merge';
 assert.equal(env.GITHUB_WORKFLOW_REF,'MeteoMartini/MID/.github/workflows/build-parity-qualification.yml@'+ref);
 assert.equal(env.GITHUB_REF,ref);
 assert.equal(env.GITHUB_JOB,'ab_base');
 assert.equal(env.GITHUB_HEAD_REF,scope.branch);
 assert.equal(env.GITHUB_BASE_REF,'main');
 assert.equal(env.MID_REGRESSION_SHARD,'heavy-browser-state');
 assert.equal(env.MID_MAP_QA_SHARD??'','');
 assert.match(env.GITHUB_SHA??'',SHA);assert.equal(head,env.GITHUB_SHA);
 assert.equal(env.GITHUB_WORKFLOW_SHA,env.GITHUB_SHA);
 assert.match(env.GITHUB_RUN_ID??'',/^[1-9][0-9]{0,14}$/);
 assert.match(env.GITHUB_RUN_ATTEMPT??'',/^[1-9][0-9]{0,2}$/);
 assert.equal(event?.number,scope.pr);assert.equal(event?.repository?.id,1305110795);
 assert.equal(event?.pull_request?.base?.sha,scope.base);
 assert.equal(event?.pull_request?.base?.ref,'main');
 assert.equal(event?.pull_request?.head?.repo?.id,1305110795);
 assert.equal(event?.pull_request?.base?.repo?.id,1305110795);
 assert.equal(event?.pull_request?.head?.ref,env.GITHUB_HEAD_REF);
 assert.match(event?.pull_request?.head?.sha??'',SHA);
 return true;
}
// Source QA is unprivileged, but must bind the native synthetic checkout
// of a same-repo, non-Draft agent PR and the actual Heavy browser job.
export function assertSourceBrowserHost(env,head,event){
 assert.equal(env.GITHUB_ACTIONS,'true');
 assert.equal(env.GITHUB_REPOSITORY,'MeteoMartini/MID');assert.equal(env.GITHUB_REPOSITORY_ID,'1305110795');
 assert.equal(env.GITHUB_EVENT_NAME,'pull_request');assert.equal(env.GITHUB_JOB,'heavy_regressions');
 assert.equal(env.MID_REGRESSION_SHARD,'heavy-browser-state');assert.equal(env.MID_MAP_QA_SHARD??'','');
 assert.match(env.GITHUB_SHA??'',SHA);assert.equal(head,env.GITHUB_SHA);assert.equal(env.GITHUB_WORKFLOW_SHA,head);
 assert.match(env.GITHUB_RUN_ID??'',/^[1-9][0-9]{0,14}$/);assert.match(env.GITHUB_RUN_ATTEMPT??'',/^[1-9][0-9]{0,2}$/);
 const pr=event?.pull_request,n=event?.number;
 assert.ok(Number.isSafeInteger(n)&&n>0);assert.equal(pr?.number,n);assert.equal(pr?.draft,false);
 assert.equal(event?.repository?.id,1305110795);assert.equal(event?.repository?.full_name,'MeteoMartini/MID');
 assert.equal(env.GITHUB_REF,'refs/pull/'+n+'/merge');
 assert.equal(env.GITHUB_WORKFLOW_REF,'MeteoMartini/MID/.github/workflows/chatgpt-pr-gate.yml@'+env.GITHUB_REF);
 assert.equal(env.GITHUB_BASE_REF,'main');assert.equal(pr.base?.ref,'main');
 assert.match(env.GITHUB_HEAD_REF??'',/^(?:chatgpt|codex|claude)\/[A-Za-z0-9._/-]+$/);assert.equal(pr.head?.ref,env.GITHUB_HEAD_REF);
 for(const side of [pr.head,pr.base]){assert.equal(side?.repo?.id,1305110795);assert.equal(side?.repo?.full_name,'MeteoMartini/MID');assert.match(side?.sha??'',SHA);}
 assert.notEqual(head,pr.head.sha);assert.notEqual(head,pr.base.sha);
 return true;
}
export function assertSourceBrowserParents(raw,event){
 const parents=raw.split('\n\n')[0].split('\n').filter(l=>l.startsWith('parent ')).map(l=>l.slice(7));
 assert.deepEqual(parents,[event.pull_request.base.sha,event.pull_request.head.sha]);
}
export function assertInstallerBrowserImage({env,head,pin,os,node,arch,packages,qualification=false,source=false,event}){
 assert.ok(!(qualification&&source));
 if(qualification)assertBrowserQualificationHost(env,head,event);
 else if(source)assertSourceBrowserHost(env,head,event);
 else assertInstallerBrowserHost(env,head);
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
 const qualification=process.argv[2]==='--qualification',source=process.argv[2]==='--source';assert.ok(process.argv.length===2||(qualification||source)&&process.argv.length===3);
 const exec=(cmd,args)=>execFileSync(cmd,args,{encoding:'utf8',timeout:10000,maxBuffer:1048576});
 const event=qualification||source?JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')):undefined,head=exec('git',['rev-parse','HEAD']).trim();
 if(source)assertSourceBrowserParents(exec('git',['cat-file','-p',head]),event);
 console.log(JSON.stringify(assertInstallerBrowserImage({env:process.env,qualification,source,event,head,pin:JSON.parse(readFileSync(new URL('../ci/github/ab-system-image.json',import.meta.url),'utf8')),os:readFileSync('/etc/os-release','utf8'),node:process.version,arch:process.arch,packages:exec('dpkg-query',['-W','-f=${Package}=${Version}\\n'])})));
}
