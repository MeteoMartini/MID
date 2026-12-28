import {browserPrelude} from './lib/mountainBrowserFixture.mjs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {access,mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {readDevToolsPort,browserStartDiagnostics} from './lib/browser-start-diagnostics.mjs';
import {fileURLToPath} from 'node:url';
import {preview} from 'vite';
import {localCdpEndpoint} from './local-cdp-endpoint.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chromiumCandidates=[process.env.CHROMIUM_PATH,'/repl/tools/bin/chromium','/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'].filter(Boolean);
let chromiumPath;
for(const candidate of chromiumCandidates){try{await access(candidate);chromiumPath=candidate;break}catch{}}
if(!chromiumPath){
 if(process.env.MID_BROWSER_QA==='1'||process.env.GITHUB_ACTIONS==='true'||process.env.GITHUB_RUN_ID||process.env.CI&&process.env.CI!=='false')throw Error('Mountain visual acceptance requires actual Chromium in CI');
 console.log('Bergwetter-Visualmatrix übersprungen: Chromium ist in dieser Umgebung nicht verfügbar.');
 process.exit(0);
}

const viewports=[
 {id:'iphone-narrow',label:'iPhone schmal',width:390,height:844},
 {id:'iphone-wide',label:'iPhone breit',width:430,height:932},
 {id:'android-width',label:'Android-Breite',width:412,height:915},
 {id:'ipad-portrait',label:'iPad Hochformat',width:834,height:1194},
 {id:'ipad-landscape',label:'iPad Querformat',width:1194,height:834},
 {id:'desktop',label:'Desktop',width:1440,height:900},
];
const themes=['light','dark'];
const approvedSnowPoint=/^(?:–|0 cm|<1 cm|[1-9]\d* cm)$/;
const mountainOnly=process.env.MID_MOUNTAIN_ONLY==='1';
const twoStations=process.env.MID_MOUNTAIN_TWO_STATIONS==='1';
const enrichmentMode=process.env.MID_MOUNTAIN_ENRICHMENT_MODE||'';
const enrichmentOnly=process.env.MID_MOUNTAIN_ENRICHMENT_ONLY==='1';
if(!['','delayed','failure'].includes(enrichmentMode))throw new Error(`Unbekannter Zusatzdaten-Testmodus: ${enrichmentMode}`);
if(enrichmentOnly&&!enrichmentMode)throw new Error('MID_MOUNTAIN_ENRICHMENT_ONLY benötigt MID_MOUNTAIN_ENRICHMENT_MODE.');
const profile=await mkdtemp(path.join(os.tmpdir(),'mid-mountain-cdp-'));
const visualDir=process.env.MID_MOUNTAIN_VISUAL_DIR?path.resolve(root,process.env.MID_MOUNTAIN_VISUAL_DIR):null;
const screenshotDir=visualDir?path.join(visualDir,'screenshots'):null;
let server,chrome,socket,startup,commandId=0,sessionId;
const pending=new Map(),browserErrors=[],delay=milliseconds=>new Promise(resolve=>setTimeout(resolve,milliseconds));

