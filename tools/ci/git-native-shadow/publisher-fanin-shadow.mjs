// Read-only preparation for the existing protected publisher; no network, claim or dispatch adapter.
// Host must supply native event and exact readbacks and the unchanged promoted original selectors.
export function planPublisherWakeup({wake,liveRun,inventory,pr,main,stable,synthetic,workflowSha,files,inspectABTriggerFiles,selectABRun}={}) {
  const repository='MeteoMartini/MID',repositoryId=1305110795;
  const source={id:358449552,path:'.github/workflows/chatgpt-pr-gate.yml'};
  const ab={id:401926482,path:'.github/workflows/build-parity-qualification.yml'};
  const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
  const pos=x=>Number.isSafeInteger(x)&&x>0;
  const own=x=>x?.id===repositoryId&&x.full_name===repository;
  const out=(state,extra={})=>Object.freeze({schema:'mid.publisher-fanin-shadow.v1',state,...extra,diagnosticOnly:true,mergeAuthorized:false,claimAuthorized:false,writeAuthorized:false,releaseAuthorized:false,replayAuthorized:false,reuseAuthorized:false,signatureVerified:false});
  const ready=x=>x?.status==='completed'&&x.conclusion==='success';
  const waiting=x=>['queued','in_progress','pending','requested','waiting','startup'].includes(x?.status)&&x.conclusion===null;
  try {
    if(typeof inspectABTriggerFiles!=='function'||typeof selectABRun!=='function'||!sha(workflowSha))return out('HOLD_INPUT');
    const head=pr?.head?.sha,branch=pr?.head?.ref,base=pr?.base?.sha;
    if(!pos(pr?.number)||!pos(pr?.id)||pr.state!=='open'||pr.merged!==false||!sha(head)||head===base||base!==workflowSha||!own(pr.head?.repo)||!own(pr.base?.repo)||pr.base.ref!=='main'||typeof branch!=='string'||!/^(chatgpt|codex|claude)\/[^/]+(?:\/[^/]+)*$/.test(branch))return out('HOLD_PR');
    if(pr.draft!==false)return out(pr.draft===true?'HOLD_DRAFT':'HOLD_PR');
    if(main?.name!=='main'||stable?.name!=='mid-stable'||main.protected!==true||stable.protected!==true||main.commit?.sha!==base||stable.commit?.sha!==base)return out('HOLD_REFS');
    if(!sha(pr.merge_commit_sha)||synthetic?.sha!==pr.merge_commit_sha||!sha(synthetic.tree?.sha)||JSON.stringify(synthetic.parents?.map(p=>p.sha))!==JSON.stringify([base,head]))return out('HOLD_SYNTHETIC');
    const rows=inventory?.workflow_runs;
    if(!pos(inventory?.total_count)||inventory.total_count>=100||!Array.isArray(rows)||rows.length!==inventory.total_count||rows.some(r=>!pos(r?.id)||r.head_sha!==head||!pos(r.workflow_id)||typeof r.path!=='string')||new Set(rows.map(r=>r.id)).size!==rows.length)return out('HOLD_INVENTORY');
    const related=(r,s)=>r?.workflow_id===s.id||r?.path===s.path;
    const exact=(r,s)=>{
      const p=r?.pull_requests?.[0];
      return r?.workflow_id===s.id&&r.path===s.path&&pos(r.id)&&pos(r.run_number)&&pos(r.run_attempt)&&r.event==='pull_request'&&r.head_sha===head&&r.head_branch===branch&&own(r.repository)&&own(r.head_repository)&&r.pull_requests?.length===1&&p?.number===pr.number&&p.head?.sha===head&&p.head?.ref===branch&&p.head?.repo?.id===repositoryId&&p.base?.sha===base&&p.base?.ref==='main'&&p.base?.repo?.id===repositoryId;
    };
    const fingerprint=r=>[r.id,r.workflow_id,r.path,r.run_number??null,r.run_attempt??null,r.event??null,r.head_sha,r.head_branch??null,r.status??null,r.conclusion??null,r.repository?.id??null,r.repository?.full_name??null,r.head_repository?.id??null,r.head_repository?.full_name??null,(r.pull_requests??[]).map(p=>[p.number,p.head?.sha??null,p.head?.ref??null,p.head?.repo?.id??null,p.head?.repo?.full_name??null,p.base?.sha??null,p.base?.ref??null,p.base?.repo?.id??null,p.base?.repo?.full_name??null])];
    const kind=related(wake,source)?source:related(wake,ab)?ab:null;
    if(!kind||!exact(wake,kind)||!exact(liveRun,kind)||!ready(wake)||!ready(liveRun)||JSON.stringify(fingerprint(wake))!==JSON.stringify(fingerprint(liveRun)))return out('HOLD_WAKE_IDENTITY');
    const listed=rows.find(r=>r.id===wake.id);
    if(!listed||!exact(listed,kind)||JSON.stringify(fingerprint(listed))!==JSON.stringify(fingerprint(wake)))return out('HOLD_WAKE_INVENTORY');
    const sorted=s=>{
      const r=rows.filter(x=>related(x,s));
      if(r.length>8||r.some(x=>!exact(x,s))||new Set(r.map(x=>x.run_number)).size!==r.length)throw Error('identity');
      r.sort((a,b)=>a.run_number-b.run_number);
      if(r.some((x,i)=>i>0&&x.id<=r[i-1].id))throw Error('order');
      return r;
    };
    const sources=sorted(source),abs=sorted(ab),s=sources.at(-1),a=abs.at(-1);
    // The full Source gate and original A/B validator remain authoritative.
    // This metadata-only preflight never interprets a stale success as current.
    if(!s)return out('HOLD_SOURCE_MISSING');
    if((kind===source&&wake.id!==s.id)||(kind===ab&&wake.id!==a?.id))return out('HOLD_STALE_WAKE');
    if(sources.slice(0,-1).some(r=>r.status!=='completed'||!['success','cancelled','failure','skipped','timed_out','neutral','action_required','stale','startup_failure'].includes(r.conclusion)))return out('HOLD_SOURCE_HISTORY');
    if(!ready(s))return out(waiting(s)?'HOLD_SOURCE_WAIT':'HOLD_SOURCE_NOT_SUCCESS');
    const matched=inspectABTriggerFiles(files,pr.changed_files);
    if(!Array.isArray(matched)||matched.some(x=>typeof x!=='string'))return out('HOLD_FILE_INVENTORY');
    if(!a&&matched.length)return out('HOLD_AB_MISSING');
    if(a){
      if(!ready(a))return out(waiting(a)?'HOLD_AB_WAIT':'HOLD_AB_NOT_SUCCESS');
      const chosen=selectABRun(abs,{headSha:head,prNumber:pr.number,workflowId:ab.id});
      if(!chosen?.latest||JSON.stringify(fingerprint(chosen.latest))!==JSON.stringify(fingerprint(a)))return out('HOLD_AB_SELECTION');
    }
    // Completion of any non-Source/non-A/B workflow cannot strand two successful
    // gate events. Bind its immutable membership; bind full state only for the
    // two actual release prerequisites. New membership/attempt still HOLDs.
    const all=rows.map(r=>related(r,source)||related(r,ab)?fingerprint(r):[r.id,r.workflow_id,r.path,r.run_number??null,r.run_attempt??null,r.event??null,r.head_sha]).sort((a,b)=>a[0]-b[0]);
    const fileIdentity=files.map(f=>[f.filename,f.previous_filename??null,f.status,f.sha??null]).sort((a,b)=>a[0].localeCompare(b[0]));
    return out('PUBLISHER_WAKEUP_PRECHECK_ONLY',{prNumber:pr.number,prId:pr.id,branch,headSha:head,baseSha:base,syntheticSha:synthetic.sha,syntheticTree:synthetic.tree.sha,sourceRunId:s.id,sourceAttempt:s.run_attempt,abRunId:a?.id??null,abAttempt:a?.run_attempt??null,wakeRunId:wake.id,wakeAttempt:wake.run_attempt,matchedPaths:[...matched].sort(),inventoryFingerprint:JSON.stringify(all),filesFingerprint:JSON.stringify(fileIdentity)});
  }catch{return out('HOLD_UNVERIFIED');}
}

export async function observePublisherWakeup({collect,inspectABTriggerFiles,selectABRun}={}) {
  const hold=state=>Object.freeze({schema:'mid.publisher-fanin-shadow.v1',state,diagnosticOnly:true,mergeAuthorized:false,claimAuthorized:false,writeAuthorized:false,releaseAuthorized:false,replayAuthorized:false,reuseAuthorized:false,signatureVerified:false});
  if(typeof collect!=='function')return hold('HOLD_INPUT');
  try{
    const first=planPublisherWakeup({...await collect(),inspectABTriggerFiles,selectABRun});
    if(first.state!=='PUBLISHER_WAKEUP_PRECHECK_ONLY')return first;
    const second=planPublisherWakeup({...await collect(),inspectABTriggerFiles,selectABRun});
    return JSON.stringify(first)===JSON.stringify(second)?first:hold('HOLD_READBACK_DRIFT');
  }catch{return hold('HOLD_READ_FAILED');}
}
