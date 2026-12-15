// Original .616 predeploy incident observation. No write, retry, merge or authorization.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = 'MeteoMartini/MID';
const fail = label => { throw Error('MID_616_OBSERVATION_' + label); };
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const canonical = value => Array.isArray(value) ? value.map(canonical) :
  value !== null && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]))
    : value;
const fingerprint = value => digest(JSON.stringify(canonical(value)));
const pick = (obj, keys) => Object.fromEntries(keys.map(key => [key, obj[key]]));
const sorted = rows => [...rows].sort((a,b) => a.id-b.id);
const project = (p,x) => {
  if (p.startsWith('branches/')) return {name:x.name,protected:x.protected,commit:{sha:x.commit.sha,commit:{tree:{sha:x.commit.commit.tree.sha}}}};
  if (p.startsWith('rulesets/')) return pick(x,['id','name','enforcement','bypass_actors','conditions','rules']);
  if (p.startsWith('pulls/')) return {...pick(x,['id','number','state','merged','merged_at','merge_commit_sha','changed_files']),merged_by:pick(x.merged_by,['id','login']),head:{...pick(x.head,['sha','ref']),repo:pick(x.head.repo,['id','full_name'])},base:{...pick(x.base,['sha','ref']),repo:pick(x.base.repo,['id','full_name'])}};
  if (p.startsWith('git/commits/')) return {sha:x.sha,tree:pick(x.tree,['sha']),parents:x.parents.map(y=>pick(y,['sha'])),message:x.message};
  if (p.startsWith('git/ref/')) return {ref:x.ref,object:pick(x.object,['type','sha'])};
  if (p.includes('/jobs?')) return {total_count:x.total_count,jobs:sorted(x.jobs).map(j=>({...pick(j,['id','name','run_id','run_attempt','head_sha','status','conclusion']),steps:j.steps.map(s=>pick(s,['number','name','status','conclusion']))}))};
  if (p.includes('/artifacts?')) return {total_count:x.total_count,artifacts:sorted(x.artifacts).map(a=>pick(a,['id','name','size_in_bytes','expired','digest','workflow_run']))};
  return {...pick(x,['id','path','head_sha','head_branch','run_attempt','event','status','conclusion','created_at','run_started_at','updated_at','workflow_id']),repository:pick(x.repository,['id','full_name']),head_repository:pick(x.head_repository,['id','full_name']),actor:pick(x.actor,['id','login'])};
};

