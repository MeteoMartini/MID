import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import {parseMidAbsoluteSourceTime} from '../../src/sourceTimeIntegrityEvidence';
import {hasTwinDailyRainProof,parseTwinNativePrecipitationInterval,verifyTwinDailyAccumulation} from '../../src/twinPrecipitationPeriodEvidence';
const now=Date.parse('2026-12-07T22:00:00Z'),sourceId='station:DWD:test';
const p={sourceId,startAt:'2026-12-06T22:50:00Z',endAt:'2026-12-06T23:00:00Z',unit:'mm',provenance:'provider-native'};
describe('native station daily rain admission',()=>{
 it('requires explicit absolute times, actual source identity, native mm and finite nonnegative numbers',()=>{
  const accepted=parseTwinNativePrecipitationInterval(p,0,sourceId,now);expect(accepted?.amountMm).toBe(0);
  expect(parseTwinNativePrecipitationInterval(p,1000,sourceId,now)?.amountMm).toBe(1000);
  for(const amount of [null,undefined,'0',false,-1,NaN,Infinity])expect(parseTwinNativePrecipitationInterval(p,amount,sourceId,now)).toBeNull();
  for(const period of [null,{...p,sourceId:'different'},{...p,unit:'mm/h'},{...p,provenance:'derived'},{...p,startAt:'2026-12-06T22:50:00'},{...p,endAt:'2026-02-31T23:00:00Z'},{...p,startAt:p.endAt},{...p,endAt:'2026-12-08T00:00:00Z'}])expect(parseTwinNativePrecipitationInterval(period,0,sourceId,now)).toBeNull();
 });
 it('does not replace legacy zero, interval gaps or another provider with an independent dry day',()=>{
  const w={startMs:Date.parse('2026-12-05T23:00:00Z'),endMs:Date.parse('2026-12-06T23:00:00Z'),timezone:'Europe/Berlin'};
  const proof={schema:'mid-native-daily-rain.v1',sourceId,timezone:w.timezone,startMs:w.startMs,endMs:w.endMs,totalMm:0,intervals:144};
  expect(hasTwinDailyRainProof(proof,0,[sourceId],w)).toBe(true);
  for(const v of [undefined,null,{...proof,startMs:w.startMs+600000},{...proof,endMs:w.endMs-600000},{...proof,sourceId:'another'},{...proof,intervals:0},{...proof,totalMm:1},{...proof,timezone:'UTC'}])expect(hasTwinDailyRainProof(v,0,[sourceId],w)).toBe(false);
  expect(hasTwinDailyRainProof(proof,0,[],w)).toBe(false);
  expect(verifyTwinDailyAccumulation({...w,sourceId},[]).status).toBe('incomplete');
 });
 it('admits exact 23/25h days and rejects gaps or duplicate native intervals',()=>{
  for(const [start,end] of [['2026-03-28T23:00:00Z','2026-03-29T22:00:00Z'],['2026-10-24T22:00:00Z','2026-10-25T23:00:00Z']]){
   const startMs=Date.parse(start),endMs=Date.parse(end),n=(endMs-startMs)/600000;
   const intervals=Array.from({length:n},(_,i)=>({sourceId,startMs:startMs+i*600000,endMs:startMs+(i+1)*600000,amountMm:0}));
   const window={startMs,endMs,sourceId};
   expect(verifyTwinDailyAccumulation(window,intervals)).toMatchObject({status:'complete',totalMm:0,intervals:n});
   expect(verifyTwinDailyAccumulation(window,intervals.slice(1)).status).toBe('incomplete');
   expect(verifyTwinDailyAccumulation(window,[intervals[0],...intervals]).status).toBe('invalid');
  }
 });
 it('rejects offsetless source timestamps before archive insertion',()=>{
  for(const value of [undefined,null,'2026-12-07T22:00:00','2026-02-31T12:00:00Z','2026-12-07T12:00:00+15:00'])expect(parseMidAbsoluteSourceTime(value)).toBeNull();
  expect(parseMidAbsoluteSourceTime('2026-12-07T23:00:00+01:00')).toBe(now);
 });
 it('wires the actual live aggregation and legacy evaluation paths to strict evidence',()=>{
  const src=readFileSync(new URL('../../src/forecastVerification.ts',import.meta.url),'utf8');
  expect(src).toContain('reference:referenceWithVerifiedDailyRain(reference,capture.timezone)');
  expect(src).toContain('verifyTwinDailyAccumulation({...window,sourceId:source.id},intervals)');
  expect(src).toContain('precipitation:precipitationSource?.proof.totalMm??NaN');
  expect(src).toContain('if(row.nativePrecipitationPeriod===undefined)continue');
  expect(src).not.toContain('defaultDuration=intervals.length');
  expect(src).not.toContain('Date.parse(station.timestamp||\'\')||modelTime');
  expect(src).not.toContain('if(!precipitationSource)continue');
 });
});

