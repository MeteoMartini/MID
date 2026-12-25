// Synthetic admission fixtures exercise actual consumers. This is NOT a live source qualification.
import {browserCases,runBrowserCases} from './lib/browserCasePool.mjs';
import assert from 'node:assert/strict';
import {assertFourteenReflow,exerciseFourteenModes} from './lib/fourteen-reflow-browser-qa.mjs';
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {readFileSync,realpathSync,mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const require=createRequire(path.join(process.cwd(),'package.json'));
const {build}=require('esbuild');
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const {chromium}=createRequire(cli)('playwright');
const directory=process.env.MID_APR_QA_DIR??'/tmp/mid-apr-20261219';mkdirSync(directory,{recursive:true});
const entry=`import React from'react';import{createRoot}from'react-dom/client';import{ForecastWorkspace}from'./src/design-recoding/ForecastWorkspace';import{FourteenDayDevelopment}from'./src/FourteenDayDevelopment';import{Widget}from'./src/WidgetGenerator';
const now=Date.UTC(2027,0,1);Date.now=()=>now;const loc={id:1,slug:'synthetic-location',latitude:50,longitude:7,name:'Bad Homburg vor der Höhe · sehr langer Ortsteilname'};
// Short lead, wide and coarse long-range spans, a single value without members, and Missing Data.
const spans=[{low:1.2,high:5.6,members:40,families:3},{low:0,high:111.4,members:40,families:3},undefined];
const dates=['2027-01-02','2027-01-03','2027-01-09','2027-01-10'],days=dates.map((date,i)=>({date,min:0,max:10,code:61,precipitation:i===3?NaN:3,precipitationAvailable:i!==3,probability:70,wind:10,gust:20,direction:270,sunshineDuration:3600,uvMax:1})),ensemble=dates.map((date,i)=>({date,...(i===3?{}:{precipitationRange:spans[i]})})),series=days.map((day,i)=>({...day,bestMatchAvailable:i!==3,precipitationRange:ensemble[i].precipitationRange,meanDayTemperature:5,regimeText:'Regen',bestMax:10,bestMin:0,maxLow:8,maxHigh:12,maxQ25:9,maxQ75:11,minLow:-2,minHigh:2,minQ25:-1,minQ75:1,ensembleAvailable:false,assessment:{confidenceScore:70,agreement:'high',dataQuality:'good',limiting:[],parameters:[],complete:true},bestPrecipitation:day.precipitation,bestPrecipitationProbability:70,bestWind:10,bestGust:20,precipitationLow:0,precipitationHigh:15,windLow:5,windHigh:15,gustLow:10,gustHigh:30,weatherLabel:'Regen'}));
window.renderQA=(kind,theme)=>{const props={days,ensemble,hours:[],unit:'kn',location:loc,timezone:'UTC',onModeChange:()=>{},onOpenDay:()=>{}};createRoot(document.getElementById('root')).render(<main className='app forecast-cockpit'>{kind==='widget'?<Widget loc={loc} days={days} ensemble={ensemble} hours={[]} minutes15={[]} unit='kn' timezone='UTC' ensemblePanel={null} onEnsembleRequested={()=>{}} urlExport={{location:loc,view:'cards',days:5,theme,temperatureColors:'ecmwf',showRain:true,showWind:true,showSunshine:true,showSkybar:true,showHazards:false}}/>:kind.startsWith('fourteen')?<FourteenDayDevelopment series={series} timezone='UTC'/>:<ForecastWorkspace {...props} horizon={7} forecastContext={{location:loc,timeZone:'UTC',now}} onHorizonChange={()=>{}} onSelectDay={()=>{}} showHorizonSwitch={false}/>}</main>);};`;
const bundle=await build({stdin:{contents:entry,resolveDir:process.cwd(),loader:'tsx'},bundle:true,format:'iife',write:false,jsx:'automatic',loader:{'.css':'css'},outdir:path.join(process.cwd(),'.mid-apr-browser-bundle'),define:{'process.env.NODE_ENV':'"production"','import.meta.env':'{}'}});
const css=['midPresentation.css','midDesignWeFourteen.css','midC28MapPhase.css'].map(f=>readFileSync('src/'+f,'utf8')).join('\n')+'\n'+bundle.outputFiles.filter(file=>file.path.endsWith('.css')).map(file=>file.text).join('\n');
const server=createServer((_,response)=>{response.setHeader('Content-Type','text/html');response.end('<!doctype html><html><body></body></html>');});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.MID_CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox']});
const results=[];
try{await runBrowserCases(browserCases([320,390,844,1440],['light','dark'],[1,2],['standard','table','fourteen','fourteen-table','widget']),async([width,theme,scale,kind])=>{
 if(process.env.MID_APR_QA_CASE&&[width,theme,scale,kind].join('/')!==process.env.MID_APR_QA_CASE)return;
 const page=await browser.newPage({viewport:{width,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin);
 await page.setContent(`<html data-theme='${theme}' data-mid-design='next'><meta name='viewport' content='width=device-width,initial-scale=1'><style>${css}</style><body><div id='root'></div></body></html>`);
 await page.addScriptTag({content:bundle.outputFiles.find(file=>file.path.endsWith('.js')).text});await page.evaluate(([k,t])=>window.renderQA(k,t),[kind,theme]);
 await page.waitForSelector('[data-mid-precipitation-display]');
 if(kind==='table'){await page.getByText('Werte als Tabelle',{exact:true}).click();assert.equal(await page.locator('tbody tr').count(),4);}
 if(kind==='fourteen-table'){const toggle=page.getByRole('button',{name:/^Tabelle\b/});await toggle.click();await page.waitForSelector('[data-mid-fourteen-view=days]');}
 // Actual measured text enlargement, not a viewport-only proxy.
 if(scale!==1)await page.evaluate(()=>{const nodes=[document.body,...document.body.querySelectorAll('*')];const sizes=nodes.map(e=>Number.parseFloat(getComputedStyle(e).fontSize));nodes.forEach((e,i)=>e.style.setProperty('font-size',sizes[i]*2+'px','important'));});
 const controls=kind.startsWith('fourteen')?await assertFourteenReflow(page,{width,theme,scale,kind}):undefined;
 const values=await page.locator('[data-mid-precipitation-display]').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {kind:el.dataset.midPrecipitationDisplay,text:el.textContent,label:el.getAttribute('aria-label'),scroll:el.scrollWidth,client:el.clientWidth,x:r.x,right:r.right,width:r.width};}));
 assert.equal(values.length,4);assert.deepEqual(values.map(x=>x.kind),['range','range','single','unavailable']);
 for(const [index,expected] of ['1–6 mm','0–112 mm','3 mm','–'].entries())assert.ok(values[index].text.includes(expected),JSON.stringify({width,theme,scale,kind,index,expected,values}));
 assert.ok(values.slice(0,2).every(v=>v.label.includes('MID-Punktprognose 3 mm')&&v.label.includes('P10–P90 von 40 Ensemblemitgliedern')&&v.label.includes('nicht kalibriert')));
 // Compact places show one amount only; the separate point belongs to details and the accessible name.
 assert.ok(values.slice(0,2).every(v=>!v.text.includes('ca.')),JSON.stringify({kind,values,reason:'second amount'}));
 assert.ok(!values[3].text.includes('0 mm'));
 if(kind.startsWith('fourteen'))for(const v of values)assert.ok(v.text.includes('70\u00a0%')&&v.label.includes('Niederschlagswahrscheinlichkeit 70 %'));
 assert.deepEqual(errors,[]);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 assert.equal(overflow,false,JSON.stringify({width,theme,scale,kind,values,reason:'page overflow'}));
 if(kind==='widget'){
  const layout=await page.locator('.widgetday').evaluateAll(nodes=>nodes.map(day=>{const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}};const temperatures=day.querySelector('.widgettemps'),metadata=day.querySelector('.widgetmeta');return {day:box(day),temperatures:box(temperatures),values:[...temperatures.children].map(box),metadata:box(metadata),rows:[...metadata.children].map(box),content:[...metadata.children].map(row=>({row:box(row),children:[...row.children].map(box)})),grid:getComputedStyle(day).gridTemplateRows,font:getComputedStyle(day.closest('.weatherwidget')).fontSize};}));
  if(width===320&&scale===2)await page.screenshot({path:path.join(directory,'widget-'+theme+'-320-text2.png'),fullPage:true});
  for(const item of layout){
   assert.ok(item.values[0].bottom<=item.values[1].top+1&&item.values.every(r=>r.left>=item.day.left-1&&r.right<=item.day.right+1),JSON.stringify({width,theme,scale,kind,item,reason:'temperature cells overlap or overflow'}));
   assert.ok(item.content.every(({row,children})=>children.every(r=>r.top>=row.top-1&&r.bottom<=row.bottom+1&&r.left>=row.left-1&&r.right<=row.right+1)),JSON.stringify({width,theme,scale,kind,item,reason:'parameter content overflows its own row'}));
   assert.ok(item.temperatures.bottom<=item.metadata.top+1&&item.rows.every((r,i)=>!i||item.rows[i-1].bottom<=r.top+1),JSON.stringify({width,theme,scale,kind,item,reason:'parameter rows overlap'}));
  }
 }
 // Tables/curves may scroll intentionally; amount text must remain readable inside its own cell.
 for(const value of values)assert.ok(value.scroll<=value.client+1,JSON.stringify({width,theme,scale,kind,value,reason:'amount clipping'}));
 if(width===390&&scale===1)await page.screenshot({path:path.join(directory,kind+'-'+theme+'-390.png'),fullPage:true});
 if(width===320&&scale===2)await page.screenshot({path:path.join(directory,kind+'-'+theme+'-320-text2.png'),fullPage:true});
 if(kind.startsWith('fourteen'))await exerciseFourteenModes(page);
 assert.deepEqual(errors,[],'No runtime errors after view keyboard traversal');
 results.push({width,theme,scale,kind,values,controls});await page.close();if(results.length%10===0)console.log('APR consumer profiles '+results.length+(process.env.MID_APR_QA_CASE?' (filtered case)':'/80'));
 });assert.equal(results.length,process.env.MID_APR_QA_CASE?1:80,'Every requested APR profile must execute');console.log('APR display browser: '+results.length+' actual consumer profiles; synthetic ranges, single value and Missing Data, long place name, light/dark, 320–1440 px, 100%/200% text. No live source admission.');
}finally{writeFileSync(path.join(directory,'report.json'),JSON.stringify(results,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));}
