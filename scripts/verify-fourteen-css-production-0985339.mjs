import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {mkdtemp,writeFile,readFile,symlink,mkdir,rm,realpath} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,dirname} from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {build} from 'vite';
import react from '@vitejs/plugin-react';
const root=resolve(import.meta.dirname,'..'),reference=resolve(process.env.MID_CSS_PARITY_BASE||root);
console.log('[css-parity] resolving pinned Playwright 1.56.1 CLI');
const cli=await realpath(process.env.MID_PLAYWRIGHT_CLI||execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8',timeout:90000,stdio:['ignore','pipe','inherit']}).trim());
console.log('[css-parity] resolved pinned Playwright CLI');
const require=createRequire(import.meta.url),engines=require(join(dirname(dirname(cli)),'playwright'));
assert.equal(require(join(dirname(cli),'package.json')).version,'1.56.1','Pinned browser runner required');
const browserNames=(process.env.GITHUB_ACTIONS==='true'?'chromium,webkit':process.env.MID_CSS_BROWSER_ENGINES||'chromium,webkit').split(',');
console.log('[css-parity] browser preparation is a separate CI step; actual Chromium/WebKit launch is mandatory');
const temp=await mkdtemp(join(tmpdir(),'mid-css-production-'));
const rows=Array.from({length:14},(_,i)=>({date:`2026-10-${String(i+7).padStart(2,'0')}`,meanDayTemperature:12,regimeText:i<4?'Ruhig':'Regen',bestMax:18+i/3,bestMin:6+i/4,maxLow:14,maxQ25:15,maxQ75:19,maxHigh:23,minLow:2,minQ25:4,minQ75:7,minHigh:9,ensembleAvailable:false,assessment:{agreement:'high',confidenceScore:90,dataQuality:'good',limiting:[]}}));
async function fixture(project,name,baseline){
 const dir=join(temp,name);await mkdir(dir);await symlink(join(root,'node_modules'),join(dir,'node_modules'));
 // Reconstruct Stable's last eager stylesheet without requiring an old checkout in CI.
 let css=await readFile(join(project,'src/midPresentation.css'),'utf8');
 if(baseline&&!css.includes('[data-fourteen-development]'))css+='\n'+await readFile(join(project,'src/midC28MapPhase.css'),'utf8');
 await writeFile(join(dir,'base.css'),css);
 await writeFile(join(dir,'index.html'),'<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/entry.jsx"></script></body></html>');
 await writeFile(join(dir,'entry.jsx'),`import React,{lazy,Suspense,useState} from 'react';import{createRoot}from'react-dom/client';import './base.css';import '${project}/src/horizonInstruments.css';const Panel=lazy(()=>import('${project}/src/FourteenDayDevelopment.tsx').then(m=>({default:m.FourteenDayDevelopment})));const theme=new URLSearchParams(location.search).get('theme');document.documentElement.dataset.theme=theme;document.documentElement.dataset.midDesign='next';function QA(){const[open,setOpen]=useState(false);return <main className="app"><button id="open" onClick={()=>setOpen(v=>!v)}>Entwicklung öffnen</button>{open&&<Suspense fallback={<p role="status">Laden</p>}><Panel series={new URLSearchParams(location.search).get('qa')==='mixed'?${JSON.stringify(rows.map((row,i)=>({...row,ensembleAvailable:i!==4})))}:${JSON.stringify(rows)}}/></Suspense>}</main>}createRoot(document.getElementById('root')).render(<QA/>);`);
 await build({root:dir,configFile:false,plugins:[baseline&&{name:'stable-development-css-reference',enforce:'pre',transform(code,id){if(id===join(project,'src/FourteenDayDevelopment.tsx'))return code.replace("import './midC28MapPhase.css';\n",'');}},react()],logLevel:'error',build:{outDir:'dist',target:'es2020',cssMinify:'lightningcss',minify:'oxc',reportCompressedSize:false}});
 let cssRequests=0;const server=createServer(async(req,res)=>{try{const path=resolve(dir,'dist','.'+(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));assert.ok(path.startsWith(join(dir,'dist')+'/'));const file=path.endsWith('/')?join(path,'index.html'):path;if(/FourteenDayDevelopment-.*\.css$/.test(file))cssRequests++;res.setHeader('Cache-Control',file.endsWith('.html')?'no-store':'public, max-age=31536000, immutable');res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(await readFile(file));}catch{res.statusCode=404;res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));return {server,cssRequests:()=>cssRequests,url:`http://127.0.0.1:${server.address().port}/`};
}
async function verifyOfflineModule(browser,name){
 const html=await readFile(join(root,'dist/index.html'),'utf8');
 const modulePath=[...html.matchAll(/<link rel="mid-offline" href="\.\/([^"]+)"/g)].map(m=>m[1]);
 // Bind offline acceptance to the renderers actually imported by ForecastCockpit.
 // The retired FourteenDayDevelopment export is tree-shaken from the app build.
 const modules=[['FourteenDayDevelopment','ForecastWeatherPhases'],['ForecastWorkspace','ForecastWorkspace']].map(([chunk,renderer])=>{
  const entry=modulePath.find(p=>new RegExp(chunk+'-.*\\.js$').test(p));
  const css=modulePath.find(p=>new RegExp(chunk+'-.*\\.css$').test(p));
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
// A settled DOM tree is not proof that WebKit has completed raster painting,
 // especially immediately after an SVG keyboard action and deferred font load.
 // Require two *identical consecutive* screenshots of EACH renderer before
 // comparing the exact unmodified screenshot bytes across renderer variants.
 async function stableScreenshot(page,label){
  let previous=null;
  for(let attempt=0;attempt<8;attempt++){
   await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))});
   const current=await page.locator('[data-fourteen-development]').screenshot({animations:'disabled'});
   if(previous&&current.equals(previous))return current;
   previous=current;
  }
  throw new Error(label+': no stable raster after eight real browser frames');
 }
 async function printPixelMismatch(page,label,images){
  try{
   const result=await page.evaluate(async encoded=>{
    const canvases=await Promise.all(encoded.map(async str=>{
     const blob=new Blob([Uint8Array.from(atob(str),char=>char.charCodeAt(0))],{type:'image/png'});
     const bitmap=await createImageBitmap(blob);
     const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
     const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);
     return {width:bitmap.width,height:bitmap.height,data:ctx.getImageData(0,0,bitmap.width,bitmap.height).data};
    }));
    const [a,b]=canvases;
    if(a.width!==b.width||a.height!==b.height)return {sizeMismatch:[[a.width,a.height],[b.width,b.height]]};
    let pixels=0,first=null,minX=a.width,minY=a.height,maxX=-1,maxY=-1;
    for(let i=0;i<a.data.length;i+=4){
     if(a.data[i]===b.data[i]&&a.data[i+1]===b.data[i+1]&&a.data[i+2]===b.data[i+2]&&a.data[i+3]===b.data[i+3])continue;
     const p=i/4,x=p%a.width,y=Math.floor(p/a.width);pixels++;
     if(!first)first={x,y,active:[...a.data.slice(i,i+4)],reference:[...b.data.slice(i,i+4)]};
     minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    }
    return {dimensions:[a.width,a.height],differingPixels:pixels,bounds:pixels?{minX,minY,maxX,maxY}:null,first};
   },images.map(buffer=>buffer.toString('base64')));
   console.error('[css-parity] exact screenshot mismatch diagnostics '+JSON.stringify({label,...result}));
  }catch(e){console.error('[css-parity] screenshot mismatch diagnostic unavailable: '+String(e))}
 }
