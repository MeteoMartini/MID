import {readFileSync} from 'node:fs';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';

// The advice is pure; it is lifted from the generated Worker so that the test
// exercises the shipped code without the Netatmo OAuth round trip.
const source=readFileSync(new URL('../../worker/metar-proxy.js',import.meta.url),'utf8');
const start=source.indexOf('function ventilationClockMinutes'),end=source.indexOf('async function ventilationAdvice(');
const advise=new Function('number','clamp',`${source.slice(start,end).replace(/async function ventilationForecast\(/,'async function unusedForecast(')};return ventilationRoomAdvice;`)(
 (v:unknown)=>v===null||v===undefined||v===''||!Number.isFinite(Number(v))?undefined:Number(v),
 (v:number,min:number,max:number)=>Math.max(min,Math.min(max,v))) as (room:object,rule:object,forecast:object)=>any;

const HOUR=3600000,NOW=Date.parse('2026-07-01T14:30:00Z');
const rule={roomId:'r',enabled:true,earliest:'00:00',latest:'23:59',minMinutes:15,maxMinutes:30};
const room=(change:object={})=>({id:'r',name:'Büro',temperature:25,humidity:50,co2:1200,timestamp:new Date(NOW).toISOString(),...change});
/** Row `h` is the full hour h; amounts and gusts on it belong to the hour before it. */
const rows=(change:Record<number,object>={},outdoor:object={})=>Array.from({length:8},(_,i)=>{const h=14+i,epoch=Date.parse(`2026-07-01T${h}:00:00Z`);return{time:`2026-07-01T${h}:00`,epoch,leadHours:(epoch-NOW)/HOUR,temperature:18,humidity:60,precipitationProbability:5,precipitation:0,weatherCode:1,gustKmh:15,...outdoor,...(change[h]??{})}});
const rain={precipitation:3,precipitationProbability:90,weatherCode:63};

describe('ventilation window uses the hour it actually covers',()=>{
 beforeEach(()=>{vi.useFakeTimers({toFake:['Date']});vi.setSystemTime(NOW)});
 afterEach(()=>{vi.useRealTimers()});

 it('does not open the window while it rains in the running hour',()=>{
  const advice=advise(room(),rule,{rows:rows({15:rain})});
  expect(advice.status).toBe('later');expect(advice.startLabel).toBe('15:00');
 });
 it('ignores rain of the hour that is already over and starts now',()=>{
  const advice=advise(room(),rule,{rows:rows({14:rain})});
  expect(advice.status).toBe('open');expect(advice.startLabel).toBe('14:30');expect(advice.end).toBe('15:00');
 });
 it('requires the following hour when the window reaches into it',()=>{
  vi.setSystemTime(NOW+12*60000);
  const advice=advise(room(),rule,{rows:rows({16:rain}).map(row=>({...row,leadHours:(row.epoch-Date.now())/HOUR}))});
  expect(advice.status).toBe('later');expect(advice.startLabel).toBe('16:00');
 });
 it('recommends nothing when the covering interval is missing',()=>{
  const advice=advise(room(),rule,{rows:rows().slice(0,1)});
  expect(advice.status).toBe('wait');
 });
 it('does not cool with air that would make the room damp',()=>{
  const muggy={temperature:23,humidity:85};
  expect(advise(room({co2:500}),rule,{rows:rows({},muggy)}).status).toBe('wait');
  const air=advise(room({co2:1200}),rule,{rows:rows({},muggy)});
  expect(air.status).toBe('open');expect(air.reasons.join(' · ')).toContain('Außenluft feuchter');
 });
 it('names the day when the window is only tomorrow',()=>{
  const day=rows().map((row,i)=>i<2?row:{...row,time:row.time.replace('07-01','07-02'),epoch:row.epoch+24*HOUR,leadHours:row.leadHours+24});
  expect(advise(room(),{...rule,earliest:'16:00'},{rows:day}).summary).toContain('ab morgen 16:00 Uhr');
 });
 it('writes temperature differences with a German decimal comma',()=>{
  expect(advise(room(),rule,{rows:rows()}).reasons[0]).toBe('außen 7,0 K kühler');
 });
});
