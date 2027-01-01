import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript-strada');
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const panel=read('src/RadarPanel.tsx'),ast=ts.createSourceFile('panel.tsx',panel,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const declarations=new Map(),effects=[];function visit(n){if(ts.isVariableDeclaration(n))declarations.set(n.name.getText(ast),n);if(ts.isCallExpression(n)&&n.expression.getText(ast)==='useEffect')effects.push(n);ts.forEachChild(n,visit)}visit(ast);
const timeCode=compile(read('src/CompositeTimeline.ts')),exports={};new Function('exports',timeCode)(exports);
const blendCode=['satelliteUntimed','satelliteLatestSeconds','satelliteBlend'].map(n=>'const '+declarations.get(n).getText(ast)+';').join('\n');
const blend=new Function('satelliteProduct','satelliteLatestIso','referenceSeconds','targetSeconds','liveFollow','satelliteTimeline','satelliteFramesAt','selectedFrame',compile(blendCode)+';return satelliteBlend');
const now=Date.parse('2026-09-06T12:00Z')/1000,frames=Array.from({length:6},(_,i)=>({time:now-(90-i*10)*60,iso:new Date((now-(90-i*10)*60)*1000).toISOString()}));
assert.equal(blend({},frames.at(-1).iso,now,now,true,frames,exports.satelliteFramesAt,{phase:'observation'})[0].frame.time,now-40*60,'A verified delayed satellite image must remain visible in live combination');
assert.equal(blend({},frames.at(-1).iso,now,now+600,false,frames,exports.satelliteFramesAt,{phase:'forecast'}).length,0,'A model term never carries a satellite image');
assert.equal(blend({},frames.at(-1).iso,now,now+600,false,frames,exports.satelliteFramesAt,{phase:'nowcast'})[0].frame.time,now-40*60,'Below a nowcast the last observation keeps its own time; no future imagery is invented');
assert.equal(blend({},frames.at(-1).iso,now,frames[1].time,false,frames,exports.satelliteFramesAt,{phase:'observation'})[0].frame.time,frames[1].time);
const effect=effects.find(n=>n.getText(ast).includes('playbackSeconds*1000'));
assert.ok(effect,'Readiness-driven playback effect');
function simulate(ready,{playing=true,index=0,seconds=2.4,stall=0,message=''}={}){let timer,delay,paused=false,advanced=false,probe=0,nextMessage=message;const playbackStallCycles={current:stall},previousTimeline={current:0};const env={panelVisible:true,playing,canAnimate:true,playbackReady:ready,playbackSeconds:seconds,index,frames:[{time:100},{time:200},{time:300}],previousTimeline,requestedSatelliteKey:'frame',playbackProbe:0,playbackFrameKey:'radar:frame',playbackMessage:message,playbackStallCycles,useEffect:cb=>cb(),window:{setTimeout:(cb,ms)=>{timer=cb;delay=ms;return 1},clearTimeout:()=>{}},setPlaying:v=>paused=!v,setPlaybackMessage:v=>nextMessage=v,setPlaybackProbe:fn=>{probe=typeof fn==='function'?fn(probe):fn},setIndex:fn=>{advanced=fn(index)!==index}};new Function(...Object.keys(env),compile(effect.getText(ast)))(...Object.values(env));timer?.();return{delay,paused,advanced,message:nextMessage,probe,stall:playbackStallCycles.current,selectedTime:previousTimeline.current}}
assert.equal(simulate(true).selectedTime,200,'Playback retains the actual selected timestamp for catalog remapping');assert.equal(simulate(true,{index:2}).selectedTime,100,'Loop restart retains the first actual timestamp');
assert.equal(simulate(false).delay,850);assert.equal(simulate(false).advanced,false);assert.equal(simulate(false).paused,false);assert.ok(simulate(false).message.includes('Wiedergabe wartet'));assert.equal(simulate(false).probe,1);
assert.equal(simulate(false,{stall:9}).advanced,true);assert.ok(simulate(false,{stall:9}).message.includes('springt weiter'));
assert.equal(simulate(true).delay,2400);assert.equal(simulate(true).advanced,true);assert.equal(simulate(true,{seconds:4.8}).delay,4800);assert.equal(simulate(true,{seconds:1.2}).delay,1200);assert.equal(simulate(true,{index:2}).delay,2400,'Am Schleifenende darf keine künstliche Zusatzpause entstehen');assert.equal(simulate(true,{playing:false}).advanced,false);
assert.ok(panel.includes('while(next.size>12)'),'Der begrenzte Satelliten-Ringpuffer muss zwölf bestätigte Stände wiederverwenden.');
assert.ok(panel.includes('satelliteFadeReady')&&panel.includes('radarFadeReady'),'Geladene Radar-/Satellitenstände benötigen einen expliziten Crossfade-Zustand.');
assert.ok(panel.includes('window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>setSatelliteFadeReady(true)))'),'Satelliten-Crossfade muss erst nach dem gerenderten Vorladezustand starten.');
assert.ok(panel.includes('dwdVisualBlend'),'DWD-Radar muss den alten Stand bis zum echten Crossfade behalten.');
assert.ok(panel.includes('compositeSettingsRef.current={')&&panel.includes('mapOverlayOpacity,playbackSeconds};')&&panel.includes('lastPersistedComposite.current=patchCompositeSettings(patch)')&&panel.includes('value!==previous[key as keyof CompositeSettings]'),'Das gewählte Wiedergabetempo muss im aktuellen Komposit-Zustand enthalten und über den Persistenz-Flush gespeichert werden.');
assert.ok(panel.includes("source:viewMode==='radar'?'Radar + Satellit':'Satellit',observations:satelliteObservationTimes"));assert.ok(panel.includes('satelliteDisplayFrame?[{frame:satelliteDisplayFrame,weight:1}]:[]'),'Displayed timestamp follows buffered image');assert.ok(panel.includes('satellitePreloadFrame=requestedSatelliteKey'),'History loads behind retained image');
// Exercise real RasterTileLayer with a MapLibre test double: another source need not be idle.
const core=read('src/MapLibreCore.tsx'),coreAst=ts.createSourceFile('core.tsx',core,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX),fn=coreAst.statements.find(n=>n.name?.text==='RasterTileLayer');
// Evaluate the REAL transport retry helper, and model independent persistent
// React hook slots / browser scheduling, not a single shared useRef placeholder.
const retryExports={};new Function('exports',compile(read('src/mapLayerRecovery.ts')))(retryExports);
assert.equal(retryExports.rasterTileRetryDelayMs(0),1500);
assert.equal(retryExports.rasterTileRetryDelayMs(3),null,'Retry cap remains enforced');
const handlers={},layers=new Map(),sources=new Map(),hookRefs=[],hookStates=[];
let loaded=false,first=0,latest=0,initial=true,refCursor=0,stateCursor=0;
const map={getLayer:id=>layers.get(id),getSource:id=>sources.get(id),addSource:(id,data)=>sources.set(id,data),addLayer:data=>layers.set(data.id,data),removeLayer:id=>layers.delete(id),removeSource:id=>sources.delete(id),isSourceLoaded:()=>loaded,on:(name,fn)=>{handlers[name]=fn},off:()=>{},setPaintProperty:()=>{}};
const testDocument={visibilityState:'visible',addEventListener:()=>{},removeEventListener:()=>{}};
const testWindow={setTimeout:()=>1,clearTimeout:()=>{},addEventListener:()=>{},removeEventListener:()=>{}};
const deps={
 useRef:value=>{const i=refCursor++;return hookRefs[i]??(hookRefs[i]={current:value})},
 useState:value=>{const i=stateCursor++;if(!(i in hookStates))hookStates[i]=typeof value==='function'?value():value;return[hookStates[i],next=>{hookStates[i]=typeof next==='function'?next(hookStates[i]):next}]},
 midTileUrl:url=>url,useMidMap:()=>map,useEffect:cb=>{if(initial)cb()},rasterTileRetryDelayMs:retryExports.rasterTileRetryDelayMs,
 document:testDocument,window:testWindow,queueMicrotask:()=>{},
 safeId:x=>x,registerMapLayerOrder:()=>{},unregisterMapLayerOrder:()=>{},clampRasterTone:x=>x
};
const component=new Function('exports',...Object.keys(deps),compile(fn.getText(coreAst))+';return RasterTileLayer')({},...Object.values(deps));
refCursor=stateCursor=0;component({id:'sat',url:'fixture',onReady:()=>first++});
initial=false;refCursor=stateCursor=0;component({id:'sat',url:'fixture',onReady:()=>latest++});
loaded=true;handlers.sourcedata();assert.equal(first,0,'Stale onReady closure must not commit obsolete requested frame');assert.equal(latest,1);handlers.idle();assert.equal(latest,1,'Only one readiness notification');assert.equal(layers.get('sat-layer').paint['raster-opacity-transition'].duration,350);
console.log('Buffered radar/satellite playback: retained old frame, rendered crossfade, genuine history, persistent dwell speed and 12-frame reuse passed.');
