import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import {midCssQaBrowserExecutable} from './lib/cssQaBrowserExecutable.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),require=createRequire(import.meta.url);
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{cwd:root,encoding:'utf8'}).trim());
const {chromium}=require(join(dirname(cli),'index.js'));
const executablePath=midCssQaBrowserExecutable();
if(!executablePath)execFileSync('node',[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const server=await createServer({root,server:{host:'127.0.0.1',port:0,watch:null}});
const out=process.env.MID_DESIGN_QA_OUTPUT||join(process.env.RUNNER_TEMP||'/tmp','mid-forecast-integration');mkdirSync(out,{recursive:true});
const results=[];let browser;
try{
 await server.listen();browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']});
 console.log('Actual ForecastCockpit / ForecastWorkspace browser:',browser.version(),executablePath||'pinned Playwright Chromium');
 const base=`http://127.0.0.1:${server.httpServer.address().port}/tests/visual/forecast-workspace-integration.html`;
 for(const [width,height]of[[320,640],[390,844],[768,1024],[1024,768],[1440,900]])for(const theme of ['light','dark'])for(const scale of [1,2]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
  await page.goto(base);await page.locator('[data-mid-recoding-forecast]').waitFor();
  await page.evaluate(({theme,scale})=>{document.documentElement.dataset.theme=theme;document.documentElement.style.fontSize=16*scale+'px';},{theme,scale});
  const workspace=page.locator('[data-mid-recoding-forecast]'),days=workspace.locator('[aria-label="Tagesprognosen"] > div > button');
  assert.equal(await workspace.count(),1,'One shared renderer');assert.equal(await days.count(),7);
  assert.equal(await workspace.getByRole('region',{name:'Profi-Informationen'}).count(),0,'Premium default');
  await days.nth(2).click();assert.equal(await days.nth(2).getAttribute('aria-expanded'),'true','First tap expands');
  await page.locator('[data-canonical-hourly="2026-12-22"]').waitFor();
  assert.match(await days.nth(2).innerText(),/3–5 cm/,'Native snow phase class remains separate');
  await workspace.getByRole('button',{name:'Niederschlag',exact:true}).click();
  await workspace.locator('[data-signal-series="amount"] [role="button"]').nth(2).click();
  assert.match(await workspace.locator('[data-horizon-signal] [role="status"]').innerText(),/5–10 mm.*keine Unsicherheitsgrenzen/s);
  await page.locator('.cockpit-tabs > button').nth(1).click();assert.equal(await workspace.count(),1);assert.equal(await days.count(),14);
  assert.equal(await workspace.getByRole('button',{name:'Niederschlag',exact:true}).getAttribute('aria-pressed'),'true','Parameter retained across horizon');
  assert.equal(await days.nth(2).getAttribute('aria-expanded'),'true','Canonical open day retained');
  assert.match(await days.nth(8).innerText(),/–/,'Missing amount remains a gap');
  await days.nth(9).click();assert.equal(await workspace.getByText('Für diesen Tag liegt derzeit kein vollständiges Stundenprofil vor.',{exact:false}).count(),1);
  await workspace.getByText('Werte als Tabelle',{exact:true}).click();
  const tableDate=workspace.locator('tbody button').nth(1);await tableDate.focus();await page.keyboard.press('Enter');
  await page.locator('[data-canonical-hourly="2026-12-21"]').waitFor();
  assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('tabindex')),'-1','Table transfers focus to actual details');
  await page.locator('#test-pro').click();await workspace.getByRole('button',{name:'Modellanalyse öffnen',exact:true}).click();await page.locator('[data-canonical-ensemble]').waitFor();
  await page.locator('#test-pro').click();assert.equal(await page.locator('[data-canonical-ensemble]').count(),0,'Profi slot unmounted on Premium switch');
  await page.locator('#test-location').click();assert.equal(await workspace.locator('[aria-label="Tagesprognosen"] > div > button[aria-expanded="true"]').count(),0,'Context change clears expanded day');
  const metrics=await workspace.evaluate(ws=>{
   const rgb=color=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=color;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data].slice(0,3)},lum=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0),bg=lum(rgb(getComputedStyle(ws).backgroundColor));
   const text=[...ws.querySelectorAll('h2,button,strong,small,summary')].filter(e=>e.getClientRects().length&&e.textContent.trim()),ratios=text.map(e=>{const a=lum(rgb(getComputedStyle(e).color));return{text:e.textContent.trim().slice(0,80),ratio:(Math.max(a,bg)+.05)/(Math.min(a,bg)+.05)}});
   return{overflow:document.documentElement.scrollWidth>innerWidth+1,clippedButtons:[...ws.querySelectorAll('button')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.trim()),minContrast:Math.min(...ratios.map(x=>x.ratio)),lowContrast:ratios.filter(x=>x.ratio<4.5)};
  });
  const record={width,height,theme,scale,...metrics,errors};results.push(record);writeFileSync(join(out,'results.json'),JSON.stringify({scope:'Actual ForecastCockpit and production styles, synthetic fixture; no native-device or VoiceOver claim',results},null,2));
  assert.equal(metrics.overflow,false,JSON.stringify(record));assert.deepEqual(metrics.clippedButtons,[],JSON.stringify(record));assert.ok(metrics.minContrast>=4.5,JSON.stringify(record));assert.deepEqual(errors,[],JSON.stringify(record));
  if(width===390||width===768)await workspace.screenshot({path:join(out,`${width}-${theme}-${scale}.png`)});
  console.log(JSON.stringify(record));await page.close();
 }
}finally{await browser?.close();await server.close();}
