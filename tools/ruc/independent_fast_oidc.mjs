// Git object evidence binds the signed caller SHA to an exact reviewed
// publisher profile. Only the physically isolated observer tree and a regular
// root README may vary. Every other root entry (including all workflow files,
// production tools, configuration and policy) is pinned transitively.
const MID_DATA_PROFILE_SCOPE='mid.data.publisher-profile.v1';
function dataGitHex(bytes){return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')}
function dataGitDecode(value,limit){
 if(typeof value!=='string'||value.length>Math.ceil(limit/3)*4||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value))throw Error('Publisher Git encoding');
 const binary=atob(value),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
 if(bytes.length<1||bytes.length>limit||btoa(binary)!==value)throw Error('Publisher Git size/encoding');
 return bytes;
}
async function dataGitObjectSha(type,bytes){
 const head=new TextEncoder().encode(type+' '+bytes.length+'\0'),all=new Uint8Array(head.length+bytes.length);
 all.set(head);all.set(bytes,head.length);
 return dataGitHex(new Uint8Array(await crypto.subtle.digest('SHA-1',all)));
}
function dataGitRootEntries(bytes){
 const rows=[],names=new Set(),decoder=new TextDecoder('utf-8',{fatal:true});
 for(let i=0;i<bytes.length;){
  const space=bytes.indexOf(32,i),nul=bytes.indexOf(0,space+1);
  if(space<=i||nul<=space+1||nul+21>bytes.length)throw Error('Publisher Git tree entry');
  const mode=decoder.decode(bytes.slice(i,space)),name=decoder.decode(bytes.slice(space+1,nul)),oid=dataGitHex(bytes.slice(nul+1,nul+21));
  if(!['40000','100644','100755','120000','160000'].includes(mode)||!/^[A-Za-z0-9._-]{1,128}$/.test(name)||['.','..'].includes(name)||names.has(name)||/^0+$/.test(oid))throw Error('Publisher Git tree identity');
  names.add(name);rows.push([mode,name,oid]);i=nul+21;
  if(rows.length>128)throw Error('Publisher Git tree budget');
 }
 // The reviewed production repository always contains these directories.
 for(const path of ['.github','tools'])if(!rows.some(r=>r[0]==='40000'&&r[1]===path))throw Error('Publisher Git tree incomplete');
 return rows;
}
export async function independentPublisherProfile(rootBytes){
 const rows=dataGitRootEntries(rootBytes);
 const kept=rows.filter(([mode,name])=>{
  if(name==='observer'){if(mode!=='40000')throw Error('Publisher observer namespace type');return false}
  if(name==='README.md'){if(mode!=='100644')throw Error('Publisher README type');return false}
  return true;
 }).sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0);
 return dataGitHex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([MID_DATA_PROFILE_SCOPE,kept])))));
}
export async function verifyIndependentPublisherProfile(evidence,callerSha,allowed){
 try{
  if(!/^[a-f0-9]{40}$/.test(callerSha??'')||!Array.isArray(allowed)||allowed.length<1||allowed.length>4||
     new Set(allowed).size!==allowed.length||allowed.some(v=>typeof v!=="string"||!(/^[a-f0-9]{64}$/.test(v)))||
     !evidence||typeof evidence!=='object'||Array.isArray(evidence)||Object.keys(evidence).sort().join(',')!=='commit,root,schema'||evidence.schema!==MID_DATA_PROFILE_SCOPE)return null;
  const commit=dataGitDecode(evidence.commit,8192),root=dataGitDecode(evidence.root,8192);
  if(await dataGitObjectSha('commit',commit)!==callerSha)return null;
  const line=new TextDecoder('utf-8',{fatal:true}).decode(commit.slice(0,46));
  const match=/^tree ([a-f0-9]{40})\n$/.exec(line);
  if(!match||await dataGitObjectSha('tree',root)!==match[1])return null;
  const profile=await independentPublisherProfile(root);
  return allowed.includes(profile)?profile:null;
 }catch{return null}
}

