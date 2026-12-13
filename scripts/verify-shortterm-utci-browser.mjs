import assert from 'node:assert/strict';
import {mkdir,realpath,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {transform} from 'esbuild';
import {midCssQaBrowserExecutable} from './lib/cssQaBrowserExecutable.mjs';

// Real production consumers and styles. Only data and clock are controlled.
// This proves component behavior/reflow, not live provider or physical-device QA.
// Touch the rendered time cell, whose position shares the chart's time axis.
// The invisible hour button's center is not a time-coordinate oracle: existing
// global min-inline-size:44px and browser padding enlarge adjacent hit regions.
// That separate Design #1150 defect remains open; this is not general first-tap
// or accessibility acceptance. No forced clicks or synthetic DOM events are used.
const qaScope={
 kind:'meteorological-component-overlay-reflow',
 pointerCheck:'real touch at the freshly measured first rendered time-cell center; exact receiver, opened button and selected hour asserted',
 generalFirstTapAcceptance:'not claimed; overlapping invisible button-center targets remain a separate open defect',
 excludes:['live provider QA','physical-device QA','general first-tap and accessibility acceptance'],
 knownOpenFindings:[{
  id:'profile-hour-button-center-overlap',owner:'Design #1150',status:'open',
  description:'Global touch min-inline-size and browser button padding enlarge hour hit regions beyond their rendered time cells. A default first-button center click can be intercepted by a later hour.',
  reproducedAt:'320 and 390 CSS px, next and classic, meteorology alone and the Design combination',
  unchangedCssVerifiedAt:{stable:'a5d9d4606a8ee954ce418fd4ba75f737d088ad2e',design:'8323c47c5124e89b3aeb610c16db4bc44e0d984d'}
 }]
};
const fixture=`
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ForecastCockpit} from '/src/ForecastCockpit.tsx';
import {ShortTermForecast} from '/src/ShortTermForecast.tsx';
import '/src/styles.css';
import '/src/midPresentation.css';
const now=Date.parse('2026-07-12T12:00:00Z');Date.now=()=>now;
document.documentElement.dataset.midDesign=new URLSearchParams(location.search).get('design')||'next';
document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
const place={id:1,name:'Niederkassel-Rheidt · Wetterprofil am Rheinufer',latitude:50.81,longitude:7.04,elevation:50};
const noop=()=>{};
function hoursFor(mode){return Array.from({length:27},(_,index)=>{
 const kind=mode==='mixed'?(index>=4&&index<=7?'provider':index===8?'missing':'utci'):mode;
 const epoch=now+index*3600000,temperature=kind==='missing-air'?NaN:22+Math.sin(index/6)*3;
 return {time:new Date(epoch).toISOString(),epoch,timezone:'UTC',temperature,
 apparent:kind.startsWith('missing')?NaN:kind==='provider'?0:kind==='unknown'?18:23,
 apparentKind:kind==='utci'?'utci':kind==='provider'?'provider-fallback':undefined,
 elevation:50,humidity:55,dewPoint:12,pressure:1014,precipitation:0,rain:0,showers:0,snowfall:0,
 probability:0,code:2,wind:kind==='missing-wind'?NaN:6,gust:9,direction:220,cloud:50,lowCloud:25,midCloud:15,highCloud:10,
 uvIndex:kind==='utci'?2:NaN,visibility:20000,cape:0,sunshineDuration:1200,isDay:true,
 weatherSourceId:'best_match',weatherSourceLabel:'Kontrollierte Modellreihe'};
});}
function Fixture(){const [mode,setMode]=useState('utci'),hours=hoursFor(mode);
 return <main className="app mode-standard density-compact with-section-navigation navigation-bottom-tabs" data-ui-density="compact" data-navigation-mode="bottom-tabs" data-qa-thermal-mode={mode}>
 <nav aria-label="Prüfszenarien">{['utci','provider','missing','unknown','mixed','missing-air','missing-wind'].map(value=><button type="button" key={value} id={'qa-'+value} onClick={()=>setMode(value)}>{value}</button>)}</nav>
 <ForecastCockpit mode="cockpit-tabs" hours={hours} minutes15={[]} days={[]} ensemble={[]} scenarios={[]} climate={[]}
 timezone="UTC" unit="kn" selectedDate="2026-07-12" onSelectedDate={noop} availability={{shortTerm:true,sevenDay:false,fourteenDay:false}}
 sourceLabel="Kontrollierte Modellreihe" updatedLabel="12:00 UTC" ensembleLoading={false} location={place} locationName={place.name}
 showDwdPrecipitationTypeRadar={false} advancedMode={false} confidenceDisplayMode="text" navigationHorizon="short-term"/>
 <div id="qa-shortterm"><ShortTermForecast minutes15={[]} hours={hours} timezone="UTC" unit="kn" location={place} showDwdPrecipitationTypeRadar={false}/></div>
 </main>;
}
createRoot(document.getElementById('root')).render(<Fixture/>);
`;
const require=createRequire(import.meta.url),cli=await realpath(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim()),pw=require(join(dirname(dirname(cli)),'playwright'));
const executablePath=midCssQaBrowserExecutable();
if(process.env.GITHUB_ACTIONS==='true'&&!executablePath)execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const artifacts=fileURLToPath(new URL('../artifacts/shortterm-utci-browser/',import.meta.url));await mkdir(artifacts,{recursive:true});
const compiled=(await transform(fixture,{loader:'tsx',jsx:'automatic',format:'esm',target:'es2022'})).code;
const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null},plugins:[{
 name:'shortterm-utci-fixture',enforce:'pre',
 resolveId(id){if(id==='/__shortterm-utci-qa.tsx')return '\0shortterm-utci-qa.tsx';},
 load(id){if(id==='\0shortterm-utci-qa.tsx')return compiled;},
 configureServer(vite){vite.middlewares.use('/__shortterm-utci-test',async(req,res)=>{res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/__shortterm-utci-test','<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/__shortterm-utci-qa.tsx"></script></body></html>'));});}
}]});
await server.listen();
const browser=await pw.chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']}),base=`http://127.0.0.1:${server.httpServer.address().port}`,results=[];
console.log('ShortTerm UTCI Chromium',browser.version(),executablePath||'Playwright bundled');
try{
 for(const width of [320,390,412,844,1024,1440])for(const theme of ['light','dark'])for(const design of ['next','classic']){
  const context=await browser.newContext({viewport:{width,height:width===844?390:920},hasTouch:true,colorScheme:theme}),page=await context.newPage(),errors=[],externalDataRequests=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',route=>{const request=route.request();if(request.url().startsWith(base)||request.url().startsWith('data:'))return route.continue();if(['fetch','xhr'].includes(request.resourceType()))externalDataRequests.push(request.url());return route.abort();});
  await page.goto(`${base}/__shortterm-utci-test?design=${design}`);
  const profile=page.locator('.cockpit-weather-profile'),detailValues=profile.locator('.profile-temperature-values');
  await profile.locator('svg.cockpit-meteogram-pro__svg').waitFor();
  const detailsToggle=profile.locator('.mid-we-detail-toggle');
  if(await detailsToggle.getAttribute('aria-expanded')==='false')await detailsToggle.click();
  await detailValues.waitFor({state:'visible'});
  const scenarioResults=[];
  for(const mode of ['utci','provider','missing','unknown','mixed','missing-air','missing-wind']){
   await page.locator('#qa-'+mode).click();await page.locator(`main[data-qa-thermal-mode="${mode}"]`).waitFor();
   const caption=(await detailValues.locator('span').nth(1).locator('small').textContent()).trim(),value=await detailValues.locator('span').nth(1).locator('b').innerText();
   if(mode==='utci'||mode==='mixed'){assert.equal(caption,'UTCI');assert.match(value,/[0-9]/);}
   else{assert.equal(caption,'Gefühlt');if(mode==='provider')assert.match(value,/^0\s*°C$/);if(mode.startsWith('missing'))assert.equal(value,'–');if(mode==='unknown')assert.match(value,/^18\s*°C$/);}
   const firstHourButton=profile.locator('.cockpit-meteogram-pro__hitlayer button').first(),firstTimeCell=profile.locator('.thermal-feel-band').first(),overlay=profile.locator('[data-profile-tooltip-visible="true"]');
   const overlayWasOpen=await overlay.isVisible();
   if(overlayWasOpen){await page.keyboard.press('Escape');await overlay.waitFor({state:'hidden'});}
   assert.equal(await firstHourButton.getAttribute('aria-expanded'),'false','The first-hour overlay is closed before the real touch');
   assert.match(await firstHourButton.getAttribute('title'),/^So\., 12\.07\. 12:00:/,'The expected first fixture hour is 12:00');
   await firstTimeCell.scrollIntoViewIfNeeded();
   const timeCellBox=await firstTimeCell.boundingBox();
   assert.ok(timeCellBox&&timeCellBox.width>0&&timeCellBox.height>0,'The rendered first time cell has a measurable area');
   const touchPoint={x:timeCellBox.x+timeCellBox.width/2,y:timeCellBox.y+timeCellBox.height/2};
   assert.ok(Number.isFinite(touchPoint.x)&&Number.isFinite(touchPoint.y),'The freshly measured plot touch is finite');
   assert.equal(await firstHourButton.evaluate((button,{x,y})=>document.elementFromPoint(x,y)?.closest('button')===button,touchPoint),true,'The rendered first time cell targets exactly its first-hour button');
   await page.touchscreen.tap(touchPoint.x,touchPoint.y);
   await profile.locator('[data-profile-tooltip-visible="true"]').waitFor();
   assert.equal(await firstHourButton.getAttribute('aria-expanded'),'true','The real plot touch opens exactly the first-hour button');
   const selectedHour=(await profile.locator('.mid-we-selected-heading strong').textContent()).trim();
   assert.equal(selectedHour,'So., 12.07. · 12:00','The real plot touch selects exactly the expected 12:00 hour');
   const plotTouch={method:'touchscreen.tap',target:'first rendered thermal-feel time cell',touchPoint,expectedHour:'12:00',selectedHour,exactReceiver:true,openedExpectedButton:true,overlayReset:overlayWasOpen?'Escape':'already closed'};
   const svg=await profile.locator('svg.cockpit-meteogram-pro__svg').evaluate(element=>({
    invalid:[...element.querySelectorAll('*')].flatMap(node=>[...node.attributes].filter(attribute=>['d','x','y','x1','x2','y1','y2','cx','cy','width','height','transform','style'].includes(attribute.name)&&/NaN|Infinity|undefined/.test(attribute.value)).map(attribute=>`${node.tagName}:${attribute.name}=${attribute.value}`)),
    apparentPaths:[...element.querySelectorAll('path.apparent-line')].map(path=>path.getAttribute('d')||''),
    thermalTitles:[...element.querySelectorAll('.thermal-feel-band title')].map(title=>title.textContent)
   }));
   assert.equal(svg.apparentPaths.length,1);assert.ok(svg.thermalTitles.length>=20);
   assert.deepEqual(svg.invalid,[],`${width}/${theme}/${design}/${mode}: finite SVG geometry`);
   if(['provider','missing','unknown','missing-air','missing-wind'].includes(mode))assert.ok(svg.thermalTitles.every(title=>!/(?:Keine thermische Belastung|Hitzebelastung|Kältebelastung)/.test(title)),JSON.stringify(svg.thermalTitles));
   if(mode.startsWith('missing'))assert.ok(svg.apparentPaths.every(path=>path===''),'Missing apparent must not draw a line');
   if(mode==='mixed')assert.equal((svg.apparentPaths[0].match(/\bM\b/g)||[]).length,3,'Mixed fixture must contain exactly UTCI / provider / UTCI subpaths, with the missing hour excluded');
   // The separate production ShortTerm detail uses the same value/provenance.
   const short=page.locator('#qa-shortterm'),firstSlot=short.locator('.short-term-strip button').first();
   if(await firstSlot.getAttribute('aria-expanded')!=='true')await firstSlot.click();
   const thermalDetail=short.locator('.short-term-detail > div > span').filter({has:page.locator('small').filter({hasText:/^(UTCI|Gefühlt)$/})});
   assert.equal((await thermalDetail.locator('small').textContent()).trim(),caption);
   if(mode==='provider')assert.match(await thermalDetail.locator('strong').innerText(),/^0\s*°C$/);
   if(mode.startsWith('missing'))assert.equal(await thermalDetail.locator('strong').innerText(),'–');
   assert.ok(!/NaN|Infinity/.test(await profile.innerText()),'Visible profile values remain finite or missing');
   assert.ok(!/NaN|Infinity/.test(await short.locator('.short-term-detail').innerText()),'Visible ShortTerm values remain finite or missing');
   if(mode==='missing-air'){assert.equal(await profile.locator('circle.temperature-point.active').count(),0);assert.equal(await profile.locator('path[data-parameter-line="temperature"]').getAttribute('d'),'');}
   if(mode==='missing-wind')assert.equal(await profile.locator('path[data-parameter-line="wind"]').getAttribute('d'),'');
   const reflow=await detailValues.evaluate(element=>{
    const nodes=[...element.querySelectorAll('b,small')],styles=nodes.map(node=>node.getAttribute('style')),sizes=nodes.map(node=>parseFloat(getComputedStyle(node).fontSize));
    nodes.forEach((node,index)=>node.style.setProperty('font-size',`${sizes[index]*2}px`,'important'));
    const result={overflow:document.documentElement.scrollWidth>innerWidth+1,outside:nodes.some(node=>node.getBoundingClientRect().right>innerWidth+1||node.getBoundingClientRect().left< -1),clipped:nodes.some(node=>node.scrollWidth>node.clientWidth+1&&getComputedStyle(node).overflowX==='hidden')};
    nodes.forEach((node,index)=>{if(styles[index]===null)node.removeAttribute('style');else node.setAttribute('style',styles[index]);});return result;
   });
   assert.deepEqual(reflow,{overflow:false,outside:false,clipped:false},`${width}/${theme}/${design}/${mode}: text resize/reflow`);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   scenarioResults.push({mode,caption,value,svgPaths:svg.apparentPaths.length,reflow,plotTouch});
   if((width===390&&theme==='dark'&&design==='next'||width===1024&&theme==='light'&&design==='classic')&&['utci','provider','missing'].includes(mode))await profile.screenshot({path:join(artifacts,`shortterm-${width}-${theme}-${design}-${mode}.png`)});
  }
  assert.deepEqual(errors,[],'No browser runtime errors');assert.deepEqual(externalDataRequests,[],'Controlled component QA makes no remote data requests');
  results.push({width,height:width===844?390:920,theme,design,scenarios:scenarioResults});
  console.log(`ShortTerm UTCI profile ${results.length}: ${width}px ${theme} ${design} passed`);await context.close();
 }
 assert.equal(results.length,24);assert.equal(results.reduce((sum,result)=>sum+result.scenarios.length,0),168);
 await writeFile(join(artifacts,'results.json'),JSON.stringify({browserVersion:browser.version(),executablePath,scope:qaScope,profiles:results.length,scenarios:168,results},null,2));
 console.log('24 responsive profiles / 168 provenance states passed; real consumers, exact rendered-time-cell touches, SVG gaps and double-font reflow.');
 console.log('Scope: meteorological component/overlay/reflow QA. General first-tap/accessibility acceptance is not claimed; Design #1150 button-center overlap remains OPEN.');
}finally{await browser.close();await server.close();}
