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

// Exercise the actual WFS point-selection, alert conversion and HTTP reader.
// The concave geometry is a deliberately small synthetic counterpart of the
// recorded Bornheim incident, not a reconstruction of the original DWD data.
const outer=[[6.8613,50.7189],[7.0666,50.7189],[7.0666,50.74],[6.99,50.74],[6.99,50.8044],[6.8613,50.8044],[6.8613,50.7189]];
const bbox=[6.8613,50.7189,7.0666,50.8044];
const square=[[6,50],[8,50],[8,52],[6,52],[6,50]];
const hole=[[7,50.5],[7.5,50.5],[7.5,51],[7,51],[7,50.5]];
const feature=(geometry:unknown,properties:Record<string,unknown>={})=>({type:'Feature',id:'official-1',geometry,bbox,properties:{IDENTIFIER:'official-1',NAME:'Test-Warngebiet',STATUS:'Actual',MSGTYPE:'Alert',EVENT:'WINDBÖEN',HEADLINE:'Amtliche WARNUNG vor WINDBÖEN',DESCRIPTION:'Amtlicher Originaltext',SEVERITY:'Minor',EXPIRES:'2099-01-01T00:00:00Z',...properties}});
const actualWfs=source.slice(source.indexOf('function decodeXml('),source.indexOf('async function dwdWfsAlerts('));
function wfsAt(features:unknown[],lat:number,lon:number){
 const fetch=async()=>new Response(JSON.stringify({type:'FeatureCollection',features}),{headers:{'Content-Type':'application/json'}});
 const run=runInNewContext(actualWfs+';dwdWfsFrom',{fetch,URL,WORKER_VERSION:'test',TextDecoder,Uint8Array});
 return run('https://example.test/wfs',lat,lon,new AbortController().signal) as Promise<{id:string;description:string;area:string;level:string}[]>;
}
describe('DWD-WFS: amtliches Gebiet statt umschließender Box',()=>{
 it('weist den Rheidt-Testpunkt außerhalb eines konkaven MultiPolygons zurück',async()=>{
  expect(await wfsAt([feature({type:'MultiPolygon',coordinates:[[outer]]})],50.78,7.06)).toEqual([]);
 });
 it('behält eine tatsächlich betroffene Warnung mit Originalinhalt und Stufe',async()=>{
  expect(await wfsAt([feature({type:'MultiPolygon',coordinates:[[outer]]})],50.78,6.90)).toMatchObject([{id:'official-1',area:'Test-Warngebiet',description:'Amtlicher Originaltext',level:'yellow'}]);
 });
 it('schließt ein Loch auch bei passender Boundingbox aus',async()=>{
  expect(await wfsAt([feature({type:'Polygon',coordinates:[square,hole]})],50.78,7.06)).toEqual([]);
 });
 it.each([[51,8],[52,7],[50.75,7.5]])('berücksichtigt die echte äußere bzw. innere Polygongrenze bei %s/%s',async(lat,lon)=>{
  expect(await wfsAt([feature({type:'Polygon',coordinates:[square,hole]})],lat,lon)).toHaveLength(1);
 });
 it('erteilt bei einer leeren vollständigen WFS-Liste keine erfundene Warnung',async()=>{
  expect(await wfsAt([],50.78,7.06)).toEqual([]);
 });
 it.each([
  null,{type:'Point',coordinates:[7.06,50.78]},{type:'Polygon',coordinates:[]},
  {type:'Polygon',coordinates:[[[6,50],[8,50],[8,52],[6,52]]]},
  {type:'Polygon',coordinates:[[[6,50],[8,50],[null,52],[6,50]]]},
  {type:'Polygon',coordinates:[[[6,50],[7,50],[8,50],[6,50]]]},
  {type:'MultiPolygon',coordinates:[[square],[]]},
  {type:'GeometryCollection',geometries:[{type:'Polygon',coordinates:[square]},null]},
 ])('liefert bei nicht sicher auswertbarer aktiver Geometrie keine Boxwarnung oder falsche Entwarnung (%j)',async geometry=>{
  await expect(wfsAt([feature(geometry)],50.78,7.06)).rejects.toThrow(/DWD-WFS/);
 });
 it('ignoriert abgelaufene oder stornierte Meldungen selbst ohne Geometrie',async()=>{
  expect(await wfsAt([feature(null,{EXPIRES:'2000-01-01T00:00:00Z'}),feature(null,{MSGTYPE:'Cancel'})],50.78,7.06)).toEqual([]);
 });
});

