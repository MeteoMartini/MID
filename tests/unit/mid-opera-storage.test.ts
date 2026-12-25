import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
// @ts-expect-error generated worker aggregate has no declaration file
import worker from '../../worker/metar-proxy.js';

const PRIMARY='https://s3.r1.cloud.eumetsat.int/openradar-24h',BACKUP='https://object-store.os-api.cci1.ecmwf.int/openradar-24h-backup',KEY='2026/12/25/OPERA/COMP/OPERA@20261225T0740@0@DBZH.h5';
type Meta={error?:string;frames:{time:string;fileUrl:string}[]};
const index=(keys:string[])=>new Response(`<ListBucketResult><KeyCount>${keys.length}</KeyCount>${keys.map(key=>`<Contents><Key>${key}</Key></Contents>`).join('')}</ListBucketResult>`);
const HDF5=()=>new Response(Uint8Array.of(137,72,68,70,13,10,26,10),{headers:{'content-type':'binary/octet-stream'}});
const catalogue=async()=>{const response=await worker.fetch(new Request('https://mid.test/?mode=opera-raster-meta'),{},{waitUntil(){}});return{status:response.status,meta:await response.json() as Meta}};

describe('OPERA storage',()=>{
 beforeEach(()=>{vi.useFakeTimers({toFake:['Date']});vi.setSystemTime(new Date('2026-12-25T07:47:00Z'))});
 afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});

 it('accepts the EUMETSAT address that the official ORD catalogue names',async()=>{
  const requested:string[]=[];
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=String(input instanceof Request?input.url:input);requested.push(url);
   if(url.startsWith('https://api.meteogate.eu/'))return new Response(JSON.stringify({links:[{href:`${PRIMARY}/${KEY}`}]}));
   if(url===`${PRIMARY}/${KEY}`)return HDF5();
   return new Response('',{status:404})}));
  const {status,meta}=await catalogue();
  expect(status).toBe(200);expect(meta.frames.map(frame=>frame.time)).toEqual(['2026-12-25T07:40:00.000Z']);
  const file=await worker.fetch(new Request(meta.frames[0].fileUrl),{},{waitUntil(){}});
  expect(file.status).toBe(200);expect(file.headers.get('x-mid-opera-storage')).toBe('primary');
  expect(requested).toContain(`${PRIMARY}/${KEY}`);
 });

 it('uses the official backup index when the primary index answers but is empty',async()=>{
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=String(input instanceof Request?input.url:input);
   if(url.startsWith(`${BACKUP}/${KEY}`))return HDF5();
   if(url.startsWith(BACKUP)&&url.includes('list-type=2'))return index([KEY]);
   if(url.includes('list-type=2'))return index([]);
   return new Response('',{status:url.startsWith('https://api.meteogate.eu/')?503:404})}));
  const {status,meta}=await catalogue();
  expect(status).toBe(200);expect(new URL(meta.frames[0].fileUrl).searchParams.get('storage')).toBe('backup');
  const file=await worker.fetch(new Request(meta.frames[0].fileUrl),{},{waitUntil(){}});expect(file.headers.get('x-mid-opera-storage')).toBe('backup');
 });

 it('does not list the backup while the primary index is current',async()=>{
  const requested:string[]=[];
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=String(input instanceof Request?input.url:input);requested.push(url);
   if(url.startsWith(PRIMARY)&&url.includes('list-type=2'))return index([KEY]);return new Response('',{status:503})}));
  expect((await catalogue()).status).toBe(200);expect(requested.some(url=>url.startsWith(BACKUP))).toBe(false);
 });
});
