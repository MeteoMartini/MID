import assert from 'node:assert/strict';
import {readFileSync,realpathSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {midCssQaBrowserExecutable} from './lib/cssQaBrowserExecutable.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),read=p=>readFileSync(join(root,p),'utf8');
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright'),executablePath=midCssQaBrowserExecutable();
if(process.env.GITHUB_ACTIONS==='true'&&!executablePath)execFileSync(process.execPath,[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const now=Date.UTC(2026,9,4),ranges=[[-45,-30],[-20,-10],[0,5],[5,10],[10,15],[15,25],[40,55]];
const days=ranges.map(([min,max],i)=>{const date=new Date(now+i*86400000).toISOString().slice(0,10);return{date,min,max,code:2,cloud:60,precipitation:0,probability:20,gust:7,wind:3,direction:45,sunshineDuration:3600,sunrise:date+'T07:00',sunset:date+'T19:00'}});
const hours=Array.from({length:168},(_,i)=>{const d=days[Math.floor(i/24)],epoch=now+i*3600000;return{temperature:d.min+(d.max-d.min)*(i%24)/23,epoch,time:new Date(epoch).toISOString(),apparent:22,humidity:50,dewPoint:11,pressure:1015,wind:3,gust:7,direction:45,cloud:60,lowCloud:20,midCloud:20,highCloud:20,visibility:30000,precipitation:0,rain:0,showers:0,snowfall:0,probability:20,code:2,isDay:true,sunshineDuration:3600}});
const location={id:'contrast-qa',name:'Kontrastprüfung',latitude:50.82,longitude:7.04,elevation:50,timezone:'UTC'};
const fixture=`import React from 'react';import{createRoot}from'react-dom/client';import{Forecast}from'virtual:contrast-app';import{SevenDayCurveOverview,SevenDayBand}from'virtual:contrast-cockpit';import{SevenDayDesignModes}from'./SevenDayDesignModes';import{Widget}from'./WidgetGenerator';
Date.now=()=>${now};const days=${JSON.stringify(days)},hours=${JSON.stringify(hours)},loc=${JSON.stringify(location)},root=createRoot(document.getElementById('root'));
window.renderContrast=({view,ecmwf,theme})=>{document.documentElement.dataset.theme=theme;document.documentElement.dataset.midDesign=view==='classic'?'classic':'next';
const props={days,hours,ecmwfTemperatureColors:ecmwf,unit:'kn',timezone:'UTC',ensemble:[],minutes15:[],climate:[],location:loc,selectedDate:days[0].date,onSelectedDate:()=>{}};
const widget=view.startsWith('widget'),content=widget?<Widget key={view+theme+ecmwf} {...props} loc={loc} elevation={50} ensemblePanel={null} onEnsembleRequested={()=>{}} urlExport={{location:loc,view:view==='widget-cards'?'cards':'curve',days:7,theme:theme==='light'?'dark':'light',temperatureColors:ecmwf?'ecmwf':'standard',showWind:false,showRain:false,showSunshine:false,showSkybar:true,showHazards:false}}/>:view==='classic'?<Forecast {...props} selected={days[0].date} setSelected={()=>{}} modelInfo={null} elevation={50} compactMode={false} advancedMode={true} showSevenDaySummary={false} twinActive={false} fusionActive={false} canonicalNowcast={false} presentation='full'/>:view==='band'?<SevenDayBand key={view+theme+ecmwf} {...props}/>:view==='curve'?<SevenDayCurveOverview {...props} showDailyRows/>:<SevenDayDesignModes {...props} mode={view} onModeChange={()=>{}} onOpenDay={()=>{}}/>;
root.render(<section className={['band','standard','table','curve'].includes(view)?'forecast-cockpit modern-workspace':''}>{content}</section>)};`;
const appEntry=join(root,'src/__contrast_app_qa.tsx'),cockpitEntry=join(root,'src/__contrast_cockpit_qa.tsx'),entry=join(root,'src/__contrast_fixture_qa.tsx');
// Measure settled themes; fixture-only transition suppression prevents mixing an old foreground with a new screenshot.
// Vite loads the actual static AND lazy CSS imports. An esbuild fixture that
// discards CSS would test different fonts, surfaces and cascade ownership.
const server=await createServer({root,server:{host:'127.0.0.1',port:0,hmr:false},plugins:[{name:'temperature-text-contrast',resolveId(id){return id==='virtual:contrast-app'?appEntry:id==='virtual:contrast-cockpit'?cockpitEntry:id==='virtual:contrast-fixture'?entry:undefined},load(id){return id===appEntry?read('src/App.tsx')+'\nexport{Forecast};':id===cockpitEntry?read('src/ForecastCockpit.tsx')+'\nexport{SevenDayBand};':id===entry?fixture+"\nimport '/src/midPresentation.css';":undefined},configureServer(vite){vite.middlewares.use('/',async(req,res,next)=>{if(req.url!=='/')return next();res.setHeader('content-type','text/html');res.end(await vite.transformIndexHtml('/__contrast-qa','<!doctype html><html data-mid-design="next" data-theme="light"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{transition:none!important;animation:none!important}body{padding:12px;margin:0}#root{max-width:1200px;margin:auto}</style><body><div id="root"></div><script type="module">import "virtual:contrast-fixture";</script></body></html>'));});}}]});
const selectors={standard:'.mid-we-seven-thermal b,.mid-we-seven-thermal small',table:'.mid-we-seven-min,.mid-we-seven-max',classic:'.forecast-barwrap .climate-tone > span',band:'.cockpit-day-temps .climate-tone > span',curve:'.seven-day-curve-temps .ecmwf-value-badge','widget-cards':'.widgettemps strong>[aria-hidden="true"],.widgettemps em>[aria-hidden="true"]','widget-curve':'.seven-day-curve-temps .ecmwf-value-badge'};
const reportDir=join(root,'artifacts/temperature-text-contrast');mkdirSync(reportDir,{recursive:true});
await server.listen();let browser;
const results=[];
try{
 browser=await chromium.launch({executablePath:executablePath||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`);await page.waitForFunction(()=>typeof window.renderContrast==='function');
 for(const width of [320,1440])for(const theme of ['light','dark'])for(const ecmwf of [false,true])for(const view of Object.keys(selectors)){
  const profile={width,theme,ecmwf,view},selector=selectors[view];console.log('Contrast profile '+JSON.stringify(profile));await page.setViewportSize({width,height:1000});await page.evaluate(p=>window.renderContrast(p),profile);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));if(view==='band')await page.locator('.mid-we-seven-daycard').first().click();
  await page.locator(selector).first().waitFor({state:'attached'});await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const records=await page.locator(selector).evaluateAll(elements=>{
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});canvas.width=canvas.height=1;
   return elements.flatMap(e=>{const style=getComputedStyle(e);if(style.display==='none'||style.visibility!=='visible')return[];let opacity=1;
    for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p);opacity*=Number(s.opacity);if(s.filter!=='none'||s.mixBlendMode!=='normal')throw Error('Unsupported filtered text must not pass a contrast calculation')}
    if(opacity===0)return[];ctx.clearRect(0,0,1,1);ctx.fillStyle=style.color;ctx.fillRect(0,0,1,1);const foreground=[...ctx.getImageData(0,0,1,1).data];
    return [...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).flatMap(node=>{const range=document.createRange();range.selectNodeContents(node);return [...range.getClientRects()].flatMap(r=>{let left=Math.max(0,r.left),right=Math.min(innerWidth,r.right),top=r.top,bottom=r.bottom;for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p),b=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(s.overflowX)){left=Math.max(left,b.left+p.clientLeft);right=Math.min(right,b.left+p.clientLeft+p.clientWidth)}if(/auto|scroll|hidden|clip/.test(s.overflowY)){top=Math.max(top,b.top+p.clientTop);bottom=Math.min(bottom,b.top+p.clientTop+p.clientHeight)}}return right-left>1&&bottom-top>1?[{text:node.textContent.trim(),foreground,opacity,rect:{x:left+scrollX,y:top+scrollY,width:right-left,height:bottom-top}}]:[]})})});
  });
  assert.ok(records.length>=2,JSON.stringify(profile)+': no visible min/max text coverage');assert.equal(errors.length,0,errors.join('\n'));
  // Hide only the glyph fill, retaining color/currentColor, backgrounds and
  // alpha. The screenshot therefore supplies the actual composited surface.
  const hide=await page.addStyleTag({content:'body *{-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke:0 transparent!important}'});
  const png=await page.screenshot({fullPage:true});await hide.evaluate(e=>e.remove());
  const ratios=await page.evaluate(async({bytes,records})=>{
   const image=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'})),canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);image.close();
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data,lum=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
   return records.map(r=>{const a=r.opacity*r.foreground[3]/255,values=[];for(const dx of [.2,.5,.8])for(const dy of [.2,.5,.8]){const x=Math.max(0,Math.min(canvas.width-1,Math.round(r.rect.x+r.rect.width*dx))),y=Math.max(0,Math.min(canvas.height-1,Math.round(r.rect.y+r.rect.height*dy))),i=(y*canvas.width+x)*4,bg=[pixels[i],pixels[i+1],pixels[i+2]],fg=bg.map((v,k)=>r.foreground[k]*a+v*(1-a)),l=[lum(fg),lum(bg)].sort((a,b)=>a-b);values.push((l[1]+.05)/(l[0]+.05))}return{text:r.text,ratio:Math.min(...values)}});
  },{bytes:[...png],records});
  if(ratios.some(r=>r.ratio<4.5)){const caseName=[width,theme,ecmwf,view].join('-');writeFileSync(join(reportDir,caseName+'.json'),JSON.stringify({profile,records,ratios},null,2));writeFileSync(join(reportDir,caseName+'.png'),png);}
  const result={...profile,count:ratios.length,minimum:Math.min(...ratios.map(r=>r.ratio)),ratios};results.push(result);
  assert.ok(result.minimum>=4.5,JSON.stringify({...profile,failed:ratios.filter(r=>r.ratio<4.5)}));
 }
 assert.equal(results.length,56);writeFileSync(join(reportDir,'results.json'),JSON.stringify({browser:browser.version(),executable:executablePath||'Playwright bundled',profiles:results},null,2)+'\n');
 console.log(`Temperature text contrast: ${results.length} real CSS profiles, ${results.reduce((n,r)=>n+r.count,0)} visible text runs, minimum ${Math.min(...results.map(r=>r.minimum)).toFixed(3)}:1; standard/ECMWF, light/dark, 320/1440, opposite widget/app themes; original values -45…55 °C.`);
}finally{await browser?.close();await server.close()}
