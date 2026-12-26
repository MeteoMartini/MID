// One read-only Git projection build against an authenticated production build.
// Never publishes, signs, restores a source ZIP, reuses tests or changes refs.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {validateManifest} from '../build-parity.mjs';
import {resolveReleaseBuildInputs,releaseBuildInputs} from '../release-build-inputs.mjs';
import {productionBuildObserver} from './build-transport-shadow.mjs';
import {extractInstallerStep} from './installer-transport-shadow.mjs';
import {collectClosedPredecessor} from '../release-reservation-observation.mjs';
import {inspectInstallerJobObservation} from '../release-chain-integrity.mjs';
import {installerReadApi} from '../installer-reuse-native.mjs';
import {collectProductionReference} from './production-reference-collector.mjs';
import {productionReferenceGet} from './production-reference-native.mjs';
import {verifyInstallerReuseSignature} from '../installer-build-reuse.mjs';
import {readNativeProbeIntent,bindNativeProbe,assertProbeRunInventory} from './promotion-probe-intent.mjs';
const repo='MeteoMartini/MID',sha=/^[a-f0-9]{40}$/;
const deny={diagnosticOnly:true,releaseAuthorized:false,reuseAuthorized:false,writeAuthorized:false,testResultsReused:false,productionChainVerified:false};
const omit=(o,keys)=>Object.fromEntries(Object.entries(o).filter(([k])=>!keys.includes(k)));

export function productionBuildEnvironment(env,home,mergeSha){
 assert.match(mergeSha,sha);assert.ok(home.startsWith('/'));
 assert.ok(typeof env.PATH==='string'&&env.PATH.length>0);
 const allowed=new Set(releaseBuildInputs.map(k=>'VITE_'+k));
 assert.ok(Object.keys(env).filter(k=>k.startsWith('VITE_')).every(k=>allowed.has(k)));
 const publicInputs=resolveReleaseBuildInputs(env);
 for(const v of Object.values(publicInputs))assert.ok(typeof v==='string'&&!/[\r\n\0]/.test(v));
 const result={PATH:env.PATH,HOME:home,GITHUB_ACTIONS:'true',GITHUB_SHA:mergeSha,
  GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_COUNT:'0',GIT_TERMINAL_PROMPT:'0',...publicInputs};
 for(const k of ['LANG','TZ','NODE_ENV','ImageVersion'])if(env[k]!==undefined)result[k]=env[k];
 assert.match(result.ImageVersion??'',/^[A-Za-z0-9._-]{1,100}$/);
 return result;
}

// Compare the actual host image in the authenticated reference, not a mutable runner label.
// An early mismatch cannot establish any new payload or prepared-source parity.
export function preflightProductionRunnerImage(reference,env){
 const manifest=validateManifest(reference.manifest);
 const image=env.ImageVersion;
 assert.ok(typeof image==='string'&&/^[A-Za-z0-9._-]{1,100}$/.test(image)&&image!=='local-unqualified');
 assert.ok(!env.MID_BUILD_CONTAINER_IMAGE);
 const expected=manifest.inputs.image;
 assert.ok(/^[A-Za-z0-9._-]{1,100}$/.test(expected)&&expected!=='local-unqualified');
 return Object.freeze({...deny,schema:'mid.production-git-build-precheck.v1',
  state:image===expected?'RUNNER_IMAGE_MATCHED':'HOLD_PRODUCTION_PARITY',
  referenceImage:expected,runnerImage:image,buildExecuted:false,
  inputDifferences:image===expected?[]:['image']});
}

