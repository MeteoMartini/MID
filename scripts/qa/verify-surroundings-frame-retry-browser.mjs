import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {realpathSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {build} from 'esbuild';
import {midCssQaBrowserExecutable} from '../lib/cssQaBrowserExecutable.mjs';

// Real React hook, scheduler, catalogue selection, validity and stale-result guards.
// Only transport/index and raster boundaries are controlled; this is NOT GPU,
// original-field integrity, PNG equivalence or live publication qualification.
const root=process.cwd(),require=createRequire(import.meta.url);
const cli=realpathSync(execFileSync('npm',['exec','--yes','--package=playwright@1.56.1','--','which','playwright'],{encoding:'utf8'}).trim());
const {chromium}=require(join(dirname(dirname(cli)),'playwright')),executablePath=midCssQaBrowserExecutable();
if(process.env.GITHUB_ACTIONS==='true'&&!executablePath)execFileSync(process.execPath,[cli,'install','chromium'],{stdio:'inherit',timeout:240000});
const synoptic=[
"export async function loadEstablishedSynopticIndex(){window.__indexReads++;if(window.__mode==='catalogue'&&window.__phase===0)return null;const hours=window.__phase===1?[15,16]:[14,15,16];return {base:'controlled/',index:{models:{'icon-d2':{label:'DWD controlled fixture',run:'2026-12-21T12:00:00Z',frames:[],cloudWeatherFrames:hours.map(hour=>({time:'2026-12-21T'+hour+':00:00Z',file:hour+'.json'}))}}}};}",
"export const loadSynopticIndex=loadEstablishedSynopticIndex;",
"export async function loadSynopticField(base,id,model,ref,signal){if(id!=='icon-d2-ruc')throw Error('unexpected composite fallback');window.__fields.push(Date.parse(ref.time));if(window.__mode==='ruc-stall')await new Promise((_,reject)=>signal.addEventListener('abort',()=>{window.__rucAborted=true;reject(signal.reason)},{once:true}));return {model:id,run:model.run,time:ref.time,lats:[49,52],lons:[6,8],cloud:[50,50,50,50],weather:[3,3,3,3]};}"
].join('\n');
const ruc="export async function loadRucSynopticIndex(){if(window.__mode!=='ruc'&&window.__mode!=='ruc-stall')return null;return {base:'ruc-controlled/',label:'DWD ICON-D2-RUC',run:'2026-12-21T12:00:00Z',frames:[14,15,16].map(hour=>({time:'2026-12-21T'+hour+':00:00Z',file:hour+'.json',cloudWeather:true}))}}";
const native="export async function loadNativeIndex(){return null} export async function loadNativeField(){throw Error('unexpected native fallback')}";
const clouds=[
"export async function loadCloudWeatherField(base,id,model,ref){const time=Date.parse(ref.time);window.__fields.push(time);if(window.__mode==='abort'&&time===window.__t14)await new Promise(resolve=>window.__release14=resolve);if(window.__mode==='retirement'&&time===window.__t14)throw Error('controlled retired original');return {model:id,run:model.run,time:ref.time,lats:[49,52],lons:[6,8],cloud:[50,50,50,50],weather:[3,3,3,3]};}",
"export function cloudWeatherRaster(){return 'data:image/png;base64,controlled-'+window.__fields.length}",
"export function nativeCloudWeatherPair(){throw Error('unexpected native pair')}",
"export function synopticCloudWeather(field){return field}"
].join('\n');
const fixture=[
"import React,{useState} from 'react';import{createRoot}from'react-dom/client';import{useSurroundingsCloudImage}from'./src/currentSurroundingsCloudImage';",
"const t14=Date.parse('2026-12-21T14:00:00Z');window.__t14=t14;Date.now=()=>t14;window.__mode=new URLSearchParams(location.search).get('case');window.__phase=0;window.__indexReads=0;window.__fields=[];",
"function QA(){const[requested,setRequested]=useState(window.__mode==='catalogue'?undefined:t14),[now,setNow]=useState(t14),[lat,setLat]=useState(50);const value=useSurroundingsCloudImage(true,lat,7,now,requested);window.__hook={target:value.target??null,imageTime:value.image?.validTime??null,imageModel:value.image?.modelId??null,imageRun:value.image?.run??null,imageLatitude:value.image?.requestLatitude??null,loading:value.loading,unavailable:value.unavailable,times:value.times};return <main><output>{JSON.stringify(window.__hook)}</output><button type='button' disabled={!value.retry} onClick={value.retry}>Retry</button><button type='button' onClick={()=>setRequested(t14)}>Choose 14UTC</button><button type='button' onClick={()=>setRequested(t14+3600000)}>Choose 15UTC</button><button type='button' onClick={()=>setNow(t14+3600000)}>Next hour</button><button type='button' onClick={()=>setLat(51.1)}>Change location</button></main>};createRoot(document.getElementById('root')).render(<QA/>);"
].join('\n');
const bundle=await build({stdin:{contents:fixture,resolveDir:root,loader:'tsx'},bundle:true,format:'iife',write:false,jsx:'automatic',logLevel:'silent',plugins:[{name:'controlled-hook-boundaries',setup(b){
 b.onResolve({filter:/^\.\/(nativeSynopticFields|rucSynopticFields|nativeModelFields|cloudWeatherData)$/},args=>({path:args.path,namespace:'controlled'}));
 b.onLoad({filter:/.*/,namespace:'controlled'},args=>({contents:args.path.endsWith('nativeSynopticFields')?synoptic:args.path.endsWith('rucSynopticFields')?ruc:args.path.endsWith('nativeModelFields')?native:clouds,loader:'js'}));
}}]});
const script=bundle.outputFiles[0].text;
const server=createServer((req,res)=>{res.setHeader('content-type','text/html');res.end('<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div></body></html>');});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']});
const origin='http://127.0.0.1:'+server.address().port,t14=Date.parse('2026-12-21T14:00:00Z');
const errors=[];
async function open(mode){
 const page=await browser.newPage();page.on('pageerror',error=>errors.push(error.message));await page.goto(origin+'/?case='+mode);await page.addScriptTag({content:script});return page;
}
const state=page=>page.evaluate(()=>({value:window.__hook,indexReads:window.__indexReads,fields:window.__fields.slice()}));
try{
 const page=await open('retirement');
 await page.waitForFunction(()=>window.__hook?.unavailable&&!window.__hook.loading);
 const initial=await state(page);assert.equal(initial.value.target,t14);assert.deepEqual(initial.value.times,[t14,t14+3600000,t14+7200000]);assert.equal(initial.indexReads,1);
 // The server can now offer only [15,16]. Frame retry keeps the original
 // verified [14,15,16] inventory; it must not discover/select 15 implicitly.
 await page.evaluate(()=>window.__phase=1);await page.getByRole('button',{name:'Retry',exact:true}).click();
 await page.waitForFunction(()=>window.__fields.length===2&&window.__hook.unavailable&&!window.__hook.loading);
 const retried=await state(page);assert.equal(retried.indexReads,1);assert.equal(retried.value.target,t14);assert.equal(retried.value.imageTime,null);assert.deepEqual(retried.fields,[t14,t14]);
 await page.getByRole('button',{name:'Choose 15UTC',exact:true}).click();await page.waitForFunction(()=>window.__hook.imageTime==='2026-12-21T15:00:00Z');
 // Preserve existing normal hour-change behavior, including the nearest
 // admitted original when a previously requested time has retired.
 await page.getByRole('button',{name:'Choose 14UTC',exact:true}).click();await page.waitForFunction(()=>window.__hook.target===window.__t14&&window.__hook.unavailable&&!window.__hook.loading);
 await page.getByRole('button',{name:'Next hour',exact:true}).click();await page.waitForFunction(()=>window.__indexReads===2&&window.__hook.imageTime==='2026-12-21T15:00:00Z');assert.equal((await state(page)).value.target,t14+3600000);
 const beforeLocation=(await state(page)).fields.length;await page.getByRole('button',{name:'Change location',exact:true}).click();await page.waitForFunction(()=>window.__indexReads===3&&window.__hook.imageLatitude===51.1);assert.ok((await state(page)).fields.length>beforeLocation);
 await page.close();
 const missing=await open('catalogue');await missing.waitForFunction(()=>window.__hook?.unavailable&&!window.__hook.loading);assert.equal((await state(missing)).value.target,null);
 await missing.evaluate(()=>window.__phase=1);await missing.getByRole('button',{name:'Retry',exact:true}).click();await missing.waitForFunction(()=>window.__indexReads===2&&window.__hook.imageTime==='2026-12-21T15:00:00Z');await missing.close();
 const late=await open('abort');await late.waitForFunction(()=>typeof window.__release14==='function');await late.getByRole('button',{name:'Choose 15UTC',exact:true}).click();await late.waitForFunction(()=>window.__hook.imageTime==='2026-12-21T15:00:00Z');await late.evaluate(()=>window.__release14());await late.waitForTimeout(100);assert.equal((await state(late)).value.imageTime,'2026-12-21T15:00:00Z');await late.close();
 const rucPage=await open('ruc');await rucPage.waitForFunction(()=>window.__hook.imageModel==='icon-d2-ruc');const rapid=await state(rucPage);assert.equal(rapid.value.imageTime,'2026-12-21T14:00:00Z');assert.equal(rapid.value.imageRun,'2026-12-21T12:00:00Z');assert.deepEqual(rapid.fields,[t14]);await rucPage.close();
 const stalled=await open('ruc-stall');
 await stalled.waitForFunction(()=>window.__fields.length===1&&window.__hook.loading);
 assert.equal((await state(stalled)).value.imageTime,null);
 await stalled.waitForFunction(()=>window.__hook.imageModel==='icon-d2'&&window.__rucAborted,{},{timeout:20000});
 const fallback=await state(stalled);assert.equal(fallback.value.imageTime,'2026-12-21T14:00:00Z');assert.equal(fallback.value.imageRun,'2026-12-21T12:00:00Z');assert.deepEqual(fallback.fields,[t14,t14]);assert.equal(fallback.indexReads,1);await stalled.close();
 assert.deepEqual(errors,[]);
 console.log('PASS actual React surroundings retry: retired14 stays unavailable14; explicit15 choice, normal fresh catalogue/hour/location, missing-catalogue retry, late-abort guards, actual RUC and bounded raster fallback. Browser '+browser.version()+'. Controlled boundaries; no GPU/PNG/live-field claim.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
