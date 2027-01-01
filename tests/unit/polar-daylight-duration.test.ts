import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {describe,expect,it} from 'vitest';
import {daylightSecondsFromLocalTimes} from '../../src/sunshineDuration';

const source=readFileSync(new URL('../../worker-src/00-core-observations.js',import.meta.url),'utf8');
const start=source.indexOf('function widgetClockSeconds('),end=source.indexOf('\nfunction widgetIntervalDaylightSeconds(',start);
const context:any={at:(values:any,index:number)=>values?.[index]};vm.createContext(context);
vm.runInContext(source.slice(start,end)+';this.run=widgetDaylightSeconds;',context);
const worker=(sunrise?:string,sunset?:string)=>context.run({sunrise:[sunrise],sunset:[sunset]},0);

describe('daylight from dated sunrise and sunset',()=>{
 const cases:[string,string|undefined,string|undefined,number][]=[
  ['polar day','2026-12-31T00:00','2027-01-01T00:00',86400],
  ['polar night','2027-01-01T00:00','2027-01-01T00:00',0],
  ['ordinary day','2027-01-01T08:30','2027-01-01T16:30',28800],
  ['sunset after midnight','2026-06-10T02:30','2026-06-11T00:30',79200],
  ['missing times','','',43200],
  ['epoch placeholder is not a polar night','1970-01-01T01:00','1970-01-01T01:00',43200]
 ];
 for(const [name,sunrise,sunset,expected] of cases)it(name,()=>{expect(daylightSecondsFromLocalTimes(sunrise,sunset)).toBe(expected);expect(worker(sunrise,sunset)).toBe(expected)});
 it('keeps an astronomical fallback of zero',()=>expect(daylightSecondsFromLocalTimes(undefined,undefined,0)).toBe(0));
});
