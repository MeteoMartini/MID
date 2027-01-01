import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import ts from 'typescript-strada';

const read=(path:string)=>readFileSync(fileURLToPath(new URL('../../'+path,import.meta.url)),'utf8');
const section=(source:string,start:string,end:string)=>{const a=source.indexOf(start),b=source.indexOf(end,a);if(a<0||b<=a)throw new Error('Original source boundary missing: '+start);return source.slice(a,b)};
const compile=(source:string)=>ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React}}).outputText;
const mapSource=read('src/MapLibreCore.tsx'),cloudSource=read('src/CloudSignificantWeather.tsx'),dataSource=read('src/cloudWeatherData.ts');
const rasterCode=compile(section(mapSource,'export type RasterTone=','export type MidGeoLayer='));
const wmsCode=compile(section(mapSource,'export function wmsTileUrl(','export type RasterTone='));
const cloudCode=compile(section(cloudSource,'export function useCloudWeatherMap(','export type CloudWeatherState='));
const planCode=compile(section(dataSource,'export function gdpsCloudWeatherCatalog(','export function cloudWeatherAt('));
const nearestCode=compile(section(read('src/unifiedMapCatalog.ts'),'export function nearestUnifiedTime(','export function nearestUnifiedFrame('));
const recoveryCode=compile(read('src/mapLayerRecovery.ts'));
const T0=Date.parse('2026-12-13T00:00:00Z'),RUN=new Date(T0).toISOString(),TIME=new Date(T0+3600000).toISOString();
const CLOUD='GDPS_15km_TotalCloudCover',WEATHER='GDPS_15km_PrecipType-Instant';

// Original effects and handlers run with controlled hook slots and MapLibre
// events. This checks lifecycle behavior, not React scheduling or GPU painting;
// the unchanged unified-map browser suite covers actual reconciliation.
function createRuntime(){
 const slots:any[]=[],effects=new Map<number,{deps:unknown[];cleanup?:()=>void}>(),pending:Array<{index:number;deps:unknown[];effect:()=>void|(()=>void)}>=[],microtasks:Array<()=>void>=[];
 const timers=new Map<number,{callback:()=>void;delay:number}>(),windowEvents=new Map<string,Set<()=>void>>(),documentEvents=new Map<string,Set<()=>void>>();
 let cursor=0,dirty=false,component:((props:any)=>any)|undefined,props:any,result:any,timerId=0;
 const changed=(a:unknown[]|undefined,b:unknown[])=>!a||a.length!==b.length||a.some((value,index)=>!Object.is(value,b[index]));
 const hooks={
  useRef:(value:unknown)=>{const index=cursor++;if(!(index in slots))slots[index]={current:value};return slots[index]},
  useState:(value:any)=>{const index=cursor++;if(!(index in slots))slots[index]=typeof value==='function'?value():value;return[slots[index],(next:any)=>{const value=typeof next==='function'?next(slots[index]):next;if(!Object.is(value,slots[index])){slots[index]=value;dirty=true}}]},
  useMemo:(factory:()=>unknown,deps:unknown[])=>{const index=cursor++;if(changed(slots[index]?.deps,deps))slots[index]={deps:[...deps],value:factory()};return slots[index].value},
  useEffect:(effect:()=>void|(()=>void),deps:unknown[]=[])=>{const index=cursor++;if(changed(effects.get(index)?.deps,deps))pending.push({index,deps:[...deps],effect})},
 };
 const add=(target:Map<string,Set<()=>void>>,name:string,handler:()=>void)=>{const list=target.get(name)??new Set();list.add(handler);target.set(name,list)};
 const sources=new Map<string,any>(),layers=new Map<string,any>(),events=new Map<string,Set<(event?:any)=>void>>(),adds:string[]=[],removes:string[]=[];
 const map={getSource:(id:string)=>sources.get(id),getLayer:(id:string)=>layers.get(id),addSource:(id:string,value:unknown)=>{sources.set(id,{value,loaded:false});adds.push(id)},addLayer:(value:any)=>layers.set(value.id,value),removeSource:(id:string)=>{sources.delete(id);removes.push(id)},removeLayer:(id:string)=>layers.delete(id),setPaintProperty:()=>{},isSourceLoaded:(id:string)=>sources.get(id)?.loaded===true,on:(name:string,handler:(event?:any)=>void)=>{const list=events.get(name)??new Set();list.add(handler);events.set(name,list)},off:(name:string,handler:(event?:any)=>void)=>events.get(name)?.delete(handler)};
 const emit=(name:string,event?:any)=>{for(const handler of [...(events.get(name)??[])])handler(event)};
 const boundaries={Date:class extends Date{constructor(value?:string|number){super(value===undefined?T0+3600000:value)}static now(){return T0+3600000}},URL,URLSearchParams,AbortController,DOMException,Error,TypeError,...hooks,
  React:{createElement:(type:unknown,props:unknown)=>({type,props})},
  queueMicrotask:(callback:()=>void)=>microtasks.push(callback),
  window:{setTimeout:(callback:()=>void,delay:number)=>{const id=++timerId;timers.set(id,{callback,delay});return id},clearTimeout:(id:number)=>timers.delete(id),addEventListener:(name:string,handler:()=>void)=>add(windowEvents,name,handler),removeEventListener:(name:string,handler:()=>void)=>windowEvents.get(name)?.delete(handler)},
  document:{visibilityState:'visible',addEventListener:(name:string,handler:()=>void)=>add(documentEvents,name,handler),removeEventListener:(name:string,handler:()=>void)=>documentEvents.get(name)?.delete(handler)},
  midTileUrl:(url:string)=>url,useMidMap:()=>map,safeId:(value:string)=>value.replace(/[^a-zA-Z0-9_-]/g,'_'),registerMapLayerOrder:()=>{},unregisterMapLayerOrder:()=>{},
 };
 const context=vm.createContext(boundaries);
 const load=(code:string)=>{const exports={};return vm.runInContext('(function(exports,module){'+code+';return module.exports;})',context)(exports,{exports}) as Record<string,any>};
 Object.assign(context,load(recoveryCode),load(wmsCode));
 const render=(nextProps=props)=>{props=nextProps;for(let pass=0;pass<40;pass++){dirty=false;cursor=0;result=component!(props);for(const item of pending.splice(0)){effects.get(item.index)?.cleanup?.();const cleanup=item.effect();effects.set(item.index,{deps:item.deps,cleanup:typeof cleanup==='function'?cleanup:undefined})}if(!dirty)return result}throw new Error('Controlled hook render did not settle')};
 const flush=()=>{if(dirty)render();return result};
 return{context,load,map,sources,layers,adds,removes,events,emit,timers,
  mount:(fn:(props:any)=>any,nextProps:any)=>{component=fn;return render(nextProps)},render,flush,
  current:()=>result,
  settle:async()=>{await new Promise<void>(resolve=>setImmediate(resolve));flush();await new Promise<void>(resolve=>setImmediate(resolve));return flush()},
  microtasks:()=>{for(const callback of microtasks.splice(0))callback();flush()},
  complete:(id='tiles-source')=>{sources.get(id).loaded=true;emit('sourcedata',{sourceId:id});flush()},
  fail:(id='tiles-source')=>{emit('error',{sourceId:id,error:new Error('controlled tile failure')});flush()},
  focus:()=>{for(const callback of [...(windowEvents.get('focus')??[])])callback();flush()},
  retry:()=>{const found=[...timers].find(([,timer])=>timer.delay===1500);if(!found)throw new Error('Expected bounded first retry');timers.delete(found[0]);found[1].callback();flush()},
  unmount:()=>{for(const effect of effects.values())effect.cleanup?.();effects.clear()},
 };
}

