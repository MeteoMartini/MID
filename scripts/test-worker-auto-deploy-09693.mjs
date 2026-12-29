import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,writeFile,mkdir,readdir,stat} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';import http from 'node:http';
const root=new URL('../',import.meta.url),workflow=await readFile(new URL('ci/github/workflows/install-mid.yml',root),'utf8'),mirror=await readFile(new URL('.github/workflows/install-mid.yml',root),'utf8'),prepare=await readFile(new URL('tools/cloudflare/prepare_worker_deploy.mjs',root),'utf8');
assert.equal(workflow,mirror,'Kanonischer und aktiver install-mid-Workflow müssen bytegleich sein.');
for(const file of ['ci/github/staged/browser-isolated-install-mid.yml','ci/github/staged/native-install-mid.yml','workflow-patches/install-mid.yml'])assert.equal(await readFile(new URL(file,root),'utf8'),workflow,'Aktiver Workflowspiegel muss bytegleich sein: '+file);
const priorProbe=workflow.indexOf('id: previous_worker_health'),staging=workflow.indexOf('id: staged_worker'),overrideProbe=workflow.indexOf('Neue 0-Prozent-Version über Cloudflare-Versionsoverride testen');
assert.ok(priorProbe>=0&&priorProbe<staging&&staging<overrideProbe,'Vorgänger-Health muss vor 0%-Staging gebunden werden.');
assert.ok(workflow.slice(priorProbe,staging).includes('--allow-existing-version --emit-version --retries 1'),'Vorgängerversion genau einmal lesend ermitteln, ohne Override.');
assert.ok(workflow.slice(overrideProbe,workflow.indexOf('Unverändertes main unmittelbar vor Worker-Live-Promotion prüfen')).includes('--previous-version "$PREVIOUS_WORKER_RELEASE"'),'Nur der 0%-Smoke darf den gebundenen Vorgänger für Edge-Propagation verwenden.');
for(const token of [
 'deploy_worker:','worker_changed: ${{ steps.worker_diff.outputs.changed }}','MID_WORKER_DEPLOY_ENABLED','MID_CLOUDFLARE_WORKER_NAME','CLOUDFLARE_API_TOKEN','CLOUDFLARE_ACCOUNT_ID',
 'cloudflare/wrangler-action@ebbaa1584979971c8614a24965b4405ff95890e0 # v4.0.0',"wranglerVersion: '4.125.0'",'--strict','--keep-vars','--experimental-provision=false','--experimental-auto-create=false',
 '@0%','@100%','Cloudflare-Versionsoverride','check_worker_health.mjs','Automatischer MID-Rollback','needs.deploy_worker.result == \'success\''
])assert.ok(workflow.includes(token),`Auto-Worker-Deploy-Vertrag fehlt: ${token}`);
for(const token of ['keep_vars:true','no_bundle:true','compatibility_date','kv_namespaces','r2_buckets','MID_RUC_BINDING_AUTO_APPROVED','Unbekannte/noch nicht sicher abgebildete Worker-Bindings','normalizePlacement','versions',"mkdtemp(path.join(os.tmpdir(),'mid-worker-deploy-'))","mode:0o600,flag:'wx'",'config_path=${out}','meta_path=${metaOut}'])assert.ok(prepare.includes(token),`Dynamische bzw. sicher temporäre Wrangler-Konfiguration fehlt: ${token}`);
for(const token of ['steps.remote_worker.outputs.config_path','steps.remote_worker.outputs.meta_path'])assert.ok(workflow.includes(token),`Workflow konsumiert den sicheren temporären Pfad nicht: ${token}`);
assert.ok(workflow.includes('Gespiegelte Worker-Konfiguration ohne Geheimnisse prüfen'),'Metadatenprüfung muss als eigener Folgeschritt laufen.');
assert.ok(workflow.includes('META_PATH: ${{ steps.remote_worker.outputs.meta_path }}'),'Folgeschritt muss den erst nach Abschluss verfügbaren meta_path als Env übernehmen.');
assert.ok(!workflow.includes('export META_PATH="${{ steps.remote_worker.outputs.meta_path }}"'),'Ein Step darf sein eigenes GitHub-Output nicht vor Schrittende konsumieren.');
assert.ok(!prepare.includes("process.argv[2]||'/tmp/")&&!workflow.includes('/tmp/mid-wrangler-worker.json')&&!workflow.includes('/tmp/mid-worker-deploy-meta.json'),'Vorhersagbare /tmp-Dateien dürfen nicht mehr verwendet werden.');
assert.ok(!workflow.includes('wrangler deploy\n'),'Direkter wrangler deploy darf den 0%-Smoke-Vertrag nicht umgehen.');

