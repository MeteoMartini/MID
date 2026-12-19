import {describe,it,expect} from 'vitest';
import {aggregateClimateMonths,climateCalendarDays,summarizeClimateDays,climateTemperatureGeometry,climateRainHeight,climateRainScale} from '../../src/climatePeriodEvidence';
import {travelClimateForDate,type TravelClimateDataset,type TravelClimateDay} from '../../src/travelPlanner';
function fixture(month:number,missing:string[]=[],value=2):TravelClimateDataset{
 const n=[31,29,31,30,31,30,31,31,30,31,30,31][month-1],days:Record<string,TravelClimateDay>={};
 for(let i=1;i<=n;i++){
  const key=String(month).padStart(2,'0')+'-'+String(i).padStart(2,'0');if(missing.includes(key))continue;
  const expectedYears=key==='02-29'?8:30;
  days[key]={key,maxMean:12,minMean:-4,meanMean:4,maxP25:10,maxP75:14,minP25:-6,minP75:-2,precipitationMean:value,wetProbability:value>0?100:0,snowProbability:0,sunshineMeanHours:2,daylightMeanHours:8,windMaxMean:20,windMean:5,windDirection:360,gustMaxMean:22,gustRecordMax:123,snowfallMean:0,cloudMean:0,weatherCode:0,years:expectedYears,referenceCoverage:{expectedYears,minimumYears:Math.ceil(.8*expectedYears),duplicateYears:0,valid:Object.fromEntries(['max','min','pairedMean','precipitation','sunshine','daylight','wind','windMean','gust','windDirection','snowfall','cloud','weatherCode'].map(field=>[field,expectedYears]))}};
 }
 return {createdAt:0,latitude:50,longitude:7,timezone:'Europe/Berlin',source:'synthetic',referencePeriod:'1991–2020',snowDepthIncluded:false,dailyReferenceSchema:'mid-reference-years-v1',days};
}
describe('climate calendar consumer evidence',()=>{
 it('distinguishes partial sum from missing monthly total and preserves independent fields',()=>{
  const data=fixture(4);for(let i=25;i<=30;i++)data.days['04-'+i].precipitationMean=NaN;
  const april=aggregateClimateMonths(data)[3];expect(april.precipitation).toBeNaN();expect(april.partialPrecipitation).toBe(48);expect(april.coverage.rain).toMatchObject({valid:24,total:30,complete:false});expect(april.max).toBe(12);
 });
 it('counts absent calendar keys and completely absent months',()=>{
  const april=aggregateClimateMonths(fixture(4,['04-30']))[3];expect(april.coverage.rain).toMatchObject({valid:29,total:30});expect(april.precipitation).toBeNaN();
  const jan=aggregateClimateMonths(fixture(4))[0];expect(jan.precipitation).toBeNaN();expect(jan.coverage.rain).toMatchObject({valid:0,total:31});
 });
 it('preserves true dry zeros, negative temperatures, cloudless, calm and large gusts',()=>{
  const data=fixture(4,[],0);for(const d of Object.values(data.days))d.windMean=0;
  const row=aggregateClimateMonths(data)[3];expect(row.precipitation).toBe(0);expect(row.wetDays).toBe(0);expect(row.snowDays).toBe(0);expect(row.cloud).toBe(0);expect(row.wind).toBe(0);expect(row.min).toBe(-4);expect(row.gustRecord).toBe(123);
 });
 it('rejects JSON null, strings, bool, invalid ranges, missing reference evidence and undercovered fields',()=>{
  for(const value of [null,undefined,NaN,'0',false,Infinity,-1]){
   const data=fixture(4);data.days['04-01'].precipitationMean=value as number;
   const row=aggregateClimateMonths(data)[3];expect(row.precipitation).toBeNaN();expect(row.coverage.rain.valid).toBe(29);
  }
  const data=fixture(4);data.days['04-01'].cloudMean=101;data.days['04-02'].referenceCoverage!.valid.precipitation=23;data.days['04-03'].windDirection=361;data.days['04-04'].windMean=undefined;data.days['04-05'].gustMaxMean=NaN;
  const restored=JSON.parse(JSON.stringify(data)) as TravelClimateDataset,days=climateCalendarDays(restored,4),row=summarizeClimateDays(days);
  expect(row.cloud).toBeNaN();expect(row.precipitation).toBeNaN();expect(row.wetDays).toBeNaN();expect(days[2].windDirection).toBeNaN();expect(row.wind).toBeNaN();expect(row.gustMean).toBeNaN();expect(row.gustRecord).toBe(123);
  delete restored.days['04-06'].referenceCoverage;expect(climateCalendarDays(restored,4)[5].maxMean).toBeNaN();
 });
 it('weights Feb 29 by 8/30 and keeps missing leap evidence missing',()=>{
  const data=fixture(2);const row=aggregateClimateMonths(data)[1];expect(row.precipitation).toBeCloseTo(2*(28+8/30));expect(row.wetDays).toBeCloseTo(28+8/30);expect(row.coverage.rain.total).toBe(29);
  data.days['02-29'].referenceCoverage!.valid.precipitation=6;expect(aggregateClimateMonths(data)[1].precipitation).toBeNaN();
 });
 it('does not normalize away an absent month',()=>{
  const rows=aggregateClimateMonths(fixture(4)),period=summarizeClimateDays([...rows[3].days,...rows[4].days]);expect(period.precipitation).toBeNaN();expect(period.coverage.rain).toMatchObject({valid:30,total:61});
 });
 it('does not silently replace missing daily mean wind with max wind',()=>{
  const data=fixture(4);data.days['04-01'].windMean=undefined;expect(aggregateClimateMonths(data)[3].wind).toBeNaN();
 });
 it('retains a partial available gust extreme with explicit coverage',()=>{
  const data=fixture(4);data.days['04-01'].gustRecordMax=undefined;const row=aggregateClimateMonths(data)[3];expect(row.gustRecord).toBe(123);expect(row.coverage.record).toMatchObject({valid:29,total:30});
 });
 it('does not treat an overflowing sum as complete',()=>{
  const data=fixture(4,[],Number.MAX_VALUE),row=aggregateClimateMonths(data)[3];expect(row.precipitation).toBeNaN();expect(row.coverage.rain.complete).toBe(false);expect(row.partialPrecipitation).toBeNaN();
 });
 it('splits paths at missing values and retains isolated points without invalid coordinates',()=>{
  const result=climateTemperatureGeometry([NaN,0,NaN,10,20,NaN],-5,25);
  expect(result.path.match(/M /g)).toHaveLength(2);expect(result.path.match(/L /g)).toHaveLength(1);expect(result.isolated).toHaveLength(1);expect(result.path).not.toMatch(/NaN|Infinity/);
  expect(climateTemperatureGeometry([NaN,NaN],0,30)).toEqual({path:'',isolated:[]});
 });
 it('scales rainfall without flattening extreme bars or fabricating missing zeros',()=>{
  const scale=climateRainScale([0,184,1000,2000,NaN]);expect(scale).toBe(2000);expect(climateRainHeight(2000,scale)).toBe(46);expect(climateRainHeight(1000,scale)).toBe(23);expect(climateRainHeight(184,scale)).toBeLessThan(23);expect(climateRainHeight(0,scale)).toBe(0);expect(climateRainHeight(NaN,scale)).toBeNaN();expect(climateRainHeight(0,0)).toBe(0);expect(climateRainHeight(1,0)).toBeNaN();expect(climateRainScale([NaN,NaN])).toBeNaN();expect(climateRainScale([0])).toBe(0);
 });
});


