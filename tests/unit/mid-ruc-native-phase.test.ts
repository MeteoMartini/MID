import {describe,expect,it} from 'vitest';
import {finalizeForecastMinute15} from '../../src/forecastFusion';
import {precipitationParts} from '../../src/precipitation';

describe('precipitation type does not follow a single model',()=>{
 // docs/science/MID_RUC_PHASE_20270101.md: with a 10 to 30 % frozen share in ICON-D2-RUC stations reported rain in 95 of 100 cases.
 it('keeps rain when only ICON-D2-RUC carries a small graupel share',()=>{
  const epoch=Date.parse('2027-01-01T15:00:00Z'),row={time:'2027-01-01T15:00:00',epoch,precipitation:.24,rain:.24,showers:0,snowfall:0,probability:90,code:61,temperature:2.2,cloud:100,lowCloud:90,isDay:true};
  const sample={epoch,source:'DWD ICON-D2-RUC',nativePrecipitationSeconds:900,precipitation:.24,rain:.21,snowfallWaterEquivalent:0,graupelWaterEquivalent:.03};
  const out=finalizeForecastMinute15([row] as any,[],[{time:row.time,epoch,temperature:2.2,cloud:100,lowCloud:90}] as any,{now:epoch-3600000,rucRapidMinutes15:[sample] as any})[0];
  expect(precipitationParts(out as any).type).toBe('rain');
  expect(out.snowfall).toBe(0);
 });
});