function rasterHarness(initial:Record<string,unknown>={}){
 const h=createRuntime(),module=h.load(rasterCode),ready:string[]=[],errors:string[]=[];
 const props={id:'tiles',url:'https://example.invalid/wms?time='+TIME,readinessKey:'frame:0',onReady:()=>ready.push('frame:0'),onError:(message:string)=>errors.push(message),...initial};
 h.mount(module.RasterTileLayer,props);h.microtasks();
 return{...h,ready,errors,props,change:(key:string|undefined)=>{props.readinessKey=key;props.onReady=()=>ready.push(key??'default');h.render(props)},module};
}

describe('Raster source readiness for a new consumer context',()=>{
 it('re-acknowledges a verified warm source without replacing tiles or validity parameters',()=>{
  const h=rasterHarness();h.complete();const source=h.sources.get('tiles-source');h.change('frame:1');
  expect(h.ready).toEqual(['frame:0','frame:1']);expect(h.adds).toHaveLength(1);expect(h.removes).toHaveLength(0);expect(h.sources.get('tiles-source')).toBe(source);
  h.emit('idle');h.emit('sourcedata');expect(h.ready).toHaveLength(2);h.unmount();
 });
 it('does not acknowledge a failed source even when MapLibre reports it as loaded',()=>{
  const h=rasterHarness();h.complete();h.fail();h.change('frame:1');h.emit('idle');
  expect(h.ready).toEqual(['frame:0']);expect(h.errors).toHaveLength(1);
  h.retry();expect(h.adds).toHaveLength(2);expect(h.ready).toHaveLength(1);h.complete();expect(h.ready).toEqual(['frame:0','frame:1']);h.unmount();
 });
 it('waits for a source that is still loading when the new context is requested',()=>{
  const h=rasterHarness();h.change('frame:1');expect(h.ready).toEqual([]);h.complete();expect(h.ready).toEqual(['frame:1']);expect(h.adds).toHaveLength(1);h.unmount();
 });
 it('acknowledges the pending new key after a previously ready source finishes viewport loading',()=>{
  const h=rasterHarness();h.complete();h.sources.get('tiles-source').loaded=false;h.change('frame:1');expect(h.ready).toEqual(['frame:0']);
  h.complete();expect(h.ready).toEqual(['frame:0','frame:1']);expect(h.adds).toHaveLength(1);h.unmount();
 });
 it('only acknowledges the newest pending context and can recover it on focus',()=>{
  const h=rasterHarness();h.complete();h.sources.get('tiles-source').loaded=false;h.change('frame:1');h.change('frame:2');h.sources.get('tiles-source').loaded=true;h.focus();
  expect(h.ready).toEqual(['frame:0','frame:2']);expect(h.adds).toHaveLength(1);h.unmount();
 });
 it('ignores retained callbacks and queued work after source unmount',()=>{
  const h=rasterHarness();const callbacks=[...(h.events.get('sourcedata')??[])];h.unmount();for(const callback of callbacks)callback();h.microtasks();h.focus();
  expect(h.ready).toEqual([]);expect(h.sources.size).toBe(0);expect(h.layers.size).toBe(0);expect(h.timers.size).toBe(0);
 });
 it('preserves one acknowledgement and stable source lifetime for existing callers without a readiness key',()=>{
  const h=rasterHarness({readinessKey:undefined});h.complete();h.render({...h.props,opacity:.4,onReady:()=>h.ready.push('unexpected duplicate')});h.emit('idle');h.emit('sourcedata');h.focus();
  expect(h.ready).toEqual(['frame:0']);expect(h.adds).toHaveLength(1);expect(h.removes).toHaveLength(0);h.unmount();
 });
 it('passes the consumer key through WMS without changing the generated meteorological request',()=>{
  const h=createRuntime(),module=h.load(rasterCode),props={id:'wms',baseUrl:'https://example.invalid/wms',params:{layers:CLOUD,time:TIME,dim_reference_time:RUN},readinessKey:'frame:0'};
  const first=h.mount(module.WmsTileLayer,props),next=h.render({...props,readinessKey:'frame:1'});
  expect(first.props.readinessKey).toBe('frame:0');expect(next.props.readinessKey).toBe('frame:1');expect(next.props.url).toBe(first.props.url);h.unmount();
 });
});

