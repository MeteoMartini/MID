import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync} from 'node:fs';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {build} from 'esbuild';

// One sticky head for place and forecast horizons: nothing may hide it, show through above it or stop beneath it.
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
if(!process.env.MID_BROWSER_EXECUTABLE)execFileSync(process.execPath,[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const {chromium}=createRequire(cli)('playwright'),root=process.cwd(),app=readFileSync('src/App.tsx','utf8');
const navigation=app.slice(app.indexOf('function ForecastHorizonNavigation('),app.indexOf('function EventCenterHeaderButton('));
const bundle=await build({stdin:{contents:`import {useState} from 'react';import {createRoot} from 'react-dom/client';import {SelectedPlaceBar,horizonLongLabelClass,horizonTabsClass} from './src/SelectedPlaceBar';
type ModernForecastHorizon=any;type DashboardModuleSettings=any;type DashboardModuleId=any;
${navigation}
const enabled={'short-term':true,forecast:true,ensemble:true,'long-range':true};
function Fixture(){const[active,setActive]=useState('90m'),[state,setState]=useState({name:'Rheidt',hidden:false,tabs:true});(window as any).qa=(next:any)=>setState(old=>({...old,...next}));
 return <div className="app has-selected-place-bar navigation-bottom-tabs"><header style={{height:120}}>Suche</header><SelectedPlaceBar name={state.name} tracked hidden={state.hidden}>{state.tabs?<ForecastHorizonNavigation active={active as any} settings={{enabled} as any} onNavigate={(id:any)=>{setActive(id);requestAnimationFrame(()=>document.getElementById('target')?.scrollIntoView({block:'start'}))}}/>:null}</SelectedPlaceBar><main><div style={{height:500}}/><section id="target"><h2 style={{margin:0}}>Ziel</h2><button id="inner">Knopf</button></section><div className="section-sticky-controls" id="controls" style={{height:44}}>Umschalter</div><div style={{height:3000}}/></main></div>}
createRoot(document.getElementById('root')!).render(<Fixture/>);`,loader:'tsx',resolveDir:root},bundle:true,format:'iife',jsx:'automatic',write:false,outdir:'out',logLevel:'silent'});
const js=bundle.outputFiles.find(file=>file.path.endsWith('.js')).text,css=readFileSync('src/midPresentation.css','utf8')+bundle.outputFiles.find(file=>file.path.endsWith('.css')).text;
const server=createServer((request,response)=>{response.setHeader('Content-Type',request.url==='/qa.js'?'application/javascript':request.url==='/qa.css'?'text/css':'text/html;charset=utf-8');response.end(request.url==='/qa.js'?js:request.url==='/qa.css'?css:`<!doctype html><html data-mid-design="next" data-theme="dark"><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="stylesheet" href="/qa.css"></head><body><div id="root"></div><script src="/qa.js"></script></body></html>`)});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({headless:true,executablePath:process.env.MID_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox']});let cases=0;
try{for(const design of ['next'])for(const theme of ['light','dark'])for(const [width,height] of [[320,640],[393,852],[852,393],[834,1112],[1440,900]])for(const safe of [0,47]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[],name=`${design} ${theme} ${width}x${height} safe ${safe}`;page.on('pageerror',error=>errors.push(error.message));
 const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:safe,topMax:safe}});
 await page.goto(`http://127.0.0.1:${server.address().port}`);await page.evaluate(([d,t])=>{document.documentElement.dataset.midDesign=d;document.documentElement.dataset.theme=t},[design,theme]);
 const bar=page.locator('.selected-place-bar'),measure=()=>page.evaluate(()=>{const bar=document.querySelector('.selected-place-bar'),b=bar.getBoundingClientRect(),hit=(x,y)=>bar.contains(document.elementFromPoint(x,y));return{top:b.top,bottom:b.bottom,height:b.height,stuck:bar.hasAttribute('data-stuck'),tabs:[...bar.querySelectorAll('.modern-forecast-horizons>button')].map(button=>{const r=button.getBoundingClientRect();return{h:r.height,inside:r.top>=b.top&&r.bottom<=b.bottom+.5&&r.left>=0&&r.right<=innerWidth,hit:hit(r.left+r.width/2,r.top+3)&&hit(r.left+r.width/2,r.bottom-3),cut:button.scrollWidth>button.clientWidth+1}}),place:hit(b.left+b.width/2,b.top+6),overflow:document.documentElement.scrollWidth>innerWidth+1}});
 const rest=await measure();assert.equal(rest.stuck,false,name);
 await page.evaluate(()=>window.scrollTo(0,900.5));await page.waitForFunction(()=>document.querySelector('.selected-place-bar').hasAttribute('data-stuck'));
 const stuck=await measure();assert.ok(Math.abs(stuck.top-safe)<1.5,`${name}: top ${stuck.top}`);assert.equal(stuck.height,rest.height,`${name}: no jump when it sticks`);
 for(const state of [rest,stuck]){assert.equal(state.tabs.length,5);assert.ok(state.tabs.every(tab=>tab.h>=44&&tab.inside&&tab.hit&&!tab.cut),`${name}: tabs ${JSON.stringify(state.tabs)}`);assert.ok(state.place);assert.equal(state.overflow,false,name)}
 const plate=await page.evaluate(()=>{const s=getComputedStyle(document.querySelector('.selected-place-bar'),'::before');return{opacity:s.opacity,bg:s.backgroundColor,left:parseFloat(s.left),right:parseFloat(s.right),top:parseFloat(s.top)}});
 assert.equal(plate.opacity,'1');assert.match(plate.bg,/^rgb\(/,'opaque plate');assert.ok(plate.left<=-width+1&&plate.right<=-width+1,`${name}: edge to edge`);assert.ok(plate.top<=-safe,`${name}: covers the status bar area`);
 const controls=await page.evaluate(()=>{const c=document.querySelector('#controls').getBoundingClientRect();return c.top>=document.querySelector('.selected-place-bar').getBoundingClientRect().bottom-1||getComputedStyle(document.querySelector('#controls')).position!=='sticky'});assert.ok(controls,`${name}: other sticky controls stay below`);
 await page.getByRole('button',{name:'46 Tage',exact:true}).click();
 // Wait for the scroll itself, not a fixed 80 ms: a busy runner may need longer. The assertion stays the same.
 await page.waitForFunction(()=>{const gap=document.querySelector('#target').getBoundingClientRect().top-document.querySelector('.selected-place-bar').getBoundingClientRect().bottom;return gap>=0&&gap<40},undefined,{timeout:5000}).catch(()=>{});
 const target=await page.evaluate(()=>document.querySelector('#target').getBoundingClientRect().top-document.querySelector('.selected-place-bar').getBoundingClientRect().bottom);assert.ok(target>=0&&target<40,`${name}: target ${target}`);
 await page.evaluate(()=>window.qa({name:'Sankt-Andreasberg-Untertürkheim · Ferienhaus der Großeltern'}));
 // First the long name has to be drawn, then the app follows its height with the next frame (ResizeObserver).
 // Both are awaited together, not a fixed 60 ms; the assertion below stays the same.
 await page.waitForFunction(()=>{const bar=document.querySelector('.selected-place-bar');return bar.textContent.includes('Ferienhaus der Großeltern')&&getComputedStyle(document.documentElement).getPropertyValue('--mid-context-bar')===`${Math.ceil(bar.getBoundingClientRect().height)}px`},undefined,{timeout:5000}).catch(()=>{});const long=await measure();assert.equal(long.overflow,false,`${name}: long name`);assert.ok(long.tabs.every(tab=>tab.inside&&tab.hit),`${name}: long name tabs`);
 assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--mid-context-bar')),`${Math.ceil(long.height)}px`,'measured offset follows the wrapped name');
 await page.evaluate(()=>window.qa({hidden:true}));await page.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue('--mid-context-bar')==='',undefined,{timeout:5000}).catch(()=>{});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--mid-context-bar')),'','hidden head leaves no offset');
 assert.deepEqual(errors,[]);cases++;await page.close();
}console.log(`Context bar: ${cases} design/theme/viewport/safe-area cases; tabs never covered, no jump, opaque edge-to-edge plate, targets and sticky controls below.`);
}finally{await browser.close();server.close()}
