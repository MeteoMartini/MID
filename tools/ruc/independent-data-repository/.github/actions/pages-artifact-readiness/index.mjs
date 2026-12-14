import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const fail=code=>{throw Error(code)};
const positive=v=>/^[1-9]\d{0,15}$/.test(String(v))&&Number.isSafeInteger(Number(v))&&Number(v)>0;
export function context(env){
 if(env.GITHUB_REPOSITORY!=='MeteoMartini/MID-Data'||env.GITHUB_REF!=='refs/heads/main'||env.GITHUB_EVENT_NAME!=='workflow_dispatch')fail('PAGES_HOST');
 const id=env['INPUT_ARTIFACT-ID'],run=env.GITHUB_RUN_ID,attempt=env.GITHUB_RUN_ATTEMPT;
 if(![id,run,attempt].every(positive))fail('PAGES_ID');
 const token=env.ACTIONS_RUNTIME_TOKEN;
 if(typeof token!=='string'||token.length>24000||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token)||!env.GITHUB_TOKEN)fail('PAGES_CREDENTIAL_BINDING');
 let claims;try{claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url'))}catch{fail('PAGES_RUNTIME_SCOPE')}
 const scopes=typeof claims.scp==='string'?claims.scp.split(' ').filter(x=>x.startsWith('Actions.Results:')):[];
 const ids=scopes[0]?.split(':');
 if(scopes.length!==1||ids.length!==3||!ids.slice(1).every(x=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(x)))fail('PAGES_RUNTIME_SCOPE');
 const origin=new URL(env.ACTIONS_RESULTS_URL);
 if(origin.protocol!=='https:'||!origin.hostname.endsWith('.actions.githubusercontent.com')||origin.username||origin.password||origin.port)fail('PAGES_RESULTS_ORIGIN');
 return {id:String(id),run:String(run),attempt:String(attempt),name:`mid-data-pages-${run}-${attempt}`,token,githubToken:env.GITHUB_TOKEN,endpoint:origin.origin+'/twirp/github.actions.results.api.v1.ArtifactService/ListArtifacts',body:{workflow_run_backend_id:ids[1],workflow_job_run_backend_id:ids[2]}};
}
function identifier(row){
 if(row.database_id!=null&&row.databaseId!=null)fail('PAGES_AMBIGUOUS_ID');
 return row.database_id??row.databaseId;
}
export function visible(value,c){
 if(!value||typeof value!=='object'||Array.isArray(value))fail('PAGES_BACKEND_INVENTORY');
 // Proto3 JSON omits an empty repeated field; deploy-pages' typed client
 // materializes that exact empty response as artifacts: [].
 if(value.artifacts===undefined){if(Object.keys(value).length)fail('PAGES_BACKEND_INVENTORY');return false;}
 if(!Array.isArray(value.artifacts)||value.artifacts.length>100)fail('PAGES_BACKEND_INVENTORY');
 const rows=value.artifacts,match=rows.filter(x=>x.name===c.name);
 if(match.length>1)fail('PAGES_DUPLICATE_NAME');
 if(rows.some(x=>String(identifier(x))===c.id&&x.name!==c.name))fail('PAGES_ID_NAME_MISMATCH');
 if(!match.length)return false;
 const row=match[0];
 if(!positive(identifier(row))||String(identifier(row))!==c.id||!positive(row.size)||Number(row.size)>=1000000000)fail('PAGES_BACKEND_IDENTITY');
 return row;
}
export function verifyRest(row,c,wallNow=Date.now()){
 if(String(row.id)!==c.id||row.name!==c.name||row.expired!==false||row.workflow_run?.id!==Number(c.run)||!positive(row.size_in_bytes)||row.size_in_bytes>=1000000000||!/^sha256:[a-f0-9]{64}$/.test(row.digest??'')||!Number.isFinite(Date.parse(row.expires_at))||Date.parse(row.expires_at)<=wallNow+14400000)fail('PAGES_REST_IDENTITY');
 return row;
}
class Pending extends Error{}
export async function awaitVisible(c,{fetchImpl=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),now=()=>performance.now(),wallNow=()=>Date.now()}={}){
 const started=now(),deadline=started+60000,delays=[1000,2000,4000,8000,16000];
 async function request(url,options,rest=false){
  const left=deadline-now();if(left<=0)fail('PAGES_VISIBILITY_DEADLINE');
  let response;try{response=await fetchImpl(url,{...options,redirect:'error',signal:AbortSignal.timeout(Math.max(1,Math.min(8000,Math.floor(left))))})}catch{throw new Pending('PAGES_TRANSPORT')}
  if(!response.ok){if([429,500,502,503,504].includes(response.status)||(rest&&response.status===404))throw new Pending('PAGES_METADATA_PENDING');fail('PAGES_HTTP_'+response.status)}
  const reader=response.body?.getReader();if(!reader)fail('PAGES_EMPTY_RESPONSE');let size=0;const chunks=[];
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>1000000)fail('PAGES_RESPONSE_BOUND');chunks.push(Buffer.from(value))}}catch(error){if(error instanceof Error&&error.message.startsWith('PAGES_'))throw error;throw new Pending('PAGES_BODY_TRANSPORT')}finally{await reader.cancel().catch(()=>{})}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{fail('PAGES_JSON')}
 }
 for(let attempt=0;attempt<6;attempt++){
  try{
   const backend=visible(await request(c.endpoint,{method:'POST',headers:{Authorization:'Bearer '+c.token,'Content-Type':'application/json'},body:JSON.stringify(c.body)}),c);
   if(!backend)throw new Pending('PAGES_NOT_YET_VISIBLE');
   const row=verifyRest(await request(`https://api.github.com/repos/MeteoMartini/MID-Data/actions/artifacts/${c.id}`,{headers:{Authorization:'Bearer '+c.githubToken,Accept:'application/vnd.github+json'}},true),c,wallNow());
   if(Number(backend.size)!==row.size_in_bytes)fail('PAGES_SIZE_DRIFT');
   if(now()>deadline)fail('PAGES_VISIBILITY_DEADLINE');
   return {schema:'mid.pages.exact-artifact-visibility.v1',artifactId:Number(c.id),runId:Number(c.run),attempt:Number(c.attempt),name:c.name,digest:row.digest,bytes:row.size_in_bytes,checks:attempt+1,elapsedMs:Math.round(now()-started),sameDeployBackendVerified:true,deploymentAttempted:false};
  }catch(error){if(!(error instanceof Pending))throw error;if(attempt===5||now()>=deadline)fail('PAGES_VISIBILITY_DEADLINE');await sleep(Math.min(delays[attempt],Math.max(0,deadline-now())))}
 }
 fail('PAGES_VISIBILITY_DEADLINE');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{const proof=await awaitVisible(context(process.env));await writeFile('pages-artifact-visibility.json',JSON.stringify(proof,null,2)+'\n');console.log(JSON.stringify(proof))}catch(error){console.error(error instanceof Error&&/^PAGES_[A-Z0-9_]+$/.test(error.message)?error.message:'PAGES_VISIBILITY_FAILED');process.exitCode=1;}
}
