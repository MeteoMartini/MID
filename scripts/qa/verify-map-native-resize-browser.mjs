/** Real React + MapLibre + module worker/WebGL resize qualification.
 * Run from repository root with locked dependencies and Playwright 1.56.1:
 * CHROMIUM_PATH=/usr/bin/chromium node scripts/qa/verify-map-native-resize-browser.mjs
 * Optional MID_MAP_RESIZE_BASE_REF enables exact Git-source A/B, never a reconstructed wrapper.
 * This is isolated synthetic map QA, not full-app, native iOS or field-performance evidence.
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
const baseRef=process.env.MID_MAP_RESIZE_BASE_REF;
if(baseRef)assert.match(baseRef,/^[0-9a-f]{40}$/,'A/B needs a full immutable Git SHA');
const variants=[...(baseRef?[['baseline',execFileSync('git',['show',`${baseRef}:src/MapLibreCore.tsx`],{encoding:'utf8'})]]:[]),['candidate',candidate]];
const report={schema:'mid.map-native-resize-qa.v1',baseRef:baseRef??null,synthetic:true,engine:'Chromium',runs:[]};
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const {chromium}=await import(pathToFileURL(join(dirname(dirname(cli)),'playwright/index.mjs')).href);
const fixture=`
import React,{useEffect,useState} from 'react';import{createRoot}from'react-dom/client';
import{Map as GLMap}from'maplibre-gl';
import{MidMapLibre,useMidMap,GeoJsonLayers,HtmlMarker,CanvasOverlay}from'./src/MapLibreCore';
window.qa={calls:0,status:[],clicks:[],paints:0};
const original=GLMap.prototype.resize;GLMap.prototype.resize=function(...args){window.qa.calls++;return original.apply(this,args)};
const point={type:'Feature',properties:{value:0,missing:null},geometry:{type:'Point',coordinates:[7.6,51.96]}};
const layers=[{id:'point',type:'circle',paint:{'circle-radius':12,'circle-color':'#087f50'}}];
function Probe(){const map=useMidMap();useEffect(()=>{window.qa.map=map;},[map]);return <>
 <GeoJsonLayers id='qa' data={point} layers={layers}/>
 <HtmlMarker latitude={51.96} longitude={7.6} anchor='center' className='qa-marker' html='<span>0</span>'/>
 <CanvasOverlay id='qa-overlay' render={(map,canvas)=>{const b=map.getContainer().getBoundingClientRect();canvas.width=Math.ceil(b.width);canvas.height=Math.ceil(b.height);canvas.style.width=b.width+'px';canvas.style.height=b.height+'px';const p=map.project([7.6,51.96]);const c=canvas.getContext('2d');c.fillStyle='#ff0000';c.fillRect(p.x+30,p.y,5,5);window.qa.paints++;}}/>
 </>}
function Harness(){const[mounted,setMounted]=useState(true);window.qa.mount=setMounted;return mounted?<div id='host'><MidMapLibre center={[51.96,7.6]} zoom={5} className='qa-map' onStatus={s=>window.qa.status.push(s)} onClick={(lat,lon)=>window.qa.clicks.push([lat,lon])}><Probe/></MidMapLibre></div>:null}
createRoot(document.getElementById('root')).render(<Harness/>);
`;
const instrument=`
window.qaObservers=[];const Native=window.ResizeObserver;
window.ResizeObserver=class extends Native{
 constructor(cb){super((entries,observer)=>{this.callbacks++;cb(entries,observer)});this.targets=new Set();this.callbacks=0;window.qaObservers.push(this)}
 observe(target,options){this.targets.add(target);return super.observe(target,options)}
 unobserve(target){this.targets.delete(target);return super.unobserve(target)}
 disconnect(){this.targets.clear();return super.disconnect()}
};`;
const css=readFileSync(join(root,'node_modules/maplibre-gl/dist/maplibre-gl.css'),'utf8');
const server=createServer((req,res)=>{
 const name=(req.url??'/').split('?')[0];
 if(name==='/'){res.setHeader('content-type','text/html');res.end(`<!doctype html><meta name='viewport' content='width=device-width,initial-scale=1'><style>${css}\nbody{margin:0}#host{width:100%;height:280px}.qa-map{width:100%;height:100%}.qa-marker{width:12px;height:12px;font:12px sans-serif}</style><div id='root'></div><script type='module' src='/qa.js'></script>`)}
 else if(['/qa.js','/worker.js'].includes(name)){res.setHeader('content-type','application/javascript');res.end(readFileSync(join(out,name.slice(1))))}
 else{res.statusCode=404;res.end()}
});
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
async function settled(page){
 await page.waitForFunction(()=>{
  const m=window.qa.map,c=m?.getCanvas(),host=document.querySelector('.qa-map');
  if(!host||!c||!m.loaded()||!m.getLayer('qa-point'))return false;
  const b=host.getBoundingClientRect(),p=m.project([7.6,51.96]);
  return Math.abs(c.clientWidth-b.width)<1&&Math.abs(c.clientHeight-b.height)<1&&Math.abs(p.x-b.width/2)<1&&Math.abs(p.y-b.height/2)<1&&m.queryRenderedFeatures(p,{layers:['qa-point']}).length===1;
 },{},{timeout:15000});
 // Allow MapLibre's trailing resize throttle and React overlay redraw to finish.
 await page.waitForTimeout(120);
 const value=await page.evaluate(async()=>{
  const m=window.qa.map,c=m.getCanvas(),b=c.getBoundingClientRect(),p=m.project([7.6,51.96]);
  const marker=document.querySelector('.qa-marker').getBoundingClientRect();
  // CanvasOverlay temporarily inserts a fading snapshot before its live canvas.
  const overlay=[...document.querySelectorAll('canvas.qa-overlay')].at(-1);
  const pixel=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('No WebGL render within 5s')),5000);m.once('render',()=>{clearTimeout(timeout);const gl=c.getContext('webgl2'),v=new Uint8Array(4);gl.readPixels(Math.floor(c.width/2),Math.floor(c.height/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,v);resolve([...v])});m.triggerRepaint()});
  return {width:b.width,height:b.height,canvasWidth:c.width,canvasHeight:c.height,ratio:m.getPixelRatio(),center:m.getCenter().toArray(),zoom:m.getZoom(),point:[p.x,p.y],marker:[marker.x+marker.width/2-b.x,marker.y+marker.height/2-b.y],pixel,
   activeObservers:window.qaObservers.filter(o=>[...o.targets].some(t=>t.classList.contains('qa-map'))).length,
   calls:window.qa.calls,paints:window.qa.paints,features:m.queryRenderedFeatures(p,{layers:['qa-point']}).map(f=>f.properties),
   overflow:document.documentElement.scrollWidth>innerWidth+1,overlaySize:overlay?[overlay.width,overlay.height]:null,
   overlayPixel:overlay?[...overlay.getContext('2d').getImageData(Math.floor(p.x+32),Math.floor(p.y+2),1,1).data]:null};
 });
 assert.ok(Math.abs(value.center[0]-7.6)<1e-8&&Math.abs(value.center[1]-51.96)<1e-8);assert.ok(Math.abs(value.zoom-5)<1e-8);
 assert.ok(Math.abs(value.marker[0]-value.point[0])<1&&Math.abs(value.marker[1]-value.point[1])<1,'DOM marker must stay aligned to geographic point');
 assert.deepEqual(value.pixel,[8,127,80,255],'Real module-worker GeoJSON must paint at the map center');
 assert.equal(value.features[0].value,0,'A genuine source zero survives resizing');
 assert.equal(value.overflow,false);assert.ok(value.overlaySize&&value.paints>0,'Actual production CanvasOverlay paints');
 assert.deepEqual(value.overlayPixel,[255,0,0,255],'Overlay must stay aligned after resize');
 assert.ok(Math.abs(value.canvasWidth-value.width*value.ratio)<=1&&Math.abs(value.canvasHeight-value.height*value.ratio)<=1,'DPR backing matches CSS dimensions');
 return value;
}
try{
 await build({entryPoints:[join(root,'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs')],bundle:true,format:'iife',outfile:join(out,'worker.js'),logLevel:'silent'});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 for(const [variant,source] of variants){
  await build({stdin:{contents:fixture,resolveDir:root,loader:'tsx'},bundle:true,jsx:'automatic',format:'esm',outfile:join(out,'qa.js'),loader:{'.css':'empty'},logLevel:'silent',plugins:[{name:'exact-source-and-worker',setup(b){
   b.onLoad({filter:/[/\\]MapLibreCore\.tsx$/},()=>({contents:source,loader:'tsx',resolveDir:join(root,'src')}));
   b.onResolve({filter:/\?worker&url$/},()=>({path:'worker',namespace:'qa-worker'}));
   b.onLoad({filter:/.*/,namespace:'qa-worker'},()=>({contents:"export default '/worker.js'",loader:'js'}));
  }}]});
  for(const [width,height,dpr] of [[320,568,1],[390,844,3],[430,932,3],[844,390,2],[834,1112,2],[1024,768,2],[1440,900,1]]){
   for(const scheme of ['light','dark']){
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,colorScheme:scheme});
    try{
     await context.addInitScript({content:instrument});const page=await context.newPage(),errors=[];
     page.setDefaultTimeout(15000);page.setDefaultNavigationTimeout(15000);
     page.on('pageerror',e=>errors.push(e.message));
     await page.goto(`http://127.0.0.1:${server.address().port}/`);
     console.log(`START ${variant} ${width} ${scheme}`);
     const initial=await settled(page),steps=[];
     const expected=variant==='baseline'?2:1;assert.equal(initial.activeObservers,expected);
     for(const [w,h] of [[width-40,210],[Math.max(180,width-80),330],[width-40,210]]){
      await page.evaluate(([w,h])=>{const host=document.getElementById('host');host.style.width=w+'px';host.style.height=h+'px'},[w,h]);steps.push(await settled(page));
     }
     for(let i=0;i<3;i++){
      await page.evaluate(()=>document.getElementById('host').style.display='none');await page.waitForTimeout(120);
      await page.evaluate(()=>document.getElementById('host').style.display='block');steps.push(await settled(page));
     }
     console.log('CSS and hide/show passed');
     await page.evaluate(()=>document.getElementById('host').style.width='100%');
     await page.setViewportSize({width:height,height:width});steps.push(await settled(page));
     await page.evaluate(()=>{window.qa.map.setPixelRatio(1.5)});steps.push(await settled(page));
     await page.evaluate(()=>window.qa.map.setPixelRatio(null));steps.push(await settled(page));
     console.log('orientation and explicit DPR override passed');
     const c=page.locator('.maplibregl-canvas'),box=await c.boundingBox(),clickAt={x:box.width/2+40,y:box.height/2};
     const expectedClick=await page.evaluate(p=>window.qa.map.unproject([p.x,p.y]).toArray(),clickAt);
     await c.click({position:clickAt,timeout:5000});
     await page.waitForFunction(()=>window.qa.clicks.length===1,null,{timeout:5000});
     const clicks=await page.evaluate(()=>window.qa.clicks);assert.ok(Math.abs(clicks[0][0]-expectedClick[1])<.01&&Math.abs(clicks[0][1]-expectedClick[0])<.01);
     const calls=await page.evaluate(()=>window.qa.calls);
     await page.evaluate(()=>window.qa.mount(false));await page.waitForFunction(()=>document.querySelectorAll('.maplibregl-canvas').length===0);
     await page.waitForTimeout(120);
     const disposed=await page.evaluate(()=>({calls:window.qa.calls,observed:window.qaObservers.reduce((n,o)=>n+o.targets.size,0)}));
     await page.setViewportSize({width,height});await page.waitForTimeout(120);
     assert.equal(await page.evaluate(()=>window.qa.calls),disposed.calls,'Removed map must never resize');assert.equal(disposed.observed,0,'Every observer is disconnected');
     await page.evaluate(()=>window.qa.mount(true));const remounted=await settled(page);assert.equal(remounted.activeObservers,expected);
     assert.deepEqual(errors,[]);
     report.runs.push({variant,width,height,dpr,scheme,sourceSha256:createHash('sha256').update(source).digest('hex'),initial,steps,calls,disposed,remounted});
     console.log(`PASS ${variant} ${width}x${height} DPR${dpr} ${scheme}: CSS, hide/show, orientation, explicit pixel-ratio change, WebGL pixel, marker, click, overlay, cleanup/remount; observers=${expected}, resize calls=${calls}`);
    }finally{await context.close()}
   }
  }
 }
 if(baseRef)for(const run of report.runs.filter(r=>r.variant==='candidate')){
  const before=report.runs.find(r=>r.variant==='baseline'&&r.width===run.width&&r.scheme===run.scheme);
  assert.ok(run.calls<before.calls,'Native-only candidate must remove measured duplicate resize work');
 }
 const destination=resolve(process.env.MID_MAP_RESIZE_REPORT??'artifacts/map-native-resize/report.json');mkdirSync(dirname(destination),{recursive:true});writeFileSync(destination,JSON.stringify(report,null,2)+'\n');
 console.log(`PASS ${report.runs.length} real Chromium scenarios. Report: ${destination}. No full-app/native-iOS/field-performance claim.`);
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));rmSync(out,{recursive:true,force:true})}