async function waitFor(label,check,timeout=45000){
 const until=Date.now()+timeout;
 let lastError;
 while(Date.now()<until){
  try{const value=await check();if(value)return value}catch(error){lastError=error}
  await delay(250);
 }
 throw new Error(`${label} wurde nicht rechtzeitig erreicht.${lastError?` Letzter Fehler: ${lastError.message}`:''}`);
}
function cdp(method,params={},targetSession=sessionId){
 return new Promise((resolve,reject)=>{
  const id=++commandId;
  pending.set(id,{resolve,reject});
  socket.send(JSON.stringify({id,method,params,...(targetSession?{sessionId:targetSession}:{})}));
 });
}
async function evaluate(expression){
 const response=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
 if(response.result.exceptionDetails)throw new Error(response.result.exceptionDetails.text||'Browser-Ausdruck fehlgeschlagen.');
 return response.result.result?.value;
}
async function callPageFunction(functionDeclaration,args=[]){
 const globalResponse=await cdp('Runtime.evaluate',{expression:'globalThis'});
 const objectId=globalResponse.result.result?.objectId;
 if(!objectId)throw new Error('Browser-Kontext ist nicht verfügbar.');
 const response=await cdp('Runtime.callFunctionOn',{objectId,functionDeclaration,arguments:args.map(value=>({value})),returnByValue:true,awaitPromise:true});
 if(response.result.exceptionDetails)throw new Error(response.result.exceptionDetails.text||'Browser-Funktion fehlgeschlagen.');
 return response.result.result?.value;
}
async function waitForValue(label,expression,predicate,timeout=45000){
 return waitFor(label,async()=>{
  const value=await evaluate(expression);
  return predicate(value)?value:null;
 },timeout);
}
async function clickAt(selector,index=0){
 const point=await callPageFunction(`async function(selector,index){const e=[...document.querySelectorAll(selector)][index];if(!e||e.disabled)return null;e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});let r=e.getBoundingClientRect(),still=0;for(let frame=0;frame<120&&still<3;frame++){await new Promise(resolve=>requestAnimationFrame(resolve));const next=e.getBoundingClientRect();still=next.left===r.left&&next.top===r.top?still+1:0;r=next}return still<3?null:{x:r.left+r.width/2,y:r.top+r.height/2}}`,[selector,index]);
 assert.ok(point,`Interaktionsziel fehlt oder ist deaktiviert: ${selector}[${index}]`);
 await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x,y:point.y});
 await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:point.x,y:point.y,button:'left',buttons:1,clickCount:1});
 await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x,y:point.y,button:'left',buttons:0,clickCount:1});
}
async function clickButtonContaining(selector,text){
 let point=null;
 for(let attempt=0;attempt<5;attempt++){
  point=await callPageFunction(`async function(selector,text){
   const matches=[...document.querySelectorAll(selector)].filter(button=>button.textContent.includes(text));
   const e=matches.find(button=>{const r=button.getBoundingClientRect(),style=getComputedStyle(button);return r.width>0&&r.height>0&&style.visibility==='visible'&&style.display!=='none'});
   if(!e||e.disabled)return {error:e?'disabled':'not-visible',matches:matches.length};
   e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   const hit=document.elementFromPoint(x,y);
   return {x,y,receivesPointer:hit===e||e.contains(hit),buttonText:e.textContent.trim().slice(0,90),hitTag:hit?.tagName||'',hitClass:hit?.getAttribute('class')?.slice(0,90)||'',matches:matches.length,pressed:e.getAttribute('aria-pressed')};
  }`,[selector,text]);
  if(point?.receivesPointer)break;
  await delay(200);
 }
 assert.ok(point?.receivesPointer,`Klickziel ${selector} / ${text} liegt nicht frei: ${JSON.stringify(point)}.`);
 await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x,y:point.y});
 await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:point.x,y:point.y,button:'left',buttons:1,clickCount:1});
 await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x,y:point.y,button:'left',buttons:0,clickCount:1});
}
async function mountainSeasonDiagnostic(){
 return JSON.parse(await evaluate(`JSON.stringify((()=>{
  const buttons=[...document.querySelectorAll('.mountain-season-control button')].map(button=>({label:button.textContent?.trim()||'',pressed:button.getAttribute('aria-pressed'),visible:button.getClientRects().length>0}));
  const requests=(window.__mountainFixtureRequests||[]).slice(-20).map(raw=>{try{const url=new URL(raw),query=url.searchParams,core=url.pathname==='/v1/forecast'&&query.get('past_hours')==='72';return{host:url.hostname,path:url.pathname,core,...(core?{model:query.get('models'),latitude:query.get('latitude'),longitude:query.get('longitude'),elevation:query.get('elevation'),forecastHours:query.get('forecast_hours'),currentFields:query.get('current')?.split(',').length||0,hourlyFields:query.get('hourly')?.split(',').length||0}:{}),diagnostics:(query.get('hourly')||'').includes('lifted_index')}}catch{return{invalidUrl:true}}});
  return{buttons,summary:document.querySelector('.mountain-profile-summary')?.textContent?.trim().slice(0,200)||'',season:document.querySelector('.mountain-peak-indicators')?.getAttribute('data-season')||'',hasHourly:Boolean(document.querySelector('.mountain-hourly-grid')),hasSnow:Boolean(document.querySelector('[data-mid-view="mountain-snow"]')),loading:Boolean(document.querySelector('.mountain-loading')),error:document.querySelector('.mountain-ski .error')?.textContent?.trim().slice(0,240)||'',recentRequests:requests};
 })())`));
}
async function mountainFixtureCoreCount(){
 return evaluate(`(window.__mountainFixtureRequests||[]).filter(raw=>{try{const url=new URL(raw);return url.pathname==='/v1/forecast'&&url.searchParams.get('past_hours')==='72'}catch{return false}}).length`);
}
async function windUnitDiagnostic(){
 return callPageFunction(`function(){const selector='.settings-dialog .settings-units-section .settings-unit-grid button';return JSON.stringify({stored:localStorage.getItem('windUnit'),dialog:!!document.querySelector('.settings-dialog'),buttons:[...document.querySelectorAll(selector)].map(b=>({text:b.textContent.trim().slice(0,80),pressed:b.getAttribute('aria-pressed'),visible:b.getClientRects().length>0})),visibleMountain:!!document.querySelector('.mountain-ski')})}`);
}
async function clickIfClosed(selector){
 const expanded=await callPageFunction(`function(selector){return document.querySelector(selector)?.getAttribute('aria-expanded')||''}`,[selector]);
 if(expanded!=='true')await clickAt(selector);
}
async function navigateToForecast(){
  const visible=await evaluate(`Boolean([...document.querySelectorAll('.modern-forecast-horizons>button')].some(button=>button.getClientRects().length&&button.getBoundingClientRect().width>0&&button.getBoundingClientRect().height>0))`);
 if(visible)return;
 await clickButtonContaining('.dashboard-bottom-tabs button','Vorhersage');
  await waitForValue('Aktive Forecast-Ansicht',`Boolean([...document.querySelectorAll('.modern-forecast-horizons>button')].some(button=>button.getClientRects().length&&button.getBoundingClientRect().width>0&&button.getBoundingClientRect().height>0))`,Boolean);
}
async function navigateToMountain(){
 const readyExpression=`(()=>{const root=[...document.querySelectorAll('.mountain-ski')].find(node=>node.getClientRects().length>0&&node.getBoundingClientRect().width>0);return Boolean(root?.querySelector('.mountain-current-source')&&root.querySelector('.mountain-seven-day'))})()`;
 if(await evaluate(readyExpression))return;
 const visible=await evaluate(`Boolean([...document.querySelectorAll('.mountain-ski')].some(node=>node.getClientRects().length>0&&node.getBoundingClientRect().width>0))`);
 if(!visible){
  await clickButtonContaining('.dashboard-bottom-tabs button','Mehr');
  await waitForValue('Geöffnete Mehr-Navigation',`Boolean(document.querySelector('.dashboard-section-drawer .dashboard-section-nav-list.drawer'))`,Boolean);
  await clickButtonContaining('.dashboard-section-drawer .dashboard-section-nav-list.drawer button','Berg- und Wintersport');
 }
 await waitForValue('Bereit gerenderte Bergansicht',readyExpression,Boolean,60000);
}
async function measureControls(selector){
 const measurement=await callPageFunction(`function(selector){
  const visible=node=>{const r=node.getBoundingClientRect(),style=getComputedStyle(node);return node.getClientRects().length>0&&r.width>0&&r.height>0&&style.display!=='none'&&style.visibility!=='hidden'&&style.visibility!=='collapse'};
  return JSON.stringify([...document.querySelectorAll(selector)].filter(visible).map(node=>{
   node.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
   const r=node.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
   return{label:(node.innerText||node.getAttribute('aria-label')||node.className||'control').trim().replace(/\\s+/g,' ').slice(0,48),width:r.width,height:r.height,left:r.left,top:r.top,hit:hit===node||node.contains(hit),hitTarget:hit?hit.tagName.toLowerCase()+'.'+String(hit.className?.baseVal??hit.className??'').replace(/\\s+/g,'.'):'none'};
  }));
 }`,[selector]);
 return JSON.parse(measurement);
}
async function setViewport(width,height,theme){
 await cdp('Emulation.setDeviceMetricsOverride',{
  width,height,deviceScaleFactor:1,mobile:width<=850,
  screenWidth:width,screenHeight:height,
  screenOrientation:{type:width>height?'landscapePrimary':'portraitPrimary',angle:width>height?90:0},
 });
  await cdp('Emulation.setTouchEmulationEnabled',width<=850?{enabled:true,maxTouchPoints:1}:{enabled:false});
 await callPageFunction(`function(theme){document.documentElement.dataset.theme=theme;localStorage.setItem('theme',theme);return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))) }`,[theme]);
}
async function scrollMountainToTop(){
 await evaluate(`(()=>{const e=document.querySelector('.mountain-ski');if(e)window.scrollTo(0,Math.max(0,e.getBoundingClientRect().top+window.scrollY-8))})()`);
}
async function closeOpenMountainDays(){
 const open=await evaluate(`document.querySelector('.mountain-day-toggle[aria-expanded="true"]')?1:0`);
 if(open)await clickAt('.mountain-day-toggle[aria-expanded="true"]');
 await waitForValue('Geschlossene Berg-Tagesdetails',`[...document.querySelectorAll('.mountain-day-toggle')].every(button=>button.getAttribute('aria-expanded')!=='true')`,Boolean);
}
async function verifyMountainZoneAnalysis(label,viewport,theme){
 await waitForValue(`${label}: Höhenzonen-Disclosure`,`Boolean(document.querySelector('.mountain-zone-summary')&&document.querySelector('.mountain-zone-summary').getBoundingClientRect().width>0)`,Boolean,30000);
 await clickIfClosed('.mountain-zone-summary');
 await waitForValue(`${label}: geöffnete Höhenzonen-Analyse`,`Boolean(document.querySelector('.mountain-zone-analysis.open .mountain-zone-content'))`,Boolean,30000);
 const layout=JSON.parse(await evaluate(`(()=>{
  const root=document.querySelector('.mountain-zone-analysis'),button=root?.querySelector('.mountain-zone-summary'),content=root?.querySelector('.mountain-zone-content'),cardGrid=content?.querySelector(':scope > div'),cards=[...(cardGrid?.querySelectorAll(':scope > article')||[])],visible=node=>node&&node.getClientRects().length>0,rect=node=>{const r=node.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width}},children=[...(content?.children||[])].filter(visible).map(rect),kicker=button?.querySelector('small'),heading=button?.querySelector('strong'),period=content?.querySelector('.mountain-zone-period'),cardText=cardGrid?.querySelector('article>p'),template=cardGrid?getComputedStyle(cardGrid).gridTemplateColumns:'';
  const singleColumn=children.length>0&&children.every(item=>Math.abs(item.left-children[0].left)<=1)&&children.every((item,index)=>index===0||children[index-1].bottom<=item.top+1);
  return JSON.stringify({button:Boolean(button),expanded:button?.getAttribute('aria-expanded')||'',buttonWidth:button?.clientWidth||0,buttonHeight:button?.getBoundingClientRect().height||0,buttonOverflow:button?button.scrollWidth>button.clientWidth+1:true,headingFont:heading?parseFloat(getComputedStyle(heading).fontSize):0,kickerFont:kicker?parseFloat(getComputedStyle(kicker).fontSize):0,periodFont:period?parseFloat(getComputedStyle(period).fontSize):0,cardFont:cardText?parseFloat(getComputedStyle(cardText).fontSize):0,contentWidth:content?.clientWidth||0,contentOverflow:content?content.scrollWidth>content.clientWidth+1:true,contentChildCount:children.length,singleColumn,cardCount:cards.length,cardOverflow:cardGrid?cardGrid.scrollWidth>cardGrid.clientWidth+1:true,template,documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth});
 })()`));
 assert.ok(layout.button&&layout.expanded==='true',`${label}: Höhenzonen-Analyse ließ sich nicht öffnen (${JSON.stringify(layout)}).`);
 assert.ok(layout.buttonWidth>0&&layout.buttonHeight>=44,`${label}: Disclosure-Schaltfläche ist kein gut bedienbares Ziel (${JSON.stringify(layout)}).`);
 assert.equal(layout.buttonOverflow,false,`${label}: Kicker oder Überschrift laufen aus der Disclosure-Schaltfläche.`);
 assert.ok(layout.headingFont>=12&&layout.headingFont<=16&&layout.kickerFont>=8&&layout.periodFont>=8.5&&layout.cardFont>=8.5,`${label}: Analyse-Typografie ist zu klein oder überdimensioniert (${JSON.stringify(layout)}).`);
 assert.ok(layout.contentWidth>0&&layout.contentChildCount>=4&&layout.singleColumn,`${label}: Textbereiche des geöffneten Panels bilden keine saubere Einspalten-Hierarchie (${JSON.stringify(layout)}).`);
 assert.equal(layout.contentOverflow,false,`${label}: geöffneter Analyseinhalt läuft horizontal über.`);
 assert.ok(layout.cardCount>0&&!layout.cardOverflow,`${label}: Höhenzonen-Karten fehlen oder laufen über (${JSON.stringify(layout)}).`);
 assert.ok(layout.documentWidth<=layout.viewportWidth+1,`${label}: Höhenzonen-Analyse verbreitert das Dokument (${layout.documentWidth}/${layout.viewportWidth}).`);
 const control=await measureControls('.mountain-zone-summary');
 assert.equal(control.length,1,`${label}: Höhenzonen-Disclosure ist nicht eindeutig messbar.`);
 assert.ok(control[0].hit,`${label}: Höhenzonen-Disclosure ist an der Trefferfläche überdeckt (${control[0].hitTarget}).`);
 if(viewport.width<=850)assert.ok(control[0].width>=44&&control[0].height>=44,`${label}: Höhenzonen-Disclosure unterschreitet 44×44 CSS-Pixel (${control[0].width.toFixed(1)}×${control[0].height.toFixed(1)}).`);
 if(screenshotDir){
  await evaluate(`new Promise(resolve=>{document.querySelector('.mountain-zone-analysis')?.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});requestAnimationFrame(()=>requestAnimationFrame(resolve))})`);
  const image=await cdp('Page.captureScreenshot',{format:'jpeg',quality:86,fromSurface:true,captureBeyondViewport:false});
  await writeFile(path.join(screenshotDir,`mountain-zone-${viewport.id}-${theme}.jpg`),Buffer.from(image.result.data,'base64'));
 }
 await clickAt('.mountain-zone-summary');
 await waitForValue(`${label}: geschlossene Höhenzonen-Analyse`,`document.querySelector('.mountain-zone-summary')?.getAttribute('aria-expanded')||''`,value=>value==='false');
}
async function verifyMountainHourlyAccess(label){
 const state=JSON.parse(await evaluate(`(()=>{
  const root=[...document.querySelectorAll('.mountain-ski')].find(node=>node.getClientRects().length>0&&node.getBoundingClientRect().width>0);
  const panel=root?.querySelector('.mountain-hourly-panel'),scroll=panel?.querySelector('.mountain-hourly-scroll'),table=panel?.querySelector('.mountain-hourly-grid'),style=scroll?getComputedStyle(scroll):null;
  const tabs=[...(panel?.querySelectorAll('.mountain-level-picker button')||[])],active=tabs.filter(button=>button.getAttribute('aria-selected')==='true');
  return JSON.stringify({panel:Boolean(panel),legacy:Boolean(root?.querySelector('.mountain-forecast-matrix,.mountain-forecast-summary')),tabCount:tabs.length,activeTabs:active.length,clientWidth:scroll?.clientWidth||0,scrollWidth:scroll?.scrollWidth||0,overflowX:style?.overflowX||'',touchAction:style?.touchAction||'',tableWidth:table?.scrollWidth||0,documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth});
 })()`));
 assert.ok(state.panel,`${label}: stündliches Höhenprognose-Panel fehlt.`);
 assert.equal(state.legacy,false,`${label}: der abgelöste Höhenvergleich ist noch sichtbar.`);
 assert.ok(state.tabCount>=(twoStations?2:3)&&state.activeTabs===1,`${label}: Höhenstufen-Tabs sind unvollständig oder uneindeutig (${JSON.stringify(state)}).`);
 assert.ok(state.clientWidth>0&&state.tableWidth>0,`${label}: stündliches Höhenraster ist nicht messbar.`);
 if(state.scrollWidth>state.clientWidth+1){
  assert.ok(['auto','scroll'].includes(state.overflowX),`${label}: stündliches Raster besitzt trotz Überbreite keinen eigenen Scrollbereich (${state.overflowX}).`);
  assert.notEqual(state.touchAction,'none',`${label}: Touch-Panning im stündlichen Raster ist deaktiviert.`);
  await evaluate(`(()=>{const e=document.querySelector('.mountain-hourly-scroll');if(e)e.scrollLeft=e.scrollWidth;return e?.scrollLeft||0})()`);
  const moved=await waitForValue(`${label}: Stundenraster bis zum Ende scrollbar`,`document.querySelector('.mountain-hourly-scroll')?.scrollLeft||0`,value=>value>1,5000);
  assert.ok(moved>1,`${label}: stündliches Raster lässt sich nicht horizontal bewegen.`);
  await evaluate(`(()=>{const e=document.querySelector('.mountain-hourly-scroll');if(e)e.scrollLeft=0})()`);
 }
 assert.ok(state.documentWidth<=state.viewportWidth+1,`${label}: das stündliche Raster erweitert die Dokumentbreite (${state.documentWidth}/${state.viewportWidth}).`);
}
async function snapshotWindAndWeather(){
 return await evaluate(`(()=>{
  const hourlyWind=document.querySelector('.mountain-hourly-wind');
  const hourlyTemp=document.querySelector('.mountain-hourly-temperature-row td strong');
  const hourlyPrecip=document.querySelector('.mountain-hourly-precip');
  return JSON.stringify({
   currentWind:hourlyWind?.textContent.trim()||'',
   dayWind:document.querySelector('.mountain-day-wind b')?.textContent.trim()||'',
   periodWind:document.querySelector('.mountain-period-wind')?.textContent.trim()||'',
   temperature:hourlyTemp?.textContent.trim()||'',
   currentPrecipitation:hourlyPrecip?.textContent.trim()||'',
   periodPrecipitation:document.querySelector('.mountain-period-precip')?.textContent.trim()||''
  })
 })()`);
}

