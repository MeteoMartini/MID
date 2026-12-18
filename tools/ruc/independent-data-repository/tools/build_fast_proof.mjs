import {readFile,writeFile} from 'node:fs/promises';
import {webcrypto,createHash} from 'node:crypto';
import {independentFastAudience,verifyIndependentFastOidcProof} from '../.mid/tools/ruc/independent_fast_oidc.mjs';
// Target layout places the exact promoted MID checkout in .mid/.

const env=process.env;
if(env.GITHUB_REPOSITORY!=='MeteoMartini/MID-Data'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_EVENT_NAME!=='workflow_dispatch'||!/^[a-f0-9]{40}$/.test(env.GITHUB_SHA??'')||!/^[a-f0-9]{40}$/.test(env.MID_DECODER_SHA??''))throw Error('Independent Fast signer host');
const proof=JSON.parse(await readFile('fast-admission.json','utf8'));
const nativeBytes=await readFile('site/fast/paged-shadow.json');
if(createHash('sha256').update(nativeBytes).digest('hex')!==proof.fastManifestSha256)throw Error('Independent Fast admitted manifest mismatch');
const payload={schema:'mid.ruc.fast-oidc-proof.v2',manifestSha256:proof.fastManifestSha256,run:proof.run,publisherSha:env.GITHUB_SHA,decoderSha:env.MID_DECODER_SHA,runId:Number(env.GITHUB_RUN_ID),runAttempt:Number(env.GITHUB_RUN_ATTEMPT)};
const target=new URL(env.ACTIONS_ID_TOKEN_REQUEST_URL);
if(target.protocol!=='https:'||!target.hostname.endsWith('.actions.githubusercontent.com')||target.username||target.password)throw Error('Independent Fast issuer endpoint');
target.searchParams.set('audience',independentFastAudience(payload.manifestSha256,payload.decoderSha));
const get=async(url,headers)=>{const r=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Independent issuer HTTP '+r.status);return r.json()};
payload.oidcToken=(await get(target,{Authorization:'Bearer '+env.ACTIONS_ID_TOKEN_REQUEST_TOKEN})).value;
const jwks=await get('https://token.actions.githubusercontent.com/.well-known/jwks',{Accept:'application/json'});
if(!await verifyIndependentFastOidcProof(payload,jwks,{publisherSha:env.GITHUB_SHA}))throw Error('Independent issuer signature rejected');
await writeFile('site/fast/publisher-proof.v3.json',JSON.stringify(payload)+'\n',{flag:'wx'});
const native=JSON.parse(nativeBytes);
await writeFile('admission.json',JSON.stringify({schema:'mid.independent-fast-admission.v1',publisherSha:payload.publisherSha,decoderSha:payload.decoderSha,runId:payload.runId,runAttempt:payload.runAttempt,run:payload.run,manifestSha256:payload.manifestSha256,sourceGribSha256:native.sourceGribSha256,sourceNativeBytes:native.sourceNativeBytes,issuerSignatureVerified:true,publicationVerified:false})+'\n');
