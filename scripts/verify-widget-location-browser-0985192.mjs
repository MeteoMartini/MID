import {readFile,realpath} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
const require=createRequire(path.join(process.cwd(),'package.json')),{build}=require('esbuild');
const cli=await realpath(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
if(process.env.GITHUB_ACTIONS==='true')execFileSync(process.execPath,[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const {chromium}=createRequire(cli)('playwright');
const entry=`import React from 'react';import{createRoot}from'react-dom/client';import{Widget}from'./src/WidgetGenerator';import{WIDGET_URL_LOCATIONS,WIDGET_URL_PROFILES}from'./src/widgetUrlExports';const fixtureDays=Array.from({length:7},(_,i)=>({date:'2026-01-0'+(i+1),code:0,max:[-22,0,40,NaN,15,32,8][i],min:[-30,-2,25,null,-.5,20,0][i],sunshineDuration:null,precipitation:0,probability:0,wind:5,gust:10,direction:0,uvMax:0}));window.renderQA=(index,profileIndex,theme,count,longName)=>{const original=WIDGET_URL_LOCATIONS[index],location=longName?{...original,name:'Sehr langer Ortsname mit mehreren Ortsteilen'}:original,profile={...WIDGET_URL_PROFILES[profileIndex],...(count?{days:count}:{})};createRoot(document.getElementById('root')).render(<Widget loc={location} days={profile.view==='cards'?fixtureDays:[]} hours={[]} minutes15={[]} unit='kn' elevation={123} timezone='Europe/Berlin' timezoneAbbreviation='CEST' ensemblePanel={null} onEnsembleRequested={()=>{}} urlExport={{location,...profile,theme,temperatureColors:'ecmwf'}}/>)};`;
const bundle=await build({stdin:{contents:entry,resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',format:'iife',write:false,define:{'import.meta.env':'{}'},loader:{'.css':'empty'},logLevel:'silent'});
const css=await readFile('src/midPresentation.css','utf8'),browser=await chromium.launch({...(process.env.MID_WARNING_QA_BROWSER?{executablePath:process.env.MID_WARNING_QA_BROWSER}:{}),headless:true,args:['--no-sandbox']});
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
async function verifyTemperatureText(page,expectedCount){
 const results=await page.locator('.widgettemps').evaluateAll(measureTemperatureText);
 if(results.length!==expectedCount||results.some(group=>group.length!==2||group.some(item=>!item.contained||(item.contrast!==null&&item.contrast<4.5))))throw Error('Widget temperature text clipping/contrast: '+JSON.stringify(results));
}
try{const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
// Calibrate on real DOM text fragments; keep rejection of actual wrapping and clipping.
await page.setContent('<style>.widgettemps>strong{display:block;width:120px;font:26px/1.2 sans-serif}.wrap>strong{width:24px;overflow-wrap:anywhere}.clip>strong{width:24px;white-space:nowrap}</style><div class="widgettemps pass"><strong><span aria-hidden="true"></span></strong></div><div class="widgettemps wrap"><strong><span aria-hidden="true"></span></strong></div><div class="widgettemps clip"><strong><span aria-hidden="true"></span></strong></div><div class="widgettemps lowcontrast"><strong class="widget-temp-ecmwf" style="color:#777;background:#fff"><span aria-hidden="true"></span></strong></div>');
await page.locator('.widgettemps [aria-hidden=true]').evaluateAll(labels=>{for(const label of labels)label.append(document.createTextNode('↑'),document.createTextNode(' '),document.createTextNode('-22°'));});
const controls=await page.locator('.widgettemps').evaluateAll(measureTemperatureText);
if(controls.length!==4||!controls[0][0].contained||controls[1][0].contained||controls[2][0].contained||!controls[3][0].contained||!(controls[3][0].contrast<4.5))throw Error('Widget text measurement calibration: '+JSON.stringify(controls));

for(const width of [320,360,393,768,1024,1440])for(const theme of ['light','dark'])for(const location of [0,1,2])for(const profile of [0,1]){
 await page.setViewportSize({width,height:1000});await page.setContent(`<html data-mid-design='next' data-theme='${theme}'><meta name='viewport' content='width=device-width,initial-scale=1'><style>${css}</style><body><div id='root'></div></body></html>`);await page.addScriptTag({content:bundle.outputFiles[0].text});await page.evaluate(([i,p,t])=>window.renderQA(i,p,t),[location,profile,theme]);await page.waitForSelector('.weatherwidget>header');
 const header=page.locator('.weatherwidget>header');if(await header.count()!==1||!await header.isVisible())throw Error('Missing or duplicate export header');
 const name=await header.locator('strong').innerText();if(name!==['Kürecik','Malatya','Ämari'][location])throw Error('Wrong location');
 const text=await header.innerText();for(const token of ['°N','°E','123 m ü. NHN','Ortszeit CEST'])if(!text.includes(token))throw Error('Metadata missing: '+token);
 const inside=await header.evaluate(el=>{const h=el.getBoundingClientRect(),w=el.closest('.weatherwidget').getBoundingClientRect();return h.left>=w.left-1&&h.right<=w.right+1&&h.top>=w.top-1&&h.bottom<=w.bottom+1});if(!inside)throw Error('Header outside exported bounds');
 if(profile===1){const result=await page.locator('.widgettemps').evaluateAll(groups=>groups.map(group=>{const [high,low]=group.children,rect=group.getBoundingClientRect(),hr=high.getBoundingClientRect(),lr=low.getBoundingClientRect(),day=group.closest('.widgetday').getBoundingClientRect(),inBox=r=>r.left>=rect.left-1&&r.right<=rect.right+1&&r.top>=rect.top-1&&r.bottom<=rect.bottom+1&&r.left>=day.left-1&&r.right<=day.right+1;return{high:high.querySelector('[aria-hidden=true]').textContent.trim(),low:low.querySelector('[aria-hidden=true]').textContent.trim(),highLabel:high.title,lowLabel:low.title,inside:inBox(hr)&&inBox(lr)&&hr.bottom<=lr.top+1,fonts:[parseFloat(getComputedStyle(high).fontSize),parseFloat(getComputedStyle(low).fontSize)],missingTone:high.classList.contains('widget-temp-ecmwf')||low.classList.contains('widget-temp-ecmwf'),layout:getComputedStyle(group).display}}));
 if(result.length!==5||result[0].high!=='↑ -22°'||result[0].low!=='↓ -30°'||result[1].high!=='↑ 0°'||result[2].high!=='↑ 40°'||result[3].high!=='↑ –'||result[3].low!=='↓ –'||result[3].missingTone||result[4].low!=='↓ -1°'||!result.every(x=>x.inside&&x.fonts[0]>=26&&x.fonts[1]>=20&&x.layout==='grid'&&x.highLabel.startsWith('Tageshöchsttemperatur')&&x.lowLabel.startsWith('Tagestiefsttemperatur')))throw Error('Widget temperature values/layout: '+JSON.stringify(result));await verifyTemperatureText(page,5);}
 if(width===1440&&theme==='light'&&location===0&&profile===0)await page.locator('.weatherwidget').screenshot({path:'/tmp/mid-widget-location-192.png'});
}
for(const count of [3,4,5,6,7])for(const theme of ['light','dark']){
 await page.setViewportSize({width:320,height:1000});await page.setContent(`<html data-mid-design='next' data-theme='${theme==='light'?'dark':'light'}'><meta name='viewport' content='width=device-width,initial-scale=1'><style>${css}</style><body><div id='root'></div></body></html>`);await page.addScriptTag({content:bundle.outputFiles[0].text});await page.evaluate(([t,n])=>window.renderQA(0,1,t,n,true),[theme,count]);await page.waitForSelector('.widgettemps');
 const good=await page.locator('.widgettemps').evaluateAll((groups,expected)=>groups.length===expected&&groups.every(group=>{const [hi,lo]=group.children,h=hi.getBoundingClientRect(),l=lo.getBoundingClientRect(),d=group.closest('.widgetday').getBoundingClientRect();return h.bottom<=l.top+1&&h.left>=d.left-1&&h.right<=d.right+1&&l.left>=d.left-1&&l.right<=d.right+1}),count);
 if(!good)throw Error(count+'-day narrow viewport temperature overflow');await verifyTemperatureText(page,count);
 const headerInside=await page.locator('.weatherwidget>header').evaluate(el=>{const a=el.getBoundingClientRect(),b=el.closest('.weatherwidget').getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1&&el.scrollWidth<=el.clientWidth+1;});if(!headerInside)throw Error('Long location header overflow');
}
if(errors.length)throw Error(errors.join('\n'));console.log('Widget location browser: 144 profile/location/theme/viewport combinations plus 10 long-name/3–7-day/opposite-theme cases; actual temperature text bounds and computed colour contrast.');}finally{await browser.close()}

