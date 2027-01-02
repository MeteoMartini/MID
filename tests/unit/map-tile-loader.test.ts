import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {loadMidTile,midTileUrl,tileMargin} from '../../src/mapTileLoader';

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
  expect(((await done).data as ArrayBuffer).byteLength).toBe(3);expect(ask.mock.calls.map(call=>call[0])).toEqual(Array(2).fill('/api/mid-worker?mode=a&bbox=1,2,3,4'));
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
 it('asks for a margin only where DWD leaves coarse contours open at the image edge',()=>{
  const url=(layer:string)=>`/api/mid-worker?mode=weather-map-wms&layers=dwd%3A${layer}&width=512&height=512&bbox=782715.17,6418264.39,939258.2,6574807.42&time=x`;
  for(const layer of ['Icon_reg025_fd_sl_TOTPREC','Icon_reg025_fd_sl_TOTPREC03H','Aicon_reg025_fd_sl_TOTPREC12H']){
   const wide=tileMargin(url(layer))!,query=new URLSearchParams(wide.url.split('?')[1]),box=query.get('bbox')!.split(',').map(Number),size=512+2*wide.margin;
   expect([query.get('width'),query.get('height'),query.get('time')]).toEqual([String(size),String(size),'x']);
   // Same metres per pixel, so the cut-out is the unchanged original image.
   expect((box[2]-box[0])/size).toBeCloseTo((939258.2-782715.17)/512,3);expect(wide.margin*(box[2]-box[0])/size).toBeGreaterThan(.125*111_320/Math.cos(50.3*Math.PI/180));
  }
  for(const layer of ['Icon_reg025_fd_sl_TOTPREC24H','Icon-eu_reg00625_fd_sl_TOTPREC12H','Icon-eps_reg025_fd_sl_TOTPREC24H','Icon_reg025_fd_sl_T2M'])expect(tileMargin(url(layer))).toBeNull();
  expect(tileMargin(url('Icon_reg025_fd_sl_TOTPREC').replace('782715.17','-20037508.34'))).toBeNull();
 });
 it('cuts the margin off again and falls back to the plain tile on an unexpected size',async()=>{
  const ask=vi.fn().mockImplementation(async()=>answer(200));vi.stubGlobal('fetch',ask);const close=vi.fn();let side=0;
  const cut=vi.fn(async(source:unknown,...area:number[])=>source instanceof Blob?{width:side,height:side,close}:{area});vi.stubGlobal('createImageBitmap',cut);
  const target='/api/mid-worker?mode=g&layers=dwd%3AIcon_reg025_fd_sl_TOTPREC&width=512&height=512&bbox=782715.17,6418264.39,939258.2,6574807.42',margin=tileMargin(target)!.margin;
  side=512+2*margin;expect((await loadMidTile({url:midTileUrl(target)},new AbortController())).data).toEqual({area:[margin,margin,512,512]});
  side=300;const plain=await loadMidTile({url:midTileUrl(target)},new AbortController());expect((plain.data as ArrayBuffer).byteLength).toBe(3);expect(ask.mock.calls.at(-1)![0]).toBe(target);
 });
});
