// Provisioning only: no MID source/app build, no deploy, no mutable consumer tag.
import {execFileSync as exec} from 'node:child_process';
import {mkdtemp,cp,writeFile,appendFile,realpath,rm,readFile} from 'node:fs/promises';
import path from 'node:path';
import tls from 'node:tls';
import {createHash} from 'node:crypto';
import {client,manifest,preflight} from './controller.mjs';
const BASE='ubuntu@sha256:261d8cb462e9e7dba34577fd5e443220b1d9cc650157958bbab4523a5c5124e2';
const SNAPSHOT='20261203T040000Z',NAME='ghcr.io/meteomartini/mid-ab-system';
const prefetchSource=await readFile(new URL('./apt-prefetch.mjs',import.meta.url),'utf8');
const prefetchSha256=createHash('sha256').update(prefetchSource).digest('hex');
export const recipe=`FROM ${BASE}
COPY public-roots.pem /opt/mid-provision/public-roots.pem
COPY node/ /opt/mid-node/
COPY apt-prefetch.mjs /opt/mid-provision/apt-prefetch.mjs
ENV PATH="/opt/mid-node/bin:$PATH"
RUN test "$(node --version)" = v22.23.5 && rm -f /etc/apt/sources.list /etc/apt/sources.list.d/* && printf 'Types: deb\\nURIs: https://snapshot.ubuntu.com/ubuntu/${SNAPSHOT}/\\nSuites: noble noble-updates noble-backports noble-security\\nComponents: main restricted universe multiverse\\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\\nSnapshot: no\\n' > /etc/apt/sources.list.d/mid-snapshot.sources && printf 'APT::Snapshot "${SNAPSHOT}";\\nAcquire::https::CaInfo "/opt/mid-provision/public-roots.pem";\\nAcquire::ForceHash "sha256";\\n' > /etc/apt/apt.conf.d/50-mid-ab-snapshot && printf '#!/bin/sh\\nexec /opt/mid-node/bin/node /opt/mid-provision/apt-prefetch.mjs "$@"\\n' > /usr/local/bin/apt-get && chmod 755 /usr/local/bin/apt-get
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends git jq rsync diffutils zip unzip ca-certificates curl python3 python3-pip python3-venv libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2t64
RUN npm exec --yes --package=playwright@1.56.1 -- playwright install-deps chromium webkit
LABEL org.opencontainers.image.source="https://github.com/MeteoMartini/MID"
LABEL org.mid.provisioner.sha256="${prefetchSha256}"
`;
// fs.cp normally rewrites relative symlinks to host-absolute targets.
// Such npm/npx shims cannot resolve after COPY into the container.
export async function copyNodeRuntime(source,target){
 await cp(source,target,{recursive:true,verbatimSymlinks:true});
 for(const name of ['npm','npx']){
  const actual=await realpath(path.join(target,'bin',name));
  const expected=await realpath(path.join(target,'lib','node_modules','npm','bin',name+'-cli.js'));
  if(actual!==expected||expected!==path.join(await realpath(target),'lib','node_modules','npm','bin',name+'-cli.js'))throw Error('Non-relocatable Node package-manager shim');
 }
}
async function main(env=process.env){
 const m=manifest(env.MID_RECOVERY_MANIFEST??'');if(m.operation!=='prepare-image')throw Error('Image operation required');
 const host={repository:env.GITHUB_REPOSITORY,repositoryId:env.GITHUB_REPOSITORY_ID,ref:env.GITHUB_REF,protected:env.GITHUB_REF_PROTECTED,rootSha:env.GITHUB_SHA,runId:Number(env.GITHUB_RUN_ID),attempt:env.GITHUB_RUN_ATTEMPT,environmentId:env.MID_RECOVERY_ENVIRONMENT_ID};
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_EVENT_NAME!=='workflow_dispatch'||env.GITHUB_SHA!==env.GITHUB_WORKFLOW_SHA||env.GITHUB_WORKFLOW_REF!=='MeteoMartini/MID/.github/workflows/release-train-preflight.yml@'+env.GITHUB_REF)throw Error('Untrusted host');
 await preflight(client(env.GH_TOKEN),m,host);
 if(process.version!=='v22.23.5'||process.arch!=='x64')throw Error('Pinned runtime required');
 const root=await mkdtemp(path.join(env.RUNNER_TEMP,'mid-ab-system-'));
 const tag=NAME+':qualification-'+host.rootSha;
 const docker=(args,options={})=>exec('docker',args,{encoding:'utf8',timeout:1500000,maxBuffer:4*1024*1024,env:{...env,DOCKER_CONFIG:path.join(root,'auth')},...options});
 try{
  await writeFile(path.join(root,'Dockerfile'),recipe);
  await writeFile(path.join(root,'apt-prefetch.mjs'),prefetchSource);
  await writeFile(path.join(root,'public-roots.pem'),tls.rootCertificates.join('\n'));
  await copyNodeRuntime(path.dirname(path.dirname(process.execPath)),path.join(root,'node'));
  docker(['build','--platform','linux/amd64','--pull','--tag',tag,root],{stdio:['ignore','inherit','inherit']});
  const node=docker(['run','--rm',tag,'node','--version']).trim();if(node!=='v22.23.5')throw Error('Image Node mismatch');
  const packages=docker(['run','--rm',tag,'dpkg-query','-W','-f=${Package}=${Version}\n']).trim().split('\n').sort();
  // Both actual engines must install and launch before registry publication.
  const smoke=`test "$(npm exec --yes --package=playwright@1.56.1 -- playwright --version)" = "Version 1.56.1" && npm exec --yes --package=playwright@1.56.1 -- playwright install chromium webkit && npm exec --yes --package=playwright@1.56.1 -- playwright screenshot --browser=chromium about:blank /tmp/chromium.png && npm exec --yes --package=playwright@1.56.1 -- playwright screenshot --browser=webkit about:blank /tmp/webkit.png`;
  docker(['run','--rm',tag,'bash','-euc',smoke],{stdio:['ignore','inherit','inherit']});
  docker(['login','ghcr.io','--username',env.GITHUB_ACTOR,'--password-stdin'],{input:env.GH_TOKEN+'\n',stdio:['pipe','ignore','pipe']});
  docker(['push',tag],{stdio:['ignore','inherit','inherit']});
  const digests=JSON.parse(docker(['image','inspect',tag,'--format','{{json .RepoDigests}}']));
  const image=digests.find(x=>new RegExp('^'+NAME+'@sha256:[a-f0-9]{64}$').test(x));if(!image)throw Error('Registry digest absent');
  const receipt={schema:'mid.ab-system-image.v1',image,base:BASE,snapshot:SNAPSHOT,node,playwright:'1.56.1',architecture:'linux/amd64',rootSha:host.rootSha,runId:host.runId,recipeSha256:createHash('sha256').update(recipe).digest('hex'),packageSha256:createHash('sha256').update(packages.join('\n')).digest('hex'),packages,engines:['chromium','webkit'],qualified:false,enginesQualified:true,applicationBuildReused:false,releaseAuthorized:false};
  await writeFile(path.join(env.RUNNER_TEMP,'mid-ab-system-image.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx',mode:0o600});
  await appendFile(env.GITHUB_OUTPUT,'image='+NAME+'\ndigest='+image.split('@')[1]+'\n');
  console.log(JSON.stringify({image,enginesQualified:true,qualified:false,releaseAuthorized:false}));
 }finally{await rm(path.join(root,'auth'),{recursive:true,force:true});}
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(new URL(import.meta.url).pathname))main().catch(()=>{console.error('MID_AB_IMAGE_QUALIFICATION_FAILED');process.exitCode=1});
