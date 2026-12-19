#!/usr/bin/env node
// Qualification only: verify a bounded real artifact on an independent runner.
// A diagnostic match is neither a trusted attestation nor reuse/release authority.
import {createHash} from 'node:crypto';
import {constants} from 'node:fs';
import {lstat,open,opendir,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const TRANSFER_MAX_BYTES=32*1024*1024;
export const TRANSFER_MAX_FILES=4096;
const MANIFEST_MAX_BYTES=8*1024*1024, RECEIPT_MAX_BYTES=8192;
const REPO='MeteoMartini/MID', REPO_ID='1305110795';
const WORKFLOW=REPO+'/.github/workflows/build-parity-qualification.yml@';
const SHA=/^[a-f0-9]{40}$/, HASH=/^[a-f0-9]{64}$/, ID=/^[1-9][0-9]{0,19}$/;
const fail=reason=>{throw Error('Build transfer observation rejected: '+reason)};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const canonical=record=>Buffer.from(JSON.stringify(record,null,2)+'\n');
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const matches=(pattern,value)=>typeof value==='string'&&pattern.test(value);

export function transferContext(env,job){
  if(!['independent_build','compare'].includes(job)||env.GITHUB_ACTIONS!=='true'||
     env.GITHUB_JOB!==job||env.GITHUB_REPOSITORY!==REPO||env.GITHUB_REPOSITORY_ID!==REPO_ID||
     !matches(ID,env.GITHUB_RUN_ID)||!matches(ID,env.GITHUB_RUN_ATTEMPT)||
     !matches(SHA,env.GITHUB_SHA)||!matches(SHA,env.GITHUB_WORKFLOW_SHA)||
     !['pull_request','workflow_dispatch'].includes(env.GITHUB_EVENT_NAME)||
     typeof env.GITHUB_REF!=='string'||env.GITHUB_REF.length>1024||
     (env.GITHUB_EVENT_NAME==='pull_request'?!/^refs\/pull\/[1-9][0-9]*\/merge$/.test(env.GITHUB_REF):
       !/^refs\/heads\/[A-Za-z0-9._/-]+$/.test(env.GITHUB_REF))||
     env.GITHUB_WORKFLOW_REF!==WORKFLOW+env.GITHUB_REF)fail('unexpected runner/workflow context');
  return Object.freeze({repo:REPO,repoId:REPO_ID,runId:env.GITHUB_RUN_ID,runAttempt:env.GITHUB_RUN_ATTEMPT,
    sourceSha:env.GITHUB_SHA,workflowSha:env.GITHUB_WORKFLOW_SHA,workflowRef:env.GITHUB_WORKFLOW_REF,
    event:env.GITHUB_EVENT_NAME,producerJob:'independent_build'});
}
function safeTransferPath(p){
  return typeof p==='string'&&p.length>0&&p.length<1024&&!/[\\<>:"|?*\x00-\x1f\x7f]/.test(p)&&
    p.split('/').length<=16&&p.split('/').every(part=>part.length>0&&!part.startsWith('.')&&!/[ .]$/.test(part))&&
    !/(?:^|\/)(?:credentials|secrets)(?:\.[^/]+)?$|(?:\.pem|\.key|\.p12|\.pfx)$|(?:^|\/)id_(?:rsa|ed25519)$/i.test(p);
}
export function transferFiles(manifest){
  if(!object(manifest)||manifest.schema!=='mid.build-parity.v1'||manifest.releaseAuthorized!==false||
     !Array.isArray(manifest.files)||manifest.files.length<1||manifest.files.length>TRANSFER_MAX_FILES)
    fail('missing or oversized manifest inventory');
  const files=new Map(), directories=new Set();let bytes=0;
  for(const entry of manifest.files){
    if(!object(entry)||Object.keys(entry).sort().join(',')!=='bytes,path,sha256'||
       !safeTransferPath(entry.path)||files.has(entry.path)||!matches(HASH,entry.sha256)||
       !Number.isSafeInteger(entry.bytes)||entry.bytes<0||entry.bytes>TRANSFER_MAX_BYTES-bytes)
      fail('unsafe or oversized transfer inventory');
    files.set(entry.path,entry);bytes+=entry.bytes;
    const parts=entry.path.split('/');parts.pop();
    for(let i=1;i<=parts.length;i++){directories.add(parts.slice(0,i).join('/'));if(directories.size>TRANSFER_MAX_FILES)fail('oversized directory inventory')}
  }
  for(const dir of directories)if(files.has(dir))fail('file/directory collision');
  return {files,directories,bytes};
}
function parseManifest(raw){
  if(!Buffer.isBuffer(raw)||raw.length<1||raw.length>MANIFEST_MAX_BYTES)fail('manifest byte limit');
  try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))}catch{fail('invalid manifest JSON')}
}
export function makeTransferObservation(raw,context,copy){
  if(!['a','b'].includes(copy))fail('unexpected build copy');
  const manifest=parseManifest(raw);transferFiles(manifest);
  if(!object(context)||Object.keys(context).sort().join(',')!=='event,producerJob,repo,repoId,runAttempt,runId,sourceSha,workflowRef,workflowSha'||
     context.producerJob!=='independent_build'||context.repo!==REPO||context.repoId!==REPO_ID||
     !matches(ID,context.runId)||!matches(ID,context.runAttempt)||!matches(SHA,context.sourceSha)||
     !matches(SHA,context.workflowSha)||!['pull_request','workflow_dispatch'].includes(context.event)||
     typeof context.workflowRef!=='string'||!context.workflowRef.startsWith(WORKFLOW+'refs/')||
     manifest.inputs?.sourceSha!==context.sourceSha)fail('manifest source is not the exact runner source');
  return {schema:'mid.build-transfer-observation.v1',...context,copy,
    manifestSha256:hash(raw),artifactName:copy==='a'?`mid-build-payload-${context.runId}-${context.runAttempt}-a`:null,
    reuseAuthorized:false,releaseAuthorized:false};
}
export function checkTransferObservation(raw,receipt,context,copy){
  const expected=makeTransferObservation(raw,context,copy);
  if(!Buffer.isBuffer(receipt)||receipt.length>RECEIPT_MAX_BYTES||!receipt.equals(canonical(expected)))
    fail('foreign, modified or noncanonical observation');
  return expected;
}
async function checkFile(full,entry){
  // Refuse symlinks and special files before opening; read at most manifest bytes+1.
  const before=await lstat(full);
  if(!before.isFile()||before.isSymbolicLink()||before.size!==entry.bytes)fail('file type/size mismatch: '+entry.path);
  const handle=await open(full,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  try{
    const initial=await handle.stat();
    if(!initial.isFile()||initial.size!==entry.bytes||initial.ino!==before.ino||initial.dev!==before.dev)
      fail('file changed before verification: '+entry.path);
    const digest=createHash('sha256'),buf=Buffer.allocUnsafe(65536);let pos=0;
    while(pos<entry.bytes){
      const {bytesRead}=await handle.read(buf,0,Math.min(buf.length,entry.bytes-pos),pos);
      if(bytesRead<1)fail('short artifact read: '+entry.path);
      digest.update(buf.subarray(0,bytesRead));pos+=bytesRead;
    }
    const {bytesRead:extra}=await handle.read(buf,0,1,pos);
    const after=await handle.stat();
    if(extra!==0||after.size!==initial.size||after.mtimeMs!==initial.mtimeMs||after.ctimeMs!==initial.ctimeMs||
       digest.digest('hex')!==entry.sha256)fail('artifact bytes mismatch: '+entry.path);
  }finally{await handle.close()}
}
export async function verifyArtifactDirectory(root,manifest){
  const {files,directories,bytes}=transferFiles(manifest),seen=new Set();
  const stat=await lstat(root);if(!stat.isDirectory()||stat.isSymbolicLink())fail('unsafe artifact root');
  // Enumerate only expected directories; no recursive walk of foreign trees.
  const pending=[''];let entries=0;
  while(pending.length){
    const prefix=pending.pop(),dir=prefix?path.join(root,prefix):root;
    const ds=await lstat(dir);if(!ds.isDirectory()||ds.isSymbolicLink())fail('unsafe artifact directory');
    for await(const item of await opendir(dir)){
      if(++entries>files.size+directories.size)fail('unexpected artifact entries');
      const rel=prefix?prefix+'/'+item.name:item.name,full=path.join(root,rel);
      if(!safeTransferPath(rel))fail('unsafe artifact entry');
      if(item.isDirectory()&&directories.has(rel)){pending.push(rel);continue}
      if(!item.isFile()||!files.has(rel)||seen.has(rel))fail('unexpected artifact path/type: '+rel);
      await checkFile(full,files.get(rel));seen.add(rel);
    }
  }
  if(seen.size!==files.size)fail('missing artifact files');
  return {files:seen.size,bytes};
}
export async function observeArtifactTransfer({rawA,receiptA,rawB,receiptB,root,context}){
  const a=checkTransferObservation(rawA,receiptA,context,'a'),b=checkTransferObservation(rawB,receiptB,context,'b');
  const actual=await verifyArtifactDirectory(root,parseManifest(rawA));
  return {schema:'mid.build-transfer-result.v1',runId:context.runId,runAttempt:context.runAttempt,
    sourceSha:context.sourceSha,workflowSha:context.workflowSha,workflowRef:context.workflowRef,
    artifactName:a.artifactName,producerManifestSha256:a.manifestSha256,independentManifestSha256:b.manifestSha256,
    files:actual.files,bytes:actual.bytes,exactTransferredBytes:true,
    signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false,
    warning:'Same-run diagnostic transfer only; independent payload parity and protected attestation remain separate.'};
}
async function readBounded(file,max){
  const stat=await lstat(file);if(!stat.isFile()||stat.isSymbolicLink()||stat.size<1||stat.size>max)fail('unsafe observation file');
  const h=await open(file,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  try{
    const s=await h.stat();if(!s.isFile()||s.size!==stat.size||s.ino!==stat.ino||s.dev!==stat.dev)fail('observation file changed');
    const result=Buffer.alloc(s.size);let pos=0;
    while(pos<result.length){const {bytesRead}=await h.read(result,pos,result.length-pos,pos);if(!bytesRead)fail('short observation read');pos+=bytesRead}
    const extra=Buffer.alloc(1);if((await h.read(extra,0,1,pos)).bytesRead)fail('oversized observation read');
    const after=await h.stat();if(after.mtimeMs!==s.mtimeMs||after.ctimeMs!==s.ctimeMs)fail('observation changed during read');
    return result;
  }finally{await h.close()}
}
async function main(){
  const [mode,...args]=process.argv.slice(2),producer=mode==='seal';
  if(!(producer&&args.length===4||mode==='verify'&&args.length===6))fail('invalid CLI arguments');
  const context=transferContext(process.env,producer?'independent_build':'compare');
  if(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()!==context.sourceSha)fail('checkout/source mismatch');
  const {validateManifest}=await import('./build-parity.mjs');
  const readManifest=async f=>{const raw=await readBounded(f,MANIFEST_MAX_BYTES);validateManifest(parseManifest(raw));return raw};
  if(producer){
    const [copy,file,root,out]=args,raw=await readManifest(file),observation=makeTransferObservation(raw,context,copy);
    await verifyArtifactDirectory(root,parseManifest(raw));
    await writeFile(out,canonical(observation),{flag:'wx',mode:0o600});
  }else{
    const [fileA,obsA,fileB,obsB,root,out]=args;
    const rawA=await readManifest(fileA),rawB=await readManifest(fileB);
    const result=await observeArtifactTransfer({rawA,rawB,receiptA:await readBounded(obsA,RECEIPT_MAX_BYTES),
      receiptB:await readBounded(obsB,RECEIPT_MAX_BYTES),root,context});
    await writeFile(out,canonical(result),{flag:'wx',mode:0o600});
    console.log(JSON.stringify(result));
  }
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))
  main().catch(error=>{console.error(error?.message||'Build transfer qualification failed');process.exitCode=1});
