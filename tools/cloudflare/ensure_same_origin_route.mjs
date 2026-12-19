const token=String(process.env.CLOUDFLARE_API_TOKEN||'').trim();
const worker=String(process.env.MID_CLOUDFLARE_WORKER_NAME||'').trim();
const configuredZone=String(process.env.MID_CLOUDFLARE_ZONE_ID||'').trim();
const zoneName='midwx.app';
const pattern='www.midwx.app/api/mid-worker*';
if(!token)throw new Error('CLOUDFLARE_API_TOKEN fehlt für die Same-Origin-Route.');
if(!worker)throw new Error('MID_CLOUDFLARE_WORKER_NAME fehlt für die Same-Origin-Route.');
const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
async function cf(path,init={}){const response=await fetch('https://api.cloudflare.com/client/v4'+path,{...init,headers:{...headers,...(init.headers||{})}}),payload=await response.json().catch(()=>({}));if(!response.ok||payload?.success===false){const detail=(payload?.errors||[]).map(item=>item?.message).filter(Boolean).join('; ')||'unbekannter Cloudflare-Fehler';throw new Error(path+' HTTP '+response.status+': '+detail)}return payload?.result}
async function resolveZone(){if(configuredZone)return configuredZone;const rows=await cf('/zones?name='+encodeURIComponent(zoneName)+'&status=active&per_page=50');const matches=(Array.isArray(rows)?rows:[]).filter(row=>String(row?.name||'').toLowerCase()===zoneName&&String(row?.status||'')==='active');if(matches.length!==1)throw new Error('Cloudflare-Zone '+zoneName+' konnte nicht eindeutig bestimmt werden. Optional MID_CLOUDFLARE_ZONE_ID setzen; keine DNS-Rechte werden angefordert.');return String(matches[0].id||'')}
const zone=await resolveZone();if(!/^[0-9a-f]{20,}$/i.test(zone))throw new Error('Ungültige Cloudflare-Zone-ID.');
async function routes(){const result=await cf('/zones/'+encodeURIComponent(zone)+'/workers/routes');return Array.isArray(result)?result:[]}
const patterns=[pattern];
if(process.env.MID_RUC_DATA_PLANE_MODE==='independent-v1')patterns.push('www.midwx.app/ruc/*','midwx.app/ruc/*');
const journal={zone,worker,routes:[]};
const {writeFile}=await import('node:fs/promises');
let primaryRouteId='';
for(const requiredPattern of patterns){
 let rows=await routes(),exact=rows.find(row=>String(row?.pattern||'')===requiredPattern);
 if(exact&&String(exact?.script||'')!==worker)throw new Error('Same-Origin-Route '+requiredPattern+' zeigt bereits auf einen anderen Worker; fail closed.');
 if(!exact){
  const independent=requiredPattern!==pattern;
  if(independent){
   journal.routes.push({id:null,pattern:requiredPattern,pending:true});
   await writeFile('.mid-created-ruc-routes.json',JSON.stringify(journal));
  }
  let created,mutationError;
  try{created=await cf('/zones/'+encodeURIComponent(zone)+'/workers/routes',{method:'POST',body:JSON.stringify({pattern:requiredPattern,script:worker})})}catch(error){mutationError=error}
  if(independent){
   const readback=(await routes()).filter(row=>row.pattern===requiredPattern);
   if(readback.length!==1||readback[0].script!==worker||!String(readback[0].id).match(/^[0-9a-f]{20,}$/i))throw Error('New route ownership ambiguous; intent retained, do not retry mutation');
   journal.routes[journal.routes.length-1]={id:readback[0].id,pattern:requiredPattern};
   await writeFile('.mid-created-ruc-routes.json',JSON.stringify(journal));
   if(mutationError)throw mutationError;
   if(created?.id!==readback[0].id||created.pattern!==requiredPattern||created.script!==worker)throw Error('New route receipt invalid; verified ownership journaled for rollback');
  }else if(mutationError)throw mutationError;
  rows=await routes();exact=rows.find(row=>String(row?.pattern||'')===requiredPattern);
 }
 if(!exact||String(exact?.script||'')!==worker)throw new Error('Same-Origin-Route readback failed: '+requiredPattern);
 if(requiredPattern===pattern)primaryRouteId=String(exact.id||'');
 console.log('Same-Origin-Route bestätigt: '+requiredPattern+' -> '+worker);
}
if(process.env.GITHUB_OUTPUT)await (await import('node:fs/promises')).appendFile(process.env.GITHUB_OUTPUT,'zone_id='+zone+'\nroute_id='+primaryRouteId+'\npattern='+pattern+'\n');
console.log('Same-Origin-Route bestätigt: '+pattern+' -> '+worker+'. DNS, TLS und andere Routes wurden nicht verändert.');