async function verifyEnrichmentScenario(mode){
 if(mode==='delayed'){
  const state=JSON.parse(await evaluate(`(()=>{const row=[...document.querySelectorAll('.mountain-enrichment-content>span')].find(node=>node.firstElementChild?.textContent.includes('Bergdiagnostik'));return JSON.stringify({core:Boolean(document.querySelector('.mountain-current-source')),status:row?.lastElementChild?.textContent.trim()||'',summary:document.querySelector('.mountain-enrichment-disclosure>summary')?.textContent||''})})()`));
  assert.ok(state.core,'Die Kernprognose muss trotz verzögerter Zusatzdiagnostik gerendert sein.');
  assert.equal(state.status,'Wird ergänzt','Verzögerte Bergdiagnostik muss während des Kern-Renderings als ausstehend erscheinen.');
  assert.ok(state.summary.includes('Zusatzdaten werden ergänzt'),'Die Statusübersicht muss während der Verzögerung den Zusatzdaten-Ladezustand zeigen.');
  return;
 }
 if(mode!=='failure')return;
 const unavailableExpression=`(()=>{const row=[...document.querySelectorAll('.mountain-enrichment-content>span')].find(node=>node.firstElementChild?.textContent.includes('Bergdiagnostik'));return row?.lastElementChild?.textContent.trim()||''})()`;
 await waitForValue('Fehlgeschlagene Bergdiagnostik',unavailableExpression,value=>value==='Nicht verfügbar',30000);
 const requestsBefore=JSON.parse(await evaluate(`JSON.stringify({diagnostics:(window.__mountainFixtureRequests||[]).filter(raw=>{const url=new URL(raw),variables=(url.searchParams.get('hourly')||'').split(',');return variables.includes('lifted_index')&&variables.includes('cloud_cover_1000hPa')}).length,cache:document.querySelector('.mountain-cache-status')?.textContent||''})`));
 assert.ok(requestsBefore.diagnostics>0,'Der Fehlerlauf muss die optionale Diagnostik tatsächlich abrufen.');
 await navigateToForecast();
 await navigateToMountain();
 await waitForValue('Cache-Wiederöffnung mit gespeichertem Diagnosefehler',`(()=>{const row=[...document.querySelectorAll('.mountain-enrichment-content>span')].find(node=>node.firstElementChild?.textContent.includes('Bergdiagnostik'));return row?.lastElementChild?.textContent.trim()==='Nicht verfügbar'&&(document.querySelector('.mountain-cache-status')?.textContent||'').includes('Kurzzeitspeicher')})()`,Boolean);
 const requestsAfter=JSON.parse(await evaluate(`JSON.stringify({diagnostics:(window.__mountainFixtureRequests||[]).filter(raw=>{const url=new URL(raw),variables=(url.searchParams.get('hourly')||'').split(',');return variables.includes('lifted_index')&&variables.includes('cloud_cover_1000hPa')}).length,cache:document.querySelector('.mountain-cache-status')?.textContent||''})`));
 assert.equal(requestsAfter.diagnostics,requestsBefore.diagnostics,'Die Cache-Wiederöffnung darf vor Ablauf der drei Minuten fehlgeschlagene Diagnostik nicht still erneut starten.');
 assert.ok(requestsAfter.cache.includes('Kurzzeitspeicher'),'Die Bergansicht muss beim Wiederöffnen den Cache-Treffer anzeigen.');
}

