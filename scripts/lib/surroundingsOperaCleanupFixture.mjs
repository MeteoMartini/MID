import assert from 'node:assert/strict';

/** QA only: inject a controlled inner promise through the ORIGINAL abortable
 * wrapper, and observe the actual component's canvas/write boundaries. Neither
 * React nor the renderer nor the OPERA point sampler is replaced. */
export function operaCleanupFixturePlugin(){
 return {name:'mid-opera-cleanup-boundary',enforce:'pre',transform(code,id){
  const path=id.split('?')[0];
  if(path.endsWith('/src/OperaRasterSource.ts')){
   const needle='export function loadOperaRasterData(url:string,signal?:AbortSignal){';
   if(!code.includes(needle))throw Error('OPERA QA boundary changed');
   return code.replace(needle,needle+"\n if(typeof window!=='undefined'&&(window as any).__qaOperaRead)return (window as any).__qaOperaRead(url,signal,abortable);");
  }
  if(path.endsWith('/src/CurrentSurroundings.tsx')){
   const start=code.indexOf('const raster=await loadOperaRasterData(frame.fileUrl,controller.signal);');
   const canvas=code.indexOf("const canvas=document.createElement('canvas');",start);
   const write='setOpera({url:canvas.toDataURL(),time,requestKey:operaRequestKey});';
   if(start<0||canvas<0||!code.includes(write))throw Error('Umfeld OPERA QA boundaries changed');
   code=code.slice(0,canvas)+"(window as any).__qaOperaCanvasPasses?.push({aborted:controller.signal.aborted});\n   "+code.slice(canvas);
   code=code.replace(write,"(window as any).__qaOperaWrites?.push({aborted:controller.signal.aborted,time,url:canvas.toDataURL()});\n   "+write);
   if(process.env.MID_MAP_OPERA_CLEANUP_MUTATION==='missing-guard'){
    const needle='const raster=await loadOperaRasterData(frame.fileUrl,controller.signal);\n   if(controller.signal.aborted)return;';
    if(!code.includes(needle))throw Error('OPERA mutation must match the restored production guard');
    code=code.replace(needle,'const raster=await loadOperaRasterData(frame.fileUrl,controller.signal);');
   }
   return code;
  }
  return null;
 }};
}

export async function verifySurroundingsOperaCleanup(browser,base){
 for(const action of ['mode','retry','unmount']){
  const context=await browser.newContext({viewport:{width:390,height:844},colorScheme:'dark'});
  try{
   const page=await context.newPage(),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   const time=new Date(Date.now()-5*60000).toISOString();
   await page.addInitScript(()=>{
    window.__qaOperaReads=[];window.__qaOperaWrites=[];window.__qaOperaCanvasPasses=[];
    window.__qaOperaRead=(url,signal,abortable)=>{
     let release;const inner=new Promise(resolve=>{release=resolve});
     const outer=abortable(inner,signal);
     window.__qaOperaReads.push({url,signal,release});
     return outer;
    };
    window.__qaOperaRaster={values:Uint16Array.from({length:16},(_,i)=>i%4>1?255:80),width:4,height:4,gain:.5,offset:-32,nodata:255,undetect:0,quantity:'DBZH',projection:{lat0:52,lon0:10,x0:0,y0:0,a:6378137,e2:.00669437999014},minX:-2140000,maxY:2000000,xScale:1000000,yScale:1000000};
   });
   await page.route('**/__qa-worker?**',route=>{
    const mode=new URL(route.request().url()).searchParams.get('mode');
    if(mode==='composite-times')return route.fulfill({status:503,body:'Controlled primary radar outage'});
    if(mode==='opera-raster-meta')return route.fulfill({json:{frames:[{time,fileUrl:base+'/__qa-opera-original.h5',product:'DBZH'}]}});
    return route.fulfill({json:{error:'No external source in lifecycle fixture'}});
   });
   await page.route('**/ruc/**',route=>route.fulfill({status:404,body:'No cloud catalogue in lifecycle fixture'}));
   await page.goto(base+'/__map-qa?opera-cleanup-probe');
   await page.getByRole('button',{name:'Radar / Satellit',exact:true}).click();
   await page.waitForFunction(()=>window.__qaOperaReads.length===1);
   // inner.then resolves the original outer wrapper first. Cleanup is queued
   // next, ahead of the awaiting component continuation. This is the reviewed
   // resolve -> abort -> continuation interleaving, not a random delay.
   await page.evaluate(action=>{
    window.__qaOperaReads[0].release(window.__qaOperaRaster);
    queueMicrotask(()=>window.__qaOperaCleanup(action));
   },action);
   await page.waitForFunction(()=>window.__qaOperaReads[0].signal.aborted);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const stale=await page.evaluate(()=>({canvas:window.__qaOperaCanvasPasses.length,writes:window.__qaOperaWrites.length}));
   assert.deepEqual(stale,{canvas:0,writes:0},action+': cancelled generation cannot start canvas work or write OPERA state');
   if(action==='mode')await page.getByRole('button',{name:'Radar / Satellit',exact:true}).click();
   if(action==='unmount')await page.getByRole('button',{name:'Umfeld erneut anzeigen',exact:true}).click();
   await page.waitForFunction(()=>window.__qaOperaReads.length===2);
   await page.evaluate(()=>window.__qaOperaReads[1].release(window.__qaOperaRaster));
   await page.getByRole('status').filter({hasText:'EUMETNET OPERA · Beobachtung'}).waitFor({timeout:15000});
   assert.deepEqual(await page.evaluate(()=>window.__qaOperaWrites.map(write=>write.aborted)),[false],action+': only the new generation can publish');
   assert.equal(await page.evaluate(()=>window.__qaOperaCanvasPasses.length),1,action+': one admitted raster pass');
   // East of the synthetic coverage edge the image must say "no data", not "dry".
   await page.getByRole('status').filter({hasText:'Graue Flächen: keine Radardaten.'}).waitFor({timeout:5000});
   const edge=await page.evaluate(async()=>{
    const image=new Image();image.src=window.__qaOperaWrites[0].url;await image.decode();
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
    const context=canvas.getContext('2d');context.drawImage(image,0,0);
    const at=x=>[...context.getImageData(Math.floor(x*image.width),image.height>>1,1,1).data];
    return {west:at(.1),east:at(.95)};
   });
   assert.ok(edge.east[3]>0&&Math.max(...edge.east.slice(0,3))-Math.min(...edge.east.slice(0,3))<20,action+': missing cells are neutral grey '+JSON.stringify(edge));
   assert.ok(edge.west[3]>0&&Math.max(...edge.west.slice(0,3))-Math.min(...edge.west.slice(0,3))>25,action+': measured echo keeps its colour '+JSON.stringify(edge));
   assert.deepEqual(errors,[]);
   console.log('Surroundings OPERA cleanup: '+action+' resolve/abort/continuation, zero stale work/writes, new generation paint passed');
  }finally{await context.close()}
 }
}
