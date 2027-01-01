import {beforeEach,describe,expect,it,vi} from 'vitest';
const api=vi.hoisted(()=>({meta:vi.fn(),sample:vi.fn()}));
vi.mock('../../src/workerClient',()=>({fetchWorkerJson:api.meta}));
vi.mock('../../src/RadolanRasterSource',()=>({loadAndSampleRadolan:api.sample}));
import {radarHistory} from '../../src/radarHistory';

const END=Date.parse('2027-01-01T01:10:00Z');let place=40;
const frames=(count:number)=>Array.from({length:count},(_,i)=>({time:new Date(END-(count-1-i)*300000).toISOString(),fileUrl:`f${count-1-i}`}));
const hour=(rows:{time:string;fileUrl:string}[])=>{api.meta.mockResolvedValue({coverage:true,provider:'DWD RADOLAN',day:null,hour:{mode:'sum',product:'RY',adjusted:false,label:'RY',observedAt:new Date(END).toISOString(),frames:rows}});return radarHistory(++place,8)};
beforeEach(()=>{api.sample.mockReset();api.sample.mockResolvedValue({covered:true,amountMm:1,nearbyAmountMm:1})});

describe('Radar-Rückschau: letzte Stunde aus Fünfminutenwerten',()=>{
 it('adds exactly twelve intervals although the service lists thirteen',async()=>{
  expect((await hour(frames(13)))?.lastHourMm).toBe(12);
 });
 it('shows no hourly amount when an interval is missing, unreadable or doubled',async()=>{
  expect((await hour(frames(13).filter((_,i)=>i!==6)))?.lastHourMm).toBeUndefined();
  const twice=frames(12);twice[3]={...twice[4]};expect((await hour(twice))?.lastHourMm).toBeUndefined();
  api.sample.mockImplementation(async(url:string)=>({covered:url!=='f5',amountMm:1,nearbyAmountMm:1}));
  expect((await hour(frames(12)))?.lastHourMm).toBeUndefined();
  api.sample.mockImplementation(async(url:string)=>{if(url==='f2')throw new Error('HTTP 503');return{covered:true,amountMm:1,nearbyAmountMm:1}});
  const partial=await hour(frames(12));expect(partial?.lastHourMm).toBeUndefined();expect(partial?.hourCompleteness).toBeCloseTo(11/12);
 });
});
