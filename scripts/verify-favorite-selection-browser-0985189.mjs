import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {dirname,join} from 'node:path';
import {createServer} from 'vite';
import {transform} from 'esbuild';

const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8');
const strip=app.slice(app.indexOf('function FavoriteQuickStrip('),app.indexOf('function HeightInput('));
const reveal=app.slice(app.indexOf('function revealWithinScrollContainer('),app.indexOf('let favoriteIdFallbackCounter='));
const persist=app.split('\n').find(line=>line.startsWith('function persistSelectedLocation('));
const fixture=`import React,{useRef,useLayoutEffect,useState} from 'react';import {createRoot} from 'react-dom/client';import {Star,LocateFixed,MountainSnow,Waves,Settings2} from 'lucide-react';import '/src/styles.css';import '/src/midPresentation.css';
const LOCATION_STORAGE_KEY='mid:lastLocation',LOCATION_UPDATED_AT_KEY='mid:lastLocation:updated-at';
const writeDurableStorageValue=()=>{throw new DOMException('Injected blocked storage','SecurityError')};
const favoriteLabel=item=>item.alias||item.location.name,matchingStoredFavorite=(favorites,current)=>favorites.find(item=>item.location.id===current?.id),locationsNearlyEquivalent=(a,b)=>a.id===b.id;
${persist}\n${reveal}\n${strip}
const favorites=['Rheidt','Münster','Hochsölden','Kürecik','Mont Blanc'].map((name,id)=>({id:String(id),alias:name,group:'Test',location:{id,name,latitude:50+id,longitude:7},mountain:{enabled:false},water:{enabled:false}}));
document.documentElement.dataset.midDesign=new URLSearchParams(location.search).get('design')||'next';document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
function Fixture(){const [current,setCurrent]=useState(favorites[0].location),[count,setCount]=useState(0),[section,setSection]=useState('Aktuell');const choose=location=>{persistSelectedLocation(location);setCurrent(location);setCount(value=>value+1)};return <main className="app mode-standard density-compact with-section-navigation navigation-bottom-tabs" data-ui-density="compact" data-navigation-mode="bottom-tabs"><header className="top settings-header"><h1>MID</h1><FavoriteQuickStrip favorites={favorites} current={current} trackedLocation={null} trackedSelectionActive={false} onSelect={choose} onManage={()=>setSection('Favoriten')} locationTracking={false} onLocate={()=>{}}/></header><output id="selection" data-count={count} data-id={current.id}>{current.name}</output><section><h2>{section}</h2>{['Aktuell','Heute','Vorhersage','Karten','Mehr'].map(name=><button key={name} onClick={()=>setSection(name)}>{name}</button>)}</section></main>};createRoot(document.getElementById('root')).render(<React.StrictMode><Fixture/></React.StrictMode>);`;
const require=createRequire(import.meta.url),cli=await realpath(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim()),pw=require(join(dirname(dirname(cli)),'playwright'));
if(process.env.GITHUB_ACTIONS==='true')execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const compiledFixture=(await transform(fixture,{loader:'tsx',jsx:'automatic',format:'esm',target:'es2022'})).code;
// Freeze fixture files: unrelated temporary tsconfig tests must not trigger HMR reloads.
const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null},plugins:[{name:'favorite-selection-fixture',resolveId(id){if(id==='/__favorite-qa.tsx')return '\0favorite-qa.tsx';},load(id){if(id==='\0favorite-qa.tsx')return compiledFixture;},configureServer(vite){vite.middlewares.use('/__favorite-test',async(req,res)=>{res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/__favorite-test','<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/__favorite-qa.tsx"></script></body></html>'));});}}]});
await server.listen();const browser=await pw.chromium.launch({headless:true,args:['--no-sandbox']}),base=`http://127.0.0.1:${server.httpServer.address().port}`;
let cases=0;
try{
 for(const width of [320,390,412,844,1024,1440])for(const theme of ['light','dark'])for(const design of ['next','classic']){
  const context=await browser.newContext({viewport:{width,height:920},hasTouch:true,colorScheme:theme}),page=await context.newPage(),errors=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${base}/__favorite-test?design=${design}`);await page.locator('#selection').waitFor();
  let expected=0;
  for(let round=0;round<3;round++)for(const id of ['1','2','0']){
   await page.getByRole('button',{name:['Heute','Karten','Mehr'][round],exact:true}).click();
   const button=page.locator(`[data-quick-favorite-id="${id}"]`);await button.scrollIntoViewIfNeeded();await button.tap();expected++;
   try{await page.waitForFunction(({id,expected})=>document.querySelector('#selection').dataset.id===id&&Number(document.querySelector('#selection').dataset.count)===expected,{id,expected});}catch(error){console.error('Favorite selection failure',await page.evaluate(({width,theme,design,id,expected})=>({width,theme,design,id,expected,actual:{...document.querySelector('#selection').dataset},fonts:document.fonts.status}),{width,theme,design,id,expected}));throw error;}
   assert.equal(await button.getAttribute('aria-current'),'location');
  }
  const button=page.locator('[data-quick-favorite-id="1"]');await button.focus();await page.keyboard.press('Enter');expected++;await page.waitForFunction(expected=>Number(document.querySelector('#selection').dataset.count)===expected,expected);
  await page.locator('[data-quick-favorite-id="0"]').click();expected++;assert.equal(await page.locator('#selection').getAttribute('data-count'),String(expected));
  assert.deepEqual(errors,[],'Blocked storage and repeated taps never crash the selection');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);if(overflow)console.error('Overflow geometry',await page.evaluate(()=>Array.from(document.querySelectorAll('main,header,nav,.favorite-bubbles,section,h1,output')).map(e=>({tag:e.tagName,cls:e.className,width:e.getBoundingClientRect().width,right:e.getBoundingClientRect().right,scroll:e.scrollWidth}))));
  assert.equal(overflow,false,'Favorite strip does not overflow the page');
  cases++;console.log(`Favorite case ${cases}: ${width}px ${theme} ${design} passed`);await context.close();
 }
 console.log(`${cases} real-browser favorite selection cases passed: repeated touch, section clicks, keyboard/mouse and blocked persistence.`);
 assert.equal(cases,24,'Every original viewport/theme/design profile remains mandatory');
 let delayedCases=0;
 // landing 2: the strip scrolled after pointer-up, so the generated click hits the neighbour at the old coordinates.
 for(const landing of ['1','2'])for(const width of [320,390,1024])for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport:{width,height:920},hasTouch:true,colorScheme:theme}),page=await context.newPage();
  page.setDefaultTimeout(20000);
  await page.addInitScript(landing=>{
   window.__midDelayedFavoriteClicks=0;window.__midDelayedFavoriteSettled=false;
   document.addEventListener('click',event=>{
    const target=event.target?.closest?.('[data-quick-favorite-id]');
    if(!target||event.detail===0||event.__midFavoriteReplay)return;
    event.preventDefault();event.stopImmediatePropagation();
    const detail=event.detail,clientX=event.clientX,clientY=event.clientY;
    setTimeout(()=>{
     const replay=new MouseEvent('click',{bubbles:true,cancelable:true,detail,clientX,clientY});
     Object.defineProperty(replay,'__midFavoriteReplay',{value:true});
     window.__midDelayedFavoriteClicks++;document.querySelector(`[data-quick-favorite-id="${landing}"]`).dispatchEvent(replay);
     requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__midDelayedFavoriteSettled=true;}));
    },400);
   },true);
  },landing);
  await page.goto(`${base}/__favorite-test?design=next`);
  await page.locator('#selection').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  const target=page.locator('[data-quick-favorite-id="1"]');
  await target.scrollIntoViewIfNeeded();await target.tap();
  await page.waitForFunction(()=>window.__midDelayedFavoriteSettled===true);
  const selected=await page.evaluate(()=>({id:document.querySelector('#selection').dataset.id,count:Number(document.querySelector('#selection').dataset.count),replays:window.__midDelayedFavoriteClicks}));
  assert.deepEqual(selected,{id:'1',count:1,replays:1},'A delayed generated click must never repeat the pointer-up selection');
  await page.locator('[data-quick-favorite-id="0"]').focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('#selection').dataset.id==='0'&&Number(document.querySelector('#selection').dataset.count)===2);
  delayedCases++;console.log(`Favorite delayed-click case ${delayedCases}: ${width}px ${theme}, click lands on ${landing} passed; single touch selection and independent keyboard activation`);
  await context.close();
 }
 assert.equal(delayedCases,12);
 console.log('Twelve delayed native-click cases passed without expiry-based suppression.');

}finally{await browser.close();await server.close();}
