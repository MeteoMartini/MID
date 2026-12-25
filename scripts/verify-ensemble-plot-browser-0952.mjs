/** MID #952: genuine React/Recharts browser geometry. No mock SVG or official forecast.
 * Run explicitly on a locally checked-out QA HEAD: node scripts/verify-ensemble-plot-browser-0952.mjs
 * This pilot does NOT satisfy Safari/iOS/VoiceOver, source gate, installer or Stable promotion. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {readFileSync,realpathSync,mkdirSync,writeFileSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {midCssQaBrowserExecutable} from './lib/cssQaBrowserExecutable.mjs';
import {verifyEnsembleDetailInteraction} from './lib/ensemble-detail-browser-qa.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const pkg=JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
const checkedOutHead=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
assert.match(checkedOutHead,/^[0-9a-f]{40}$/,'A real checked-out SHA is required for browser evidence');
const githubEvent=()=>{
 if(process.env.GITHUB_ACTIONS!=='true')return null;
 assert.ok(process.env.GITHUB_EVENT_PATH,'GitHub Actions browser QA requires its authentic event payload');
 let event;
 try{event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'))}
 catch{throw new Error('Cannot verify GitHub Actions event provenance for browser QA')}
 const head=event?.pull_request?.head?.sha||event?.workflow_run?.head_sha||process.env.GITHUB_SHA;
 assert.match(String(head||''),/^[0-9a-f]{40}$/,'GitHub Actions browser QA requires an event-bound source SHA');
 return{event,head};
};
const eventContext=githubEvent(),expectedHead=process.env.HEAD_SHA||eventContext?.head;
if(expectedHead){
 assert.match(expectedHead,/^[0-9a-f]{40}$/,'Browser QA requires a valid authorized source SHA');
 if(checkedOutHead!==expectedHead){
  // pull_request CI uses refs/pull/N/merge, not necessarily the source HEAD.
  // Raw Git commit parent lines remain readable with checkout fetch-depth: 1.
  assert.equal(process.env.GITHUB_EVENT_NAME,'pull_request','Only authentic PR synthetic merges may differ from the source SHA');
  assert.equal(process.env.GITHUB_SHA,checkedOutHead,'Checkout must equal the GitHub event merge SHA');
  const event=eventContext?.event,pr=event?.pull_request;
  assert.equal(pr?.head?.sha,expectedHead,'PR event must bind the source SHA');
  assert.match(String(pr?.base?.sha||''),/^[0-9a-f]{40}$/,'PR event must bind the base SHA');
  assert.equal(process.env.GITHUB_REF,`refs/pull/${event?.number}/merge`,'Checkout must be the matching PR merge ref');
  const raw=execFileSync('git',['cat-file','-p',checkedOutHead],{cwd:root,encoding:'utf8'});
  const parents=raw.split('\n').filter(row=>row.startsWith('parent ')).map(row=>row.slice(7));
  assert.deepEqual(parents,[pr.base.sha,expectedHead],'Synthetic merge must have exactly the expected base and PR-head parents');
 }
}
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(import.meta.url)(join(dirname(dirname(cli)),'playwright'));
const browserExecutable=process.env.MID_BROWSER_EXECUTABLE||midCssQaBrowserExecutable();
if(process.env.GITHUB_ACTIONS==='true'&&!browserExecutable)execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const evidenceDir=resolve(root,process.env.MID_ENSEMBLE_BROWSER_QA_DIR||'artifacts/ensemble-952-browser-qa');
mkdirSync(evidenceDir,{recursive:true});
const report={schema:'mid.ensemble-952.real-render-geometry.v1',version:pkg.version,head:checkedOutHead,sourceHead:expectedHead||checkedOutHead,eventSha:process.env.GITHUB_SHA||null,
fixture:'14 fully synthetic deterministic dates; original EnsemblePanel/Recharts module; no real forecast',
browser:null,cases:[],errors:[],passed:false};
const server=await createServer({root,server:{host:'127.0.0.1',port:0,hmr:false,watch:null},cacheDir:'node_modules/.vite-ensemble-952-qa'});
let browser;
const viewports=[[320,568],[390,844],[430,932],[834,1112],[1024,768],[1440,900],[1920,1080]];
try{
 await server.listen();
 const origin='http://127.0.0.1:'+server.httpServer.address().port;
 browser=await chromium.launch({headless:true,...(browserExecutable?{executablePath:browserExecutable}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
 report.browser=browser.version();
 for(const [width,height] of viewports)for(const theme of ['light','dark'])for(const fontScale of [1,...([390,1024].includes(width)?[2]:[])]){
  const context=await browser.newContext({viewport:{width,height},colorScheme:theme,deviceScaleFactor:1,hasTouch:width<=834,reducedMotion:'reduce'}),page=await context.newPage(),errors=[],externalRequests=[];let measured=null;
  try{
   page.on('pageerror',error=>errors.push(error.message));
   page.on('console',message=>{if(message.type()==='error')errors.push('console: '+message.text())});
   await page.route('**/*',route=>{
    const url=route.request().url();
    if(url.startsWith(origin+'/'))return route.continue();
    externalRequests.push(url.split('?')[0]);return route.abort();
   });
   await page.addInitScript(({scale,theme})=>{
    const epoch=Date.UTC(2026,10,20,12),OriginalDate=Date;
    class FrozenDate extends OriginalDate{
     constructor(...args){if(args.length===0)super(epoch);else if(args.length===1)super(args[0]);else super(...args);}
     static now(){return epoch}
    }
    window.Date=FrozenDate;
    localStorage.setItem('theme',theme);
    const applyFont=()=>{if(document.documentElement)document.documentElement.style.fontSize=(scale*100)+'%';};
    if(document.documentElement)applyFont();else document.addEventListener('DOMContentLoaded',applyFont,{once:true});
   },{scale:fontScale,theme});
   await page.goto(origin+'/tests/visual/ensemble-geometry-qa.html?theme='+theme,{waitUntil:'domcontentloaded'});
   const canvas=page.locator('.ensemble-temperature-canvas');
   await canvas.locator('svg.recharts-surface').waitFor({timeout:25000});
   await canvas.locator('svg.ensemble-temperature-weather-overlay.weather .ensemble-sky-strip-outline').waitFor({timeout:25000});
   await page.waitForFunction(()=>document.querySelectorAll('.ensemble-temperature-canvas .ensemble-temperature-value circle').length===28&&document.querySelectorAll('.ensemble-temperature-canvas .ensemble-temperature-value text').length>=4,null,{timeout:12000});
   const measure=measured=await canvas.evaluate(host=>{
    const finite=value=>Number.isFinite(value);
    const pickRect=node=>({x:Number(node.getAttribute('x')),y:Number(node.getAttribute('y')),width:Number(node.getAttribute('width')),height:Number(node.getAttribute('height'))});
    const surface=host.querySelector('svg.recharts-surface');
    if(!surface)throw Error('Missing actual Recharts SVG chart');
    // Recharts 3 need not emit a full plot clipPath when neither Area nor Line
    // needs clipping. Read the *actual rendered axis lines*, not theoretical margins.
    const xAxisLine=surface.querySelector('.recharts-xAxis .recharts-cartesian-axis-line');
    const yAxisLine=surface.querySelector('.recharts-yAxis .recharts-cartesian-axis-line');
    const surfaceRect=surface.getBoundingClientRect(),xRect=xAxisLine?.getBoundingClientRect(),yRect=yAxisLine?.getBoundingClientRect();
    const axes=xRect&&yRect?{x:xRect.left-surfaceRect.left,y:yRect.top-surfaceRect.top,width:xRect.width,height:yRect.height}:null;
    const clipRects=[...surface.querySelectorAll('clipPath rect')].map(pickRect).filter(r=>Object.values(r).every(finite)&&r.width>100&&r.height>50);
    const mainPlot=axes&&axes.width>100&&axes.height>50?axes:clipRects.sort((a,b)=>b.width*b.height-a.width*a.height)[0];
    if(!mainPlot||!Object.values(mainPlot).every(finite))
     throw Error('Actual Recharts plot axes/clip unavailable: '+JSON.stringify({xAxisLine:xAxisLine?.outerHTML.slice(0,230),yAxisLine:yAxisLine?.outerHTML.slice(0,230),rawClipRects:[...surface.querySelectorAll('clipPath rect')].slice(0,3).map(n=>n.outerHTML.slice(0,200)),xAxisCount:surface.querySelectorAll('.recharts-xAxis').length,yAxisCount:surface.querySelectorAll('.recharts-yAxis').length}));
    const band=host.querySelector('svg.ensemble-temperature-weather-overlay.weather .ensemble-sky-strip-outline');
    if(!band)throw Error('Missing original MID weatherband SVG');
    // Compare the actual browser-rendered SVG bounds in one coordinate system.
    // The attribute-only y was local to the SVG; hazards were screen-relative
    // to Recharts, producing false overlap assertions on some viewports.
    const weatherRect=band.getBoundingClientRect();
    const weather={x:weatherRect.left-surfaceRect.left,y:weatherRect.top-surfaceRect.top,
     width:weatherRect.width,height:weatherRect.height};
    const allLabels=[...host.querySelectorAll('.ensemble-temperature-value text')];
    const hazardMarkers=[...host.querySelectorAll('svg.ensemble-temperature-weather-overlay.hazards .ensemble-hazard-marker circle')].map(circle=>{const rect=circle.getBoundingClientRect(),origin=surface.getBoundingClientRect();return{x:rect.left-origin.left,y:rect.top-origin.top,width:rect.width,height:rect.height}});
    // Screen-space bounds include Recharts <g> transforms. getBBox() alone is local to
    // the nearest SVG coordinate system and would falsely validate/deny moved ticks.
    const svgTop=surface.getBoundingClientRect().top,svgLeft=surface.getBoundingClientRect().left;
    const labels=allLabels.map(text=>{const rect=text.getBoundingClientRect();return{x:rect.x,y:rect.top-svgTop,width:rect.width,height:rect.height,value:text.textContent}});
    const markerCount=host.querySelectorAll('.ensemble-temperature-value circle').length;
    const xAxisText=[...host.querySelectorAll('text.ensemble-date-axis-tick,.ensemble-day-tick text.day')].map(text=>{const rect=text.getBoundingClientRect();return {x:rect.left-svgLeft,y:rect.top-svgTop,width:rect.width,height:rect.height,text:text.textContent}});
    const xAxisMarks=host.querySelectorAll('.recharts-xAxis .recharts-cartesian-axis-tick-line').length;
    const lines=host.querySelectorAll('svg.recharts-surface .recharts-line .recharts-curve').length;
    const size=host.getBoundingClientRect();
    return{plot:mainPlot,weather,hazardMarkers,labels,markerCount,xAxisText,xAxisMarks,lines,width:size.width,height:size.height,
     pageOverflow:document.documentElement.scrollWidth>innerWidth+2,
     theme:document.documentElement.dataset.theme,
     axisDebug:xAxisText.length?undefined:{axisNode:host.querySelector('.recharts-xAxis')?.outerHTML.slice(0,1400),allDateClass:host.querySelectorAll('.ensemble-date-axis-tick').length,surfaceTextCount:host.querySelectorAll('svg.recharts-surface text').length}};
   });
   assert.ok(measure.plot.y>=0&&measure.plot.height>60,'No valid real chart plot rectangle');
   const bottom=measure.plot.y+measure.plot.height;
   assert.ok(measure.weather.y>=bottom+8,'Weatherband intrudes into the real Recharts temperature plot');
   assert.ok(measure.hazardMarkers.length>=1,'Synthetic day-3 wind hazard was not rendered');
   assert.ok(measure.hazardMarkers.every(marker=>marker.y>=bottom+1&&marker.y+marker.height<=measure.weather.y-1),
    'Hazard marker overlaps measured temperature plot or weather band');
   assert.ok(measure.weather.y+measure.weather.height<measure.height-7,'Weatherband clipped by chart frame');
   assert.equal(measure.markerCount,28,'All 14 Best-Match Tmin and Tmax source-point markers must remain visible');
   assert.ok(measure.labels.length>=4&&measure.labels.length<=28,'Responsive labels must show some representative temperatures while retaining all point markers');
   for(let i=0;i<measure.labels.length;i++)for(let j=i+1;j<measure.labels.length;j++){
    const a=measure.labels[i],b=measure.labels[j];
    const overlapX=a.x+1<b.x+b.width&&b.x+1<a.x+a.width,overlapY=a.y+1<b.y+b.height&&b.y+1<a.y+a.height;
    assert.ok(!(overlapX&&overlapY),'Temperature value labels physically overlap: '+a.value+' / '+b.value);
   }
   assert.ok(measure.labels.every(l=>finiteNumber(l.y)&&l.y>=measure.plot.y-1&&l.y+l.height<=bottom+1),'Best Match label overlaps weatherband or leaves plot');
   assert.ok(measure.lines>=2,'Temperature min/max source paths missing');
   assert.equal(measure.xAxisMarks,14,'All 14 actual day tick positions must remain available for tooltip/weatherband alignment');
   assert.ok(measure.xAxisText.length>=2&&measure.xAxisText.length<=14,'Adaptive day labels must remain readable on small screens without hiding the underlying time scale');
   const dateRects=[...measure.xAxisText].sort((a,b)=>a.x-b.x);
   for(let i=1;i<dateRects.length;i++)assert.ok(dateRects[i-1].x+dateRects[i-1].width<=dateRects[i].x+1,'Adjacent custom date labels physically overlap');
   assert.ok(measure.xAxisText.every(l=>l.y>=measure.weather.y+measure.weather.height-2),'Date tick text overlaps weatherband');
   assert.equal(measure.theme,theme,'Light/Dark theme missing');
   assert.equal(measure.pageOverflow,false,'Horizontal viewport overflow');
   const invalidGeometry=await canvas.evaluate(host=>[...host.querySelectorAll('svg *')].flatMap(node=>['d','points','transform','x','y','x1','y1','x2','y2','cx','cy','r','width','height'].filter(name=>/NaN|Infinity/.test(node.getAttribute(name)||'')).map(name=>node.tagName+':'+name)));
   assert.deepEqual(invalidGeometry,[],'Nonfinite actual SVG geometry');
   assert.deepEqual(errors,[],'Browser JS/console errors');
   assert.deepEqual(externalRequests,[],'Synthetic test must not request live/external weather or fonts');
   // Screenshots are evidence only, never a substitute for the geometric assertions.
   const suffix=width+'-'+theme+'-'+Math.round(fontScale*100)+'pct';
   await canvas.screenshot({path:join(evidenceDir,suffix+'.png'),animations:'disabled'});
   const interaction={detail:await verifyEnsembleDetailInteraction({page,canvas,width,height,theme,fontScale,evidenceDir})};
   if(theme==='light'&&fontScale===1&&width===1440){
    // Exercise the real MID desktop keyboard path, not a synthetic event handler.
    const tip=page.locator('[data-mid-desktop-ensemble-tooltip]');
    await canvas.focus();await canvas.press('Home');await tip.waitFor({state:'visible',timeout:8000});
    const first=await tip.innerText();
    await canvas.press('End');
    await page.waitForFunction(previous=>document.querySelector('[data-mid-desktop-ensemble-tooltip]')?.textContent?.trim()!==previous.trim(),first,{timeout:8000});
    assert.notEqual(await tip.innerText(),first,'Keyboard must select a different forecast day');
    await canvas.press('Escape');await tip.waitFor({state:'hidden',timeout:8000});
    interaction.keyboard=true;
    const before=await canvas.locator('svg.recharts-surface').evaluate(svg=>svg.getBoundingClientRect().width);
    await page.setViewportSize({width:390,height:844});
    await page.waitForFunction(old=>{const svg=document.querySelector('.ensemble-temperature-canvas svg.recharts-surface');return !!svg&&svg.getBoundingClientRect().width>0&&Math.abs(svg.getBoundingClientRect().width-old)>30},before,{timeout:12000});
    await page.waitForFunction(()=>document.querySelectorAll('.ensemble-temperature-canvas .ensemble-temperature-value circle').length===28,null,{timeout:12000});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'Resize introduced horizontal page overflow');
    interaction.viewportResize=true;
   }
   if(theme==='light'&&fontScale===1&&width===390){
    // Genuine touch input to the measured plot; the tooltip must open and dismiss.
    await canvas.scrollIntoViewIfNeeded();
    const surface=await canvas.locator('svg.recharts-surface').boundingBox();
    assert.ok(surface,'Actual chart surface unavailable for touch');
    await page.touchscreen.tap(surface.x+measure.plot.x+measure.plot.width/2,surface.y+measure.plot.y+measure.plot.height/2);
    const tip=page.locator('[data-mid-ensemble-tooltip]');
    await tip.waitFor({state:'visible',timeout:8000});
    await tip.getByRole('button',{name:'Schließen',exact:true}).tap();await tip.waitFor({state:'hidden',timeout:8000});
    interaction.touch=true;
   }
   assert.deepEqual(errors,[],'Browser JS/console errors after interaction');
   assert.deepEqual(externalRequests,[],'Unexpected external request during interaction');
   report.cases.push({width,height,theme,fontScale,measure,interaction,synthetic:true,passed:true,externalRequests:externalRequests.length});
   console.log('MID #952 real SVG PASS '+suffix+' plot='+Math.round(measure.plot.height)+'px bandY='+Math.round(measure.weather.y)+'px dateTicks='+measure.xAxisText.length);
  }catch(error){
   const label=width+'-'+theme+'-'+Math.round(fontScale*100)+'pct';
   report.errors.push({case:label,error:String(error),measure:measured,pageErrors:errors,externalRequests:externalRequests.slice(0,10)});
   await page.screenshot({path:join(evidenceDir,'failed-'+label+'.png'),animations:'disabled'}).catch(()=>{});
  }finally{await context.close()}
 }
 report.passed=report.errors.length===0&&report.cases.length===18&&report.cases.some(c=>c.interaction?.keyboard&&c.interaction?.viewportResize)&&report.cases.some(c=>c.interaction?.touch);
 assert.equal(report.passed,true,'Ensemble visual QA failed closed: '+JSON.stringify(report.errors).slice(0,3500));
 console.log('MID #952 REAL browser SVG geometry PASS '+report.cases.length+' cases Chromium '+report.browser);
}catch(error){report.errors.push({fatal:String(error)});throw error}
finally{
 writeFileSync(join(evidenceDir,'report.json'),JSON.stringify(report,null,2));
 await browser?.close().catch(()=>{});
 await server.close();
}
function finiteNumber(value){return Number.isFinite(value)}
