import {describe,expect,it} from 'vitest';
import {officialAlertValidity} from '../../src/ForecastDisplayPrimitives';
import type {OfficialAlert} from '../../src/weather';

const alert=(onset?:string,expires?:string)=>({id:'a',headline:'Amtliche WARNUNG vor WINDBÖEN',level:'yellow',onset,expires}) as unknown as OfficialAlert;

describe('official warning validity',()=>{
 it('names the date once when start and end share the local day',()=>{
  const text=officialAlertValidity(alert('2026-10-12T10:00:00Z','2026-10-12T13:00:00Z'),'Europe/Berlin');
  expect(text.match(/12\.10\./g)).toHaveLength(1);
  expect(text).toContain('12:00 bis 15:00');
 });
 it('keeps both dates across midnight of the place, not of UTC',()=>{
  const text=officialAlertValidity(alert('2026-10-12T20:00:00Z','2026-10-12T23:00:00Z'),'Europe/Berlin');
  expect(text).toContain('12.10.');expect(text).toContain('13.10.');
 });
 it('never invents a missing start or end',()=>{
  expect(officialAlertValidity(alert(undefined,'2026-10-12T13:00:00Z'),'Europe/Berlin')).toMatch(/^bis /);
  expect(officialAlertValidity(alert('2026-10-12T10:00:00Z'),'Europe/Berlin')).toMatch(/^ab /);
  expect(officialAlertValidity(alert(),'Europe/Berlin')).toBe('gültig');
 });
});
