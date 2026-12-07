// Read-only review of retry evidence. Never grants retry or release authority.
import {classifyReleaseFailure} from './release-self-heal-classify.mjs';
const sha=x=>typeof x==='string'&&x.length===40&&/^[0-9a-f]{40}$/.test(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const preflight=['Release-ZIP prüfen und immutable Snapshot vorbereiten','Release-Core, Build, Audit und iOS prüfen',...[1,2,3,4].map(n=>'Release-Core-Regression · core-'+n+'/4'),'Release-Heavy · heavy-browser-state ·','Release-Heavy · heavy-mountain-visual ·','Release-Heavy · heavy-native-map ·',...[1,2,3].map(n=>'Release-Heavy · heavy-unified-map · '+n+'/3')];
const downstream=['Vollständig geprüften Release sammeln und committen','GitHub-Pages-Artefakt parallel vorbereiten','Geprüften MID-Worker sicher automatisch veröffentlichen',...[1,2,3].map(n=>'MID auf GitHub Pages veröffentlichen · Versuch '+n),...[1,2].map(n=>'Pages-Retry abkühlen · '+n),'Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren'];
const profile=new Set([...preflight,...downstream]);
const out=(reason,classification=null)=>Object.freeze({reason,classification,eligibleForReview:reason==='PRE_DEPLOY_CANDIDATE_UNAUTHENTICATED',retryAuthorized:false,writeAuthorized:false,releaseAuthorized:false});
const stamp=x=>typeof x==='string'&&x.length===20&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(Date.parse(x)).toISOString()===x.slice(0,-1)+'.000Z';
const fingerprint=r=>JSON.stringify([r.id,r.run_attempt,r.repository?.full_name,r.head_repository?.full_name,r.path,r.event,r.head_branch,r.head_sha,r.status,r.conclusion,r.updated_at]);
export function inspectRetryEvidence({repository,expectedRunId,expectedAttempt,before,after,refsBefore,refsAfter,inventory,log}={}){
 if(typeof repository!=='string'||!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)||repository.split('/').some(x=>x==='.'||x==='..')||!positive(expectedRunId)||expectedAttempt!==1)return out('INVALID_OR_EXHAUSTED_EXPECTATION');
 if(!before||!after||fingerprint(before)!==fingerprint(after))return out('RUN_DRIFT');
 if(before.id!==expectedRunId||before.run_attempt!==expectedAttempt||before.repository?.full_name!==repository||before.head_repository?.full_name!==repository||before.path!=='.github/workflows/install-mid.yml'||before.event!=='workflow_dispatch'||before.head_branch!=='main'||before.status!=='completed'||before.conclusion!=='failure'||!sha(before.head_sha)||!stamp(before.updated_at))return out('UNEXPECTED_RUN');
 if(!refsBefore||!refsAfter||!sha(refsBefore.main)||!sha(refsBefore.stable)||refsBefore.main!==before.head_sha||refsBefore.main!==refsAfter.main||refsBefore.stable!==refsAfter.stable||refsBefore.main===refsBefore.stable)return out('REF_DRIFT_OR_ALREADY_PROMOTED');
 if(!inventory||inventory.total_count!==profile.size||!Array.isArray(inventory.jobs)||inventory.jobs.length!==profile.size)return out('INCOMPLETE_PROFILE');
 const ids=new Set(),names=new Set();
 for(const j of inventory.jobs){
  if(!j||!positive(j.id)||ids.has(j.id)||!profile.has(j.name)||names.has(j.name)||j.run_id!==expectedRunId||j.run_attempt!==expectedAttempt||j.head_sha!==before.head_sha||j.status!=='completed'||!['success','failure','skipped','cancelled'].includes(j.conclusion)||!Array.isArray(j.steps))return out('INVALID_JOB_IDENTITY');
  ids.add(j.id);names.add(j.name);
 }
 if(inventory.jobs.some(j=>j.conclusion==='cancelled'))return out('CANCELLATION_PROVENANCE_REQUIRED');
 if(inventory.jobs.some(j=>downstream.includes(j.name)&&(j.conclusion!=='skipped'||j.steps.length!==0)))return out('POSSIBLE_DOWNSTREAM_EFFECT');
 const failed=inventory.jobs.filter(j=>preflight.includes(j.name)&&j.conclusion==='failure');
 if(failed.length!==1||inventory.jobs.some(j=>preflight.includes(j.name)&&j!==failed[0]&&j.conclusion!=='success'))return out('PREFLIGHT_NOT_EXACTLY_ONE_FAILURE');
 const f=failed[0];
 if(!log||log.runId!==expectedRunId||log.attempt!==expectedAttempt||log.jobId!==f.id||log.headSha!==before.head_sha||log.retrievalSucceeded!==true||log.complete!==true||typeof log.text!=='string'||!log.text.trim()||log.text.length>8_000_000)return out('LOG_PROVENANCE_MISSING');
 const classification=classifyReleaseFailure({failedLog:log.text,jobs:inventory,attempt:expectedAttempt});
 return classification.retry?out('PRE_DEPLOY_CANDIDATE_UNAUTHENTICATED',classification.reason):out('CLASSIFIER_HOLD',classification.reason);
}
