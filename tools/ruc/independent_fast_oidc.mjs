// Separate trust zone: reviewed MID-Data publisher, never a generic repository allowlist.
export function independentFastAudience(manifestSha,decoderSha){
 if(!/^[a-f0-9]{64}$/.test(manifestSha)||!/^[a-f0-9]{40}$/.test(decoderSha))throw Error('Independent Fast audience identity');
 return 'mid-ruc-fast-manifest:v2:'+manifestSha+':'+decoderSha;
}
export async function verifyIndependentFastOidcProof(proof,jwks,{publisherSha,previousFast,now=Date.now()}={}){
 // One explicitly reviewed original may survive the publisher handover for
 // its existing model window. It still needs its original GitHub signature.
 const originalFields=['publisherSha','decoderSha','manifestSha256','run','runId','runAttempt'];
 const retained=previousFast&&typeof previousFast==='object'&&!Array.isArray(previousFast)&&
  Object.keys(previousFast).sort().join(',')===originalFields.slice().sort().join(',')&&
  previousFast.publisherSha!==publisherSha&&
  originalFields.every(key=>previousFast[key]===proof?.[key]);
 const expectedPublisher=proof?.publisherSha===publisherSha?publisherSha:retained?previousFast.publisherSha:null;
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
    claims.event_name!=='workflow_dispatch')return null;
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
 return {sha:proof.manifestSha256,run:proof.run,publisherSha:expectedPublisher,decoderSha:proof.decoderSha,runId:proof.runId};
}
