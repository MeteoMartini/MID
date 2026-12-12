// A private stage is never a release authorization. Its consumer must still
// independently verify the signed source, reobserve the producer, check
// compatibility/freshness, and verify bytes at activation and afterwards.
import {lstat,mkdtemp,realpath,rm} from 'node:fs/promises';
import path from 'node:path';
import {verifyInstallerPayloadArchive} from './installer-reuse-transport.mjs';
const fail=s=>{throw Error('MID_INSTALLER_REUSE_'+s)};
export async function withVerifiedInstallerPayload(raw,manifest,privateRoot,operation){
 if(typeof operation!=='function'||typeof privateRoot!=='string'||!path.isAbsolute(privateRoot)||path.resolve(privateRoot)!==privateRoot)fail('PAYLOAD_STAGE');
 const root=await lstat(privateRoot);
 if(!root.isDirectory()||root.isSymbolicLink()||(root.mode&0o077)!==0||await realpath(privateRoot)!==privateRoot)fail('PAYLOAD_STAGE');
 let staging;
 try{staging=await mkdtemp(path.join(privateRoot,'payload-'));}catch{fail('PAYLOAD_DIRECTORY_UNVERIFIED');}
 try{
  // The original verifier checks every archive member before writing any file.
  // Stage before compatibility so even a full-build fallback authenticates the payload.
  await verifyInstallerPayloadArchive(raw,manifest,{staging});
  return await operation(staging);
 }finally{await rm(staging,{recursive:true,force:true});}
}
