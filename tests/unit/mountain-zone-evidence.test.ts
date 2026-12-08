import {describe,expect,it} from 'vitest';
import {strictMountainNumber,mountainZoneInputComplete,qualifyMountainZoneSlots,comparableMountainZoneSlots,selectMountainScoreWindow,type MountainZoneInputs} from '../../src/mountainZoneEvidence';
const H=3600000,base=Date.parse('2026-12-08T06:30:00Z');
const sample:MountainZoneInputs={temp:-4,gust:0,rawVisibility:10000,probability:0,precipitation:0,cape:0,humidity:70,dewPoint:-8,code:0,snow:0,wetBulb:-5,apparent:-6};
const rows=Array.from({length:6},(_,i)=>({epoch:base+i*H,endEpoch:base+(i+1)*H,complete:true,windowEligible:true,score:80}));
describe('Mountain zone evidence',()=>{
 it('rejects raw coercion before the view adapters',()=>{
  for(const raw of [null,undefined,false,true,'',' ','0','2',[],[1],{},NaN,Infinity,-Infinity])expect(Number.isNaN(strictMountainNumber(raw))).toBe(true);
  for(const raw of [0,-15,0.01,1000,1e9])expect(strictMountainNumber(raw)).toBe(raw);
 });
 it('admits real zero, rejects missing or coercible required fields',()=>{
  expect(mountainZoneInputComplete('winter',sample)).toBe(true);
  expect(mountainZoneInputComplete('summer',{...sample,snow:NaN,wetBulb:NaN,apparent:NaN})).toBe(true);
  for(const key of Object.keys(sample))for(const bad of [null,undefined,NaN,Infinity,-Infinity,false,'0','',[]])expect(mountainZoneInputComplete('winter',{...sample,[key]:bad} as MountainZoneInputs)).toBe(false);
  for(const patch of [{gust:-1},{rawVisibility:-1},{probability:101},{precipitation:-1},{cape:-1},{humidity:101},{code:1.5},{code:100},{snow:-1}])expect(mountainZoneInputComplete('winter',{...sample,...patch})).toBe(false);
 });
 it('requires exact complete forward cells including fractional UTC offset',()=>{
  expect(qualifyMountainZoneSlots(rows,base+1,base+5.9*H)).toEqual(rows.slice(1,5));
  expect(qualifyMountainZoneSlots(rows,base,base+6*H)).toEqual(rows);
  for(const bad of [rows.filter((_,i)=>i!==2),[rows[0],...rows],[...rows].reverse(),rows.map((r,i)=>i===2?{...r,endEpoch:r.endEpoch+1}:r),rows.map((r,i)=>i===2?{...r,score:NaN}:r),rows.map((r,i)=>i===2?{...r,complete:false}:r)])expect(qualifyMountainZoneSlots(bad,base,base+6*H)).toBeNull();
  expect(qualifyMountainZoneSlots(rows,base,base+H)).toBeNull();
  expect(qualifyMountainZoneSlots(rows,base,base+7*H)).toBeNull();
 });
 it('ranks only identical coverage and never bridges missing or excluded hours',()=>{
  expect(comparableMountainZoneSlots([rows,rows])).toBe(true);
  expect(comparableMountainZoneSlots([rows,rows.slice(1)])).toBe(false);
  expect(comparableMountainZoneSlots([rows,rows.map(r=>({...r,epoch:r.epoch+H,endEpoch:r.endEpoch+H}))])).toBe(false);
  expect(selectMountainScoreWindow(rows)).toEqual({start:base,end:base+6*H});
  expect(selectMountainScoreWindow(rows.map(r=>({...r,score:47})))).toBeNull();
  expect(selectMountainScoreWindow(rows.map(r=>({...r,windowEligible:false})))).toBeNull();
  expect(selectMountainScoreWindow(rows.filter((_,i)=>i!==2))).toEqual({start:base+3*H,end:base+6*H});
  expect(selectMountainScoreWindow(rows.map((r,i)=>i===2?{...r,windowEligible:false}:r))).toEqual({start:base+3*H,end:base+6*H});
  expect(selectMountainScoreWindow([rows[0],...rows])).toBeNull();
 });
});
