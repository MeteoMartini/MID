import {constants,openSync,fstatSync,ftruncateSync,closeSync} from 'node:fs';
// Actual installer source preparation for the typed Git transport. No authorization
// is inferred from this materialization: the publisher and original installer gates
// independently retain claim, signature, consumer, deployment and promotion duties.
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync,lstatSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,dirname,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {validateReleaseIdentity} from './git-native-shadow/release-identity-v2.mjs';
const REPO='MeteoMartini/MID',SHA=/^[a-f0-9]{40}$/;
const fail=s=>{throw Error('MID_NATIVE_INSTALLER_SOURCE_'+s);};
export function nativeInstallerIdentity(env,event,job='prepare_release'){
 if(env.GITHUB_ACTIONS!=='true'||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!=='1305110795'||env.GITHUB_EVENT_NAME!=='workflow_dispatch'||!['prepare_release','install_build'].includes(job)||env.GITHUB_JOB!==job||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_REF_PROTECTED!=='true'||env.GITHUB_WORKFLOW_REF!==REPO+'/.github/workflows/install-mid.yml@refs/heads/main'||!SHA.test(env.GITHUB_SHA??'')||env.GITHUB_WORKFLOW_SHA!==env.GITHUB_SHA||env.MID_RELEASE_TRANSPORT!=='git-tree-v2'||env.GITHUB_ACTOR!=='mid-release-bot-meteomartini[bot]')fail('HOST');
 const inputs=event?.inputs;
 if(event.repository?.id!==1305110795||event.repository?.full_name!==REPO||inputs?.source_transport!=='git-tree-v2'||inputs.expected_package_sha||inputs.expected_event_sha!==env.GITHUB_SHA||inputs.release_identity!==env.MID_RELEASE_IDENTITY_JSON||typeof inputs.release_identity!=='string'||Buffer.byteLength(inputs.release_identity)>16384)fail('INPUT');
 let identity;try{identity=JSON.parse(inputs.release_identity);validateReleaseIdentity(identity);}catch{fail('IDENTITY');}
 if(identity.transport.kind!=='git-tree-v2'||identity.transport.eventSha!==env.GITHUB_SHA||identity.mergeSha!==env.GITHUB_SHA)fail('EVENT');
 return identity;
}
export function materializeNativeInstallerSource({identity,root,target,invoke=execFileSync}){
 validateReleaseIdentity(identity);if(identity.transport.kind!=='git-tree-v2')fail('TRANSPORT');
 if(!isAbsolute(root)||!isAbsolute(target)||resolve(root)!==root||resolve(target)!==target||realpathSync(root)!==root||realpathSync(target)!==target||target===root||target.startsWith(root+'/')||lstatSync(target).isSymbolicLink()||!lstatSync(target).isDirectory()||readdirSync(target).length)fail('STAGING');
 const git=(...args)=>invoke('git',['--no-replace-objects','-C',root,...args],{encoding:'utf8',timeout:30000,maxBuffer:1048576,stdio:['ignore','pipe','pipe']}).trim();
 if(git('rev-parse','HEAD')!==identity.mergeSha||git('cat-file','-t',identity.mergeSha)!=='commit'||git('rev-parse',identity.mergeSha+'^{tree}')!==identity.mergeTreeSha)fail('CHECKOUT');
 const parents=git('cat-file','-p',identity.mergeSha).split('\n\n')[0].split('\n').filter(l=>l.startsWith('parent ')).map(l=>l.slice(7));
 if(parents.length!==1||parents[0]!==identity.baseSha)fail('MERGE_PARENT');
 const helper=resolve(dirname(fileURLToPath(import.meta.url)),'git-native-shadow');
 const program='import json,sys;sys.path.insert(0,sys.argv[1]);from git_tree_source import materialize;print(json.dumps(materialize(sys.argv[2],sys.argv[3],sys.argv[4])))';
 const result=JSON.parse(invoke('python3',['-I','-B','-c',program,helper,root,identity.mergeSha,target],{encoding:'utf8',timeout:120000,maxBuffer:1048576,stdio:['ignore','pipe','pipe']}));
 if(result.schema!=='mid.release-source-identity.v2'||result.transport!=='git-tree-v2'||result.sourceCommitSha!==identity.mergeSha||result.sourceTreeSha!==identity.mergeTreeSha||result.projection!==identity.transport.projection||result.sourcePaths!==identity.transport.sourcePaths||result.sourceInventorySha256!==identity.transport.sourceInventorySha256||!Number.isSafeInteger(result.materializedBytes)||result.materializedBytes<1)fail('PROJECTION');
 return Object.freeze({schema:'mid.native-installer-source.v1',transport:'git-tree-v2',eventSha:identity.mergeSha,mergeTreeSha:identity.mergeTreeSha,sourceInventorySha256:result.sourceInventorySha256,sourcePaths:result.sourcePaths,materializedBytes:result.materializedBytes,releaseAuthorized:false,reuseAuthorized:false});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const env=process.env;if(!isAbsolute(env.GITHUB_EVENT_PATH??''))fail('EVENT_PATH');
  const raw=readFileSync(env.GITHUB_EVENT_PATH,'utf8');if(Buffer.byteLength(raw)>4194304)fail('EVENT_SIZE');
  const persist=process.argv[2]==='persist';
  const identity=nativeInstallerIdentity(env,JSON.parse(raw),persist?'install_build':'prepare_release');
  if(persist){
   if(JSON.parse(readFileSync('package.json','utf8')).version!==identity.version)fail('VERSION');
   mkdirSync('.mid',{recursive:true});if(lstatSync('.mid').isSymbolicLink()||!lstatSync('.mid').isDirectory())fail('METADATA_PATH');
   const path='.mid/release-identity.json';try{if(lstatSync(path).isSymbolicLink())fail('METADATA_PATH');}catch(e){if(e.code!=='ENOENT')throw e;}
   const fd=openSync(path,constants.O_WRONLY|constants.O_CREAT|constants.O_NOFOLLOW|constants.O_NONBLOCK,0o644);
   try{const stat=fstatSync(fd);if(!stat.isFile()||stat.nlink!==1)fail('METADATA_PATH');ftruncateSync(fd,0);writeFileSync(fd,JSON.stringify(identity,null,2)+'\n');}finally{closeSync(fd)}
   console.log('MID_NATIVE_INSTALLER_IDENTITY_PERSISTED');
  }else console.log(JSON.stringify(materializeNativeInstallerSource({identity,root:process.cwd(),target:'/tmp/mid-new'})));
 }catch(error){console.error(/^MID_NATIVE_INSTALLER_SOURCE_[A-Z_]+$/.test(error?.message??'')?error.message:'MID_NATIVE_INSTALLER_SOURCE_UNVERIFIED');process.exitCode=1;}
}
