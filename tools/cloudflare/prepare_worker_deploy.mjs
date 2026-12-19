import {appendFile,chmod,mkdtemp,writeFile,readFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

function required(name){const value=String(process.env[name]||'').trim();if(!value)throw new Error(`${name} fehlt`);return value}
function truthy(name){return /^(1|true|yes|on)$/i.test(String(process.env[name]||'').trim())}
async function cfGet(accountId,token,workerName,suffix){
 const url=`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/workers/scripts/${encodeURIComponent(workerName)}${suffix}`;
 const response=await fetch(url,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'}});
 const payload=await response.json().catch(()=>({}));
 if(!response.ok||payload?.success!==true||!payload.result||typeof payload.result!=='object'||Array.isArray(payload.result))throw new Error(`Cloudflare ${suffix} HTTP ${response.status}: API-Antwort nicht verifiziert`);
 return payload.result;
}
function mapBindings(bindings){
 if(!Array.isArray(bindings))throw new Error('Remote Worker-Binding-Inventar fehlt oder ist ungültig');
 const config={};const summary=[];const unsupported=[];const names=new Set();
 for(const binding of bindings){
  const name=binding?.name,type=binding?.type;
  if(typeof name!=='string'||!name.trim()||name!==name.trim()||/[\x00-\x1f\x7f]/.test(name)||typeof type!=='string'||!type.trim()||type!==type.trim()||/[\x00-\x1f\x7f]/.test(type)||names.has(name))throw new Error('Remote Worker-Binding-Identität fehlt, ist ungültig oder doppelt');
  names.add(name);
  summary.push({name,type});
  if(type==='plain_text'||type==='secret_text'||type==='json')continue;
  if(type==='kv_namespace'){
   const id=String(binding.namespace_id||'');if(!id){unsupported.push(`${name}:${type}:namespace_id fehlt`);continue}
   (config.kv_namespaces??=[]).push({binding:name,id});continue;
  }
  if(type==='r2_bucket'){
   const bucket_name=String(binding.bucket_name||'');if(!bucket_name){unsupported.push(`${name}:${type}:bucket_name fehlt`);continue}
   const row={binding:name,bucket_name};if(binding.jurisdiction)row.jurisdiction=binding.jurisdiction;(config.r2_buckets??=[]).push(row);continue;
  }
  if(type==='d1'){
   const database_id=String(binding.database_id||binding.id||'');if(!database_id){unsupported.push(`${name}:${type}:database_id fehlt`);continue}
   (config.d1_databases??=[]).push({binding:name,database_id});continue;
  }
  if(type==='service'){
   const service=String(binding.service||'');if(!service){unsupported.push(`${name}:${type}:service fehlt`);continue}
   const row={binding:name,service};if(binding.environment)row.environment=binding.environment;if(binding.entrypoint)row.entrypoint=binding.entrypoint;(config.services??=[]).push(row);continue;
  }
  if(type==='analytics_engine'){
   const dataset=String(binding.dataset||'');if(!dataset){unsupported.push(`${name}:${type}:dataset fehlt`);continue}
   (config.analytics_engine_datasets??=[]).push({binding:name,dataset});continue;
  }
  if(type==='vectorize'){
   const index_name=String(binding.index_name||'');if(!index_name){unsupported.push(`${name}:${type}:index_name fehlt`);continue}
   (config.vectorize??=[]).push({binding:name,index_name});continue;
  }
  if(type==='hyperdrive'){
   const id=String(binding.id||'');if(!id){unsupported.push(`${name}:${type}:id fehlt`);continue}
   (config.hyperdrive??=[]).push({binding:name,id});continue;
  }
  unsupported.push(`${name}:${type}`);
 }
 if(unsupported.length)throw new Error(`Unbekannte/noch nicht sicher abgebildete Worker-Bindings: ${unsupported.join(', ')}. Deploy wird fail-closed abgebrochen.`);
 return{config,summary};
}
function normalizePlacement(placement){
 if(!placement||typeof placement!=='object'||Array.isArray(placement))return null;
 const mode=String(placement.mode||'').trim(),region=String(placement.region||'').trim(),host=String(placement.host||'').trim(),hostname=String(placement.hostname||'').trim();
 const targets=[['region',region],['host',host],['hostname',hostname]].filter(([,value])=>value);
 if(targets.length>1)throw new Error('Remote Worker-Placement enthält mehrere konkurrierende Zielhinweise; Deploy wird fail-closed abgebrochen.');
 if(mode&&mode!=='smart'&&mode!=='targeted')throw new Error(`Unbekannter Remote Worker-Placement-Modus: ${mode}`);
 if(mode==='smart'){
  if(targets.length)throw new Error('Remote Worker-Placement kombiniert Smart Placement mit einem Zielhinweis; Deploy wird fail-closed abgebrochen.');
  return{mode:'smart'};
 }
 if(targets.length===1){const [key,value]=targets[0];return{[key]:value}}
 if(mode==='targeted')throw new Error('Remote Worker-Placement meldet targeted ohne region/host/hostname; Deploy wird fail-closed abgebrochen.');
 return null;
}
function activeVersion(deployments){
 const rows=deployments?.deployments;
 if(!Array.isArray(rows)||!rows.length)throw new Error('Kein aktives Cloudflare-Worker-Deployment gefunden');
 const latest=rows[0],versions=latest?.versions;
 if(!Array.isArray(versions)||versions.length!==1||versions[0]?.percentage!==100)throw new Error('Aktives Worker-Deployment ist nicht eindeutig 100 % auf genau einer Version; automatischer Rollback wäre mehrdeutig.');
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 const versionId=versions[0]?.version_id,deploymentId=latest?.id;
 if(typeof versionId!=='string'||!uuid.test(versionId)||typeof deploymentId!=='string'||!uuid.test(deploymentId))throw new Error('Aktive Worker-Version oder Deployment-ID konnte nicht sicher bestimmt werden');
 return{deploymentId,versionId};
}

const accountId=required('CLOUDFLARE_ACCOUNT_ID'),token=required('CLOUDFLARE_API_TOKEN'),workerName=required('MID_CLOUDFLARE_WORKER_NAME');
const tempDir=await mkdtemp(path.join(os.tmpdir(),'mid-worker-deploy-'));
await chmod(tempDir,0o700);
function resolveOutputPaths(){
 const args=process.argv.slice(2).map(value=>String(value||'').trim()).filter(Boolean);
 if(args.length===0)return{out:path.join(tempDir,'wrangler.json'),metaOut:path.join(tempDir,'metadata.json'),legacy:false};
 if(args.length!==2)throw new Error('prepare_worker_deploy erwartet entweder keine Pfadargumente oder genau zwei Legacy-Ausgabepfade.');
 const expectedOut=path.resolve(os.tmpdir(),'mid-wrangler-worker.json'),expectedMeta=path.resolve(os.tmpdir(),'mid-worker-deploy-meta.json');
 const out=path.resolve(args[0]),metaOut=path.resolve(args[1]);
 if(out!==expectedOut||metaOut!==expectedMeta)throw new Error('Legacy-Ausgabepfade sind ausschließlich für die bekannten install-mid-/tmp-Dateien zulässig.');
 return{out,metaOut,legacy:true};
}
const {out,metaOut,legacy:legacyOutputMode}=resolveOutputPaths();
const [settings,deployments]=await Promise.all([
 cfGet(accountId,token,workerName,'/settings'),
 cfGet(accountId,token,workerName,'/deployments')
]);
const compatibilityDate=String(settings?.compatibility_date||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(compatibilityDate))throw new Error('Remote compatibility_date fehlt oder ist ungültig; kein geratenes Datum wird eingesetzt.');
const mapped=mapBindings(settings?.bindings),current=activeVersion(deployments),placement=normalizePlacement(settings?.placement);
const rucBucket=String(process.env.MID_RUC_R2_BUCKET||'').trim(),rucBinding='MID_DWD_RUC_DATA',r2=mapped.config.r2_buckets??[],existing=r2.find(row=>row.binding===rucBinding);
if(existing&&rucBucket&&existing.bucket_name!==rucBucket)throw new Error(`${rucBinding} zeigt remote auf ${existing.bucket_name}; konfigurierte MID_RUC_R2_BUCKET=${rucBucket}. Automatischer Deploy wird abgebrochen.`);
if(!existing&&mapped.summary.some(row=>row.name===rucBinding))throw new Error('MID_DWD_RUC_DATA besitzt einen unerwarteten Binding-Typ');
if(!existing&&rucBucket&&truthy('MID_RUC_BINDING_AUTO_APPROVED')){
 (mapped.config.r2_buckets??=[]).push({binding:rucBinding,bucket_name:rucBucket});mapped.summary.push({name:rucBinding,type:'r2_bucket',planned:true});
}
const config={
 name:workerName,
 main:path.resolve(process.cwd(),'worker/metar-proxy.js'),
 compatibility_date:compatibilityDate,
 ...(Array.isArray(settings?.compatibility_flags)&&settings.compatibility_flags.length?{compatibility_flags:settings.compatibility_flags}:{}),
 keep_vars:true,
 no_bundle:true,
 minify:false,
 send_metrics:false,
 ...(placement?{placement}:{}),
 ...(settings?.limits&&typeof settings.limits==='object'?{limits:settings.limits}:{}),
 ...mapped.config
};
if(process.env.MID_RUC_DATA_PLANE_MODE==='independent-v1'){
 const authority=JSON.parse(await readFile('contracts/ruc-data-publisher.json','utf8'));
 if(authority.activationQualified!==true||authority.repository!=='MeteoMartini/MID-Data'||!/^[a-f0-9]{40}$/.test(authority.publisherSha??''))throw Error('Independent data publisher authority missing');
 // The independent routes require Fetch's fail-closed redirect mode, which
 // older Worker compatibility dates do not enable by default.
 const flags=config.compatibility_flags??[];
 if(flags.includes('no_fetch_redirect_error')){
  throw Error('Independent data requires Cloudflare fetch_redirect_error; explicit remote opt-out retained');
 }
 if(!flags.includes('fetch_redirect_error'))config.compatibility_flags=[...flags,'fetch_redirect_error'];
 config.vars={...(config.vars||{}),MID_RUC_DATA_PLANE_MODE:'independent-v1',MID_DWD_RUC_STATIC_BASE_URL:'https://meteomartini.github.io/MID-Data/',MID_RUC_DATA_PUBLISHER_SHA:authority.publisherSha};
 const profiles=authority.publisherProfiles;
 if(profiles!==undefined&&(!Array.isArray(profiles)||profiles.length<1||profiles.length>4||
    new Set(profiles).size!==profiles.length||profiles.some(v=>typeof v!=="string"||!(/^[a-f0-9]{64}$/.test(v)))))throw Error('Independent publisher profiles malformed');
 config.vars.MID_RUC_DATA_PUBLISHER_PROFILES=profiles?JSON.stringify(profiles):'';
 const signer=authority.publisherAuthoritySignerSha;
 if(signer!==undefined&&(typeof signer!=='string'||!/^[a-f0-9]{40}$/.test(signer)))throw Error('Independent publisher authority signer malformed');
 config.vars.MID_RUC_DATA_PUBLISHER_AUTHORITY_SIGNER_SHA=signer??'';
 if(authority.previousFast!==undefined){
  const prior=authority.previousFast,keys=['publisherSha','decoderSha','manifestSha256','run','runId','runAttempt'];
  if(!prior||typeof prior!=='object'||Array.isArray(prior)||Object.keys(prior).sort().join(',')!==keys.sort().join(',')||
     !/^[a-f0-9]{40}$/.test(prior.publisherSha??'')||prior.publisherSha===authority.publisherSha||
     !/^[a-f0-9]{40}$/.test(prior.decoderSha??'')||!/^[a-f0-9]{64}$/.test(prior.manifestSha256??'')||
     !/^20\d\d-\d\d-\d\dT\d\d:00$/.test(prior.run??'')||!Number.isSafeInteger(prior.runId)||prior.runId<1||
     !Number.isSafeInteger(prior.runAttempt)||prior.runAttempt<1)throw Error('Independent previous Fast identity invalid');
  config.vars.MID_RUC_DATA_PREVIOUS_FAST=JSON.stringify(prior);
 }else config.vars.MID_RUC_DATA_PREVIOUS_FAST='';
}else{
 const mode=process.env.MID_RUC_DATA_PLANE_MODE||'';
 if(!['','shadow-v1'].includes(mode))throw Error('Unknown data plane mode');
 if(config.vars?.MID_RUC_DATA_PLANE_MODE==='independent-v1'||config.vars?.MID_DWD_RUC_STATIC_BASE_URL==='https://meteomartini.github.io/MID-Data/')throw Error('Independent Worker rollback requires qualified explicit configuration; retain current Worker');
}
await writeFile(out,JSON.stringify(config,null,2)+'\n',{encoding:'utf8',mode:0o600,flag:'wx'});
const meta={schema:'mid.cloudflare.worker-deploy.v1',workerName,previousVersionId:current.versionId,previousDeploymentId:current.deploymentId,compatibilityDate,bindingSummary:mapped.summary.map(({name,type,planned})=>({name,type,planned:Boolean(planned)})),rucBindingPresent:Boolean((config.r2_buckets||[]).some(row=>row.binding===rucBinding))};
await writeFile(metaOut,JSON.stringify(meta,null,2)+'\n',{encoding:'utf8',mode:0o600,flag:'wx'});
if(process.env.GITHUB_OUTPUT)await appendFile(process.env.GITHUB_OUTPUT,`previous_version_id=${current.versionId}\nworker_name=${workerName}\nconfig_path=${out}\nmeta_path=${metaOut}\ntemp_dir=${tempDir}\n`);
console.log(`Worker-Konfiguration sicher vorbereitet: ${workerName}; vorherige Version ${current.versionId}; ${meta.bindingSummary.length} Bindings (Werte/Secrets nicht ausgegeben)${legacyOutputMode?' · Legacy-Workflow-Pfad kompatibel':''}.`);
