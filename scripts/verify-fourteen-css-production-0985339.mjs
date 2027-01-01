import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
const root=resolve(import.meta.dirname,'..');
const cli=await realpath(process.env.MID_PLAYWRIGHT_CLI||execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8',timeout:90000,stdio:['ignore','pipe','inherit']}).trim());
const require=createRequire(import.meta.url),engines=require(join(dirname(dirname(cli)),'playwright'));
assert.equal(require(join(dirname(cli),'package.json')).version,'1.56.1','Pinned browser runner required');
const browserNames=(process.env.GITHUB_ACTIONS==='true'?'chromium,webkit':process.env.MID_CSS_BROWSER_ENGINES||'chromium,webkit').split(',');
async function verifyOfflineModule(browser,name){
 const html=await readFile(join(root,'dist/index.html'),'utf8');
 const modulePath=[...html.matchAll(/<link rel="mid-offline" href="\.\/([^"]+)"/g)].map(m=>m[1]);
 // Bind offline acceptance to the renderers actually imported by ForecastCockpit.
 const modules=[['ForecastWeatherPhases','ForecastWeatherPhases','Trend'],['ForecastWorkspace','ForecastWorkspace','ForecastWorkspace']].map(([chunk,renderer,styles])=>{
  const entry=modulePath.find(p=>new RegExp(chunk+'-.*\\.js$').test(p));
  const css=modulePath.find(p=>new RegExp(styles+'-.*\\.css$').test(p));
  assert.ok(entry&&css,'Built shell must declare deferred JS and CSS for '+chunk);
  return {entry,css,renderer};
 });
 const server=createServer(async(req,res)=>{try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(pathname==='/__offline_qa.html'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Offline module QA</title>');return}
  const file=resolve(root,'dist','.'+(pathname==='/'?'/index.html':pathname));
  assert.ok(file.startsWith(join(root,'dist')+'/'));
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.json')?'application/json':file.endsWith('.html')?'text/html':'application/octet-stream');
  res.end(await readFile(file));
 }catch{res.statusCode=404;res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}/`,context=await browser.newContext(),page=await context.newPage();
 try{
  await page.goto(url+'__offline_qa.html');
  await page.evaluate(async()=>{await navigator.serviceWorker.register('/service-worker.js');await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))});
  for(const path of modulePath)assert.ok(await page.evaluate(async p=>Boolean(await caches.match(new URL(p,location.href).href)),path),'Offline cache missing '+path);
  // Browser offline emulation alone can still allow SW-originated network calls.
  // Shut down the real server to prove that a first module open uses cached bytes.
  await new Promise(r=>{server.close(r);server.closeAllConnections()});
  const results=await page.evaluate(async modules=>{
   const results=[];
   for(const {entry,css,renderer} of modules){
    const module=await import('/'+entry);
    const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='/'+css;
    await new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=reject;document.head.append(sheet)});
    results.push({name:renderer,renderer:typeof module[renderer],cssRules:sheet.sheet.cssRules.length});
   }
   return results;
  },modules);
  for(const result of results){assert.equal(result.renderer,'function',result.name+' must import offline');assert.ok(result.cssRules>0,result.name+' stylesheet must load offline');}
  console.log(`[css-parity] ${name}: both actual deferred forecast renderers and stylesheets passed with real server shut down`);
 }finally{await context.close();if(server.listening)await new Promise(r=>{server.close(r);server.closeAllConnections()})}
}
for(const name of browserNames){
 const browser=await engines[name].launch({headless:true,args:name==='chromium'?['--no-sandbox']:[],timeout:30000});
 try{await verifyOfflineModule(browser,name)}finally{await browser.close()}
}
