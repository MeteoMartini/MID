import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
// @ts-expect-error generated worker aggregate has no declaration file
import worker from '../../worker/metar-proxy.js';

const BASE=Date.parse('2026-12-25T08:00:00Z'),MIN=60000;
type Frame={time:string;rate:number;dataAvailable:boolean;future:boolean};
type Radar={source:string;coverage?:boolean;quality:string;currentRate:number;endOpenEnded?:boolean;nowcastSeries?:Frame[]};
let requested:string[]=[];
/** Bright Sky encodes "no radar" as 0. `wet(lead)` returns hundredths of a millimetre per five minutes. */
const brightSky=(wet:(lead:number)=>number)=>vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=String(input instanceof Request?input.url:input);requested.push(url);
 if(url.startsWith('https://api.brightsky.dev/radar'))return new Response(JSON.stringify({latlon_position:{x:0,y:0},radar:Array.from({length:37},(_,i)=>{const lead=(i-12)*5,time=new Date(BASE+lead*MIN).toISOString();return{timestamp:time,source:`RADOLAN::RV::${lead<=0?time:new Date(BASE).toISOString()}`,precipitation_5:[[wet(lead)]]}})}));
 return new Response('',{status:503})}));
const nowcast=async(lat:number,lon:number,country:string,fast=1)=>(await (await worker.fetch(new Request(`https://mid.test/?mode=radar-nowcast&stage=dwd&lat=${lat}&lon=${lon}&country=${country}&fast=${fast}`),{},{waitUntil(){}})).json()) as Radar;
const at=(radar:Radar,lead:number)=>radar.nowcastSeries!.find(frame=>Date.parse(frame.time)===BASE+lead*MIN)!;

describe('DWD radar nowcast outside Germany',()=>{
 beforeEach(()=>{requested=[];vi.useFakeTimers({toFake:['Date']});vi.setSystemTime(new Date(BASE+3*MIN))});
 afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});

 it.each([1,0])('delivers the two-hour nowcast for Sölden (fast=%i) without further radar requests',async fast=>{
  brightSky(()=>5);const radar=await nowcast(46.97,11,'AT',fast);
  expect(radar.source).toBe('dwd');expect(radar.quality).toBe('medium');expect(radar.currentRate).toBeCloseTo(.6);
  expect(radar.nowcastSeries!.filter(frame=>frame.future&&frame.dataAvailable)).toHaveLength(24);
  expect(requested.filter(url=>url.includes('/geoserver/'))).toEqual([]);
 });
 it('states dryness only as far ahead as the radar coverage is established',async()=>{
  brightSky(()=>0);const radar=await nowcast(46.97,11,'AT');
  expect(at(radar,0).dataAvailable).toBe(true);expect(at(radar,80).dataAvailable).toBe(true);
  expect(at(radar,85).dataAvailable).toBe(false);expect(at(radar,120).dataAvailable).toBe(false);
 });
 it('keeps rain that arrives beyond that limit',async()=>{
  brightSky(lead=>lead>=100?5:0);const radar=await nowcast(46.97,11,'AT');
  expect(at(radar,90).dataAvailable).toBe(false);expect(at(radar,100)).toMatchObject({dataAvailable:true,future:true});expect(at(radar,100).rate).toBeGreaterThan(.5);
 });
 it('leaves the end of rain open when it falls into the unverified part',async()=>{
  brightSky(lead=>lead<=90?5:0);expect((await nowcast(46.97,11,'AT')).endOpenEnded).toBe(true);
 });
 it.each([['Wien',48.2,16.37,'AT'],['Bozen',46.5,11.35,'IT'],['Kopenhagen',55.68,12.57,'DK'],['Zermatt',46.02,7.75,'CH']])('claims nothing for %s',async(_name,lat,lon,country)=>{
  brightSky(()=>0);const radar=await nowcast(lat as number,lon as number,country as string);
  expect(radar.source).toBe('model');expect(radar.coverage).toBe(false);expect(requested).toEqual([]);
 });
 it('leaves places in Germany unchanged',async()=>{
  brightSky(()=>0);const radar=await nowcast(47.49,11.1,'DE');
  expect(radar.quality).toBe('high');expect(radar.nowcastSeries!.every(frame=>frame.dataAvailable)).toBe(true);
 });
});
