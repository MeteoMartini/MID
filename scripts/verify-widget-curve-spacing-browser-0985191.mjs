import {readFile} from 'node:fs/promises';import path from 'node:path';import {createRequire} from 'node:module';import {execFileSync} from 'node:child_process';import {realpathSync} from 'node:fs';
import {midCssQaBrowserExecutable} from './lib/cssQaBrowserExecutable.mjs';
const require=createRequire(path.join(process.cwd(),'package.json')),{build}=require('esbuild');
const cli=process.env.MID_PLAYWRIGHT_CLI||realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const browserExecutable=process.env.MID_WARNING_QA_BROWSER||(process.env.MID_BROWSER_QA==='1'?midCssQaBrowserExecutable():null);
if(process.env.GITHUB_ACTIONS==='true'||(process.env.MID_BROWSER_QA==='1'&&!browserExecutable))execFileSync(process.execPath,[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const {chromium}=createRequire(cli)('playwright');
const dates=Array.from({length:168},(_,i)=>new Date(Date.UTC(2026,9,7)+i*3600000).toISOString().slice(0,16));
const hours=dates.map((time,i)=>({time,epoch:Date.parse(time+'Z'),temperature:10+3*Math.sin(i%24/24*2*Math.PI),isDay:i%24>=7&&i%24<19,code:1,cloud:20,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,sunshineDuration:2700,gust:13,wind:4,direction:315}));
// Five physically distinct, explicitly coded phases in the same actual shared curve.
const phases=[{code:61,temperature:8,rain:2},{code:71,temperature:-3,snowfall:1.6},{code:68,temperature:0.5,rain:1,snowfall:.8},{code:66,temperature:-1,rain:2},{code:96,temperature:15,showers:2,cape:800}];
phases.forEach((phase,index)=>Object.assign(hours[10+index*3],{precipitation:2,probability:100,precipitationPhenomenonObserved:true,...phase}));
const days=Array.from({length:7},(_,i)=>({date:dates[i*24].slice(0,10),min:7,max:13,code:1,cloud:20,precipitation:0,probability:0,sunshineDuration:8*3600,sunrise:dates[i*24].slice(0,10)+'T07:00',sunset:dates[i*24].slice(0,10)+'T19:00',wind:4,gust:13,direction:315}));
const ensembleSource=await readFile('tests/visual/ensemble-geometry-qa.tsx','utf8');
const fixtureStart=ensembleSource.indexOf('const start='),fixtureEnd=ensembleSource.indexOf('const theme=');
if(fixtureStart<0||fixtureEnd<=fixtureStart)throw Error('Missing deterministic EnsemblePanel fixture');
const ensembleFixtureSource=ensembleSource.slice(fixtureStart,fixtureEnd);
const foundationText=await readFile('src/styles-src/00-foundation.css','utf8');
const designFixture=await readFile('tests/visual/design-recoding.tsx','utf8');
const previewStart=designFixture.indexOf('const foundationSheet ='),previewEnd=designFixture.indexOf('const values =');
if(previewStart<0||previewEnd<=previewStart)throw Error('Missing design preview parameter-token reader');
const previewThemeSource=designFixture.slice(previewStart,previewEnd);
const result=await build({stdin:{contents:`import React from 'react';import{createRoot}from'react-dom/client';import{SevenDayCurveOverview}from'./src/ForecastCockpit';import{Widget}from'./src/WidgetGenerator';import EnsemblePanel from'./src/EnsemblePanel';import type{Day,EnsembleDay,Hour}from'./src/weather';const hours=${JSON.stringify(hours)},days=${JSON.stringify(days)};function QA({reference=false}){const[unit,setUnit]=React.useState('kn');if(!reference)window.setUnit=setUnit;return <SevenDayCurveOverview days={days} hours={hours} timezone='UTC' selectedDate={days[0].date} onSelectedDate={()=>{}} presentationReady showWind unit={unit}/>};if(document.getElementById('root')){createRoot(document.getElementById('root')).render(<QA/>);createRoot(document.getElementById('reference')).render(<QA reference/>);}
${ensembleFixtureSource}
window.previewParameterTokens=(foundationText,theme)=>{${previewThemeSource}return parameterTokens(theme);};
const location={id:'qa',slug:'qa',name:'MID QA – synthetic',latitude:50,longitude:7,timezone:'UTC'};
const rainDays=dayFixture.map((day,i)=>({...day,precipitation:(i%4+1)*.7,probability:70}));
const rainEnsemble=ensembleFixture.map((day,i)=>({...day,precipitationMean:rainDays[i].precipitation,precipitationLow:.1,precipitationHigh:5,precipitationQ25:.3,precipitationQ75:3,precipitationProbability:70,precipitationProbabilitySignificant:60}));
window.renderEnsemble=(metric,theme)=>createRoot(document.getElementById('ensemble-root')).render(<Widget loc={location} days={rainDays} hours={syntheticHours} minutes15={[]} ensemble={rainEnsemble} timezone='UTC' unit='kn' onEnsembleRequested={()=>{}} urlExport={{location,view:'ensemble',days:7,theme,temperatureColors:'ecmwf',showRain:true,showWind:true,showSunshine:true,showSkybar:true,showHazards:false,ensembleMetric:metric}} ensemblePanel={kind=><EnsemblePanel data={rainEnsemble} scenarios={[]} models={['QA synthetic ENS A','QA synthetic ENS B']} runs={[]} days={rainDays} hours={syntheticHours} elevation={0} unit='kn' climate={[]} climateLoading={false} climateError='' loading={false} error='' advancedMode={false} locationKey='mid-widget-synthetic' locationName='MID synthetic QA' changeRadarEnabled={false} presentation='widget' widgetMetric={kind}/>}/>);`,resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',format:'iife',write:false,define:{'import.meta.env':'{}'},loader:{'.css':'css'},outdir:path.join(process.cwd(),'.mid-widget-spacing-browser-bundle'),logLevel:'silent'});
const css=await readFile('src/midPresentation.css','utf8')+'\n'+result.outputFiles.filter(file=>file.path.endsWith('.css')).map(file=>file.text).join('\n'),browser=await chromium.launch({...(browserExecutable?{executablePath:browserExecutable}:{}),headless:true,args:['--no-sandbox']});
try{console.log('Widget QA Chromium:',browser.version());const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
for(const width of [360,393,768,1024,1440])for(const theme of ['light','dark']){await page.setViewportSize({width,height:1000});await page.setContent(`<html data-mid-design='next' data-theme='${theme}'><meta name='viewport' content='width=device-width,initial-scale=1'><style>${css}</style><body><div class='weatherwidget modern compact widget-view-curve ${theme}' id='root' style='max-width:100%;box-sizing:border-box'></div><div id='reference'></div></body></html>`);await page.addScriptTag({content:result.outputFiles.find(file=>file.path.endsWith('.js')).text});await page.waitForSelector('#root .seven-day-curve-wind');await page.waitForSelector('#reference .seven-day-curve-rainbar');
for(const unit of ['kn','kmh','ms','mph']){await page.evaluate(u=>window.setUnit(u),unit);await page.waitForTimeout(30);const boxes=await page.evaluate(()=>[...document.querySelectorAll('#root .seven-day-curve-wind')].map(node=>{let b=node.querySelector('b').getBoundingClientRect(),s=node.querySelector('small').getBoundingClientRect();return{gap:s.top-b.bottom,wind:b.height,gust:s.height}}));if(boxes.length!==7||boxes.some(x=>x.gap<1.9||x.wind<=0||x.gust<=0))throw Error('Overlap '+width+' '+theme+' '+unit+JSON.stringify(boxes));}
if(await page.locator('#root .seven-day-curve-overview>header>span').count())throw Error('Explanation not removed');
// Compare computed, actually painted bars to the regular chart and matching legends.
const metrics=()=>page.evaluate(()=>{const root=document.querySelector('#root'),reference=document.querySelector('#reference'),footer=root.querySelector('.seven-day-curve-footer'),chart=root.querySelector('.seven-day-curve-chart'),box=footer.getBoundingClientRect();
 const fills=container=>[...container.querySelectorAll('.seven-day-curve-rainbar')].map(e=>getComputedStyle(e).fill);
 const items=[...footer.querySelectorAll(':scope>span')].map(e=>{const r=e.getBoundingClientRect(),i=e.querySelector('i'),range=document.createRange();range.selectNode(e.lastChild);const t=range.getBoundingClientRect();return {label:e.textContent,top:r.top,left:r.left,right:r.right,gap:i?t.left-i.getBoundingClientRect().right:null,swatch:i&&getComputedStyle(i).backgroundColor,phase:i?.classList.contains('rain-bars')??false}});
 return {widget:fills(root),reference:fills(reference),items,layout:getComputedStyle(footer).display,wrap:getComputedStyle(footer).flexWrap,font:parseFloat(getComputedStyle(footer).fontSize),left:box.left,right:box.right,below:box.top>=chart.getBoundingClientRect().bottom-1,viewport:innerWidth};
});
const before=await metrics(),legendColors=before.items.filter(x=>x.phase).map(x=>x.swatch);
if(new Set(before.widget).size!==5||JSON.stringify(before.widget)!==JSON.stringify(before.reference)||legendColors.length!==5||legendColors.some(color=>!before.widget.includes(color)))throw Error('Phase parity '+width+' '+theme+' '+JSON.stringify(before));
if(width===360){
 // The separate, non-product design preview reads canonical colors from the
 // same CSSOM, without adopting application layout rules.
 const preview=await page.evaluate(({foundationText,theme})=>{const tokens=window.previewParameterTokens(foundationText,theme),root=getComputedStyle(document.documentElement);const names=['--param-precipitation','--param-precipitation-snow','--param-precipitation-mixed','--param-precipitation-freezing','--param-precipitation-storm','--param-temperature-min','--param-temperature-max','--param-wind','--param-gust'];return {count:Object.keys(tokens).length,mismatches:names.filter(key=>!tokens[key]||tokens[key]!==root.getPropertyValue(key).trim())};},{foundationText,theme});
 if(preview.count<9||preview.mismatches.length)throw Error('Design preview canonical parameter tokens '+theme+' '+JSON.stringify(preview));
 console.log('Design preview '+theme+': canonical phase and parameter tokens');
}
if(before.layout!=='flex'||before.wrap!=='wrap'||before.font<10||!before.below||before.items.some(item=>item.left<before.left-1||item.right>before.right+1||(item.gap!==null&&(item.gap<3||item.gap>9))))throw Error('Legend geometry '+width+' '+theme+' '+JSON.stringify(before));
// Narrow previews intentionally scroll the export canvas (min-width:640px); use the actual footer width.
if(before.right-before.left>=500&&!before.items.some((item,index)=>index>0&&Math.abs(item.top-before.items[index-1].top)<2))throw Error('Legend does not use available horizontal space '+width+' '+theme);
// The independently selected widget theme must not inherit the opposite app palette.
await page.evaluate(theme=>document.documentElement.dataset.theme=theme==='light'?'dark':'light',theme);
const opposite=await metrics();
if(JSON.stringify(opposite.widget)!==JSON.stringify(before.widget)||JSON.stringify(opposite.reference)===JSON.stringify(before.reference)||JSON.stringify(opposite.items.filter(x=>x.phase).map(x=>x.swatch))!==JSON.stringify(legendColors))throw Error('Independent widget palette '+width+' '+theme+' '+JSON.stringify(opposite));
await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
if(width===1440&&theme==='light')await page.locator('#root').screenshot({path:'/tmp/mid-widget-c20.png'});
console.log(`${width}px ${theme}: wind/gust, five phase colors, swatches, responsive legend, independent theme`);
}
// Actual Widget -> EnsemblePanel (all three selectable metrics), not a shell
// or manually constructed legend. Six theme/metric pairs at each canvas width.
const keys=['--bg','--surface','--text','--muted','--param-precipitation','--param-temperature-min','--param-temperature-max','--param-wind','--param-gust','--param-sunshine'];
for(const width of [390,768,1440])for(const theme of ['light','dark'])for(const [metric,legendClass,plotClass] of [['temperature','trend-legend','ensemble-temp-plot'],['precipitation','rain-legend','ensemble-rain-plot'],['wind','wind-legend','ensemble-wind-plot']]){
 await page.setViewportSize({width,height:1000});
 await page.setContent(`<html data-mid-design='next' data-theme='${theme}'><meta name='viewport' content='width=device-width,initial-scale=1'><style>${css}</style><body><div id='ensemble-root'></div></body></html>`);
 await page.addScriptTag({content:result.outputFiles.find(file=>file.path.endsWith('.js')).text});
 const expected=await page.evaluate(keys=>keys.map(key=>getComputedStyle(document.documentElement).getPropertyValue(key).trim()),keys);
 await page.evaluate(([metric,theme])=>window.renderEnsemble(metric,theme),[metric,theme]);
 const chart=page.locator('.weatherwidget .ensemble-chart-'+metric);
 await chart.locator('.'+plotClass+' svg.recharts-surface').first().waitFor({state:'visible',timeout:15000});
 await page.evaluate(theme=>document.documentElement.dataset.theme=theme==='light'?'dark':'light',theme);
 const measured=await chart.evaluate((node,{keys,legendClass,plotClass})=>{
  const widget=node.closest('.weatherwidget'),legend=node.querySelector('.'+legendClass),plot=node.querySelector('.'+plotClass),box=legend.getBoundingClientRect(),sty=getComputedStyle(legend),wsty=getComputedStyle(widget);
  const items=[...legend.children].filter(e=>e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect(),i=e.querySelector('i');return{left:r.left,right:r.right,top:r.top,gap:getComputedStyle(e).columnGap,swatch:i&&getComputedStyle(i).backgroundColor}});
  const paintedBars=[...plot.querySelectorAll('.recharts-bar-rectangle path,.recharts-bar-rectangle rect')].map(e=>getComputedStyle(e).fill);
  return{tokens:keys.map(key=>wsty.getPropertyValue(key).trim()),background:wsty.backgroundColor,below:box.top>=plot.getBoundingClientRect().bottom-1,wrap:sty.flexWrap,display:sty.display,left:box.left,right:box.right,items,barSwatch:legend.querySelector('i.bar')&&getComputedStyle(legend.querySelector('i.bar')).backgroundColor,paintedBars};
 },{keys,legendClass,plotClass});
 if(JSON.stringify(measured.tokens)!==JSON.stringify(expected)||measured.background!==(theme==='light'?'rgb(255, 255, 255)':'rgb(11, 23, 39)'))throw Error('Ensemble independent full theme '+width+' '+theme+' '+metric+' '+JSON.stringify(measured));
 if(!measured.below||measured.wrap!=='wrap'||measured.display!=='flex'||measured.items.length<2||measured.items.some(item=>item.left<measured.left-1||item.right>measured.right+1||parseFloat(item.gap)!==5))throw Error('Ensemble legend geometry '+width+' '+theme+' '+metric+' '+JSON.stringify(measured));
 if(measured.right-measured.left>=400&&!measured.items.some((item,index)=>index>0&&Math.abs(item.top-measured.items[index-1].top)<2))throw Error('Ensemble legend must use available width '+width+' '+theme+' '+metric);
 if(metric==='precipitation'&&(!measured.barSwatch||!measured.paintedBars.includes(measured.barSwatch)))throw Error('Ensemble actual precipitation bar/legend mismatch '+width+' '+theme+' '+JSON.stringify(measured));
 // Actual Legend buttons remain enabled after turning a parameter off.
 // Exercise their real React state and keyboard focus, not the preview shell.
 if(metric==='precipitation'){
  const toggles=chart.locator('.rain-legend button[aria-pressed]');
  if(await toggles.count()!==2)throw Error('Expected two real precipitation legend toggles');
  for(let index=0;index<2;index++){
   const toggle=toggles.nth(index);
   await toggle.focus();
   await page.keyboard.press('Shift+Tab');
   await page.keyboard.press('Tab');
   if(!await toggle.evaluate(node=>document.activeElement===node&&node.matches(':focus-visible')))throw Error('Legend keyboard focus lost '+width+' '+theme+' '+index);
   if(await toggle.getAttribute('aria-pressed')!=='true')throw Error('Unexpected initial rain legend state');
   await page.keyboard.press(index===0?'Space':'Enter');
   await page.waitForFunction(({index})=>document.querySelectorAll('.weatherwidget .ensemble-chart-precipitation .rain-legend button[aria-pressed]')[index]?.getAttribute('aria-pressed')==='false',{index});
   const state=await toggle.evaluate(node=>{
    const css=getComputedStyle(node),widget=node.closest('.weatherwidget');
    // Resolve computed CSS colors through the browser, including color(srgb ...).
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const rgba=value=>{ctx.clearRect(0,0,1,1);ctx.fillStyle='#000';ctx.fillStyle=value;ctx.fillRect(0,0,1,1);const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;return [r,g,b,a/255]};
    const over=(fg,bg)=>fg.slice(0,3).map((value,i)=>value*fg[3]+bg[i]*(1-fg[3]));
    const chain=[];for(let e=node;e&&e!==widget;e=e.parentElement)chain.unshift(e);
    let background=rgba(getComputedStyle(widget).backgroundColor).slice(0,3);
    for(const element of chain) background=over(rgba(getComputedStyle(element).backgroundColor),background);
    const lum=color=>color.reduce((sum,value,i)=>{const v=value/255;return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)},0);
    const contrast=color=>{const fg=rgba(color);fg[3]*=Number(css.opacity);const a=lum(over(fg,background)),b=lum(background);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
    return{focused:document.activeElement===node&&node.matches(':focus-visible'),opacity:Number(css.opacity),outline:css.outlineStyle,outlineWidth:parseFloat(css.outlineWidth),focusContrast:contrast(css.outlineColor),textContrast:contrast(css.color),decoration:css.textDecorationLine,pressed:node.getAttribute('aria-pressed')};
   });
   if(!state.focused||state.pressed!=='false'||state.opacity!==1||state.outline==='none'||state.outlineWidth<2||state.focusContrast<3||state.textContrast<4.5||!state.decoration.includes('line-through'))throw Error('Inactive legend contrast/focus '+width+' '+theme+' '+index+' '+JSON.stringify(state));
   console.log(`Inactive rain legend ${width}px ${theme} #${index+1}: text ${state.textContrast.toFixed(3)}:1, focus ${state.focusContrast.toFixed(3)}:1`);
   await page.keyboard.press(index===0?'Enter':'Space');
   await page.waitForFunction(({index})=>document.querySelectorAll('.weatherwidget .ensemble-chart-precipitation .rain-legend button[aria-pressed]')[index]?.getAttribute('aria-pressed')==='true',{index});
   if(!await toggle.evaluate(node=>document.activeElement===node&&!getComputedStyle(node).textDecorationLine.includes('line-through')))throw Error('Legend active indicator or keyboard focus not restored on re-enable');
  }
  console.log(`Ensemble precipitation ${width}px ${theme}: enabled inactive legend keyboard, text and focus contrast`);
 }
 // Exercise the real plotted day navigation; the export-preview shell does not mount this chart.
 const hit=chart.locator('[data-mid-ensemble-desktop-hit-area="'+metric+'"]');
 const guide=chart.locator('.ensemble-desktop-pointer-guide');
 const tooltip=page.locator('[data-mid-desktop-ensemble-tooltip="true"]');
 await hit.focus();
 await page.keyboard.press('Shift+Tab');
 await page.keyboard.press('Tab');
 const focus=await hit.evaluate(node=>{const style=getComputedStyle(node);return document.activeElement===node&&node.matches(':focus-visible')&&style.outlineStyle!=='none'&&parseFloat(style.outlineWidth)>=2});
 if(!focus)throw Error('Actual ensemble plot keyboard focus '+width+' '+theme+' '+metric);
 const guideLeft=()=>guide.evaluate(node=>parseFloat(node.style.left));
 const waitGuide=(reference,relation)=>page.waitForFunction(({metric,reference,relation})=>{
  const node=document.querySelector('.weatherwidget .ensemble-chart-'+metric+' .ensemble-desktop-pointer-guide');
  if(!node)return false;const left=parseFloat(node.style.left);
  return relation==='after'?left>reference+1:relation==='before'?left<reference-1:Math.abs(left-reference)<1;
 },{metric,reference,relation},{timeout:5000});
 await page.keyboard.press('Home');
 await tooltip.waitFor({state:'visible',timeout:5000});
 await guide.waitFor({state:'visible',timeout:5000});
 const first=await guideLeft(),firstText=await tooltip.innerText();
 if(!Number.isFinite(first)||!firstText.trim())throw Error('Actual ensemble first day unavailable');
 await page.keyboard.press('End');
 await waitGuide(first,'after');
 const last=await guideLeft(),lastText=await tooltip.innerText();
 if(firstText===lastText)throw Error('Actual ensemble tooltip day did not change '+metric);
 await page.keyboard.press('ArrowLeft');
 await waitGuide(last,'before');
 const previous=await guideLeft();
 if(previous<=first)throw Error('Actual ensemble arrow did not select an intermediate day '+metric);
 await page.keyboard.press('ArrowRight');
 await waitGuide(last,'same');
 await page.keyboard.press('Home');
 await waitGuide(first,'same');
 await page.keyboard.press('Escape');
 await tooltip.waitFor({state:'hidden',timeout:5000});
 await guide.waitFor({state:'hidden',timeout:5000});
 if(!await hit.evaluate(node=>document.activeElement===node))throw Error('Actual ensemble plot focus lost on Escape '+metric);
 console.log('Ensemble plot keyboard '+metric+' '+width+'px '+theme+': Tab / Shift+Tab / Home / End / ArrowLeft / ArrowRight / Escape, actual tooltip and focus');
 console.log(`Ensemble ${metric} ${width}px ${theme}: actual plot, independent theme, wrapped legend, swatch spacing`);
}
if(errors.length)throw Error(errors.join('\n'));}finally{await browser.close()}
