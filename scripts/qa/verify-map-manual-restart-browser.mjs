/** Real React/MapLibre manual restart regression.
 * Run from repository root: node scripts/qa/verify-map-manual-restart-browser.mjs
 * Requires locked MID dependencies and existing Playwright 1.56.1.
 * Real context loss with synthetic geometry; no automatic-restore/device claim.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,realpathSync,rmSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {resolve,join,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';

const root=process.cwd(),out=mkdtempSync(join(tmpdir(),'mid-native-resize-'));
const corePath=join(root,'src/MapLibreCore.tsx'),candidate=readFileSync(corePath,'utf8');

const base='0d742f209fb4d04af0a1651203101230fcb5b197';
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const {chromium}=await import(pathToFileURL(join(dirname(dirname(cli)),'playwright/index.mjs')).href);
const fixture=`import React,{useEffect,useState}from'react';import{createRoot}from'react-dom/client';import{MidMapLibre,useMidMap,MapCenter,MapFitBounds,GeoJsonLayers}from'./src/MapLibreCore';
window.qa={maps:[],status:[]};const data={type:'Feature',properties:{value:0},geometry:{type:'Point',coordinates:[11,47]}};
function Probe(){const map=useMidMap();useEffect(()=>{window.qa.map=map;window.qa.maps.push(map)},[map]);return <GeoJsonLayers id='point' data={data} layers={[{id:'dot',type:'circle',paint:{'circle-radius':8,'circle-color':'#087f50'}}]}/>}
function Harness(){const[place,setPlace]=useState(7.6);window.qa.navigate=()=>setPlace(9);return <MidMapLibre center={[51.96,place]} zoom={5} className='map' onStatus={s=>window.qa.status.push(s)}><MapCenter latitude={51.96} longitude={place} zoom={5}/>{place===7.6&&<MapFitBounds south={50} west={6} north={53} east={9} maxZoom={6}/>}<Probe/></MidMapLibre>};createRoot(document.getElementById('root')).render(<Harness/>);`;
const css=readFileSync(join(root,'node_modules/maplibre-gl/dist/maplibre-gl.css'),'utf8');
const server=createServer((req,res)=>{if(req.url==='/'){res.setHeader('content-type','text/html');res.end(`<style>${css}body{margin:0}.map{width:100%;height:300px}.map-availability-error{position:absolute;z-index:10;background:white}</style><div id='root'></div><script type='module' src='/qa.js'></script>`)}else if(['/qa.js','/worker.js'].includes(req.url)){res.setHeader('content-type','application/javascript');res.end(readFileSync(join(out,req.url.slice(1))))}else{res.statusCode=404;res.end()}});
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={schema:'mid.map-manual-restart.v1',base,rows:[]};
try{
 await build({entryPoints:[join(root,'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs')],bundle:true,format:'iife',outfile:join(out,'worker.js'),logLevel:'silent'});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 for(const [variant,source]of[['stable',execFileSync('git',['show',base+':src/MapLibreCore.tsx'],{encoding:'utf8'})],['candidate',candidate]]){
  await build({stdin:{contents:fixture,resolveDir:root,loader:'tsx'},bundle:true,jsx:'automatic',format:'esm',outfile:join(out,'qa.js'),loader:{'.css':'empty'},logLevel:'silent',plugins:[{name:'exact-core',setup(b){b.onLoad({filter:/[/\\]MapLibreCore\.tsx$/},()=>({contents:source,loader:'tsx',resolveDir:join(root,'src')}));b.onResolve({filter:/\?worker&url$/},()=>({path:'worker',namespace:'qa-worker'}));b.onLoad({filter:/.*/,namespace:'qa-worker'},()=>({contents:"export default '/worker.js'",loader:'js'}))}}]});
  for(const [width,height,dpr]of[[320,568,1],[390,844,3],[844,390,2],[834,1112,2],[1440,900,1]]){
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr});
   try{const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/');try{await page.waitForFunction(()=>window.qa.map?.loaded())}catch(e){console.log('INIT',errors,await page.evaluate(()=>({qa:window.qa?.status,text:document.body.innerText,map:!!window.qa?.map})));throw e}
    const cycles=[];for(let i=0;i<2;i++){
     await page.evaluate(()=>window.qa.map.jumpTo({center:[11,47],zoom:7.25,bearing:12,pitch:25}));await page.waitForTimeout(100);
     const before=await page.evaluate(()=>({center:window.qa.map.getCenter().toArray(),zoom:window.qa.map.getZoom(),bearing:window.qa.map.getBearing(),pitch:window.qa.map.getPitch()}));
     await page.evaluate(()=>{const gl=window.qa.map.getCanvas().getContext('webgl2');const ext=gl.getExtension('WEBGL_lose_context');if(!ext)throw Error('Real context-loss extension unavailable');ext.loseContext()});
     await page.getByRole('button',{name:'Karte erneut starten'}).waitFor();const text=await page.locator('.map-availability-error').innerText();
     await page.getByRole('button',{name:'Karte erneut starten'}).click();await page.waitForFunction(()=>window.qa.map?.loaded()&&!document.querySelector('.map-availability-error'));await page.waitForTimeout(150);
     const after=await page.evaluate(()=>({center:window.qa.map.getCenter().toArray(),zoom:window.qa.map.getZoom(),bearing:window.qa.map.getBearing(),pitch:window.qa.map.getPitch(),canvasCount:document.querySelectorAll('.maplibregl-canvas').length,feature:window.qa.map.queryRenderedFeatures(window.qa.map.project([11,47]),{layers:['point-dot']}).map(f=>f.properties.value)}));
     const cameraPreserved=Math.abs(before.center[0]-after.center[0])<1e-7&&Math.abs(before.center[1]-after.center[1])<1e-7&&['zoom','bearing','pitch'].every(k=>Math.abs(before[k]-after[k])<1e-7);
     const transientMessage=text.includes('Grafikverbindung wurde unterbrochen')&&!text.includes('stellt die benötigte Grafikunterstützung nicht bereit');
     if(variant==='candidate'){assert.ok(cameraPreserved,'Camera must survive child MapCenter/MapFitBounds remount');assert.ok(transientMessage);assert.deepEqual(after.feature,[0]);}
     else{assert.equal(cameraPreserved,false);assert.equal(transientMessage,false);}
     assert.equal(after.canvasCount,1);cycles.push({before,after,cameraPreserved,transientMessage});
    }
    await page.evaluate(()=>window.qa.map.getCanvas().getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await page.getByRole('button',{name:'Karte erneut starten'}).waitFor();await page.evaluate(()=>{document.querySelector('.map-availability-error button').click();window.qa.navigate()});await page.waitForFunction(()=>window.qa.map?.loaded()&&Math.abs(window.qa.map.getCenter().lng-9)<1e-7);await page.waitForTimeout(150);assert.ok(Math.abs((await page.evaluate(()=>window.qa.map.getCenter().lng))-9)<1e-7,'New location selection during restart supersedes retry snapshot');assert.deepEqual(errors,[]);
    report.rows.push({variant,width,height,dpr,cycles,navigationDuringRestart:true,sourceSha256:createHash('sha256').update(source).digest('hex')});console.log('PASS',variant,width,height,dpr,'real WebGL loss/restart x3 + child centering + new navigation during restart');
   }finally{await context.close()}
  }
 }
 mkdirSync('artifacts/map-restart',{recursive:true});writeFileSync('artifacts/map-restart/report.json',JSON.stringify(report,null,2)+'\n');console.log('PASS 10 browser profiles, 30 real context losses; scoped manual restart only, no automatic restore/device claim');
}finally{await browser.close();await new Promise(r=>server.close(r));rmSync(out,{recursive:true,force:true})}
