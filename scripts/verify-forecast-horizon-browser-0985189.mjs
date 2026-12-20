import assert from 'node:assert/strict';
import {assertFourteenReflow,exerciseFourteenModes} from './lib/fourteen-reflow-browser-qa.mjs';
import {realpath,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {midCssQaBrowserExecutable} from './lib/cssQaBrowserExecutable.mjs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {dirname,join} from 'node:path';
import {createServer} from 'vite';
import {transform} from 'esbuild';
// Production panel/chart/CSS, with controlled data adapters. This is component QA,
// not a live seasonal-model availability test or a full dashboard journey.
const fixture=`import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {CurrentUtciHighlight} from '/src/CurrentUtciHighlight.tsx';import {FourteenDayDevelopment,fourteenTemperatureSeries} from '/src/FourteenDayDevelopment.tsx';import {HorizonSignalChart} from '/src/HorizonSignalChart.tsx';import LongRangePanel from '/src/LongRangePanel.tsx';import '/src/styles.css';import '/src/midPresentation.css';import '/src/midC28MapPhase.css';
document.documentElement.dataset.midDesign=new URLSearchParams(location.search).get('design')||'next';document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';window.seasonRequests=0;window.seasonAborts=0;window.seasonResolvers=[];
const rows=Array.from({length:14},(_,i)=>({date:'2026-10-'+String(i+7).padStart(2,'0'),meanDayTemperature:12,regimeText:i<4?'Ruhig':'Regen',bestMax:18+i/3,bestMin:6+i/4,maxLow:14,maxQ25:15,maxQ75:19,maxHigh:23,minLow:2,minQ25:4,minQ75:7,minHigh:9,ensembleAvailable:true,assessment:{agreement:'high',confidenceScore:90,dataQuality:'good',limiting:[]}}));const locationData={id:1,name:'Münster',latitude:51.95,longitude:7.67};
function Fixture(){const [horizon,setHorizon]=useState('46d'),[controlled,setControlled]=useState(true),[thermalMode,setThermalMode]=useState('utci');return <main className="app mode-standard density-compact with-section-navigation navigation-bottom-tabs" data-ui-density="compact" data-navigation-mode="bottom-tabs"><section className="hero current-compact"><div className="current-weather-overview"><div className="current-weather-icon">☀</div><article><div className="hero-kicker-row">Aktuelles Wetter</div><strong>18°</strong><b>Heiter</b><CurrentUtciHighlight value={thermalMode==='utci'?12:thermalMode==='utci-zero'?0:NaN} modelValue={thermalMode==='model'?0:undefined}/><small className="current-temperature-provenance">Lufttemperatur · mit Messwert geprüft</small></article></div></section><div hidden id="qa-utci-missing"><CurrentUtciHighlight value={NaN}/></div><FourteenDayDevelopment series={rows}/><section id="mid-quantile-qa-probe" aria-label="Original-Quantilwerte unabhängige Browserprüfung"><HorizonSignalChart label="Originale 14-Tage-Quantilgrafik nur im Test" unit="°C" zero={false} connectDaily series={fourteenTemperatureSeries(rows)}/></section><nav><button id="qa-46" onClick={()=>setHorizon('46d')}>QA 46</button><button id="qa-season" onClick={()=>setHorizon('season')}>QA Saison</button><button id="qa-classic" onClick={()=>setControlled(false)}>QA Classic</button><button id="qa-utci-model" onClick={()=>setThermalMode('model')}>QA Modellwert</button><button id="qa-utci-unavailable" onClick={()=>setThermalMode('unavailable')}>QA UTCI fehlt</button><button id="qa-utci-zero" onClick={()=>setThermalMode('utci-zero')}>QA UTCI zurück</button></nav><LongRangePanel location={locationData} locationName="Münster" advancedMode={false} windUnit="kt" initialHorizon={controlled?horizon:undefined}/></main>};createRoot(document.getElementById('root')).render(<Fixture/>);`;
const require=createRequire(import.meta.url),cli=await realpath(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim()),pw=require(join(dirname(dirname(cli)),'playwright'));
const executablePath=midCssQaBrowserExecutable();
if(process.env.GITHUB_ACTIONS==='true'&&!executablePath)execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const artifactDir=fileURLToPath(new URL('../artifacts/design-evolution-browser/horizon/',import.meta.url));await mkdir(artifactDir,{recursive:true});
const compiled=(await transform(fixture,{loader:'tsx',jsx:'automatic',format:'esm',target:'es2022'})).code;
// Freeze fixture files: unrelated temporary tsconfig tests must not trigger HMR reloads.
const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null},plugins:[{name:'horizon-data-fixture',enforce:'pre',load(id){if(id.endsWith('/src/seasonalForecast.ts'))return `export async function loadSeasonalForecast(lat,lon,signal){window.seasonRequests++;signal.addEventListener('abort',()=>window.seasonAborts++,{once:true});return new Promise(resolve=>window.seasonResolvers.push(()=>resolve({pointModels:[],memberTraces:[],memberReferenceMonths:[]})));}`;if(id.endsWith('/src/SubseasonalTrendPanel.tsx'))return 'export default function SubseasonalTrendPanel(){return "Controlled weekly data adapter";}';if(id==='\0horizon-qa.tsx')return compiled;},resolveId(id){if(id==='/__horizon-qa.tsx')return '\0horizon-qa.tsx';},configureServer(vite){vite.middlewares.use('/__horizon-test',async(req,res)=>{res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/__horizon-test','<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/__horizon-qa.tsx"></script></body></html>'));});}}]});
await server.listen();const browser=await pw.chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']}),base=`http://127.0.0.1:${server.httpServer.address().port}`;let cases=0;
console.log('Horizon Chromium',browser.version(),executablePath||'Playwright bundled');
try{
 for(const width of [320,390,412,844,1024,1440])for(const theme of ['light','dark'])for(const design of ['next','classic']){
  const context=await browser.newContext({viewport:{width,height:width===844?390:920},hasTouch:true,colorScheme:theme}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`${base}/__horizon-test?design=${design}`);await page.locator('#mid-quantile-qa-probe [data-signal-series="tmin"] circle').first().waitFor();assert.equal(await page.locator('[data-fourteen-development] [data-signal-series="tmin"]').count(),0,'After real render Ensemble A must not duplicate the canonical temperature graphic');
  for(const id of ['tmax','tmin']){assert.equal(await page.locator(`#mid-quantile-qa-probe [data-signal-series="${id}"] circle[stroke-width="1.5"]`).count(),14);assert.equal(await page.locator(`#mid-quantile-qa-probe [data-signal-series="${id}"] line[stroke-width="8"]`).count(),14);assert.equal(await page.locator(`#mid-quantile-qa-probe [data-signal-series="${id}"] path:not(.daily-signal-line)`).count(),14);assert.equal(await page.locator(`#mid-quantile-qa-probe [data-signal-series="${id}"] .daily-signal-line`).count(),1);}
  await page.locator('#mid-quantile-qa-probe [data-signal-series="tmin"] g[role="button"]').first().focus();await page.keyboard.press('Enter');const detail=await page.locator('#mid-quantile-qa-probe [role="status"]').innerText();assert.ok(detail.includes('Tmin')&&detail.includes('P10–P90')&&detail.includes('P25–P75'));
  assert.equal(await page.evaluate(()=>window.seasonRequests),0,'Opening 46d must not load seasonal data');assert.equal(await page.locator('.seasonal-forecast-subsection').count(),0);assert.equal(await page.locator('.weather-trend-subsection').count(),1);
  await page.locator('#qa-season').click();await page.waitForFunction(()=>window.seasonRequests===1);assert.equal(await page.locator('.weather-trend-subsection').count(),0);assert.equal(await page.locator('.seasonal-forecast-subsection').count(),1);
  await page.locator('#qa-46').click();await page.waitForFunction(()=>window.seasonAborts===1);await page.evaluate(()=>window.seasonResolvers.shift()());assert.equal(await page.locator('.seasonal-forecast-subsection').count(),0);
  await page.locator('#qa-classic').click();await page.locator('.long-range-horizon-selection').getByRole('button',{name:'Saison',exact:true}).click();await page.waitForFunction(()=>window.seasonRequests===2);await page.evaluate(()=>window.seasonResolvers.shift()());await page.locator('.long-range-horizon-selection').getByRole('button',{name:'46 Tage',exact:true}).click();assert.equal(await page.locator('.seasonal-forecast-subsection').count(),0);
  const geometry=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,cards:[...document.querySelectorAll('.fourteen-phase-summary>article')].map(e=>e.getBoundingClientRect().height),outside:[...document.querySelectorAll('.fourteen-phase-summary *')].some(e=>e.getBoundingClientRect().right>innerWidth+1)}));assert.equal(geometry.overflow,false,JSON.stringify(geometry));assert.equal(geometry.outside,false);assert.ok(geometry.cards.every(h=>h<150),'Phase summaries stay compact');assert.deepEqual(errors,[]);
  if(width===390&&theme==='dark'&&design==='next')await page.screenshot({path:join(artifactDir,'mid189-horizon-mobile.png'),fullPage:true});if(width===1024&&theme==='light'&&design==='classic')await page.screenshot({path:join(artifactDir,'mid189-horizon-tablet.png'),fullPage:true});
  const utci=await page.locator('.current-weather-overview .current-utci-highlight').evaluate(e=>({width:e.getBoundingClientRect().width,font:parseFloat(getComputedStyle(e.querySelector('strong')).fontSize),text:e.textContent,right:e.getBoundingClientRect().right}));assert.ok(utci.font>=25&&utci.width>=78&&utci.right<=width+1,JSON.stringify(utci));assert.ok(utci.text.includes('12')&&utci.text.includes('UTCI'));
  const missing=await page.locator('#qa-utci-missing').textContent();assert.ok(missing.includes('–')&&missing.includes('nicht verfügbar')&&!missing.includes('behaglich'));
  // Keep the same real Current card and check fallback, missing and recovery in every existing viewport/theme/design case.
  const currentThermal=page.locator('.current-weather-overview .current-utci-highlight');
  for(const [button,kind,caption,value,detail,tone] of [['#qa-utci-model','provider-fallback','Gefühlt','0','Modellwert','var(--muted)'],['#qa-utci-unavailable','unavailable','UTCI','–','nicht verfügbar','var(--muted)'],['#qa-utci-zero','utci','UTCI','0','leicht kalt','var(--param-humidity)']]){
   await page.locator(button).click();await currentThermal.locator('em').filter({hasText:detail}).waitFor();
   assert.equal(await currentThermal.getAttribute('data-thermal-kind'),kind);
   const reading=await currentThermal.evaluate(e=>({caption:e.querySelector('span').textContent,value:e.querySelector('strong').firstChild.textContent,detail:e.querySelector('em').textContent,tone:e.style.getPropertyValue('--current-utci-tone').trim(),right:e.getBoundingClientRect().right,overflow:document.documentElement.scrollWidth>innerWidth+1,outside:[...e.querySelectorAll('span,strong,em')].some(child=>child.getBoundingClientRect().right>innerWidth+1)}));
   assert.deepEqual([reading.caption,reading.value,reading.detail,reading.tone],[caption,value,detail,tone]);
   assert.ok(reading.right<=width+1&&!reading.overflow&&!reading.outside,JSON.stringify(reading));
   const title=await currentThermal.getAttribute('title');
   if(kind==='utci')assert.ok(title.includes('geschätzter Strahlung')&&!title.includes('nicht verfügbar'));
   else assert.ok(title.includes('UTCI nicht verfügbar.'));
   // CSS text-resize simulation, not physical Dynamic Type or VoiceOver QA.
   const resized=await currentThermal.evaluate(e=>{
    const nodes=[...e.querySelectorAll('span,strong,small,em')],original=nodes.map(n=>n.getAttribute('style'));
    const sizes=nodes.map(n=>parseFloat(getComputedStyle(n).fontSize));
    nodes.forEach((n,i)=>n.style.setProperty('font-size',`${sizes[i]*2}px`,'important'));
    const card=e.getBoundingClientRect(),result={scaled:nodes.every((n,i)=>Math.abs(parseFloat(getComputedStyle(n).fontSize)-sizes[i]*2)<.01),right:card.right,overflow:document.documentElement.scrollWidth>innerWidth+1,clipped:nodes.some(n=>n.scrollWidth>n.clientWidth+1&&getComputedStyle(n).overflowX==='hidden'),outside:nodes.some(n=>n.getBoundingClientRect().right>innerWidth+1)};
    nodes.forEach((n,i)=>{if(original[i]===null)n.removeAttribute('style');else n.setAttribute('style',original[i]);});
    return result;
   });
   assert.ok(resized.scaled&&resized.right<=width+1&&!resized.overflow&&!resized.clipped&&!resized.outside,JSON.stringify(resized));
   if(width===390&&theme==='dark'&&design==='next')await page.locator('.hero.current-compact').screenshot({path:join(artifactDir,`mid-current-thermal-${kind}.png`)});
  }
  if(width===320){
   const scaled=await page.locator('[data-fourteen-development]').evaluate(section=>{const nodes=[section,...section.querySelectorAll('*')],sizes=nodes.map(e=>Number.parseFloat(getComputedStyle(e).fontSize));nodes.forEach((e,i)=>e.style.setProperty('font-size',sizes[i]*2+'px','important'));return nodes.every((e,i)=>Math.abs(Number.parseFloat(getComputedStyle(e).fontSize)-sizes[i]*2)<.01);});
   assert.equal(scaled,true,'Actual 200% text must override even important font declarations');
   await assertFourteenReflow(page,{width,theme,design,scale:2});
   await page.locator('[data-fourteen-development]').screenshot({path:join(artifactDir,`mid-fourteen-text2-${theme}-${design}.png`)});
  }
  await exerciseFourteenModes(page);
  assert.deepEqual(errors,[],'No runtime errors including thermal transitions');
  console.log(`Horizon/UTCI case ${++cases}: ${width}px ${theme} ${design} passed`);await context.close();
 }
 assert.equal(cases,24,'All horizon profiles must execute');
 console.log(`${cases} responsive horizon cases passed: production 14d chart and phase cards, controlled and classic season isolation, deferred response cancellation.`);
}finally{await browser.close();await server.close();}
