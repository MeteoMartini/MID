import {randomUUID} from 'node:crypto';
import {appendFileSync} from 'node:fs';
const args=process.argv.slice(2),get=name=>{const i=args.indexOf(name);return i>=0?args[i+1]:''},has=name=>args.includes(name);
const base=get('--url'),expected=get('--expected-version'),worker=get('--worker'),versionId=get('--version-id'),retries=Math.max(1,Number(get('--retries')||6)),requireRuc=has('--require-ruc-ready'),allowExistingVersion=has('--allow-existing-version'),emitVersion=has('--emit-version'),previous=get('--previous-version');
if(!base||(!expected&&!allowExistingVersion))throw new Error('--url und entweder --expected-version oder --allow-existing-version sind erforderlich');
if(emitVersion&&(!allowExistingVersion||expected||worker||versionId||!process.env.GITHUB_OUTPUT))throw new Error('--emit-version erfordert einen ungeoverride-ten Existing-Version-Smoke und GITHUB_OUTPUT');
const plausibleVersion=value=>typeof value==='string'&&/^\d+\.\d+\.\d+(?:\.\d+)?$/.test(value);
if(has('--previous-version')&&(!worker||!versionId||!plausibleVersion(expected)||!plausibleVersion(previous)||previous===expected||allowExistingVersion||!Number.isSafeInteger(retries)||retries>6))throw new Error('Vorgängerversion nur für einen exakt gebundenen 0%-Versions-Override mit höchstens sechs regulären Leseversuchen zulässig');
// Separate bounded edge-propagation budget; no additional upload/deployment or accepted old response.
const propagationDeadline=previous?performance.now()+60000:0,remaining=()=>Math.ceil(propagationDeadline-performance.now());
const headers={Accept:'application/json','Cache-Control':'no-cache, no-store'};if(worker&&versionId)headers['Cloudflare-Workers-Version-Overrides']=`${worker}="${versionId}"`;
async function probe(mode){const url=new URL(base);url.searchParams.set('mode',mode);url.searchParams.set('_mid_health_probe',randomUUID());if(previous&&remaining()<1)throw new Error('Worker-Override-Propagation: Zeitbudget erschöpft');const response=await fetch(url,{headers,cache:'no-store',...(previous?{signal:AbortSignal.timeout(Math.max(1,remaining()))}:{})}),payload=await response.json().catch(()=>({}));const observedHeader=name=>response.headers.get(name)?.slice(0,128)??null;console.log(JSON.stringify({smoke:mode,status:response.status,version:typeof payload?.version==='string'?payload.version.slice(0,128):null,cfRay:observedHeader('cf-ray'),cfCacheStatus:observedHeader('cf-cache-status'),age:observedHeader('age'),cacheControl:observedHeader('cache-control')}));if(!response.ok)throw new Error(`${mode}: HTTP ${response.status}`);return payload}
function rucSmokeMode(ruc){
 if(ruc?.configured===true&&ruc?.ready===true&&ruc?.fresh===true&&ruc?.schemaValid!==false)return'ready/fresh';
 // Worker releases and RUC preprocessing intentionally form separate gates. A stale
 // but structurally valid snapshot must not deadlock promotion: stale RUC data is
 // already fail-closed by the runtime and the RUC workflow performs the strict
 // ready+fresh+published-run verification after a fresh preprocessing run.
 const staleBootstrap=ruc?.configured===true&&ruc?.ready===false&&ruc?.fresh===false&&ruc?.schemaValid===true&&
  String(ruc?.reason||'')==='RUC-Lauf nicht frisch'&&['pages','r2'].includes(String(ruc?.backend||''))&&
  String(ruc?.run||'').length>0&&Number(ruc?.pointCount)>0&&Number(ruc?.timeCount)>=4&&Number(ruc?.epsMemberCount)>=2;
 return staleBootstrap?'stale-bootstrap-safe':'';
}
let last,onlyPrevious=Boolean(previous);for(let attempt=1;attempt<=retries+(previous?6:0);attempt++){
 let previousPending=false;
 try{
  const health=await probe('health');if(health?.ok!==true)throw new Error('health meldet nicht ok=true');if(!allowExistingVersion&&health?.version!==expected){previousPending=Boolean(previous)&&health?.version===previous;throw new Error(`health meldet ${health?.version||'<keine Version>'} statt ${expected}`)}if(allowExistingVersion&&!plausibleVersion(health?.version))throw new Error(`health meldet keine plausible Worker-Version: ${health?.version||'<leer>'}`);
  let rucMode='';if(requireRuc){const ruc=await probe('ruc-health');if(ruc?.version!==health.version)throw new Error(`ruc-health meldet ${ruc?.version||'<keine Version>'} statt ${health.version}`);rucMode=rucSmokeMode(ruc);if(!rucMode)throw new Error(`ruc-health nicht deployment-sicher: ${JSON.stringify({configured:ruc?.configured,ready:ruc?.ready,fresh:ruc?.fresh,schemaValid:ruc?.schemaValid,backend:ruc?.backend,run:ruc?.run,pointCount:ruc?.pointCount,timeCount:ruc?.timeCount,epsMemberCount:ruc?.epsMemberCount,reason:ruc?.reason})}`);if(rucMode==='stale-bootstrap-safe')console.warn(`RUC-Snapshot ist stale, aber strukturell gültig; Worker-Promotion bleibt bootstrap-sicher und RUC-Runtime fail-closed. run=${ruc?.run} ageHours=${ruc?.ageHours??'?'}`)}
  if(previous&&remaining()<1)throw new Error('Worker-Override-Propagation: Zeitbudget erschöpft');
  if(emitVersion)appendFileSync(process.env.GITHUB_OUTPUT,`worker_version=${health.version}\n`);
  console.log(`Worker-Smoke OK · ${allowExistingVersion?'bestehende Worker-Version '+String(health?.version||'?'):expected}${versionId?' · Versions-Override '+versionId:''}${requireRuc?' · RUC '+rucMode:''}`);process.exit(0)
 }catch(error){
  last=error;onlyPrevious=onlyPrevious&&previousPending;
  // Extend only when every regular read was a valid response from the exact observed predecessor.
  // Any other error uses the unchanged normal budget, or aborts immediately in the extra window.
  if(attempt>=retries&&(!onlyPrevious||attempt===retries+6))break;
  const delay=Math.min(10000,1500*attempt);
  if(previous&&remaining()<=delay)break;
  if(attempt===retries)console.log('Worker-Override-Propagation: bestätigter Vorgänger; begrenzte zusätzliche Leseprüfung (max. 60 s gesamt).');
  await new Promise(r=>setTimeout(r,delay));
 }
}
throw last||new Error('Worker-Smoke fehlgeschlagen');
