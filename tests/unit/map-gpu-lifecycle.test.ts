import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {MAP_RELEASE_DELAY_MS,MAP_RELEASE_MARGIN_PX,observeMapLifecycle} from '../../src/mapGpuLifecycle';

let report:(changes:{target:Element;isIntersecting:boolean}[])=>void,options:IntersectionObserverInit|undefined,stops:(()=>void)[]=[];
const disconnect=vi.fn();
class FakeObserver{constructor(callback:typeof report,init?:IntersectionObserverInit){report=callback;options=init}observe(){}unobserve(){}disconnect=disconnect}
const map=(release=vi.fn(()=>true))=>{const target={} as Element,resume=vi.fn();const stop=observeMapLifecycle(target,{release,resume});stops.push(stop);return {release,resume,stop,near:(isIntersecting:boolean)=>report([{target,isIntersecting}])}};
beforeEach(()=>{vi.useFakeTimers();vi.stubGlobal('IntersectionObserver',FakeObserver)});
afterEach(()=>{for(const stop of stops)stop();stops=[];vi.useRealTimers();vi.unstubAllGlobals();disconnect.mockClear()});
const wait=()=>vi.advanceTimersByTime(MAP_RELEASE_DELAY_MS+1);

describe('map GPU lifecycle',()=>{
 it('releases a distant map only while another map is in use and restarts it before it is visible',()=>{
  const compact=map(),large=map();expect(options?.rootMargin).toBe(`${MAP_RELEASE_MARGIN_PX}px 0px`);
  compact.near(false);vi.advanceTimersByTime(MAP_RELEASE_DELAY_MS-1);expect(compact.release).not.toHaveBeenCalled();
  wait();expect(compact.release).toHaveBeenCalledTimes(1);expect(large.release).not.toHaveBeenCalled();
  compact.near(true);expect(compact.resume).toHaveBeenCalledTimes(1);
  large.near(false);wait();expect(large.release).toHaveBeenCalledTimes(1);
 });
 it('never releases the only map, nor both maps when neither is near',()=>{
  const only=map();only.near(false);wait();expect(only.release).not.toHaveBeenCalled();
  const second=map();second.near(false);wait();expect(only.release).not.toHaveBeenCalled();expect(second.release).not.toHaveBeenCalled();
 });
 it('ignores a short scroll away and keeps a map that refuses, for example with keyboard focus',()=>{
  const focused=map(vi.fn(()=>false)),other=map();
  focused.near(false);vi.advanceTimersByTime(1000);focused.near(true);wait();expect(focused.release).not.toHaveBeenCalled();
  focused.near(false);wait();expect(focused.release).toHaveBeenCalledTimes(1);focused.near(true);expect(focused.resume).not.toHaveBeenCalled();
  expect(other.release).not.toHaveBeenCalled();
 });
 it('stops timers and the shared observer with the last map',()=>{
  const first=map(),second=map();first.near(false);first.stop();wait();expect(first.release).not.toHaveBeenCalled();
  expect(disconnect).not.toHaveBeenCalled();second.stop();expect(disconnect).toHaveBeenCalledTimes(1);
 });
 it('keeps every map when the browser offers no visibility signal',()=>{
  vi.stubGlobal('IntersectionObserver',undefined);const release=vi.fn(()=>true);observeMapLifecycle({} as Element,{release,resume:vi.fn()})();wait();expect(release).not.toHaveBeenCalled();
 });
});
