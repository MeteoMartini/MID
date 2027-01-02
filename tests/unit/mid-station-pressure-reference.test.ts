import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';

const worker=readFileSync(new URL('../../worker-src/00-core-observations.js',import.meta.url),'utf8');
const source=(name:string)=>{const start=worker.indexOf(`async function ${name}(`);return worker.slice(start,worker.indexOf('\n',start))};
const number=(value:unknown)=>value===null||value===undefined||value===''||!Number.isFinite(Number(value))?undefined:Number(value);
const common={number,localeNumber:number,safeDate:(value:unknown)=>value,distance:()=>1000,WORKER_VERSION:'test',officialObservationRow:(row:object)=>row,declaredKmh:()=>undefined,declaredMillimetres:()=>undefined,stationSiteClass:()=>''};
const build=(name:string,scope:Record<string,unknown>)=>new Function(...Object.keys(scope),`return ${source(name)}`)(...Object.values(scope));
const json=(value:unknown)=>({ok:true,json:async()=>value});

describe('Bezugshöhe des Stationsdrucks',()=>{
 it('AEMET: pres ist Stationsdruck, nur pres_nmar gilt auf Meereshöhe',async()=>{
  const item={idema:'5783',ubi:'SEVILLA',lat:37.4,lon:-5.9,alt:500,fint:'2027-01-02T08:00:00Z',ta:10,pres:955.1},answers=[json({datos:'https://opendata.aemet.es/x'}),json([item,{...item,idema:'B',pres_nmar:1017.1}])];
  const rows=await build('aemetRows',{...common,aemetCoordinate:number,fetchWithDeadline:async()=>answers.shift()})(37.4,-5.9,50,{AEMET_API_KEY:'x'});
  expect(rows[0].pressureMsl).toBeUndefined();expect(rows[0].pressure).toBe(955.1);
  expect(rows[1].pressureMsl).toBe(1017.1);
 });
 it('NWS: barometricPressure ist QNH und ersetzt keinen Druck auf Meereshöhe',async()=>{
  const reading=(seaLevelPressure:number|null)=>({properties:{timestamp:'2027-01-02T07:54:00Z',temperature:{value:0},barometricPressure:{value:99530},seaLevelPressure:{value:seaLevelPressure}}});
  const run=(value:number|null)=>{const answers=[{properties:{observationStations:'https://api.weather.gov/s'}},{features:[{geometry:{coordinates:[-112,40.8]},properties:{stationIdentifier:'KSLC',elevation:{value:1288}}}]},reading(value)];return build('nwsRows',{...common,NWS_POINTS:'',nwsMeasurement:(field:any)=>number(field?.value),fetchJson:async()=>answers.shift()})(40.8,-112,50)};
  const [missing]=await run(null),[known]=await run(99240);
  expect(Number.isFinite(missing.pressureMsl)).toBe(false);expect(missing.altim).toBeCloseTo(995.3);
  expect(known.pressureMsl).toBeCloseTo(992.4);
 });
});