describe('Legacy leap-day interpolation never inherits native evidence',()=>{
 it('retains the legacy estimated values without attributing Feb 28 evidence to Feb 29',()=>{
  const feb=fixture(2,['02-29']),march=fixture(3),before=feb.days['02-28'],after=march.days['03-01'];
  before.meanMean=5;after.meanMean=7;before.nativeMean2mClimatology=0;after.nativeMean2mClimatology=8;
  before.snowDepthMean=0;after.snowDepthMean=4;before.snowCoverProbability=0;after.snowCoverProbability=10;
  before.snowDepthEvidence={statistic:'hourly-sampled-daily-max-v1',expectedYears:30,minimumYears:24,years:30,invalidDays:0,absentDays:0,mean:0,probability:0};
  const legacy:TravelClimateDataset={...feb,dailyReferenceSchema:undefined,days:{...feb.days,...march.days}};
  const leap=travelClimateForDate(legacy,'2028-02-29')!;
  expect(leap.meanMean).toBe(6);expect(leap.snowDepthMean).toBe(2);expect(leap.snowCoverProbability).toBe(5);
  expect(leap.referenceCoverage).toBeUndefined();expect(leap.nativeMean2mClimatology).toBeUndefined();expect(leap.snowDepthEvidence).toBeUndefined();
  expect(JSON.stringify(leap)).not.toMatch(/referenceCoverage|nativeMean2mClimatology|snowDepthEvidence/);
  expect(travelClimateForDate(legacy,'2028-02-28')?.nativeMean2mClimatology).toBe(0);
  expect(travelClimateForDate(legacy,'2028-02-28')?.referenceCoverage).toBe(before.referenceCoverage);
  expect(travelClimateForDate({...legacy,dailyReferenceSchema:'mid-reference-years-v1'},'2028-02-29')).toBeUndefined();
  expect(travelClimateForDate({...legacy,days:{'02-28':before}},'2028-02-29')).toBeUndefined();
  const actual=fixture(2);actual.days['02-29'].nativeMean2mClimatology=0;
  expect(travelClimateForDate(actual,'2028-02-29')?.nativeMean2mClimatology).toBe(0);
  expect(travelClimateForDate(actual,'2028-02-29')?.referenceCoverage?.expectedYears).toBe(8);
 });
});
