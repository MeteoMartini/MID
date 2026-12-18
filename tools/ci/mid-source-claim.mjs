#!/usr/bin/env node
// Executed only from the same immutable trusted checkout as the reviewguard.
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {acquireAtomicClaim,githubClaimTransport} from './cd-atomic-claim.mjs';
import {runMergeOutcome} from './mid-merge-outcome.mjs';
import {runPremergeABAdmission} from './premerge-ab-admission.mjs';
// Testable ordering around the real single reservation; this helper does not
// choose a transport, authorize a host, or retry any operation.
export async function admitAndReserveSourceMerge({current,admit,prepare,reserve,trace=()=>{}}){
 trace('AB_ADMISSION_START');
 const admission=await admit(current);
 trace('AB_ADMISSION_PASS');
 trace('PRECLAIM_FENCE_START');
 const beforeClaim=await prepare();
 if(JSON.stringify(beforeClaim)!==JSON.stringify(current))throw Error('MID_CLAIM_ADMISSION_REF_DRIFT');
 trace('PRECLAIM_FENCE_PASS');
 trace('CLAIM_RESERVATION_START');
 const claim=await reserve();
 if(!claim.acquired)throw Error('MID_SOURCE_CLAIM_'+claim.reason);
 trace('CLAIM_RESERVATION_PASS');
 trace('POSTCLAIM_FENCE_START');
 const after=await prepare();
 if(JSON.stringify(after)!==JSON.stringify(current))throw Error('MID_CLAIM_FINAL_REF_DRIFT');
 trace('POSTCLAIM_FENCE_PASS');
 return {claim,admission};
}
export async function acquireSourceMergeClaim(env=process.env,trace=()=>{}){
 // Reuse protected-host, exact open PR, synthetic-tree and repeated ref fences.
 trace('INITIAL_FENCE_START');
 const current=await runMergeOutcome('prepare',env);
 if(typeof env.MID_MERGE_SNAPSHOT!=='string'||env.MID_MERGE_SNAPSHOT.length>8192||JSON.stringify(current)!==JSON.stringify(JSON.parse(env.MID_MERGE_SNAPSHOT)))throw Error('MID_CLAIM_SNAPSHOT_DRIFT');
 trace('INITIAL_FENCE_PASS');
 const pkg=JSON.parse(await readFile(new URL('../../package.json',import.meta.url),'utf8'));
 const {scope:s}=current;
 const scope={kind:'source-merge',pr:s.number,version:pkg.version,epochSha:s.workflowSha,baseSha:s.baseSha,headSha:s.headSha,round:0};
 // Full native A/B admission precedes the FIRST create-only reservation. An
 // unfinished or invalid run cannot consume a merge claim or reach the PUT.
 const {claim,admission}=await admitAndReserveSourceMerge({current,
  trace,
  admit:()=>runPremergeABAdmission(current,env,trace),
  prepare:()=>runMergeOutcome('prepare',env),
  reserve:()=>acquireAtomicClaim({scope,owner:'source-bot:'+s.botRunId+':'+s.botAttempt,...githubClaimTransport({token:env.GH_TOKEN,baseSha:s.baseSha})})
 });
 console.log('MID premerge A/B admission: '+JSON.stringify({schema:admission.schema,sourceSha:s.headSha,sourceTree:current.treeSha,applicable:admission.applicable,runId:admission.runId??null,attempt:admission.attempt??null,releaseAuthorized:false,reuseAuthorized:false}));
 return claim;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const c=await acquireSourceMergeClaim(process.env,stage=>console.log('MID_SOURCE_CLAIM_STAGE '+stage));console.log('MID source merge reserved: '+c.ref+'; no independent release authority.');}
 catch(error){const reason=/^MID_[A-Z_]{1,100}$/.test(error?.message??'')?error.message:'MID_SOURCE_CLAIM_UNVERIFIED';console.error('::error::'+reason+'; merge remains blocked, no claim or merge retry.');process.exitCode=1;}
}
