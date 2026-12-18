/** Real React/MapLibre browser regression for optional fitBounds maxZoom.
 * Run from repository root: node scripts/qa/verify-map-bounds-options-browser.mjs
 * Requires locked MID dependencies and existing Playwright 1.56.1.
 * Synthetic geometry and Chromium/SwiftShader; no physical-device claim.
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

const css=readFileSync(join(root,'node_modules/maplibre-gl/dist/maplibre-gl.css'),'utf8');
const server=createServer((req,res)=>{if(req.url==='/'){res.setHeader('content-type','text/html');res.end(`<style>${css}body{margin:0}.map{width:100%;height:300px}</style><div id='root'></div><script type='module' src='/qa.js'></script>`)}else if(['/qa.js','/worker.js'].includes(req.url)){res.setHeader('content-type','application/javascript');res.end(readFileSync(join(out,req.url.slice(1))))}else{res.statusCode=404;res.end()}});
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const rows=[];
try{await build({entryPoints:[join(root,'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs')],bundle:true,format:'iife',outfile:join(out,'worker.js'),logLevel:'silent'});await new Promise(r=>server.listen(0,'127.0.0.1',r));
for(const [variant,source]of[['stable',execFileSync('git',['show',base+':src/MapLibreCore.tsx'],{encoding:'utf8'})],['candidate',candidate]])for(const maxZoom of[null,0,6]){
const fixture=`import React,{useEffect}from'react';import{createRoot}from'react-dom/client';import{MidMapLibre,useMidMap,MapFitBounds}from'./src/MapLibreCore';window.qa={};function Probe(){const map=useMidMap();useEffect(()=>{window.qa.map=map},[map]);return <MapFitBounds south={50} west={6} north={53} east={9} ${maxZoom===null?'':`maxZoom={${maxZoom}}`}/>};createRoot(document.getElementById('root')).render(<MidMapLibre center={[51.5,7.5]} zoom={3} minZoom={0} className='map'><Probe/></MidMapLibre>);`;
await build({stdin:{contents:fixture,resolveDir:root,loader:'tsx'},bundle:true,jsx:'automatic',format:'esm',outfile:join(out,'qa.js'),loader:{'.css':'empty'},logLevel:'silent',plugins:[{name:'exact-core',setup(b){b.onLoad({filter:/[/\\]MapLibreCore\.tsx$/},()=>({contents:source,loader:'tsx',resolveDir:join(root,'src')}));b.onResolve({filter:/\?worker&url$/},()=>({path:'worker',namespace:'qa-worker'}));b.onLoad({filter:/.*/,namespace:'qa-worker'},()=>({contents:"export default '/worker.js'",loader:'js'}))}}]});
for(const[width,height,dpr]of[[320,568,1],[390,844,3],[844,390,2],[1440,900,1]]){
const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr});try{const page=await context.newPage();page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.waitForFunction(()=>window.qa.map);await page.waitForTimeout(150);
const state=await page.evaluate(()=>{const m=window.qa.map,c=m.getCenter();return{center:c.toArray(),zoom:m.getZoom(),loaded:m.loaded(),corners:[[6,50],[9,53]].map(p=>{try{const q=m.project(p);return[q.x,q.y]}catch{return null}})}});
if(variant==='stable'&&maxZoom===null){assert.ok(errors.some(x=>x.includes('Invalid LngLat')),'Baseline must reproduce omitted-option failure');}else{assert.deepEqual(errors,[]);assert.ok(state.center.every(Number.isFinite)&&Number.isFinite(state.zoom)&&state.loaded);if(maxZoom!==null)assert.ok(state.zoom<=maxZoom+1e-7);for(const p of state.corners)assert.ok(p&&p.every(Number.isFinite)&&p[0]>=21&&p[0]<=width-21&&p[1]>=21&&p[1]<=279,'Native bounds remain within padding');}
rows.push({variant,maxZoom,width,height,dpr,state,errors,sourceSha256:createHash('sha256').update(source).digest('hex')});console.log('PASS',variant,'maxZoom',maxZoom,width,'errors',errors.length,'zoom',state.zoom);
}finally{await context.close()}}
}mkdirSync('artifacts/map-bounds',{recursive:true});writeFileSync('artifacts/map-bounds/report.json',JSON.stringify({schema:'mid.map-bounds-option.v1',base,rows},null,2)+'\n');console.log('PASS 24 real MapLibre browser profiles; baseline omitted-option regression reproduced, candidate all 12 valid');
}finally{await browser.close();await new Promise(r=>server.close(r));rmSync(out,{recursive:true,force:true})}