// Separate trust zone: reviewed MID-Data publisher, never a generic repository allowlist.
export function independentFastAudience(manifestSha,decoderSha){
 if(!/^[a-f0-9]{64}$/.test(manifestSha)||!/^[a-f0-9]{40}$/.test(decoderSha))throw Error('Independent Fast audience identity');
 return 'mid-ruc-fast-manifest:v2:'+manifestSha+':'+decoderSha;
}
export async function verifyIndependentFastOidcProof(proof,jwks,{publisherSha,previousFast,publisherProfiles,now=Date.now()}={}){
 // One explicitly reviewed original may survive the publisher handover for
 // its existing model window. It still needs its original GitHub signature.
 const originalFields=['publisherSha','decoderSha','manifestSha256','run','runId','runAttempt'];
 const retained=previousFast&&typeof previousFast==='object'&&!Array.isArray(previousFast)&&
  Object.keys(previousFast).sort().join(',')===originalFields.slice().sort().join(',')&&
  previousFast.publisherSha!==publisherSha&&
  originalFields.every(key=>previousFast[key]===proof?.[key]);
 const legacyPublisher=proof?.publisherSha===publisherSha?publisherSha:retained?previousFast.publisherSha:null;
 const profiled=!legacyPublisher&&proof?.publisherProfile!==undefined&&Array.isArray(publisherProfiles);
 const expectedPublisher=legacyPublisher||(profiled?proof.publisherSha:null);
 if(!/^[a-f0-9]{40}$/.test(publisherSha??'')||proof?.schema!=='mid.ruc.fast-oidc-proof.v2'||
    !/^[a-f0-9]{40}$/.test(expectedPublisher??'')||!/^[a-f0-9]{40}$/.test(proof.decoderSha??'')||
    !/^[a-f0-9]{64}$/.test(proof.manifestSha256??'')||!/^20\d\d-\d\d-\d\dT\d\d:00$/.test(proof.run??'')||
    !Number.isSafeInteger(proof.runId)||proof.runId<1||!Number.isSafeInteger(proof.runAttempt)||proof.runAttempt<1||
    typeof proof.oidcToken!=='string'||proof.oidcToken.length>12000||!Number.isFinite(now))return null;
 const run=Date.parse(proof.run+'Z');
 if(!Number.isFinite(run)||new Date(run).toISOString().slice(0,16)!==proof.run||now<run-300000||now-run>14400000)return null;
 const parts=proof.oidcToken.split('.');if(parts.length!==3||parts.some(p=>!p||p.length>10000||!/^[A-Za-z0-9_-]+$/.test(p)))return null;
 const decode=p=>Uint8Array.from(atob(p.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-p.length%4)%4)),c=>c.charCodeAt(0));
 let header,claims;try{header=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(parts[0])));claims=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(parts[1])))}catch{return null}
 // Published signed evidence remains valid for the native four-hour model window;
 // exp bounds issuance duration, not a later bearer-token use.
 if(!header||typeof header!=='object'||Array.isArray(header)||!claims||typeof claims!=='object'||Array.isArray(claims))return null;
 if(header.alg!=='RS256'||typeof header.kid!=='string'||!header.kid||header.kid.length>128||
    claims.iss!=='https://token.actions.githubusercontent.com'||claims.aud!==independentFastAudience(proof.manifestSha256,proof.decoderSha)||
    claims.repository!=='MeteoMartini/MID-Data'||String(claims.repository_id)!=='1495237160'||
    claims.ref!=='refs/heads/main'||claims.workflow_ref!=='MeteoMartini/MID-Data/.github/workflows/publish.yml@refs/heads/main'||
    claims.sha!==expectedPublisher||String(claims.run_id)!==String(proof.runId)||String(claims.run_attempt)!==String(proof.runAttempt)||
    claims.event_name!=='workflow_dispatch'||(profiled&&(claims.workflow_sha!==expectedPublisher||
      claims.environment!=='github-pages')))return null;
 const epoch=x=>Number.isSafeInteger(x)&&x>0?x*1000:NaN;
 const iat=epoch(claims.iat),exp=epoch(claims.exp),nbf=claims.nbf==null?iat:epoch(claims.nbf);
 if(![iat,exp,nbf].every(Number.isFinite)||iat>now+60000||now-iat>14400000||exp<iat||exp-iat>900000||nbf>iat+60000||nbf>now+60000||iat<run-300000)return null;
 const keys=Array.isArray(jwks?.keys)?jwks.keys:[];
 const matched=keys.filter(k=>k.kid===header.kid&&k.kty==='RSA'&&k.alg==='RS256'&&k.use==='sig'&&typeof k.n==='string'&&typeof k.e==='string');
 if(matched.length!==1)return null;
 try{
  const key=await crypto.subtle.importKey('jwk',matched[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))return null;
 }catch{return null}
 let publisherProfileSha256;
 if(profiled){
  publisherProfileSha256=await verifyIndependentPublisherProfile(proof.publisherProfile,expectedPublisher,publisherProfiles);
  if(!publisherProfileSha256)return null;
 }
 return {sha:proof.manifestSha256,run:proof.run,publisherSha:expectedPublisher,decoderSha:proof.decoderSha,runId:proof.runId,
  ...(publisherProfileSha256?{publisherProfileSha256}:{})};
}
