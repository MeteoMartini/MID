import {describe,expect,it} from 'vitest';
import {nearestSurroundingsCloudTime} from '../../src/currentSurroundingsCloudImage';
import {nearestUnifiedTime} from '../../src/unifiedMapCatalog';

const hour=3600000,start=Date.parse('2026-12-23T18:00:00Z');
describe('PseudoSat background below a radar nowcast',()=>{
 it('selects the same original as the main map, within the same 90 minutes',()=>{
  const times=[start,start+2*hour,start+6*hour];
  for(const minutes of [15,45,75,120,200,209,300]){
   const target=start+minutes*60000,main=nearestUnifiedTime(times.map(time=>new Date(time).toISOString()),target);
   expect(nearestSurroundingsCloudTime(times,target)).toBe(main===undefined?undefined:Date.parse(main));
  }
 });
 it('never invents a term without an original in range',()=>{
  expect(nearestSurroundingsCloudTime([],start)).toBeUndefined();
  expect(nearestSurroundingsCloudTime([start],start+91*60000)).toBeUndefined();
  expect(nearestSurroundingsCloudTime([start],NaN)).toBeUndefined();
  expect(nearestSurroundingsCloudTime([start],undefined)).toBeUndefined();
 });
});