export function compareProductionGitBuild(reference,direct,{mergeSha,mergeTreeSha}){
 assert.match(mergeSha,sha);assert.match(mergeTreeSha,sha);
 const a=validateManifest(reference.manifest),b=validateManifest(direct.manifest);
 assert.notEqual(a.inputs.sourceSha,mergeSha);assert.equal(b.inputs.sourceSha,mergeSha);
 assert.equal(b.inputs.treeSha,mergeTreeSha);assert.equal(a.identity.version,b.identity.version);
 assert.deepEqual(reference.sourceInventory,{
  sourceInventorySha256:direct.prepared.sourceInventorySha256,
  sourceInventoryFiles:direct.prepared.sourceInventoryFiles});
 const prepared=['preparedVersion','preparedLockSha','preparedTreeSha256','lockSha'];
 for(const key of prepared)assert.equal(a.inputs[key],b.inputs[key],'production source '+key);
 // A different runner image or public configuration is a real difference.
 // Preserve it as HOLD; never mask, replace or recalibrate fingerprints here.
 const differences=Object.keys(omit(a.inputs,['sourceSha','treeSha',...prepared])).filter(k=>a.inputs[k]!==b.inputs[k]);
 const payload=m=>m.files.filter(f=>f.path!=='mid-build-identity.json').sort((x,y)=>x.path<y.path?-1:x.path>y.path?1:0);
 const left=payload(a),right=payload(b);
 const leftMap=new Map(left.map(f=>[f.path,f])),rightMap=new Map(right.map(f=>[f.path,f]));
 const changed=[...new Set([...leftMap.keys(),...rightMap.keys()])].filter(p=>JSON.stringify(leftMap.get(p))!==JSON.stringify(rightMap.get(p)));
 const identityDifferences=Object.keys(omit(a.identity,['sourceGitSha','builtAtUtc'])).filter(k=>a.identity[k]!==b.identity[k]);
 return {...deny,schema:'mid.production-git-build.v1',
  state:differences.length||changed.length||identityDifferences.length?'HOLD_PRODUCTION_PARITY':'PRODUCTION_GIT_PAYLOAD_PARITY_OBSERVED',
  inputDifferences:differences,changedPayloadPaths:changed,identityDifferences,
  preparedParity:true,payloadParity:changed.length===0&&identityDifferences.length===0,
  productionProfileMatched:differences.length===0,fullArtifactParity:false,sourceIdentityDiffers:true,
  packageSha:a.inputs.sourceSha,mergeSha,mergeTreeSha,version:b.identity.version,
  files:left.length,bytes:left.reduce((n,f)=>n+f.bytes,0),assetsSha256:b.identity.assetsSha256};
}

export function runProductionGitBuild({reference,mergeSha,mergeTreeSha,environment=process.env,invoke=execFileSync}){
 assert.equal(process.version,'v22.23.5');assert.equal(process.platform,'linux');assert.equal(process.arch,'x64');
 assert.match(mergeSha,sha);assert.match(mergeTreeSha,sha);
 const work=mkdtempSync(join(tmpdir(),'mid-production-git-build-'));
 try{
  const home=join(work,'home');mkdirSync(home);
  const env=productionBuildEnvironment(environment,home,mergeSha);
  // The download/build child processes never inherit the controller token.
  const run=(cmd,args,cwd=work,timeout=60000)=>{
   try{return invoke(cmd,args,{cwd,env,timeout,maxBuffer:8388608,stdio:['ignore','pipe','pipe']}).toString('utf8');}
   catch{throw Error('MID_PRODUCTION_GIT_BUILD_'+cmd.toUpperCase().replace(/[^A-Z0-9]/g,'_')+'_FAILED');}
  };
  const git=join(work,'git'),direct=join(work,'projection'),root=join(work,'build');
  run('git',['init','--quiet',git]);
  run('git',['-c','credential.helper=','fetch','--no-tags','--depth=1','https://github.com/'+repo+'.git',mergeSha],git,120000);
  assert.equal(run('git',['rev-parse',mergeSha+'^{tree}'],git).trim(),mergeTreeSha);
  mkdirSync(direct);
  const helper=dirname(fileURLToPath(import.meta.url));
  const materialize='import sys,json;sys.path.insert(0,sys.argv[1]);from git_tree_source import materialize;print(json.dumps(materialize(sys.argv[2],sys.argv[3],sys.argv[4])))';
  const projection=JSON.parse(run('python3',['-B','-c',materialize,helper,git,mergeSha,direct]));
  assert.equal(projection.sourceCommitSha,mergeSha);assert.equal(projection.sourceTreeSha,mergeTreeSha);
  run('git',['-c','core.hooksPath=/dev/null','worktree','add','--detach','--no-checkout',root,mergeSha],git);
  run('git',['reset','--mixed',mergeSha],root);
  run('rsync',['-a','--exclude=.git',direct+'/',root+'/']);
  const workflow=run('git',['show',mergeSha+':.github/workflows/install-mid.yml'],git);
  const start=workflow.indexOf('\n  verify_core:'),end=workflow.indexOf('\n  attest_installer_build:',start);
  assert.ok(start>=0&&end>start);const core=workflow.slice(start,end);
  const steps=['Lockfile und npm-Registry prüfen','Abhängigkeiten reproduzierbar installieren','Produktionsbuild und Worker-Syntax verifizieren'].map(n=>extractInstallerStep(core,n));
  invoke('node',['tools/ci/release-build-inputs.mjs'],{cwd:root,env:{...env,GITHUB_ENV:join(work,'public-inputs.env')},timeout:30000,maxBuffer:1048576,stdio:['ignore','pipe','pipe']});
  run('bash',['-c',steps[0]],root);
  run('bash',['-c',steps[1]],root,180000);
  const receipt=join(work,'preparation.json'),observe=productionBuildObserver(reference.manifest.identity.version);
  run('node',['--input-type=module','-e',observe,'prepare','direct',receipt],root,120000);
  run('bash',['-c',steps[2]],root,480000);
  const directBuild=JSON.parse(run('node',['--input-type=module','-e',observe,'finish','direct',receipt],root,120000));
  return {...compareProductionGitBuild(reference,directBuild,{mergeSha,mergeTreeSha}),projection};
 }finally{rmSync(work,{recursive:true,force:true});}
}