describe('actual production daily aggregator (isolated TypeScript transpilation)',()=>{
 const source=readFileSync(new URL('../../src/forecastVerification.ts',import.meta.url),'utf8');
 const dateHelpers=source.slice(source.indexOf('function dateTimeParts('),source.indexOf('export function stationDistanceKm('));
 const rainHelpers=source.slice(source.indexOf('function twinRainDayWindow('),source.indexOf('function aggregateLiveReferences('));
 const ts=createRequire(import.meta.url)('typescript-strada');
 const script=ts.transpileModule(dateHelpers+rainHelpers,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
 const actual=runInNewContext(script+';({twinRainDayWindow,precipitationTotal,referenceWithVerifiedDailyRain})',{Date,Intl,Number,Math,parseMidAbsoluteSourceTime,parseTwinNativePrecipitationInterval,verifyTwinDailyAccumulation,hasTwinDailyRainProof,isTwinVerifiedNonnegative:(x:unknown)=>typeof x==='number'&&Number.isFinite(x)&&x>=0});
 const sourceId='station:DWD:test',zone='Europe/Berlin',date='2026-10-25';
 const w=actual.twinRainDayWindow(date,zone);
 const s={id:sourceId,kind:'measured',quality:.9,label:'test'};
 const rows=Array.from({length:150},(_,i)=>{
  const startAt=new Date(w.startMs+i*600000).toISOString(),endAt=new Date(w.startMs+(i+1)*600000).toISOString();
  return {source:s,timestamp:endAt,date,precipitationIncrement:i===2?10:0,nativePrecipitationPeriod:{sourceId,startAt,endAt,unit:'mm',provenance:'provider-native'}};
 });
 it('uses the exact 25-hour local day and admits only the actual complete period',()=>{
  expect(w.endMs-w.startMs).toBe(25*3600000);
  expect(actual.precipitationTotal(rows,date,zone)).toMatchObject({totalMm:10,intervals:150});
  expect(actual.precipitationTotal(rows.slice(1),date,zone)).toBeNull();
  expect(actual.precipitationTotal(rows.map(({nativePrecipitationPeriod,...row})=>row),date,zone)).toBeNull();
  expect(actual.precipitationTotal([{...rows[0],timestamp:'2026-10-25T00:00:00Z'},...rows.slice(1)],date,zone)).toBeNull();
  expect(actual.twinRainDayWindow(date,undefined)).toBeNull();
  expect(actual.twinRainDayWindow('2026-02-31',zone)).toBeNull();
 });
 it('masks unqualified old daily rain without altering the raw archive or genuine temperature',()=>{
  const legacy={date,max:12,min:3,precipitation:0,regime:'hochdruck',sources:[s]};
  const evaluated=actual.referenceWithVerifiedDailyRain(legacy,zone);
  expect(evaluated.precipitation).toBeNaN();expect(evaluated.regime).toBe('wechselhaft');
  expect(evaluated.max).toBe(12);expect(legacy.precipitation).toBe(0);
  const proof=actual.precipitationTotal(rows,date,zone),verified={...legacy,precipitation:10,precipitationEvidence:proof};
  expect(actual.referenceWithVerifiedDailyRain(verified,zone)).toBe(verified);
  expect(actual.referenceWithVerifiedDailyRain(verified,'UTC').precipitation).toBeNaN();
 });
});
