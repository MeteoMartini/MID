import {afterEach,describe,expect,it,vi} from 'vitest';
import {surelyWarm,type ModelPhase} from '../../src/radarPhaseTimeline';

vi.mock('../../src/radarFile',()=>({openRadarFile:async()=>{
 const stamp=new Date(Date.now()-5*60000).toISOString();
 const nodes:Record<string,unknown>={
  where:{attrs:{projdef:'+proj=stere +lat_ts=60 +lat_0=90 +lon_0=10 +x_0=543196.83521776402 +y_0=3622588.8619310022 +units=m +a=6378137 +b=6356752.3142451802 +no_defs'}},
  'dataset1/what':{attrs:{enddate:stamp.slice(0,10).replace(/-/g,''),endtime:stamp.slice(11,19).replace(/:/g,'')}},
  'dataset1/data1/what':{attrs:{quantity:'CLASS'}},
  'dataset1/data1/data':{shape:[1200,1100],attrs:{},zones:{cells:new Uint8Array(550*600).fill(1),ice:new Uint8Array(550*600),width:550,height:600}},
 };
 return{get:(path:string)=>nodes[path]};
}}));

describe('Niederschlagsart: Herkunft der Angaben',()=>{
 afterEach(()=>vi.unstubAllGlobals());
 it('erfindet keine gemessenen Termine, wenn frühere Dateien fehlen',async()=>{
  vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL)=>String(input).includes('LATEST')?new Response(new ArrayBuffer(8)):new Response('',{status:404})));
  const {sitePhaseMeasurements}=await import('../../src/dwdHymecSource');
  const points=await sitePhaseMeasurements(51,10);
  expect(points).toHaveLength(1);
 });
 const slot=(temperature?:number):ModelPhase=>({start:0,end:1,temperature});
 it('gilt nur als sicher warm, wenn jeder Termin eine Temperatur ab 10 °C hat',()=>{
  expect(surelyWarm([slot(12),slot(10)])).toBe(true);
  expect(surelyWarm([slot(12),slot(9.9)])).toBe(false);
  expect(surelyWarm([slot(12),slot(undefined)])).toBe(false);
  expect(surelyWarm([])).toBe(false);
 });
});