async function main(){
 const e=process.env,{intent,version}=readNativeProbeIntent(e);
 assert.equal(intent.build,true);
 const head=e.GITHUB_SHA,get=async p=>productionReferenceGet(p);
 const request=await bindNativeProbe(intent,e,get);
 const before=await collectClosedPredecessor({baseSha:head,version,get,inspectInstaller:inspectInstallerJobObservation});
 assert.equal(before.state,'PREDECESSOR_CATALOG_CLOSURE_OBSERVED');
 // Q3f is specifically the original legacy-to-direct comparison, not native-v2 acceptance.
 assert.ok(!before.releaseIdentity&&typeof before.packageSha==='string','Q3f requires a genuine legacy predecessor');
 if(intent.automatic){
  assert.equal(request.trigger.installerRunId,before.installerRunId);
  assert.equal(request.trigger.installerAttempt,before.installerAttempt);
  assert.equal(request.trigger.packageSha,before.packageSha);
 }
 const context={repo,repoId:1305110795,runId:before.installerRunId,attempt:before.installerAttempt,packageSha:before.packageSha};
 const reference=await collectProductionReference({context,api:{get,download:installerReadApi().download}});
 const commit=await get('git/commits/'+context.packageSha);assert.equal(commit.sha,context.packageSha);assert.equal(commit.parents.length,1);
 const mergeSha=commit.parents[0].sha;assert.match(mergeSha,sha);
 if(intent.automatic)assert.equal(mergeSha,request.mergeSha);
 const merge=await get('git/commits/'+mergeSha);assert.equal(merge.sha,mergeSha);assert.match(merge.tree.sha,sha);
 const preflight=preflightProductionRunnerImage(reference.evidence,e);
 const result=preflight.state==='RUNNER_IMAGE_MATCHED'?runProductionGitBuild({reference:reference.evidence,mergeSha,mergeTreeSha:merge.tree.sha}):null;
 verifyInstallerReuseSignature(reference.bytes,reference.verified,context,Date.now());
 const after=await collectClosedPredecessor({baseSha:head,version,get,inspectInstaller:inspectInstallerJobObservation});assert.deepEqual(after,before);
 if(intent.automatic)assertProbeRunInventory(await get('actions/runs?head_sha='+head+'&per_page=100'),e);
 if(!result){
  console.log('MID_PRODUCTION_GIT_PREFLIGHT '+JSON.stringify({...preflight,context,stableSha:head,signatureVerified:true,referencePayloadBytesVerified:true,producerReobserved:true}));
  throw Error('MID_PRODUCTION_GIT_BUILD_IMAGE_MISMATCH');
 }
 console.log('MID_PRODUCTION_GIT_BUILD '+JSON.stringify({...result,context,stableSha:head,signatureVerified:true,payloadBytesVerified:true,producerReobserved:true}));
 assert.equal(result.state,'PRODUCTION_GIT_PAYLOAD_PARITY_OBSERVED');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(e=>{console.error(/^MID_(?:PRODUCTION_GIT_BUILD|INSTALLER_REUSE)_[A-Z0-9_]+$/.test(e?.message??'')?e.message:'MID_PRODUCTION_GIT_BUILD_UNVERIFIED');process.exitCode=1;});
