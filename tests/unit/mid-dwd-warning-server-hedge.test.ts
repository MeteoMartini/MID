import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';

// Runs the real worker function; only the per-server request is replaced.
const source=readFileSync(new URL('../../worker-src/00-core-observations.js',import.meta.url),'utf8');
const start=source.indexOf('async function dwdWfsAlerts('),end=source.indexOf('\nfunction entryScore(',start);
type Reply={after:number;value?:any;error?:string};
function setup(primary:Reply,backup:Reply){
 const calls:{base:string;at:number;signal:AbortSignal}[]=[],t0=Date.now();
 const dwdWfsFrom=vi.fn((base:string,_lat:number,_lon:number,signal:AbortSignal)=>{calls.push({base,at:Date.now()-t0,signal});const reply=base==='haupt'?primary:backup;
  return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reply.error?reject(new Error(reply.error)):resolve(reply.value),reply.after);signal?.addEventListener('abort',()=>{clearTimeout(timer);reject(new Error('abgebrochen'))})})});
 const run=runInNewContext(`${source.slice(start,end)};dwdWfsAlerts`,{dwdWfsFrom,DWD_WFS_PRIMARY:'haupt',DWD_WFS_BACKUP:'ersatz',setTimeout,clearTimeout,AbortController,Promise,Error});
 return{calls,run:()=>run(53.5,10) as Promise<{alerts:any[];endpoint:string}>};
}
const warning=[{id:'w'}];
describe('DWD-Warnungen: zwei gleichwertige Server',()=>{
 beforeEach(()=>{vi.useFakeTimers()});afterEach(()=>vi.useRealTimers());
 it('fragt bei schneller Antwort nur den Hauptserver',async()=>{
  const{calls,run}=setup({after:900,value:warning},{after:100,value:warning}),result=run();await vi.advanceTimersByTimeAsync(5_000);
  expect(await result).toEqual({alerts:warning,endpoint:'haupt'});expect(calls).toHaveLength(1);
 });
 it('fragt nach 1,5 s den zweiten Server und bricht den langsamen ab',async()=>{
  const{calls,run}=setup({after:40_000,value:[]},{after:1_000,value:warning}),result=run();await vi.advanceTimersByTimeAsync(2_500);
  expect(await result).toEqual({alerts:warning,endpoint:'ersatz'});expect(calls.map(c=>c.at)).toEqual([0,1_500]);expect(calls[0].signal.aborted).toBe(true);
 });
 it('wechselt bei einem Fehler sofort',async()=>{
  const{calls,run}=setup({after:50,error:'HTTP 503'},{after:100,value:warning}),result=run();await vi.advanceTimersByTimeAsync(200);
  expect((await result).endpoint).toBe('ersatz');expect(calls[1].at).toBe(50);
 });
 it('nutzt den langsamen Hauptserver, wenn der zweite ausfällt',async()=>{
  const{run}=setup({after:6_000,value:warning},{after:100,error:'HTTP 503'}),result=run();await vi.advanceTimersByTimeAsync(6_000);
  expect((await result).endpoint).toBe('haupt');
 });
 it('meldet einen Ausfall statt „keine Warnung“, wenn beide zu lange brauchen',async()=>{
  const{calls,run}=setup({after:60_000,value:[]},{after:60_000,value:[]}),outcome=run().then(()=>'Antwort',()=>'Ausfall');await vi.advanceTimersByTimeAsync(8_000);
  expect(await outcome).toBe('Ausfall');expect(calls.every(c=>c.signal.aborted)).toBe(true);
 });
 it('behandelt eine Antwort ohne Warnliste nicht als warnfrei',()=>{
  const at=source.indexOf('async function dwdWfsFrom('),body=source.slice(at,source.indexOf('\n}',at));
  expect(body).toContain('if(!Array.isArray(data?.features))throw');expect(body).not.toContain('data.features:[]');
 });
});
