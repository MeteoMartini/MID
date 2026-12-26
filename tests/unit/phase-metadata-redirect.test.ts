import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';

const source=readFileSync('worker-src/20-composite-models.js','utf8'),from=source.indexOf('async function midPhaseJsonResponse('),code=source.slice(from,source.indexOf('\n}',from)+2);
type Reply={status:number;location?:string;body?:unknown};
function setup(replies:Record<string,Reply>,claims=5){
 const calls:string[]=[];let left=claims;
 const fetchStub=async(input:string)=>{calls.push(input);const {status,location,body}=replies[input]??{status:404};return new Response(status<300?JSON.stringify(body??{}):null,{status,headers:location?{location}:{}})};
 const load=Function('fetch','openMeteoQuotaOrigin','rememberOpenMeteoQuota','openMeteoQuotaCooldownByOrigin',`${code};return midPhaseJsonResponse`)(fetchStub,()=>null,()=>{},new Map());
 return{calls,run:(url:string)=>load(url,{},6000,{remaining:(ms:number)=>ms,claim:()=>left-->0}) as Promise<{response:Response;payload:Record<string,unknown>}>};
}
const OLD='https://api.open-meteo.com/data/dwd_icon_eu/static/meta.json?cache_buster=1',NEW='https://api.open-meteo.com/data/dwd_icon_eu_native/static/meta.json?cache_buster=1';

// Open-Meteo renamed its ICON directories and answers the old names with 307 (observed 2026-12-26):
// without the hop every fallback model dropped out and the map had no precipitation type outside the RUC area.
describe('model metadata of the precipitation type fallback',()=>{
 it('follows one renamed model directory on the same host',async()=>{
  const {run,calls}=setup({[OLD]:{status:307,location:'/data/dwd_icon_eu_native/static/meta.json?cache_buster=1'},[NEW]:{status:200,body:{last_run_initialisation_time:7}}});
  const {response,payload}=await run(OLD);
  expect(response.ok).toBe(true);expect(payload.last_run_initialisation_time).toBe(7);expect(calls).toEqual([OLD,NEW]);
 });
 it('never leaves the host, never hops twice and charges the hop to the budget',async()=>{
  const away=setup({[OLD]:{status:307,location:'https://example.org/meta.json'}});
  expect((await away.run(OLD)).response.ok).toBe(false);expect(away.calls).toEqual([OLD]);
  const loop=setup({[OLD]:{status:307,location:NEW},[NEW]:{status:307,location:OLD}});
  expect((await loop.run(OLD)).response.ok).toBe(false);expect(loop.calls).toEqual([OLD,NEW]);
  const spent=setup({[OLD]:{status:307,location:NEW},[NEW]:{status:200}},1);
  expect((await spent.run(OLD)).response.ok).toBe(false);expect(spent.calls).toEqual([OLD]);
 });
});
