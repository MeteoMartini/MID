import {readFile,realpath} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {browserCases,runBrowserCases} from './lib/browserCasePool.mjs';
const require=createRequire(path.join(process.cwd(),'package.json')),{build}=require('esbuild');
const cli=await realpath(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
if(process.env.GITHUB_ACTIONS==='true')execFileSync(process.execPath,[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const {chromium}=createRequire(cli)('playwright');
const entry=`import React from 'react';import{createRoot}from'react-dom/client';import{Widget}from'./src/WidgetGenerator';import{WIDGET_URL_LOCATIONS,WIDGET_URL_PROFILES}from'./src/widgetUrlExports';const fixtureDays=Array.from({length:7},(_,i)=>({date:'2026-01-0'+(i+1),code:0,max:[-22,0,40,NaN,15,32,8][i],min:[-30,-2,25,null,-.5,20,0][i],sunshineDuration:null,precipitation:0,probability:0,wind:5,gust:10,direction:0,uvMax:0}));window.renderQA=(index,profileIndex,theme,count,longName)=>{const original=WIDGET_URL_LOCATIONS[index],location=longName?{...original,name:'Sehr langer Ortsname mit mehreren Ortsteilen'}:original,profile={...WIDGET_URL_PROFILES[profileIndex],...(count?{days:count}:{})};createRoot(document.getElementById('root')).render(<Widget loc={location} days={profile.view==='cards'?fixtureDays:[]} hours={[]} minutes15={[]} unit='kn' elevation={123} timezone='Europe/Berlin' timezoneAbbreviation='CEST' ensemblePanel={null} onEnsembleRequested={()=>{}} urlExport={{location,...profile,theme,temperatureColors:'ecmwf'}}/>)};`;

const curveEntry=`import React from'react';import{createRoot}from'react-dom/client';import{SevenDayCurveOverview}from'./src/ForecastCockpit';import{Widget}from'./src/WidgetGenerator';import{toBlob}from'html-to-image';import{freezeWidgetSvgPaintsForExport}from'./src/widgetImageExport';import{waitForWidgetPaint}from'./src/widgetRenderReadiness';
window.renderCurve=(kind,widget,theme)=>{
 const zone=kind==='spring'||kind==='autumn'?'Europe/Berlin':'UTC',start=kind==='spring'?Date.UTC(2026,2,28,23):kind==='autumn'?Date.UTC(2026,9,24,22):Date.UTC(2026,0,1),values=kind==='spring'||kind==='autumn'?Array.from({length:kind==='spring'?23:25},(_,i)=>i-10):(kind==='gap'||kind==='quantile-gap')?[-30,NaN,40,38]:kind==='single'?[NaN,0,NaN]:kind==='missing'?[NaN,null,Infinity]:[-30,0,40];
 const time=e=>new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(e).replace(' ','T');
 const hours=values.map((temperature,i)=>({epoch:start+i*3600000,time:time(start+i*3600000),timezone:zone,temperature,cloud:50,isDay:true,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:0,wind:10,gust:20,direction:280,sunshineDuration:0}));if(kind==='duplicate')hours.push({...hours[1],temperature:7});
 const loc={name:'Langer Testort mit mehreren Ortsteilen',latitude:50.8,longitude:7.1},days=Array.from({length:3},(_,i)=>({date:new Date(Date.parse(hours[0].time.slice(0,10)+'T12:00:00Z')+i*86400000).toISOString().slice(0,10),min:[-30,-.5,null][i],max:[40,0,NaN][i],code:0,cloud:50,precipitation:0,probability:0,sunshineDuration:0,wind:10,gust:20,direction:280}));
 const ensemble=kind.startsWith('quantile')?[{date:days[0].date,temperatureHours:hours.map(h=>({epoch:h.epoch,p25:h.temperature-1,p75:h.temperature+1,memberCount:6,modelFamilyCount:2}))}]:[];
 createRoot(document.getElementById('root')).render(widget?<Widget loc={loc} days={days} hours={hours} ensemble={ensemble} minutes15={[]} unit='kn' timezone={zone} ensemblePanel={null} onEnsembleRequested={()=>{}} urlExport={{location:loc,view:'curve',days:3,theme,temperatureColors:'ecmwf'}}/>:<SevenDayCurveOverview days={days} hours={hours} ensemble={ensemble} timezone={zone} presentationReady={false} selectedDate={days[0].date} onSelectedDate={()=>{}} showSkybar={false} ecmwfTemperatureColors/>);
};window.captureCurve=async()=>{const el=document.querySelector('.weatherwidget')||document.querySelector('.seven-day-curve-overview'),restore=freezeWidgetSvgPaintsForExport(el);try{await waitForWidgetPaint(el);const blob=await toBlob(el,{cacheBust:true,pixelRatio:2,width:el.scrollWidth,height:el.scrollHeight});if(!blob||blob.size<100)throw Error('PNG absent');const bitmap=await createImageBitmap(blob);return {type:blob.type,size:blob.size,width:bitmap.width,height:bitmap.height}}finally{restore()}};`;
const curveBundle=await build({stdin:{contents:curveEntry,resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',format:'iife',write:false,define:{'import.meta.env':'{}'},loader:{'.css':'css'},outdir:path.join(process.cwd(),'.mid-widget-browser-bundle'),logLevel:'silent'});
const bundle=await build({stdin:{contents:entry,resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',format:'iife',write:false,define:{'import.meta.env':'{}'},loader:{'.css':'css'},outdir:path.join(process.cwd(),'.mid-widget-browser-bundle'),logLevel:'silent'});
const css=await readFile('src/midPresentation.css','utf8')+'\n'+bundle.outputFiles.filter(f=>f.path.endsWith('.css')).map(f=>f.text).join('\n'),browser=await chromium.launch({...(process.env.MID_WARNING_QA_BROWSER?{executablePath:process.env.MID_WARNING_QA_BROWSER}:{}),headless:true,args:['--no-sandbox']});
// Inspect laid-out text bounds, not only the outer badge rectangle.
// Inspect actual painted text bounds, not only the outer badge rectangle.
const measureTemperatureText=groups=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const rgb=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle='#ff00ff';ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data]};
 const luminance=rgba=>rgba.slice(0,3).map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 return groups.map(group=>[...group.children].map(element=>{
  const label=element.querySelector('[aria-hidden=true]'),range=document.createRange();range.selectNodeContents(label);
  const bounds=element.getBoundingClientRect(),ink=range.getBoundingClientRect(),style=getComputedStyle(element);
  // React may emit arrow, separator and value as separate text nodes on one physical line.
  const runs=[...range.getClientRects()].filter(rect=>rect.width>0&&rect.height>0),overlap=runs.length?Math.min(...runs.map(r=>r.bottom))-Math.max(...runs.map(r=>r.top)):0;
  const oneLine=runs.length>0&&overlap>=Math.min(...runs.map(r=>r.height))*.5;
  const contained=oneLine&&ink.left>=bounds.left-1&&ink.right<=bounds.right+1;
  let contrast=null;if(element.classList.contains('widget-temp-ecmwf')){const a=rgb(style.color),b=rgb(style.backgroundColor),l1=luminance(a),l2=luminance(b);contrast=a[3]===255&&b[3]===255?(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05):0;}
  return{label:label.textContent,contained,contrast};
 }));
};
// Sample the actually composited background. Promoted curve tones are translucent;
// treating every alpha background as contrast zero is not a colour measurement.
async function measureCurveBadges(page){
 const results=[],badges=page.locator('.seven-day-curve-temps > *');
 const luminance=rgba=>rgba.slice(0,3).map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 for(let i=0;i<await badges.count();i++){
  const badge=badges.nth(i);await badge.scrollIntoViewIfNeeded();
  const before=await badge.evaluate(el=>{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});
   const rgb=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data]};
   const style=getComputedStyle(el),background=rgb(style.backgroundColor),foreground=rgb(style.color),paints=['-webkit-text-fill-color','-webkit-text-stroke-color','text-shadow'].map(name=>({name,value:el.style.getPropertyValue(name),priority:el.style.getPropertyPriority(name)}));
   const result={label:el.textContent.trim(),foreground,neutral:background[3]===0&&style.color===getComputedStyle(el.parentElement).color,paints};
   // Preserve layout, currentColor backgrounds and borders. Mask every text paint,
   // including the independent stroke/shadow; otherwise glyph pixels masquerade as background.
   for(const name of ['-webkit-text-fill-color','-webkit-text-stroke-color'])el.style.setProperty(name,'transparent','important');el.style.setProperty('text-shadow','none','important');return result;
  });
  let png;
  try{png=await badge.screenshot({type:'png',scale:'css',animations:'disabled'});}finally{
   await badge.evaluate((el,{paints})=>{for(const {name,value,priority} of paints){if(value)el.style.setProperty(name,value,priority);else el.style.removeProperty(name);}},before);
  }
  const background=await page.evaluate(async encoded=>{
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),image=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
   const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const rgba=[...ctx.getImageData(Math.floor(image.width/2),Math.floor(image.height/2),1,1).data];image.close();return rgba;
  },png.toString('base64'));
  assertOpaqueBackground(background);
  const foreground=before.foreground.map((v,index)=>index<3?v*before.foreground[3]/255+background[index]*(1-before.foreground[3]/255):255),a=luminance(foreground),b=luminance(background);
  results.push({label:before.label,contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),neutral:before.neutral});
 }
 return results;
}
function assertOpaqueBackground(rgba){if(rgba.length!==4||rgba[3]!==255)throw Error('Curve contrast requires an opaque actual browser paint sample');}
async function verifyTemperatureText(page,expectedCount){
 const results=await page.locator('.widgettemps').evaluateAll(measureTemperatureText);
 if(results.length!==expectedCount||results.some(group=>group.length!==2||group.some(item=>!item.contained||(item.contrast!==null&&item.contrast<4.5))))throw Error('Widget temperature text clipping/contrast: '+JSON.stringify(results));
}
try{const errors=[],newPage=async()=>{const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));return page};
// Every case owns its page, so bounded parallel cases cannot share viewport, theme or downloads.
const onFreshPage=async run=>{const page=await newPage();try{await run(page)}finally{await page.close()}};
const page=await newPage();
// Calibrate on real DOM text fragments; keep rejection of actual wrapping and clipping.
await page.setContent('<style>.widgettemps>strong{display:block;width:120px;font:26px/1.2 sans-serif}.wrap>strong{width:24px;overflow-wrap:anywhere}.clip>strong{width:24px;white-space:nowrap}</style><div class="widgettemps pass"><strong><span aria-hidden="true"></span></strong></div><div class="widgettemps wrap"><strong><span aria-hidden="true"></span></strong></div><div class="widgettemps clip"><strong><span aria-hidden="true"></span></strong></div><div class="widgettemps lowcontrast"><strong class="widget-temp-ecmwf" style="color:#777;background:#fff"><span aria-hidden="true"></span></strong></div>');
await page.locator('.widgettemps [aria-hidden=true]').evaluateAll(labels=>{for(const label of labels)label.append(document.createTextNode('↑'),document.createTextNode(' '),document.createTextNode('-22°'));});
const controls=await page.locator('.widgettemps').evaluateAll(measureTemperatureText);
if(controls.length!==4||!controls[0][0].contained||controls[1][0].contained||controls[2][0].contained||!controls[3][0].contained||!(controls[3][0].contrast<4.5))throw Error('Widget text measurement calibration: '+JSON.stringify(controls));