async function cloudHarness(modelId='gdps'){
 const h=createRuntime(),state={failMetadata:false};
 Object.assign(h.context,h.load(nearestCode),{GDPS_CLOUD_LAYER:CLOUD,GDPS_WEATHER_LAYER:WEATHER});Object.assign(h.context,h.load(planCode));
 Object.assign(h.context,{loadWeatherMapMetadata:async(layer:string)=>{if(state.failMetadata)throw new Error('metadata unavailable');return{layer,times:[TIME],referenceTimes:[RUN],styles:[{name:'CLOUD',rendering:'fill'},{name:'INSTPRECIPITATIONTYPE',rendering:'fill'}]}},retainSameModelCloudWeatherFrame:(previous:any,id:string)=>previous?.model===id?previous:null,pairedNativeCloudWeatherTimes:()=>[],cloudWeatherRaster:()=>''});
 const module=h.load(cloudCode),props={revision:0,modelId};h.mount((input:any)=>module.useCloudWeatherMap(true,Date.parse(TIME),input.modelId,input.revision,null,null,true),props);await h.settle();
 return{...h,state,props,change:async(revision:number)=>{props.revision=revision;h.render(props);await h.settle()},mark:(role:string)=>{h.current().markTile(role);h.flush()}};
}

describe('GDPS pair readiness and scoped recovery errors',()=>{
 it('revokes the failed role and clears its error only after both current components are verified',async()=>{
  const h=await cloudHarness();h.mark('cloud');h.mark('weather');expect(h.current().ready).toBe(true);
  h.current().failTile('weather');h.flush();expect(h.current().ready).toBe(false);expect(h.current().error).toMatch(/nicht vollständig erreichbar/);
  h.mark('cloud');expect(h.current().ready).toBe(false);expect(h.current().error).toMatch(/nicht vollständig erreichbar/);
  h.mark('weather');expect(h.current().ready).toBe(true);expect(h.current().error).toBe('');h.unmount();
 });
 it('does not let previous-context success or failure acknowledge the retry context',async()=>{
  const h=await cloudHarness();h.mark('cloud');h.mark('weather');const stale=h.current();await h.change(1);
  stale.markTile('cloud');stale.markTile('weather');stale.failTile('weather');h.flush();expect(h.current().ready).toBe(false);expect(h.current().error).toBe('');
  h.mark('cloud');expect(h.current().ready).toBe(false);h.mark('weather');expect(h.current().ready).toBe(true);h.unmount();
 });
 it('keeps metadata errors separate from successful tile callbacks',async()=>{
  const h=await cloudHarness();h.state.failMetadata=true;await h.change(1);expect(h.current().error).toBe('metadata unavailable');
  h.mark('cloud');h.mark('weather');expect(h.current().error).toBe('metadata unavailable');expect(h.current().ready).toBe(false);h.unmount();
 });
 it('does not clear a native frame error through GDPS tile acknowledgements',async()=>{
  const h=await cloudHarness('icon-d2');h.current().failNativeFrame('native retained failure',true);h.flush();h.mark('cloud');h.mark('weather');
  expect(h.current().error).toBe('native retained failure');expect(h.current().ready).toBe(false);h.unmount();
 });
});
