import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {verifyIndependentFastOidcProof} from './independent_fast_oidc.mjs';
import {readPagedFastPointShadow} from './ruc_fast_paged_point_shadow.mjs';
const BASE='https://www.midwx.app/ruc/';
const JWKS='https://token.actions.githubusercontent.com/.well-known/jwks';
const hash=b=>createHash('sha256').update(b).digest('hex');

export async function verifyIndependentInstallerFast({authority,fetchImpl=fetch,readPoint=readPagedFastPointShadow,now=Date.now()}={}){
 if(authority?.repository!=='MeteoMartini/MID-Data'||authority.activationQualified!==true||!/^[a-f0-9]{40}$/.test(authority.publisherSha??''))throw Error('Independent Fast Installer authority');
 const unavailable=reason=>({schema:'mid.independent-fast-installer-admission.v1',publisherSha:authority.publisherSha,fastAvailable:false,reason,issuerVerified:false,nativePointVerified:false,appDataBytes:0});
 async function get(url,limit,proxy=true){
  const r=await fetchImpl(url,{credentials:'omit',redirect:'error',headers:{Accept:'*/*','Cache-Control':'no-cache','Accept-Encoding':'identity'},signal:AbortSignal.timeout(15000)});
  if(proxy&&r.headers.get('x-mid-ruc-data-plane')!=='independent-v1')throw Error('Independent Fast proxy not qualified');
  if(r.status===404&&url===BASE+'fast/publisher-proof.v3.json')return null;
  if(!r.ok)throw Error('Independent Fast transport HTTP '+r.status);
  if(Number(r.headers.get('content-length'))>limit)throw Error('Independent Fast response limit');
  const reader=r.body?.getReader();if(!reader)throw Error('Independent Fast empty response');
  const chunks=[];let n=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>limit)throw Error('Independent Fast response limit');chunks.push(Buffer.from(value))}}finally{await reader.cancel().catch(()=>{})}
  return Buffer.concat(chunks);
 }
 const proofBytes=await get(BASE+'fast/publisher-proof.v3.json',16000);
 if(proofBytes===null)return unavailable('not-published');
 const proof=JSON.parse(proofBytes);
 const runEpoch=typeof proof.run==='string'&&/^20\d\d-\d\d-\d\dT\d\d:00$/.test(proof.run)?Date.parse(proof.run+'Z'):NaN;
 // This reports unavailability, never admits an expired signature or dataset.
 // Established Fast expiry must not re-couple unrelated app publication to data.
 if(Number.isFinite(runEpoch)&&new Date(runEpoch).toISOString().slice(0,16)===proof.run&&now-runEpoch>14400000)return unavailable('expired');
 const jwks=JSON.parse(await get(JWKS,256000,false));
 const trust=await verifyIndependentFastOidcProof(proof,jwks,{publisherSha:authority.publisherSha,previousFast:authority.previousFast,publisherProfiles:authority.publisherProfiles,publisherAuthoritySignerSha:authority.publisherAuthoritySignerSha,now});
 if(!trust)throw Error('Independent Fast issuer rejected');
 const manifest=await get(BASE+'snapshots/fast-'+trust.sha+'.json',3000000);
 if(hash(manifest)!==trust.sha||JSON.parse(manifest).run!==trust.run)throw Error('Independent Fast immutable manifest mismatch');
 const sample=await readPoint(manifest,trust.sha,key=>{
  if(!/^fast\/pages\/20\d{6}T\d{4}\/(?:lookup|deterministic|rapid-5m|rapid-15m)\/\d{4}(?:\.gzip)?\.bin$/.test(key))throw Error('Independent Fast part path');
  return get(BASE+key,1000000);
 },294442);
 if(!sample.available||sample.epsAvailable!==false||sample.hours.length!==7||sample.rapid5Minutes.length!==73||sample.rapid15Minutes.length!==25||sample.modelRunUtc.slice(0,16)!==trust.run)throw Error('Independent Fast native record admission');
 return{schema:'mid.independent-fast-installer-admission.v1',publisherSha:trust.publisherSha,targetPublisherSha:authority.publisherSha,...(trust.publisherProfileSha256?{publisherProfileSha256:trust.publisherProfileSha256}:{}),...(trust.publisherAuthority?{publisherAuthority:trust.publisherAuthority}:{}),decoderSha:trust.decoderSha,run:trust.run,runId:trust.runId,runAttempt:proof.runAttempt,manifestSha256:trust.sha,fastAvailable:true,issuerVerified:true,nativePointVerified:true,appDataBytes:0};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const authority=JSON.parse(await readFile('contracts/ruc-data-publisher.json','utf8'));
 console.log(JSON.stringify(await verifyIndependentInstallerFast({authority})));
}
