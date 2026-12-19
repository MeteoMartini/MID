import {loadFixtureStyles} from './lib/browserFixtureAssets.mjs';
import {readFileSync,readdirSync,mkdtempSync,realpathSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join,dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const root=process.cwd(),out=mkdtempSync(join(tmpdir(),'mid141-browser-')),read=p=>readFileSync(join(root,p)),worker=readdirSync(join(root,'dist/assets')).find(p=>/^maplibre-gl-worker-.*\.js$/.test(p));if(!worker)throw new Error('Build required');
const cli=execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8',cwd:out}).trim(),playwrightRoot=dirname(dirname(realpathSync(cli))),{chromium}=await import(pathToFileURL(join(playwrightRoot,'playwright/index.mjs')).href).catch(()=>import(pathToFileURL(join(dirname(realpathSync(cli)),'index.mjs')).href));
execFileSync('node',[realpathSync(cli),'install','chromium'],{stdio:'inherit',timeout:240000});
const now=new Date(Math.floor(Date.now()/3600000)*3600000).toISOString(),lats=[47,51.1,55.2],lons=[5.5,10.55,15.6],products={},objects={};
for(const [kind,unit] of [['temperature','°C'],['precipitation','mm/1 h'],['wind','km/h'],['gust','km/h']]){products[kind]={unit,frames:[]};for(const hour of [1,3,6]){const time=new Date(Date.parse(now)+hour*3600000).toISOString(),file=`${kind}-${String(hour).padStart(3,'0')}.${kind==='precipitation'?'bin':'json'}`,field={schema:'mid.icon-d2.field.v1',run:now,time,kind,unit,scale:.1,lats,lons,values:kind==='wind'||kind==='gust'?[185,200,210,240,370+hour,380,410,460,500]:kind==='temperature'?[-20,-10,0,-10,0,10,0,10,20].map(v=>150+hour+v):Array(9).fill(hour),isobars:[]},raw=Buffer.from(JSON.stringify(field)),bytes=kind==='precipitation'?gzipSync(raw):raw,sha256=Buffer.from(await crypto.subtle.digest('SHA-256',bytes)).toString('hex');products[kind].frames.push({...(kind==='precipitation'?{encoding:'gzip-json',decodedBytes:raw.length}:{}),hour,time,file,bytes:bytes.length,sha256,intervalHours:kind==='precipitation'?1:0});objects[file]=bytes}}
const index={schema:'mid.icon-d2.fields.v1',run:now,products};
// Exercise the exact production portal/primary-tab JSX under a transformed
// dashboard parent. A fixed descendant must not become parent-relative.
const appSource=read('src/App.tsx').toString(),tabsStart=appSource.indexOf(" const activeModule:DashboardModuleId=activeId"),tabsEnd=appSource.indexOf('\n return <>',tabsStart),portalStart=appSource.indexOf('createPortal(',tabsEnd),portalEnd=appSource.indexOf(',document.body)',portalStart)+',document.body)'.length;
assert.ok(tabsStart>=0&&portalStart>tabsEnd&&portalEnd>portalStart,'Parallel viewport correction must be a real production portal');
const navigationFixture=`import React,{useRef} from 'react';import {createRoot} from 'react-dom/client';import {createPortal} from 'react-dom';import {useBottomNavigationAnchor} from './src/useBottomNavigationAnchor';import {Sun,Clock3,CalendarDays,Monitor,Menu} from 'lucide-react';type DashboardModuleId=string;type ReactNode=React.ReactNode;function Navigation(){const bottomNavRef=useRef(null);useBottomNavigationAnchor(bottomNavRef,true);const forecastTarget='forecast',drawerOpen=false,activeId=new URLSearchParams(location.search).get('initial')||'current',available=['current','short-term','forecast','composite'],MODERN_MAP_MODULES=['composite','weather-maps'],bottomBarBehavior='fixed',warmCompositePanel=()=>{},navigate=(id:string)=>{document.getElementById('status')!.textContent=id},onDrawerOpen=()=>{document.getElementById('status')!.textContent='more'},persistLastPrimaryNavigationArea=()=>{};${appSource.slice(tabsStart,tabsEnd)}return ${appSource.slice(portalStart,portalEnd)};}createRoot(document.getElementById('root')!).render(<div className='app navigation-bottom-tabs with-section-navigation' style={{transform:'translateZ(0)',contain:'paint',minHeight:1800}}><div id='status'>current</div><Navigation/></div>);`;
await build({stdin:{contents:navigationFixture,resolveDir:root,loader:'tsx'},bundle:true,jsx:'automatic',format:'esm',outfile:join(out,'navigation.js'),logLevel:'silent'});
const totalsData=observed=>({schema:observed?'mid.radolan.observed.v1':'mid.icon-d2.totals.v1',...(observed?{kind:'observed'}:{}),run:now,scale:.1,lats,lons,frames:(observed?[1,6,12,24,48]:[6,12,24,48]).map(hours=>({hours,...(observed?{validFrom:new Date(Date.parse(now)-hours*3600000).toISOString()}:{}),validTo:observed?now:new Date(Date.parse(now)+hours*3600000).toISOString(),values:[observed?-1:0,1,2,3,4,5,10,12,15],maximum:1.5}))});
// Publish the same immutable original totals bytes and descriptor as production.
const totalsPayloads=new Map(),totalsInventory=[];
for(const observed of [false,true]){
 const key='runs/test/'+(observed?'observed-precipitation.json':'precipitation-totals.json'),bytes=Buffer.from(JSON.stringify(totalsData(observed)));
 totalsPayloads.set('/ruc/'+key,bytes);
 totalsInventory.push({key,bytes:bytes.length,sha256:Buffer.from(await crypto.subtle.digest('SHA-256',bytes)).toString('hex')});
}
await build({stdin:{contents:"import React,{useState} from 'react';import{createRoot}from'react-dom/client';import NativeModelMap from './src/NativeModelMap';import PrecipitationTotalsMap from './src/PrecipitationTotalsMap';import WeatherMapsPanel from './src/WeatherMapsPanel';function Harness(){const[unit,setUnit]=useState('kn');if(location.search.includes('wms'))return <WeatherMapsPanel locationName='Testort' latitude={51.1} longitude={10.55} timezone='UTC' requestedProductId='icon-t2m' favorites={[]}/>;const kind=location.search.includes('rain')?'precipitation':location.search.includes('gust')?'gust':location.search.includes('wind')?'wind':'temperature';return <><div role='group' aria-label='Einheiten-QA'>{['kn','kmh','ms','mph'].map(u=><button key={u} onClick={()=>setUnit(u)} aria-pressed={unit===u}>{'Einheit '+u}</button>)}</div>{location.search.includes('totals')||location.search.includes('observed')?<PrecipitationTotalsMap embedded basemap='light' kind={location.search.includes('observed')?'observed':'forecast'} favorites={[{id:'1',name:'Testort',latitude:51.1,longitude:10.55},{id:'missing',name:'Datenlücke',latitude:47,longitude:5.5}]}/>:<NativeModelMap kind={kind} unit={unit} label='ICON-D2 Wetterkarte' basemap='light' favorites={[{id:'1',name:'Testort',latitude:51.1,longitude:10.55}]}/>}</>}createRoot(document.getElementById('root')).render(<Harness/>);",resolveDir:root,loader:'tsx'},bundle:true,jsx:'automatic',format:'esm',outfile:join(out,'qa.js'),define:{'import.meta.env':JSON.stringify({VITE_WORKER_SAME_ORIGIN_PATH:'/api'})},loader:{'.css':'empty','.json':'json'},plugins:[{name:'qa-worker-url',setup(b){b.onResolve({filter:/\?worker&url$/},()=>({path:'worker',namespace:'qa-worker'}));b.onLoad({filter:/.*/,namespace:'qa-worker'},()=>({contents:`export default '/dist/assets/${worker}'`,loader:'js'}))}}],logLevel:'silent'});
const sheets=[...read('src/main.tsx').toString().matchAll(/import '\.\/([^']+\.css)'/g)].map(m=>m[1]).concat('weatherMapsTotals.css','modelMapScaleLegend.css','modelMapProbe.css','mapCanvasResponsive.css'),html=`<!doctype html><html data-mid-design="next" data-theme="light"><meta name="viewport" content="width=device-width,initial-scale=1">${sheets.map(s=>`<link rel="stylesheet" href="/src/${s}">`).join('')}<link rel="stylesheet" href="/maplibre.css"><style>body{margin:0;padding:12px}#root{max-width:1200px;margin:auto}</style><div id="root"></div><script type="module" src="/qa.js"></script></html>`;
const fixtureStyles=loadFixtureStyles(root,sheets);
const server=createServer((req,res)=>{try{const url=req.url.split('?')[0];if(url==='/')res.end(req.url.includes('navigation')?html.replace('/qa.js','/navigation.js'):html);else if(url==='/api'){res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');const u=new URL(req.url,'http://localhost'),mode=u.searchParams.get('mode'),layer=u.searchParams.get('layer')||'';if(mode==='weather-map-metadata')res.end(JSON.stringify({layer,times:[1,3].map(h=>new Date(Date.parse(now)+h*3600000).toISOString()),referenceTimes:[now],elevations:layer.endsWith('_gl_T')?[2,50]:[],pointUnit:layer.endsWith('_QFF')||layer.endsWith('_PMSL')?'hPa':layer.includes('TOTPREC')?'mm':'°C'}));else if(mode==='weather-map-point')setTimeout(()=>res.end(JSON.stringify({available:true,value:layer.endsWith('_QFF')||layer.endsWith('_PMSL')?1030.5:layer.includes('TOTPREC')?.4:14.6,unit:layer.endsWith('_QFF')||layer.endsWith('_PMSL')?'hPa':layer.includes('TOTPREC')?'mm':'°C',layer,time:u.searchParams.get('time'),referenceTime:u.searchParams.get('reference_time'),latitude:Number(u.searchParams.get('lat')),longitude:Number(u.searchParams.get('lon')),...(u.searchParams.has('elevation')?{elevation:Number(u.searchParams.get('elevation'))}:{})})),180);else if(mode==='weather-map-wms'){res.setHeader('Content-Type','image/png');res.end(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'))}else{res.statusCode=404;res.end()}}else if(url==='/navigation.js'){res.setHeader('Content-Type','application/javascript');res.end(readFileSync(join(out,'navigation.js')))}else if(url==='/qa.js'){res.setHeader('Content-Type','application/javascript');res.end(readFileSync(join(out,'qa.js')))}else if(url==='/ruc/latest.json')res.end(JSON.stringify({schema:'mid.dwd.ruc.grid.v2',modelFields:{key:'runs/test/model-fields/index.json'},precipitationTotals:{key:'runs/test/precipitation-totals.json'},observedPrecipitation:{key:'runs/test/observed-precipitation.json'},pages:{objects:totalsInventory,publishedBytes:totalsInventory.reduce((sum,row)=>sum+row.bytes,0)}}));else if(totalsPayloads.has(url))res.end(totalsPayloads.get(url));else if(url==='/ruc/runs/test/model-fields/index.json')res.end(JSON.stringify(index));else if(url.startsWith('/ruc/runs/test/model-fields/'))setTimeout(()=>res.end(objects[url.split('/').at(-1)]),80);else if(url==='/modelMapGeography.json')res.end(read('src/modelMapGeography.json'));else if(url==='/maplibre.css'){res.setHeader('Content-Type','text/css');res.end(read('node_modules/maplibre-gl/dist/maplibre-gl.css'))}else if(fixtureStyles.has(url)){res.setHeader('Content-Type','text/css');res.end(fixtureStyles.get(url))}else if(url==='/dist/assets/'+worker){res.setHeader('Content-Type','application/javascript');res.end(read(url.slice(1)))}else{res.statusCode=404;res.end()}}catch{res.statusCode=500;res.setHeader('Content-Type','text/plain; charset=utf-8');res.end('Fixture unavailable')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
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
try{if(!process.argv.includes('--navigation-only')){for(const [width,height] of [[320,640],[390,844],[844,390],[1024,768],[1440,900]])for(const kind of ['temperature','rain']){const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**/*',r=>r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')}));await page.goto(`http://127.0.0.1:${server.address().port}/?${kind}`);await page.getByRole('button',{name:'PNG herunterladen'}).waitFor();await page.waitForFunction(()=>!document.querySelector('.weather-precipitation-exports button').disabled);assert.match(await page.locator('tbody').innerText(),kind==='rain'?/0,6/:/15,6/);
 if(width===390&&kind==='temperature'){
  // Hold the exact successor: the previous complete field must remain visible
  // and no new-term export or point probe may become available prematurely.
  await page.getByRole('checkbox',{name:/Isothermen/}).check();
  await page.waitForFunction(()=>!document.querySelector('.weather-precipitation-exports button').disabled);
  let release,arrived;const pending=new Promise(resolve=>{arrived=resolve}),hold=new Promise(resolve=>{release=resolve});
  await page.route('**/model-fields/temperature-001.json',async route=>{arrived();await hold;await route.continue()});
  const oldMeta=await page.locator('.weather-precipitation-meta dd').nth(1).innerText();
  try{
   await page.getByRole('button',{name:'+1 h',exact:true}).click();
   await Promise.race([pending,new Promise((_,reject)=>setTimeout(()=>reject(Error('Exact successor request did not start')),5000))]);
   assert.match(await page.locator('tbody').innerText(),/15,6/,'Prior complete value remains while successor is blocked');
   assert.equal(await page.locator('.weather-precipitation-meta dd').nth(1).innerText(),oldMeta,'Prior displayed UTC term is unchanged');
   assert.equal(await page.getByRole('button',{name:'SVG herunterladen'}).isDisabled(),true,'Pending successor cannot export');
   assert.equal(await page.getByRole('button',{name:'Wert am Kartenmittelpunkt anzeigen'}).isDisabled(),true,'Pending successor cannot sample');
  }finally{release()}
 }else await page.getByRole('button',{name:'+1 h',exact:true}).click();await page.waitForFunction(expected=>document.querySelector('tbody')?.innerText.includes(expected)&&!document.querySelector('.weather-precipitation-exports button').disabled,kind==='rain'?'0,1 mm/1 h':'15,1 °C');assert.match(await page.locator('tbody').innerText(),kind==='rain'?/0,1/:/15,1/);const viewportLabels=page.locator('.native-raster-extreme span');await viewportLabels.first().waitFor();const visibleNumbers=await viewportLabels.allTextContents();assert.ok(visibleNumbers.length<=2&&visibleNumbers.every(t=>/^-?\d+(?:[,.]\d+)?$/.test(t.trim())),'Only visible numeric extrema without Min/Max prefixes are marked');assert.ok((await viewportLabels.first().getAttribute('aria-label'))?.includes('im sichtbaren Ausschnitt'),'Accessible extrema keep viewport context');await page.getByRole('checkbox',{name:/Extremwerte im sichtbaren Ausschnitt/}).uncheck();await page.waitForFunction(()=>document.querySelectorAll('.native-raster-extreme').length===0);await page.getByRole('checkbox',{name:/Extremwerte im sichtbaren Ausschnitt/}).check();await page.getByRole('checkbox',{name:kind==='rain'?/Niederschlags-Isolinien/:/Isothermen/}).check();const download=page.waitForEvent('download');await page.getByRole('button',{name:'SVG herunterladen'}).click();const saved=await download;assert.match(saved.suggestedFilename(),/\.svg$/);const svg=readFileSync(await saved.path(),'utf8');assert.ok(svg.includes('native-scalar-annotations'));if(kind==='temperature')assert.ok(svg.includes('aria-label="Maximum: 17,1"')&&svg.includes('>17,1</text>')&&!svg.includes('>Max 17,1'),'Export retains true boundary maximum as a white numeric label');const pngDownload=page.waitForEvent('download');await page.getByRole('button',{name:'PNG herunterladen'}).click();assert.match((await pngDownload).suggestedFilename(),/\.png$/);for(const theme of ['light','dark']){await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${width} ${theme}: overflow`);const mapBox=await page.locator('.weather-precipitation-map-shell').boundingBox();for(const box of await page.locator('.native-raster-extreme').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON())))assert.ok(box.left>=mapBox.x-1&&box.right<=mapBox.x+mapBox.width+1,'Extreme labels remain fully readable at the raster boundary');assert.ok((await page.locator('.unified-scalar-controls label').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height))).every(h=>h>=44),'New controls retain 44px touch targets');await page.screenshot({path:join(out,`${width}-${height}-${kind}-${theme}.png`),fullPage:true});}assert.equal(errors.length,0,errors.join('; '));await page.close();console.log(`MID141 native map ${width}×${height} ${kind}: terms, raster values, PNG/SVG download, lossless raster and no overflow verified`)}
 for(const [width,height] of [[320,640],[390,844],[844,390],[1024,768],[1440,900]])for(const kind of ['wind','gust']){
  const page=await browser.newPage({viewport:{width,height}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/model-fields/'))requests.push(r.url())});
  await page.route('https://**/*',r=>r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')}));
  await page.goto(`http://127.0.0.1:${server.address().port}/?${kind}`);
  await page.waitForFunction(()=>!document.querySelector('.weather-precipitation-exports button')?.disabled);
  const loaded=requests.length,expected={kn:'20 kt',kmh:'38 km/h',ms:'10 m/s',mph:'23 mph'};
  for(const unit of ['kn','kmh','ms','mph']){
   await page.getByRole('button',{name:'Einheit '+unit,exact:true}).click();
   await page.waitForFunction(v=>document.querySelector('tbody')?.innerText.includes(v),expected[unit]);
   assert.equal(requests.length,loaded,'Unit switches must not refetch or alter immutable model fields');
   for(const theme of ['light','dark']){
    await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${width} ${kind} ${unit} ${theme}: overflow`);
    const clipped=await page.locator('tbody td').first().evaluate(e=>{
     const range=document.createRange();range.selectNodeContents(e);const r=range.getBoundingClientRect();
     for(let p=e;p;p=p.parentElement){const style=getComputedStyle(p),bounds=p.getBoundingClientRect();if(/hidden|clip/.test(style.overflowX)&&(r.left<bounds.left-1||r.right>bounds.right+1))return true}return e.scrollWidth>e.clientWidth+1;
    });
    assert.equal(clipped,false,'Selected-unit favorite value must not be clipped');
    await assertLegend(page);
    assert.equal(await page.locator('.mid-model-map-legend__unit-value').innerText(),expected[unit].split(' ').at(-1),'Legend and favorites share the selected unit');
    await page.screenshot({path:join(out,`${width}-${kind}-${unit}-${theme}.png`),fullPage:true});
   }
   await assertProbe(page,expected[unit],{timer:width===390&&kind==='wind'&&unit==='kn'});
   const downloaded=page.waitForEvent('download');await page.getByRole('button',{name:'SVG herunterladen'}).click();
   const file=await downloaded;const path=join(out,`export-${width}-${kind}-${unit}.svg`);await file.saveAs(path);
   const svg=readFileSync(path,'utf8');assert.ok(svg.includes(expected[unit]));assert.ok(svg.includes('Wertebereich · relative Farbskala'));
   if(unit!=='kmh')assert.ok(!svg.includes('km/h'),'Export must not mix raw and selected wind units');
  }
  await page.getByRole('button',{name:'Feste Skala',exact:true}).click();
  await page.waitForFunction(()=>[...document.querySelectorAll('.mid-model-map-legend__mode')].some(e=>e.textContent.includes('Feste Skala')&&e.getAttribute('aria-pressed')==='true'));
  assert.equal(await page.getByRole('button',{name:'Feste Skala',exact:true}).getAttribute('aria-pressed'),'true');
  const fixedDownload=page.waitForEvent('download');await page.getByRole('button',{name:'SVG herunterladen'}).click();const fixedFile=await fixedDownload,fixedPath=join(out,`fixed-${width}-${kind}.svg`);await fixedFile.saveAs(fixedPath);assert.ok(readFileSync(fixedPath,'utf8').includes('Feste Skala'));
  await page.getByRole('button',{name:'Wertebereich',exact:true}).click();
  await page.waitForFunction(()=>[...document.querySelectorAll('.mid-model-map-legend__mode')].some(e=>e.textContent.includes('Wertebereich')&&e.getAttribute('aria-pressed')==='true'));
  assert.equal(await page.getByRole('button',{name:'Wertebereich',exact:true}).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'Animation starten',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.mid-model-map-legend__mode[aria-pressed="true"]')?.textContent.includes('Feste Skala'));
  assert.equal(await page.getByRole('button',{name:'Wertebereich',exact:true}).isDisabled(),true,'Animation locks the relative scale');
  assert.equal(await page.getByRole('button',{name:'Feste Skala',exact:true}).isDisabled(),true,'Animation scale cannot flicker');
  const idleProbe=page.getByRole('button',{name:'Wert am Kartenmittelpunkt anzeigen'});
  assert.equal(await idleProbe.isDisabled(),true,'Animated frames cannot leave a stale point value');
  await idleProbe.focus();
  assert.equal(await idleProbe.evaluate(element=>document.activeElement===element),true,
   'Animated map point control must remain discoverable by keyboard with aria-disabled');
  await page.keyboard.press('Enter');
  assert.equal(await page.getByRole('dialog',{name:/^Kartenwert/}).count(),0,
   'aria-disabled animated control must not open or sample a stale map point');
  await page.getByRole('button',{name:'Animation pausieren',exact:true}).click();
  const downloaded=page.waitForEvent('download');await page.getByRole('button',{name:'PNG herunterladen'}).click();assert.match((await downloaded).suggestedFilename(),/\.png$/);
  assert.equal(errors.length,0,errors.join('; '));await page.close();
  console.log(`MID148 native ${width}×${height} ${kind}: four live units, SVG parity, PNG, fixed animation scale and both themes verified`);
 }

 for(const [width,height] of [[320,640],[390,844],[844,390],[1024,768],[1440,900]])for(const kind of ['totals','observed']){
  const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')}));
  await page.goto(`http://127.0.0.1:${server.address().port}/?${kind}`);
  await page.waitForFunction(()=>!document.querySelector('.weather-precipitation-exports button')?.disabled);
  assert.match(await page.locator('tbody').innerText(),/0,4 mm/);
  if(kind==='observed')assert.match(await page.locator('tbody').innerText(),/kein verifiziertes Raster/);
  for(const theme of ['light','dark']){
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${width} ${kind} ${theme}: overflow`);
   await assertLegend(page);
   await page.screenshot({path:join(out,`${width}-${kind}-${theme}.png`),fullPage:true});
  }
  await assertProbe(page,'0,4 mm');
  if(kind==='observed'){await page.getByRole('button',{name:'Datenlücke',exact:true}).click();await page.getByRole('button',{name:'Wert am Kartenmittelpunkt anzeigen'}).click();const tip=page.getByRole('dialog',{name:/^Kartenwert ·/});await tip.waitFor();assert.ok((await tip.locator('.mid-model-map-probe__value').innerText()).includes('Kein Wert verfügbar'),'A missing observed cell never becomes a dry zero in a click value');await page.keyboard.press('Escape');}
  const downloaded=page.waitForEvent('download');await page.getByRole('button',{name:'SVG herunterladen'}).click();const file=await downloaded,path=join(out,`export-${width}-${kind}.svg`);await file.saveAs(path);
  const svg=readFileSync(path,'utf8');assert.ok(svg.includes('Wertebereich · relative Farbskala'));assert.ok(svg.includes('0,4 mm'));
  if(kind==='observed')assert.ok(svg.includes('grau = fehlende Messdaten'));
  await page.getByRole('button',{name:'Feste Skala',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Feste Skala',exact:true}).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'Wertebereich',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Wertebereich',exact:true}).getAttribute('aria-pressed'),'true');
  assert.equal(errors.length,0,errors.join('; '));await page.close();console.log(`MID148 ${width}×${height} ${kind}: continuous scale, matching SVG values and missing-data semantics verified`);
 }
 for(const [width,height] of [[320,640],[390,844],[844,390],[1024,768],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[],points=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('mode=weather-map-point'))points.push(new URL(r.url()))});
  await page.route('https://**/*',r=>r.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')}));await page.goto(`http://127.0.0.1:${server.address().port}/?wms`);
  const control=page.getByRole('button',{name:'Wert am Kartenmittelpunkt anzeigen',exact:true}),tip=page.getByRole('dialog',{name:/^Kartenwert ·/});await page.waitForFunction(()=>document.querySelector('.mid-model-map-probe-center')&&!document.querySelector('.mid-model-map-probe-center').disabled);
  for(const theme of ['light','dark']){await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);await control.click();await page.waitForFunction(()=>document.querySelector('.mid-model-map-probe__value')?.textContent.includes('14,6 °C'));await page.waitForFunction(()=>{const e=document.querySelector('.mid-model-map-probe.app-portal-popover');if(!e)return false;const b=e.getBoundingClientRect();return b.left>=-1&&b.top>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1},null,{timeout:5000}).catch(()=>{});const box=await tip.boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,`WMS popup ${width}x${height} ${theme}: ${JSON.stringify({box,details:await tip.evaluate(el=>({css:{position:getComputedStyle(el).position,top:getComputedStyle(el).top,bottom:getComputedStyle(el).bottom,transform:getComputedStyle(el).transform},clientHeight:el.clientHeight,offsetHeight:el.offsetHeight,rect:el.getBoundingClientRect().toJSON(),vv:visualViewport?{height:visualViewport.height,width:visualViewport.width,offsetTop:visualViewport.offsetTop,offsetLeft:visualViewport.offsetLeft}:null,viewport:{innerHeight,innerWidth,scrollY}}))})}`);await page.screenshot({path:join(out,`${width}-wms-probe-${theme}.png`),fullPage:false});await page.keyboard.press('Escape');await tip.waitFor({state:'hidden'});}
  assert.equal(points.length,2);for(const u of points){assert.equal(u.searchParams.get('layer'),'dwd:Icon_reg025_fd_sl_T2M');assert.equal(u.searchParams.get('time'),new Date(Date.parse(now)+3600000).toISOString());assert.equal(u.searchParams.get('reference_time'),now);}
  await control.click();await page.waitForFunction(()=>document.querySelector('.mid-model-map-probe__value')?.getAttribute('aria-busy')==='true');await page.keyboard.press('Escape');await page.waitForTimeout(400);assert.equal(await tip.count(),0,'Cancelled asynchronous values never reappear');
  await page.route('**/api?mode=weather-map-point**',async r=>{const u=new URL(r.request().url());await r.fulfill({contentType:'application/json',body:JSON.stringify({available:true,value:280,unit:'K',layer:u.searchParams.get('layer'),time:now,referenceTime:now,latitude:Number(u.searchParams.get('lat')),longitude:Number(u.searchParams.get('lon'))})});});
  await control.click();await page.waitForFunction(()=>document.querySelector('.mid-model-map-probe__value')?.textContent.includes('Kein Wert verfügbar'));assert.ok(!(await tip.innerText()).includes('280'),'Wrong unit/time cannot masquerade as the displayed map');await tip.getByRole('button',{name:'Wertanzeige schließen'}).click();
  assert.equal(errors.length,0,errors.join('; '));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await page.close();console.log(`MID149 WMS ${width}×${height}: actual panel, exact time/run, async values, cancellation, invalid-unit rejection and portal bounds verified`);
 }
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