let active,stable,cases=0;
async function snapshot(page){return page.locator('[data-fourteen-development]').evaluate(el=>[...el.querySelectorAll('*')].map(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect();return {tag:n.tagName,text:n.children.length?'':n.textContent,box:[r.x,r.y,r.width,r.height].map(v=>Math.round(v*100)/100),style:['display','color','backgroundColor','fontSize','fontWeight','lineHeight','padding','margin','border','borderRadius','gridTemplateColumns','gap','fill','stroke','opacity'].map(k=>s[k])};}));}
async function settledSnapshot(page,label){
 // WebKit can complete JS rendering before deferred CSS/font layout has settled.
 // Require three identical sampled layouts after explicit animation frames;
 // never relax computed parity or pixel equality.
 let previous=null,unchanged=0;
 for(let attempt=0;attempt<18;attempt++){
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const current=await snapshot(page);
  if(previous&&isDeepStrictEqual(previous,current))unchanged++;else unchanged=0;
  if(unchanged>=2)return current;
  previous=current;
  await page.waitForTimeout(70);
 }
 throw new Error(label+': deferred CSS/font layout did not reach a stable geometry');
}
try{
 console.log('[css-parity] building isolated release/reference production fixtures');
 active=await fixture(root,'active',false);stable=await fixture(reference,'stable',true);
 console.log('[css-parity] both production fixtures built');
 for(const name of browserNames){console.log(`[css-parity] launching ${name}`);const browser=await engines[name].launch({headless:true,args:name==='chromium'?['--no-sandbox']:[],timeout:30000});console.log(`[css-parity] ${name} running`);try{
 await verifyOfflineModule(browser,name);
 for(const [width,height]of [[320,568],[390,844],[430,932],[844,390],[834,1194],[1194,834],[1440,900]])for(const theme of ['light','dark','high-contrast']){
  console.log(`[css-parity] ${name} ${width}x${height} ${theme} starting`);
  const contexts=await Promise.all([active,stable].map(async(target)=>{const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(30000);page.setDefaultNavigationTimeout(30000);page.on('pageerror',e=>errors.push(e.message));await page.goto(target.url+'?theme='+theme);await page.locator('#open').waitFor();return {context,page,errors};}));
  try{for(const cache of ['cold','warm']){const requestsBefore=active.cssRequests();
   for(const {page}of contexts){if(cache==='warm'){await page.reload();await page.locator('#open').waitFor();}assert.equal(await page.locator('[data-fourteen-development]').count(),0);assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>/FourteenDayDevelopment-.*\.css/.test(e.name))),false,'Closed component must not fetch its CSS');await page.locator('#open').click();await page.locator('[data-mid-fourteen-fallback="best-match"]').waitFor();assert.equal(await page.locator('.mid-we-fourteen-daytile').count(),14,'Best-Match-only A must retain all 14 readable original day tiles');await page.locator('[data-signal-series="tmin"] circle').first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(60);}
   const cssResources=await contexts[0].page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>/FourteenDayDevelopment-.*\.css/.test(e.name)).map(e=>({transfer:e.transferSize,size:e.decodedBodySize})));assert.equal(cssResources.length,1,'One exclusive CSS chunk loaded');if(cache==='cold')assert.ok(cssResources[0].size>0);assert.equal(active.cssRequests()-requestsBefore,cache==='cold'?1:0,'Cold CSS fetched exactly once, warm CSS reused without HTTP');assert.ok(await contexts[0].page.evaluate(()=>[...document.styleSheets].some(s=>/FourteenDayDevelopment-.*\.css/.test(s.href||'')&&s.cssRules.length>0)),'Deferred stylesheet has actual CSS rules');if(cache==='warm')assert.equal(cssResources[0].transfer,0,'Warm run must use cached CSS');
   const label=`${name}/${width}/${theme}/${cache}`;
   const actual=await settledSnapshot(contexts[0].page,label+'/deferred'),expected=await settledSnapshot(contexts[1].page,label+'/reference');
   if(!isDeepStrictEqual(actual,expected)){
    const first=actual.findIndex((value,index)=>!isDeepStrictEqual(value,expected[index]));
    const selectors=await Promise.all(contexts.map(({page})=>page.locator('[data-fourteen-development]').evaluate((root,index)=>{
     const node=root.querySelectorAll('*')[index];
     return node?{tag:node.tagName,className:node.getAttribute('class'),html:node.outerHTML.slice(0,260)}:null;
    },first)));
    console.error('[css-parity] first computed/layout mismatch: '+JSON.stringify({label,index:first,actual:actual[first],expected:expected[first],selectors}));
   }
   assert.deepEqual(actual,expected,`${label}: computed/layout parity`);
   for(const {page,errors}of contexts){assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await page.locator('[data-signal-series="tmin"] g[role="button"]').first().focus();await page.keyboard.press('Enter');const status=await page.getByRole('status').innerText();assert.match(status,/Tmin/,'Genuine Best Match fallback must remain keyboard-interactive');assert.doesNotMatch(status,/P10–P90|P25–P75/,'No ensemble quantiles may be invented in a Best-Match-only fallback');}
   assert.equal(await contexts[0].page.locator('[data-fourteen-development] svg').first().evaluate(n=>n.outerHTML),await contexts[1].page.locator('[data-fourteen-development] svg').first().evaluate(n=>n.outerHTML),'Shared SVG geometry and accessible data');
   // Wait for actual fonts and stable WebKit/Chromium raster, not just stable CSS geometry.
   // Exact byte-for-byte screenshot equality across both renderers remains mandatory.
   const labelPixels=`${name}/${width}/${theme}/${cache}`;
   const images=await Promise.all(contexts.map(({page},index)=>stableScreenshot(page,labelPixels+(index===0?'/deferred':'/reference'))));
   if(!images[0].equals(images[1]))await printPixelMismatch(contexts[0].page,labelPixels,images);
   assert.ok(images[0].equals(images[1]),`${name}/${width}/${theme}/${cache}: pixel parity`);
   cases++;console.log(`${name} ${width}/${theme}/${cache}: parity passed`);
  }}finally{await Promise.all(contexts.map(({context})=>context.close()));}
 }
  // Keep the previous partially available genuine-ensemble surface alongside the Best-Match-only fallback.
 for(const [width,height]of [[320,568],[834,1194],[1440,900]])for(const theme of ['light','dark']){
  const contexts=await Promise.all([active,stable].map(async target=>{
   const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
   page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));
   await page.goto(target.url+'?theme='+theme+'&qa=mixed');
   await page.locator('#open').click();
   await page.locator('[data-fourteen-development] .mid-we-fourteen-daytile').first().waitFor();
   return {context,page,errors};
  }));
  try{
   for(const {page,errors}of contexts){
    assert.equal(await page.locator('.mid-we-fourteen-daytile').count(),14,'Mixed-coverage A must retain all 14 days');
    assert.equal(await page.locator('[data-mid-fourteen-fallback="best-match"]').count(),0,'Partial actual ensemble coverage must suppress duplicate compact chart');
    assert.equal(await page.locator('.mid-we-fourteen-range').filter({hasText:'Tmax P10–P90'}).count(),13,'Thirteen present ensemble days retain genuine bounds');
    assert.equal(await page.locator('.mid-we-fourteen-range').filter({hasText:'Ensemble-Spanne nicht verfügbar'}).count(),1,'The unavailable ensemble day stays missing, not a fabricated interval');
    assert.deepEqual(errors,[]);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'Mixed-coverage module must not overflow');
   }
   const label=name+'/'+width+'/'+theme+'/mixed';
   assert.deepEqual(await settledSnapshot(contexts[0].page,label+'/deferred'),await settledSnapshot(contexts[1].page,label+'/reference'),label+': exact mixed computed/layout parity');
   const images=await Promise.all(contexts.map(({page})=>stableScreenshot(page,label)));
   if(!images[0].equals(images[1]))await printPixelMismatch(contexts[0].page,label,images);
   assert.ok(images[0].equals(images[1]),label+': exact mixed pixel parity');
   cases++;console.log(label+': partial-original-ensemble parity passed');
  }finally{await Promise.all(contexts.map(({context})=>context.close()));}
 }
 }finally{await browser.close();}}
 console.log(`Production CSS parity: ${cases} engine/viewport/theme/cache Best-Match and partial-original-ensemble cases; exact pixels, computed layout, keyboard without fabricated bounds, overflow and SVG passed. Browser engines only, no physical iOS/VoiceOver approval.`);
}finally{for(const target of [active,stable])if(target)await new Promise(r=>target.server.close(r));await rm(temp,{recursive:true,force:true});}
