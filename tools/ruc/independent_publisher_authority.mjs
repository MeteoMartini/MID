// Independent reusable-workflow authority, initially a dormant verification
// primitive. Caller must pin the signer commit in promoted policy and bind the
// receipt to the separately verified original publication run; no self-signing.
const REPOSITORY='MeteoMartini/MID-Data';
const schema='mid.data.publisher-authority.v1';
const fields=['schema','publisherSha','treeSha','profileSha256','pr','headSha','ownerCommentId','ciRunId','ciRunAttempt','runId','runAttempt','oidcToken'].sort().join(',');
const hex=(v,n)=>typeof v==='string'&&v.length===n&&/^[a-f0-9]+$/.test(v);
const pos=v=>Number.isSafeInteger(v)&&v>0;
const epoch=v=>pos(v)?v*1000:NaN;
const decode=v=>Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-v.length%4)%4)),c=>c.charCodeAt(0));
export async function independentPublisherAuthorityAudience(r){
 const bytes=new TextEncoder().encode(JSON.stringify([r.publisherSha,r.treeSha,r.profileSha256,r.pr,r.headSha,r.ownerCommentId,r.ciRunId,r.ciRunAttempt,r.runId,r.runAttempt]));
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 return 'mid-data-publisher-authority:v1:'+hash;
}
export async function verifyIndependentPublisherAuthority(receipt,jwks,{signerSha,publisherSha,runId,runAttempt,publicationIssuedAt,now=Date.now()}={}){
 try{
  if(!hex(signerSha,40)||!hex(publisherSha,40)||!pos(runId)||!pos(runAttempt)||!Number.isFinite(now)||!Number.isFinite(publicationIssuedAt)||
    !receipt||typeof receipt!=='object'||Array.isArray(receipt)||Object.keys(receipt).sort().join(',')!==fields||receipt.schema!==schema||
    receipt.publisherSha!==publisherSha||receipt.runId!==runId||receipt.runAttempt!==runAttempt||
    ![receipt.treeSha,receipt.headSha].every(v=>hex(v,40))||!hex(receipt.profileSha256,64)||![receipt.pr,receipt.ownerCommentId,receipt.ciRunId,receipt.ciRunAttempt].every(pos)||
    typeof receipt.oidcToken!=='string'||receipt.oidcToken.length>8000)return null;
  const parts=receipt.oidcToken.split('.');
  if(parts.length!==3||parts.some(p=>!p||p.length>7000||!/^[A-Za-z0-9_-]+$/.test(p)))return null;
  const h=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(parts[0]))),c=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(parts[1])));
  if(!h||typeof h!=='object'||Array.isArray(h)||!c||typeof c!=='object'||Array.isArray(c)||h.alg!=='RS256'||typeof h.kid!=='string'||!h.kid||h.kid.length>128||
    c.iss!=='https://token.actions.githubusercontent.com'||c.aud!==await independentPublisherAuthorityAudience(receipt)||
    c.repository!==REPOSITORY||String(c.repository_id)!=='1495237160'||c.ref!=='refs/heads/main'||c.workflow_ref!==REPOSITORY+'/.github/workflows/publish.yml@refs/heads/main'||
    c.sha!==publisherSha||c.workflow_sha!==publisherSha||c.event_name!=='workflow_dispatch'||String(c.run_id)!==String(runId)||String(c.run_attempt)!==String(runAttempt)||
    c.job_workflow_sha!==signerSha||c.job_workflow_ref!=='MeteoMartini/MID/.github/workflows/mid-data-publisher-authority.yml@'+signerSha)return null;
  const iat=epoch(c.iat),exp=epoch(c.exp),nbf=c.nbf==null?iat:epoch(c.nbf);
  if(![iat,exp,nbf].every(Number.isFinite)||iat>now+60000||now-iat>14400000||exp<iat||exp-iat>900000||nbf>iat+60000||nbf>now+60000||
     iat>publicationIssuedAt+60000||publicationIssuedAt-iat>3600000||publicationIssuedAt>now+60000||now-publicationIssuedAt>14400000)return null;
  const keys=(Array.isArray(jwks?.keys)?jwks.keys:[]).filter(k=>k.kid===h.kid&&k.kty==='RSA'&&k.alg==='RS256'&&k.use==='sig'&&typeof k.n==='string'&&typeof k.e==='string');
  if(keys.length!==1)return null;
  const key=await crypto.subtle.importKey('jwk',keys[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))return null;
  return {publisherSha,treeSha:receipt.treeSha,profileSha256:receipt.profileSha256,signerSha,runId,runAttempt,ownerCommentId:receipt.ownerCommentId};
 }catch{return null}
}
