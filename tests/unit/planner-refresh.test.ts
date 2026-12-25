import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';

const store=new Map<string,string>();
vi.mock('../../src/storageSafety',()=>({readDurableStorageValue:(key:string)=>store.get(key)??null,writeDurableStorageValue:(key:string,value:string)=>{store.set(key,value)}}));
const buildEventPlan=vi.fn();
vi.mock('../../src/eventWeatherEngine',()=>({buildEventPlan:(...args:unknown[])=>buildEventPlan(...args)}));
const climatology=vi.fn(),fusion=vi.fn();
vi.mock('../../src/travelPlanner',async original=>({...await original<typeof import('../../src/travelPlanner')>(),fetchTravelClimatology:(...args:unknown[])=>climatology(...args)}));
vi.mock('../../src/travelForecastFusion',()=>({loadTravelForecastFusion:(...args:unknown[])=>fusion(...args)}));

const now=Date.UTC(2026,11,24,12),hour=3600000,location={id:1,name:'Köln',latitude:50.9,longitude:7,timezone:'UTC'};
beforeEach(()=>{store.clear();vi.resetModules();vi.useFakeTimers();vi.setSystemTime(now);buildEventPlan.mockReset();climatology.mockReset();fusion.mockReset()});
afterEach(()=>{vi.useRealTimers()});

describe('saved events refresh when overdue',()=>{
 const plan=(refreshedAt:number,temperatureAvg=0)=>({refreshedAt,refreshStartedAt:refreshedAt,modelInfo:null,summary:{temperatureAvg},advice:{status:'good'}});
 const event=(id:string,age:number,date='2026-12-27')=>({id,title:id,location,date,startTime:'10:00',endTime:'12:00',environment:'outdoor',activity:'general',isFavorite:false,createdAt:1,updatedAt:now-age,lastOpenedAt:1,plan:plan(now-age),change:null});
 const load=async(records:unknown[])=>{store.set('mid:event-center:v1',JSON.stringify(records));return{...await import('../../src/eventWeatherRefresh'),...await import('../../src/eventCenter')}};
 const settle=async<T,>(task:Promise<T>)=>{await vi.runAllTimersAsync();return task};
 it('refreshes only overdue active events on open and uses the normal caches',async()=>{
  buildEventPlan.mockImplementation(async()=>plan(Date.now(),7));
  const mod=await load([event('alt',3*hour),event('frisch',10*60000),event('vorbei',50*hour,'2026-12-20')]);
  expect(await settle(mod.refreshStaleEventWeather())).toMatchObject({requested:1,refreshed:1,reason:'auto-open'});
  expect(buildEventPlan).toHaveBeenCalledTimes(1);expect(buildEventPlan.mock.calls[0]![0]).toMatchObject({eventTitle:'alt',forceFresh:false});
  expect(mod.readEventCenterRecords().find(item=>item.id==='alt')?.plan?.summary.temperatureAvg).toBe(7);
 });
 it('does not load twice when planner and monitor start together',async()=>{
  buildEventPlan.mockImplementation(async()=>plan(Date.now(),7));const mod=await load([event('alt',3*hour)]);
  await settle(Promise.all([mod.refreshStaleEventWeather(),mod.refreshStaleEventWeather()]));expect(buildEventPlan).toHaveBeenCalledTimes(1);
 });
 it('lets later events pass a failing one and retries it after a pause',async()=>{
  buildEventPlan.mockRejectedValue(new Error('offline'));const mod=await load(['a','b','c','d','e'].map((id,index)=>event(id,3*hour,`2026-12-${26+index}`)));
  await settle(mod.refreshStaleEventWeather());buildEventPlan.mockClear();
  await settle(mod.refreshStaleEventWeather());expect(buildEventPlan.mock.calls.map(call=>call[0].eventTitle)).toEqual(['e']);
  buildEventPlan.mockClear();vi.setSystemTime(Date.now()+11*60000);await settle(mod.refreshStaleEventWeather());expect(buildEventPlan).toHaveBeenCalledTimes(4);
  expect(mod.readEventCenterRecords().every(item=>item.plan?.summary.temperatureAvg===0)).toBe(true);
 });
 it('refreshes a fresh event on request with forced data',async()=>{
  buildEventPlan.mockImplementation(async()=>plan(Date.now(),9));const mod=await load([event('frisch',60000)]);
  expect(await settle(mod.refreshAllEventWeather({reason:'overview'}))).toMatchObject({refreshed:1});expect(buildEventPlan.mock.calls[0]![0]).toMatchObject({forceFresh:true});
 });
});

