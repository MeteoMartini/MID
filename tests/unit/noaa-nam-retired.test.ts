import {afterEach,expect,it,vi} from 'vitest';
import {bestMatchModelInfo} from '../../src/weather';
// The shipped worker runs unchanged; only the HTTP boundary is controlled.
// @ts-expect-error The generated worker entry is plain JavaScript.
import worker from '../../worker.js';

afterEach(()=>vi.unstubAllGlobals());

// NWS SCN 26-47: NAM ended with the 12 UTC cycle of 3 November 2026; the last Open-Meteo run is 06 UTC that day.
it.each([['US',40.71,-74],['CA',45.5,-73.6]] as const)('never asks for NAM again, other regional models stay (%s)',async(country,lat,lon)=>{
 const models=new Set<string>();
 vi.stubGlobal('fetch',async(input:RequestInfo|URL)=>{
  const url=new URL(input instanceof Request?input.url:String(input));
  for(const model of (url.searchParams.get('models')||'').split(','))models.add(model);
  for(const match of url.pathname.matchAll(/\/data\/([^/]+)\//g))models.add(match[1]);
  return Response.json({error:true,reason:'offline'},{status:503});
 });
 const response=await worker.fetch(new Request(`https://mid.test/?mode=forecast-fusion&lat=${lat}&lon=${lon}&country=${country}`),{},{waitUntil(){}});
 expect([...models].filter(model=>/nam/.test(model))).toEqual([]);
 for(const model of ['ncep_hrrr_conus','cmc_gem_hrdps','cmc_gem_rdps'])expect(models).toContain(model);
 expect(await response.text()).not.toContain('NOAA NAM');
});
it('no longer names NAM among the models of a US location in the app',async()=>{
 const run=Math.floor(Date.now()/1000)-7200;
 vi.stubGlobal('fetch',async()=>Response.json({last_run_initialisation_time:run,last_run_availability_time:run+3600,update_interval_seconds:21600}));
 const info=JSON.stringify(await bestMatchModelInfo(40.71,-74,'US'));
 expect(info).toContain('GEM RDPS');
 expect(info).not.toContain('NOAA NAM');
});