describe('DWD-WFS: unbrauchbare Geometrie nutzt die vorhandene Quellenkette',()=>{
 const fullDwd=source.slice(source.indexOf('function decodeXml('),source.indexOf('async function nwsAlerts('));
 const primary='https://primary.test/wfs',backup='https://backup.test/wfs',cap='https://cap.test/feed';
 const collection=(features:unknown[])=>new Response(JSON.stringify({type:'FeatureCollection',features}));
 function dwdWithBackup(healthyBackup:boolean,capAvailable:boolean){
  const requests:string[]=[];
  const fetch=async(url:string)=>{
   const endpoint=url.split('?')[0];requests.push(endpoint);
   if(endpoint===primary)return collection([feature(null)]);
   if(endpoint===backup)return collection([feature(healthyBackup?{type:'Polygon',coordinates:[square]}:null)]);
   if(endpoint===cap)return capAvailable?new Response('<feed></feed>'):new Response('unavailable',{status:503});
   throw new Error('Unbekannte Testanfrage');
  };
  const run=runInNewContext(fullDwd+';dwdAlerts',{fetch,URL,WORKER_VERSION:'test',TextDecoder,Uint8Array,AbortController,setTimeout,clearTimeout,DWD_WFS_PRIMARY:primary,DWD_WFS_BACKUP:backup,DWD_CAP_FEED:cap,DWD_CAP_MAX_DOCUMENTS:40});
  return {requests,result:run(50.78,7.06,'Rheidt','Nordrhein-Westfalen','Niederkassel','de') as Promise<{alerts:unknown[];sourceStatus:{primary:string;endpoint?:string;complete?:boolean}}>};
 }
 it('wechselt vom geometrisch unbrauchbaren Hauptserver zur gültigen Ersatzantwort',async()=>{
  const {requests,result}=dwdWithBackup(true,false);
  expect(await result).toMatchObject({alerts:[{id:'official-1'}],sourceStatus:{primary:'DWD WFS',endpoint:backup}});
  expect(requests).toEqual([primary,backup]);
 });
 it('nutzt bei zwei unbrauchbaren WFS-Antworten die vorhandene CAP-Quelle',async()=>{
  const {requests,result}=dwdWithBackup(false,true);
  expect(await result).toMatchObject({alerts:[],sourceStatus:{primary:'DWD CAP',complete:true}});
  expect(requests).toEqual([primary,backup,cap]);
 });
 it('meldet einen Quellenausfall statt einer falschen Entwarnung, wenn auch CAP ausfällt',async()=>{
  const {requests,result}=dwdWithBackup(false,false);
  await expect(result).rejects.toThrow();
  expect(requests).toEqual([primary,backup,cap]);
 });
});

// DWD's polygon-only source contract must not change the generic aviation
// geometry helper, whose point/line cases intentionally use distance.
describe('Amtliche Warngeometrie: unveränderte Luftfahrt-Entfernungsprüfung',()=>{
 const worker=readFileSync(new URL('../../worker.js',import.meta.url),'utf8');
 const lines=(name:string)=>{const start=worker.indexOf('function '+name+'(');return worker.slice(start,worker.indexOf('\n',start));};
 const geometry=worker.slice(worker.indexOf('function pointInRing('),worker.indexOf('function parseCapPolygon('));
 const aviation=worker.slice(worker.indexOf('function aviationGeometryDistanceKm('),worker.indexOf('function aviationFeatures('));
 const relevant=runInNewContext([lines('number'),lines('distance'),geometry,aviation,';aviationGeometryRelevant'].join('\n'));
 it.each([
  ['pirep',{type:'Point',coordinates:[7.1,50.8]},true],
  ['metar',{type:'Point',coordinates:[7.1,50.8]},true],
  ['taf',{type:'Point',coordinates:[15,50.8]},false],
  ['cwa',{type:'LineString',coordinates:[[7.1,50.8],[8,51]]},true],
 ])('behält den Entfernungsfallback für %s (%j)',(source,geometry,expected)=>{
  expect(relevant(50.78,7.06,geometry,source)).toBe(expected);
 });
});
