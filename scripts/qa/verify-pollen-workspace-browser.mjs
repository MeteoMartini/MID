import assert from 'node:assert/strict';
import {readFileSync,realpathSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {createServer} from 'vite';
import {midCssQaBrowserExecutable} from '../lib/cssQaBrowserExecutable.mjs';
const root=process.cwd(),require=createRequire(import.meta.url),cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const {chromium}=require(join(dirname(dirname(cli)),'playwright')),executablePath=midCssQaBrowserExecutable();
if(process.env.GITHUB_ACTIONS==='true'&&!executablePath)execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const epoch=Date.UTC(2026,11,21,11),types=['Hasel','Erle','Esche','Birke','Gräser','Roggen','Beifuss','Ambrosia'],values=['1-2','2-3','-1','0','2','3','1','0-1'];
const response={regions:[{id:10,name:'Niederrheinisches Tiefland · Nordrhein-Westfalen',geometry:{type:'Polygon',coordinates:[[[6,50],[8,50],[8,52],[6,52],[6,50]]]}}],pollenTypes:types,forecasts:types.flatMap((pollenType,index)=>[21,22,23].map(day=>({regionId:10,regionName:'Niederrheinisches Tiefland',pollenType,pollenValue:values[index],pollenInt:index===2?0:1,forecastDate:`2026-12-${day}`,effective:'2026-12-21T10:00:00Z',expires:'2026-12-24T10:00:00Z'}))),provider:'DWD',source:'DWD',checkedAt:'2026-12-21T10:05:00Z',productUpdatedAt:'2026-12-21T10:00:00Z',productExpiresAt:'2026-12-24T10:00:00Z'};
const css=readFileSync('src/main.tsx','utf8').matchAll(/import '\.\/([^']+\.css)'/g),sheets=[...css].map(m=>m[1]);
const entry=`import React from'react';import{createRoot}from'react-dom/client';import{PollenForecast}from'/src/PollenForecast.tsx';${sheets.map(s=>`import '/src/${s}';`).join('')}createRoot(document.getElementById('root')).render(<div className='app'><aside style={{fontSize:'.875rem',lineHeight:1.5,padding:'.5rem',overflowWrap:'anywhere'}}>Kontrollierte Vorschau · synthetische DWD-Testdaten · keine Live-Prognose</aside><main><PollenForecast lat={50.8} lon={7.1} enabled={true}/></main></div>);`;
process.env.VITE_METAR_PROXY_URL='https://qa-worker.mid.test/';
const server=await createServer({root,cacheDir:join(root,'node_modules/.vite-mid-pollen-qa'),server:{host:'127.0.0.1',port:0,watch:null,hmr:false},plugins:[{name:'pollen-workspace-fixture',resolveId(id){if(id==='virtual:pollen-fixture.tsx')return id},load(id){if(id==='virtual:pollen-fixture.tsx')return entry},configureServer(v){v.middlewares.use('/__pollen-qa',async(req,res)=>{res.setHeader('content-type','text/html');res.end(await v.transformIndexHtml('/__pollen-qa','<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"><div id="root"></div><script type="module">import "virtual:pollen-fixture.tsx";</script></body></html>'));});}}]});
await server.listen();const base=`http://127.0.0.1:${server.httpServer.address().port}`,browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']});
const directory=join(root,'artifacts/design-evolution-browser/pollen');mkdirSync(directory,{recursive:true});const results=[];
console.log('Pollen browser',browser.version(),executablePath||'Playwright bundled');
async function profile({width,height,theme,design='next',font=16,mode='partial',panel=null}){
 const context=await browser.newContext({viewport:{width,height},colorScheme:theme,timezoneId:'America/New_York',hasTouch:width<=390,isMobile:width<=390}),page=await context.newPage(),errors=[];let requests=0,release;
 const gate=new Promise(resolve=>{release=resolve});const data=structuredClone(response),frameEpoch=mode==='summer'?Date.UTC(2026,6,12,11):epoch;
 if(mode==='summer'){data.productUpdatedAt='2026-07-12T10:00:00Z';data.checkedAt='2026-07-12T10:05:00Z';data.productExpiresAt='2026-07-15T10:00:00Z';for(const entry of data.forecasts){entry.forecastDate='2026-07-'+String(Number(entry.forecastDate.slice(-2))-9);entry.effective='2026-07-12T10:00:00Z';entry.expires='2026-07-15T10:00:00Z'}}
 if(mode==='zero')for(const entry of data.forecasts)entry.pollenValue='0';
 if(mode==='two-day'){const last=[...new Set(data.forecasts.map(entry=>entry.forecastDate))].sort().slice(0,2);data.forecasts=data.forecasts.filter(entry=>last.includes(entry.forecastDate));for(const entry of data.forecasts)entry.pollenValue='0'}
 if(mode==='missing')for(const entry of data.forecasts){entry.pollenValue='-1';entry.pollenInt=0}
 if(mode==='past')for(const entry of data.forecasts)entry.forecastDate='2026-12-20';
 await page.addInitScript(({epoch,theme,design,font})=>{const OriginalDate=Date;window.Date=class extends OriginalDate{constructor(...args){super(...(args.length?args:[epoch]));}static now(){return epoch}};localStorage.clear();document.addEventListener('DOMContentLoaded',()=>{document.documentElement.dataset.theme=theme;document.documentElement.dataset.midDesign=design;document.documentElement.style.fontSize=font+'px';document.documentElement.classList.toggle('dark',theme==='dark')});},{epoch:frameEpoch,theme,design,font});
 page.on('pageerror',error=>{errors.push(error.message);console.log('Pollen fixture runtime error:',error.message)});
 await page.route('**/*',async route=>{const url=new URL(route.request().url());if(url.searchParams.get('mode')==='dwd-pollen'){requests++;await gate;return route.fulfill({json:data})}if(url.origin===base)return route.continue();return route.fulfill({json:{}})});
 try{
  await page.goto(base+'/__pollen-qa',{waitUntil:'domcontentloaded'});await page.getByRole('status').waitFor({timeout:10000}).catch(async cause=>{throw new Error(JSON.stringify({errors,requests,body:(await page.locator('body').innerText()).slice(0,1000)}),{cause})});assert.ok((await page.getByRole('status').innerText()).includes('geladen'),'Accessible loading state');release();
  const section=page.getByRole('region',{name:'Pollenflug',exact:true});await section.locator('.pollen-meta').waitFor();
  if(panel)await page.locator('.app').evaluate((node,width)=>node.style.setProperty('max-width',width+'px','important'),panel);
  await page.evaluate(async()=>document.fonts.ready);
  assert.equal(await page.getByRole('heading',{name:'Pollenflug',exact:true}).count(),1);
  assert.ok((await section.locator('.pollen-meta').innerText()).includes(mode==='summer'?'12:00 MESZ':'11:00 MEZ'),'Product time remains Europe/Berlin even on a New York device');
  const title=mode==='two-day'?'2-Tage-Ausblick':'3-Tage-Ausblick',button=section.locator('.pollen-disclosure'),target=await button.getAttribute('aria-controls');assert.equal(await button.getAttribute('aria-label'),title+' anzeigen');assert.equal(await page.locator('#'+target).count(),1,'The controlled target exists while closed');assert.equal(await page.locator('#'+target).isVisible(),false);
  await button.scrollIntoViewIfNeeded();const b=await button.boundingBox();assert.ok(b.width>=44&&b.height>=44,'Disclosure touch target '+JSON.stringify({width,height,theme,design,font,mode,b}));
  if(width<=390)await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);else{await button.focus();await page.keyboard.press('Enter')}
  await page.locator('#'+target).waitFor({state:'visible'});assert.equal(await button.getAttribute('aria-expanded'),'true');
  const body=await section.innerText();
  if(mode==='partial'){
   assert.ok(body.includes('Datenlücken')&&body.includes('DWD-Angaben unvollständig'));
   await section.getByRole('button',{name:'Alle 8 Pollenarten anzeigen',exact:true}).click();
   assert.equal(await section.getByRole('rowheader').count(),8);assert.equal(await section.getByRole('columnheader').count(),4);
   assert.equal(await section.locator('.pollen-detail-head small').innerText(),'DWD-Angaben unvollständig · 6 relevante Pollenarten','All-types stage must not retain the four-row summary');
   assert.match(await section.getByRole('columnheader').nth(3).innerText(),/Mi\.,?\s*23\.\s*Dez\./,'Third winter day keeps its explicit calendar date');
   const scroller=section.getByRole('region',{name:'Pollenflug-Tabelle',exact:true});
   const scroll=await scroller.evaluate(node=>({width:node.clientWidth,total:node.scrollWidth}));
   if(font===16&&width===320)assert.ok(scroll.total<=scroll.width+1,'Normal phone table fits without horizontal scrolling');
   if(scroll.total>scroll.width+1){await scroller.focus();await page.keyboard.press('ArrowRight');await page.waitForTimeout(100);assert.ok(await scroller.evaluate(node=>node.scrollLeft>0),'Very narrow table scrolls with the keyboard');await scroller.evaluate(node=>node.scrollLeft=node.scrollWidth);const edge=await scroller.evaluate(node=>({right:node.getBoundingClientRect().right,last:node.querySelector('[role=row]:last-child>[role=cell]:last-child').getBoundingClientRect().right}));assert.ok(edge.last<=edge.right+1,'Last day remains reachable');}
   const missing=section.getByRole('row').filter({has:page.getByRole('rowheader',{name:'Esche',exact:true})});assert.equal(await missing.getByRole('cell').count(),3);for(const text of await missing.getByRole('cell').allInnerTexts())assert.equal(text,'–');
   const zero=section.getByRole('row').filter({has:page.getByRole('rowheader',{name:'Birke',exact:true})});for(const text of await zero.getByRole('cell').allInnerTexts())assert.equal(text,'keine');
  }else if(mode==='two-day')assert.ok(body.includes('Heute und morgen keine Pollenbelastung.')&&!body.includes('unvollständig')&&!body.includes('drei Tagen'),'Zwei-Tage-Produkt wird als solches benannt');else if(mode==='zero')assert.ok(body.includes('keine Belastung')&&!body.includes('unvollständig'));
  else if(mode==='missing')assert.ok(body.includes('DWD-Angaben unvollständig')&&!body.includes('keine Belastung'));
  else if(mode==='past')assert.ok(body.includes('DWD-Aktualisierung ausstehend'));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${width}/${theme}/${font}/${mode} page overflow`);
  const type=await section.locator('.pollen-meta,.pollen-summary,.pollen-grid-header>span,.pollen-grid-row>span').evaluateAll(nodes=>nodes.filter(n=>n.getBoundingClientRect().width>0).map(n=>({size:parseFloat(getComputedStyle(n).fontSize),height:n.clientHeight,overflow:n.scrollWidth>n.clientWidth+1})));
  assert.ok(type.length>1&&type.every(n=>n.size>=font*.75&&!n.overflow),'Readable reflow without cropped metadata or cells: '+JSON.stringify(type));
  const contrasts=await section.locator('.pollen-meta,.pollen-summary,.pollen-chip,.pollen-grid-header>span,.pollen-grid-row>span,.pollen-three-day-clear').evaluateAll(nodes=>{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});
   const rgba=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].map((v,i)=>i===3?v/255:v)};
   const over=(fg,bg)=>{const a=fg[3]+bg[3]*(1-fg[3]);return [0,1,2].map(i=>(fg[i]*fg[3]+bg[i]*bg[3]*(1-fg[3]))/a).concat(a)};
   const luminance=c=>c.slice(0,3).map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4}).reduce((v,s,i)=>v+s*[.2126,.7152,.0722][i],0);
   return nodes.filter(node=>node.getBoundingClientRect().width>0).map(node=>{const ancestors=[];for(let p=node;p;p=p.parentElement)ancestors.unshift(p);const bg=ancestors.reduce((value,p)=>over(rgba(getComputedStyle(p).backgroundColor),value),[255,255,255,1]),fg=over(rgba(getComputedStyle(node).color),bg),a=luminance(fg),b=luminance(bg);return {text:node.textContent,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}});
  });
  assert.ok(contrasts.length>=2&&contrasts.every(c=>c.ratio>=4.5),'Actual composed Pollen text contrast: '+JSON.stringify(contrasts));
  assert.deepEqual(errors,[]);assert.equal(requests,1,'Presentation adds no request loop');
  const close=section.locator('.pollen-disclosure');assert.equal(await close.getAttribute('aria-label'),title+' schließen');await close.click();assert.equal(await page.locator('#'+target).isVisible(),false);assert.equal(await close.getAttribute('aria-expanded'),'false');
  if(width===390&&font===16&&mode==='partial'){await page.screenshot({path:join(directory,`pollen-390-${theme}-closed.png`),fullPage:true,animations:'disabled'});await close.click();await page.screenshot({path:join(directory,`pollen-390-${theme}-open.png`),fullPage:true,animations:'disabled'});}
  results.push({width,height,theme,design,font,mode,panel,requests,minimumTextContrast:Math.min(...contrasts.map(c=>c.ratio))});console.log(`Pollen ${width}/${height}/${theme}/${design}/${font}/${mode}: passed`);
 }finally{release();await context.close()}
}
try{
 for(const [width,height]of [[320,568],[390,844],[834,1194],[1024,768],[1440,900]])for(const theme of ['light','dark'])for(const design of ['next'])await profile({width,height,theme,design});
 for(const [width,height,panel]of [[320,568,null],[1440,900,300]])for(const theme of ['light','dark'])await profile({width,height,panel,theme,font:32});
 for(const mode of ['zero','two-day','missing','past'])for(const theme of ['light','dark'])await profile({width:390,height:844,theme,mode});
 for(const theme of ['light','dark'])await profile({width:390,height:844,theme,mode:'summer'});
 assert.equal(results.length,24);writeFileSync(join(directory,'results.json'),JSON.stringify({schema:'mid.pollen-workspace-browser.v1',browser:browser.version(),executablePath,sourceHead:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceTree:execFileSync('git',['rev-parse','HEAD^{tree}'],{encoding:'utf8'}).trim(),worktreeDifferencePaths:execFileSync('git',['diff','--name-only','HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean),inputBlobs:Object.fromEntries(['src/PollenForecast.tsx','src/midPollen.css','src/design-recoding/WeatherWorkspace.tsx','src/design-recoding/WeatherWorkspace.module.css','src/midPresentation.css','src/workerClient.ts','src/useDisplayPreference.ts','package-lock.json','scripts/qa/verify-pollen-workspace-browser.mjs'].map(path=>[path,execFileSync('git',['hash-object',path],{encoding:'utf8'}).trim()])),node:process.version,scope:'Actual component and CSS, synthetic provider fixture, simulated New York device timezone; no physical device or live DWD qualification',cases:results},null,2));console.log('Pollen workspace: 24 responsive profiles, 6 zero/missing/past cases and 2 summer-time cases passed.');
}finally{await browser.close();await server.close()}
