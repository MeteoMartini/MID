import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
let api:typeof import('../../src/currentSurroundingsTemperature');
const hour=Date.parse('2026-11-28T20:00:00Z'),at=hour+4*60000;
const place=(n:number)=>[{id:'city:'+n,lat:50+n*.01,lon:7}];
const row=(n:number,v:unknown)=>({latitude:place(n)[0].lat,longitude:7,utc_offset_seconds:0,hourly_units:{temperature_2m:'°C'},hourly:{time:[hour/1000,(hour+3600000)/1000],temperature_2m:[v,typeof v==='number'?v+1:null]}});
const signal=()=>new AbortController().signal;
const response=(raw:unknown)=>({ok:true,json:async()=>raw}) as Response;
let fetchMock=vi.fn();
beforeEach(async()=>{vi.resetModules();api=await import('../../src/currentSurroundingsTemperature');vi.useFakeTimers();vi.setSystemTime(at);fetchMock=vi.fn();vi.stubGlobal('fetch',fetchMock)});
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});
describe('surroundings forecast reuse, freshness and request lifecycle',()=>{
 it('reuses alternating place inventories with original check time, actual zero and interpolation intact',async()=>{
  fetchMock.mockResolvedValueOnce(response(row(0,0))).mockResolvedValueOnce(response(row(1,8)));
  expect((await api.loadSurroundingsTemperatures(place(0),hour,signal()))?.values['city:0']).toBe(0);
  vi.setSystemTime(at+1000);await api.loadSurroundingsTemperatures(place(1),hour,signal());
  vi.setSystemTime(at+2000);const next=await api.loadSurroundingsTemperatures(place(0),hour+15*60000,signal(),true);
  expect(fetchMock).toHaveBeenCalledTimes(2);expect(next?.checkedAt).toBe(at);expect(next?.temporalMethod).toBe('linear');expect(next?.values['city:0']).toBe(.3);
 });
 it('expires at the original 120-second boundary and rejects backward clock and aborted reads',async()=>{
  fetchMock.mockResolvedValue(response(row(0,2)));await api.loadSurroundingsTemperatures(place(0),hour,signal());
  vi.setSystemTime(at+119999);expect((await api.loadSurroundingsTemperatures(place(0),hour,signal()))?.checkedAt).toBe(at);
  vi.setSystemTime(at+120000);await api.loadSurroundingsTemperatures(place(0),hour,signal());expect(fetchMock).toHaveBeenCalledTimes(2);
  vi.setSystemTime(at-1);await api.loadSurroundingsTemperatures(place(0),hour,signal());expect(fetchMock).toHaveBeenCalledTimes(3);
  const c=new AbortController();c.abort();expect(await api.loadSurroundingsTemperatures(place(0),hour,c.signal)).toBeUndefined();expect(fetchMock).toHaveBeenCalledTimes(3);
 });
 it('limits the cache to four inventories by access order and never caches a failed selection',async()=>{
  for(let n=0;n<4;n++){fetchMock.mockResolvedValueOnce(response(row(n,n)));await api.loadSurroundingsTemperatures(place(n),hour,signal())}
  await api.loadSurroundingsTemperatures(place(0),hour,signal());fetchMock.mockResolvedValueOnce(response(row(4,4)));await api.loadSurroundingsTemperatures(place(4),hour,signal());
  await api.loadSurroundingsTemperatures(place(0),hour,signal());expect(fetchMock).toHaveBeenCalledTimes(5);
  fetchMock.mockResolvedValueOnce(response(row(1,null))).mockResolvedValueOnce(response(row(1,6)));
  expect(await api.loadSurroundingsTemperatures(place(1),hour,signal())).toBeUndefined();
  expect((await api.loadSurroundingsTemperatures(place(1),hour,signal()))?.values['city:1']).toBe(6);expect(fetchMock).toHaveBeenCalledTimes(7);
 });
 it('does not replace a newer same-key response with a late older response or cache an aborted decode',async()=>{
  let finish!:(r:Response)=>void;fetchMock.mockImplementationOnce(()=>new Promise<Response>(resolve=>{finish=resolve})).mockResolvedValueOnce(response(row(0,10)));
  const old=api.loadSurroundingsTemperatures(place(0),hour,signal());vi.setSystemTime(at+1);await api.loadSurroundingsTemperatures(place(0),hour,signal());finish(response(row(0,9)));await old;
  expect((await api.loadSurroundingsTemperatures(place(0),hour,signal()))?.values['city:0']).toBe(10);
  const c=new AbortController();fetchMock.mockResolvedValueOnce({ok:true,json:async()=>{c.abort();return row(1,1)}});expect(await api.loadSurroundingsTemperatures(place(1),hour,c.signal)).toBeUndefined();
  fetchMock.mockResolvedValueOnce(response(row(1,3)));expect((await api.loadSurroundingsTemperatures(place(1),hour,signal()))?.values['city:1']).toBe(3);
 });
 it('rejects invalid raw inventory and never coerces missing, string or non-finite values',async()=>{
  fetchMock.mockResolvedValueOnce(response([row(0,1),row(1,2)])).mockResolvedValueOnce(response(row(0,'0'))).mockResolvedValueOnce(response(row(0,NaN))).mockResolvedValueOnce(response(row(0,0)));
  for(let i=0;i<3;i++)expect(await api.loadSurroundingsTemperatures(place(0),hour,signal())).toBeUndefined();
  expect((await api.loadSurroundingsTemperatures(place(0),hour,signal()))?.values['city:0']).toBe(0);
 });
});
