import assert from 'node:assert/strict';
import {mkdir,open,readFile,realpath,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {dirname,isAbsolute,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {midCssQaBrowserExecutable} from './lib/cssQaBrowserExecutable.mjs';

// Local checkout/event consistency only: native run/attempt, artifact digests and
// independent consumers still establish the evidence's origin and authority.
// Importing this reader never starts the verifier, a browser or a server.
export async function readShortTermBrowserIdentity({root=fileURLToPath(new URL('../',import.meta.url)),env=process.env}={}){
 const git=(...args)=>execFileSync('git',['--no-replace-objects',...args],{cwd:root,encoding:'utf8',timeout:2000,maxBuffer:4194304,stdio:['ignore','pipe','pipe']}).trim();
 const sha=/^[a-f0-9]{40}$/,head=git('rev-parse','--verify','HEAD');
 assert.match(head,sha,'Browser evidence requires a real checked-out commit');
 const observed=(sourceHead,eventSha,kind,eventName)=>({head,sourceHead,eventSha,provenance:{kind,eventName,signatureVerified:false,reuseAuthorized:false,releaseAuthorized:false}});
 if(env.GITHUB_ACTIONS!=='true')return observed(head,null,'local-git-checkout',null);
 assert.equal(env.GITHUB_REPOSITORY,'MeteoMartini/MID','Browser evidence must identify the native repository');
 assert.equal(env.GITHUB_REPOSITORY_ID,'1305110795','Browser evidence must identify the native repository ID');
 assert.ok(isAbsolute(env.GITHUB_EVENT_PATH??''),'Native browser evidence requires its event payload');
 const eventFile=await open(env.GITHUB_EVENT_PATH,'r');
 let raw;
 try{
  const before=await eventFile.stat();
  assert.ok(before.isFile(),'Native browser event must be a regular file');
  assert.ok(Number.isSafeInteger(before.size)&&before.size>=0&&before.size<=4194304,'Native browser event exceeds the bounded input size');
  // One sentinel byte detects growth without ever reading an unbounded file.
  const bytes=Buffer.alloc(before.size+1);let offset=0;
  while(offset<bytes.length){
   const {bytesRead}=await eventFile.read(bytes,offset,bytes.length-offset,offset);
   if(bytesRead===0)break;
   offset+=bytesRead;
  }
  assert.equal(offset,before.size,'Native browser event size changed during bounded read');
  const after=await eventFile.stat();
  assert.ok(after.isFile(),'Native browser event must remain a regular file');
  assert.equal(after.size,before.size,'Native browser event size changed during bounded read');
  raw=bytes.subarray(0,offset).toString('utf8');
 }finally{await eventFile.close();}
 const event=JSON.parse(raw),eventSha=env.GITHUB_SHA;
 assert.equal(event?.repository?.full_name,'MeteoMartini/MID','Event repository must match the checkout context');
 assert.equal(event?.repository?.id,1305110795,'Event repository ID must match the checkout context');
 assert.match(eventSha??'',sha,'Native browser evidence requires an event SHA');
 if(env.GITHUB_EVENT_NAME==='pull_request'){
  const pr=event.pull_request,sourceHead=pr?.head?.sha;
  assert.ok(Number.isSafeInteger(event.number)&&event.number>0&&pr?.number===event.number,'Native browser evidence requires the matching PR number');
  assert.match(sourceHead??'',sha,'PR event must bind the source head');
  assert.match(pr?.base?.sha??'',sha,'PR event must bind the base head');
  for(const side of [pr.head,pr.base]){
   assert.equal(side.repo?.full_name,'MeteoMartini/MID','PR repository must match the native repository');
   assert.equal(side.repo?.id,1305110795,'PR repository ID must match the native repository');
  }
  assert.equal(env.GITHUB_REF,`refs/pull/${event.number}/merge`,'PR event and merge ref must agree');
  if(head===sourceHead){
   // Draft targeted QA checks out PR.head directly. Its distinct merge-event
   // SHA must come from the same event, never an arbitrary HEAD_SHA override.
   if(eventSha!==head)assert.equal(pr.merge_commit_sha,eventSha,'Direct PR checkout requires an event-bound merge SHA');
   return observed(sourceHead,eventSha,'github-pr-source-checkout','pull_request');
  }
  assert.equal(head,eventSha,'Synthetic PR checkout must equal the event SHA');
  // Raw headers retain both parents even with native fetch-depth:1.
  const parents=git('cat-file','-p',head).split('\n\n')[0].split('\n').filter(row=>row.startsWith('parent ')).map(row=>row.slice(7));
  assert.deepEqual(parents,[pr.base.sha,sourceHead],'Synthetic merge must bind exactly the event base and source head');
  return observed(sourceHead,eventSha,'github-pr-synthetic-merge','pull_request');
 }
 const revision=env.GITHUB_JOB==='revision_regressions'&&['schedule','workflow_dispatch'].includes(env.GITHUB_EVENT_NAME);
 const revisionObservation=()=>{
  // This read-only workflow resolves released Stable independently before
  // checkout. Preserve the triggering Main identity rather than relabelling it
  // or accepting arbitrary HEAD_SHA overrides. This is local consistency only;
  // signatures and independent consumers still decide evidence authority.
  assert.match(env.MID_EXPECTED_SOURCE_SHA??'',sha,'Revision requires the resolved source SHA');
  assert.equal(head,env.MID_EXPECTED_SOURCE_SHA,'Revision checkout must equal the resolved source SHA');
  assert.equal(env.MID_BROWSER_RUNTIME_PROFILE,'qualified-immutable-v1','Revision requires the qualified browser runtime');
  assert.match(env.GITHUB_RUN_ID??'',/^[1-9][0-9]*$/,'Revision requires a native run ID');
  assert.match(env.GITHUB_RUN_ATTEMPT??'',/^[1-9][0-9]*$/,'Revision requires a native attempt');
  assert.equal(env.GITHUB_WORKFLOW_REF,`MeteoMartini/MID/.github/workflows/mid-code-revision.yml@${env.GITHUB_REF}`,'Revision requires its exact native workflow ref');
  assert.equal(env.GITHUB_WORKFLOW_SHA,eventSha,'Revision workflow must equal its event commit');
  const result=observed(head,eventSha,'github-revision-stable-checkout',env.GITHUB_EVENT_NAME);
  result.provenance.revision={expectedSourceSha:head,runId:env.GITHUB_RUN_ID,runAttempt:env.GITHUB_RUN_ATTEMPT,job:env.GITHUB_JOB,workflowRef:env.GITHUB_WORKFLOW_REF,workflowSha:env.GITHUB_WORKFLOW_SHA};
  return result;
 };
 if(!revision)assert.equal(head,eventSha,'Non-PR browser checkout must equal the event commit');
 if(env.GITHUB_EVENT_NAME==='schedule'){
  assert.equal(env.GITHUB_REF,'refs/heads/main','Scheduled browser evidence requires the native main ref');
  assert.ok(typeof event.schedule==='string'&&event.schedule.trim().length>0&&Buffer.byteLength(event.schedule)<=256,'Scheduled browser evidence requires a nonempty bounded cron payload');
  if(revision)return revisionObservation();
  return observed(head,eventSha,'github-scheduled-checkout','schedule');
 }
 if(env.GITHUB_EVENT_NAME==='workflow_dispatch'){
  assert.match(env.GITHUB_REF??'',/^refs\/(?:heads|tags)\/.+/,'Dispatch requires its native Git ref');
  assert.ok(event.ref===env.GITHUB_REF||event.ref===env.GITHUB_REF.replace(/^refs\/(?:heads|tags)\//,''),'Dispatch payload and native ref must agree');
  if(revision){
   assert.ok(['ci','nightly','all'].includes(event.inputs?.task),'Revision requires a regression task');
   assert.deepEqual(Object.keys(event.inputs).sort(),['task'],'Revision inputs must not alias installer identities');
   return revisionObservation();
  }
  for(const key of ['expected_event_sha','expected_package_sha'])if(event.inputs?.[key])assert.equal(event.inputs[key],head,'Installer input must bind the checked-out event commit');
  return observed(head,eventSha,'github-dispatch-checkout','workflow_dispatch');
 }
 assert.equal(env.GITHUB_EVENT_NAME,'push','Unsupported native browser event');
 assert.equal(event.after,head,'Push event must bind the checked-out commit');
 assert.equal(event.ref,env.GITHUB_REF,'Push payload and native ref must agree');
 return observed(head,eventSha,'github-push-checkout','push');
}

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
 uvIndex:kind==='utci'?2:NaN,solarSine:kind==='utci'?.5:NaN,visibility:20000,cape:0,sunshineDuration:1200,isDay:true,
 weatherSourceId:'best_match',weatherSourceLabel:'Kontrollierte Modellreihe'};
});}
function quarterDataFor(kind){
 const hours=hoursFor('utci').map(hour=>kind==='provider-to-utci'?{...hour,wind:40,apparent:0,apparentKind:'provider-fallback'}:hour);
 const patches=kind==='utci-gap'?[{},{wind:null},{},{}]:kind==='provider-to-utci'?[{wind:40},{wind:10},{wind:10},{wind:10}]:[{wind:null},{},{},{}];
 const minutes=patches.map((patch,index)=>({time:new Date(now+(index+1)*900000).toISOString(),epoch:now+(index+1)*900000,timezone:'UTC',precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:2,...patch}));
 return{hours,minutes};
}
function Fixture(){const [mode,setMode]=useState('utci'),[quarter,setQuarter]=useState(null),data=quarter?quarterDataFor(quarter):null,hours=data?data.hours:hoursFor(mode),minutes=data?data.minutes:[];
 return <main className="app mode-standard density-compact with-section-navigation navigation-bottom-tabs" data-ui-density="compact" data-navigation-mode="bottom-tabs" data-qa-thermal-mode={mode} data-qa-quarter={quarter||undefined}>
 <nav aria-label="Prüfszenarien">{['utci','provider','missing','unknown','mixed','missing-air','missing-wind'].map(value=><button type="button" key={value} id={'qa-'+value} onClick={()=>setMode(value)}>{value}</button>)}</nav>
 <ForecastCockpit mode="cockpit-tabs" hours={hours} minutes15={minutes} days={[]} ensemble={[]} scenarios={[]} climate={[]}
 timezone="UTC" unit="kn" selectedDate="2026-07-12" onSelectedDate={noop} availability={{shortTerm:true,sevenDay:false,fourteenDay:false}}
 sourceLabel="Kontrollierte Modellreihe" updatedLabel="12:00 UTC" ensembleLoading={false} location={place} locationName={place.name}
 showDwdPrecipitationTypeRadar={false} advancedMode={false} confidenceDisplayMode="text" navigationHorizon="short-term"/>
 <div id="qa-shortterm"><ShortTermForecast minutes15={minutes} hours={hours} timezone="UTC" unit="kn" location={place} showDwdPrecipitationTypeRadar={false}/></div>
 {new URLSearchParams(location.search).has('quarters')?<nav aria-label="Zusätzliche Viertelstundenprüfung">{['utci-gap','provider-to-utci','missing-to-utci'].map(value=><button type="button" key={value} id={'qa-quarter-'+value} onClick={()=>setQuarter(value)}>{value}</button>)}</nav>:null}
 </main>;
}
createRoot(document.getElementById('root')).render(<Fixture/>);
`;
export async function verifyShortTermUtciBrowser(){
const identity=await readShortTermBrowserIdentity();
const root=fileURLToPath(new URL('../',import.meta.url));
const {createServer}=await import('vite'),{transform}=await import('esbuild');
// Match the existing bounded bootstrap; Playwright is not a project lockfile dependency.
const require=createRequire(import.meta.url),cli=await realpath(process.env.MID_PLAYWRIGHT_CLI||execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{cwd:root,encoding:'utf8',timeout:90000,stdio:['ignore','pipe','inherit']}).trim());
assert.equal(require(join(dirname(cli),'package.json')).version,'1.56.1','Pinned browser runner required');
const pw=require(join(dirname(cli),'index.js'));
const executablePath=midCssQaBrowserExecutable();
if(process.env.GITHUB_ACTIONS==='true'&&!executablePath)execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const artifacts=fileURLToPath(new URL('../artifacts/shortterm-utci-browser/',import.meta.url));await mkdir(artifacts,{recursive:true});
const compiled=(await transform(fixture,{loader:'tsx',jsx:'automatic',format:'esm',target:'es2022'})).code;
const server=await createServer({root,server:{host:'127.0.0.1',port:0,watch:null},plugins:[{
 name:'shortterm-utci-fixture',enforce:'pre',
 resolveId(id){if(id==='/__shortterm-utci-qa.tsx')return '\0shortterm-utci-qa.tsx';},
 load(id){if(id==='\0shortterm-utci-qa.tsx')return compiled;},
 configureServer(vite){vite.middlewares.use('/__shortterm-utci-test',async(req,res)=>{res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/__shortterm-utci-test','<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/__shortterm-utci-qa.tsx"></script></body></html>'));});}
}]});
let browser;const failures=[];
try{
 await server.listen();
 browser=await pw.chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']});
 const base=`http://127.0.0.1:${server.httpServer.address().port}`,results=[],quarterResults=[];
 console.log('ShortTerm UTCI Chromium',browser.version(),executablePath||'Playwright bundled');
 for(const width of [320,390,412,844,1024,1440])for(const theme of ['light','dark'])for(const design of ['next','classic']){
  const context=await browser.newContext({viewport:{width,height:width===844?390:920},hasTouch:true,colorScheme:theme}),page=await context.newPage(),errors=[],externalDataRequests=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  await page.route('**/*',route=>{
   const request=route.request(),url=request.url();let local=false;
   try{const parsed=new URL(url);local=parsed.protocol==='data:'||(parsed.protocol==='http:'&&parsed.origin===base&&!parsed.username&&!parsed.password);}catch{}
   if(local)return route.continue();
   externalDataRequests.push({url,resourceType:request.resourceType()});return route.abort();
  });
  await page.goto(`${base}/__shortterm-utci-test?design=${design}${width===390&&theme==='dark'&&design==='next'?'&quarters=1':''}`);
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
   else{assert.equal(caption,'Gefühlt');if(mode==='provider')assert.equal(value,'0°');if(mode.startsWith('missing'))assert.equal(value,'–');if(mode==='unknown')assert.equal(value,'18°');}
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
   // Every lane answers the tap, thermal sensation and hazards included, at the tapped hour.
   const pills=await profile.locator('.selected-time-value-pill').evaluateAll(nodes=>nodes.map(node=>({lane:[...node.classList].at(-1),text:node.textContent.trim()})));
   assert.deepEqual(pills.map(pill=>pill.lane).filter(lane=>['temperature','thermal-feel','precipitation','wind','impact'].includes(lane)),['temperature','thermal-feel','precipitation','wind','impact']);
   const thermalPill=pills.find(pill=>pill.lane==='thermal-feel').text;
   assert.match(thermalPill,mode==='utci'||mode==='mixed'?/belastung/i:/UTCI nicht verfügbar/,`${mode}: thermal sensation value`);
   const lineX=await profile.locator('.selected-time-line').evaluate(node=>node.getBoundingClientRect().x);
   assert.ok(Math.abs(lineX-touchPoint.x)<=timeCellBox.width,'The value labels stand at the tapped hour');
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
   if(mode==='missing-air'){
    assert.equal(await profile.locator('circle.temperature-point.active').count(),0);assert.equal(await profile.locator('path[data-parameter-line="temperature"]').getAttribute('d'),'');
    const temperatures=(await short.locator('.short-term-temperature').allTextContents()).map(value=>value.trim());
    assert.ok(temperatures.length>0,'Missing-air fixture must render ShortTerm temperature cells');
    assert.deepEqual(temperatures,temperatures.map(()=> '–'),'Every missing ShortTerm air temperature must be exactly an en dash');
   }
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
  // Three extra states on one existing mobile profile; the original 24/168
  // matrix, all original assertions and the same seven artifacts remain intact.
  if(width===390&&theme==='dark'&&design==='next')for(const [kind,commands,indices,neutral]of [
   ['utci-gap',['M','M','L'],[0,2,3],[1]],
   ['provider-to-utci',['M','M','L','L'],[0,1,2,3],[0]],
   ['missing-to-utci',['M','L','L'],[1,2,3],[0]]
  ]){
   await page.keyboard.press('Escape');
   await page.locator('#qa-quarter-'+kind).click();await page.locator(`main[data-qa-quarter="${kind}"]`).waitFor();
   const actual=await profile.locator('svg.cockpit-meteogram-pro__svg').evaluate(svg=>{
    const axis=svg.querySelector('.profile-time-axis');
    return{left:Number(axis.getAttribute('x1')),right:Number(axis.getAttribute('x2')),label:svg.getAttribute('aria-label'),
     path:svg.querySelector('path.apparent-line').getAttribute('d'),
     bands:[...svg.querySelectorAll('.thermal-feel-band')].map(band=>({x:Number(band.getAttribute('x')),width:Number(band.getAttribute('width')),fill:band.style.fill,title:band.querySelector('title').textContent}))};
   });
   const x=index=>actual.left+(actual.right-actual.left)*index/96;
   const points=[...actual.path.matchAll(/\b([ML]) (-?[\d.]+) (-?[\d.]+)/g)].map(match=>({command:match[1],x:Number(match[2]),y:Number(match[3])}));
   const firstHour=points.filter(point=>point.x<x(4)-.005);
   assert.deepEqual(firstHour.map(point=>point.command),commands,'The real mobile SVG keeps each intra-hour method/gap boundary');
   assert.deepEqual(firstHour.map(point=>point.x),indices.map(index=>Number(x(index).toFixed(2))),'Available quarter values keep their original time positions');
   assert.ok(points.every(point=>Number.isFinite(point.x)&&Number.isFinite(point.y)),'Quarter curve geometry is finite');
   assert.ok(actual.bands.length>=4,'All four first-hour thermal intervals must render');
   for(let index=0;index<4;index++){
    const band=actual.bands[index];
    assert.ok(Math.abs(band.x-x(index))<1e-7,'Native band starts exactly at its quarter boundary');
    assert.ok(Math.abs(band.width-(x(index+1)-x(index)))<1e-7,'Native band ends at its own quarter boundary');
    assert.ok(band.title.startsWith(['12:00–12:15: ','12:15–12:30: ','12:30–12:45: ','12:45–13:00: '][index]),'Band title states its actual interval');
    if(neutral.includes(index))assert.equal(band.fill,'var(--muted)','A missing/provider interval has no UTCI category color');
    else assert.match(band.title,/UTCI [−\d-]/,'An independently valid later quarter retains UTCI');
   }
   if(kind==='provider-to-utci')assert.match(actual.bands[0].title,/Gefühlt 0\s*°C/,'The original provider zero survives beside later UTCI');
   else assert.match(actual.bands[neutral[0]].title,/Gefühlt –/,'The missing quarter is not filled from another interval');
   assert.match(actual.label,/mit Temperatur, Gefühlt, thermischer Belastung/,'The legend includes every native method and missing interval');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'The additional native-quarter fixture stays within the mobile viewport');
   quarterResults.push({width,theme,design,kind,firstHour,bands:actual.bands.slice(0,4)});
  }
  assert.deepEqual(errors,[],'No browser runtime errors');assert.deepEqual(externalDataRequests,[],'Controlled component QA makes no remote data requests');
  results.push({width,height:width===844?390:920,theme,design,scenarios:scenarioResults});
  console.log(`ShortTerm UTCI profile ${results.length}: ${width}px ${theme} ${design} passed`);await context.close();
 }
 assert.equal(results.length,24);assert.equal(results.reduce((sum,result)=>sum+result.scenarios.length,0),168);
 assert.equal(quarterResults.length,3,'The three additional real-quarter browser states must all execute');
 assert.deepEqual(await readShortTermBrowserIdentity(),identity,'Browser checkout/event identity must remain unchanged throughout the real run');
 await writeFile(join(artifacts,'results.json'),JSON.stringify({schema:'mid.shortterm-utci-browser-results.v1',...identity,browserVersion:browser.version(),executablePath,scope:qaScope,profiles:results.length,scenarios:168,results,additionalQuarterScenarios:quarterResults.length,quarterResults},null,2));
 console.log('24 responsive profiles / 168 provenance states passed; real consumers, exact rendered-time-cell touches, SVG gaps and double-font reflow.');
 console.log('Three additional intra-hour provenance/gap states passed on the existing 390px dark next profile.');
 console.log('Scope: meteorological component/overlay/reflow QA. General first-tap/accessibility acceptance is not claimed; Design #1150 button-center overlap remains OPEN.');
}catch(error){failures.push(error);}
finally{
 try{await browser?.close();}catch(error){failures.push(error);}
 try{await server.close();}catch(error){failures.push(error);}
}
if(failures.length===1)throw failures[0];
if(failures.length>1)throw new AggregateError(failures,'ShortTerm browser verification and cleanup failed');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await verifyShortTermUtciBrowser();