// Every fingerprint binds the selected original GitHub fields (including the complete
// ordered step inventory), not an interpretation of a successful workflow.
const PINS = {
  "branches/main": "dd9fb5c69ead01ce37283626d4e894f7ef0a14e0efe3840b7b498982c3d8df8d",
  "branches/mid-stable": "ff324821ae2b4111da5e7489b9b24814a06c369e363123c94638516dc3e482af",
  "branches/chatgpt/v0.9.85.562-protected-recovery": "1651a094990e6e5f5a08263e064d913c87eb059e99f61a020bfea67bf84f4351",
  "rulesets/28641040": "e05b2cf81671745d6155accf0c672776d4275a31bb445391b0e6c228d2577d39",
  "pulls/1205": "d2f0ccb8d58a49b04f1d1bbfa56cef2e25a7764483e80643a0c63089ef7e1b8b",
  "git/commits/08d036d9181660527096d81b0b5ec61491e495d5": "87b45674e1180f81eb89335556594343b830dda5bcb4bb00e2783eca6c39a1a2",
  "git/commits/377b6e473eb8f705292a1cec4048cfa436224362": "a546f68fc85d19fce45023c66dff68b507d00d041358a0a1b30aaa9b7ecd0297",
  "git/commits/824f20cf0ec4543e189ff9add6b64d9caf8247e4": "b63d855f8a7ff792858052b9ca3cae2686a51278354ca240a22b3332744b860d",
  "git/commits/a9f0fd87b1b55a68e363f239edfe7a80bea1847a": "ebeb007f625e5d02880a137a3092136ccb5d18fb048cafe586f69e4b6b37d2b6",
  "git/commits/ce37af2a3640ff40ffe4d38dfd4579c7676e16e8": "5cf09b8d30f40eeec76e27d0d2658347eb04f5d581040041265a00ce361b1346",
  "git/ref/tags/mid-cd-claims/v0.9.85.615/77de40237c0bc5bda36cafbd7e9977925b1804e2ed0eb67ee26eec185eef9883": "08ebfec64e4d147013b6012553b69498d5e3f7b23eba8c2f6f1828f553b19257",
  "git/ref/tags/mid-cd-claims/installer-dispatch/f9aa9f5465f7a10ea417f822baaf4c5355755539301f9548b47e3dc3de8b11dc": "49e97c48a84ab24cdeee73de4ee063e948e87d6b8b1b96c396e969c230a7fd20",
  "actions/runs/49512646703": "c44ccc27284a7ca3915017794309389bcbf6887884435aedbee16155dfe22bd4",
  "actions/runs/49512646703/attempts/1/jobs?per_page=100": "3f0a7d5fef29f7e142b2fc8bc64bd1ca079c5dc210a71a50ad1569050390d459",
  "actions/runs/49515484158": "ec774acd91f84e99167b3b908c9e82e4d5e0824ef6fc19a1e75b54e42d48da32",
  "actions/runs/49515484158/attempts/1/jobs?per_page=100": "c8ee344f1154540aa750b1727397555308f16536a70d1e0b1652066cd7d07eb8",
  "actions/runs/49515866348": "ec9b2a9d48513987e400bd8c52083fa804d1e8e8cddf18f6a6f98915381b13ef",
  "actions/runs/49515866348/attempts/1/jobs?per_page=100": "c6da0401607781f54ced0d762c702febe9498d944634e961623afac51396c67d",
  "actions/runs/49518515437": "7fb0ea685be9700c28f5fddc4a635b5f35aea475b07c7821357e0fbb0a8a154f",
  "actions/runs/49518515437/attempts/1/jobs?per_page=100": "4dd413941424247568fa464237b27ea25c3eb6304450989bb1ea9b19e9ae5173",
  "actions/runs/49515484158/artifacts?per_page=100": "8435083e0ee4ad1fb32c58d940055c65f56e87950996d3aa8580b699c69943d2"
};
const CLAIMS = {
  "a9f0fd87b1b55a68e363f239edfe7a80bea1847a": "8c9eb9da6cfdb97c3bc1f128ae26c90daab3e8f548583767a1fdc0fe5fdc07f8",
  "ce37af2a3640ff40ffe4d38dfd4579c7676e16e8": "e207cd9dd20c4882a7a07a337482701f91f81a1a16f638fbfde1a652067d429e"
};
const LOGS = {
  "152443315436": "2026-12-15T10:19:16.9946437Z [bounded-process] {\"command\":\"sudo\",\"elapsedMs\":300025,\"code\":124,\"signal\":null,\"reason\":\"nonzero-exit\"}",
  "152451459233": "2026-12-15T10:26:46.9591382Z   CLASSIFICATION: unknown"
};
const RECEIPT_SHA = 'b3b056f2711fbd57f6d807728e3ca341f35af00b141f39a76f3118a6a7df5b6e';
const RECEIPT_MEMBER = 'mid-installer-receipt-49515484158-1.json';
const RECEIPT_JSON_SHA = '77010d4ec5ebe9a3e1a75afe0c044196c27005a0c9562e1c8bc33d906fd924fb';

function verifyReceipt(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length !== 826 || digest(bytes) !== RECEIPT_SHA) fail('RECEIPT_ARCHIVE');
  // Archive is already exact-byte pinned. Only the exact original member is read.
  const dir = mkdtempSync(join(tmpdir(),'mid-616-observe-'));
  try {
    const file = join(dir,'receipt.zip');
    writeFileSync(file,bytes,{mode:0o600,flag:'wx'});
    const names=execFileSync('unzip',['-Z1',file],{encoding:'utf8',timeout:10000,maxBuffer:4096});
    if (names.trim() !== RECEIPT_MEMBER) fail('RECEIPT_MEMBER');
    const json=execFileSync('unzip',['-p',file,RECEIPT_MEMBER],{timeout:10000,maxBuffer:4096});
    if (digest(json)!==RECEIPT_JSON_SHA) fail('RECEIPT_JSON');
    const r=JSON.parse(json);
    if(r.schema!=='mid.installer-dispatch-receipt.v2'||r.state!=='POST_RECEIPT_VALIDATED_READBACK_PENDING'||r.runId!==49515866348||r.publisherRunId!==49515484158||r.publisherAttempt!==1||r.sourceRunId!==49512646703||r.eventSha!=='08d036d9181660527096d81b0b5ec61491e495d5'||r.releaseIdentity?.transport?.kind!=='git-tree-v2'||r.releaseAuthorized!==false)fail('RECEIPT_CONTEXT');
  } finally { rmSync(dir,{recursive:true,force:true}); }
}

