import {describe,expect,it} from 'vitest';
import {heldSatelliteFrame,satelliteFramesAt,SATELLITE_HOLD_SECONDS} from '../../src/CompositeTimeline';
import {matchingCloudCenters,nativeCloudIsobars,synopticCloudIsobars} from '../../src/cloudWeatherIsobars';
import {pressureCenterGroup} from '../../src/modelPressureCenters';
import type {CloudWeatherData} from '../../src/cloudWeatherData';

const minute=60,now=1_798_183_200,at=(...ages:number[])=>ages.map(age=>({time:now-age*minute}));
describe('satellite picture beside radar',()=>{
 // Measured on 25 December 2026: the newest MTG picture was 31 minutes old, the newest radar 1 minute.
 const frames=at(61,51,41,31);
 it('keeps the newest picture for "now" and below the nowcast',()=>{
  for(const step of [0,15,30,60,120])expect(heldSatelliteFrame(frames,now+step*minute,now)?.time).toBe(now-31*minute);
 });
 it('takes the matching earlier picture for a past term and never a later one',()=>{
  expect(heldSatelliteFrame(frames,now-45*minute,now)?.time).toBe(now-51*minute);
  expect(heldSatelliteFrame(frames,now-70*minute,now)).toBeUndefined();
 });
 it('serves the main map: held below the nowcast, never at a model term',()=>{
  const shown=(target:number,options:Parameters<typeof satelliteFramesAt>[3])=>satelliteFramesAt(frames,target,now,options).map(f=>(now-f.frame.time)/minute);
  expect(shown(now,{live:true,nowcast:false})).toEqual([31]);
  expect(shown(now-5*minute,{live:false,nowcast:false})).toEqual([31]);
  expect(shown(now+20*minute,{live:false,nowcast:true})).toEqual([31]);
  expect(shown(now+20*minute,{live:false,nowcast:false})).toEqual([]);
  expect(shown(now-20*minute,{live:false,nowcast:false,untimed:true})).toEqual([]);
  expect(shown(now+20*minute,{live:false,nowcast:true,untimed:true})).toEqual([31]);
 });
 it('drops a picture that is too old, and a future one',()=>{
  expect(heldSatelliteFrame(at(SATELLITE_HOLD_SECONDS/minute+5),now,now)).toBeUndefined();
  expect(heldSatelliteFrame(at(-10),now+30*minute,now)).toBeUndefined();
  expect(heldSatelliteFrame([],now,now)).toBeUndefined();
 });
});
describe('highs and lows belong to the isobars',()=>{
 const run='2026-12-25T00:00:00Z',time='2026-12-25T15:00:00Z',centers=[{type:'H' as const,lat:46,lon:2.5,value:1034.2,prominence:3},{type:'T' as const,lat:43,lon:7,value:1018,prominence:9}];
 const data={model:'icon-eu',run,time} as CloudWeatherData,line={type:'Feature',properties:{level:1020},geometry:{type:'LineString',coordinates:[[1,45],[2,46],[3,47]]}};
 const field={model:'icon-eu',run,time,centers,pressure:{type:'FeatureCollection',features:[line]}} as never;
 it('shows them only for the same model, run and term',()=>{
  const layer=synopticCloudIsobars(data,field);expect(matchingCloudCenters(data,layer)).toEqual(centers);
  for(const other of [{...data,model:'icon'},{...data,run:time},{...data,time:run}])expect(matchingCloudCenters(other as CloudWeatherData,layer)).toEqual([]);
  expect(matchingCloudCenters(data,null)).toEqual([]);
  const native=nativeCloudIsobars({...data,model:'icon-d2'} as CloudWeatherData,{kind:'pressure',unit:'hPa',run,time,isobars:[{level:1020,paths:[]}],centers} as never);
  expect(native?.centers).toEqual(centers);
 });
 it('gives the stronger centre precedence and stands above place names',()=>{
  const group=pressureCenterGroup(centers);
  expect(group.zIndex).toBeGreaterThan(790);expect(group.data.features.map(f=>f.properties.rank)).toEqual([-3,-9]);
  expect(group.data.features[0].properties.label).toBe('H\n1034');
 });
});
