#!/usr/bin/env node
import {isNextMidVersion} from './mid-release-version-proposal.mjs';
import {readRegularFile} from '../../scripts/lib/regular-file.mjs';
// Qualification only. Matching unsigned fingerprints never authorize artifact reuse.
import {createHash} from 'node:crypto';
import {readFile,writeFile,readdir,lstat,open,realpath} from 'node:fs/promises';
import {constants} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {validateReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';

const SHA=/^[a-f0-9]{40}$/, HASH=/^[a-f0-9]{64}$/, VERSION=/^\d+\.\d+\.\d+\.\d+$/;
const matches=(pattern,value)=>typeof value==='string'&&pattern.test(value);
const hash=value=>createHash('sha256').update(value).digest('hex');
const canonical=value=>JSON.stringify(Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b,'en'))));
const safePath=p=>typeof p==='string'&&p.length>0&&p.length<1024&&!p.includes('\\')&&!p.includes('\0')&&!path.posix.isAbsolute(p)&&p.split('/').every(s=>s!==''&&s!=='.'&&s!=='..');
export function environmentFingerprint(env) {
  // VITE values are public build inputs. Only a digest, never their values, is retained.
  const values=Object.fromEntries(Object.entries(env).filter(([key])=>key.startsWith('VITE_')||['NODE_ENV','TZ','LANG'].includes(key)));
  return hash(canonical(values));
}
export function validateManifest(m) {
  if(m?.schema!=='mid.build-parity.v1'||m.releaseAuthorized!==false||!m.inputs||
      !matches(SHA,m.inputs.sourceSha)||!matches(SHA,m.inputs.treeSha)||!matches(HASH,m.inputs.lockSha)||!matches(HASH,m.inputs.environmentSha)) throw Error('Invalid build provenance');
  const keys=Object.keys(m.inputs).sort().join(',');
  const legacy='arch,environmentSha,image,lockSha,node,npm,platform,sourceSha,treeSha';
  const prepared='arch,environmentSha,image,lockSha,node,npm,platform,preparedLockSha,preparedTreeSha256,preparedVersion,sourceSha,treeSha';
  if(keys!==legacy&&keys!==prepared)throw Error('Unknown or missing build input');
  if(keys===prepared&&(!matches(HASH,m.inputs.preparedLockSha)||!matches(HASH,m.inputs.preparedTreeSha256)||!matches(VERSION,m.inputs.preparedVersion)))throw Error('Invalid prepared build input');
  for(const key of ['node','npm','platform','arch','image']) if(typeof m.inputs[key]!=='string'||!m.inputs[key]||m.inputs[key].length>200) throw Error('Missing toolchain identity');
  if(!Array.isArray(m.files)||m.files.length<1||m.files.length>30000)throw Error('Incomplete build inventory');
  const names=new Set();let bytes=0;
  for(const f of m.files){
    if(!safePath(f?.path)||names.has(f.path)||!matches(HASH,f.sha256)||!Number.isSafeInteger(f.bytes)||f.bytes<0)throw Error('Unsafe or duplicate build file');
    if(Object.keys(f).sort().join(',')!=='bytes,path,sha256')throw Error('Unknown file metadata');
    names.add(f.path);bytes+=f.bytes;
  }
  if(bytes>1000000000||!names.has('index.html')||!names.has('version.json')||!names.has('mid-build-identity.json'))throw Error('Incomplete or oversized web build');
  const identity=m.identity;
  if(!identity||Object.keys(identity).sort().join(',')!=='assetCount,assetsSha256,builtAtUtc,schema,sourceGitSha,version')throw Error('Unknown or missing build identity metadata');
  if(identity?.schema!=='mid.web-build-identity.v1'||identity.sourceGitSha!==m.inputs.sourceSha||
     !matches(VERSION,identity.version)||typeof identity.builtAtUtc!=='string'||!Number.isFinite(Date.parse(identity.builtAtUtc))||
     new Date(identity.builtAtUtc).toISOString()!==identity.builtAtUtc||identity.assetCount!==m.files.length-1)throw Error('Invalid build identity');
  if(m.inputs.preparedVersion&&identity.version!==m.inputs.preparedVersion)throw Error('Prepared build version mismatch');
  const digest=createHash('sha256');
  for(const file of [...m.files].filter(f=>f.path!=='mid-build-identity.json').sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0))digest.update(file.path+'\0'+file.sha256+'\n');
  const raw=JSON.stringify(identity,null,2)+'\n',entry=m.files.find(f=>f.path==='mid-build-identity.json');
  if(identity.assetsSha256!==digest.digest('hex')||entry.sha256!==hash(raw)||entry.bytes!==Buffer.byteLength(raw))throw Error('Build identity/inventory mismatch');
  return m;
}
export function compareBuilds(left,right) {
  validateManifest(left);validateManifest(right);
  const inputDifferences=[...new Set([...Object.keys(left.inputs),...Object.keys(right.inputs)])].filter(k=>left.inputs[k]!==right.inputs[k]);
  const a=new Map(left.files.map(f=>[f.path,f])),b=new Map(right.files.map(f=>[f.path,f]));
  const changed=[...new Set([...a.keys(),...b.keys()])].sort().filter(k=>!a.has(k)||!b.has(k)||a.get(k).sha256!==b.get(k).sha256||a.get(k).bytes!==b.get(k).bytes);
  // Keep original execution metadata and its differing bytes visible. This is
  // an additional payload comparison, never a claim of identical full artifacts.
  const payloadChanges=changed.filter(p=>p!=='mid-build-identity.json');
  // Only the recorded wall-clock build time may differ. Version, source and
  // asset identity are semantic metadata, not interchangeable timestamps.
  const identityDifferences=Object.keys(left.identity).filter(k=>k!=='builtAtUtc'&&left.identity[k]!==right.identity[k]);
  return {schema:'mid.build-parity-result.v1',releaseAuthorized:false,reuseAuthorized:false,
    equivalent:inputDifferences.length===0&&changed.length===0,
    payloadEquivalent:inputDifferences.length===0&&payloadChanges.length===0&&identityDifferences.length===0,inputDifferences,identityDifferences,changed,
    executionMetadataDiffers:changed.includes('mid-build-identity.json'),
    files:left.files.length,bytes:left.files.reduce((n,f)=>n+f.bytes,0),
    warning:'Unsigned diagnostic evidence; not an attestation, regression result or release approval.'};
}
export async function buildInventory(root) {
  const files=[];let total=0;
  async function walk(dir,prefix=''){
    const entries=await readdir(dir,{withFileTypes:true});
    for(const entry of entries.sort((a,b)=>a.name.localeCompare(b.name,'en'))){
      const relative=prefix+entry.name,full=path.join(dir,entry.name),stat=await lstat(full);
      if(!safePath(relative)||stat.isSymbolicLink())throw Error('Unsafe build path');
      if(stat.isDirectory())await walk(full,relative+'/');
      else if(stat.isFile()){
        if(stat.size>100000000||total+stat.size>1000000000||files.length>=30000)throw Error('Build inventory budget exceeded');
        const content=await readRegularFile(full,{max:100000000,expected:stat});total+=content.length;
        files.push({path:relative,bytes:content.length,sha256:hash(content)});
      }else throw Error('Unsupported build file');
    }
  }
  if(!(await lstat(root)).isDirectory()||(await lstat(root)).isSymbolicLink())throw Error('Unsafe build root');
  await walk(root);return files;
}
// Host-image rollouts must not be hidden. A qualified pinned container has
// its own actual execution-image identity, including installed OS packages.
export async function buildExecutionImage(env,{readOS=()=>readFile('/etc/os-release','utf8'),readImagePin=()=>readFile(new URL('../../ci/github/ab-system-image.json',import.meta.url),'utf8'),packages=()=>execFileSync('dpkg-query',['-W','-f=${binary:Package}=${Version}\\n'],{encoding:'utf8',timeout:10000,maxBuffer:1048576})}={}){
 if(!env.MID_BUILD_CONTAINER_IMAGE)return env.ImageVersion||'local-unqualified';
 const image=env.MID_BUILD_CONTAINER_IMAGE;
 const official=/^ubuntu@sha256:[a-f0-9]{64}$/.test(image),prepared=/^ghcr\.io\/meteomartini\/mid-ab-system@sha256:[a-f0-9]{64}$/.test(image);
 if(prepared){
  const pin=JSON.parse(await readImagePin());
  if(pin.schema!=='mid.ab-system-image.v1'||pin.image!==image||pin.qualified!==true||pin.signatureVerified!==true||pin.registryPullVerified!==true||pin.applicationBuildReused!==false||pin.releaseAuthorized!==false||pin.node!=='v22.23.5'||pin.playwright!=='1.56.1'||pin.architecture!=='linux/amd64'||!/^[a-f0-9]{40}$/.test(pin.rootSha)||!Number.isSafeInteger(pin.runId)||pin.runId<=0)throw Error('Unqualified prepared image pin');
 }
 if((!official&&!prepared)||env.GITHUB_ACTIONS!=='true'||!/^MeteoMartini\/MID\/\.github\/workflows\/build-parity-qualification\.yml@refs\//.test(env.GITHUB_WORKFLOW_REF??''))throw Error('Unqualified container image');
 const os=await readOS();if(!/^ID=ubuntu$/m.test(os)||!/^VERSION_ID="24\.04"$/m.test(os))throw Error('Unexpected container OS');
 const inventory=packages().trim().split('\n').sort().join('\n');
 if(!inventory||inventory.length>1048576)throw Error('Missing container package identity');
 return image+';dpkg='+hash(inventory);
}
async function captureBuildState(root,env) {
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
  await verifyEnvironmentFiles(root);
  const inputs={sourceSha:git('rev-parse','HEAD'),treeSha:git('rev-parse','HEAD^{tree}'),
    lockSha:hash(await readFile(path.join(root,'package-lock.json'))),
    environmentSha:environmentFingerprint(env),node:process.version,
    npm:execFileSync('npm',['--version'],{cwd:root,encoding:'utf8'}).trim(),platform:process.platform,arch:process.arch,
    image:await buildExecutionImage(env)};
  return inputs;
}
export async function captureInputs(root,env=process.env) {
  if(execFileSync('git',['status','--porcelain','--untracked-files=normal'],{cwd:root,encoding:'utf8'}).trim())throw Error('Fingerprint requires a clean committed source');
  return captureBuildState(root,env);
}
export function assertUnchangedInputs(before,after){
  const keys=['arch','environmentSha','image','lockSha','node','npm','platform','sourceSha','treeSha'];
  if(!before||!after||Object.keys(before).sort().join(',')!==keys.join(',')||Object.keys(after).sort().join(',')!==keys.join(','))throw Error('Build input inventory changed');
  const differences=keys.filter(k=>before[k]!==after[k]);
  if(differences.length)throw Error('Build inputs changed: '+differences.join(', '));
}
async function verifyEnvironmentFiles(root){
  for(const name of (await readdir(root)).filter(n=>n==='.env'||n.startsWith('.env.'))){
    const info=await lstat(path.join(root,name));
    if(!info.isFile()||info.isSymbolicLink())throw Error('Unsafe environment file');
    // Ignored .env.local files must not become invisible build inputs.
    execFileSync('git',['ls-files','--error-unmatch','--',name],{cwd:root,stdio:'pipe'});
  }
}

const targetPath='MID_RELEASE_TARGET.json';
const versionPattern=/^\d+\.\d+\.\d+\.\d+$/;
const preparedPaths=new Set([targetPath,'package.json','package-lock.json','CHANGELOG.md','public/CHANGELOG.md',
  'RELEASE_NOTES.md','MID_SOURCE_OF_TRUTH.md','MID_BUILD_CHANGELOG.md','MID_BASELINE.json','MID_IOS_STATUS.json',
  'src/version.ts','public/version.json','index.html','worker-src/00-core-observations.js','worker/metar-proxy.js',
  'worker.js','public/service-worker.js','public/sw.js','ios/App/App.xcodeproj/project.pbxproj','contracts/index.json']);
const outputPath=p=>p.startsWith('dist/')||p.startsWith('ios/App/App/public/');
// Only the Installer transports a versioned server ZIP outside its source
// snapshot. Audit output and cap-copy metadata are not web-build inputs.
const installerOutputPaths=new Set(['MID-professional-replacement.zip','artifacts/dependency-audit.json','ios/App/App/capacitor.config.json','ios/App/App/config.xml']);
export async function installerSourceInventory(root,version){
 if(!matches(VERSION,version))throw Error('Invalid Installer source version');
 if(!path.isAbsolute(root)||path.resolve(root)!==root||await realpath(root)!==root)throw Error('Unsafe Installer source root');
 const rs=await lstat(root);if(!rs.isDirectory()||rs.isSymbolicLink())throw Error('Unsafe Installer source root');
 const rows=[];let total=0,entries=0;
 async function walk(dir,prefix='',depth=0){
  if(depth>64)throw Error('Installer source depth exceeded');
  for(const entry of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name,'en'))){
   const relative=prefix+entry.name;
   if((!prefix&&['.git','node_modules','dist'].includes(entry.name))||relative==='ios/App/App/public'||installerOutputPaths.has(relative))continue;
   if(!safePath(relative)||relative.split('/').some(p=>p==='.git'||p==='node_modules')||++entries>60000)throw Error('Unsafe Installer source path');
   const full=path.join(dir,entry.name),before=await lstat(full);
   if(before.isSymbolicLink())throw Error('Installer source links forbidden');
   if(before.isDirectory()){await walk(full,relative+'/',depth+1);continue;}
   if(!before.isFile()||rows.length>=30000||before.size>100000000||total+before.size>536870912)throw Error('Installer source inventory budget exceeded');
   const f=await open(full,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
   let digest=createHash('sha256'),n=0,chunks=[];
   try{
    const first=await f.stat();if(!first.isFile()||first.dev!==before.dev||first.ino!==before.ino||first.size!==before.size)throw Error('Installer source changed before read');
    if(relative==='MID_IOS_STATUS.json'&&first.size>65536)throw Error('Oversized iOS status');
    const buffer=Buffer.alloc(65536);
    while(n<first.size){const {bytesRead}=await f.read(buffer,0,Math.min(buffer.length,first.size-n),n);if(!bytesRead)throw Error('Short Installer source read');digest.update(buffer.subarray(0,bytesRead));if(relative==='MID_IOS_STATUS.json')chunks.push(Buffer.from(buffer.subarray(0,bytesRead)));n+=bytesRead;}
    const {bytesRead}=await f.read(buffer,0,1,n),last=await f.stat();
    if(bytesRead!==0||last.size!==first.size||last.mode!==first.mode||last.mtimeMs!==first.mtimeMs||last.ctimeMs!==first.ctimeMs)throw Error('Installer source changed during read');
   }finally{await f.close();}
   total+=n;
   if(relative==='MID_IOS_STATUS.json'){
    const s=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)));
    if(!s||typeof s!=='object'||Array.isArray(s)||s.releaseVersion!==version||typeof s.updatedAt!=='string'||!Number.isFinite(Date.parse(s.updatedAt))||new Date(s.updatedAt).toISOString()!==s.updatedAt)throw Error('Invalid prepared iOS source status');
    const normalized=Buffer.from(JSON.stringify({...s,updatedAt:'<preparation-time>'}));digest=createHash('sha256').update(normalized);n=normalized.length;
   }
   rows.push({path:relative,bytes:n,sha256:digest.digest('hex'),executable:Boolean(before.mode&0o111)});
  }
 }
 await walk(root);
 if(!rows.length||!rows.some(r=>r.path==='package.json')||!rows.some(r=>r.path==='MID_IOS_STATUS.json'))throw Error('Incomplete Installer source inventory');
 return {sourceInventorySha256:hash(JSON.stringify(rows)),sourceInventoryFiles:rows.length};
}
function installerTransportIdentity(env){
 if(env.MID_RELEASE_TRANSPORT==='git-tree-v2'){
  const identity=JSON.parse(env.MID_RELEASE_IDENTITY_JSON);validateReleaseIdentity(identity);
  if(identity.transport.kind!=='git-tree-v2')throw Error('Invalid native Installer transport');
  return identity;
 }
 if(env.MID_RELEASE_TRANSPORT&&env.MID_RELEASE_TRANSPORT!=='legacy-zip-v1'||env.MID_RELEASE_IDENTITY_JSON)throw Error('Invalid Installer transport context');
 return null;
}
function verifyInstallerTransport(root,identity=null){
 if(identity){
  validateReleaseIdentity(identity);
  if(identity.transport.kind!=='git-tree-v2'||gitText(root,'rev-parse','HEAD').trim()!==identity.mergeSha||gitText(root,'rev-parse','HEAD^{tree}').trim()!==identity.mergeTreeSha)throw Error('Native Installer Git identity mismatch');
  return;
 }
 const zip=gitText(root,'ls-tree','-z','HEAD','--','MID-professional-replacement.zip');
 if(!/^100644 blob [a-f0-9]{40}\tMID-professional-replacement\.zip\x00$/.test(zip))throw Error('Missing immutable Installer transport');
}
async function captureInstallerInputs(root,env){
 verifyInstallerTransport(root,installerTransportIdentity(env));
 if(gitText(root,'diff','--cached','--name-only','HEAD','--').trim())throw Error('Unexpected Installer index mutation');
 gitText(root,'diff','--quiet','HEAD','--','.',':(exclude)dist/**',':(exclude)ios/App/App/public/**',':(exclude)MID-professional-replacement.zip',':(exclude)artifacts/dependency-audit.json');
 const unknown=gitText(root,'ls-files','--others','--exclude-standard','-z').split('\0').filter(Boolean);
 if(unknown.some(p=>!outputPath(p)&&p!=='artifacts/dependency-audit.json'))throw Error('Unexpected Installer source');
 const zip=await lstat(path.join(root,'MID-professional-replacement.zip')).catch(e=>{if(e.code==='ENOENT')return null;throw e});
 if(zip!==null)throw Error('Installer transport must be absent from source snapshot');
 const audit=await lstat(path.join(root,'artifacts/dependency-audit.json')).catch(e=>{if(e.code==='ENOENT')return null;throw e});
 if(audit&&(!audit.isFile()||audit.isSymbolicLink()))throw Error('Unsafe Installer audit output');
 return captureBuildState(root,env);
}
const gitText=(root,...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const originalJson=(root,p)=>JSON.parse(gitText(root,'show','HEAD:'+p));
const readJson=async(root,p)=>JSON.parse(await readFile(path.join(root,p),'utf8'));
export function validateReleaseTarget(target,pkg){
  if(!target||typeof target!=='object'||Object.keys(target).sort().join(',')!=='fromVersion,requireSourceOfTruth,toVersion'||
     !versionPattern.test(target.fromVersion)||!versionPattern.test(target.toVersion)||target.fromVersion===target.toVersion||
     target.fromVersion!==pkg.version||target.requireSourceOfTruth!==true||
     // Legacy pairs remain valid for bound recoveries; every other target follows the calendar rule.
     (!(target.fromVersion.startsWith('0.')&&target.toVersion.startsWith('0.'))&&!isNextMidVersion(target.fromVersion,target.toVersion)))throw Error('Unqualified release target');
  return target.toVersion;
}
// Canonical prebuild is executed from the clean original commit. Only its known
// mirrors may differ; exact post-preparation bytes are checked again after build.
// The sole normalized field is the validated iOS status timestamp (not a build input).
export async function preparedSnapshot(root,version,{allowOutput=false,installerTransport=false,installerIdentity=null}={}){
  if(installerTransport)verifyInstallerTransport(root,installerIdentity);
  const target=originalJson(root,targetPath),originalPkg=originalJson(root,'package.json');
  if(validateReleaseTarget(target,originalPkg)!==version)throw Error('Prepared target identity changed');
  const actualPkg=await readJson(root,'package.json');
  if(!isDeepStrictEqual(actualPkg,{...originalPkg,version}))throw Error('Unexpected package mutation');
  const expectedLock=originalJson(root,'package-lock.json');
  expectedLock.version=version;
  if(!expectedLock.packages?.[''])throw Error('Missing root lock identity');
  expectedLock.packages[''].version=version;
  if(!isDeepStrictEqual(await readJson(root,'package-lock.json'),expectedLock))throw Error('Unexpected lockfile mutation');
  if((await lstat(path.join(root,targetPath)).catch(e=>{if(e.code==='ENOENT')return null;throw e}))!==null)throw Error('Release target not consumed');
  if(gitText(root,'diff','--cached','--name-only','HEAD','--').trim())throw Error('Unexpected index mutation');
  const untracked=gitText(root,'ls-files','--others','--exclude-standard','-z').split('\0').filter(Boolean);
  if(untracked.some(p=>(!(allowOutput||installerTransport)||!outputPath(p))&&(!installerTransport||!installerOutputPaths.has(p))))throw Error('Unexpected untracked source');
  const changed=gitText(root,'diff','--name-only','--no-renames','-z','HEAD','--').split('\0').filter(Boolean).filter(p=>(!(allowOutput||installerTransport)||!outputPath(p))&&(!installerTransport||!installerOutputPaths.has(p))).sort();
  if(!changed.includes(targetPath)||!changed.includes('package.json')||!changed.includes('package-lock.json')||changed.some(p=>!preparedPaths.has(p)))throw Error('Unexpected prepared source path');
  const exact=[],normalized=[];
  for(const p of changed){
    if(p===targetPath){exact.push([p,'deleted']);normalized.push([p,'deleted']);continue}
    const file=path.join(root,p),stat=await lstat(file);
    const mode=gitText(root,'ls-files','-s','--',p).split(' ')[0];
    if(!stat.isFile()||stat.isSymbolicLink()||mode!==((stat.mode&0o111)?'100755':'100644'))throw Error('Unexpected prepared file type or mode');
    const bytes=await readRegularFile(file,{max:100000000,expected:stat});
    exact.push([p,hash(bytes)]);
    if(p==='MID_IOS_STATUS.json'){
      const old=originalJson(root,p),now=JSON.parse(bytes.toString('utf8'));
      if(typeof now.updatedAt!=='string'||!Number.isFinite(Date.parse(now.updatedAt))||new Date(now.updatedAt).toISOString()!==now.updatedAt||
         !isDeepStrictEqual(now,{...old,releaseVersion:version,updatedAt:now.updatedAt}))throw Error('Unexpected iOS status mutation');
      normalized.push([p,hash(JSON.stringify({...now,updatedAt:'<preparation-time>'}))]);
    }else normalized.push([p,hash(bytes)]);
  }
  return {version,exactSha256:hash(JSON.stringify(exact)),treeSha256:hash(JSON.stringify(normalized)),lockSha:hash(await readFile(path.join(root,'package-lock.json'))),...(installerTransport?await installerSourceInventory(root,version):{})};
}
export function assertPreparedSnapshot(before,after){
  if(!before||!after||!isDeepStrictEqual(before,after))throw Error('Prepared source changed during build');
}
async function prepareBuildInputs(root,env,installerTransport=false){
  const original=await (installerTransport?captureInstallerInputs(root,env):captureInputs(root,env));
  const targetFile=path.join(root,targetPath);
  const stat=await lstat(targetFile).catch(e=>{if(e.code==='ENOENT')return null;throw e});
  if(!stat)return original;
  if(!stat.isFile()||stat.isSymbolicLink())throw Error('Unsafe release target');
  const version=validateReleaseTarget(await readJson(root,targetPath),await readJson(root,'package.json'));
  // No alternative versioning algorithm: run the existing prebuild exactly.
  execFileSync('npm',['run','prebuild'],{cwd:root,env,stdio:['ignore','pipe','pipe'],timeout:120000});
  const preparation=await preparedSnapshot(root,version,{installerTransport,installerIdentity:installerTransport?installerTransportIdentity(env):null});
  const after=await captureBuildState(root,env);
  assertUnchangedInputs(original,{...after,lockSha:original.lockSha});
  return {original,preparation};
}
async function verifyBuildInputs(record,root,env,installerTransport=false){
  if(record?.original&&record?.preparation){
    const {original,preparation}=record;
    const after=await preparedSnapshot(root,preparation.version,{allowOutput:true,installerTransport,installerIdentity:installerTransport?installerTransportIdentity(env):null});
    assertPreparedSnapshot(preparation,after);
    const state=await captureBuildState(root,env);
    assertUnchangedInputs(original,{...state,lockSha:original.lockSha});
    if(state.lockSha!==preparation.lockSha)throw Error('Prepared lockfile changed');
    return {...original,preparedVersion:preparation.version,preparedLockSha:preparation.lockSha,preparedTreeSha256:preparation.treeSha256};
  }
  // Existing no-target diagnostics still require an unchanged source.
  const exclusions=installerTransport?[...installerOutputPaths].map(p=>':(exclude)'+p):[];
  if(installerTransport)verifyInstallerTransport(root,installerTransportIdentity(env));
  gitText(root,'diff','--quiet','HEAD','--','.',':(exclude)dist/**',':(exclude)ios/App/App/public/**',...exclusions);
  if(gitText(root,'ls-files','--others','--exclude-standard','-z').split('\0').filter(Boolean).some(p=>!outputPath(p)&&(!installerTransport||!installerOutputPaths.has(p))))throw Error('Unexpected untracked source');
  assertUnchangedInputs(record,await captureBuildState(root,env));
  return record;
}
// Native host/producer/signature authority is enforced by the Installer adapter;
// these shared functions only prove canonical local input equivalence.
export async function prepareInstallerBuildInputs(root,env=process.env){
 const record=await prepareBuildInputs(root,env,true);
 if(record.original&&record.preparation)return record;
 return {original:record,legacySourceInventory:await installerSourceInventory(root,(await readJson(root,'package.json')).version)};
}
export async function verifyInstallerBuildInputs(record,root,env=process.env){
 if(record?.legacySourceInventory){
  if(Object.keys(record).sort().join(',')!=='legacySourceInventory,original'||!isDeepStrictEqual(record.legacySourceInventory,await installerSourceInventory(root,(await readJson(root,'package.json')).version)))throw Error('Installer source changed during build');
  return verifyBuildInputs(record.original,root,env,true);
 }
 return verifyBuildInputs(record,root,env,true);
}
// npm run build repeats the existing canonical prebuild lifecycle. Its validated
// iOS timestamp may legitimately change. Preserve both executions' exact hashes,
// while requiring every normalized source byte/mode, prepared mirror, lockfile
// and actual runtime input to stay identical. No lifecycle hook is skipped.
export async function verifyInstallerInputsAfterCanonicalBuild(record,root,env=process.env){
 if(!record?.preparation)throw Error('Prepared Installer inputs required');
 const after=await preparedSnapshot(root,record.preparation.version,{allowOutput:true,installerTransport:true,installerIdentity:installerTransportIdentity(env)});
 assertPreparedSnapshot({...record.preparation,exactSha256:after.exactSha256},after);
 return verifyInstallerBuildInputs({...record,preparation:after},root,env);
}

async function main(){
  const [mode,...args]=process.argv.slice(2);
  if(mode==='inputs'&&args.length===1){
    await writeFile(args[0],JSON.stringify(await prepareBuildInputs(process.cwd(),process.env),null,2)+'\n',{flag:'wx'});
  }else if(mode==='inventory'&&args.length===3){
    const inputs=await verifyBuildInputs(JSON.parse(await readFile(args[0],'utf8')),process.cwd(),process.env);
    const report={schema:'mid.build-parity.v1',releaseAuthorized:false,inputs,files:await buildInventory(args[1]),
      identity:JSON.parse(await readFile(path.join(args[1],'mid-build-identity.json'),'utf8'))};
    validateManifest(report);
    const pkg=JSON.parse(await readFile('package.json','utf8'));
    const version=JSON.parse(await readFile(path.join(args[1],'version.json'),'utf8'));
    if(report.identity.version!==pkg.version||version.version!==pkg.version)throw Error('Build version mirrors disagree');
    await writeFile(args[2],JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  }else if(mode==='compare'&&args.length===2){
    const result=compareBuilds(...await Promise.all(args.map(async p=>JSON.parse(await readFile(p,'utf8')))));
    process.stdout.write(JSON.stringify(result,null,2)+'\n');if(!result.payloadEquivalent)process.exitCode=1;
  }else throw Error('Usage: build-parity.mjs inputs file | inventory inputs dist output | compare left right');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(()=>{console.error('Build parity qualification failed; no artifact reuse authorized.');process.exitCode=1;});