await page.setContent('<body style="background:white"><div class="seven-day-curve-temps" style="color:black"><b style="display:block;padding:8px;color:black;background:white">opaque pass</b><b style="display:block;padding:8px;color:#777;background:white">opaque fail</b><b style="display:block;padding:8px;color:#777;background:rgba(255,255,255,.1)">translucent fail</b><b style="display:block;padding:8px;background:transparent">–</b><b style="display:block;width:100px;padding:8px;font:30px monospace;color:black;background:white;-webkit-text-stroke:15px black;text-shadow:0 0 8px black">-30°</b></div></body>');
const curveControls=await measureCurveBadges(page);
if(curveControls.length!==5||curveControls[0].contrast<20||curveControls[1].contrast>=4.5||curveControls[2].contrast>=4.5||!curveControls[3].neutral||curveControls[4].contrast<20)throw Error('Real-paint curve contrast calibration: '+JSON.stringify(curveControls));

await runBrowserCases(browserCases([320,360,393,768,1024,1440],['light','dark'],[0,1,2],[0,1]),([width,theme,location,profile])=>onFreshPage(async page=>{
 await page.setViewportSize({width,height:1000});await page.setContent(`<html data-mid-design='next' data-theme='${theme}'><meta name='viewport' content='width=device-width,initial-scale=1'><style>${css}</style><body><div id='root'></div></body></html>`);await page.addScriptTag({content:bundle.outputFiles[0].text});await page.evaluate(([i,p,t])=>window.renderQA(i,p,t),[location,profile,theme]);await page.waitForSelector('.weatherwidget>header');
 const header=page.locator('.weatherwidget>header');if(await header.count()!==1||!await header.isVisible())throw Error('Missing or duplicate export header');
 const name=await header.locator('strong').innerText();if(name!==['Kürecik','Malatya','Ämari'][location])throw Error('Wrong location');
 const text=await header.innerText();for(const token of ['°N','°E','123 m ü. NHN','Ortszeit CEST'])if(!text.includes(token))throw Error('Metadata missing: '+token);
 const inside=await header.evaluate(el=>{const h=el.getBoundingClientRect(),w=el.closest('.weatherwidget').getBoundingClientRect();return h.left>=w.left-1&&h.right<=w.right+1&&h.top>=w.top-1&&h.bottom<=w.bottom+1});if(!inside)throw Error('Header outside exported bounds');
 if(profile===1){const result=await page.locator('.widgettemps').evaluateAll(groups=>groups.map(group=>{const [high,low]=group.children,rect=group.getBoundingClientRect(),hr=high.getBoundingClientRect(),lr=low.getBoundingClientRect(),day=group.closest('.widgetday').getBoundingClientRect(),inBox=r=>r.left>=rect.left-1&&r.right<=rect.right+1&&r.top>=rect.top-1&&r.bottom<=rect.bottom+1&&r.left>=day.left-1&&r.right<=day.right+1;return{high:high.querySelector('[aria-hidden=true]').textContent.trim(),low:low.querySelector('[aria-hidden=true]').textContent.trim(),highLabel:high.title,lowLabel:low.title,inside:inBox(hr)&&inBox(lr)&&hr.bottom<=lr.top+1,fonts:[parseFloat(getComputedStyle(high).fontSize),parseFloat(getComputedStyle(low).fontSize)],missingTone:high.classList.contains('widget-temp-ecmwf')||low.classList.contains('widget-temp-ecmwf'),layout:getComputedStyle(group).display}}));
 if(result.length!==5||result[0].high!=='↑ -22°'||result[0].low!=='↓ -30°'||result[1].high!=='↑ 0°'||result[2].high!=='↑ 40°'||result[3].high!=='↑ –'||result[3].low!=='↓ –'||result[3].missingTone||result[4].low!=='↓ -1°'||!result.every(x=>x.inside&&x.fonts[0]>=26&&x.fonts[1]>=20&&x.layout==='grid'&&x.highLabel.startsWith('Tageshöchsttemperatur')&&x.lowLabel.startsWith('Tagestiefsttemperatur')))throw Error('Widget temperature values/layout: '+JSON.stringify(result));await verifyTemperatureText(page,5);}
 if(width===1440&&theme==='light'&&location===0&&profile===0)await page.locator('.weatherwidget').screenshot({path:'/tmp/mid-widget-location-192.png'});
}));
await runBrowserCases(browserCases([3,4,5,6,7],['light','dark']),([count,theme])=>onFreshPage(async page=>{
 await page.setViewportSize({width:320,height:1000});await page.setContent(`<html data-mid-design='next' data-theme='${theme==='light'?'dark':'light'}'><meta name='viewport' content='width=device-width,initial-scale=1'><style>${css}</style><body><div id='root'></div></body></html>`);await page.addScriptTag({content:bundle.outputFiles.find(f=>f.path.endsWith('.js')).text});await page.evaluate(([t,n])=>window.renderQA(0,1,t,n,true),[theme,count]);await page.waitForSelector('.widgettemps');
 const good=await page.locator('.widgettemps').evaluateAll((groups,expected)=>groups.length===expected&&groups.every(group=>{const [hi,lo]=group.children,h=hi.getBoundingClientRect(),l=lo.getBoundingClientRect(),d=group.closest('.widgetday').getBoundingClientRect();return h.bottom<=l.top+1&&h.left>=d.left-1&&h.right<=d.right+1&&l.left>=d.left-1&&l.right<=d.right+1}),count);
 if(!good)throw Error(count+'-day narrow viewport temperature overflow');await verifyTemperatureText(page,count);
 const headerInside=await page.locator('.weatherwidget>header').evaluate(el=>{const a=el.getBoundingClientRect(),b=el.closest('.weatherwidget').getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1&&el.scrollWidth<=el.clientWidth+1;});if(!headerInside)throw Error('Long location header overflow');
}));

