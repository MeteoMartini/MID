import {describe,expect,it} from 'vitest';
import {clockWithDayLabel} from '../../src/timeDisplay';

const clock=(value:string,now:string,zone='Europe/Berlin')=>clockWithDayLabel(Date.parse(value),zone,Date.parse(now));

describe('precipitation phase end names its day',()=>{
 it('keeps the plain clock on the same local day',()=>{
  expect(clock('2026-12-23T14:00Z','2026-12-23T09:37Z')).toBe('15:00');
 });
 it('names the next day instead of a seemingly earlier hour',()=>{
  expect(clock('2026-12-24T10:00Z','2026-12-23T09:37Z')).toBe('morgen 11:00');
 });
 it('uses the calendar of the displayed zone, not UTC',()=>{
  expect(clock('2026-12-23T23:30Z','2026-12-23T22:30Z')).toBe('morgen 00:30');
  expect(clock('2026-12-23T23:30Z','2026-12-23T22:30Z','UTC')).toBe('23:30');
 });
 it('stays correct on the 23- and 25-hour days and across the year',()=>{
  expect(clock('2026-03-29T21:30Z','2026-03-28T23:30Z')).toBe('23:30');
  expect(clock('2026-10-25T22:30Z','2026-10-24T22:30Z')).toBe('23:30');
  expect(clock('2027-01-01T05:00Z','2026-12-31T12:00Z')).toBe('morgen 06:00');
 });
 it('falls back to the weekday beyond tomorrow',()=>{
  expect(clock('2026-12-25T10:00Z','2026-12-23T09:37Z')).toMatch(/^Fr\.? 11:00$/);
 });
});
