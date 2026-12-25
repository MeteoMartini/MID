import {browserCaseLimit} from './lib/browserCasePool.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdirSync,writeFileSync,realpathSync,mkdtempSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {createRequire} from 'node:module';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {midCssQaBrowserExecutable} from './lib/cssQaBrowserExecutable.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),require=createRequire(import.meta.url);
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const {chromium}=require(join(dirname(dirname(cli)),'playwright'));
const legacyMatrix=process.env.MID_FORECAST_UNIT_MATRIX==='1', fullDetails=process.env.MID_FORECAST_FULL_DETAILS_QA==='1';
const output=resolve(process.env.MID_PREMIUM_QA_OUTPUT||join(root,'../premium-qa'));mkdirSync(output,{recursive:true});
const css=[...readFileSync(join(root,'src/main.tsx'),'utf8').matchAll(/^import '\.\/(.*\.css)';/gm)].map(match=>`import '/src/${match[1]}';`).join('\n');
const sourceDigest=()=>{const hash=createHash('sha256');for(const file of ['src/App.tsx','src/ForecastCockpit.tsx','src/HorizonSignalChart.tsx','src/DailyPrecipitationValue.tsx','src/dailyPrecipitationDisplay.ts','src/adaptivePrecipitationRanges.ts','src/FourteenDayDevelopment.tsx','src/design-recoding/ForecastWorkspace.tsx','src/design-recoding/forecastModel.ts','src/design-recoding/DesignSystem.module.css','src/design-recoding/ExperienceSettings.tsx','src/design-recoding/ExperienceSettings.module.css','src/midPresentation.css','vite.config.ts']){hash.update(file);hash.update(readFileSync(join(root,file)));}return hash.digest('hex');};
const initialSourceDigest=sourceDigest();
const navigationContrast=workspace=>workspace.locator('[data-mid-forecast-chart] > summary').evaluateAll(nodes=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const rgba=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data]};
 const luminance=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,index)=>sum+v*[.2126,.7152,.0722][index],0);
 return nodes.map(node=>{
  const layers=[];let opacity=1;
  for(let parent=node;parent;parent=parent.parentElement){const style=getComputedStyle(parent);opacity*=Number(style.opacity);if(style.filter!=='none'||style.mixBlendMode!=='normal')throw Error('Unsupported filtered navigation text');const layer=rgba(style.backgroundColor);if(style.backgroundImage!=='none')throw Error('Navigation contrast requires its actual solid surface');layers.push(layer);if(layer[3]===255)break;}
  let background=[255,255,255];for(const layer of layers.reverse()){const alpha=layer[3]/255;background=background.map((value,index)=>layer[index]*alpha+value*(1-alpha));}
  const color=rgba(getComputedStyle(node).color),alpha=color[3]/255*opacity,foreground=background.map((value,index)=>color[index]*alpha+value*(1-alpha));
  const values=[luminance(foreground),luminance(background)].sort((a,b)=>a-b);return{text:node.textContent,ratio:(values[1]+.05)/(values[0]+.05)};
 });
});
const legendGeometry=workspace=>workspace.locator('.seven-day-curve-footer,.long-range-model-line-legend,.trend-legend').evaluateAll(nodes=>nodes.filter(node=>node.getBoundingClientRect().width>0).map(node=>{const box=node.getBoundingClientRect();return {text:node.textContent,width:node.clientWidth,scroll:node.scrollWidth,contained:[...node.children].filter(child=>child.getBoundingClientRect().width>0).every(child=>{const rect=child.getBoundingClientRect();return rect.left>=box.left-1&&rect.right<=box.right+1})}}));
async function verifyDayAxes(workspace,horizon){
 const axes=workspace.locator('[data-mid-day-axis]');assert.equal(await axes.count(),horizon);
 for(const row of await axes.evaluateAll(nodes=>nodes.map(axis=>{
  const box=axis.getBoundingClientRect(),labels=[...axis.querySelectorAll('[data-mid-day-tick]')].filter(n=>n.getBoundingClientRect().width>0).map(n=>({label:n.textContent,box:n.getBoundingClientRect().toJSON()}));
  return {label:axis.getAttribute('aria-label'),box:box.toJSON(),labels};
 }))){
  assert.match(row.label,/Lokalzeit|Z-Zeit/);assert.ok(row.labels.length>=3);
  assert.equal(row.labels[0].label,'00');assert.match(row.labels.at(-1).label,/24 LT/);
  for(let i=0;i<row.labels.length;i++){
   const box=row.labels[i].box;assert.ok(box.left>=row.box.left-1&&box.right<=row.box.right+1,'Day-axis label contained');
   if(i)assert.ok(row.labels[i-1].box.right<=box.left,'Day-axis labels never overlap');
  }
 }
}
const fixtureId=join(root,'src/__premium_forecast_qa.tsx'),actualForecastId=join(root,'src/__premium_actual_forecast_qa.tsx');
const fixture=`${fullDetails?"import{Forecast}from'virtual:actual-forecast';import EnsemblePanel from'/src/EnsemblePanel.tsx';":''}import React from 'react';import{createRoot}from'react-dom/client';import{ForecastCockpit}from'/src/ForecastCockpit.tsx';import{ExperienceSettings}from'/src/design-recoding/ExperienceSettings.tsx';${css}
const dates=Array.from({length:14},(_,i)=>new Date(Date.UTC(2026,11,20+i)).toISOString().slice(0,10));
const allDays=dates.map((date,i)=>({date,code:[3,61,2,1,71,3,1][i%7],min:[3,4,1,-2,-4,-1,0][i%7],max:[8,9,7,5,1,4,6][i%7],precipitation:[0,6.2,.7,0,3.8,1,0][i%7],probability:[10,85,40,5,80,50,5][i%7],sunshineDuration:[0,1800,7200,18000,0,3600,14400][i%7],wind:6+i%4,gust:i===4?42:14+i%5,direction:240,uvMax:1,sunrise:date+'T08:30',sunset:date+'T16:30'}));
const days=allDays.filter((_,index)=>!(new URLSearchParams(location.search).has('missingCanonical')&&index===13));
const ensemble=allDays.map(day=>({date:day.date,maxMean:day.max,maxLow:day.max-3,maxHigh:day.max+3,maxQ25:day.max-1,maxQ75:day.max+1,minMean:day.min,minLow:day.min-3,minHigh:day.min+3,minQ25:day.min-1,minQ75:day.min+1,precipitationMean:day.precipitation,precipitationLow:0,precipitationHigh:day.precipitation+5,precipitationQ25:day.precipitation*.7,precipitationQ75:day.precipitation+2,windMean:day.wind,windLow:day.wind-2,windHigh:day.wind+3,gustMean:day.gust,gustLow:day.gust-5,gustHigh:day.gust+5,precipitationProbability:day.probability,sunshineDurationMean:day.sunshineDuration,sunshineDurationLow:0,sunshineDurationHigh:18000,memberCount:20,modelCount:2,modelSummaries:[]}));
const hours=allDays.flatMap(day=>Array.from({length:24},(_,i)=>({time:day.date+'T'+String(i).padStart(2,'0')+':00',epoch:Date.parse(day.date+'T00:00Z')+i*3600000,timezone:'Europe/Berlin',temperature:day.min+(day.max-day.min)*Math.max(0,Math.sin((i-6)/12*Math.PI)),apparent:day.min+1,humidity:75,dewPoint:day.min-2,pressure:1013,uvIndex:1,visibility:20000,cape:0,showers:0,code:day.code,isDay:i>=9&&i<16,cloud:day.code===1?10:80,lowCloud:50,midCloud:30,highCloud:10,precipitation:day.precipitation/24,probability:day.probability,rain:day.code===71?0:day.precipitation/24,snowfall:day.code===71?.1:0,sunshineDuration:day.sunshineDuration/24,wind:day.wind,gust:day.gust,direction:240})));
function QA(){const unit=new URLSearchParams(location.search).get('unit')||'kn';const[experience,setExperience]=React.useState('premium'),[horizon,setHorizon]=React.useState('seven-day'),[date,setDate]=React.useState(dates[0]),[qaContext,setQaContext]=React.useState(0);return <div className={'app mode-'+(experience==='pro'?'advanced':'standard')}><main style={{maxWidth:1140,margin:'auto',padding:'1rem',display:'block'}}><p style={{fontSize:12,color:'var(--muted)'}}>Darstellungsprüfung · kontrollierte Testdaten</p><nav aria-label="Testnavigation" style={{display:'flex',gap:12,margin:'1rem 0'}}><button onClick={()=>setHorizon('seven-day')}>7 Tage</button><button onClick={()=>setHorizon('fourteen-day')}>14 Tage</button><button onClick={()=>setDate('')}>Datum zurücksetzen</button><button id="qa-context" onClick={()=>setQaContext(value=>value?0:1)}>Testkontext wechseln</button></nav><ExperienceSettings value={experience} onChange={setExperience}/><div id="qa-forecast" style={{marginTop:16}}><ForecastCockpit mode="cockpit-tabs" advancedMode={experience==='pro'} hours={hours} minutes15={[]} days={days} ensemble={ensemble} scenarios={[]} climate={[]} timezone={qaContext?'UTC':'Europe/Berlin'} unit={unit} selectedDate={date} onSelectedDate={setDate} availability={{shortTerm:false,sevenDay:true,fourteenDay:true}} sourceLabel="MID · Testadapter" updatedLabel="20.12.2026 · 12:00" ensembleLoading={false} location={{name:'Niederkassel-Rheidt mit einem sehr langen Ortsnamen',latitude:qaContext?51.1:50.8,longitude:7.03,timezone:qaContext?'UTC':'Europe/Berlin',country:'Deutschland'}} workspaceMode navigationHorizon={horizon} sevenDaySummary="Zunächst mild und wechselhaft, ab Wochenmitte kühler." cockpitDetails={{sevenDay:${fullDetails?'<Forecast days={days} hours={hours} minutes15={[]} climate={[]} selected={date} setSelected={setDate} unit={unit} modelInfo={null} timezone="Europe/Berlin" elevation={50} compactMode={false} advancedMode={experience===\'pro\'} showSevenDaySummary={false} twinActive={false} fusionActive={false} canonicalNowcast={false} presentation="hourly-detail"/>':'<section aria-label="Stundenprofil">Stündlicher Tagesverlauf · {date}</section>'},fourteenDay:${fullDetails?'<EnsemblePanel data={ensemble} scenarios={[]} models={[]} runs={[]} days={days} hours={hours} elevation={50} unit={unit} climate={[]} climateLoading={false} climateError="" loading={false} error="" advancedMode={experience===\'pro\'} locationKey="fixture" locationName="QA" changeRadarEnabled={false} presentation="cockpit"/>':'<section aria-label="Ensembleanalyse">Originale Ensemble-Übersicht</section>'}}}/></div></main></div>};createRoot(document.getElementById('root')).render(<QA/>);`;
const server=await createServer({root,cacheDir:mkdtempSync(join(tmpdir(),'mid-premium-vite-')),server:{host:'127.0.0.1',port:0,hmr:false},plugins:[{name:'premium-forecast-qa',resolveId(id){if(id==='virtual:premium-qa')return fixtureId;if(id==='virtual:actual-forecast')return actualForecastId;},load(id){if(id===fixtureId)return fixture;if(id===actualForecastId)return readFileSync(join(root,'src/App.tsx'),'utf8')+'\nexport{Forecast};';},configureServer(vite){vite.middlewares.use('/__premium-qa',async(req,res)=>{res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/__premium-qa','<!doctype html><html data-mid-design="next"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module">import "virtual:premium-qa";</script></body></html>'));});}}]});
await server.listen();const url=`http://127.0.0.1:${server.httpServer.address().port}/__premium-qa`;
const browserLaunches=[];
const launchBrowser=async()=>{
 const executablePath=midCssQaBrowserExecutable()||undefined,started=performance.now(),args=['--no-sandbox','--disable-dev-shm-usage'];
 const browser=await chromium.launch({executablePath,headless:true,args});
 const launch={id:browserLaunches.length+1,executablePath:executablePath||null,mode:executablePath?'explicit-browser/headless':'playwright-default-headless',version:browser.version(),args,launchMs:performance.now()-started};
 browserLaunches.push(launch);console.log('MID_FORECAST_BROWSER_LAUNCH '+JSON.stringify(launch));
 return browser;
};let browser;
let count=0,controlTransitions=0;const results=[],fallbackResults=[];
try{
 const scopes=[];for(const width of (legacyMatrix?[320,390,402,844,1024,1440]:[320,390,768,844,1440]))for(const theme of ['light','dark'])for(const unit of (legacyMatrix?['kn','kmh','ms','mph']:['kn'])){scopes.push({width,theme,unit});}
 // The existing SVG-only scenarios are independent. Bound CPU work to two
 // or, with a spare core, three fresh browser processes; native-map/WebGL stages and their limits stay unchanged.
 const contextWorkers=browserCaseLimit(),contextTimings=[];
 async function runForecastContext({width,theme,unit}){
  const scopeStarted=performance.now(),browser=await launchBrowser();let context,setupFinished=null;const started=performance.now();
  try{
 context=await browser.newContext({viewport:{width,height:width===844?390:1000},colorScheme:theme});
 await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());
 await context.addInitScript(theme=>{localStorage.setItem('theme',theme);const apply=()=>{document.documentElement.dataset.theme=theme;document.documentElement.classList.toggle('dark',theme==='dark');};if(document.documentElement)apply();else document.addEventListener('DOMContentLoaded',apply,{once:true});},theme);
 const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error'&&/Received NaN|Invalid value|Encountered two children/.test(message.text()))errors.push(message.text())});
 await page.goto(url+'?unit='+unit);try{await page.locator('[data-mid-recoding-forecast]').waitFor();}catch(error){throw new Error(JSON.stringify({width,theme,unit,errors,body:(await page.locator('body').innerText()).slice(0,1000)}));}await page.evaluate(()=>document.fonts.ready);
 setupFinished=performance.now();
 for(const profile of (legacyMatrix?['Kompakt']:['Kompakt','Profi-Ansicht'])){
  await page.getByRole('radio',{name:new RegExp(profile)}).check();
  for(const horizon of [7,14]){
   await page.getByRole('navigation',{name:'Testnavigation'}).getByRole('button',{name:horizon+' Tage',exact:true}).click();
   const workspace=page.locator('[data-mid-recoding-forecast]');await page.getByRole('heading',{name:'Die nächsten '+horizon+' Tage',exact:true}).waitFor();
   await verifyDayAxes(workspace,horizon);
   const primary=workspace.locator('[data-mid-primary-forecast]');assert.equal(await primary.count(),1);
   assert.equal(await primary.getAttribute('data-mid-primary-forecast'),horizon===7?'hourly':'ensemble');
   if(horizon===7)assert.equal(await primary.locator('.seven-day-curve-overview').count(),1,'Original 7d curve is initially present, including compact mode');
   if(horizon===14&&fullDetails)await primary.getByRole('heading',{name:'14-Tage-Ensemble-Übersicht',exact:true}).waitFor();
   const charts=workspace.locator('[data-mid-forecast-chart]');assert.equal(await charts.count(),5,'All optional daily diagrams remain available');
   assert.equal(await charts.locator('[data-horizon-signal]').count(),0,'Closed optional diagrams do not render plots');
   const order=await workspace.evaluate(node=>{const primary=node.querySelector('[data-mid-primary-forecast]'),optional=node.querySelector('[data-mid-forecast-chart]'),day=node.querySelector('[data-mid-forecast-day-row]');return !!(primary.compareDocumentPosition(optional)&Node.DOCUMENT_POSITION_FOLLOWING)&&!!(primary.compareDocumentPosition(day)&Node.DOCUMENT_POSITION_FOLLOWING)});assert.equal(order,true,'Original primary overview precedes all optional charts and daily details');
   const contrast=await navigationContrast(workspace);assert.equal(contrast.length,5);for(const item of contrast)assert.ok(item.ratio>=4.5,JSON.stringify({width,theme,text:item.text,ratio:item.ratio}));
   for(const name of ['temperature','precipitation','probability','wind','sunshine']){
    const diagram=workspace.locator(`[data-mid-forecast-chart="${name}"]`);assert.equal(await diagram.locator('summary').isVisible(),true);await diagram.locator('summary').click();await diagram.locator('[data-horizon-signal]').waitFor();
    const kind=['precipitation','probability','sunshine'].includes(name)?'bar':'line';assert.ok(await diagram.locator(`[data-signal-legend-symbol="${kind}"]`).count()>0,`${name} legend matches its actual geometry`);
   }
   assert.equal(await charts.locator('[data-horizon-signal]').count(),5,'Diagrams expand independently');
   assert.equal(await workspace.locator('.mid-we-seven-switch,.mid-we-fourteen-switch,[data-mid-chart-navigation]').count(),0,'No duplicate views or chart navigation bar');
      const rows=workspace.locator('[data-mid-forecast-day-row]');
   assert.equal(await rows.count(),horizon);assert.equal(await workspace.locator('h3').filter({hasText:'Sonntag, 20.12.'}).count(),0);
   const geom=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(geom.scroll<=geom.width+1,`${width}/${theme}/${profile}/${horizon}: page overflow ${geom.scroll}`);
   for(const legend of await legendGeometry(workspace))assert.ok(legend.contained&&legend.scroll<=legend.width+1,'Legend remains inside its surface: '+JSON.stringify({width,theme,horizon,...legend}));
   const first=rows.first();await first.click();assert.equal(await first.getAttribute('aria-expanded'),'true');
   if(horizon===7&&!fullDetails)assert.equal(await page.getByRole('region',{name:'Stundenprofil'}).count(),1);
   const fonts=await workspace.locator('[data-mid-primary-forecast] text:not(.ensemble-hazard-marker text),[data-mid-forecast-day-row] strong,[data-mid-forecast-day-detail] h3,[data-mid-forecast-day-detail] button,[data-mid-forecast-day-detail] summary,[data-mid-forecast-chart] > summary,[data-mid-forecast-chart] svg text').evaluateAll(nodes=>{const expected=getComputedStyle(nodes[0].closest('[data-mid-recoding-forecast]')).fontFamily;return nodes.filter(node=>node.getBoundingClientRect().width>0&&node.getBoundingClientRect().height>0).map(node=>({text:node.textContent.slice(0,40),family:getComputedStyle(node).fontFamily,expected}))});assert.ok(fonts.length>10);for(const font of fonts)assert.equal(font.family.split(',')[0].trim().replaceAll('\"',''),font.expected.split(',')[0].trim().replaceAll('\"',''),'Shared leading app font family: '+JSON.stringify(font));
   await first.click();assert.equal(await first.getAttribute('aria-expanded'),'false');
   await workspace.getByText('Werte als Tabelle',{exact:true}).click();const table=workspace.getByRole('table');assert.equal(await table.locator('tbody tr').count(),horizon);
   await table.locator('tbody button').last().click();assert.equal(await page.locator('[tabindex="-1"]:focus').count(),1);
   await workspace.getByText('Werte als Tabelle',{exact:true}).click();await rows.last().click();
   if(horizon===14){await workspace.getByRole('button',{name:'Einordnung öffnen'}).click();await workspace.getByRole('button',{name:'Einordnung schließen'}).click();}
   for(const diagram of await charts.all())await diagram.locator('summary').click();
   await page.waitForFunction(()=>document.querySelectorAll('[data-mid-forecast-chart] [data-horizon-signal]').length===0);
   assert.equal(await charts.locator('[data-horizon-signal]').count(),0,'Closing releases the individual plot content');
   if(!legacyMatrix)await page.screenshot({path:join(output,`forecast-${width}-${theme}-${profile==='Kompakt'?'compact':'pro'}-${horizon}.png`),fullPage:true});
   if(!legacyMatrix&&horizon===7){
    const amount=workspace.locator('[data-mid-forecast-chart="precipitation"]');await amount.locator('summary').click();await amount.locator('[data-horizon-signal]').waitFor();
    await rows.nth(1).focus();await page.keyboard.press('Space');assert.equal(await rows.nth(1).getAttribute('aria-expanded'),'true','Keyboard opens canonical day');
    await page.getByRole('navigation',{name:'Testnavigation'}).getByRole('button',{name:'14 Tage',exact:true}).click();
    const shared=page.locator('[data-mid-recoding-forecast]');await page.getByRole('heading',{name:'Die nächsten 14 Tage',exact:true}).waitFor();
    assert.equal(await shared.locator('[data-mid-forecast-day-row]').nth(1).getAttribute('aria-expanded'),'true','7/14 retains the actual expanded date');
    assert.equal(await shared.locator('[data-mid-forecast-chart][open]').count(),0,'Each horizon has independent optional chart choices');
    const fourteenAmount=shared.locator('[data-mid-forecast-chart="precipitation"]');await fourteenAmount.locator('summary').click();await fourteenAmount.locator('[data-horizon-signal]').waitFor();
    await fourteenAmount.locator('[data-signal-series="amount"] [role="button"]').nth(1).click();assert.match(await fourteenAmount.locator('[role="status"]').innerText(),/(?:^|\D)6 mm.*Punktprognose.*keine Unsicherheitsgrenzen/s);
    await page.getByRole('navigation',{name:'Testnavigation'}).getByRole('button',{name:'7 Tage',exact:true}).click();await page.getByRole('heading',{name:'Die nächsten 7 Tage',exact:true}).waitFor();assert.equal(await workspace.locator('[data-mid-forecast-chart="precipitation"]').getAttribute('open'),'','7d restores its own disclosure choice');
    await page.locator('#qa-context').click();await page.waitForFunction(()=>!document.querySelector('[data-mid-forecast-day-row][aria-expanded="true"]')&&!document.querySelector('[data-mid-forecast-chart][open]'));
    await page.locator('#qa-context').click();controlTransitions++;
   }
   results.push({width,theme,profile,horizon,unit,pageOverflow:false,minimumNavigationContrast:Math.min(...contrast.map(item=>item.ratio))});count++;console.log('Verified forecast context '+count+': '+width+'/'+theme+'/'+profile+'/'+unit+'/'+horizon);
  }
 }
 assert.deepEqual(errors,[],`${width}/${theme}: runtime errors`);
  }finally{const closeStarted=performance.now();await context?.close();await browser.close();const ended=performance.now();contextTimings.push({width,theme,unit,ms:ended-started,launchMs:started-scopeStarted,setupMs:setupFinished===null?null:setupFinished-started,assertionMs:setupFinished===null?null:closeStarted-setupFinished,closeMs:ended-closeStarted,wallMs:ended-scopeStarted});}
 }
 let cursor=0,stopped=false;
 async function worker(){while(!stopped){const index=cursor++;if(index>=scopes.length)return;try{await runForecastContext(scopes[index]);}catch(error){stopped=true;throw error;}}}
 const outcomes=await Promise.allSettled(Array.from({length:Math.min(contextWorkers,scopes.length)},()=>worker()));
 const rejected=outcomes.find(outcome=>outcome.status==='rejected');if(rejected)throw rejected.reason;
 browser=await launchBrowser();
for(const theme of (legacyMatrix?[]:['light','dark'])){
 const context=await browser.newContext({viewport:{width:390,height:900},colorScheme:theme});
 const page=await context.newPage();await page.goto(url);await page.locator('[data-mid-recoding-forecast]').waitFor();
 for(const summary of await page.locator('[data-mid-forecast-chart] > summary').all()){await summary.focus();await page.keyboard.press('Enter');}await page.waitForFunction(()=>document.querySelectorAll('[data-mid-forecast-chart] [data-horizon-signal]').length===5);
 await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;const elements=[...document.querySelectorAll('#root *')].filter(node=>[...node.childNodes].some(child=>child.nodeType===Node.TEXT_NODE&&child.textContent.trim()));const sizes=elements.map(node=>Number.parseFloat(getComputedStyle(node).fontSize));elements.forEach((node,index)=>node.style.setProperty('font-size',sizes[index]*2+'px','important'));},theme);
 const workspace=page.locator('[data-mid-recoding-forecast]');
 await verifyDayAxes(workspace,7);
 const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
 assert.ok(geometry.scroll<=geometry.width+1,`200% text/${theme}: page overflow ${geometry.scroll}`);
 for(const legend of await legendGeometry(workspace))assert.ok(legend.contained&&legend.scroll<=legend.width+1,'200% legend remains inside its surface: '+JSON.stringify(legend));
 const controls=await workspace.locator('[data-mid-forecast-chart] > summary').evaluateAll(nodes=>nodes.map(node=>({text:node.textContent,width:node.clientWidth,scroll:node.scrollWidth,box:node.getBoundingClientRect().toJSON()})));assert.equal(controls.length,5,'All optional chart controls are measured at 200%');
 for(const control of controls)assert.ok(control.scroll<=control.width+1,`200% ${theme}: clipped parameter ${control.text}`);
 for(const chart of await workspace.locator('[data-mid-forecast-chart]').all()){
  const dates=await chart.locator('svg .month-label').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().toJSON()));
  for(let index=1;index<dates.length;index++)assert.ok(dates[index-1].right<=dates[index].left+1,`200% ${theme}: chart date labels overlap`);
 }

 await workspace.locator('[data-mid-forecast-chart="temperature"] > summary').focus();await page.keyboard.press('Tab');assert.ok(await page.locator(':focus-visible').count()>0);
 await page.screenshot({path:join(output,`forecast-390-${theme}-200-percent-text.png`),fullPage:true});
 results.push({width:390,theme,textScale:'200%',pageOverflow:false});count++;await context.close();
}
if(!legacyMatrix)for(const theme of ['light','dark']){
 const context=await browser.newContext({viewport:{width:390,height:900},colorScheme:theme});await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());const page=await context.newPage();await page.goto(url+'?missingCanonical=1');await page.locator('[data-mid-recoding-forecast]').waitFor();await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);await page.getByRole('navigation',{name:'Testnavigation'}).getByRole('button',{name:'14 Tage',exact:true}).click();const ws=page.locator('[data-mid-recoding-forecast]');await page.getByRole('heading',{name:'Die nächsten 14 Tage',exact:true}).waitFor();const fallback=ws.locator('[data-mid-forecast-day-row]').last();assert.equal(await ws.locator('[data-mid-forecast-day-row]').count(),14);assert.match(await fallback.innerText(),/Ensemble-Mittel/);await ws.locator('[data-mid-forecast-chart="precipitation"] > summary').click();await ws.locator('[data-mid-forecast-chart="precipitation"] [data-horizon-signal]').waitFor();await ws.locator('[data-signal-series="amount"] [role="button"]').last().click();assert.match(await ws.locator('[data-mid-forecast-chart="precipitation"] [role="status"]').innerText(),/Ensemble-Mittel \(MID-Punktprognose fehlt\)/);fallbackResults.push({theme,canonicalDayAbsent:true,ensembleBasisExplicit:true});await context.close();
}
assert.equal(sourceDigest(),initialSourceDigest,'Forecast source changed during browser acceptance');
if(legacyMatrix)assert.equal(count,96,'All existing viewport/theme/wind-unit contexts must execute');
writeFileSync(join(output,legacyMatrix?'unit-matrix-result.json':'result.json'),JSON.stringify({result:'PASS',sourceDigest:initialSourceDigest,browser:browser.version(),browserLaunches,cases:count,controlTransitions,fallbackResults,contextWorkers,contextTimings,scope:'Real ForecastCockpit, current production CSS and controlled canonical fixtures. No live forecast or native-device qualification.',results},null,2));console.log(`PASS ${count} actual ForecastCockpit browser states · ${browser.version()} · ${output}`);
}finally{await browser?.close();await server.close();}
