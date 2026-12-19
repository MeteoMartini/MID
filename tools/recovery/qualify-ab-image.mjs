// Run only after gh attestation verify succeeds with explicit signer/source digests.
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const env=process.env,root=env.RUNNER_TEMP;
try{
 const receiptPath=path.join(root,'mid-ab-system-image.json');
 const r=JSON.parse(await readFile(receiptPath)),proof=JSON.parse(await readFile(path.join(root,'mid-ab-system-attestation.json')));
 if(r.schema!=='mid.ab-system-image.v1'||r.image!==env.MID_AB_IMAGE||r.rootSha!==env.GITHUB_SHA||r.runId!==Number(env.GITHUB_RUN_ID)||r.enginesQualified!==true||r.qualified!==false||!Array.isArray(proof)||!proof.length||!proof.some(p=>p.verificationResult?.statement?.subject?.some(s=>s.name==='ghcr.io/meteomartini/mid-ab-system'&&s.digest?.sha256===r.image.split('@sha256:')[1])))throw Error('Mismatched proof');
 const auth=await mkdtemp(path.join(root,'mid-ab-pull-'));
 try{
  const docker=(args,options={})=>execFileSync('docker',args,{encoding:'utf8',timeout:120000,maxBuffer:2*1024*1024,env:{...env,DOCKER_CONFIG:auth},...options});
  docker(['login','ghcr.io','--username',env.GITHUB_ACTOR,'--password-stdin'],{input:env.GH_TOKEN+'\n',stdio:['pipe','ignore','pipe']});
  // Pull the actual registry digest, rather than a mutable local tag.
  docker(['pull','--platform','linux/amd64',r.image],{stdio:['ignore','inherit','inherit']});
  if(docker(['run','--rm',r.image,'node','--version']).trim()!==r.node)throw Error('Registry runtime mismatch');
 }finally{await rm(auth,{recursive:true,force:true})}
 r.qualified=true;r.signatureVerified=true;r.registryPullVerified=true;r.consumerAuthentication='ephemeral-github-packages-read';
 await writeFile(receiptPath,JSON.stringify(r,null,2)+'\n',{mode:0o600});
 console.log('Digest, protected-root signature and fresh registry pull verified; no release authorization.');
}catch{console.error('MID_AB_IMAGE_SIGNATURE_OR_PULL_UNVERIFIED');process.exitCode=1;}
