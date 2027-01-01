import {afterEach,expect,it,vi} from 'vitest';
// The shipped worker runs unchanged; only the HTTP boundary is controlled.
// @ts-expect-error The generated worker entry is plain JavaScript.
import worker from '../../worker.js';

afterEach(()=>vi.unstubAllGlobals());

// Open-Meteo rejects "3.5": „Expected Int at 'forecast_days'“ (live, 25.12.2026, NAM for the US and Canada).
it.each([['US',40.71,-74],['CH',47.37,8.54]] as const)('asks every single model for whole forecast days (%s)',async(country,lat,lon)=>{
 const days:string[]=[];
 vi.stubGlobal('fetch',async(input:RequestInfo|URL)=>{
  const url=new URL(input instanceof Request?input.url:String(input)),value=url.searchParams.get('forecast_days');
  if(value!==null&&url.hostname.endsWith('open-meteo.com'))days.push(value);
  return Response.json({error:true,reason:'offline'},{status:503});
 });
 await worker.fetch(new Request(`https://mid.test/?mode=forecast-fusion&lat=${lat}&lon=${lon}&country=${country}`),{},{waitUntil(){}});
 expect(days.length).toBeGreaterThan(5);
 expect(days.filter(value=>!/^\d+$/.test(value))).toEqual([]);
});
