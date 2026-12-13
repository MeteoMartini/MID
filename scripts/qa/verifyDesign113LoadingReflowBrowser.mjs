/**
 * MID Design113: opt-in real React loading-state reflow and 24h keyboard QA.
 * No source checkout mutation, no real weather API, no official warning claim.
 * Run on exact tested source SHA: node scripts/qa/verifyDesign113LoadingReflowBrowser.mjs
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {createServer} from 'vite';

// Serve the actual component from an in-memory Vite entry; no hook/source extraction,
// runtime mocks, production checkout writes or live weather requests are required.
const profilePath='/__mid-design113-profile-qa.html',profileEntry='/__mid-design113-profile-qa.js';
const profileFixture=`
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import ForecastCockpit from '/src/ForecastCockpit.tsx';
import '/src/midPresentation.css';
const params=new URLSearchParams(location.search),variant=params.get('variant')||'full';
document.documentElement.dataset.theme=params.get('theme')==='dark'?'dark':'light';
document.documentElement.dataset.midDesign='next';
const start=Math.floor(Date.now()/3600000)*3600000-3600000;
const hours=Array.from({length:variant==='empty'?0:30},(_,index)=>{
 const epoch=start+index*3600000;
 return {time:new Date(epoch).toISOString(),epoch,timezone:'Europe/Berlin',temperature:8+index/5,apparent:7+index/5,
 humidity:70,dewPoint:3,pressure:1012,precipitation:0,precipitationAvailable:true,rain:0,showers:0,snowfall:0,
 probability:variant==='missing-probability'?NaN:5,probabilityAvailable:variant!=='missing-probability',code:2,wind:8,gust:12,direction:220,cloud:35,lowCloud:20,midCloud:15,highCloud:10,
 uvIndex:1,visibility:18000,cape:0,isDay:true,sunshineDuration:1800};
});
function Fixture(){const [selectedDate,setSelectedDate]=useState('2026-12-12');return React.createElement(ForecastCockpit,{
 mode:'cockpit-tabs',hours,minutes15:[],days:[],ensemble:[],scenarios:[],climate:[],timezone:'Europe/Berlin',unit:'kn',
 selectedDate,onSelectedDate:setSelectedDate,availability:{shortTerm:true,sevenDay:false,fourteenDay:false},
 sourceLabel:'Synthetische Tastatur-QA, keine Wettervorhersage',updatedLabel:'Fixierter Testzeitpunkt',ensembleLoading:false,
 location:{id:0,name:'Tastatur-QA',latitude:50.74,longitude:7.10,elevation:60},showDwdPrecipitationTypeRadar:false,
 advancedMode:false,confidenceDisplayMode:'signal',navigationHorizon:'short-term',workspaceMode:true
});}
createRoot(document.getElementById('root')).render(React.createElement(Fixture));
`;
const sourcePaths=['src/ForecastCockpit.tsx','src/midPresentation.css','src/midDesignWeToday.css','scripts/qa/verifyDesign113LoadingReflowBrowser.mjs'];
const sourceHashes=()=>Object.fromEntries(sourcePaths.map(path=>[path,createHash('sha256').update(readFileSync(path)).digest('hex')]));
const profilePlugin={name:'mid-design113-profile-qa',resolveId(id){if(id===profileEntry)return id},load(id){if(id===profileEntry)return profileFixture},configureServer(server){
 server.middlewares.use(async(req,res,next)=>{
  if(req.url?.split('?')[0]!==profilePath)return next();
  try{
   const html=await server.transformIndexHtml(profilePath,'<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>MID 24h keyboard QA</title></head><body><main id="root" class="app"></main><script type="module" src="'+profileEntry+'"></script></body></html>');
   res.setHeader('Content-Type','text/html');res.end(html);
  }catch(error){next(error)}
 });
}};

async function verifyProfileKeyboard(page){
 const track=page.locator('[data-mid-profile-track="shared-24h"]'),buttons=track.locator('button[data-mid-profile-hour]');
 await buttons.first().waitFor({state:'visible'});
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-mid-profile-track="shared-24h"]')).position==='relative');
 const ids=await buttons.evaluateAll(nodes=>nodes.map(node=>node.dataset.midProfileHour)),last=ids.length-1,middle=Math.floor(last/2);
 assert.ok(ids.length>=3,'Fixture must expose real first/interior/last hourly targets');
 assert.equal(new Set(ids).size,ids.length,'Hourly identities must be unique');
 assert.equal(await track.getAttribute('aria-keyshortcuts'),'ArrowLeft ArrowRight Home End');
 const check=async(index,container=false)=>{
  await page.waitForFunction(({id,container})=>{
   const track=document.querySelector('[data-mid-profile-track="shared-24h"]'),selected=track?.querySelector('button.active[data-mid-profile-hour]');
   return selected?.dataset.midProfileHour===id&&(container?document.activeElement===track:document.activeElement===selected);
  },{id:ids[index],container});
 };
 let nativeKeyActions=0,guardEvents=0;
 const press=async(key)=>{await page.keyboard.press(key);nativeKeyActions++};
 await buttons.nth(middle).focus();await press('End');await check(last);
 await press('Home');await check(0);
 await press('ArrowRight');await check(1);
 await press('ArrowLeft');await check(0);
 await press('ArrowLeft');await check(0);
 await press('End');await check(last);
 await press('ArrowRight');await check(last);
 // Tab/focus alone may not select a point: an endpoint key must reconcile both.
 await buttons.nth(middle).focus();await press('Enter');await check(middle);
 await buttons.first().focus();await press('Home');await check(0);
 await buttons.nth(middle).focus();await press('Enter');await check(middle);
 await buttons.last().focus();await press('End');await check(last);
 await track.focus();await press('Home');await check(0,true);
 await press('End');await check(last,true);
 await press('ArrowLeft');await check(last-1,true);
 await press('ArrowRight');await check(last,true);
 for(const container of [false,true]){
  await buttons.nth(middle).focus();await press('Enter');await check(middle);
  if(container)await track.focus();
  for(const key of ['Home','End']){
   for(const modifier of ['Alt','Control','Meta','Shift']){await press(modifier+'+'+key);await check(middle,container)}
   for(const kind of ['composing','prevented']){
    const result=await page.evaluate(({key,kind})=>{
     const event=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,isComposing:kind==='composing'});
     if(kind==='prevented')event.preventDefault();
     document.activeElement.dispatchEvent(event);return event.defaultPrevented;
    },{key,kind});
    assert.equal(result,kind==='prevented','IME guard must leave the native event unhandled');
    guardEvents++;await check(middle,container);
   }
  }
 }
 const foreign=page.getByRole('button',{name:'Legende ausblenden',exact:true});
 await foreign.focus();await press('Home');await press('End');
 assert.equal(await foreign.evaluate(node=>document.activeElement===node),true,'Unrelated control lost focus');
 assert.equal(await track.locator('button.active[data-mid-profile-hour]').getAttribute('data-mid-profile-hour'),ids[middle],'Unrelated control changed the selected hour');
 assert.deepEqual(await buttons.evaluateAll(nodes=>nodes.map(node=>node.dataset.midProfileHour)),ids,'Keyboard navigation changed the timeline/data');
 await buttons.nth(middle).focus();await press('End');await check(last);
 return {points:ids.length,first:ids[0],last:ids[last],nativeKeyActions,syntheticGuardEvents:guardEvents,productionCss:true,focusAndSelectionAligned:true};
}

const cli=realpathSync(process.env.MID_PLAYWRIGHT_CLI||execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8',timeout:120000}).trim());
const {chromium}=createRequire(import.meta.url)(join(dirname(dirname(cli)),'playwright'));
if(process.env.GITHUB_ACTIONS==='true')execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const dir=process.env.MID_DESIGN113_QA_DIR||'artifacts/design113-loading-reflow';
mkdirSync(dir,{recursive:true});
const evidence={schema:'mid.design113.loading-reflow.browser.v1',commit:process.env.GITHUB_SHA||null,kind:'Actual MID React loading/profile components. Synthetic status/weather inputs; isolated loading fixture styles and production forecast CSS. NOT full-app, live-weather, native or iOS QA.',sourceHashes:sourceHashes(),fixtureSha256:createHash('sha256').update(profileFixture).digest('hex'),ready:false,cases:[],profileCases:[],emptyProfileCases:[],errors:[]};
evidence.runtimeVersions={playwright:JSON.parse(readFileSync(join(dirname(cli),'package.json'),'utf8')).version,react:JSON.parse(readFileSync('node_modules/react/package.json','utf8')).version,reactDom:JSON.parse(readFileSync('node_modules/react-dom/package.json','utf8')).version};
let server,browser;
try{
 server=await createServer({plugins:[profilePlugin],cacheDir:'node_modules/.vite-mid-design113-qa',server:{host:'127.0.0.1',port:0,watch:null,hmr:false}});
 await server.listen();
 const base='http://127.0.0.1:'+server.httpServer.address().port;
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.MID_BROWSER_EXECUTABLE?{executablePath:process.env.MID_BROWSER_EXECUTABLE}:{})});
 evidence.browserVersion=browser.version();
 const matrix=[];
 for(const [width,height] of [[320,680],[360,740],[390,844],[430,920],[834,1112],[1024,768],[1440,900]])for(const theme of ['light','dark'])for(const scale of [1,2])matrix.push({width,height,theme,scale});
 for(let offset=0;offset<matrix.length;offset+=2){
 const results=await Promise.allSettled(matrix.slice(offset,offset+2).map(async({width,height,theme,scale})=>{
  const context=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',hasTouch:width<=834,deviceScaleFactor:1});
  try{
   const page=await context.newPage(),errors=[];
   await page.clock.setFixedTime(new Date('2026-12-12T10:20:00Z'));
   page.on('pageerror',error=>errors.push(error.message));
   page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
   await page.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
   await page.goto(base+'/tests/visual/design113-loading-reflow-qa.html?theme='+theme,{waitUntil:'domcontentloaded'});
   await page.addStyleTag({content:'html{font-size:'+16*scale+'px!important}'});
   await page.locator('.qa-panel .module-loading-state').first().waitFor({state:'visible'});
   const geometry=await page.evaluate(()=>{
    const panels=[...document.querySelectorAll('.qa-panel')];
    return {
     viewportOverflow:document.documentElement.scrollWidth>innerWidth+1||document.body.scrollWidth>innerWidth+1,
     panels:panels.map(panel=>{
      const status=panel.querySelector('.module-loading-state'),label=status?.querySelector('span'),decoration=status?.querySelector('[aria-hidden="true"]');
      if(!(status instanceof HTMLElement)||!(label instanceof HTMLElement)||!(decoration instanceof HTMLElement))throw Error('Real component DOM/accessible decoration missing');
      const statusStyle=getComputedStyle(status);
      return {kind:panel.getAttribute('data-kind'),overflow:panel.scrollWidth>panel.clientWidth+1||status.scrollWidth>status.clientWidth+1||label.scrollWidth>label.clientWidth+1,
       wrap:getComputedStyle(label).overflowWrap,fontPx:parseFloat(getComputedStyle(label).fontSize),live:status.getAttribute('aria-live'),role:status.getAttribute('role'),
       gridDisplay:statusStyle.display,gridColumns:statusStyle.gridTemplateColumns,hasText:label.textContent?.includes('NiederkasselUndSeineUntrennbarenKartennamen'),visible:label.getBoundingClientRect().width>0,
       decorationHidden:decoration.getAttribute('aria-hidden')==='true',noFalseData:!status.textContent?.includes('°C')&&!status.textContent?.includes('mm/h')};
     })
    };
   });
   assert.equal(geometry.viewportOverflow,false,'Viewport overflow '+width+'px '+theme+' scale '+scale);
   assert.equal(geometry.panels.length,2,'Both map and chart shared skeletons must be rendered');
   assert.deepEqual(geometry.panels.map(row=>row.kind),['map','chart']);
   for(const item of geometry.panels){
    assert.equal(item.overflow,false,'Clipped long label '+item.kind+' at '+width+'px '+theme+' scale '+scale);
    assert.equal(item.wrap,'anywhere','Missing emergency text wrap');
    assert.equal(item.role,'status');
    assert.equal(item.live,'polite');
    assert.equal(item.hasText,true,'Unbroken status label was truncated');
    assert.equal(item.visible,true,'Status label invisible');
    assert.equal(item.decorationHidden,true,'Decorative skeleton exposed to assistive technologies');
    assert.equal(item.noFalseData,true,'Synthetic weather value leaked into loading state');
    assert.ok(item.fontPx>=16*scale,'Text scale not inherited');
    assert.equal(item.gridDisplay,'grid','Shared loading status must retain CSS grid');
    const trackWidths=item.gridColumns.trim().split(/\s+/).filter(value=>/^\d+(?:\.\d+)?px$/.test(value)).map(Number.parseFloat);
    assert.ok(item.gridColumns!=='none'&&trackWidths.length>0&&trackWidths.some(value=>Number.isFinite(value)&&value>0),'Missing positive computed grid track');
   }
   assert.deepEqual(errors,[],'Runtime errors');
   evidence.cases.push({width,height,theme,scale,renderedKinds:geometry.panels.map(row=>row.kind),overflow:false,labelsComplete:true});
   let fullCount=0;
   for(const variant of ['full','missing-probability','empty']){
    await page.goto(base+profilePath+'?theme='+theme+'&variant='+variant,{waitUntil:'domcontentloaded'});
    await page.addStyleTag({content:'html{font-size:'+16*scale+'px!important}'});
    if(variant==='empty'){
     await page.locator('.cockpit-empty').waitFor({state:'visible'});
     assert.equal(await page.locator('[data-mid-profile-track="shared-24h"]').count(),0,'Empty inputs must not invent an hourly timeline');
     assert.match(await page.locator('.cockpit-empty').innerText(),/Kurzfristdaten werden geladen/);
     evidence.emptyProfileCases.push({width,height,theme,scale,noInventedHours:true});
    }else{
     const result=await verifyProfileKeyboard(page);
     if(variant==='full'){fullCount=result.points;assert.ok(fullCount>=20,'Full fixture was not rendered')}
     else{assert.equal(result.points,fullCount,'Unavailable probability must not remove real hourly targets');assert.equal(await page.locator('.mid-we-selected-metrics > div').filter({has:page.locator('dt',{hasText:'Wahrscheinlichkeit'})}).locator('dd').innerText(),'Wahrscheinlichkeit nicht verfügbar','Missing PoP must not be shown as zero')}
     const row={width,height,theme,scale,variant,...result};
     if((width===320&&scale===2||width===1440&&scale===1)&&variant==='missing-probability'){
      row.screenshot='profile-'+width+'-'+theme+'-'+scale+'.png';
      await page.locator('.cockpit-weather-profile').screenshot({path:join(dir,row.screenshot)});
     }
     evidence.profileCases.push(row);
    }
    assert.deepEqual(errors,[],'Runtime errors in real profile '+variant);
   }
  }finally{await context.close()}
 }));
 for(const result of results)if(result.status==='rejected')throw result.reason;
 console.log('MID Design113 browser contexts passed: '+Math.min(offset+2,matrix.length)+'/'+matrix.length);
 }
 assert.equal(evidence.cases.length,28,'Incomplete browser matrix');
 assert.equal(evidence.profileCases.length,56,'Incomplete profile keyboard matrix');
 assert.equal(evidence.emptyProfileCases.length,28,'Incomplete no-data matrix');
 assert.deepEqual(sourceHashes(),evidence.sourceHashes,'Tested production sources changed during QA');
 evidence.ready=true;
 console.log('MID Design113: 28 contexts / 56 loading states / 56 real-profile keyboard states / 28 empty profiles passed');
}catch(error){evidence.errors.push(error instanceof Error?error.stack:String(error));throw error}
finally{
 writeFileSync(join(dir,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
 await browser?.close();
 await server?.close();
}
