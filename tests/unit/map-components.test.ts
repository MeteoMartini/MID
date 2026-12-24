import {describe,it,expect} from 'vitest';
import {nativeCloudIsobars} from '../../src/cloudWeatherIsobars';
describe('MID 18.2.73 integrated model-weather contract',()=>{
 it('never paints contours borrowed from another model, run or term',()=>{
  const cloud={model:'icon-d2',run:'2026-11-04T06:00Z',time:'2026-11-04T09:00Z',cloud:[],weather:[],lats:[],lons:[]};
  const field={schema:'mid.icon-d2.native-field.v2' as const,modelId:'icon-d2' as const,kind:'pressure' as const,run:cloud.run,time:cloud.time,unit:'hPa',scale:.1,lats:[],lons:[],values:[],isobars:[{level:1010,paths:[]}]};
  expect(nativeCloudIsobars(cloud,field)).not.toBeNull();
  for(const patch of [{run:'old'},{time:'other'},{modelId:'icon-d2-ruc' as const}])expect(nativeCloudIsobars(cloud,{...field,...patch})).toBeNull();
 });
});
