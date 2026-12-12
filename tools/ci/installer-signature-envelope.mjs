// Shared pure Installer signature envelope checks; no online verification or authority.
// A transport-specific caller must validate its own context, evidence, native producer
// and artifact bytes. Never construct a legacy packageSha alias for a native merge.
import {createHash} from 'node:crypto';
const REPO='MeteoMartini/MID',RID=1305110795;
export const INSTALLER_SIGNATURE_WORKFLOW=REPO+'/.github/workflows/install-mid.yml';
const SHA=/^[a-f0-9]{40}$/;
const fail=s=>{throw Error('MID_INSTALLER_REUSE_'+s)};
const pos=n=>Number.isSafeInteger(n)&&n>0;
const stamp=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z');
function eventContext(c){
 if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).sort().join(',')!=='attempt,eventSha,runId'||typeof c.eventSha!=='string'||!SHA.test(c.eventSha)||!pos(c.runId)||!pos(c.attempt)||c.attempt>20)fail('CONTEXT');
 return c;
}
// Only the already authenticated output of the pinned gh invocation is admissible.
export function inspectInstallerSignatureEnvelope(bytes,verified,identity){
 const c=eventContext(identity);
 if(!Buffer.isBuffer(bytes)||bytes.length<1||bytes.length>2097152)fail('SIGNATURE_SUBJECT');
 const v=Array.isArray(verified)&&verified.length===1?verified[0].verificationResult:null,cert=v?.signature?.certificate,s=v?.statement;
 const workflow='https://github.com/'+INSTALLER_SIGNATURE_WORKFLOW+'@refs/heads/main';
 const invocation='https://github.com/'+REPO+'/actions/runs/'+c.runId+'/attempts/'+c.attempt;
 if(cert?.sourceRepositoryURI!=='https://github.com/'+REPO||cert.sourceRepositoryIdentifier!==String(RID)||cert.sourceRepositoryDigest!==c.eventSha||cert.sourceRepositoryRef!=='refs/heads/main'||cert.issuer!=='https://token.actions.githubusercontent.com'||cert.runnerEnvironment!=='github-hosted'||cert.buildSignerURI!==workflow||cert.buildSignerDigest!==c.eventSha||cert.buildConfigURI!==workflow||cert.buildConfigDigest!==c.eventSha||cert.buildTrigger!=='workflow_dispatch'||cert.runInvocationURI!==invocation||s?._type!=='https://in-toto.io/Statement/v1'||s.predicateType!=='https://slsa.dev/provenance/v1'||!Array.isArray(s.subject)||s.subject.length!==1||s.subject[0]?.digest?.sha256!==createHash('sha256').update(bytes).digest('hex'))fail('SIGNATURE');
 if(s.predicate?.runDetails?.metadata?.invocationId!==invocation)fail('SIGNATURE_INVOCATION');
 return v;
}
// Call after the transport-specific canonical subject and freshness validation.
export function inspectInstallerSignatureTimestamps(v,{issuedAt,notAfter},now){
 if(!Number.isFinite(now)||!stamp(issuedAt)||!stamp(notAfter)||Date.parse(issuedAt)>now+60000||Date.parse(notAfter)<=now||Date.parse(notAfter)<=Date.parse(issuedAt)||Date.parse(notAfter)-Date.parse(issuedAt)>7200000)fail('EVIDENCE_FRESHNESS');
 if(!Array.isArray(v?.verifiedTimestamps)||!v.verifiedTimestamps.length||v.verifiedTimestamps.length>16)fail('SIGNATURE_TIME');
 for(const t of v.verifiedTimestamps){
  let uri;try{uri=new URL(t?.uri);}catch{fail('SIGNATURE_TIME');}
  if(typeof t?.type!=='string'||!t.type||t.type.length>100||uri.protocol!=='https:'||uri.username||uri.password||!stamp(t.timestamp))fail('SIGNATURE_TIME');
  const at=Date.parse(t.timestamp);
  if(at+1000<=Date.parse(issuedAt)||at>=Date.parse(notAfter)||at>now+60000)fail('SIGNATURE_TIME');
 }
 return true;
}
export function installerSignatureVerificationArgs(file,identity){
 const c=eventContext(identity);
 return ['attestation','verify',file,'--hostname','github.com','--repo',REPO,'--signer-workflow',INSTALLER_SIGNATURE_WORKFLOW,'--signer-digest',c.eventSha,'--source-ref','refs/heads/main','--source-digest',c.eventSha,'--deny-self-hosted-runners','--format','json'];
}
