import {loadFixtureStyles} from './lib/browserFixtureAssets.mjs';
import {readFileSync,readdirSync,mkdtempSync,realpathSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join,dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
const root=process.cwd(),out=mkdtempSync(join(tmpdir(),'mid141-browser-')),read=p=>readFileSync(join(root,p)),worker=readdirSync(join(root,'dist/assets')).find(p=>/^maplibre-gl-worker-.*\.js$/.test(p));if(!worker)throw new Error('Build required');
const cli=execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8',cwd:out}).trim(),playwrightRoot=dirname(dirname(realpathSync(cli))),{chromium}=await import(pathToFileURL(join(playwrightRoot,'playwright/index.mjs')).href).catch(()=>import(pathToFileURL(join(dirname(realpathSync(cli)),'index.mjs')).href));
execFileSync('node',[realpathSync(cli),'install','chromium'],{stdio:'inherit',timeout:240000});
// Exercise the exact production portal/primary-tab JSX under a transformed
// dashboard parent. A fixed descendant must not become parent-relative.
const appSource=read('src/App.tsx').toString(),tabsStart=appSource.indexOf(" const activeModule:DashboardModuleId=activeId"),tabsEnd=appSource.indexOf('\n return <>',tabsStart),portalStart=appSource.indexOf('createPortal(',tabsEnd),portalEnd=appSource.indexOf(',document.body)',portalStart)+',document.body)'.length;
assert.ok(tabsStart>=0&&portalStart>tabsEnd&&portalEnd>portalStart,'Parallel viewport correction must be a real production portal');
const navigationFixture=`import React,{useRef} from 'react';import {createRoot} from 'react-dom/client';import {createPortal} from 'react-dom';import {useBottomNavigationAnchor} from './src/useBottomNavigationAnchor';import {Sun,Clock3,CalendarDays,Monitor,Menu} from 'lucide-react';type DashboardModuleId=string;type ReactNode=React.ReactNode;function Navigation(){const bottomNavRef=useRef(null);useBottomNavigationAnchor(bottomNavRef,true);const forecastTarget='forecast',drawerOpen=false,activeId=new URLSearchParams(location.search).get('initial')||'current',available=['current','short-term','forecast','composite'],MODERN_MAP_MODULES=['composite','weather-maps'],bottomBarBehavior='fixed',warmCompositePanel=()=>{},navigate=(id:string)=>{document.getElementById('status')!.textContent=id},onDrawerOpen=()=>{document.getElementById('status')!.textContent='more'},persistLastPrimaryNavigationArea=()=>{};${appSource.slice(tabsStart,tabsEnd)}return ${appSource.slice(portalStart,portalEnd)};}createRoot(document.getElementById('root')!).render(<div className='app navigation-bottom-tabs with-section-navigation' style={{transform:'translateZ(0)',contain:'paint',minHeight:1800}}><div id='status'>current</div><Navigation/></div>);`;
await build({stdin:{contents:navigationFixture,resolveDir:root,loader:'tsx'},bundle:true,jsx:'automatic',format:'esm',outfile:join(out,'navigation.js'),logLevel:'silent'});
// The shared legend and point probe are exercised on the real map engine, without a page nobody can open.
const fixture=`import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {MidMapLibre} from './src/MapLibreCore';import ModelMapProbe from './src/ModelMapProbe';import ModelMapScaleLegend from './src/ModelMapScaleLegend';import {nativeMapScale,nativeAt} from './src/nativeModelFields';import {modelMapValue,modelMapUnit} from './src/modelMapUnits';import './src/modelMapProbe.css';
const field={schema:'mid.icon-d2.field.v1',run:'2026-10-03T00:00:00Z',time:'2026-10-03T06:00:00Z',kind:'wind',unit:'km/h',scale:.1,lats:[47,51.1,55.2],lons:[5.5,10.55,15.6],values:Array(9).fill(0).map((_,i)=>i===4?370:365+i),isobars:[]};
function Harness(){const [unit,setUnit]=useState('kn'),[mode,setMode]=useState('field'),[playing,setPlaying]=useState(false);const format=value=>modelMapValue('wind',value,'km/h',unit);
return <><div role="group">{['kn','kmh','ms','mph'].map(u=><button key={u} onClick={()=>setUnit(u)}>{'Einheit '+u}</button>)}<button onClick={()=>setPlaying(v=>!v)}>Animation</button></div><div style={{position:'relative',zIndex:0,overflow:'hidden',height:360}}><MidMapLibre center={[51.1,10.55]} zoom={4} className="mid-maplibre" scrollZoom={false}><ModelMapProbe showDisabledButton label="Wind" unit={modelMapUnit('wind','km/h',unit)} source="DWD ICON-D2" enabled={!playing} contextKey={'f'+playing} sample={(lat,lon)=>nativeAt(field,lat,lon)} format={format}/></MidMapLibre></div><ModelMapScaleLegend label="Wind" unit={modelMapUnit('wind','km/h',unit)} scale={nativeMapScale(field,playing?'absolute':mode)} range={nativeMapScale(field,'field')} format={format} onModeChange={setMode} locked={playing}/></>}
createRoot(document.getElementById('root')).render(<Harness/>);`;
await build({stdin:{contents:fixture,resolveDir:root,loader:'tsx'},bundle:true,jsx:'automatic',format:'esm',outfile:join(out,'qa.js'),define:{'import.meta.env':JSON.stringify({VITE_WORKER_SAME_ORIGIN_PATH:'/api'})},loader:{'.css':'empty','.json':'json'},plugins:[{name:'qa-worker-url',setup(b){b.onResolve({filter:/\?worker&url$/},()=>({path:'worker',namespace:'qa-worker'}));b.onLoad({filter:/.*/,namespace:'qa-worker'},()=>({contents:`export default '/dist/assets/${worker}'`,loader:'js'}))}}],logLevel:'silent'});
const sheets=[...read('src/main.tsx').toString().matchAll(/import '\.\/([^']+\.css)'/g)].map(m=>m[1]).concat('modelMapScaleLegend.css','modelMapProbe.css','mapCanvasResponsive.css'),html=`<!doctype html><html data-mid-design="next" data-theme="light"><meta name="viewport" content="width=device-width,initial-scale=1">${sheets.map(s=>`<link rel="stylesheet" href="/src/${s}">`).join('')}<link rel="stylesheet" href="/maplibre.css"><style>body{margin:0;padding:12px}#root{max-width:1200px;margin:auto}</style><div id="root"></div><script type="module" src="/qa.js"></script></html>`;
const fixtureStyles=loadFixtureStyles(root,sheets);
const server=createServer((req,res)=>{try{const url=req.url.split('?')[0];if(url==='/')res.end(req.url.includes('navigation')?html.replace('/qa.js','/navigation.js'):html);else if(url==='/navigation.js'){res.setHeader('Content-Type','application/javascript');res.end(readFileSync(join(out,'navigation.js')))}else if(url==='/qa.js'){res.setHeader('Content-Type','application/javascript');res.end(readFileSync(join(out,'qa.js')))}else if(url==='/modelMapGeography.json')res.end(read('src/modelMapGeography.json'));else if(url==='/maplibre.css'){res.setHeader('Content-Type','text/css');res.end(read('node_modules/maplibre-gl/dist/maplibre-gl.css'))}else if(fixtureStyles.has(url)){res.setHeader('Content-Type','text/css');res.end(fixtureStyles.get(url))}else if(url==='/dist/assets/'+worker){res.setHeader('Content-Type','application/javascript');res.end(read(url.slice(1)))}else{res.statusCode=404;res.end()}}catch{res.statusCode=500;res.setHeader('Content-Type','text/plain; charset=utf-8');res.end('Fixture unavailable')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const webkitNavigation=process.argv.includes('--webkit-navigation');
if(webkitNavigation&&!process.argv.includes('--navigation-only'))throw new Error('WebKit QA requires --navigation-only; the complete Chromium matrix remains mandatory.');
if(webkitNavigation)execFileSync('node',[realpathSync(cli),'install','webkit'],{stdio:'inherit',timeout:240000});
const browser=webkitNavigation?await(await import(pathToFileURL(join(playwrightRoot,'playwright/index.mjs')).href)).webkit.launch({headless:true}):await chromium.launch({headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
async function assertLegend(page){
 const measurements=await page.locator('.mid-model-map-legend').evaluate(root=>{
  const bounds=root.getBoundingClientRect(),ticks=[...root.querySelectorAll('.mid-model-map-legend__tick')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right}});
  const clipped=[...root.querySelectorAll('.mid-model-map-legend__tick,.mid-model-map-legend__unit-value,.mid-model-map-legend__mode,.mid-model-map-legend__title')].filter(e=>{
   const r=e.getBoundingClientRect();for(let p=e.parentElement;p;p=p.parentElement){const style=getComputedStyle(p),b=p.getBoundingClientRect(),paint=/paint|strict|content/.test(style.contain);if((paint||/hidden|clip/.test(style.overflowX))&&(r.left<b.left-1||r.right>b.right+1))return true;if((paint||/hidden|clip/.test(style.overflowY))&&(r.top<b.top-1||r.bottom>b.bottom+1))return true}return false;
  }).map(e=>e.textContent);
  return {left:bounds.left,right:bounds.right,ticks,clipped,gradient:getComputedStyle(root.querySelector('.mid-model-map-legend__gradient')).backgroundImage,buttons:[...root.querySelectorAll('button')].map(e=>e.getBoundingClientRect().height)};
 });
 assert.equal(measurements.ticks.length,3,'Numeric legend exposes three readable values');
 assert.deepEqual(measurements.clipped,[],'Actual legend values and controls must not be hidden by any ancestor clipping/containment');
 assert.ok(measurements.gradient.startsWith('linear-gradient'),'Actual app CSS must render the supplied continuous scale');
 assert.ok(measurements.buttons.every(height=>height>=44),'Scale controls retain 44px touch targets');
 for(let i=0;i<measurements.ticks.length;i++){
  const tick=measurements.ticks[i];assert.ok(tick.left>=measurements.left-1&&tick.right<=measurements.right+1,'Legend values are not clipped');
  if(i)assert.ok(measurements.ticks[i-1].right<=tick.left+1,'Adjacent legend values do not overlap');
 }
}
async function assertProbe(page,expected,{timer=false}={}){
 const button=page.getByRole('button',{name:'Wert am Kartenmittelpunkt anzeigen',exact:true}),tip=page.getByRole('dialog',{name:/^Kartenwert ·/});
 if(timer)await page.clock.install();
 await button.click();await tip.waitFor();assert.ok((await tip.locator('.mid-model-map-probe__value').innerText()).includes(expected),'Map probe uses the same immutable raster value and selected unit');
 const portalRoot=await tip.evaluate(e=>({isBodyChild:e.parentElement===document.body,parent:e.parentElement?.tagName||'',parentId:e.parentElement?.id||'',parentClass:e.parentElement?.className||'',root:e.getRootNode()===document}));assert.equal(portalRoot.isBodyChild,true,'Geographic values use the existing body portal: '+JSON.stringify(portalRoot));
 const box=await tip.boundingBox(),viewport=page.viewportSize();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1,'Point value stays in the viewport');
 assert.ok((await tip.getByRole('button',{name:'Wertanzeige schließen'}).boundingBox()).height>=44);
 if([320,390].includes(viewport.width)){for(const theme of ['light','dark']){await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);await page.screenshot({path:join(out,`${viewport.width}-probe-${expected.replace(/[^a-z0-9]/gi,'')}-${theme}.png`),fullPage:false});}}
 await page.keyboard.press('Escape');await tip.waitFor({state:'hidden'});assert.equal(await page.locator('.mid-model-map-probe-pin').count(),0,'Closing also removes the geographic marker');
 const canvas=page.locator('.maplibregl-canvas').first(),bounds=await canvas.boundingBox();await canvas.click({position:{x:bounds.width*.45,y:bounds.height*.42}});await tip.waitFor();assert.ok((await tip.locator('.mid-model-map-probe__value').innerText()).includes(expected),'Real map click samples the displayed field');
 await tip.getByRole('button',{name:'Wertanzeige schließen'}).click();await tip.waitFor({state:'hidden'});
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await button.focus();await page.keyboard.press('Enter');await tip.waitFor();await page.locator('.mid-model-map-legend__title').click();await tip.waitFor({state:'hidden'});
 if(timer){await button.focus();await page.keyboard.press('Enter');await tip.waitFor();await page.clock.fastForward(12000);assert.equal(await tip.isVisible(),true,'Interactive values have no reading deadline');const closeButton=tip.getByRole('button',{name:'Wertanzeige schließen'});assert.equal(await closeButton.evaluate(e=>e===document.activeElement),true,'Dialog receives keyboard focus');await page.keyboard.press('Tab');assert.equal(await closeButton.evaluate(e=>e===document.activeElement),true,'Tab stays within the point dialog');await page.keyboard.press('Shift+Tab');assert.equal(await closeButton.evaluate(e=>e===document.activeElement),true,'Reverse Tab stays within the point dialog');await page.keyboard.press('Escape');await tip.waitFor({state:'hidden'});await page.clock.fastForward(100);assert.equal(await button.evaluate(e=>e===document.activeElement),true,'Escape restores the persistent center trigger');await page.clock.resume();}
}
try{if(!process.argv.includes('--navigation-only'))for(const [width,height] of [[320,640],[390,844],[844,390],[1024,768],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const probe=page.getByRole('button',{name:'Wert am Kartenmittelpunkt anzeigen',exact:true});await probe.waitFor();
  for(const [unit,expected] of Object.entries({kn:'20 kt',kmh:'37 km/h',ms:'10 m/s',mph:'23 mph'})){
   await page.getByRole('button',{name:'Einheit '+unit,exact:true}).click();
   for(const theme of ['light','dark']){
    await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${width} ${unit} ${theme}: overflow`);
    await assertLegend(page);
    assert.equal(await page.locator('.mid-model-map-legend__unit-value').innerText(),expected.split(' ').at(-1),'Legend and point value share the selected unit');
   }
   if(unit==='kn'||unit==='mph')await assertProbe(page,expected,{timer:width===390&&unit==='kn'});
  }
  for(const mode of ['Feste Skala','Wertebereich']){await page.getByRole('button',{name:mode,exact:true}).click();assert.equal(await page.getByRole('button',{name:mode,exact:true}).getAttribute('aria-pressed'),'true')}
  await page.getByRole('button',{name:'Animation',exact:true}).click();
  for(const mode of ['Feste Skala','Wertebereich'])assert.equal(await page.getByRole('button',{name:mode,exact:true}).isDisabled(),true,'Animation locks the scale');
  await probe.focus();assert.equal(await probe.evaluate(e=>document.activeElement===e&&e.getAttribute('aria-disabled')==='true'),true,'The locked point control stays discoverable by keyboard');
  await page.keyboard.press('Enter');assert.equal(await page.getByRole('dialog',{name:/^Kartenwert/}).count(),0,'A locked control never samples a stale point');
  assert.equal(errors.length,0,errors.join('; '));await page.close();
  console.log(`MID148 shared legend and point value ${width}×${height}: four units, both themes, scale modes, lock and keyboard verified`);
 }
 for(const [width,height] of [[320,640],[390,844],[844,390],[1024,768],[1440,900]])for(const ios of [false,true]){
  const page=await browser.newPage({viewport:{width,height},...(ios?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'}:{})}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const theme of ['light','dark']){
   await page.goto(`http://127.0.0.1:${server.address().port}/?navigation${ios?'&initial=place':''}`);await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   const navigation=page.getByRole('navigation',{name:'Hauptnavigation'});await navigation.waitFor();assert.equal(await navigation.getByRole('button').count(),5);assert.equal(await navigation.getByRole('button',{name:'Aktuell',exact:true}).getAttribute('aria-current'),'page');
   const before=await navigation.boundingBox();assert.ok(before&&before.x>=0&&before.y>=0&&before.x+before.width<=width+1&&before.y+before.height<=height+1,'Portalled navigation remains inside the viewport');
   assert.equal(await navigation.evaluate(e=>getComputedStyle(e).position),'fixed');
   if(width<=850){const placement=await navigation.evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{top:s.top,bottom:s.bottom,margin:s.margin,gap:innerHeight-r.bottom,expected:e.dataset.bottomGap||s.bottom}});assert.ok(Math.abs(placement.gap-parseFloat(placement.expected))<2,`Mobile bar must be at the bottom, not merely fixed: ${JSON.stringify(placement)}`);}
   assert.equal(await navigation.evaluate(e=>e.parentElement.parentElement===document.body),true,'Production portal escapes the transformed/contained dashboard');
   await page.evaluate(()=>scrollTo(0,800));await page.waitForTimeout(100);const after=await navigation.boundingBox();assert.ok(Math.abs(before.y-after.y)<1,'Bottom/side navigation is viewport-fixed while scrolling');
   if(ios&&width<=850){await page.evaluate(()=>{Object.defineProperty(visualViewport,'offsetTop',{configurable:true,get:()=>320});visualViewport.dispatchEvent(new Event('resize'))});await page.waitForTimeout(100);const stale=await navigation.boundingBox();assert.ok(Math.abs(stale.y-before.y)<1,'Stale iOS keyboard offset cannot lift the bar');await page.setViewportSize({width,height:height-120});await page.waitForTimeout(100);const resized=await navigation.boundingBox(),gap=await navigation.evaluate(e=>parseFloat(getComputedStyle(e).bottom)||0);assert.ok(Math.abs(height-120-resized.y-resized.height-gap)<2,'Bar follows the visible viewport after keyboard/resize');await page.setViewportSize({width,height});await page.waitForTimeout(100);await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(100);const restored=await navigation.boundingBox();assert.ok(Math.abs(restored.y-before.y)<1,'Scroll-up and keyboard dismissal restore the bottom anchor');}
   await page.getByRole('button',{name:'Karten',exact:true}).click();assert.equal(await page.locator('#status').innerText(),'composite');
   await page.getByRole('button',{name:'Mehr',exact:true}).click();assert.equal(await page.locator('#status').innerText(),'more');
   const heights=await navigation.getByRole('button').evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().height));assert.ok(heights.every(h=>h>=44),'Navigation preserves touch targets');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'Portal does not add horizontal overflow');
   await page.screenshot({path:join(out,`${width}-navigation-${ios?'ios-':''}${theme}.png`),fullPage:false});
  }
  assert.equal(errors.length,0,errors.join('; '));await page.close();console.log(`MID148 navigation ${width}×${height}: actual production portal, five controls, transformed parent, scroll and both themes verified`);
 }
}finally{await browser.close();await new Promise(r=>server.close(r));if(process.env.MID_KEEP_BROWSER_QA!=='1')rmSync(out,{recursive:true,force:true})}
