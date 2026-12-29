import {afterAll,describe,expect,it} from 'vitest';
import {buildSync} from 'esbuild';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

// Bundle the actual canonical parser, not a copied accumulation implementation.
const dir=mkdtempSync(join(tmpdir(),'mid-six-hour-'));
const root=fileURLToPath(new URL('../../',import.meta.url));
buildSync({stdin:{contents:readFileSync(new URL('../../src/weather.ts',import.meta.url),'utf8')+'\nexport {parseModelMembers,hourlyEnsembleDiagnostic,ensembleCacheKey,aggregateMembers};',resolveDir:resolve(root,'src'),loader:'ts'},outfile:join(dir,'weather.mjs'),bundle:true,platform:'node',format:'esm',logLevel:'silent'});
const api=await import(pathToFileURL(join(dir,'weather.mjs')).href);
afterAll(()=>rmSync(dir,{recursive:true,force:true}));
const H=3_600_000;
function fixture(start='2026-12-20T00:00:00Z',zone='UTC',offset=0,days=3){
 const base=Date.parse(start),time=Array.from({length:days*24+1},(_,i)=>new Date(base+i*H).toISOString());
 return {timezone:zone,utc_offset_seconds:offset,hourly:{time,temperature_2m:time.map(()=>10),precipitation:time.map(()=>1),temperature_2m_spread:time.map(()=>1),precipitation_spread:time.map(()=>0)}};
}
const rows=(w:ReturnType<typeof fixture>)=>api.parseModelMembers(w,{id:'native-fixture',distributionMode:'native-members'})?.members.get('_control');
const day=(w:ReturnType<typeof fixture>,date='2026-12-21')=>rows(w)!.find((d:{date:string})=>d.date===date)!;
function set(w:ReturnType<typeof fixture>,stamp:string,value:unknown){const i=w.hourly.time.indexOf(stamp);expect(i).toBeGreaterThanOrEqual(0);w.hourly.precipitation[i]=value as number;return w;}
describe('APR #1147: original six-hour precipitation windows at each horizon',()=>{
 it('requires all six original hours rather than accepting five',()=>{
  const w=set(fixture(),'2026-12-21T03:00:00.000Z',null);
  expect(day(w).precipitationWindows[0]).toBeNaN();expect(day(w).precipitationWindows.slice(1)).toEqual([6,6,6]);
 });
 it.each([undefined,NaN,Infinity,-1,false,true,'0','',150])('keeps an invalid original amount %s unavailable',value=>{
  expect(day(set(fixture(),'2026-12-21T03:00:00.000Z',value)).precipitationWindows[0]).toBeNaN();
 });
 it('does not fill an omitted native timestamp',()=>{
  const w=fixture(),i=w.hourly.time.indexOf('2026-12-21T03:00:00.000Z');
  for(const field of Object.values(w.hourly))field.splice(i,1);
  expect(day(w).precipitationWindows[0]).toBeNaN();
 });
 it('rejects duplicate timestamps even when the frame count hides a hole',()=>{
  const w=fixture(),i=w.hourly.time.indexOf('2026-12-21T03:00:00.000Z');w.hourly.time[i]=w.hourly.time[i-1];
  expect(day(w).precipitationWindows[0]).toBeNaN();
 });
 it('does not double-count a duplicated positive slot',()=>{
  const w=fixture(),i=w.hourly.time.indexOf('2026-12-21T03:00:00.000Z');
  for(const field of Object.values(w.hourly))field.splice(i,0,field[i]);
  expect(day(w).precipitationWindows[0]).toBeNaN();
 });
 it('does not fill an off-grid native slot with its nearest hour',()=>{
  const w=fixture(),i=w.hourly.time.indexOf('2026-12-21T03:00:00.000Z');w.hourly.time[i]='2026-12-21T03:05:00.000Z';
  expect(day(w).precipitationWindows[0]).toBeNaN();
 });
 it('keeps a completely evidenced real zero window',()=>{
  const w=fixture();for(let hour=1;hour<=6;hour++)set(w,`2026-12-21T${String(hour).padStart(2,'0')}:00:00.000Z`,0);
  expect(day(w).precipitationWindows).toEqual([0,6,6,6]);
 });
 it('keeps original admitted high amounts without capping their sum',()=>{
  const w=fixture();for(let hour=1;hour<=6;hour++)set(w,`2026-12-21T${String(hour).padStart(2,'0')}:00:00.000Z`,149);
  expect(day(w).precipitationWindows[0]).toBe(894);
 });
 it('assigns the 06:00 and following midnight end stamps to their actual preceding blocks',()=>{
  const w=fixture();set(w,'2026-12-21T00:00:00.000Z',80);set(w,'2026-12-21T06:00:00.000Z',7);set(w,'2026-12-22T00:00:00.000Z',9);
  expect(day(w).precipitationWindows).toEqual([12,6,6,14]);
 });
 it.each([1,7,14])('preserves correct original windows at horizon day %s',lead=>{
  const w=fixture('2026-12-20T00:00:00Z','UTC',0,15),date=new Date(Date.parse('2026-12-20T00:00:00Z')+lead*24*H).toISOString().slice(0,10),before=structuredClone(w);
  expect(day(w,date).precipitationWindows).toEqual([6,6,6,6]);expect(w).toEqual(before);
 });
 it.each([
  ['2027-03-27T00:00:00Z','2027-03-28',3600,5],
  ['2027-10-30T00:00:00Z','2027-10-31',7200,7],
 ] as const)('uses the real spring/autumn civil 00–06 window for %s', (start,date,offset,count)=>{
  const w=fixture(start,'Europe/Berlin',offset);expect(day(w,date).precipitationWindows).toEqual([count,6,6,6]);
 });
 it.each([
  ['2027-03-27T00:00:00Z','2027-03-28',0,4],
  ['2027-10-30T00:00:00Z','2027-10-31',7200,8],
 ] as const)('supports a real two-hour clock change at %s without an arbitrary six/seven-hour cap',(start,date,offset,count)=>{
  const w=fixture(start,'Antarctica/Troll',offset);expect(day(w,date).precipitationWindows).toEqual([count,6,6,6]);
 });
 it('does not split an unaligned half-hour DST accumulation into invented whole slots',()=>{
  const w=fixture('2026-10-03T00:00:00Z','Australia/Lord_Howe',37800);
  expect(day(w,'2026-10-04').precipitationWindows[0]).toBeNaN();
 });
 it('does not accept six of the seven real autumn hours as a complete window',()=>{
  const w=set(fixture('2027-10-30T00:00:00Z','Europe/Berlin',7200),'2027-10-31T02:00:00.000Z',null);
  expect(day(w,'2027-10-31').precipitationWindows[0]).toBeNaN();
 });
 it('keeps hourly statistics separate from member extrema and probabilities',()=>{
  const w=set(fixture('2026-12-20T00:00:00Z','UTC',0,7),'2026-12-21T03:00:00.000Z',null);
  w.hourly.temperature_2m.fill(0);
  w.hourly.temperature_2m_spread.fill(10);
  const model={id:'spread-fixture',label:'Fixture',family:'fixture',independenceGroup:'fixture',distributionMode:'mean-spread'};
  const epoch=Date.parse('2026-12-21T03:00Z');
  expect(api.hourlyEnsembleDiagnostic(w,model,epoch)).toEqual({label:'Fixture',temperature:0,spread:10,precipitation:null,epoch});
  expect(api.parseModelMembers(w,model)).toBeNull();
  expect(api.hourlyEnsembleDiagnostic(w,model,Date.parse('2027-01-01T00:00Z'))).toBeNull();
  const data={...w.hourly} as Record<string,unknown[]>;
  data.temperature_2m_member01=w.hourly.time.map((_,i)=>i%2?10:-10);
  data.temperature_2m_member02=w.hourly.time.map((_,i)=>i%2?-10:10);
  const result=api.parseModelMembers({...w,hourly:data},{id:'actual'});
  for(const key of ['_member01','_member02'])expect(result.members.get(key)[1]).toMatchObject({max:10,min:-10});
 });
 it('versions the changed derived-window cache semantics',()=>{
  expect(api.ensembleCacheKey(50,7)).toContain('native-six-hour-end-v1:members-only');
 });
 it.each(['wet','dry','missing','missing-low-rate'] as const)('reaches actual ensemble probability consumers with %s coverage',mode=>{
  const w=fixture();
  if(mode==='missing-low-rate')for(let hour=1;hour<=6;hour++)set(w,`2026-12-21T${String(hour).padStart(2,'0')}:00:00.000Z`,.04);
  if(mode==='missing'||mode==='missing-low-rate')set(w,'2026-12-21T03:00:00.000Z',null);
  if(mode==='dry')for(let hour=1;hour<=6;hour++)set(w,`2026-12-21T${String(hour).padStart(2,'0')}:00:00.000Z`,0);
  const hourly=w.hourly as Record<string,unknown[]>;
  for(const id of ['01','02']){hourly['temperature_2m_member'+id]=[...w.hourly.temperature_2m];hourly['precipitation_member'+id]=[...w.hourly.precipitation]}
  const results=['a','b'].map(id=>api.parseModelMembers(w,{id,label:id,family:id,independenceGroup:id,maxDays:15,resolutionKm:25,updateHours:6}));
  const output=api.aggregateMembers(results).find((d:{date:string})=>d.date==='2026-12-21');expect(output).toBeDefined();
  const window=output.precipitationProbabilityWindows.find((p:{startHour:number})=>p.startHour===0);
  if(mode==='missing'||mode==='missing-low-rate')expect(window).toBeUndefined();else expect(window.probability).toBe(mode==='dry'?0:100);
 });

});
