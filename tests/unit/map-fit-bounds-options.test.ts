import {beforeEach,describe,expect,it,vi} from 'vitest';

const state=vi.hoisted(()=>({map:null as {fitBounds:(...args:unknown[])=>void}|null}));
vi.mock('react',async importOriginal=>({
 ...await importOriginal<typeof import('react')>(),
 useContext:()=>({map:state.map,loaded:true}),
 useEffect:(effect:()=>unknown)=>effect(),
}));
vi.mock('maplibre-gl',()=>({setWorkerUrl:vi.fn()}));
vi.mock('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url',()=>({default:'mid-map-test-worker'}));

import {MapFitBounds} from '../../src/MapLibreCore';

// Invoke the actual shared component with deterministic hook/map adapters.
// Real React/MapLibre camera behavior is covered separately by browser evidence.
describe('shared map fit bounds optional zoom admission',()=>{
 const bounds={south:47.9,west:6.9,north:50.1,east:9.1};
 beforeEach(()=>{state.map={fitBounds:vi.fn()}});

 it('lets MapLibre apply its default cap when maxZoom is absent',()=>{
  MapFitBounds(bounds);
  expect(Object.hasOwn(vi.mocked(state.map!.fitBounds).mock.calls[0][1] as object,'maxZoom')).toBe(false);
  expect(state.map!.fitBounds).toHaveBeenCalledExactlyOnceWith(
   [[6.9,47.9],[9.1,50.1]],{padding:22,duration:0},
  );
 });

 it.each([NaN,Infinity,-Infinity])('omits a nonfinite optional cap %s',maxZoom=>{
  MapFitBounds({...bounds,maxZoom});
  expect(Object.hasOwn(vi.mocked(state.map!.fitBounds).mock.calls[0][1] as object,'maxZoom')).toBe(false);
  expect(state.map!.fitBounds).toHaveBeenCalledExactlyOnceWith(
   [[6.9,47.9],[9.1,50.1]],{padding:22,duration:0},
  );
 });

 it.each([0,-1,5])('preserves the finite cap %s and explicit padding',maxZoom=>{
  MapFitBounds({...bounds,maxZoom,padding:24});
  expect(state.map!.fitBounds).toHaveBeenCalledExactlyOnceWith(
   [[6.9,47.9],[9.1,50.1]],{padding:24,duration:0,maxZoom},
  );
 });

 it('preserves antimeridian bounds and zero padding for MapLibre',()=>{
  MapFitBounds({south:10,west:170,north:20,east:-170,maxZoom:5,padding:0});
  expect(state.map!.fitBounds).toHaveBeenCalledExactlyOnceWith(
   [[170,10],[-170,20]],{padding:0,duration:0,maxZoom:5},
  );
 });

 it('waits when there is no map instance',()=>{
  state.map=null;
  expect(()=>MapFitBounds(bounds)).not.toThrow();
 });
});