try{
 if(screenshotDir)await mkdir(screenshotDir,{recursive:true});
 server=await preview({root,logLevel:'silent',preview:{host:'127.0.0.1',port:0,strictPort:true}});
 const address=server.httpServer.address(),baseUrl=`http://127.0.0.1:${address.port}`;
 await waitFor('Vite-Produktionsvorschau',async()=>{const response=await fetch(baseUrl);return response.ok});

 // Each attempt must prove the real browser port; a fresh isolated profile
 // provides one bounded recovery from transient CI Chrome startup failures.
 // No assertion, UI viewport or security gate is bypassed on retry.
 let endpoint;
 const startupFailures=[];
 for(let attempt=1;attempt<=2;attempt++){
  chrome=spawn(chromiumPath,[
   '--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',
   '--remote-debugging-port=0','--remote-debugging-address=127.0.0.1',`--user-data-dir=${profile}`,'about:blank',
  ],{stdio:['ignore','ignore','pipe']});
  startup=browserStartDiagnostics(chrome);
  try{
   endpoint=await waitFor('Chromium-CDP-Port',async()=>{
    startup.assertRunning();
    const port=await readDevToolsPort(path.join(profile,'DevToolsActivePort'));
    if(!port)return null;
    try{
     const response=await fetch(`http://127.0.0.1:${port}/json/version`);
     if(!response.ok)return null;
     return {port,info:await response.json()};
    }catch{return null}
   },45000);
   break;
  }catch(error){
   startupFailures.push(`attempt ${attempt}: ${startup.describe()} · ${error.message}`);
   if(chrome?.exitCode===null){
    chrome.kill('SIGTERM');
    await Promise.race([once(chrome,'exit'),delay(1800)]);
    if(chrome.exitCode===null){chrome.kill('SIGKILL');await Promise.race([once(chrome,'exit'),delay(800)])}
   }
   if(attempt===2)throw new Error('Chromium-CDP-Start fehlgeschlagen: '+startupFailures.join(' | '),{cause:error});
   await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
   await mkdir(profile,{recursive:true});
  }
 }
 socket=new WebSocket(localCdpEndpoint(endpoint.info.webSocketDebuggerUrl,endpoint.port));
 socket.addEventListener('message',event=>{
  let packet;
  try{packet=JSON.parse(typeof event.data==='string'?event.data:Buffer.from(event.data).toString())}catch{return}
  if(!packet.id){
   if(packet.method==='Runtime.exceptionThrown')browserErrors.push({type:'exception',text:packet.params?.exceptionDetails?.text,description:packet.params?.exceptionDetails?.exception?.description,stack:packet.params?.exceptionDetails?.exception?.description});
   if(packet.method==='Runtime.consoleAPICalled'&&packet.params?.type==='error')browserErrors.push({type:'console',args:(packet.params.args||[]).map(item=>item.value??item.description??item.type)});
   return;
  }
  const request=pending.get(packet.id);
  if(!request)return;
  pending.delete(packet.id);
  if(packet.error)request.reject(new Error(packet.error.message));else request.resolve(packet);
 });
 await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true})});
 const target=await cdp('Target.createTarget',{url:'about:blank'},undefined);
 const attached=await cdp('Target.attachToTarget',{targetId:target.result.targetId,flatten:true},undefined);
 sessionId=attached.result.sessionId;
 await cdp('Page.enable');
 await cdp('Runtime.enable');
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true,screenWidth:390,screenHeight:844,screenOrientation:{type:'portraitPrimary',angle:0}});

 const location={id:'soelden-visual-fixture',name:'Sölden',latitude:46.9699,longitude:11.0076,elevation:1368,country:'Österreich',country_code:'AT',timezone:'Europe/Vienna'};
 const mountain={
  schemaVersion:2,enabled:true,season:'winter',middleEnabled:!twoStations,
  valleyElevation:1368,middleElevation:2500,summitElevation:3250,
  valleyName:'Talstation Gaislachkoglbahn · Sölden, Testprofil mit langem Stationsnamen',
  middleName:'Mittelstation Gaislachkogl · Sölden, Testprofil mit langem Stationsnamen',
  summitName:'Bergstation Rettenbachferner · Sölden, Testprofil mit langem Stationsnamen',
  valleyLatitude:46.9699,valleyLongitude:11.0076,middleLatitude:46.9550,middleLongitude:10.9840,summitLatitude:46.9280,summitLongitude:10.9400,
  profileSource:'manual',profileConfidence:'high',profileUpdatedAt:'2026-09-25T12:00:00.000Z',
 };
 const favorite={id:'mid-18-2-15-visual-fixture',location,alias:'MID 18.2.15 Sölden-Winterprofil',group:'Visualtests',isDefault:true,rules:{enabled:false},mountain,water:{enabled:false,waterType:'auto',activity:'general',maxWaveHeight:1.5,maxGustKt:28,minWaterTemperature:15}};
  await cdp('Page.addScriptToEvaluateOnNewDocument',{source:browserPrelude(favorite,location,mountain,enrichmentMode)});
 await cdp('Page.navigate',{url:`${baseUrl}/#mid-section-mountain`});
 await waitForValue('MID-Oberfläche',`Boolean(document.querySelector('.dashboard-bottom-tabs'))`,Boolean);
  try{
   const appReadiness=await waitForValue('Bergwetter mit Fixture-Daten',`(()=>{if(document.querySelector('#root .mid-startup-recovery'))return'recovery';return document.querySelector('.mountain-ski')&&document.querySelector('.mountain-current-source')&&document.querySelector('.mountain-seven-day-row')?'ready':''})()`,value=>Boolean(value),60000);
   assert.equal(appReadiness,'ready','Die App hat statt der Bergwetter-Oberfläche den Start-Recovery-Zustand angezeigt.');
  }catch(error){
   const diagnostic=await evaluate(`JSON.stringify({hash:location.hash,fixture:window.__mountainFixtureRequests?.slice(-12),body:document.body.innerText.slice(0,1800),root:document.querySelector('#root')?.innerHTML.slice(0,5000),bootStage:document.querySelector('#mid-boot-stage')?.textContent,guard:!!document.querySelector('#root .mid-startup-recovery'),mountain:document.querySelector('.mountain-ski')?.outerHTML.slice(0,1200),favorite:localStorage.getItem('mid:favorites'),lastStartError:localStorage.getItem('mid:runtime:last-start-error')})`);
   console.error(`Bergwetter-Browserdiagnose: ${diagnostic}\nBrowserfehler: ${JSON.stringify(browserErrors.slice(-20))}`);
  throw error;
 }
  assert.equal(await evaluate(`Boolean(document.querySelector('.mountain-model-comparison'))`),false,'Retired AT regional path must not display a comparison');
  const safetySurfaces=JSON.parse(await evaluate(`JSON.stringify({avalanche:!!document.querySelector('.mountain-avalanche-status'),methodology:!!document.querySelector('.mountain-methodology-grid'),obsolete:[...document.querySelectorAll('.mountain-ski *')].some(node=>node.textContent?.trim()==='Höhenwetter-Verlauf')})`));
  assert.ok(safetySurfaces.avalanche,'Amtlicher Lawinen-Statusblock fehlt.');
  assert.ok(safetySurfaces.methodology,'Gegliederte Methodik-/Sicherheitsfläche fehlt.');
  assert.equal(safetySurfaces.obsolete,false,'Redundante Bezeichnung „Höhenwetter-Verlauf“ ist sichtbar.');
  if(enrichmentMode)await verifyEnrichmentScenario(enrichmentMode);
  if(enrichmentOnly){
   console.log(`Berg-Zusatzdaten: ${enrichmentMode==='delayed'?'Kernprognose vor verzögerter Diagnostik':'Diagnosefehler und Cache-Wiederöffnung'} geprüft.`);
  }else{

   await clickButtonContaining('.mountain-season-control button','Winter');
   await waitForValue('Winterprofil aktiviert',`Boolean(document.querySelector('[data-mid-view="mountain-snow"]'))`,Boolean,60000);
   const winterStructure=JSON.parse(await evaluate(`JSON.stringify({hourly:Boolean(document.querySelector('.mountain-hourly-grid')),snow:Boolean(document.querySelector('[data-mid-view="mountain-snow"]')),extra:document.querySelectorAll('.mountain-peak-indicators>article').length})`));
   assert.ok(winterStructure.hourly&&winterStructure.snow,'Winterprofil muss Stundenraster und Schnee-Zusammenfassung zeigen.');
   assert.ok(winterStructure.extra>0,'Weitere Bergstations-Kennwerte müssen im Winterprofil erhalten bleiben.');
   await waitForValue('Qualifizierte alpine Stationswetterwerte',`document.querySelector('.mountain-station-weather')?.textContent||''`,value=>value.includes('ALBINA')&&value.includes('Windmaximum'));
   const beforeSummer=await mountainSeasonDiagnostic(),beforeSummerCore=await mountainFixtureCoreCount();
   await clickButtonContaining('.mountain-season-control button','Sommer');
   const immediatelyAfterSummer=await mountainSeasonDiagnostic();
   try{
    await waitForValue('Sommerprofil aktiviert',`!document.querySelector('[data-mid-view="mountain-snow"]')&&Boolean(document.querySelector('.mountain-hourly-grid'))`,Boolean,60000);
   }catch(error){
    const finalState=await mountainSeasonDiagnostic();
    throw new Error(`${error.message} Saison-Diagnose: ${JSON.stringify({beforeSummer,immediatelyAfterSummer,finalState,browserErrors:browserErrors.slice(-8)})}`);
   }
   assert.ok(await evaluate(`Boolean(document.querySelector('.mountain-station-weather'))`),'Sommerprofil behält echte Stationswetterwerte ohne Winterschneeblock.');
   const summerState=await mountainSeasonDiagnostic();
   assert.equal(summerState.buttons.find(button=>button.label==='Sommer')?.pressed,'true','Sommer-Profil muss als aktiv ausgezeichnet sein.');
   const afterSummerCore=await mountainFixtureCoreCount();
   assert.equal(afterSummerCore,beforeSummerCore,`Nur der Saisonmodus darf keinen zweiten identischen Original-BestMatch-Core-Abruf auslösen. Anfrage-Provenienz: ${JSON.stringify({beforeSummerCore,afterSummerCore,beforeSummer,immediatelyAfterSummer,summerState})}`);
   await clickButtonContaining('.mountain-season-control button','Winter');
   await waitForValue('Winterprofil für weitere Prüfungen wiederhergestellt',`Boolean(document.querySelector('[data-mid-view="mountain-snow"]'))`,Boolean,60000);
   assert.equal(await mountainFixtureCoreCount(),beforeSummerCore,'Auch der Rückwechsel auf Winter muss die bereits geladene Kernprognose weiterverwenden.');

  const initialDays=JSON.parse(await evaluate(`JSON.stringify({rows:document.querySelectorAll('.mountain-day-toggle:not(:disabled)').length,expanded:[...document.querySelectorAll('.mountain-day-toggle')].filter(button=>button.getAttribute('aria-expanded')==='true').length,periodCards:document.querySelectorAll('.mountain-period-card').length})`));
  assert.ok(initialDays.rows>=7,`Sieben-Tage-Übersicht hat nur ${initialDays.rows} bedienbare Tageszeilen.`);
  assert.equal(initialDays.expanded,0,'Forecast-Tagesdetails müssen zunächst geschlossen sein.');
  assert.equal(initialDays.periodCards,0,'Stundenintervalle dürfen vor Öffnen eines Tages nicht sichtbar sein.');
   const selectedStations=[];
    const stationCases=twoStations?[['Tal','Talstation Gaislachkoglbahn','-2'],['Berg','Bergstation Rettenbachferner','-12']]:[['Tal','Talstation Gaislachkoglbahn','-2'],['Mitte','Mittelstation Gaislachkogl','-7'],['Berg','Bergstation Rettenbachferner','-12']];
   for(const [label,station,temp] of stationCases){
   await clickButtonContaining('.mountain-level-picker button',label);
   await waitForValue(`Stufenwechsel ${label}`,`document.querySelector('.mountain-hourly-heading>span>strong')?.textContent||''`,value=>value.includes(station));
   const selected=JSON.parse(await evaluate(`JSON.stringify({name:document.querySelector('.mountain-hourly-heading>span>strong')?.textContent.trim()||'',temperature:document.querySelector('.mountain-hourly-temperature-row td strong')?.textContent.trim()||''})`));
   assert.ok(selected.temperature.includes(temp),`${label}: erwartete eigene Fixture-Temperatur mit ${temp} °C, erhalten ${JSON.stringify(selected)}.`);
   selectedStations.push(selected);
   const obs=JSON.parse(await evaluate(`JSON.stringify({snow:document.querySelector('[data-mid-view="mountain-snow"] tbody[data-role="${label==='Tal'?'valley':label==='Mitte'?'middle':'summit'}"]')?.innerText.replace(/\\s+/g,' ')||'',weather:document.querySelector('.mountain-station-weather')?.textContent||'',links:[...document.querySelectorAll('.mountain-station-measurements a')].map(node=>node.href)})`));
   assert.ok(label==='Mitte'?obs.snow.includes('Modellwert · keine passende Messstation in der Nähe')&&obs.snow.includes(' 34 '):obs.snow.includes('Gemessen ·')&&obs.snow.includes(label==='Tal'?' 0 ':' 136 '),`${label}: gemessene und modellierte Schneedecke müssen getrennt und eindeutig sein: ${JSON.stringify(obs)}`);
   const conditions=await evaluate(`document.querySelector('[data-mid-view="mountain-snow"] [aria-label="Aktuelle Werte je Höhenstufe"] tbody[data-role="${label==='Tal'?'valley':label==='Mitte'?'middle':'summit'}"]')?.innerText.replace(/\\s+/g,' ')||''`);
   assert.ok(label==='Mitte'?conditions.includes('Modellwerte · keine passende Wetterstation in der Nähe'):conditions.includes('Gemessen ·')&&conditions.includes(label==='Tal'?' 0° ':' −17° ')&&conditions.includes(' 0 %'),`${label}: aktuelle Mess- und Modellwerte müssen getrennt sein, echte Null bleibt sichtbar: ${conditions}`);
   assert.ok(obs.weather.includes('Feuchte 0 %')&&obs.weather.includes('Wind 0')&&obs.weather.includes('Windmaximum')&&obs.weather.includes('ungeprüfte Rohdaten'),`${label}: Wetterstationswerte/Null/Provenienz fehlen: ${JSON.stringify(obs)}`);
   assert.ok(obs.links.includes('https://creativecommons.org/licenses/by/4.0/'), 'Messwertlizenz fehlt');

   if(label==='Mitte'){
    await clickAt('.mountain-day-toggle:not(:disabled)',0);
    await waitForValue('Mittelstations-Intervalle mit fehlendem Niederschlag',`document.querySelectorAll('.mountain-period-card').length`,value=>value>0);
     const stationLabels=JSON.parse(await evaluate(`JSON.stringify({
      daily:document.querySelector('.mountain-seven-day-heading strong')?.textContent.trim()||'',
      day:document.querySelector('.mountain-day-toggle:not(:disabled)')?.getAttribute('aria-label')||'',
      hourly:document.querySelector('.mountain-day-detail[role="region"]')?.getAttribute('aria-label')||'',
      hourlyHeading:document.querySelector('.mountain-day-detail-level')?.textContent.trim()||''
     })`));
      const expectedElevation=`${mountain.middleElevation} m ü. NHN`;
      for(const [view,labelText] of Object.entries(stationLabels))assert.ok(labelText.includes(station)&&labelText.includes(expectedElevation),`Mittelstation/Höhe fehlt in der ${view}-Ansicht: ${JSON.stringify(stationLabels)}.`);
    const missing=JSON.parse(await evaluate(`JSON.stringify({day:document.querySelector('.mountain-day-precip b')?.childNodes[0]?.textContent.trim()||'',period:document.querySelector('.mountain-period-precip b')?.textContent.trim()||''})`));
    assert.equal(missing.day,'–','Fehlender Tagesniederschlag muss als „–“ statt als 0 dargestellt werden.');
    assert.equal(missing.period,'–','Fehlender Intervallniederschlag muss als „–“ statt als 0 dargestellt werden.');
    await clickAt('.mountain-day-toggle:not(:disabled)',0);
    await waitForValue('Mittelstations-Tagesdetails geschlossen',`document.querySelector('.mountain-day-toggle')?.getAttribute('aria-expanded')||''`,value=>value==='false');
   }
  }
  assert.equal(new Set(selectedStations.map(item=>item.temperature)).size,twoStations?2:3,twoStations?'Tal und Berg müssen getrennte Temperaturwerte verwenden.':'Tal, Mitte und Berg müssen getrennte Temperaturwerte verwenden.');
  await clickAt('.mountain-day-toggle:not(:disabled)',0);
 await waitForValue('Stundenkarten für den ersten Prognosetag',`document.querySelectorAll('.mountain-period-card').length`,value=>value>0);
  assert.equal(JSON.parse(await evaluate(`JSON.stringify({expanded:[...document.querySelectorAll('.mountain-day-toggle')].filter(button=>button.getAttribute('aria-expanded')==='true').length,details:document.querySelectorAll('.mountain-day-detail').length})`)).expanded,1,'Es darf genau ein Forecast-Tag geöffnet sein.');
  await clickAt('.mountain-day-toggle:not(:disabled)',1);
  await waitForValue('Exklusiver Wechsel zum zweiten Forecast-Tag',`JSON.stringify({first:document.querySelectorAll('.mountain-day-toggle')[0]?.getAttribute('aria-expanded'),second:document.querySelectorAll('.mountain-day-toggle')[1]?.getAttribute('aria-expanded'),details:document.querySelectorAll('.mountain-day-detail').length})`,value=>value===JSON.stringify({first:'false',second:'true',details:1}));
  await clickAt('.mountain-day-toggle:not(:disabled)',0);
  await waitForValue('Erster Forecast-Tag erneut geöffnet',`JSON.stringify({first:document.querySelectorAll('.mountain-day-toggle')[0]?.getAttribute('aria-expanded'),details:document.querySelectorAll('.mountain-day-detail').length})`,value=>value===JSON.stringify({first:'true',details:1}));
  const summitWindArrows=JSON.parse(await evaluate(`JSON.stringify(['.mountain-hourly-wind .wind-direction-arrow','.mountain-day-wind .wind-direction-arrow','.mountain-period-wind .wind-direction-arrow'].map(selector=>{const node=document.querySelector(selector);return{selector,label:node?.getAttribute('aria-label')||'',className:node?.className||'',color:node?getComputedStyle(node).color:''}}))`));
  for(const arrow of summitWindArrows)assert.ok(arrow.label&&arrow.className.includes('warning-4')&&arrow.color==='rgb(155, 89, 198)',`Windrichtung/Warnfarbe fehlt oder ist inkonsistent in ${arrow.selector}: ${JSON.stringify(arrow)}.`);
  const precipitationInterval=JSON.parse(await evaluate(`(()=>{
   const row=document.querySelector('.mountain-seven-day-row.open'),card=row?.querySelector('.mountain-period-card'),time=card?.querySelector('time')?.textContent.trim()||'',date=row?.getAttribute('data-forecast-date')||'',fixture=window.__mountainFixtureExpectedPrecipitation;
   const [start,end]=time.split('–'),clockMinutes=value=>{const[hour,minute]=value.split(':').map(Number);return hour*60+minute},durationMinutes=(clockMinutes(end)-clockMinutes(start)+1440)%1440,hours=durationMinutes/60,startIndex=fixture?.times?.indexOf(date+'T'+start)??-1,values=fixture?.byRole?.find(item=>item.role===2)?.values||[],expected=startIndex>=0?values.slice(startIndex+1,startIndex+hours+1).reduce((sum,value)=>sum+(Number.isFinite(value)?value:0),0):NaN,actualText=card?.querySelector('.mountain-period-precip b')?.textContent.trim()||'';
   const nativeText=card?.querySelector('.mountain-period-precip b')?.getAttribute('data-precipitation-mm');const nativePrecipitation=nativeText===null||nativeText===undefined?null:Number(nativeText),amountNode=card?.querySelector('[data-mid-forecast-amount="precipitation"]'),amountLabel=amountNode?.getAttribute('aria-label')||'';return JSON.stringify({time,date,hours,startIndex,expected,actualText,nativePrecipitation,amountLabel});
  })()`));
  assert.ok(precipitationInterval.startIndex>=0&&precipitationInterval.hours>=1&&precipitationInterval.hours<=3,`Dreistundenintervall lässt sich nicht auf Stundenquelle abbilden: ${JSON.stringify(precipitationInterval)}.`);
  assert.ok(Number.isFinite(precipitationInterval.nativePrecipitation)&&Math.abs(precipitationInterval.nativePrecipitation-precipitationInterval.expected)<1e-9,`Ungerundeter Intervallniederschlag muss exakt aus der Stundenquelle summiert sein: ${JSON.stringify(precipitationInterval)}.`);
  // Independent display oracle: display rounding cannot change the native interval sum.
  const amount=precipitationInterval.expected,rounded=new Intl.NumberFormat('de-DE',{useGrouping:false,maximumFractionDigits:amount<1?1:0}).format(amount);
  const expectedDisplayed=amount===0?'0 mm':amount<.1?'<0,1 mm':rounded+' mm';
  assert.equal(precipitationInterval.actualText,expectedDisplayed,`Gerundeter Punkt aus ungerundeter Intervallsumme: ${JSON.stringify({...precipitationInterval,expectedDisplayed})}.`);
  assert.ok(precipitationInterval.amountLabel.includes('Punktprognose, nur für die Anzeige gerundet; keine Unsicherheitsgrenzen; Modellwert '),'Bergprognose muss gerundeten Punkt und Originalmodellwert zugänglich voneinander unterscheiden.');
 await clickIfClosed('.mountain-snowline-summary');
 await waitForValue('Schneefallgrenzen-Prognose',`Boolean(document.querySelector('.mountain-snowline-horizons button'))`,Boolean);

  await clickAt('.mountain-day-toggle:not(:disabled)',0);
  await waitForValue('Erster Tag vor der Tag-/Nachtprüfung geschlossen',`document.querySelector('.mountain-day-toggle')?.getAttribute('aria-expanded')||''`,value=>value==='false');
  await clickAt('.mountain-day-toggle:not(:disabled)',1);
  await waitForValue('Vollständiger Folgetag für Tag-/Nachtprüfung geöffnet',`document.querySelectorAll('.mountain-period-card').length`,value=>value>0);
 const iconStates=await evaluate(`JSON.stringify({
  day:document.querySelectorAll('.mountain-period-card .mid-weather-pictogram[data-day-part="day"]').length,
  night:document.querySelectorAll('.mountain-period-card .mid-weather-pictogram[data-day-part="night"]').length,
   precipitation:[...document.querySelectorAll('.mountain-period-precip')].map(node=>[...node.classList]).flat().filter(value=>value.startsWith('mountain-precip-'))
 })`);
 const iconState=JSON.parse(iconStates);
 assert.ok(iconState.day>0,'Tages-Wetterpiktogramme fehlen in den 3-h-Zeitfenstern.');
 assert.ok(iconState.night>0,'Nacht-Wetterpiktogramme fehlen in den 3-h-Zeitfenstern.');
 assert.ok(iconState.precipitation.some(value=>value==='mountain-precip-heavy'||value==='mountain-precip-moderate'),`Regen-/Schnee-Intervalle erreichen keine moderate/starke Niederschlagsklasse: ${JSON.stringify(iconState)}`);
   await clickAt('.mountain-day-toggle:not(:disabled)',0);
   await waitForValue('Erster Forecast-Tag nach Tag-/Nachtprüfung exklusiv wieder geöffnet',`JSON.stringify({first:document.querySelectorAll('.mountain-day-toggle')[0]?.getAttribute('aria-expanded'),second:document.querySelectorAll('.mountain-day-toggle')[1]?.getAttribute('aria-expanded'),details:document.querySelectorAll('.mountain-day-detail').length})`,value=>value===JSON.stringify({first:'true',second:'false',details:1}));

 const unitBefore=JSON.parse(await snapshotWindAndWeather());
 await evaluate(`window.dispatchEvent(new CustomEvent('mid:open-settings',{detail:{section:'units'}}))`);
 await waitForValue('Einheitenauswahl',`Boolean([...document.querySelectorAll('.settings-dialog .settings-units-section .settings-unit-grid button')].some(button=>button.textContent.includes('km/h')&&button.getClientRects().length>0))`,Boolean);
 assert.equal(JSON.parse(await windUnitDiagnostic()).stored,'kn','Die Testfixture muss mit der Originaleinheit Knoten beginnen.');
 await clickButtonContaining('.settings-dialog .settings-units-section .settings-unit-grid button','km/h');
 try{
  await waitForValue('Windanzeige in km/h',`[...document.querySelectorAll('.settings-dialog .settings-units-section .settings-unit-grid button')].find(button=>button.textContent.includes('km/h'))?.getAttribute('aria-pressed')||''`,value=>value==='true');
 }catch(error){
  throw new Error(`${error.message} Wind-Einheitendiagnose: ${await windUnitDiagnostic()}; Browserfehler: ${JSON.stringify(browserErrors.slice(-8))}`);
 }
 await waitForValue('Wind-Einheit dauerhaft gespeichert',`localStorage.getItem('windUnit')||''`,value=>value==='kmh');
 const unitAfter=JSON.parse(await snapshotWindAndWeather());
 assert.notEqual(unitAfter.currentWind,unitBefore.currentWind,'Die aktuelle Wind-/Böenanzeige reagiert nicht auf die Einheitenauswahl.');
 assert.notEqual(unitAfter.dayWind,unitBefore.dayWind,'Die Tages-Windanzeige reagiert nicht auf die Einheitenauswahl.');
 assert.notEqual(unitAfter.periodWind,unitBefore.periodWind,'Die Intervall-Windanzeige reagiert nicht auf die Einheitenauswahl.');
 assert.equal(unitAfter.temperature,unitBefore.temperature,'Die Temperaturanzeige darf durch den Wind-Einheitenwechsel nicht verändert werden.');
 assert.equal(unitAfter.currentPrecipitation,unitBefore.currentPrecipitation,'Die Niederschlagswahrscheinlichkeit darf durch den Wind-Einheitenwechsel nicht verändert werden.');
 assert.equal(unitAfter.periodPrecipitation,unitBefore.periodPrecipitation,'Niederschlagsmengen dürfen durch den Wind-Einheitenwechsel nicht verändert werden.');
 await clickAt('.settings-dialog button[aria-label="Einstellungen schließen"]');
 await waitForValue('Geschlossene Einstellungen',`!document.querySelector('.settings-dialog')`,Boolean);
 await evaluate(`window.dispatchEvent(new CustomEvent('mid:open-settings',{detail:{section:'units'}}))`);
 await waitForValue('Persistente Wind-Auswahl nach erneutem Öffnen',`[...document.querySelectorAll('.settings-dialog .settings-units-section .settings-unit-grid button')].find(button=>button.textContent.includes('km/h'))?.getAttribute('aria-pressed')||''`,value=>value==='true');
 await clickAt('.settings-dialog button[aria-label="Einstellungen schließen"]');
 await waitForValue('Nach Wiederöffnung geschlossene Einstellungen',`!document.querySelector('.settings-dialog')`,Boolean);
    await clickButtonContaining('.mountain-season-control button','Winter');
    await waitForValue('Sölden-Winterprofil für die Viewport-Matrix',`Boolean(document.querySelector('[data-mid-view="mountain-snow"]'))`,Boolean,60000);
   if(!mountainOnly)await navigateToForecast();

 const results=[],surfaces=new Map();
 for(const viewport of viewports){
  for(const theme of themes){
   if(!mountainOnly)await navigateToForecast();
   await setViewport(viewport.width,viewport.height,theme);
   let forecastControls=[];
   if(!mountainOnly){
     await waitForValue(`${viewport.label} · ${theme}: Sichtbare Forecast-Zeithorizonte`,`[...document.querySelectorAll('.modern-forecast-horizons>button')].filter(button=>button.getClientRects().length&&button.getBoundingClientRect().width>0&&button.getBoundingClientRect().height>0).length`,value=>value>0);
     forecastControls=await measureControls('.modern-forecast-horizons>button');
    assert.ok(forecastControls.length>0,`${viewport.label} · ${theme}: Keine aktiven Forecast-Horizontziele messbar.`);
    for(const control of forecastControls){
     if(viewport.width<=850)assert.ok(control.width>=44&&control.height>=44,`${viewport.label} · ${theme}: Forecast „${control.label}“ ist ${control.width.toFixed(1)}×${control.height.toFixed(1)} statt mindestens 44×44 CSS-Pixel.`);
     assert.ok(control.hit,`${viewport.label} · ${theme}: Forecast „${control.label}“ ist an der Hitboxmitte überdeckt (${control.hitTarget}).`);
    }
   }
   await navigateToMountain();
   await waitForValue(`${viewport.label} · ${theme}: Aktive Bergansicht`,`document.querySelector('.mountain-ski')?.getBoundingClientRect().width||0`,value=>value>0,60000);
    await closeOpenMountainDays();
     await verifyMountainHourlyAccess(`${twoStations?'Zwei':'Drei'} Stationen · ${viewport.label} · ${theme}`);
   await verifyMountainZoneAnalysis(`${viewport.label} · ${theme}`,viewport,theme);
   const dayState=JSON.parse(await evaluate(`JSON.stringify({rows:document.querySelectorAll('.mountain-day-toggle:not(:disabled)').length,expanded:[...document.querySelectorAll('.mountain-day-toggle')].filter(button=>button.getAttribute('aria-expanded')==='true').length,periodCards:document.querySelectorAll('.mountain-period-card').length})`));
   assert.ok(dayState.rows>=7,`${viewport.label} · ${theme}: Es fehlen 7-Tage-Zeilen (${dayState.rows}).`);
   assert.equal(dayState.expanded,0,`${viewport.label} · ${theme}: Tagesdetails müssen beim Einstieg geschlossen sein.`);
   assert.equal(dayState.periodCards,0,`${viewport.label} · ${theme}: Stundenkarten müssen beim Einstieg geschlossen sein.`);
    const summaryPresentation=JSON.parse(await evaluate(`(()=>{
     const weekdayNames=new Set(['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag']);
     const rows=[...document.querySelectorAll('.mountain-day-toggle:not(:disabled)')],visible=node=>node&&node.getClientRects().length>0;
     const rowInfo=rows.map(button=>{
      const date=button.querySelector('.mountain-day-date>b'),cells=[...button.querySelectorAll('.mountain-day-date,.mountain-day-weather,.mountain-day-temperature,.mountain-day-wind,.mountain-day-precip,.mountain-day-snowline,.mountain-day-sunshine,.mountain-day-expand')].filter(visible),rects=cells.map(node=>node.getBoundingClientRect());
      let overlaps=0;for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++)if(rects[i].right>rects[j].left+1&&rects[j].right>rects[i].left+1&&rects[i].bottom>rects[j].top+1&&rects[j].bottom>rects[i].top+1)overlaps++;
      return{horizontalOverflow:button.scrollWidth>button.clientWidth+1,weekdayOverflow:date?date.scrollWidth>date.clientWidth+1:true,ellipsis:date?getComputedStyle(date).textOverflow==='ellipsis'||/…|\\.\\.\\./.test(date.textContent||''):true,overlaps};
     });
     const snow=[...document.querySelectorAll('.mountain-day-snow-value>strong')].map(node=>node.textContent.trim()),sun=[...document.querySelectorAll('.mountain-day-sunshine>b')].map(node=>node.textContent.trim()),labels=rows.map(button=>button.querySelector('.mountain-day-date>b')?.textContent.trim()||''),weekdays=labels.filter(label=>weekdayNames.has(label)).length;
     return JSON.stringify({rowCount:rows.length,rowInfo,snow,sun,weekdays});
    })()`));
    const stationGeometry=JSON.parse(await evaluate(`JSON.stringify([...document.querySelectorAll('.mountain-station-measurements,[data-mid-view="mountain-snow"] table')].map(node=>({client:node.clientWidth,scroll:node.scrollWidth,left:node.getBoundingClientRect().left,right:node.getBoundingClientRect().right,width:innerWidth,visible:node.getClientRects().length>0})))`));
    assert.ok(stationGeometry.length>=2&&stationGeometry.every(row=>row.visible&&row.scroll<=row.client+1&&row.left>=-1&&row.right<=row.width+1),`${viewport.label} · ${theme}: Stationsmesswerte überschreiten Breite: ${JSON.stringify(stationGeometry)}`);
    assert.ok(summaryPresentation.rowCount>=7,`${viewport.label} · ${theme}: Tageswerte für sieben Prognosetage fehlen.`);
    assert.ok(summaryPresentation.weekdays>=5,`${viewport.label} · ${theme}: Vollständige Wochentagsnamen fehlen (${summaryPresentation.weekdays}).`);
    assert.ok(summaryPresentation.rowInfo.every(row=>!row.horizontalOverflow&&!row.weekdayOverflow&&!row.ellipsis&&!row.overlaps),`${viewport.label} · ${theme}: Geschlossene Tageszeile ist abgeschnitten, horizontal breiter als ihr Container oder überlappt: ${JSON.stringify(summaryPresentation.rowInfo)}.`);
    assert.ok(summaryPresentation.snow.every(value=>approvedSnowPoint.test(value)),`${viewport.label} · ${theme}: Schneemengen haben nicht das vereinbarte Format: ${summaryPresentation.snow.join(', ')}.`);
    assert.ok(summaryPresentation.sun.every(value=>/^(?:\d+ h|–) · UVI (?:\d+(?:,\d+)?|–)$/.test(value)),`${viewport.label} · ${theme}: Sonnenscheindauer/UVI haben kein gültiges Stunden-/Tagesmaximum-Format: ${summaryPresentation.sun.join(', ')}.`);
   await clickIfClosed('.mountain-day-toggle:not(:disabled)');
   await waitForValue('Stundenkarten je Test-Viewport',`document.querySelectorAll('.mountain-period-card').length`,value=>value>0);
    const periodPresentation=JSON.parse(await evaluate(`(()=>{
      const scroll=document.querySelector('.mountain-period-table-scroll'),table=document.querySelector('.mountain-period-grid'),snow=[...document.querySelectorAll('.mountain-period-snow')].map(node=>node.textContent.trim()),visible=node=>node.getClientRects().length>0,cells=[...(table?.querySelectorAll('td')||[])].filter(visible),content=cells.flatMap(cell=>[cell,...cell.querySelectorAll('*')]).filter(visible),outside=content.filter(node=>{const r=node.getBoundingClientRect();return r.left < -1||r.right>innerWidth+1}),clipped=content.filter(node=>{const style=getComputedStyle(node);return ['hidden','clip'].includes(style.overflowX)&&node.scrollWidth>node.clientWidth+1});
      return JSON.stringify({scrollWidth:scroll?.scrollWidth||0,clientWidth:scroll?.clientWidth||0,tableWidth:table?.scrollWidth||0,tableClientWidth:table?.clientWidth||0,documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,outsideCount:outside.length,clippedCount:clipped.length,snow});
    })()`));
    assert.ok(periodPresentation.snow.every(value=>approvedSnowPoint.test(value)),`${viewport.label} · ${theme}: Intervall-Neuschnee nicht im vereinbarten Format: ${periodPresentation.snow.join(', ')}.`);
    assert.ok(periodPresentation.documentWidth<=periodPresentation.viewportWidth+1,`${viewport.label} · ${theme}: 3-h-Details erweitern die Dokumentbreite (${periodPresentation.documentWidth}/${periodPresentation.viewportWidth}).`);
    assert.equal(periodPresentation.outsideCount,0,`${viewport.label} · ${theme}: sichtbare 3-h-Tabelleninhalte liegen außerhalb des Viewports.`);
    assert.equal(periodPresentation.clippedCount,0,`${viewport.label} · ${theme}: sichtbare 3-h-Tabelleninhalte werden innerhalb ihrer Zellen abgeschnitten.`);
    if(viewport.width<=900)assert.ok(periodPresentation.scrollWidth<=periodPresentation.clientWidth+1&&periodPresentation.tableWidth<=periodPresentation.tableClientWidth+1,`${viewport.label} · ${theme}: das primäre Stundenraster darf intern horizontal scrollen; geöffnete 3-h-Tagesdetails müssen vollständig sichtbar bleiben (${JSON.stringify(periodPresentation)}).`);
   await clickIfClosed('.mountain-snowline-summary');
   await waitForValue('Schneefallgrenzen-Zeiträume je Test-Viewport',`document.querySelectorAll('.mountain-snowline-horizons button').length`,value=>value>0);
    const controls=await measureControls('.mountain-season-control button,.mountain-level-picker button,.mountain-day-toggle:not(:disabled),.mountain-snowline-summary,.mountain-zone-summary,.mountain-snowline-horizons button,.mountain-enrichment-disclosure>summary');
   assert.ok(controls.length>=15,`${viewport.label} · ${theme}: Vergleichbare Berg-/Forecast-Controls fehlen (${controls.length}).`);
   for(const control of controls){
    if(viewport.width<=850)assert.ok(control.width>=44&&control.height>=44,`${viewport.label} · ${theme}: „${control.label}“ ist ${control.width.toFixed(1)}×${control.height.toFixed(1)} statt mindestens 44×44 CSS-Pixel.`);
     assert.ok(control.hit,`${viewport.label} · ${theme}: „${control.label}“ ist an der Hitboxmitte überdeckt (${control.hitTarget}, left ${control.left.toFixed(1)}, top ${control.top.toFixed(1)}).`);
   }
    await waitFor('Seitenende nach abgeschlossenem Viewport-/Theme-Layout',()=>evaluate(`new Promise(resolve=>{window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(Math.abs(scrollY-Math.max(0,document.documentElement.scrollHeight-innerHeight))<=2)))})`),5000);
    const geometry=JSON.parse(await evaluate(`(()=>{
     const root=document.querySelector('.mountain-ski'),r=root.getBoundingClientRect(),surface=getComputedStyle(document.documentElement).getPropertyValue('--surface').trim();
     const heading=root.querySelector('.mountain-hourly-heading>span>strong'),day=root.querySelector('.mountain-day-toggle'),rail=root.querySelector('.mountain-hourly-scroll'),railRect=rail?.getBoundingClientRect(),railStyle=rail?getComputedStyle(rail):null;
     const app=document.querySelector('.app'),main=app?.querySelector(':scope > main'),footer=app?.querySelector(':scope > footer'),bar=document.querySelector('.dashboard-bottom-tabs');
     const mainRect=main?.getBoundingClientRect(),footerRect=footer?.getBoundingClientRect(),barRect=bar?.getBoundingClientRect(),barStyle=bar?getComputedStyle(bar):null;
     const safeBottomCss=getComputedStyle(document.documentElement).getPropertyValue('--mid-safe-bottom').trim(),safeBottom=parseFloat(safeBottomCss)||0,maxScroll=Math.max(0,document.documentElement.scrollHeight-innerHeight);
     const footerClearance=footerRect?innerHeight-footerRect.bottom:null,requiredClearance=barRect?barRect.height+Math.max(innerHeight-barRect.bottom,safeBottom):null;
     return JSON.stringify({surface,documentWidth:document.documentElement.scrollWidth,documentHeight:document.documentElement.scrollHeight,viewportWidth:innerWidth,viewportHeight:innerHeight,scrollY,rootWidth:r.width,rootLeft:r.left,rootRight:r.right,rootTop:r.top,rootBottom:r.bottom,stationName:heading?.textContent.trim()||'',dayHeight:day?.getBoundingClientRect().height||0,periods:root.querySelectorAll('.mountain-period-card').length,windUnit:localStorage.getItem('windUnit'),hourlyScroll:railRect?{left:railRect.left,right:railRect.right,width:railRect.width,clientWidth:rail.clientWidth,scrollWidth:rail.scrollWidth,overflowX:railStyle.overflowX}:null,pageEnd:{atBottom:Math.abs(scrollY-maxScroll)<=2,mainBottom:mainRect?.bottom??null,footerBottom:footerRect?.bottom??null,footerClearance,requiredClearance},bottomBar:barRect?{left:barRect.left,right:barRect.right,top:barRect.top,bottom:barRect.bottom,height:barRect.height,position:barStyle.position,safeBottom:safeBottomCss}:null});
    })()`));
   assert.ok(geometry.surface,`${viewport.label} · ${theme}: Theme-Oberflächenfarbe fehlt.`);
   assert.ok(geometry.documentWidth<=viewport.width+1,`${viewport.label} · ${theme}: Dokument läuft horizontal über (${geometry.documentWidth}px bei ${viewport.width}px).`);
   assert.ok(geometry.rootLeft>=-1&&geometry.rootRight<=viewport.width+1,`${viewport.label} · ${theme}: Bergwetter-Surface liegt außerhalb des Viewports.`);
    assert.ok(geometry.rootTop+geometry.scrollY>=-1&&geometry.rootBottom+geometry.scrollY<=geometry.documentHeight+1,`${viewport.label} · ${theme}: Bergwetter-Surface liegt außerhalb des vertikal scrollbaren Dokuments.`);
   assert.ok(geometry.stationName.includes('langem Stationsnamen'),`${viewport.label} · ${theme}: Lang benannte Höhenstation fehlt.`);
   assert.ok(geometry.periods>0,`${viewport.label} · ${theme}: Niederschlags-/Schneezeitfenster fehlen.`);
    assert.ok(geometry.hourlyScroll&&geometry.hourlyScroll.width<=geometry.rootWidth+1&&geometry.hourlyScroll.right<=viewport.width+1,`${viewport.label} · ${theme}: Stündliches Höhenraster liegt außerhalb des Layouts.`);
    assert.ok(['auto','scroll'].includes(geometry.hourlyScroll.overflowX),`${viewport.label} · ${theme}: Stündliches Höhenraster ist nicht scrollbar.`);
    if(viewport.width<=850){
     assert.ok(geometry.bottomBar,`${viewport.label} · ${theme}: Mobile Floating Bottom-Bar fehlt.`);
     assert.ok(geometry.bottomBar.left>=-1&&geometry.bottomBar.right<=viewport.width+1&&geometry.bottomBar.bottom<=viewport.height+1,`${viewport.label} · ${theme}: Bottom-Bar liegt außerhalb des Viewports (${JSON.stringify(geometry.bottomBar)}).`);
     assert.equal(geometry.bottomBar.position,'fixed',`${viewport.label} · ${theme}: Bottom-Bar ist nicht fixiert.`);
      assert.ok(geometry.pageEnd.atBottom,`${viewport.label} · ${theme}: Dokument wurde vor der Seitenendprüfung nicht bis zum Ende gescrollt (${JSON.stringify(geometry.pageEnd)}).`);
      assert.ok(geometry.pageEnd.mainBottom!==null&&geometry.pageEnd.mainBottom<=geometry.bottomBar.top+1,`${viewport.label} · ${theme}: letzter Seiteninhalt überlappt die Bottom-Bar (${JSON.stringify({pageEnd:geometry.pageEnd,bottomBar:geometry.bottomBar})}).`);
      assert.ok(geometry.pageEnd.footerBottom!==null&&geometry.pageEnd.footerBottom<=geometry.bottomBar.top+1,`${viewport.label} · ${theme}: Footer überlappt die Bottom-Bar (${JSON.stringify({pageEnd:geometry.pageEnd,bottomBar:geometry.bottomBar})}).`);
      assert.ok(geometry.pageEnd.footerClearance!==null&&geometry.pageEnd.requiredClearance!==null&&geometry.pageEnd.footerClearance>=geometry.pageEnd.requiredClearance-1,`${viewport.label} · ${theme}: reale Footer-Reserve unterschreitet Bottom-Bar-/Safe-Area-Bedarf (${JSON.stringify({pageEnd:geometry.pageEnd,bottomBar:geometry.bottomBar})}).`);
     assert.ok(geometry.bottomBar.safeBottom.endsWith('px'),`${viewport.label} · ${theme}: Safe-Area-Inset ist nicht aufgelöst (${geometry.bottomBar.safeBottom}).`);
    }
   const key=`${viewport.width}x${viewport.height}`;
   if(surfaces.has(key))assert.notEqual(geometry.surface,surfaces.get(key),`${key}: Light und Dark verwenden dieselbe Oberflächenfarbe.`);
   else surfaces.set(key,geometry.surface);
   await scrollMountainToTop();
   if(screenshotDir){
    const image=await cdp('Page.captureScreenshot',{format:'jpeg',quality:78,fromSurface:true,captureBeyondViewport:false});
    const screenshot=`mountain-${viewport.id}-${theme}.jpg`;
    await writeFile(path.join(screenshotDir,screenshot),Buffer.from(image.result.data,'base64'));
    geometry.screenshot=`screenshots/${screenshot}`;
   }
    const minTouchEdge=[...forecastControls,...controls].length?Math.min(...[...forecastControls,...controls].map(control=>Math.min(control.width,control.height))):Number.NaN;
    results.push({viewport,theme,geometry,forecastControls:forecastControls.length,mountainControls:controls.length,minTouchTarget:Number.isFinite(minTouchEdge)?`${minTouchEdge.toFixed(1)} px Kantenlänge`:'–'});
    if(!mountainOnly)await navigateToForecast();
  }
 }

 // A second fixture in the SAME app/browser session exercises the active CH
 // regional path, its partial coverage and the stronger alternative in both themes.
 if(!twoStations&&!enrichmentMode){
  const comparisonSelector='.mountain-model-comparison';
  // Isolate persisted app state (including IndexedDB/service workers) from the
  // completed AT matrix. Reuse the browser, server and candidate build.
  const isolated=await cdp('Target.createBrowserContext',{},null);
  const regionalTarget=await cdp('Target.createTarget',{url:'about:blank',browserContextId:isolated.result.browserContextId},null);
  const regionalSession=await cdp('Target.attachToTarget',{targetId:regionalTarget.result.targetId,flatten:true},null);
  sessionId=regionalSession.result.sessionId;
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true,screenWidth:390,screenHeight:844,screenOrientation:{type:'portraitPrimary',angle:0}});
  const swissLocation={...location,id:'zermatt-regional-fixture',name:'Zermatt',latitude:46.0207,longitude:7.7491,elevation:1620,country:'Schweiz',country_code:'CH',timezone:'Europe/Zurich'};
  const swissMountain={...mountain,valleyElevation:1620,middleElevation:2400,summitElevation:3300,valleyName:'Talstation Zermatt · Testprofil',middleName:'Mittelstation Zermatt · Testprofil',summitName:'Bergstation Zermatt · Testprofil',valleyLatitude:46.0207,valleyLongitude:7.7491,middleLatitude:46.008,middleLongitude:7.73,summitLatitude:45.995,summitLongitude:7.72};
  await cdp('Page.addScriptToEvaluateOnNewDocument',{source:browserPrelude({...favorite,id:'mid-ch-regional-fixture',alias:'Zermatt · Regionalmodell',location:swissLocation,mountain:swissMountain},swissLocation,swissMountain,'',true)});
  await cdp('Page.navigate',{url:`${baseUrl}/#mid-section-mountain`});
  try{
   await waitForValue('Schweizer MID-Oberfläche',`Boolean(document.querySelector('.dashboard-bottom-tabs'))`,Boolean);
   await navigateToMountain();
   await waitForValue('Schweizer Bergwetter',`document.querySelector('.mountain-hourly-heading>span>strong')?.textContent||''`,value=>value.includes('Zermatt'),60000);
   await clickButtonContaining('.mountain-level-picker button','Bergstation');
   await waitForValue('Aktives Schweizer Regionalmodell',`document.querySelector('${comparisonSelector} summary')?.textContent||''`,value=>value.includes('MeteoSwiss ICON-CH1'),60000);
  }catch(error){
   const diagnostic=await evaluate(`JSON.stringify({hash:location.hash,heading:document.querySelector('.mountain-hourly-heading')?.textContent,requests:window.__mountainFixtureRequests?.slice(-25),body:document.body.innerText.slice(0,1300),favorite:localStorage.getItem('mid:favorites'),lastLocation:localStorage.getItem('mid:lastLocation'),startup:localStorage.getItem('mid:runtime:last-start-error'),comparison:document.querySelector('.mountain-model-comparison')?.textContent})`);
   throw new Error(`${error.message} | regional fixture: ${diagnostic} | browser errors: ${JSON.stringify(browserErrors.slice(-8))}`,{cause:error});
  }
  assert.ok(await evaluate(`window.__mountainFixtureRequests.some(raw=>new URL(raw).searchParams.get('models')==='meteoswiss_icon_ch1')`),'The real regional fetch path must be exercised');
  const readComparison=()=>evaluate(`JSON.stringify({summary:document.querySelector('${comparisonSelector} summary')?.textContent||'',text:document.querySelector('${comparisonSelector}')?.textContent||'',current:document.querySelector('.mountain-current-source')?.textContent||'',gusts:[...document.querySelectorAll('.mountain-hourly-wind small')].map(e=>Number.parseInt(e.textContent,10)),width:document.documentElement.scrollWidth,viewport:innerWidth,open:!!document.querySelector('${comparisonSelector}[open]')})`).then(JSON.parse);
  const summit=await readComparison();
  assert.ok(summit.gusts.includes(70)&&summit.gusts.every(gust=>gust===70||gust===90),'Regional wind and retained initial base must reach the actual table');
  assert.match(summit.summary,/bis 90/);assert.match(summit.text,/Best Match 90/);assert.match(summit.text,/ICON-CH1 70/);
  assert.match(summit.text,/Niederschlagsmenge 2\/12 Std\./);assert.match(summit.text,/keine kalibrierte Unsicherheit oder amtliche Warnung/);
  const phaseDisplay=()=>evaluate(`JSON.stringify((()=>{
   const table=document.querySelector('.mountain-hourly-grid'),fixture=window.__mountainFixtureExpectedPrecipitation,
    times=[...table.querySelectorAll('thead time')].map(e=>e.getAttribute('datetime')),
    amounts=[...table.querySelectorAll('.mountain-hourly-precip [data-mid-forecast-amount="precipitation"]')];
   return [25,26,27].map(index=>{const time=fixture.times[index],visible=times.indexOf(time),node=amounts[visible];
    return {time,visible,label:node?.getAttribute('aria-label')||'',text:node?.textContent||'',base:fixture.byRole[2].values[index+1]};});
  })())`).then(JSON.parse);
  const phases=await phaseDisplay();
  assert.ok(phases.every(p=>p.visible>=0),`All three phase fixture intervals must be displayed: ${JSON.stringify(phases)}`);
  assert.match(phases[0].label,/Modellwert 4 mm/,'Healthy regional amount reaches preceding-hour cell');
  assert.equal(phases[1].base,2.3);assert.match(phases[1].label,/Modellwert 2 mm/,'Contradictory 0.1/10/3 regional interval falls back to original basis');
  assert.match(phases[2].label,/Modellwert 1 mm/,'Rounded liquid components remain admissible');
  assert.match(summit.current,/Basis: Open-Meteo Best Match/);
  // One station with no usable regional group must not inherit another's source.
  await clickButtonContaining('.mountain-level-picker button','Mittelstation');
  await waitForValue('Mittelstation ohne Regionalwerte',`document.querySelector('.mountain-hourly-heading>span>strong')?.textContent||''`,value=>value.includes('Mittelstation'));
  const middle=await readComparison();assert.equal(middle.summary,'');assert.ok(middle.gusts.length&&middle.gusts.every(gust=>gust===59));assert.match(middle.current,/Basis: Open-Meteo Best Match/);
  await clickButtonContaining('.mountain-level-picker button','Talstation');
  await waitForValue('Talstation mit Regionalmodell',`document.querySelector('${comparisonSelector} summary')?.textContent||''`,value=>value.includes('bis 50'));
  const valley=await readComparison();assert.ok(valley.gusts.includes(50)&&valley.gusts.every(gust=>gust===40||gust===50));assert.match(valley.text,/Best Match 40/);assert.match(valley.text,/ICON-CH1 50/);
  await clickButtonContaining('.mountain-level-picker button','Bergstation');
  for(const viewport of viewports)for(const theme of themes){
   await setViewport(viewport.width,viewport.height,theme);
   const state=await readComparison();assert.match(state.summary,/MeteoSwiss ICON-CH1/);
   if(!state.open)await clickAt(comparisonSelector+' > summary');
   await waitForValue('Modellvergleich geöffnet',`Boolean(document.querySelector('${comparisonSelector}[open]'))`,Boolean);
   const controls=await measureControls(comparisonSelector+' > summary');
   assert.equal(controls.length,1);assert.ok(controls[0].hit&&controls[0].height>=44&&controls[0].width>=44,`Regional disclosure ${viewport.label} ${theme}: ${JSON.stringify(controls)}`);
   const expanded=await readComparison();assert.ok(expanded.width<=expanded.viewport+1,`Regional comparison must not overflow ${viewport.label} ${theme}`);
   assert.match(expanded.text,/Niederschlagsmenge 2\/12 Std\./);
   assert.match((await phaseDisplay())[1].label,/Modellwert 2 mm/,`Contradictory interval remains base in ${viewport.label} ${theme}`);
   await clickAt(comparisonSelector+' > summary');
   await waitForValue('Modellvergleich geschlossen',`!document.querySelector('${comparisonSelector}[open]')`,Boolean);
  }
  await cdp('Target.disposeBrowserContext',{browserContextId:isolated.result.browserContextId},null);
  console.log(`Alpine regional comparison: actual CH model path, contradictory phase fallback/rounding edge, partial precipitation intervals, both alternative gust directions, missing middle height, and disclosure ${viewports.length} × ${themes.length} themes verified.`);
 }

 if(screenshotDir){
  const rows=results.map(result=>{
   const {viewport,theme,geometry}=result;
   return`| ${viewport.label} · ${theme==='light'?'Light':'Dark'} | ${viewport.width}×${viewport.height} | ${result.forecastControls} | ${result.mountainControls} | ${result.minTouchTarget} | ${geometry.documentWidth} / ${viewport.width} px | ${geometry.hourlyScroll.scrollWidth} / ${geometry.hourlyScroll.clientWidth} px | ${geometry.surface} | [Screenshot](${geometry.screenshot}) |`;
  }).join('\n');
  const screenshots=results.map(result=>`### ${result.viewport.label} · ${result.theme==='light'?'Light':'Dark'} (${result.viewport.width}×${result.viewport.height})\n\n![${result.viewport.label} · ${result.theme}](screenshots/mountain-${result.viewport.id}-${result.theme}.jpg)`).join('\n\n');
  const runScope=mountainOnly?'Mountain-only; allgemeine Forecast-Navigation und deren Touch-Target-Prüfung übersprungen.':'Standardlauf einschließlich allgemeiner Forecast-Navigation und Touch-Target-Prüfung.';
    const report=`# MID 18.2.14 · Berg-/Wintersport Visual Acceptance\n\nDeterministischer Browserlauf der echten App-Komponenten mit kontrollierten Open-Meteo-, GeoSphere- und Ensemble-Antworten. Die Fixture-Daten sind Testdaten, keine aktuelle Wetterlage. Erstellt: ${new Date().toISOString()}.\n\n**Laufumfang:** ${runScope}\n\n## Matrix\n\n| Gerät | Viewport | Theme | Forecast-Ziele | Bergziele | kleinste Hitbox-Kantenlänge | Dokument-/Viewportbreite | Stundenraster (Inhalt/Ansicht) | Surface | Screenshot |\n|---|---:|---|---:|---:|---:|---:|---:|---:|---|\n${rows}\n\n## Geprüfte Zustände\n\n- 6 Viewports × Light/Dark; kein horizontaler Dokumentüberlauf; Theme-Oberflächen unterscheiden sich je Viewport.\n- Saisonwahl, saisonale Reihenfolge aktueller Kennzahlen und der Bergstationswerte, Höhenstufen, Tageszeilen und Schneefallgrenzen-Zeiträume: mittiger Trefferpunkt nicht überdeckt; bei Viewports bis 850 px mindestens 44×44 CSS-Pixel. Mobile Bottom-Bar, Safe-Area-Inset und Inhaltsabstand werden geprüft.\n- Tal/Mitte/Berg zeigen unterschiedliche, fixture-eigene Temperaturen. Tagesprognose und geöffnete Stundenansicht nennen die ausgewählte Station samt Höhe. Sieben Tage starten geschlossen; beim Öffnen bleibt höchstens ein Tag erweitert. Fehlender Mittelstationsniederschlag wird als „–“ gezeigt.\n- Geöffnete Stundenkarten summieren die Niederschlagsmengen der zugrunde liegenden stündlichen Fixture-Werte für das dargestellte 1–3-h-Intervall. Tages-/Nacht-Piktogramme und Regen-/Schneeintensität sind enthalten.\n- Windwechsel in den MID-Einstellungen (kn → km/h) ändert aktuelle, Tages- und Intervallwerte, aber nicht Temperatur oder Niederschlag. Richtungspfeile und DWD-Warnfarbe werden in aktuellen, Tages- und Intervallwerten geprüft.\n\n## Offenes Daten-/UI-Mapping\n\nDie zusätzliche Höhenmatrix mit 1-h/3-h-Steuerung und matrixspezifischer Warnfläche ist im gültigen Drei-Höhenstufen-Datensatz nicht sichtbar: Der Fallback auf diese Matrix greift nur bei leerer Höhenstufenliste, während die Matrix selbst die erste Höhenstufe benötigt. Daher sind deren Bedienelemente und Warnflächenfarbe nicht als visuell abgenommen ausgewiesen.\n\n## Datenabdeckung und Grenzen\n\nDie kontrollierten Fixture-Antworten decken drei Höhenpunkte, aktuelle/tägliche/stündliche Werte und ein vollständiges Testintervall ab; sie sind keine Live-Provider-Prüfung. Optionale Open-Meteo-Felder, reale GeoSphere-Verfügbarkeit und Ensemble-Verfügbarkeit bleiben providerabhängig. Die UI-Assertions prüfen Darstellung, Zuordnung und Einheitenverhalten, nicht die Richtigkeit einer aktuellen Wetterlage.\n\n## Screenshots\n\n${screenshots}\n`;
    const acceptedReport=report
     .replace('# MID 18.2.14 · Berg-/Wintersport Visual Acceptance','# MID 18.2.15 · Berg-/Wintersport Visual Acceptance')
    .replace('## Offenes Daten-/UI-Mapping\n\nDie zusätzliche Höhenmatrix mit 1-h/3-h-Steuerung und matrixspezifischer Warnfläche ist im gültigen Drei-Höhenstufen-Datensatz nicht sichtbar: Der Fallback auf diese Matrix greift nur bei leerer Höhenstufenliste, während die Matrix selbst die erste Höhenstufe benötigt. Daher sind deren Bedienelemente und Warnflächenfarbe nicht als visuell abgenommen ausgewiesen.','## Stundenraster\n\nDer standardmäßig geschlossene Stundenraster folgt direkt auf die Sieben-Tage-Ansicht. 1-h-/3-h-Umschaltung, Rollenbeschriftungen, Windrichtungspfeile, Warnzellen und interner horizontaler Overflow wurden in beiden Themes über sechs Viewports geprüft.')
    .replace('Die kontrollierten Fixture-Antworten decken drei Höhenpunkte',`Die kontrollierten Fixture-Antworten decken ${twoStations?'zwei':'drei'} Höhenpunkte`);
    const preciseReport=acceptedReport.replace('interner horizontaler Overflow wurden in beiden Themes über sechs Viewports geprüft.','Horizontaler Scroll wird nur bei tatsächlichem Matrix-Overflow verlangt und bleibt auf die Matrix begrenzt; andernfalls sind erste und letzte Spalte ohne Scroll sichtbar. Die Dokumentbreite bleibt innerhalb des Viewports, und bei Overflow werden Touch-Scroll sowie Zugriff auf beide Randspalten geprüft.');
    await writeFile(path.join(visualDir,'MID_18.2.15_mountain_visual_acceptance.md'),preciseReport);
 }
   console.log(`Berg-/Wintersport: echter App-Render, saisonale Kennzahlenpriorität, Stationshöhen, Hitboxen, Einheiten und Tag/Nacht geprüft: ${viewports.length} Viewports × ${themes.length} Themes.${mountainOnly?' Forecast-Navigation/-Touch-Target ausgelassen.':''}${screenshotDir?` Screenshots und Matrix: ${path.relative(root,visualDir)}.`:''}`);
  }
}finally{
 for(const request of pending.values())request.reject(new Error('CDP-Verbindung beendet.'));
 socket?.close();
 if(chrome&&chrome.exitCode===null){
  chrome.kill('SIGTERM');
  await Promise.race([once(chrome,'exit'),delay(1800)]);
  if(chrome.exitCode===null){chrome.kill('SIGKILL');await Promise.race([once(chrome,'exit'),delay(800)])}
 }
 if(server)await server.close();
 await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}
