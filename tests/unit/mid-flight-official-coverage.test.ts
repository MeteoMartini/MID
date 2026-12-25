import {describe,expect,it} from 'vitest';
import {formatAltitudeBand,officialCoverage,type CrossSectionData} from '../../src/flightRouteBriefing';

type Checkpoint=NonNullable<CrossSectionData['officialBriefing']>[number];
const checkpoint=(label:string,statuses?:string[]):Checkpoint=>({id:label,label,fraction:0,distanceKm:0,validTime:'2026-12-24T10:00:00Z',signals:[],sources:statuses?.map((status,index)=>({id:`${index}`,label:`Quelle ${index}`,status}))});
const coverage=(officialBriefing?:Checkpoint[])=>officialCoverage({officialBriefing} as CrossSectionData);

describe('route briefing: an official all-clear needs answered sources',()=>{
 it('treats a missing or empty briefing as unchecked',()=>{
  expect(coverage().state).toBe('none');
  expect(coverage([]).state).toBe('none');
 });
 it('treats failed or unknown source states as unchecked',()=>{
  expect(coverage([checkpoint('Start',['unavailable']),checkpoint('Ziel')])).toEqual({state:'none',unchecked:['Start','Ziel'],missingSources:['Quelle 0']});
  expect(coverage([checkpoint('Start',['stale'])]).state).toBe('none');
 });
 it('names what is missing when only some sources answered',()=>{
  expect(coverage([checkpoint('Start',['available','unavailable']),checkpoint('Ziel',['used'])])).toEqual({state:'partial',unchecked:[],missingSources:['Quelle 1']});
  expect(coverage([checkpoint('Start',['available']),checkpoint('Ziel',['unavailable'])]).unchecked).toEqual(['Ziel']);
 });
 it('ignores sources that are not part of the installation',()=>{
  expect(coverage([checkpoint('Start',['available','not-configured']),checkpoint('Ziel',['used'])]).state).toBe('complete');
  expect(coverage([checkpoint('Start',['not-configured'])]).state).toBe('none');
 });
 it('names one height once and a band with both limits',()=>{
  expect(formatAltitudeBand(56,56)).toBe('5600 ft MSL');
  expect(formatAltitudeBand(50,100)).toBe('5000 ft MSL–10000 ft MSL');
 });
});
