import assert from 'node:assert/strict';
import {readFileSync,realpathSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {browserPrelude} from './lib/mountainBrowserFixture.mjs';
import {midCssQaBrowserExecutable} from './lib/cssQaBrowserExecutable.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),require=createRequire(import.meta.url);
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const {chromium}=require(join(dirname(dirname(cli)),'playwright'));
const executablePath=midCssQaBrowserExecutable();
if(process.env.GITHUB_ACTIONS==='true'&&!executablePath)execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const artifactDir=join(root,'artifacts','design-evolution-browser','c21');mkdirSync(artifactDir,{recursive:true});
const epoch=Date.UTC(2026,9,7,12),location={id:'soelden-module-fixture',name:'Sölden',latitude:46.9699,longitude:11.0076,elevation:1368,country:'Österreich',country_code:'AT',timezone:'Europe/Vienna'};
const mountain={schemaVersion:2,enabled:true,season:'winter',middleEnabled:true,valleyElevation:1368,middleElevation:2500,summitElevation:3250,valleyName:'Talstation Gaislachkoglbahn · Sölden',middleName:'Mittelstation Gaislachkogl · Sölden',summitName:'Bergstation Rettenbachferner · Sölden',valleyLatitude:46.9699,valleyLongitude:11.0076,middleLatitude:46.955,middleLongitude:10.984,summitLatitude:46.928,summitLongitude:10.94,profileSource:'manual',profileConfidence:'high',profileUpdatedAt:'2026-09-25T12:00:00Z'};
const favorite={id:'module-fixture',location,alias:'Sölden',group:'QA',isDefault:true,rules:{enabled:false},mountain,water:{enabled:false}};
const dates=Array.from({length:168},(_,i)=>new Date(epoch-12*3600000+i*3600000).toISOString().slice(0,16));
const hours=dates.map((time,i)=>({time,epoch:Date.parse(time+'Z'),temperature:15+5*Math.sin(i%24/24*2*Math.PI),apparent:14,dewPoint:8,humidity:70,isDay:i%24>=7&&i%24<19,code:1,cloud:i%24>=7&&i%24<19?20:85,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,sunshineDuration:2700,gust:5,wind:3,direction:280}));
const days=Array.from({length:7},(_,i)=>({date:dates[i*24].slice(0,10),min:10,max:20,code:1,cloud:20,precipitation:0,probability:0,sunshineDuration:8*3600,sunrise:dates[i*24].slice(0,10)+'T07:00',sunset:dates[i*24].slice(0,10)+'T19:00'}));
const ensemble=days.map(day=>({...day,temperatureHours:hours.filter(h=>h.time.startsWith(day.date)).map(h=>({time:h.time,epoch:h.epoch,p25:h.temperature-2,p50:h.temperature,p75:h.temperature+2,memberCount:12,modelFamilyCount:2}))}));

const css="import '/src/midPresentation.css';";
const entry=join(root,'src/__c21_entry_qa.tsx'),fixture=join(root,'src/__c21_fixture_qa.tsx');
const weather={latitude:location.latitude,longitude:location.longitude,elevation:location.elevation,timezone:'UTC',current:{time:'2026-10-07T12:00',temperature_2m:16,relative_humidity_2m:84,dew_point_2m:13,apparent_temperature:16,precipitation:0,rain:0,showers:0,snowfall:0,weather_code:3,cloud_cover:100,is_day:1,wind_speed_10m:4,wind_gusts_10m:8,wind_direction_10m:45,pressure_msl:1006,visibility:15000}};
const fixtureSource=`import React from 'react';import{createRoot}from'react-dom/client';import{Current}from'virtual:c21-entry';${css}const root=createRoot(document.getElementById('root'));window.renderCurrentFixture=(kind='normal',patch={})=>{root.render(<div className="app navigation-bottom-tabs"><aside style={{fontSize:".875rem",lineHeight:1.5,overflowWrap:"anywhere",padding:".5rem"}}>Kontrollierte Vorschau · synthetische Eingaben · keine Live-Prognose</aside><main><Current w={{...${JSON.stringify(weather)},current:{...${JSON.stringify(weather.current)},...(kind==='missing'?Object.fromEntries(['temperature_2m','apparent_temperature','relative_humidity_2m','dew_point_2m','pressure_msl','visibility','wind_speed_10m','wind_gusts_10m','wind_direction_10m','cloud_cover','precipitation','rain','showers','snowfall','weather_code'].map(key=>[key,null])):kind==='zero'?{temperature_2m:0,apparent_temperature:0,relative_humidity_2m:50,dew_point_2m:-1,pressure_msl:1000,wind_speed_10m:0,wind_gusts_10m:0,wind_direction_10m:0,cloud_cover:0,precipitation:0,rain:0,showers:0,snowfall:0,weather_code:0}:kind==='trace'?{precipitation:.04,rain:.04,weather_code:61}:kind==='partial-wind'?{wind_speed_10m:null,wind_gusts_10m:10}:kind==='missing-gust'?{wind_speed_10m:4,wind_gusts_10m:null}:{}),...patch.current}}} hours={kind==='missing'?[]:${JSON.stringify(hours)}} minutes15={[]} anchor={{active:false}} days={patch.days??(kind==='missing'?[]:${JSON.stringify(days)})} air={patch.air??null} airStation={null} st={null} stationLoading={false} radarHistory={null} radarNowcast={patch.radarNowcast??null} thunderRisk={null} unit="kn" advancedMode={false} nowcards={null}/></main></div>);};window.renderCurrentFixture();`;
const server=await createServer({root,server:{host:'127.0.0.1',port:0,hmr:false},plugins:[{name:'c21-qa',resolveId(id){if(id==='virtual:c21-entry')return entry;if(id==='virtual:c21-fixture')return fixture;},load(id){if(id===entry)return readFileSync(join(root,'src/App.tsx'),'utf8')+'\nexport {Current};';if(id===fixture)return fixtureSource;},configureServer(vite){vite.middlewares.use('/__c21-qa',async(req,res)=>{res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/__c21-qa','<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module">import "virtual:c21-fixture";</script></body></html>'));});}}]});
await server.listen();
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
console.log('C21 Chromium',browser.version(),executablePath||'Playwright bundled');
let cases=0;
try{
for(const [width,height,rootFont=16,panelWidth=null] of [[320,568],[390,844],[412,915],[844,390],[834,1194],[1024,768],[1440,900],[320,568,32],[1440,900,32,300]])for(const design of ['next','classic'])for(const theme of ['light','dark']){
 if(process.env.MID_CURRENT_QA_CASE&&[width,height,design,theme,rootFont,panelWidth??width].join('/')!==process.env.MID_CURRENT_QA_CASE)continue;
 const context=await browser.newContext({viewport:{width,height},colorScheme:theme}),page=await context.newPage(),errors=[];
 await page.addInitScript(({epoch,design,theme,rootFont})=>{const OriginalDate=Date;window.Date=class extends OriginalDate{constructor(...args){super(...(args.length?args:[epoch]));}static now(){return epoch;}};localStorage.clear();document.addEventListener('DOMContentLoaded',()=>{document.documentElement.style.fontSize=`${rootFont}px`;document.documentElement.dataset.midDesign=design;document.documentElement.dataset.theme=theme;document.documentElement.classList.toggle('dark',theme==='dark');});},{epoch,design,theme,rootFont});
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',route=>{const url=new URL(route.request().url());return ['127.0.0.1','localhost'].includes(url.hostname)||['data:','blob:'].includes(url.protocol)?route.continue():route.abort();});await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__c21-qa`,{waitUntil:'domcontentloaded',timeout:60000});await page.locator('[data-mid-current-trend]').waitFor();await page.evaluate(()=>document.fonts.ready);
 if(panelWidth!==null){await page.locator('.app').evaluate((node,width)=>node.style.setProperty('max-width',`${width}px`,'important'),panelWidth);assert.ok(await page.locator('.app').evaluate((node,width)=>node.getBoundingClientRect().width<=width+1,panelWidth),'Narrow panel fixture width must actually be applied');}
 assert.equal(await page.locator('html').evaluate(node=>parseFloat(getComputedStyle(node).fontSize)),rootFont,'Root font fixture must actually be applied');
 const result=await page.evaluate(()=>{const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,width:r.width}};return {debug:["[data-mid-design-workspace=current]","[data-mid-current-overview]","[data-mid-current-trend]","[data-mid-current-axis]"].map(selector=>{const e=document.querySelector(selector),c=getComputedStyle(e);return {selector,...box(selector),containerType:c.containerType,columns:c.gridTemplateColumns,column:c.gridColumn,row:c.gridRow,display:c.display,font:c.font}}),sky:box('.current-weather-thread-sky'),curve:box('[data-mid-current-trend]>.mid-weather-thread'),axis:box('[data-mid-current-axis]'),overflow:document.documentElement.scrollWidth>innerWidth+1,facts:[...document.querySelectorAll('[data-mid-current-facts]>span')].filter(n=>getComputedStyle(n).display!=='none').map(n=>({text:n.innerText,overflow:n.scrollWidth>n.clientWidth+1}))};});
 assert.ok(result.sky.bottom<=result.curve.top+1,`${width}/${design}/${theme}: sky must be above curve ${JSON.stringify(result)}`);
 assert.ok(Math.abs(result.sky.left-result.curve.left)<=1&&Math.abs(result.sky.width-result.curve.width)<=1,`${width}/${design}/${theme}: sky and curve must share plot width ${JSON.stringify(result)}`);
 assert.ok(Math.abs(result.sky.width-result.axis.width)<2,'Weather strip and temperature axis retain the same plotting width');
 assert.ok(result.curve.bottom<=result.axis.top+1,`${width}/${design}/${theme}: axis must be below curve`);
 assert.equal(result.overflow,false,`${width}/${design}/${theme}: page overflow`);
 const tickGeometry=await page.locator('[data-mid-current-axis]>span').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {text:node.textContent,left:r.left,right:r.right,width:r.width,height:r.height}}).filter(r=>r.width>0&&r.height>0).sort((a,b)=>a.left-b.left));
 const axisCapacity=await page.locator('[data-mid-design-workspace=current]').evaluate(node=>node.clientWidth<=12*parseFloat(getComputedStyle(document.documentElement).fontSize)?2:3);
 assert.ok(tickGeometry.length>=axisCapacity,'The 12-hour axis retains readable endpoints and a centre reference where it fits');
 assert.ok(await page.locator('[data-mid-current-axis] small').first().evaluate(node=>parseFloat(getComputedStyle(node).fontSize)>=.75*parseFloat(getComputedStyle(document.documentElement).fontSize)),'Time labels scale from a readable 12 px at the default font');
 assert.ok(tickGeometry.slice(1).every((tick,i)=>tickGeometry[i].right<=tick.left+1),`Time labels must not overlap ${JSON.stringify({ticks:tickGeometry,debug:result.debug})}`);
 if(width===390&&design==='next'&&rootFont===16){
  const contrasts=await page.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});
   const rgba=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].map((v,i)=>i===3?v/255:v)};
   const over=(fg,bg)=>{const a=fg[3]+bg[3]*(1-fg[3]);return [0,1,2].map(i=>(fg[i]*fg[3]+bg[i]*bg[3]*(1-fg[3]))/a).concat(a)};
   const luminance=c=>c.slice(0,3).map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4}).reduce((v,s,i)=>v+s*[.2126,.7152,.0722][i],0);
   return [...document.querySelectorAll('[data-mid-current-temperature]>strong,[data-mid-current-temperature]>b,.current-temperature-provenance,[data-mid-current-facts] small,[data-mid-current-facts] b,[data-mid-current-facts] em,[data-mid-current-range-values] b,[data-mid-current-axis] small,[data-mid-current-axis] b')].filter(e=>e.getBoundingClientRect().width>0).map(e=>{
    const ancestors=[];for(let p=e;p;p=p.parentElement)ancestors.unshift(p);const bg=ancestors.reduce((value,p)=>over(rgba(getComputedStyle(p).backgroundColor),value),[255,255,255,1]);const fg=over(rgba(getComputedStyle(e).color),bg),a=luminance(fg),b=luminance(bg);return {text:e.textContent,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
   });
  });
  assert.ok(contrasts.length>=15&&contrasts.every(c=>c.ratio>=4.5),`Current text contrast on actual composed surfaces ${JSON.stringify(contrasts)}`);
  console.log(`Current ${theme} minimum sampled text contrast ${Math.min(...contrasts.map(c=>c.ratio)).toFixed(2)}:1`);
 }
 const axisDescription=await page.locator('[data-mid-current-axis]').getAttribute('aria-label');
 assert.ok(axisDescription.includes('Grad')&&axisDescription.includes('12-Stunden'),'All canonical axis samples remain available to assistive technology');
 assert.equal(await page.getByRole('heading',{name:'Aktuelles Wetter',exact:true}).count(),1,'One semantic Current heading');

 if(result.facts.some(f=>f.overflow)){await page.screenshot({path:join(artifactDir,`c21-overflow-${width}-${design}-${theme}-${rootFont}-${panelWidth??width}.png`),fullPage:true});console.log(JSON.stringify(result));}assert.ok(result.facts.every(f=>!f.overflow),`${width}/${design}/${theme}: parameter overflow`);
 assert.equal(result.facts.length,4);const labels=await page.locator('[data-mid-current-facts]>span small').evaluateAll(nodes=>nodes.filter(n=>n.getBoundingClientRect().width>0).map(n=>({size:parseFloat(getComputedStyle(n).fontSize),before:getComputedStyle(n,'::before').content,after:getComputedStyle(n,'::after').content})));assert.ok(labels.every(n=>n.size>=rootFont*.75&&['none','normal','\"\"'].includes(n.before)&&['none','normal','\"\"'].includes(n.after)),`${width}/${design}/${theme}: legible labels without duplicate generated text ${JSON.stringify(labels)}`);
 // Source status must stay readable and its real hit area must not cover the
 // label or leave the clipped status surface, including narrow panel profiles.
 const sourceInfo=page.getByRole('button',{name:'Datenanalyse erklären',exact:true});
 await sourceInfo.scrollIntoViewIfNeeded();
 const sourceGeometry=await sourceInfo.evaluate(button=>{
  const aside=button.closest('[data-mid-current-source]>aside'),label=aside.querySelector('b'),a=aside.getBoundingClientRect(),r=button.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(label);
  const overlaps=t=>Math.min(t.right,r.right)-Math.max(t.left,r.left)>.5&&Math.min(t.bottom,r.bottom)-Math.max(t.top,r.top)>.5;
  return {width:r.width,height:r.height,button:{left:r.left,right:r.right,top:r.top,bottom:r.bottom},aside:{left:a.left,right:a.right,top:a.top,bottom:a.bottom},overlap:[...range.getClientRects()].some(overlaps),contained:r.left>=a.left-1&&r.right<=a.right+1&&r.top>=a.top-1&&r.bottom<=a.bottom+1,hit:[[r.left+r.width/2,r.top+r.height/2],[r.left+4,r.top+r.height/2],[r.right-4,r.top+r.height/2]].every(([x,y])=>button.contains(document.elementFromPoint(x,y)))};
 });
 assert.ok(sourceGeometry.width>=44-.1&&sourceGeometry.height>=44-.1&&!sourceGeometry.overlap&&sourceGeometry.contained&&sourceGeometry.hit,
  `${width}/${design}/${theme}: source status hit geometry ${JSON.stringify(sourceGeometry)}`);
 await sourceInfo.click();const sourceDialog=page.getByRole('dialog',{name:'Datenanalyse erklären',exact:true});await sourceDialog.waitFor();
 assert.equal(await sourceInfo.getAttribute('aria-expanded'),'true');
 await page.keyboard.press('Escape');await sourceDialog.waitFor({state:'detached'});
 assert.equal(await sourceInfo.getAttribute('aria-expanded'),'false');
 await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Datenanalyse erklären');
 // Exercise the new thermal explanation in the actual Current section, reusing
 // all existing viewport/theme/root-font profiles and the shared dialog engine.
 const thermal=page.locator('.current-utci-highlight'),thermalInfo=thermal.getByRole('button');
 await thermalInfo.scrollIntoViewIfNeeded();
 const thermalBox=await thermalInfo.boundingBox();assert.ok(thermalBox.width>=44-.1&&thermalBox.height>=44-.1,'Thermal explanation touch target');
 const thermalDescription=await thermal.getAttribute('title'),thermalLabel=await thermalInfo.getAttribute('aria-label');
 await thermalInfo.focus();await page.keyboard.press('Enter');
 const thermalDialog=page.getByRole('dialog',{name:thermalLabel,exact:true});await thermalDialog.waitFor();
 assert.equal(await thermalDialog.locator('p').innerText(),thermalDescription,'Thermal explanation preserves the original scientific description');
 assert.ok(await thermalDialog.evaluate(node=>!node.closest('[data-mid-design-workspace]')),'Thermal explanation uses the shared body portal');
 await page.keyboard.press('Escape');await thermalDialog.waitFor({state:'detached'});
 await page.waitForFunction(label=>document.activeElement?.getAttribute('aria-label')===label,thermalLabel);
 if(width===390&&design==='next'&&rootFont===16)await page.screenshot({path:join(artifactDir,`c21-initial-${width}-${theme}.png`),fullPage:true});
 await page.getByRole('button',{name:'Mehr aktuelle Wetterdaten anzeigen'}).click();await page.locator('#current-weather-metrics').waitFor({state:'visible'});assert.ok(await page.locator('#current-weather-metrics').innerText().then(t=>t.includes('Sichtweite')));
 if(width===390&&design==='next'&&rootFont===16){
  await page.evaluate(()=>window.renderCurrentFixture('missing'));await page.waitForTimeout(100);
  const missing=await page.locator('[data-mid-design-workspace=current]').innerText();
  assert.ok(!/NaN|0 mm\/h|0 kt|0 hPa/.test(missing),'Missing current inputs cannot become zero or NaN: '+missing);
  await page.evaluate(()=>window.renderCurrentFixture('zero'));await page.waitForTimeout(100);
  const zero=await page.locator('[data-mid-current-temperature]>strong').innerText();
  assert.equal(zero,'0°','Genuine current freezing temperature remains zero');
  await page.evaluate(()=>window.renderCurrentFixture('trace'));await page.waitForTimeout(100);
  assert.ok((await page.locator('[data-mid-current-facts] .precip b').innerText()).includes('<0,1 mm/h'),'Positive native precipitation traces must not become dry zero');
  await page.evaluate(()=>window.renderCurrentFixture('partial-wind'));await page.waitForTimeout(100);
  const partialWind=await page.locator('[data-mid-current-facts] .wind b').innerText();assert.ok(partialWind.includes('10 kt')&&!/(?:^|\s)0 kt/.test(partialWind),'Known gusts survive unavailable mean wind');
  await page.evaluate(()=>window.renderCurrentFixture('missing-gust'));await page.waitForTimeout(100);
  const missingGust=await page.locator('[data-mid-current-facts] .wind b').innerText();assert.equal((missingGust.match(/4 kt/g)||[]).length,1,'Missing gust is not manufactured from known mean wind');assert.ok(missingGust.includes('–'));
  await page.evaluate(()=>window.renderCurrentFixture('normal',{days:[{date:'2026-10-07',min:null,max:20}]}));await page.waitForTimeout(100);
  assert.equal(await page.locator('[data-mid-current-range-values] .min b').innerText(),'–','Missing daily minimum cannot become zero or the current temperature');
  assert.equal(await page.locator('[data-mid-current-range-values] .max b').innerText(),'20°','Known daily maximum survives a missing minimum');
  await page.evaluate(()=>window.renderCurrentFixture('normal',{days:[{date:'2026-10-08',min:10,max:20}]}));await page.waitForTimeout(100);
  assert.equal(await page.locator('[data-mid-current-range]').count(),0,'A future daily range must never be labelled Today');
  await page.evaluate(()=>window.renderCurrentFixture('trace',{radarNowcast:{observedAt:'2026-10-07T12:00:00Z',coverage:true,currentRate:null}}));await page.waitForTimeout(100);
  assert.ok((await page.locator('[data-mid-current-facts] .precip b').innerText()).includes('<0,1 mm/h'),'A missing radar rate cannot override available model precipitation as dry');
  await page.evaluate(()=>window.renderCurrentFixture());await page.waitForTimeout(100);
 }
 assert.deepEqual(errors,[]);
 if(width===390||width===1440)await page.screenshot({path:join(artifactDir,`c21-${width}-${design}-${theme}-${rootFont}-${panelWidth??width}.png`),fullPage:true});
 await context.close();cases++;console.log(`${width}×${height}/${design}/${theme}/root=${rootFont}/panel=${panelWidth??width}: passed`);
}
assert.equal(cases,process.env.MID_CURRENT_QA_CASE?1:36,'All requested C21 profiles must execute');
console.log(`C21 browser QA: ${cases} responsive design/theme cases passed.`);
}finally{await browser.close();await server.close();}
