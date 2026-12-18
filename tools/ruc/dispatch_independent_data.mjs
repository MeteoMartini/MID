/** One bounded dispatch, no scheduler and no app/source write authority. */
import {pathToFileURL} from 'node:url';
import {readFile} from 'node:fs/promises';
export function assertIndependentDataAuthority({authority,mode,publisherSha}){
 if(!['shadow-v1','independent-v1'].includes(mode)||!/^[a-f0-9]{40}$/.test(publisherSha??'')||authority?.repository!=='MeteoMartini/MID-Data'||authority.publisherSha!==publisherSha||typeof authority.activationQualified!=='boolean'||(mode==='independent-v1'&&authority.activationQualified!==true))throw Error('MID_DATA_DISPATCH_AUTHORITY');
}
export async function dispatchIndependentData({token,runId,mode,publisherSha,authority,lane='full',fetchImpl=fetch}){
 if(!['full','fast'].includes(lane)||!token||(lane==='full'&&(!/^\d{1,20}$/.test(String(runId))||BigInt(runId)<1n))||!['shadow-v1','independent-v1'].includes(mode)||!/^[a-f0-9]{40}$/.test(publisherSha??''))throw Error('MID_DATA_DISPATCH_IDENTITY');
 assertIndependentDataAuthority({authority,mode,publisherSha});
 const root='https://api.github.com/repos/MeteoMartini/MID-Data';
 const headers={Authorization:`Bearer ${token}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'};
 async function get(path){const r=await fetchImpl(root+path,{headers,signal:AbortSignal.timeout(15000),redirect:'error'});if(!r.ok)throw Error(`MID_DATA_PREFLIGHT_HTTP_${r.status}`);return r.json()}
 const before=await get('/branches/main');
 if(before.name!=='main'||before.protected!==true||before.commit?.sha!==publisherSha)throw Error('MID_DATA_PUBLISHER_DRIFT');
 const workflow=await get('/actions/workflows/publish.yml');
 if(workflow.path!=='.github/workflows/publish.yml'||workflow.state!=='active')throw Error('MID_DATA_WORKFLOW_NOT_ACTIVE');
 // Recheck immediately before the single mutation. A response timeout after
 // POST means unknown, never permission to issue another dispatch.
 const after=await get('/branches/main');
 if(after.name!=='main'||after.protected!==true||after.commit?.sha!==publisherSha)throw Error('MID_DATA_PUBLISHER_DRIFT');
 let response;
 try{response=await fetchImpl(root+'/actions/workflows/publish.yml/dispatches',{
  method:'POST',headers,redirect:'error',signal:AbortSignal.timeout(15000),
  body:JSON.stringify({ref:'main',inputs:{lane,producer_run_id:lane==='full'?String(runId):'',publish:mode==='independent-v1',expected_publisher_sha:publisherSha}})
 })}catch{throw Error('MID_DATA_DISPATCH_OUTCOME_UNKNOWN_NO_RETRY')}
 if(response.status!==204)throw Error(`MID_DATA_DISPATCH_HTTP_${response.status}_NO_RETRY`);
 return{schema:'mid.ruc.data-dispatch.v1',producerRunId:lane==='full'?String(runId):null,lane,publisherSha,
        publicationRequested:mode==='independent-v1',dispatchAccepted:true,publicationVerified:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(JSON.stringify(await dispatchIndependentData({token:process.env.GH_TOKEN,
  runId:process.env.MID_RUC_ORIGINAL_RUN_ID,mode:process.env.MID_RUC_DATA_PLANE_MODE,
  publisherSha:process.env.MID_RUC_DATA_PUBLISHER_SHA,authority:JSON.parse(await readFile(new URL('../../contracts/ruc-data-publisher.json',import.meta.url),'utf8')),lane:process.env.MID_RUC_DATA_LANE||'full'})));
}
