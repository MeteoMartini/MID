#!/usr/bin/env node
// Executed only from the same immutable trusted checkout as the reviewguard.
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {acquireAtomicClaim,githubClaimTransport} from './cd-atomic-claim.mjs';
import {runMergeOutcome} from './mid-merge-outcome.mjs';
export async function acquireSourceMergeClaim(env=process.env){
 // Reuse protected-host, exact open PR, synthetic-tree and repeated ref fences.
 const current=await runMergeOutcome('prepare',env);
 if(typeof env.MID_MERGE_SNAPSHOT!=='string'||env.MID_MERGE_SNAPSHOT.length>8192||JSON.stringify(current)!==JSON.stringify(JSON.parse(env.MID_MERGE_SNAPSHOT)))throw Error('MID_CLAIM_SNAPSHOT_DRIFT');
 const pkg=JSON.parse(await readFile(new URL('../../package.json',import.meta.url),'utf8'));
 const {scope:s}=current;
 const scope={kind:'source-merge',pr:s.number,version:pkg.version,epochSha:s.workflowSha,baseSha:s.baseSha,headSha:s.headSha,round:0};
 const claim=await acquireAtomicClaim({scope,owner:'source-bot:'+s.botRunId+':'+s.botAttempt,...githubClaimTransport({token:env.GH_TOKEN,baseSha:s.baseSha})});
 if(!claim.acquired)throw Error('MID_SOURCE_CLAIM_'+claim.reason);
 // Re-read once more after claiming and before letting the existing PUT run.
 const after=await runMergeOutcome('prepare',env);
 if(JSON.stringify(after)!==JSON.stringify(current))throw Error('MID_CLAIM_FINAL_REF_DRIFT');
 return claim;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const c=await acquireSourceMergeClaim();console.log('MID source merge reserved: '+c.ref+'; no independent release authority.');}
 catch(error){const reason=/^MID_[A-Z_]{1,100}$/.test(error?.message??'')?error.message:'MID_SOURCE_CLAIM_UNVERIFIED';console.error('::error::'+reason+'; merge remains blocked, no claim or merge retry.');process.exitCode=1;}
}
