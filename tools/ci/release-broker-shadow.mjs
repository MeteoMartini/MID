// Native broker observation only. No mutation, retry or admission API.
import {observeBrokerReservation} from './release-reservation-observation.mjs';
import {pathToFileURL} from 'node:url';
const repo='MeteoMartini/MID',repoId='1305110795',root='https://api.github.com/repos/'+repo+'/';
const id=x=>Number.isSafeInteger(x)&&x>0;
const sha=x=>typeof x==='string'&&x.length===40&&/^[a-f0-9]{40}$/.test(x);
const version=x=>typeof x==='string'&&/^0(?:\.(?:0|[1-9]\d*)){3}$/.test(x)&&x.split('.').map(Number).every(Number.isSafeInteger);
const result=(state,extra={})=>({schema:'mid.release-broker-shadow.v1',state,...extra,holdsCurrentIdleGate:true,leaseAcquired:false,readyAuthorized:false,mergeAuthorized:false,retryAuthorized:false,writeAuthorized:false,releaseAuthorized:false});
const valid=e=>sha(e?.baseSha)&&version(e.version)&&id(e.brokerRunId);
const pinned=(r,n,h)=>r?.name===n&&r.protected===true&&r.commit?.sha===h;
const catalog=(s,h,v)=>s.release?.tag_name==='v'+v&&s.release.target_commitish===h&&s.release.draft===false&&s.release.prerelease===false&&s.tag?.ref==='refs/tags/v'+v&&s.tag.object?.type==='commit'&&s.tag.object.sha===h;
const inventoryPath=h=>'actions/workflows/install-mid.yml/runs?event=workflow_dispatch&head_sha='+h+'&per_page=100';
const inventoryId=(i,h)=>i?.total_count===1&&Array.isArray(i.workflow_runs)&&i.workflow_runs.length===1&&id(i.workflow_runs[0]?.id)&&i.workflow_runs[0].head_sha===h&&i.workflow_runs[0].event==='workflow_dispatch'&&i.workflow_runs[0].status==='completed'&&i.workflow_runs[0].conclusion==='success'&&id(i.workflow_runs[0].run_attempt)?i.workflow_runs[0]:null;
// inspectInstaller is the existing full Installer topology checker, NOT a new partial gate.
export async function collectBrokerShadow({event,get,inspectInstaller}={}){
 if(!valid(event)||typeof get!=='function'||typeof inspectInstaller!=='function')return result('HOLD_INVALID_INPUT');
 const {baseSha:h,version:v,brokerRunId}=event,brokerPath='actions/runs/'+brokerRunId,groupPath='actions/concurrency_groups/mid-agent-source-release',tagPath='git/ref/tags/v'+v;
 const snapshot=async()=>{const [main,stable,release,tag,broker,group]=await Promise.all(['branches/main','branches/mid-stable','releases/latest',tagPath,brokerPath,groupPath].map(get));return {refs:{main,stable},release,tag,broker,group};};
 try{
  const [before,stableCommit]=await Promise.all([snapshot(),get('git/commits/'+h)]);
  if(!pinned(before.refs.main,'main',h)||!pinned(before.refs.stable,'mid-stable',h))return result('HOLD_RELEASE_REF_DRIFT');
  if(!catalog(before,h,v))return result('HOLD_CATALOG_NOT_CONFIRMED');
  if(stableCommit?.sha!==h||!Array.isArray(stableCommit.parents)||stableCommit.parents.length!==1||!sha(stableCommit.parents[0]?.sha)||stableCommit.parents[0].sha===h)return result('HOLD_PACKAGE_LINEAGE');
  const packageSha=stableCommit.parents[0].sha,ip=inventoryPath(packageSha),first=inventoryId(await get(ip),packageSha);
  if(!first||first.id===brokerRunId)return result('HOLD_INSTALLER_INVENTORY');
  const run='actions/runs/'+first.id,attempt=run+'/attempts/'+first.run_attempt;
  const [installer,installerAttempt,installerJobs]=await Promise.all([get(run),get(attempt),get(attempt+'/jobs?per_page=100')]);
  let gates;
  try{gates=inspectInstaller(installerAttempt,installerJobs);}catch{return result('HOLD_INSTALLER_GATES_UNVERIFIED');}
  if(gates?.releaseAuthorized!==false||gates.jobCount!==installerJobs?.total_count||![1,2,3].includes(gates.pagesAttempt))return result('HOLD_INSTALLER_GATES_UNVERIFIED');
  const [after,latest,finalInventory]=await Promise.all([snapshot(),get(run),get(ip)]);
  const last=inventoryId(finalInventory,packageSha);
  if(!last||last.id!==first.id||last.run_attempt!==first.run_attempt||installer?.id!==first.id||installer.run_attempt!==first.run_attempt)return result('HOLD_INSTALLER_INVENTORY_DRIFT');
  const observation=observeBrokerReservation({...event,before:{...before,installer},after:{...after,installer:latest},stableCommit,installerAttempt,installerJobs});
  return result(observation.state,{brokerRunId,baseSha:h,version:v,installerRunId:first.id,installerAttempt:first.run_attempt,jobCount:gates.jobCount,pagesAttempt:gates.pagesAttempt});
 }catch{return result('HOLD_READ_FAILED');}
}
// Public API only: no token, no arbitrary host, no redirects, no write, no retries.
export function brokerPublicGet(event,fetchImpl=globalThis.fetch){
 if(!valid(event)||typeof fetchImpl!=='function')throw Error('Invalid public read configuration');
 const paths=new Set(['branches/main','branches/mid-stable','releases/latest','git/ref/tags/v'+event.version,'git/commits/'+event.baseSha,'actions/runs/'+event.brokerRunId,'actions/concurrency_groups/mid-agent-source-release']);
 const signal=AbortSignal.timeout(10000);let count=0;
 const run=/^actions\/runs\/[1-9]\d{0,15}(?:\/attempts\/[1-9]\d{0,3}(?:\/jobs\?per_page=100)?)?$/;
 const inv=/^actions\/workflows\/install-mid\.yml\/runs\?event=workflow_dispatch&head_sha=[a-f0-9]{40}&per_page=100$/;
 return async path=>{
  if(typeof path!=='string'||(!paths.has(path)&&!run.test(path)&&!inv.test(path))||++count>19)throw Error('Unexpected public read');
  const url=root+path,r=await fetchImpl(url,{method:'GET',redirect:'error',cache:'no-store',signal,headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10','User-Agent':'MID-broker-shadow'}});
  try{
   if(r.status!==200||r.url!==url||r.redirected||!/^(application\/json|application\/vnd\.github\+json)(\s*;|$)/i.test(r.headers.get('content-type')||'')||/rel\s*=\s*"?next\b/i.test(r.headers.get('link')||''))throw Error('Unverified public response');
   const max=4*1024*1024,n=r.headers.get('content-length');
   if(n!==null&&(!/^\d+$/.test(n)||Number(n)>max)||!r.body)throw Error('Invalid response size');
   const reader=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,text='';
   try{while(true){const {done,value}=await reader.read();if(done)break;if(!(value instanceof Uint8Array)||((size+=value.byteLength)>max))throw Error('Invalid response chunk');text+=decoder.decode(value,{stream:true});}return JSON.parse(text+decoder.decode());}
   finally{try{await reader.cancel();}catch{}reader.releaseLock();}
  }finally{if(!r.bodyUsed)try{await r.body?.cancel();}catch{}}
 };
}
export function brokerEvent(env,checkoutSha,v){
 if(env?.GITHUB_REPOSITORY!==repo||env.GITHUB_REPOSITORY_ID!==repoId||env.GITHUB_EVENT_NAME!=='workflow_run'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_WORKFLOW_REF!==repo+'/.github/workflows/agent-source-release.yml@refs/heads/main'||env.GITHUB_RUN_ATTEMPT!=='1'||env.GITHUB_SHA!==checkoutSha||env.GITHUB_WORKFLOW_SHA!==checkoutSha||env.EXPECTED_SOURCE_BASE_SHA!==checkoutSha||!/^\d+$/.test(env.GITHUB_RUN_ID||''))return null;
 const event={baseSha:checkoutSha,version:v,brokerRunId:Number(env.GITHUB_RUN_ID)};
 return valid(event)?event:null;
}
async function main(){
 const {readFile}=await import('node:fs/promises');
 const {execFileSync}=await import('node:child_process');
 const checkout=execFileSync('git',['rev-parse','--verify','HEAD'],{encoding:'utf8',timeout:2000,stdio:['ignore','pipe','ignore']}).trim();
 const [pkg,baseline,contracts]=await Promise.all(['package.json','MID_BASELINE.json','contracts/index.json'].map(async p=>JSON.parse(await readFile(p,'utf8'))));
 const v=pkg.version,sot=await readFile('MID_SOURCE_OF_TRUTH.md','utf8');
 if(!version(v)||baseline.version!==v||baseline.releaseVersion!==v||contracts.releaseVersion!==v||!sot.startsWith('# MID v'+v+' '))return result('HOLD_VERSION_MIRRORS');
 const event=brokerEvent(process.env,checkout,v);if(!event)return result('HOLD_BROKER_ENVIRONMENT');
 const {inspectInstallerJobObservation}=await import('./release-chain-integrity.mjs');
 return collectBrokerShadow({event,get:brokerPublicGet(event),inspectInstaller:inspectInstallerJobObservation});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{process.stdout.write(JSON.stringify(await main())+'\n');}catch{process.stdout.write(JSON.stringify(result('HOLD_RUNTIME_ERROR'))+'\n');}
}
