import {afterEach,describe,expect,it,vi} from 'vitest';
// @ts-expect-error Worker-Bundle ohne Typen.
import worker from '../../worker.js';
const minute=(offset:number)=>new Date(Math.floor(Date.now()/300000)*300000+offset*60000).toISOString();
const doc=(name:string)=>`<WMS_Capabilities><Capability><Layer><Layer><Name>${name}</Name><Dimension name="time">${minute(-20)},${minute(-10)}</Dimension></Layer></Layer></Capability></WMS_Capabilities>`;
describe('composite-times',()=>{
 afterEach(()=>vi.unstubAllGlobals());
 it('fragt nur kleine Layer-Dokumente ab, nie die Gesamt-Capabilities',async()=>{
  const urls:string[]=[];
  vi.stubGlobal('fetch',async(input:string)=>{const url=new URL(input);urls.push(url.pathname);const parts=url.pathname.split('/');return new Response(doc(parts.at(-2)!))});
  const response=await worker.fetch(new Request('https://www.midwx.app/api/mid-worker?mode=composite-times&lat=50.79&lon=7.04',{headers:{Origin:'https://www.midwx.app'}}),{},{waitUntil(){}});
  const body=await response.json();
  expect(urls.filter(path=>path==='/geoserver/wms'||path==='/geoserver/dwd/wms')).toEqual([]);
  expect(urls).toContain('/geoserver/mtg_fd/rgb_geocolour/wms');
  expect(body.satelliteRgbProduct).toMatchObject({layer:'mtg_fd:rgb_geocolour',timeVerified:true});
  expect(body.satelliteRgbProduct.times).toHaveLength(2);
  expect(body.errors).toEqual([]);
 });
});
