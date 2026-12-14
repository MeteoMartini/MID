import assert from 'node:assert/strict';
import {readFile,writeFile,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire,stripTypeScriptTypes} from 'node:module';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {dirname,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export const DATA_BASE='https://meteomartini.github.io/MID-Data/';
const SHA=/^[a-f0-9]{64}$/;
export function expectedSnapshot(value){
 if(!SHA.test(value?.snapshotSha256??''))throw Error('Original publication snapshot identity required');
 return value.snapshotSha256;
}
export function verifyBrowserTrace(requests,responses,localOrigin){
 if(!/^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}$/.test(localOrigin)||!Array.isArray(requests)||!Array.isArray(responses)||requests.length>100||responses.length>100)throw Error('Browser trace bounds');
 const remote=requests.filter(r=>!r.url.startsWith(localOrigin+'/'));
 if(remote.length<4||remote.some(r=>r.method!=='GET'||!r.url.startsWith(DATA_BASE)||r.cookie||r.authorization))throw Error('Foreign or credentialed browser request');
 const publicResponses=responses.filter(r=>!r.url.startsWith(localOrigin+'/'));
 if(publicResponses.length!==remote.length||publicResponses.some(r=>!r.url.startsWith(DATA_BASE)||r.status!==200||r.cors!=='*'))throw Error('Public browser CORS/status evidence');
 for(const r of remote)if(publicResponses.filter(x=>x.url===r.url).length!==1)throw Error('Browser request/response identity');
 return {publicRequests:remote.length,credentialsOmitted:true,redirectsAccepted:false,corsWildcardVerified:true};
}
export function probeDocument(expected){
 if(!SHA.test(expected??''))throw Error('Snapshot SHA-256 required');
 return '<!doctype html><meta charset="utf-8"><title>MID public data browser qualification</title><pre id="result">Running</pre><script type="module">'+`
 import {readRucDataCatalog,rucDataObjectUrl} from '/catalog.mjs';
 const base=${JSON.stringify(DATA_BASE)},expected=${JSON.stringify(expected)};
 const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
 const canonical=v=>v&&typeof v==='object'?Array.isArray(v)?v.map(canonical):Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(Error('Browser admission deadline')),90000);
 try{
  const {meta,base:actualBase}=await readRucDataCatalog(controller.signal,base);
  if(actualBase!==base||meta.schema!=='mid.dwd.ruc.grid.v2')throw Error('Shipped reader contract');
  const request=async url=>{const r=await fetch(url,{signal:controller.signal,credentials:'omit',redirect:'error',cache:'no-store'});if(!r.ok||r.url!==url)throw Error('Public old-client response');return r;};
  const body=async(r,limit)=>{const reader=r.body?.getReader();if(!reader)throw Error('Missing public body');let total=0;const parts=[];try{for(;;){const x=await reader.read();if(x.done)break;total+=x.value.byteLength;if(total>limit){await reader.cancel();throw Error('Public body bound');}parts.push(x.value);}}finally{reader.releaseLock();}const b=new Uint8Array(total);let at=0;for(const p of parts){b.set(p,at);at+=p.byteLength;}return b;};
  const pointer=JSON.parse(new TextDecoder().decode(await body(await request(base+'latest.json'),8000000)));
  if(pointer.dataContract!=='ruc-schema-v1'||pointer.snapshot?.sha256!==expected)throw Error('Original public snapshot identity drift');
  const legacy={...pointer};for(const k of ['dataContract','snapshot','fastSnapshot'])delete legacy[k];
  if(JSON.stringify(canonical(legacy))!==JSON.stringify(canonical(meta)))throw Error('Old-client manifest changed');
  const stamp=Date.parse(meta.run+(/Z$|[+-]\\d\\d:\\d\\d$/.test(meta.run)?'':'Z')),age=Date.now()-stamp;
  if(!Number.isFinite(age)||age < -300000||age>14400000)throw Error('Original Full model freshness');
  const rows=[...(meta.pages?.objects??[])].filter(r=>Number.isSafeInteger(r.bytes)&&r.bytes>0&&r.bytes<=8000000).sort((a,b)=>a.bytes-b.bytes).slice(0,2);
  if(rows.length!==2)throw Error('Two bounded original objects required');
  for(const row of rows){const r=await request(rucDataObjectUrl(base,row.key)),b=await body(r,row.bytes);if(b.byteLength!==row.bytes||await hash(b)!==row.sha256)throw Error('Browser original object integrity');}
  window.__midProbe={state:'PASS',run:meta.run,expectedSnapshotSha256:expected,shippedCatalogReader:true,oldClientManifestEquivalent:true,verifiedOriginalObjects:rows.map(r=>({key:r.key,bytes:r.bytes,sha256:r.sha256})),ageMs:age};
 }catch(error){window.__midProbe={state:'FAIL',error:String(error?.message??error).slice(0,1000)};}finally{clearTimeout(timer);document.querySelector('#result').textContent=JSON.stringify(window.__midProbe,null,2);}
 `+'</script>';
}
async function main(){
 const publication=JSON.parse(await readFile(process.argv[2]||'publication.json','utf8')),expected=expectedSnapshot(publication);
 const root=resolve('.mid'),sourcePath=join(root,'src/rucDataCatalog.ts'),source=await readFile(sourcePath);
 if(source.length>100000)throw Error('Catalog reader source bound');
 const decoderSha=execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8',timeout:15000}).trim();
 if(!/^[a-f0-9]{40}$/.test(decoderSha))throw Error('Promoted reader source identity');
 const reader=stripTypeScriptTypes(source.toString('utf8'));
 const cli=await realpath(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8',timeout:90000,stdio:['ignore','pipe','inherit']}).trim());
 const require=createRequire(import.meta.url);assert.equal(require(join(dirname(cli),'package.json')).version,'1.56.1');const playwright=require(join(dirname(cli),'index.js'));
 const server=createServer((request,response)=>{
  if(request.method!=='GET'){response.writeHead(405).end();return;}
  if(request.url==='/'){response.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end(probeDocument(expected));return;}
  if(request.url==='/catalog.mjs'){response.writeHead(200,{'content-type':'text/javascript; charset=utf-8','cache-control':'no-store'}).end(reader);return;}
  response.writeHead(404).end();
 });
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
 const origin='http://127.0.0.1:'+server.address().port,engines=[];
 try{
  for(const [name,viewport] of [['chromium',{width:390,height:844}],['webkit',{width:1024,height:768}]]){
   const browser=await playwright[name].launch({headless:true,timeout:30000});
   try{
    const page=await browser.newPage({viewport}),requests=[],responses=[],pending=[];
    page.on('request',r=>pending.push(r.allHeaders().then(h=>requests.push({url:r.url(),method:r.method(),cookie:Boolean(h.cookie),authorization:Boolean(h.authorization)}))));
    page.on('response',r=>pending.push(r.allHeaders().then(h=>responses.push({url:r.url(),status:r.status(),cors:h['access-control-allow-origin']??null}))));
    await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:30000});await page.waitForFunction(()=>window.__midProbe!==undefined,{},{timeout:100000});
    const result=await page.evaluate(()=>window.__midProbe);await Promise.all(pending);assert.equal(result.state,'PASS',result.error);engines.push({engine:name,viewport,...result,...verifyBrowserTrace(requests,responses,origin)});
   }finally{await browser.close();}
  }
 }finally{await new Promise(ok=>server.close(ok));}
 const report={schema:'mid.data.browser-qualification.v1',scope:'public-target-reader-and-old-wire-only',snapshotSha256:expected,decoderSha,readerBlobSha:createHash('sha1').update('blob '+source.length+'\0').update(source).digest('hex'),engines,deviceQaVerified:false,sameOriginWorkerProxyVerified:false,productiveDataCutoverVerified:false,releaseAuthorized:false};
 await writeFile('browser-proof.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(report));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(error=>{console.error(error);process.exitCode=1;});