describe('saved trips refresh with the pace of their sources',()=>{
 const day=(date:string,tmax:number)=>({key:date.slice(5),date,tmax,tmin:0});
 const range=(start:string,count:number)=>Array.from({length:count},(_,index)=>new Date(Date.parse(start+'T12:00Z')+index*24*hour).toISOString().slice(0,10));
 const trip=(start:string,count:number,age:number,patch:Record<string,unknown>={})=>{const dates=range(start,count);return{id:'r',title:'Köln',location,mode:'fixed',start,end:dates.at(-1),tripDays:count,alternativeGapDays:7,preference:'balanced',constraintInputs:{},activeIndex:0,createdAt:1,updatedAt:now-age,lastOpenedAt:1,waterInfo:null,analysis:{windows:[{start,end:dates.at(-1),points:dates.map(date=>day(date,1)),summary:{avgMax:1},score:0,meetsAll:true,unmet:[]}],snowDepthIncluded:false,referencePeriod:'x',source:'alt',modelCoveredDays:count,...patch}}};
 const load=async(record:unknown)=>{store.set('mid:travel-center:v1',JSON.stringify([record]));return{...await import('../../src/travelRefresh'),...await import('../../src/travelCenter')}};
 const answer=(start:string,count:number,tmax:number,covered=count)=>{const days=Object.fromEntries(range(start,count).map(date=>[date.slice(5),{key:date.slice(5),tmax,tmin:0}]));climatology.mockResolvedValue({days});fusion.mockResolvedValue({dataset:{days,snowDepthIncluded:false,source:'neu',referencePeriod:'x'},sourceMode:'Modellprognose + Klima',modelCoveredDays:covered,warnings:[]})};
 it.each([['2026-12-28',5,false],['2026-12-28',7,true],['2027-01-20',20,false],['2027-01-20',25,true],['2027-06-01',6*24,false],['2027-06-01',8*24,true],['2026-12-10',500,false]])('trip from %s analysed %i h ago: due=%s',async(start,age,due)=>{
  const mod=await load(trip(start,5,age*hour));expect(mod.dueTravelRecords(now)).toHaveLength(due?1:0);
 });
 it('replaces the values, keeps the chosen window and stamps the time',async()=>{
  answer('2026-12-28',5,8);const mod=await load(trip('2026-12-28',5,7*hour));expect(await mod.refreshDueTravel()).toEqual({requested:1,refreshed:1,failed:0});
  const saved=mod.readTravelCenterRecords()[0]!;expect(saved.analysis).toMatchObject({source:'neu',analysedAt:now});expect(saved.analysis.windows[0]).toMatchObject({start:'2026-12-28',end:'2027-01-01'});expect(saved.analysis.windows[0]!.points.map(point=>point.tmax)).toEqual([8,8,8,8,8]);
  expect(fusion.mock.calls[0]!.at(-1)).toBe(false);await mod.refreshAllTravel();expect(fusion.mock.calls[1]!.at(-1)).toBe(true);expect(saved.updatedAt).toBe(now-7*hour);expect(mod.dueTravelRecords(now)).toHaveLength(0);
 });
 it('keeps the last forecast of days that are already over',async()=>{
  answer('2026-12-22',5,8,3);const mod=await load(trip('2026-12-22',5,7*hour));await mod.refreshTravelRecord('r');
  expect(mod.readTravelCenterRecords()[0]!.analysis.windows[0]!.points.map(point=>point.tmax)).toEqual([1,1,8,8,8]);
 });
 it.each([['lost model coverage',()=>answer('2026-12-28',5,8,0)],['a failed source',()=>{answer('2026-12-28',5,8);fusion.mockRejectedValue(new Error('offline'))}],['missing days',()=>answer('2026-12-28',3,8,3)]])('keeps the saved state after %s',async(_,prepare)=>{
  prepare();const mod=await load(trip('2026-12-28',5,7*hour));expect(await mod.refreshTravelRecord('r')).toBe(false);expect(mod.readTravelCenterRecords()[0]!.analysis.source).toBe('alt');
 });
 it('does not overwrite a trip that was changed meanwhile',async()=>{
  answer('2026-12-28',5,8);const mod=await load(trip('2026-12-28',5,7*hour));const done=mod.refreshTravelRecord('r');mod.upsertTravelCenterRecord({...mod.readTravelCenterRecords()[0]!,title:'Neu',updatedAt:now});
  expect(await done).toBe(false);expect(mod.readTravelCenterRecords()[0]).toMatchObject({title:'Neu',analysis:{source:'alt'}});
 });
 it('reads wind limits in the display unit',async()=>{const {travelConstraints}=await import('../../src/travelRefresh');expect(travelConstraints({minAvgMax:'',maxAvgMax:'',maxWetDays:'',minSunHours:'',maxWind:'18,52',minSnowDepth:''},'kmh')).toMatchObject({maxWindLabel:'18,5 km/h',minAvgMax:undefined});expect(travelConstraints({minAvgMax:'',maxAvgMax:'',maxWetDays:'',minSunHours:'',maxWind:'18,52',minSnowDepth:''},'kmh').maxWindKt).toBeCloseTo(10)});
});