const temp=await mkdtemp(path.join(os.tmpdir(),'mid-worker-deploy-'));
try{
 const oldFile=path.join(temp,'old.js'),newFile=path.join(temp,'new.js'),outFile=path.join(temp,'out.txt');
 await writeFile(oldFile,"const WORKER_VERSION='1.0.0';\nexport default {fetch(){return 1}}\n");
 await writeFile(newFile,"const WORKER_VERSION='1.0.1';\nexport default {fetch(){return 1}}\n");
 let result=await run(process.execPath,['tools/cloudflare/worker_semantic_diff.mjs',oldFile,newFile],{GITHUB_OUTPUT:outFile});assert.equal(result.code,0);assert.match(await readFile(outFile,'utf8'),/changed=false/);
 await writeFile(newFile,"const WORKER_VERSION='1.0.1';\nexport default {fetch(){return 2}}\n");await writeFile(outFile,'');
 result=await run(process.execPath,['tools/cloudflare/worker_semantic_diff.mjs',oldFile,newFile],{GITHUB_OUTPUT:outFile});assert.equal(result.code,0);assert.match(await readFile(outFile,'utf8'),/changed=true/);
 const wrOut=path.join(temp,'wrangler.jsonl'),ghOut=path.join(temp,'gh.txt'),vid='11111111-2222-3333-4444-555555555555';await writeFile(wrOut,JSON.stringify({type:'version-upload',version_id:vid})+'\n');
 result=await run(process.execPath,['tools/cloudflare/parse_wrangler_output.mjs',wrOut],{GITHUB_OUTPUT:ghOut});assert.equal(result.code,0);assert.match(await readFile(ghOut,'utf8'),new RegExp(vid));
 await writeFile(ghOut,'');
 const realWranglerStdout=`Total Upload: 665.05 KiB / gzip: 175.91 KiB\nUploaded mid-data-proxy (0.52 sec)\nWorker Version ID: ${vid}\nTo deploy this version to production traffic use the command wrangler versions deploy\n`;
 result=await run(process.execPath,['tools/cloudflare/parse_wrangler_output.mjs'],{GITHUB_OUTPUT:ghOut,WRANGLER_COMMAND_OUTPUT:realWranglerStdout});assert.equal(result.code,0,result.stderr);assert.match(await readFile(ghOut,'utf8'),new RegExp(vid));

 const originalFetch=globalThis.fetch,argv=process.argv,env={...process.env};
 await writeFile(ghOut,'');
 process.env.CLOUDFLARE_ACCOUNT_ID='abc';process.env.CLOUDFLARE_API_TOKEN='secret-token';process.env.MID_CLOUDFLARE_WORKER_NAME='mid-worker';process.env.MID_RUC_R2_BUCKET='mid-ruc-data';process.env.MID_RUC_BINDING_AUTO_APPROVED='true';process.env.GITHUB_OUTPUT=ghOut;
 globalThis.fetch=async url=>new Response(JSON.stringify({success:true,result:String(url).endsWith('/settings')?{compatibility_date:'2026-08-01',compatibility_flags:['nodejs_compat'],placement:{},bindings:[{name:'MID_PUSH_SUBSCRIPTIONS',type:'kv_namespace',namespace_id:'0123456789abcdef0123456789abcdef'},{name:'SECRET',type:'secret_text',text:'must-not-leak'},{name:'VISIBLE',type:'plain_text',text:'must-not-leak'}]}:{deployments:[{id:'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',versions:[{version_id:'aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb',percentage:100}]}]}}),{status:200,headers:{'content-type':'application/json'}});
 await import(`../tools/cloudflare/prepare_worker_deploy.mjs?test=${Date.now()}`);
 const outputs=Object.fromEntries((await readFile(ghOut,'utf8')).trim().split('\n').map(line=>{const at=line.indexOf('=');return[line.slice(0,at),line.slice(at+1)]})),configPath=outputs.config_path,metaPath=outputs.meta_path;
 assert.ok(configPath.startsWith(path.join(os.tmpdir(),'mid-worker-deploy-'))&&metaPath.startsWith(path.dirname(configPath)+path.sep),'Generierte Dateien müssen in demselben zufälligen privaten Temp-Verzeichnis liegen.');
 const config=JSON.parse(await readFile(configPath,'utf8')),meta=JSON.parse(await readFile(metaPath,'utf8')),serialized=JSON.stringify({config,meta});
 assert.deepEqual(config.compatibility_flags,['nodejs_compat']);
 assert.equal(config.keep_vars,true);assert.equal(config.no_bundle,true);assert.equal('placement' in config,false,'Leeres Remote-Placement darf nicht als placement:{} an Wrangler gehen.');assert.equal(path.isAbsolute(config.main),true,'Temporäre Wrangler-Konfiguration muss einen absoluten Worker-Einstiegspfad verwenden.');assert.equal(config.main,path.resolve('worker/metar-proxy.js'),'Worker-Einstiegspfad muss auf den ausgecheckten Release zeigen, nicht relativ zur /tmp-Konfiguration aufgelöst werden.');assert.equal(config.kv_namespaces[0].binding,'MID_PUSH_SUBSCRIPTIONS');assert.equal(config.r2_buckets[0].binding,'MID_DWD_RUC_DATA');assert.ok(!serialized.includes('must-not-leak'),'Plaintext-/Secretwerte dürfen nie in generierte Dateien gelangen.');
 await rm(outputs.temp_dir,{recursive:true,force:true});
 globalThis.fetch=originalFetch;process.argv=argv;for(const key of Object.keys(process.env))if(!(key in env))delete process.env[key];Object.assign(process.env,env);

 const server=http.createServer((req,res)=>{res.setHeader('content-type','application/json');const url=new URL(req.url,'http://localhost');if(url.searchParams.get('mode')==='ruc-health')res.end(JSON.stringify({configured:true,ready:true,fresh:true,schemaValid:true,backend:'pages',run:'2026-08-29T18:00',pointCount:542040,timeCount:15,epsMemberCount:20,version:'0.9.69.5'}));else res.end(JSON.stringify({ok:true,version:'0.9.69.5'}));});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const port=server.address().port;result=await run(process.execPath,['tools/cloudflare/check_worker_health.mjs','--url',`http://127.0.0.1:${port}/`,'--expected-version','0.9.69.5','--worker','mid-worker','--version-id',vid,'--require-ruc-ready','--retries','1']);server.close();assert.equal(result.code,0,result.stderr);
 // A cache keyed by URL can retain the old 180s health response even after the deployment mapping changes.
 // The actual CLI must make each health/RUC read independently identifiable while preserving the exact override.
 const smokeRequests=[],oldHealth={ok:true,version:'2026.12.28.4'},newHealth={ok:true,version:'2026.12.29.3'};
 const cached=new Map([['/?mode=health',oldHealth]]);
 const freshnessServer=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),mode=url.searchParams.get('mode');
  smokeRequests.push({url:req.url,mode,override:req.headers['cloudflare-workers-version-overrides'],cache:req.headers['cache-control']});
  res.setHeader('content-type','application/json');res.setHeader('cache-control','public, max-age=180');res.setHeader('cf-ray','1234567890abcdef-FRA');res.setHeader('cf-cache-status','HIT');res.setHeader('age','11');
  if(!cached.has(req.url))cached.set(req.url,mode==='ruc-health'?{configured:true,ready:true,fresh:true,schemaValid:true,backend:'pages',run:'2026-12-29T08:00',pointCount:1,timeCount:4,epsMemberCount:2,version:newHealth.version}:smokeRequests.length===1?oldHealth:newHealth);
  res.end(JSON.stringify(cached.get(req.url)));
 });await new Promise(resolve=>freshnessServer.listen(0,'127.0.0.1',resolve));
 try{
  result=await run(process.execPath,['tools/cloudflare/check_worker_health.mjs','--url',`http://127.0.0.1:${freshnessServer.address().port}/`,'--expected-version',newHealth.version,'--worker','mid-worker','--version-id',vid,'--require-ruc-ready','--retries','2']);
  assert.equal(result.code,0,'Ein unverändert cachebarer alter Health-Key darf die frische Override-Prüfung nicht blockieren: '+result.stderr);
  assert.deepEqual(smokeRequests.map(r=>r.mode),['health','health','ruc-health']);
  assert.equal(new Set(smokeRequests.map(r=>r.url)).size,3);
  const proof=result.stdout.split('\n').filter(line=>line.startsWith('{"smoke":')).map(JSON.parse);
  assert.deepEqual(proof.map(r=>[r.smoke,r.status,r.version]),[['health',200,oldHealth.version],['health',200,newHealth.version],['ruc-health',200,newHealth.version]]);
  assert.ok(proof.every(r=>r.cfRay==='1234567890abcdef-FRA'&&r.cfCacheStatus==='HIT'&&r.age==='11'&&r.cacheControl==='public, max-age=180'));
  // Only a version actually observed before 0%-staging is admitted to the bounded extra read window.
  smokeRequests.length=0;cached.clear();
  const baselineOut=path.join(temp,'previous-worker-health.txt');
  result=await run(process.execPath,['tools/cloudflare/check_worker_health.mjs','--url',`http://127.0.0.1:${freshnessServer.address().port}/`,'--allow-existing-version','--emit-version','--retries','1'],{GITHUB_OUTPUT:baselineOut});
  assert.equal(result.code,0,result.stderr);
  assert.equal(await readFile(baselineOut,'utf8').catch(()=> ''),'worker_version=2026.12.28.4\n');
  assert.equal(smokeRequests.length,1);assert.equal(smokeRequests[0].override,undefined);
  smokeRequests.length=0;cached.clear();
  result=await run(process.execPath,['tools/cloudflare/check_worker_health.mjs','--url',`http://127.0.0.1:${freshnessServer.address().port}/`,'--expected-version',newHealth.version,'--worker','mid-worker','--version-id',vid,'--previous-version',oldHealth.version,'--require-ruc-ready','--retries','1']);
  assert.equal(result.code,0,'Die beobachtete alte Version darf nur lesend auf Edge-Propagation warten: '+result.stderr);
  assert.deepEqual(smokeRequests.map(r=>r.mode),['health','health','ruc-health']);
  smokeRequests.length=0;cached.clear();
  result=await run(process.execPath,['tools/cloudflare/check_worker_health.mjs','--url',`http://127.0.0.1:${freshnessServer.address().port}/`,'--expected-version',newHealth.version,'--worker','mid-worker','--version-id',vid,'--previous-version','2026.12.28.5','--retries','1']);
  assert.notEqual(result.code,0,'Eine andere als die beobachtete Vorgängerversion darf keine zusätzliche Wartezeit erhalten');
  assert.equal(smokeRequests.length,1);
  assert.ok(smokeRequests.every(r=>r.override===`mid-worker="${vid}"`&&/no-store/.test(r.cache||'')&&/no-cache/.test(r.cache||'')));
 }finally{freshnessServer.close();}
 let mixedRequests=0;const mixedServer=http.createServer((req,res)=>{mixedRequests++;
  const mode=new URL(req.url,'http://localhost').searchParams.get('mode');res.setHeader('content-type','application/json');
  res.end(JSON.stringify(mode==='ruc-health'?{configured:true,ready:true,fresh:true,schemaValid:true,backend:'pages',run:'2026-12-29T08:00',pointCount:1,timeCount:4,epsMemberCount:2,version:oldHealth.version}:newHealth));
 });await new Promise(resolve=>mixedServer.listen(0,'127.0.0.1',resolve));
 try{
  result=await run(process.execPath,['tools/cloudflare/check_worker_health.mjs','--url',`http://127.0.0.1:${mixedServer.address().port}/`,'--expected-version',newHealth.version,'--worker','mid-worker','--version-id',vid,'--previous-version',oldHealth.version,'--require-ruc-ready','--retries','1']);
  assert.equal(mixedRequests,2);
  assert.notEqual(result.code,0,'RUC-Health einer anderen Worker-Version darf den Override-Smoke nicht erfüllen');
  assert.match(result.stderr,/ruc-health meldet 2026\.12\.28\.4 statt 2026\.12\.29\.3/);
 }finally{mixedServer.close();}
 const staleServer=http.createServer((req,res)=>{res.setHeader('content-type','application/json');const url=new URL(req.url,'http://localhost');if(url.searchParams.get('mode')==='ruc-health')res.end(JSON.stringify({configured:true,ready:false,fresh:false,schemaValid:true,backend:'pages',run:'2026-08-29T12:00',generatedAt:'2026-08-29T12:10:00Z',ageHours:6.5,pointCount:542040,timeCount:15,epsMemberCount:20,reason:'RUC-Lauf nicht frisch',version:'0.9.69.5'}));else res.end(JSON.stringify({ok:true,version:'0.9.69.5'}));});await new Promise(resolve=>staleServer.listen(0,'127.0.0.1',resolve));
 const stalePort=staleServer.address().port;result=await run(process.execPath,['tools/cloudflare/check_worker_health.mjs','--url',`http://127.0.0.1:${stalePort}/`,'--expected-version','0.9.69.5','--worker','mid-worker','--version-id',vid,'--require-ruc-ready','--retries','1']);staleServer.close();assert.equal(result.code,0,result.stderr);assert.match(result.stderr,/bootstrap-sicher/);
 const brokenServer=http.createServer((req,res)=>{res.setHeader('content-type','application/json');const url=new URL(req.url,'http://localhost');if(url.searchParams.get('mode')==='ruc-health')res.end(JSON.stringify({configured:true,ready:false,fresh:false,schemaValid:false,backend:'pages',run:'2026-08-29T12:00',pointCount:542040,timeCount:15,epsMemberCount:20,reason:'Schema\/Pages-Profil ungültig',version:'0.9.69.5'}));else res.end(JSON.stringify({ok:true,version:'0.9.69.5'}));});await new Promise(resolve=>brokenServer.listen(0,'127.0.0.1',resolve));
 const brokenPort=brokenServer.address().port;result=await run(process.execPath,['tools/cloudflare/check_worker_health.mjs','--url',`http://127.0.0.1:${brokenPort}/`,'--expected-version','0.9.69.5','--worker','mid-worker','--version-id',vid,'--require-ruc-ready','--retries','1']);brokenServer.close();assert.notEqual(result.code,0,'Ungültiges RUC-Schema darf trotz Stale-Bootstrap nicht akzeptiert werden');
}finally{await rm(temp,{recursive:true,force:true})}
console.log('Automatischer Worker-Deploy: 0%-Smoke, Promotion, Rollback, Remote-Binding-Spiegel und Health-Vertrag geprüft.');