// Native replay-free admission reuses the exact original API fingerprints,
// excluding ONLY the old root ref/ruleset snapshot because the current owner
// root and policy are independently checked by the protected caller.
export async function verifyOriginal616QualificationApi(get) {
  if(typeof get!=='function')fail('ADAPTER');
  const pins=Object.entries(PINS).filter(([p])=>p!=='branches/chatgpt/v0.9.85.562-protected-recovery'&&p!=='rulesets/28641040');
  const observations=await Promise.all(pins.map(async ([p,h])=>{
    let value;
    try{value=project(p,await get(p));}catch{fail('READ_'+p.replace(/[^A-Z0-9]/gi,'_').toUpperCase());}
    if(fingerprint(value)!==h)fail('PIN_'+p.replace(/[^A-Z0-9]/gi,'_').toUpperCase());
    return [p,h];
  }));
  return fingerprint(observations);
}

export async function inspectOriginal616({get, getClaim, getLog, getReceipt}) {
  if (![get,getClaim,getLog,getReceipt].every(fn=>typeof fn==='function')) fail('ADAPTER');
  async function observe() {
    const snapshots = await Promise.all(Object.entries(PINS).map(async ([p,h])=>{
      let value;
      try{ value=project(p,await get(p)); }catch{ fail('READ_'+p.replace(/[^A-Z0-9]/gi,'_').toUpperCase()); }
      if(fingerprint(value)!==h) fail('PIN_'+p.replace(/[^A-Z0-9]/gi,'_').toUpperCase());
      return [p,value];
    }));
    for (const [sha,h] of Object.entries(CLAIMS)) {
      if(digest(await getClaim(sha))!==h)fail('CLAIM_BYTES');
    }
    const rows=Object.fromEntries(snapshots);
    const installer=rows['actions/runs/49515866348/attempts/1/jobs?per_page=100'];
    if(installer.total_count!==23||installer.jobs.length!==23||new Set(installer.jobs.map(j=>j.id)).size!==23||installer.jobs.filter(j=>j.conclusion==='failure').length!==1)fail('INSTALLER_INVENTORY');
    const failed=installer.jobs.find(j=>j.id===152443315436);
    if(failed.conclusion!=='failure'||failed.steps.find(s=>s.number===9)?.conclusion!=='failure'||![10,11,12,13].every(n=>failed.steps.find(s=>s.number===n)?.conclusion==='skipped')||installer.jobs.filter(j=>j.conclusion==='skipped').length!==10||installer.jobs.some(j=>j.conclusion==='skipped'&&j.steps.length!==0))fail('PREDEPLOY_HOLD');
    const selfHeal=rows['actions/runs/49518515437/attempts/1/jobs?per_page=100'];
    if(selfHeal.total_count!==1||selfHeal.jobs[0]?.steps.find(s=>s.number===6)?.conclusion!=='skipped')fail('RETRY');
    for(const [id,line] of Object.entries(LOGS)) {
      const log=await getLog(Number(id));
      if(typeof log!=='string'||log.split(/\r?\n/).filter(s=>s===line).length!==1)fail('LOG_EVIDENCE');
    }
    verifyReceipt(await getReceipt());
    return fingerprint(rows);
  }
  const before=await observe();
  if (await observe()!==before) fail('DRIFT');
  return {schema:'mid.native-predeploy-observation.v1',state:'ORIGINAL_616_HOLD_CONFIRMED',observationDigest:before,stableSha:'377b6e473eb8f705292a1cec4048cfa436224362',mainSha:'08d036d9181660527096d81b0b5ec61491e495d5',installerRunId:49515866348,installerAttempt:1,qualificationOnly:true,mergeAuthorized:false,retryAuthorized:false,writeAuthorized:false,releaseAuthorized:false};
}

// Optional read-only GH CLI. No POST, dispatch, token logging or protected-ref changes.
if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const gh=(path,raw=false)=>execFileSync('gh',['api','--hostname','github.com','--method','GET',...(raw?['-H','Accept: application/vnd.github.raw+json']:[]),'repos/'+repo+'/'+path],{timeout:30000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
  try {
    if(process.argv.length!==2) fail('ARGUMENTS');
    const result=await inspectOriginal616({
      get:path=>JSON.parse(gh(path)),
      getClaim:sha=>gh('contents/.mid/cd-claim.json?ref='+sha,true),
      getLog:id=>gh('actions/jobs/'+id+'/logs').toString('utf8'),
      getReceipt:()=>gh('actions/artifacts/16865524295/zip')
    });
    console.log(JSON.stringify(result));
  } catch(e) { console.error(/^MID_616_OBSERVATION_[A-Z0-9_]+$/.test(e?.message)?e.message:'MID_616_OBSERVATION_UNVERIFIED');process.exitCode=1; }
}