const curveCases=browserCases(['contiguous','gap','single','missing','duplicate','spring','autumn','quantile','quantile-gap'],[false,true],['light','dark'],['light','dark']).filter(([,widget,theme,appTheme])=>widget||appTheme===theme);
if(curveCases.length!==54)throw Error('Curve matrix changed: '+curveCases.length);
await runBrowserCases(curveCases,([kind,widget,theme,appTheme])=>onFreshPage(async page=>{
 await page.setViewportSize({width:393,height:1100});await page.setContent(`<html data-mid-design='next' data-theme='${appTheme}'><style>${css}</style><body><div id='root'></div></body></html>`);await page.addScriptTag({content:curveBundle.outputFiles.find(f=>f.path.endsWith('.js')).text});await page.evaluate(([k,w,t])=>window.renderCurve(k,w,t),[kind,widget,theme]);await page.waitForSelector('.seven-day-curve-temperature-line',{state:'attached'});
 const badges=await measureCurveBadges(page);
 if(JSON.stringify(badges.map(x=>x.label))!==JSON.stringify(['40°','-30°','0°','-1°','–','–'])||badges.some(x=>x.label==='–'?!x.neutral:x.contrast<4.5))throw Error('Curve temperature badge contrast/missing: '+JSON.stringify({kind,widget,theme,appTheme,badges}));
 const state=await page.locator('.seven-day-curve-chart').evaluate(el=>({path:el.querySelector('.seven-day-curve-temperature-line').getAttribute('d'),dots:[...el.querySelectorAll('circle>title')].filter(n=>n.textContent.startsWith('Stündlicher Temperaturwert')).length,missing:el.textContent.includes('Stündliche Temperatur nicht verfügbar'),quantiles:[...el.querySelectorAll('.seven-day-temperature-quantiles')].map(n=>n.getAttribute('d'))}));
 const expected=(kind==='gap'||kind==='quantile-gap')?[1,1]:kind==='single'?[0,1]:kind==='missing'?[0,0]:kind==='duplicate'?[0,2]:[1,0];
 if((state.path.match(/M/g)||[]).length!==expected[0]||state.dots!==expected[1]||/NaN|Infinity|[CQ]/.test(state.path)||(kind==='missing'&&!state.missing))throw Error('Curve render '+JSON.stringify({kind,widget,theme,state,expected}));
 if(state.quantiles.length!==(kind.startsWith('quantile')?1:0)||state.quantiles.some(d=>/NaN|Infinity|[CQ]/.test(d)))throw Error('Quantile geometry '+JSON.stringify({kind,state}));
 if(kind==='contiguous'&&widget&&theme==='dark')await page.locator('.weatherwidget').screenshot({path:'/tmp/mid-lc213-curve-widget-dark.png'});
 if(kind==='spring'&&!widget&&theme==='light')await page.locator('.seven-day-curve-overview').screenshot({path:'/tmp/mid-lc213-curve-spring.png'});
 if(widget&&!await page.locator('.seven-day-curve-meta-row').evaluateAll(rows=>rows.length===2&&rows.every(r=>getComputedStyle(r).display==='grid')))throw Error('Lazy widget curve CSS missing');
 if(widget&&kind==='contiguous'&&appTheme===theme){const event=page.waitForEvent('download');await page.getByRole('button',{name:'PNG herunterladen'}).click();const file=await event;await file.saveAs('/tmp/mid-lc213-production-curve-'+theme+'.png');await page.getByRole('button',{name:'In Zwischenablage kopieren'}).click();await page.waitForSelector('.widget-copy-fallback img');await page.locator('.widget-copy-fallback img').evaluate(async img=>{await img.decode();if(img.naturalWidth<=0)throw Error('Copy fallback image absent')});}
 const png=await page.evaluate(()=>window.captureCurve());if(png.type!=='image/png'||png.width<=0||png.height<=0)throw Error('PNG decode failure');
}));
console.log('Curve/PNG: 54 shared App/Widget cases with matching/opposite themes, computed daily badge contrast, neutral missing values, hourly gaps, singleton, duplicates, actual 23h/25h DST days and genuine same-hour quantile bands; PNG decoded.');
if(errors.length)throw Error(errors.join('\n'));console.log('Widget location browser: 72 profile/location/theme/viewport combinations plus 10 long-name/3–7-day/opposite-theme cases; laid-out temperature text bounds and computed colour contrast.');}finally{await browser.close()}

// The same source-bound browser acceptance covers actual 7d/14d/widget range consumers.
await import('./verify-daily-precipitation-browser-20261219.mjs');
