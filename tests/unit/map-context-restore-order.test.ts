import {readFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';

function restoreHarness(source:string,shared=false,throwOnRemove=false){
 const start=source.indexOf('  let active=true,recovering=false,restored=false');
 const end=source.indexOf('  const handleGpuError=',start);
 if(start<0||end<=start)throw Error('Actual map recovery boundaries changed');
 const body=source.slice(start,end)
  .replaceAll(':maplibregl.MapMouseEvent','')
  .replaceAll(':maplibregl.MapContextEvent','')
  .replaceAll('new Set<string>()','new Set()');
 const state={loaded:true,error:null as string|null,revision:0,status:[] as string[],removedLayers:[] as string[],removedSources:[] as string[],cameraSaves:0};
 const layers=new Map([['owned',{id:'owned',source:'owned-source'}],['foreign',{id:'foreign',source:shared?'owned-source':'foreign-source'}]]);
 const sources=new Set(['owned-source','foreign-source']);
 const map={getLayer:(id:string)=>layers.get(id),removeLayer:(id:string)=>{if(throwOnRemove)throw Error('controlled remove failure');layers.delete(id);state.removedLayers.push(id)},getSource:(id:string)=>sources.has(id),removeSource:(id:string)=>{sources.delete(id);state.removedSources.push(id)},getStyle:()=>({layers:[...layers.values()]})};
 const orderedLayers=new WeakMap([[map,new Map([['owned',1]])]]),retryCamera={current:null as unknown};
 const factory=new Function('map','orderedLayers','retryCamera','setLoaded','setMapError','setStyleRevision','statusRef','readMapCamera','onClick',body+'\nreturn {lost:handleContextLost,restored:handleContextRestored,style:handleStyleLoad,stop:()=>{active=false}};');
 const handlers=factory(map,orderedLayers,retryCamera,(v:boolean)=>{state.loaded=v},(v:string|null)=>{state.error=v},(fn:(n:number)=>number)=>{state.revision=fn(state.revision)},{current:(v:string)=>state.status.push(v)},()=>{state.cameraSaves++;return{zoom:7,center:[7,50]}},undefined);
 return{state,layers,retryCamera,emit:(name:'lost'|'restored'|'style')=>handlers[name]({originalEvent:{preventDefault(){}}}),stop:handlers.stop};
}
const current=()=>readFileSync('src/MapLibreCore.tsx','utf8');
describe('Actual map recovery callbacks accept either native event order',()=>{
 for(const sequence of [['lost','restored','style'],['lost','style','restored']] as const){
  it('recovers once for '+sequence.join(' -> '),()=>{
   const p=restoreHarness(current());for(const event of sequence)p.emit(event);
   expect(p.state.loaded).toBe(true);expect(p.state.error).toBe(null);expect(p.state.revision).toBe(1);
   expect(p.state.removedLayers).toEqual(['owned']);expect(p.state.removedSources).toEqual(['owned-source']);
   expect(p.layers.has('foreign')).toBe(true);expect(p.retryCamera.current).toEqual({zoom:7,center:[7,50]});
  });
 }
 it('does not finish on loss alone',()=>{const p=restoreHarness(current());p.emit('lost');expect(p.state.loaded).toBe(false);expect(p.state.revision).toBe(0)});
 it('waits for the context when only style has returned',()=>{const p=restoreHarness(current());p.emit('lost');p.emit('style');expect(p.state.loaded).toBe(false);expect(p.state.revision).toBe(0)});
 it('waits for the style when only the context has returned',()=>{const p=restoreHarness(current());p.emit('lost');p.emit('restored');expect(p.state.loaded).toBe(false);expect(p.state.revision).toBe(0)});
 it('does not use a style event from before loss',()=>{const p=restoreHarness(current());p.emit('style');p.emit('lost');p.emit('restored');expect(p.state.loaded).toBe(false);p.emit('style');expect(p.state.revision).toBe(1)});
 it('ignores repeated completion events after one remount',()=>{const p=restoreHarness(current());for(const e of ['lost','style','restored','style','restored','style'] as const)p.emit(e);expect(p.state.revision).toBe(1);expect(p.state.cameraSaves).toBe(1)});
 it('resets both signals on another loss',()=>{const p=restoreHarness(current());for(const e of ['lost','style','lost','restored'] as const)p.emit(e);expect(p.state.revision).toBe(0);p.emit('style');expect(p.state.revision).toBe(1)});
 it('rejects callbacks belonging to an inactive map',()=>{const p=restoreHarness(current());p.emit('lost');p.stop();p.emit('style');p.emit('restored');expect(p.state.revision).toBe(0);expect(p.state.loaded).toBe(false)});
 it('preserves a source still referenced by a foreign layer',()=>{const p=restoreHarness(current(),true);for(const e of ['lost','style','restored'] as const)p.emit(e);expect(p.state.removedLayers).toEqual(['owned']);expect(p.state.removedSources).toEqual([]);expect(p.layers.has('foreign')).toBe(true)});
 it('reports a snapshot cleanup error without advertising ready',()=>{const p=restoreHarness(current(),false,true);for(const e of ['lost','style','restored'] as const)p.emit(e);expect(p.state.loaded).toBe(false);expect(p.state.error).toBe('controlled remove failure');expect(p.state.revision).toBe(0)});
 it('permits two complete loss and restore cycles',()=>{const p=restoreHarness(current());for(const e of ['lost','restored','style','lost','style','restored'] as const)p.emit(e);expect(p.state.revision).toBe(2);expect(p.state.loaded).toBe(true)});
 it('detects the observed race when completing from context restore is removed',()=>{
  const mutated=current().replace("statusRef.current?.('loading');completeRestore()","statusRef.current?.('loading')");
  const p=restoreHarness(mutated);for(const e of ['lost','style','restored'] as const)p.emit(e);
  expect(p.state.loaded).toBe(false);expect(p.state.revision).toBe(0);
 });
});
