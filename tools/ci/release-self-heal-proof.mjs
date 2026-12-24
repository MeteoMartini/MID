#!/usr/bin/env node
// One complete Installer rerun when the failure cannot come from the released source.
// Pure evaluation of collected JSON: no API access, no writes, no release authority.
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const REPO='MeteoMartini/MID',REPO_ID=1305110795,GATE_WORKFLOW=358449552;
export const DEPLOYMENT_JOBS=Object.freeze(['Vollständig geprüften Release sammeln und committen','Geprüften MID-Worker sicher automatisch veröffentlichen','GitHub-Pages-Artefakt parallel vorbereiten','MID auf GitHub Pages veröffentlichen · Versuch 1','Pages-Retry abkühlen · 1','MID auf GitHub Pages veröffentlichen · Versuch 2','Pages-Retry abkühlen · 2','MID auf GitHub Pages veröffentlichen · Versuch 3','Erfolgreichen Pages-/Worker-Release finalisieren','SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren']);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x),own=r=>r?.id===REPO_ID&&r.full_name===REPO;
const hold=reason=>Object.freeze({retry:false,reason});

/** The Source gate ran the same mandatory tests on the identical Git tree and passed. A later
 * failure before any deployment is therefore not proven to be a source defect. It is decided
 * by building, signing and testing everything once more; a second failure always holds.
 * Partial reruns are useless here: signed evidence is bound to one attempt. */
export function assessProvenSourceRerun({runId,mainSha,stableSha,run,jobs,mainCommit,pulls,headCommit,gates}={}){
 if(!sha(mainSha)||!sha(stableSha)||mainSha===stableSha)return hold('proof-refs-unqualified');
 if(run?.id!==runId||run.run_attempt!==1||run.path!=='.github/workflows/install-mid.yml'||run.event!=='workflow_dispatch'||run.head_branch!=='main'||run.head_sha!==mainSha||run.status!=='completed'||run.conclusion!=='failure'||!own(run.repository)||!own(run.head_repository))return hold('proof-installer-unqualified');
 const list=jobs?.jobs;
 if(!Array.isArray(list)||!list.length||list.length!==jobs.total_count||list.length>99||new Set(list.map(j=>j?.id)).size!==list.length||new Set(list.map(j=>j?.name)).size!==list.length||
    list.some(j=>j?.run_id!==runId||j.run_attempt!==1||j.head_sha!==mainSha||j.status!=='completed'||!['success','failure','skipped'].includes(j.conclusion)||!Array.isArray(j.steps)))return hold('proof-jobs-unqualified');
 if(!list.some(j=>j.conclusion==='failure'))return hold('proof-no-failed-job');
 if(DEPLOYMENT_JOBS.some(name=>{const j=list.find(j=>j.name===name);return j?.conclusion!=='skipped'||j.steps.length!==0;}))return hold('proof-deployment-started');
 // A recovery merge sits on an unreleased Main and keeps its own personal approval.
 if(mainCommit?.sha!==mainSha||!sha(mainCommit.tree?.sha)||mainCommit.parents?.length!==1||mainCommit.parents[0]?.sha!==stableSha)return hold('proof-merge-unqualified');
 const merged=Array.isArray(pulls)?pulls.filter(p=>p?.merge_commit_sha===mainSha):[],pr=merged[0];
 if(merged.length!==1||!pr.merged_at||pr.base?.ref!=='main'||!own(pr.base.repo)||!own(pr.head?.repo)||!sha(pr.head.sha))return hold('proof-pull-request-unqualified');
 if(headCommit?.sha!==pr.head.sha||headCommit.tree?.sha!==mainCommit.tree.sha)return hold('proof-tree-differs');
 const runs=gates?.workflow_runs;
 if(!Array.isArray(runs)||runs.length!==gates.total_count||runs.some(g=>!Number.isSafeInteger(g?.id)||g.workflow_id!==GATE_WORKFLOW||g.path!=='.github/workflows/chatgpt-pr-gate.yml'||g.event!=='pull_request'||g.head_sha!==pr.head.sha||!own(g.repository)||!own(g.head_repository)))return hold('proof-source-gate-unqualified');
 // Skipped draft runs say nothing. The newest run that did test this head must be green.
 const tested=runs.filter(g=>g.conclusion!=='skipped').sort((a,b)=>b.id-a.id)[0];
 if(tested?.status!=='completed'||tested.conclusion!=='success')return hold('proof-source-gate-not-green');
 return Object.freeze({retry:true,reason:'proven-source-full-rerun',scope:'full'});
}

async function main(){
 let result;
 try{
  const dir=process.argv[2],read=async name=>JSON.parse(await readFile(join(dir,name+'.json'),'utf8'));
  const [context,run,jobs,mainCommit,pulls,headCommit,gates]=await Promise.all(['context','run','jobs','main-commit','pulls','head-commit','gates'].map(read));
  result=assessProvenSourceRerun({...context,run,jobs,mainCommit,pulls,headCommit,gates});
 }catch{result=hold('proof-evidence-unavailable')}
 process.stdout.write('retry='+result.retry+'\nreason='+result.reason+'\n'+(result.scope?'scope='+result.scope+'\n':''));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