function run(command,args,extraEnv={}){return new Promise(resolve=>{const child=spawn(command,args,{cwd:new URL('../',import.meta.url),env:{...process.env,...extraEnv},stdio:['ignore','pipe','pipe']});let stdout='',stderr='';child.stdout.on('data',d=>stdout+=d);child.stderr.on('data',d=>stderr+=d);child.on('close',code=>resolve({code,stdout,stderr}))})}


// RC133: exercise the actual full module with native filesystem/output writes and mocked GETs.
await verifyRemoteInventoryAdmission();
async function verifyRemoteInventoryAdmission(){
 const root=await mkdtemp(path.join(os.tmpdir(),'mid-worker-inventory-fixtures-'));let counter=0;
 const modulePath=path.join(root,'prepare.mjs');await writeFile(modulePath,prepare);
 try{
const base=()=>({settings:{success:true,result:{compatibility_date:'2026-08-01',bindings:[]}},deployments:{success:true,result:{deployments:[{id:'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',versions:[{version_id:'aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb',percentage:100}]}]}}});
async function execute(fixture){
 const cwd=process.cwd();
 const temp=path.join(root,String(++counter));await mkdir(temp);const env={...process.env},argv=process.argv,fetch=globalThis.fetch,log=console.log;
 const calls=[],logs=[];let error=null,outputs='',config=null,meta=null;
 try{
  process.chdir(temp);
  await mkdir('contracts');
  await writeFile('contracts/ruc-data-publisher.json',JSON.stringify({repository:'MeteoMartini/MID-Data',publisherSha:'a'.repeat(40),activationQualified:fixture.activationQualified??true}));
  Object.assign(process.env,{TMPDIR:temp,MID_RUC_DATA_PLANE_MODE:fixture.dataMode??'',CLOUDFLARE_ACCOUNT_ID:'synthetic-account',CLOUDFLARE_API_TOKEN:'synthetic-secret-no-leak',MID_CLOUDFLARE_WORKER_NAME:'synthetic-worker',MID_RUC_R2_BUCKET:'synthetic-ruc',MID_RUC_BINDING_AUTO_APPROVED:'true',GITHUB_OUTPUT:path.join(temp,'github-output')});
  process.argv=[process.execPath,modulePath];console.log=(...args)=>logs.push(args.join(' '));
  globalThis.fetch=async (url,options)=>{calls.push({url:String(url),method:options?.method??'GET'});const key=String(url).endsWith('/settings')?'settings':'deployments';return new Response(fixture.malformed?'not json':JSON.stringify(fixture[key]),{status:fixture.status??200});};
  try{await import(pathToFileURL(modulePath).href+'?case='+counter);}catch(e){error=e.message;}
  try{outputs=await readFile(process.env.GITHUB_OUTPUT,'utf8');const kv=Object.fromEntries(outputs.trim().split('\n').map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1)]}));config=JSON.parse(await readFile(kv.config_path,'utf8'));meta=JSON.parse(await readFile(kv.meta_path,'utf8'));}catch{}
  const generated=[];for(const entry of await readdir(temp,{withFileTypes:true}))if(entry.isDirectory()&&entry.name.startsWith('mid-worker-deploy-'))generated.push(...await readdir(path.join(temp,entry.name)));
  assert.equal(calls.length,2);assert.ok(calls.every(c=>c.method==='GET'));assert.ok(!JSON.stringify({error,config,meta,logs,outputs}).includes('synthetic-secret-no-leak'));
  if(error){assert.equal(outputs,'');assert.deepEqual(generated,[]);}
  else{
   const kv=Object.fromEntries(outputs.trim().split('\n').map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1)]}));
   assert.equal((await stat(kv.temp_dir)).mode&0o777,0o700);
   for(const p of [kv.config_path,kv.meta_path])assert.equal((await stat(p)).mode&0o777,0o600);
   assert.ok(!JSON.stringify({config,meta}).includes('redacted'));
  }
  return {error,config,meta};
 }finally{process.chdir(cwd);globalThis.fetch=fetch;console.log=log;process.argv=argv;for(const k of Object.keys(process.env))if(!(k in env))delete process.env[k];Object.assign(process.env,env);}
}
const cases=[];const add=(name,mutate,valid=false)=>cases.push({name,mutate,valid});
add('empty explicit bindings',()=>{},true);
add('resource and secret parity',f=>{f.settings.result.bindings=[{name:'KV',type:'kv_namespace',namespace_id:'123'},{name:'SECRET',type:'secret_text',text:'redacted'},{name:'TEXT',type:'plain_text',text:'redacted'},{name:'JSON',type:'json',json:'redacted'},{name:'DB',type:'d1',database_id:'id'},{name:'SERVICE',type:'service',service:'service'},{name:'AE',type:'analytics_engine',dataset:'dataset'},{name:'VEC',type:'vectorize',index_name:'index'},{name:'HD',type:'hyperdrive',id:'id'}]},true);
add('existing RUC R2',f=>{f.settings.result.bindings=[{name:'MID_DWD_RUC_DATA',type:'r2_bucket',bucket_name:'synthetic-ruc'}]},true);
for(const v of [undefined,null,'100','bad',[100],99.9999,100.0001,50])add('percentage '+JSON.stringify(v),f=>{f.deployments.result.deployments[0].versions[0].percentage=v;});
for(const key of ['version_id','id'])for(const v of [undefined,'','aaaaaaaaaaaaaaaaaaaa',123])add(key+' '+v,f=>{const row=f.deployments.result.deployments[0];if(key==='id')row.id=v;else row.versions[0].version_id=v;});
for(const v of [undefined,null,{},''])add('bindings '+JSON.stringify(v),f=>{f.settings.result.bindings=v;});
for(const v of [null,{}, {name:'A'}, {type:'plain_text'}, {name:123,type:'plain_text'}, {name:' A',type:'plain_text'}, {name:'A\n',type:'plain_text'}, {name:'A',type:'plain_text '}, {name:'A',type:123}])add('bad binding '+JSON.stringify(v),f=>{f.settings.result.bindings=[v];});
add('duplicate names',f=>{f.settings.result.bindings=[{name:'DUP',type:'plain_text'},{name:'DUP',type:'secret_text'}]});
add('reserved RUC wrong type',f=>{f.settings.result.bindings=[{name:'MID_DWD_RUC_DATA',type:'plain_text'}]});
for(const key of ['settings','deployments'])for(const success of [undefined,'true',false])add(key+' success '+success,f=>{f[key].success=success;});
add('raw settings envelope',f=>{f.settings=f.settings.result;});
add('raw deployment array',f=>{f.deployments={success:true,result:f.deployments.result.deployments};});
add('HTTP500 secret error',f=>{f.status=500;f.settings.errors=[{message:'synthetic-secret-no-leak'}];});


  let passed=0;
  for(const t of cases){const fixture=base();t.mutate(fixture);const result=await execute(fixture);assert.equal(!result.error,t.valid,t.name);passed++;}
  const independent=base();
  independent.dataMode='independent-v1';
  independent.settings.result.compatibility_date='2026-07-19';
  independent.settings.result.compatibility_flags=['nodejs_compat'];
  let independentResult=await execute(independent);
  assert.equal(independentResult.error,null);
  assert.equal(independentResult.config.compatibility_date,'2026-07-19');
  assert.deepEqual(independentResult.config.compatibility_flags,['nodejs_compat','fetch_redirect_error']);
  assert.equal(independentResult.config.vars.MID_RUC_DATA_PLANE_MODE,'independent-v1');

  independent.settings.result.compatibility_flags=['fetch_redirect_error'];
  independentResult=await execute(independent);
  assert.deepEqual(independentResult.config.compatibility_flags,['fetch_redirect_error']);
  independent.settings.result.compatibility_flags=['no_fetch_redirect_error'];
  independentResult=await execute(independent);
  assert.match(independentResult.error,/explicit remote opt-out retained/);
  independent.settings.result.compatibility_flags=[];
  independent.activationQualified=false;
  independentResult=await execute(independent);
  assert.match(independentResult.error,/Independent data publisher authority missing/);

  const legacy=await execute(base());
  assert.equal(Object.hasOwn(legacy.config,'compatibility_flags'),false);
  console.log(`Remote Worker-Inventar: ${passed} native Modul-/FS-Fälle bestanden; nur gemockte GETs, kein Live-Deploy.`);
 }finally{await rm(root,{recursive:true,force:true})}
}
