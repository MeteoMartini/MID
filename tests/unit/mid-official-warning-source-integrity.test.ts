import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript-strada';
import {describe,it,expect} from 'vitest';

// Original adapter + original transport/cache together; only clock, storage and
// HTTP boundaries are controlled. No copied freshness or validation algorithm.
const read=(path:string)=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const compile=(code:string)=>ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const workerCode=compile(read('src/workerClient.ts').replace("import {MID_VERSION} from './version';","const MID_VERSION='audit';").replace('import.meta.env','({})'));
const source=ts.createSourceFile('weather.ts',read('src/weather.ts'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
const adapter=source.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='officialWarnings');
if(!adapter)throw Error('Production officialWarnings adapter missing');
const adapterCode=compile(adapter.getText(source));
const T0=Date.parse('2026-12-22T00:00:00Z'),MINUTE=60000;
const empty={alerts:[],provider:'DWD'},alert={id:'dwd-fixture',headline:'Amtliche Testmeldung',level:'yellow',description:'Originaltext'};
function harness(payload:unknown=empty){
 const state={now:T0,payload,fail:false,calls:0};
 class Clock extends Date{constructor(value?:number|string){super(value===undefined?state.now:value)}static now(){return state.now}}
 const storage=new Map<string,string>();
 const context=vm.createContext({Date:Clock,URL,URLSearchParams,Response,Headers,AbortController,DOMException,Error,TypeError,setTimeout,clearTimeout,
  location:new URL('https://www.midwx.app/'),localStorage:{getItem:(key:string)=>storage.get(key)??null,setItem:(key:string,value:string)=>storage.set(key,value)},
  fetch:async()=>{state.calls++;if(state.fail)throw Error('Controlled source outage');return new Response(JSON.stringify(state.payload),{headers:{'content-type':'application/json'}})}});
 const module=(code:string)=>{const exports={};return vm.runInContext('(function(exports,module){'+code+';return module.exports;})',context)(exports,{exports})};
 const worker=module(workerCode);
 Object.assign(context,{fetchWorkerJson:worker.fetchWorkerJson,fetchWorkerJsonWithEvidence:worker.fetchWorkerJsonWithEvidence,countryCodeFromLocation:()=> 'DE'});
 const original=module(adapterCode);
 return{state,load:(signal?:AbortSignal)=>original.officialWarnings(50.8,7.03,'DE','Testort',undefined,undefined,signal),
  loadAt:(latitude:number,longitude:number)=>original.officialWarnings(latitude,longitude,'DE','Testort')};
}

describe('official warning source integrity through the actual Worker transport',()=>{
 it('does not reuse an empty feed at another point in the same rounded coordinate cell',async()=>{
  const h=harness();await h.loadAt(50.8,7.03);h.state.payload={alerts:[alert],provider:'DWD'};
  expect((await h.loadAt(50.8004,7.03)).alerts).toEqual([alert]);expect(h.state.calls).toBe(2);
 });
 it('reuses the original point on A-to-B-to-A return without renewing its receipt age',async()=>{
  const h=harness();await h.loadAt(50.8,7.03);h.state.now+=MINUTE;await h.loadAt(50.804,7.03);
  h.state.now+=MINUTE;expect(await h.loadAt(50.8,7.03)).toEqual({...empty,receivedAt:T0});expect(h.state.calls).toBe(2);
  h.state.now=T0+3*MINUTE+1;h.state.fail=true;await expect(h.loadAt(50.8,7.03)).rejects.toThrow();
 });
 it('accepts a confirmed empty feed and preserves real alert text and severity',async()=>{
  expect(await harness().load()).toEqual({...empty,receivedAt:T0});
  expect(await harness({alerts:[alert],provider:'DWD'}).load()).toEqual({alerts:[alert],provider:'DWD',receivedAt:T0});
 });
 it('retains the existing three-minute fresh cache without another request',async()=>{
  const h=harness();await h.load();h.state.now+=3*MINUTE;h.state.fail=true;
  expect(await h.load()).toEqual({...empty,receivedAt:T0});expect(h.state.calls).toBe(1);
 });
 it.each([3*MINUTE+1,4*MINUTE,29*MINUTE])('never upgrades an expired empty feed to current all-clear at age %i ms',async age=>{
  const h=harness();await h.load();h.state.now+=age;h.state.fail=true;
  await expect(h.load()).rejects.toThrow();expect(h.state.calls).toBeGreaterThan(1);
 });
 it('does not silently certify old positive warnings as a fresh source result',async()=>{
  const h=harness({alerts:[alert],provider:'DWD'});await h.load();h.state.now+=4*MINUTE;h.state.fail=true;
  await expect(h.load()).rejects.toThrow();
 });
 it('recovers through an actual successful request after an outage',async()=>{
  const h=harness();await h.load();h.state.now+=4*MINUTE;h.state.fail=true;await expect(h.load()).rejects.toThrow();
  h.state.fail=false;h.state.payload={alerts:[alert],provider:'DWD'};const recovered=await h.load();expect(recovered.alerts).toEqual([alert]);expect(recovered.receivedAt).toBe(T0+4*MINUTE);
 });
 it.each([undefined,'','   ','CAP','cap',{},42])('rejects unconfirmed source %j even with an empty alert list',async provider=>{
  await expect(harness({alerts:[],provider}).load()).rejects.toThrow();
 });
 it('supports the existing named coverage metadata without inventing a source',async()=>{
  const result=await harness({alerts:[],coverage:'Meteoalarm'}).load();expect(result.alerts).toEqual([]);expect(result.provider||result.coverage).toBe('Meteoalarm');
 });
 it.each([undefined,null,{},'not-an-array',[null],[{}],[{id:'x'}],[{id:'x',headline:{text:'invalid'}}]].map(alerts=>({alerts})))('never converts missing or malformed alert data $alerts into an empty feed',async({alerts})=>{
  await expect(harness({alerts,provider:'DWD'}).load()).rejects.toThrow();
 });
 it('does not discard a corrupt row from a partly valid feed',async()=>{
  await expect(harness({alerts:[alert,{id:'broken'}],provider:'DWD'}).load()).rejects.toThrow();
 });
 it('does not return cached data to an already-aborted consumer',async()=>{
  const h=harness();await h.load();const controller=new AbortController();controller.abort();
  await expect(h.load(controller.signal)).rejects.toThrow();expect(h.state.calls).toBe(1);
 });
});
