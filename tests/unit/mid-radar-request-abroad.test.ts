import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';

type Call={mode:string|null;stage:string|null;country:string|null};
const calls:Call[]=[];
const dwd={source:'dwd',provider:'DWD RV',quality:'medium',radarProbability:98,currentRate:.5,summary:'x',coverage:true,observedAt:'2026-12-25T07:50:00.000Z',nowcastSeries:[]};
const load=async()=>{vi.resetModules();return(await import('../../src/weather')).radarNowcast};

describe('radar request abroad',()=>{
 beforeEach(()=>{calls.length=0;vi.stubEnv('VITE_RADAR_PROXY_URL','https://mid-radar.test/');vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>{const url=new URL(String(input instanceof Request?input.url:input)),mode=url.searchParams.get('mode'),stage=url.searchParams.get('stage');calls.push({mode,stage,country:url.searchParams.get('country')});
  return mode==='radar-nowcast'&&stage==='dwd'?new Response(JSON.stringify(dwd),{headers:{'content-type':'application/json'}}):new Response('{"error":"QA"}',{status:503})}))});
 afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals()});

 it('asks for the DWD nowcast in Sölden first',async()=>{
  const radar=await (await load())(46.97,11,'AT',undefined,true);
  expect(radar?.source).toBe('dwd');expect(calls).toEqual([{mode:'radar-nowcast',stage:'dwd',country:'AT'}]);
 });
 it('does not request German station and RADOLAN products for a place abroad',async()=>{
  expect((await (await load())(46.97,11,'AT'))?.source).toBe('dwd');
  expect([...new Set(calls.map(call=>call.mode))].sort()).toEqual(['opera-raster-meta','radar-nowcast']);
 });
 it('leaves the DWD stage out where no DWD radar can reach',async()=>{
  await (await load())(41.9,12.5,'IT',undefined,true);expect(calls.some(call=>call.stage==='dwd')).toBe(false);
 });
});
