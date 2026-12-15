// Pinned reusable signer policy; no writes and no signing here.
// The workflow's direct GitHub OIDC bootstrap selects the immutable policy
// checkout. This helper independently rechecks the owner-approved Data tree.
import {inspectPublisherAuthority} from './publisher_authority_policy.mjs';
import {writeFile} from 'node:fs/promises';
const e=process.env,repo='MeteoMartini/MID-Data',ref='refs/heads/main';
if(e.GITHUB_REPOSITORY!==repo||e.GITHUB_REPOSITORY_ID!=='1495237160'||e.GITHUB_REF!==ref||
 e.GITHUB_REF_PROTECTED!=='true'||e.GITHUB_EVENT_NAME!=='workflow_dispatch'||
 e.GITHUB_WORKFLOW_REF!==repo+'/.github/workflows/mid-d2-data-approval.yml@'+ref||
 e.GITHUB_WORKFLOW_SHA!==e.GITHUB_SHA||e.EXPECTED_PUBLISHER_SHA!==e.GITHUB_SHA)throw Error('Independent D2 caller mismatch');
const get=async path=>{
 const url=new URL(path,'https://api.github.com');
 if(url.origin!=='https://api.github.com'||!url.pathname.startsWith('/repos/'+repo+'/'))throw Error('D2 unknown policy path');
 const response=await fetch(url,{headers:{Authorization:'Bearer '+e.GH_TOKEN,Accept:'application/vnd.github+json',
  'X-GitHub-Api-Version':'2022-11-28','User-Agent':'MID-d2-authority-v1'},redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('D2 Data authority API HTTP '+response.status);
 return response.json();
};
const result=await inspectPublisherAuthority({get,sha:e.GITHUB_SHA,runId:Number(e.GITHUB_RUN_ID),runAttempt:Number(e.GITHUB_RUN_ATTEMPT)});
await writeFile('d2-data-publisher-context.json',JSON.stringify(result)+'\n');
