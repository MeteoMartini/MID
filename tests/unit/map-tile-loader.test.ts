import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {loadMidTile,midTileUrl} from '../../src/mapTileLoader';

const tile=(mode:string)=>({url:midTileUrl(`/api/mid-worker?mode=${mode}&bbox=1,2,3,4`)});
const answer=(status:number)=>new Response(status===200?new Uint8Array([1,2,3]):'',{status});
describe('single map tile recovery',()=>{
 beforeEach(()=>{vi.useFakeTimers()});
 afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});
 it('leaves foreign tile services untouched',()=>{
  expect(midTileUrl('https://tiles.example/{z}/{x}/{y}.png')).toBe('https://tiles.example/{z}/{x}/{y}.png');
 });
 it('asks only for the lost tile again and keeps the request unchanged',async()=>{
  const ask=vi.fn().mockResolvedValueOnce(answer(502)).mockResolvedValueOnce(answer(200));vi.stubGlobal('fetch',ask);
  const done=loadMidTile(tile('a'),new AbortController());await vi.advanceTimersByTimeAsync(1500);
  expect((await done).data.byteLength).toBe(3);expect(ask.mock.calls.map(call=>call[0])).toEqual(Array(2).fill('/api/mid-worker?mode=a&bbox=1,2,3,4'));
 });
 it('reports a tile that stays lost instead of passing it off as empty',async()=>{
  const ask=vi.fn(async()=>answer(502));vi.stubGlobal('fetch',ask);
  const done=expect(loadMidTile(tile('b'),new AbortController())).rejects.toMatchObject({status:502});
  await vi.advanceTimersByTimeAsync(5000);await done;expect(ask).toHaveBeenCalledTimes(3);
 });
 it('does not repeat a rejected request and eases off during an outage',async()=>{
  const ask=vi.fn(async()=>answer(409));vi.stubGlobal('fetch',ask);
  await expect(loadMidTile(tile('c'),new AbortController())).rejects.toMatchObject({status:409});expect(ask).toHaveBeenCalledTimes(1);
  ask.mockImplementation(async()=>answer(502));ask.mockClear();
  const all=Promise.allSettled(Array.from({length:12},()=>loadMidTile(tile('d'),new AbortController())));
  await vi.advanceTimersByTimeAsync(10_000);expect((await all).every(result=>result.status==='rejected')).toBe(true);expect(ask.mock.calls.length).toBeLessThan(20);
 });
 it('keeps arrived tiles for a rebuilt layer, but not for long',async()=>{
  const ask=vi.fn(async()=>answer(200));vi.stubGlobal('fetch',ask);
  await loadMidTile(tile('f'),new AbortController());await loadMidTile({url:tile('f').url+'&_mid_tile_attempt=1'},new AbortController());expect(ask).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(61_000);await loadMidTile(tile('f'),new AbortController());expect(ask).toHaveBeenCalledTimes(2);
 });
 it('stops waiting when the map no longer needs the tile',async()=>{
  const ask=vi.fn(async()=>answer(502));vi.stubGlobal('fetch',ask);const control=new AbortController();
  const done=expect(loadMidTile(tile('e'),control)).rejects.toBeDefined();await vi.advanceTimersByTimeAsync(100);control.abort();await done;
  await vi.advanceTimersByTimeAsync(5000);expect(ask).toHaveBeenCalledTimes(1);
 });
});
