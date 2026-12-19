// Roll back only routes created by this exact runner before reverting the Worker.
import {readFile} from 'node:fs/promises';
const file='.mid-created-ruc-routes.json';
let journal;try{journal=JSON.parse(await readFile(file,'utf8'))}catch(error){if(error.code==='ENOENT'){console.log('No created RUC route journal; no route rollback required');process.exit(0)};throw error}
const token=String(process.env.CLOUDFLARE_API_TOKEN||'').trim();
const worker=String(process.env.MID_CLOUDFLARE_WORKER_NAME||'').trim();
if(!token||!worker)throw Error('Route rollback requires Cloudflare token and Worker name');
if(journal.worker!==worker||!Array.isArray(journal.routes)||!/^[0-9a-f]{20,}$/i.test(journal.zone))throw Error('Untrusted independent route rollback journal');
const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
async function cf(path,init={}){const r=await fetch('https://api.cloudflare.com/client/v4'+path,{...init,headers});const p=await r.json();if(!r.ok||p.success===false)throw Error('Route rollback HTTP '+r.status);return p.result}
const prefix='/zones/'+journal.zone+'/workers/routes';
for(const route of journal.routes){
 if(route.pending)throw Error('Unresolved route creation intent; inspect exact pattern ownership before recovery');
 if(!['www.midwx.app/ruc/*','midwx.app/ruc/*'].includes(route.pattern)||!String(route.id).match(/^[0-9a-f]{20,}$/i))throw Error('Untrusted independent route identity');
 const current=await cf(prefix);const exact=current.find(r=>r.id===route.id);
 if(!exact)continue;
 if(exact.pattern!==route.pattern||exact.script!==worker)throw Error('Route ownership drift; rollback refused');
 await cf(prefix+'/'+route.id,{method:'DELETE'});
 if((await cf(prefix)).some(r=>r.id===route.id))throw Error('Route deletion readback failed');
 console.log('Reverted newly created route '+route.pattern);
}
