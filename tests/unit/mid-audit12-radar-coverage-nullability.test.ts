import {describe,it,expect,vi} from 'vitest';
import {radarFrameAvailable,radarForecastCoverage,radarEvidenceByTime,dwdRadarWindowEvidence} from '../../src/radarCoverage';
import {applyHxBoundaryCalibration,applyRadarNowcastEnsemble,applyRsAmountCalibration} from '../../src/RadarNowcastCalibration';
import {blendRadarAtTarget,dryRadarNowcastProbability,applyOperationalNowcastHours,finalizeForecastMinute15} from '../../src/forecastFusion';
import type {Hour,Minute15,RadarNowcast,RadarNowcastFrame} from '../../src/weather';
const BASE=Date.parse('2026-11-18T12:00:00Z'),time=(index:number)=>new Date(BASE+index*300000).toISOString();
const frame=(index:number):RadarNowcastFrame=>({time:time(index),future:true,rate:1.2,amountMm:.1});
const radar=():RadarNowcast=>({source:'dwd',provider:'DWD RV',quality:'high',radarProbability:0,observedAt:time(0),summary:'QA',nowcastSeries:Array.from({length:24},(_,i)=>frame(i+1))});
describe('MID Audit 1.2 · NoData 5min Radar, explicit dry vs missing',()=>{
 it('preserves valid true dry zeros',()=>{
  expect(radarFrameAvailable({...frame(1),rate:0,amountMm:0})).toBe(true);
 });
 it('does not coerce null rates into dry evidence',()=>{
  expect(radarFrameAvailable({...frame(1),rate:null as unknown as number,amountMm:null as unknown as number})).toBe(false);
 });
 it('does not convert explicit null precipitation to a valid 5min amount',()=>{
  const a=radar();a.nowcastSeries![3].amountMm=null as unknown as number;
  expect(radarForecastCoverage(a).complete).toBe(false);
  expect(radarForecastCoverage(a).availableSlots).toBe(23);
 });
 it('does not discard already valid 120-minute complete amount',()=>{
  const c=radarForecastCoverage(radar());expect(c.complete).toBe(true);expect(c.partialAmountMm).toBe(2.4);
 });
 it('counts identical duplicate evidence only once',()=>{
  const a=radar();a.nowcastSeries!.push({...a.nowcastSeries![0]});
  const coverage=radarForecastCoverage(a);
  expect(coverage.complete).toBe(true);
  expect(coverage.partialAmountMm).toBe(2.4);
 });
 it('does not accept overlapping duplicate timestamps regardless of order',()=>{
  const a=radar();a.nowcastSeries!.push({...frame(1),rate:0,amountMm:0});
  const b=radar();b.nowcastSeries!.unshift({...frame(1),rate:0,amountMm:0});
  expect(radarForecastCoverage(a).complete).toBe(false);
  expect(radarForecastCoverage(b).complete).toBe(false);
 });
 it('does not count observation frames as future forecast slots',()=>{
  const a=radar();a.nowcastSeries![0].future=false;
  expect(radarForecastCoverage(a).complete).toBe(false);
 });
 it('does not manufacture observation origin from wall clock',()=>{
  const a=radar();delete a.observedAt;
  expect(radarForecastCoverage(a).complete).toBe(false);
 });
 it('retains legacy omitted-amount rate estimate without replacing explicit null',()=>{
  const a=radar();delete a.nowcastSeries![0].amountMm;
  expect(radarForecastCoverage(a).complete).toBe(true);
  expect(radarForecastCoverage(a).partialAmountMm).toBe(2.4);
 });
 it('protects against non-five-minute and oversized windows',()=>{
  expect(radarForecastCoverage(radar(),7).complete).toBe(false);
  expect(radarForecastCoverage(radar(),180).complete).toBe(false);
 });
});

describe('shared original-slot evidence',()=>{
 it('rejects explicit incompatible bounds but preserves legacy omitted bounds',()=>{
  const a=radar();a.nowcastSeries![0].intervalStartAt=time(-1);expect(radarForecastCoverage(a).availableSlots).toBe(23);expect(radarEvidenceByTime(a.nowcastSeries!).get(BASE+300000)).toBeNull();
  const b=radar();b.nowcastSeries![0].intervalStartAt=time(0);b.nowcastSeries![0].intervalEndAt=time(1);expect(radarForecastCoverage(b).complete).toBe(true);
  b.nowcastSeries![0].intervalEndAt=time(2);expect(radarForecastCoverage(b).availableSlots).toBe(23);
 });
 it('rejects ambiguous duplicate evidence for the chart and scenario',()=>{
  const a=radar();a.nowcastSeries!.push({...frame(1),siteSupport:.2});expect(radarEvidenceByTime(a.nowcastSeries!).get(BASE+300000)).toBeNull();expect(applyRadarNowcastEnsemble(a).ensemble).toBeUndefined();
 });
 it('does not count identical duplicate frames twice in scenario totals',()=>{
  const a=radar(),b=radar();b.nowcastSeries!.push({...b.nowcastSeries![0]});expect(applyRadarNowcastEnsemble(b).ensemble).toEqual(applyRadarNowcastEnsemble(a).ensemble);
 });
 it('does not turn a null amount into zero via HX calibration',()=>{
  const a=radar();a.nowcastSeries![0]={...frame(1),amountMm:null as unknown as number,siteSupport:.2};const b=applyHxBoundaryCalibration(a,{available:true,observedAt:time(0),centerRate:.01,siteSupport:.04,nearestWetKm:1.4,strongEcho:false,source:'DWD HX 250 m'});expect(b.nowcastSeries![0].amountMm).toBeNull();expect(radarForecastCoverage(b).availableSlots).toBe(23);
 });
});

describe('exact observation-origin grid across radar consumers',()=>{
 it('ignores off-grid extremes in the scenario without removing a valid exact grid',()=>{
  const a=radar(),b=radar(),extra={...frame(1),time:time(1.5),rate:1200,amountMm:100,siteSupport:1};
  b.nowcastSeries!.push(extra);
  expect(radarForecastCoverage(b)).toEqual(radarForecastCoverage(a));
  expect(radarEvidenceByTime(b.nowcastSeries!,BASE).has(BASE+450000)).toBe(false);
  expect(applyRadarNowcastEnsemble(b).ensemble).toEqual(applyRadarNowcastEnsemble(a).ensemble);
  expect(applyRsAmountCalibration(b,null).nowcastSeries!.find(f=>f.time===extra.time)).toEqual(extra);
 });
 it('keeps exact original offset-grid intervals and rejects shifted frames',()=>{
  const a=radar(),offset=60000,anchor=BASE+offset;
  a.observedAt=new Date(anchor).toISOString();
  a.nowcastSeries=a.nowcastSeries!.map(f=>({...f,time:new Date(Date.parse(f.time)+offset).toISOString()}));
  a.nowcastSeries.push({...frame(1),rate:1200,amountMm:100});
  expect(radarForecastCoverage(a).complete).toBe(true);
  expect(radarForecastCoverage(a).partialAmountMm).toBe(2.4);
  expect(radarEvidenceByTime(a.nowcastSeries,anchor).size).toBe(24);
  expect(applyRadarNowcastEnsemble(a).ensemble).toEqual(applyRadarNowcastEnsemble(radar()).ensemble);
 });
 it('does not present an observation as an exact future slot or a forecast as observed history',()=>{
  const a=radar();a.nowcastSeries![0].future=false;
  a.nowcastSeries!.push({...frame(0),future:true});
  const evidence=radarEvidenceByTime(a.nowcastSeries!,BASE);
  expect(evidence.get(BASE)).toBeNull();
  expect(evidence.get(BASE+300000)).toBeNull();
  expect(radarForecastCoverage(a).availableSlots).toBe(23);
  expect(applyRadarNowcastEnsemble(a).ensemble).toBeUndefined();
 });
 it('does not synthesize a growth/RS calibration origin from wall clock',()=>{
  const a=radar();delete a.observedAt;
  expect(applyRsAmountCalibration(a,null)).toBe(a);
 });
});

const dryFrame=(index:number):RadarNowcastFrame=>({
 ...frame(index),future:index>0,rate:0,amountMm:0,hitClass:'dry',
 intervalStartAt:time(index-1),intervalEndAt:time(index)
});
const dryRadar=(indices:number[]):RadarNowcast=>({
 ...radar(),coverage:true,currentRate:0,peakRate:0,nowcastSeries:indices.map(dryFrame)
});
const blend=(value:RadarNowcast,minutes=15,intervalMinutes=15)=>blendRadarAtTarget({
 radar:value,targetEpoch:BASE+minutes*60000,intervalMinutes,modelAmount:1,modelProbability:80,now:BASE
});
const modelHour=(minutes=60):Hour=>({
 time:new Date(BASE+minutes*60000).toISOString(),epoch:BASE+minutes*60000,timezone:'UTC',
 temperature:10,apparent:10,humidity:80,dewPoint:7,pressure:1013,wind:4,gust:6,direction:180,
 precipitation:.5,rain:.5,showers:0,snowfall:0,probability:80,code:61,cloud:90,lowCloud:60,
 uvIndex:0,visibility:10000,cape:0,isDay:true
});

describe('canonical radar fusion does not infer a dry interval from missing evidence',()=>{
 it.each([null,undefined,NaN,Infinity,-1,'0',false])('rejects invalid rate %s even with an explicit dry label',value=>{
  const a=dryRadar([1]);a.nowcastSeries![0].rate=value as unknown as number;
  expect(blend(a,5,5)).toBeNull();
 });
 it.each([null,NaN,Infinity,-1,'0',false])('rejects invalid explicit amount %s without substituting a rate estimate',value=>{
  const a=dryRadar([1]);a.nowcastSeries![0].amountMm=value as unknown as number;
  expect(blend(a,5,5)).toBeNull();
 });
 it('retains the qualified legacy omitted amount and real dry zero',()=>{
  const a=dryRadar([1]),expected=blend(a,5,5);
  delete a.nowcastSeries![0].amountMm;
  expect(expected?.mode).toBe('dry');
  expect(blend(a,5,5)).toEqual(expected);
 });
 it('does not trust dry or nearby labels that contradict the local wet threshold',()=>{
  for(const hitClass of ['dry','nearby'] as const){
   const a=dryRadar([1]);a.nowcastSeries![0]={...dryFrame(1),rate:.2,hitClass};
   expect(blend(a,5,5)).toBeNull();
  }
  const a=dryRadar([1]);a.nowcastSeries![0].nearbyRate=1.2;
  expect(blend(a,5,5)).toBeNull();
 });
 it('retains numerical results for a complete native dry quarter',()=>{
  const result=blend(dryRadar([1,2,3]));
  expect(result?.mode).toBe('dry');
  expect(result?.amount).toBeCloseTo(.06425,10);
  expect(result?.probability).toBeCloseTo(5.14,10);
 });
 it('does not turn a single middle frame or any incomplete quarter into a dry forecast',()=>{
  for(const indices of [[2],[1,2],[1,3],[2,3],[]])expect(blend(dryRadar(indices))).toBeNull();
 });
 it('rejects missing availability, wrong phase and incompatible original bounds',()=>{
  const changes:Partial<RadarNowcastFrame>[]=[
   {dataAvailable:false},{hitClass:'missing'},{future:false},
   {intervalStartAt:time(0)},{intervalEndAt:time(3)},
   {time:time(2.2),intervalStartAt:time(1.2),intervalEndAt:time(2.2)}
  ];
  for(const change of changes){
   const a=dryRadar([1,2,3]);a.nowcastSeries![1]={...a.nowcastSeries![1],...change};
   expect(blend(a)).toBeNull();
  }
 });
 it('allows an identical duplicate once but rejects ambiguous duplicates in both orders',()=>{
  const a=dryRadar([1,2,3]),expected=blend(a);
  a.nowcastSeries!.push({...dryFrame(2)});
  expect(blend(a)?.amount).toBe(expected?.amount);
  expect(blend(a)?.probability).toBe(expected?.probability);
  for(const prepend of [false,true]){
   const b=dryRadar([1,2,3]),conflict={...dryFrame(2),siteSupport:.2};
   if(prepend)b.nowcastSeries!.unshift(conflict);else b.nowcastSeries!.push(conflict);
   expect(blend(b)).toBeNull();
  }
 });
 it('requires both partly overlapping edge slots without extrapolating their neighbours',()=>{
  expect(blend(dryRadar([1,2,3,4]),17)?.mode).toBe('dry');
  expect(blend(dryRadar([1,2,3]),17)).toBeNull();
  expect(blend(dryRadar([2,3,4]),17)).toBeNull();
 });
 it('uses actual observed history when the target interval crosses the forecast origin',()=>{
  const a=dryRadar([-1,0,1]);
  expect(blend(a,5)?.mode).toBe('dry');
  a.nowcastSeries![1].future=true;
  expect(blend(a,5)).toBeNull();
 });
 it('requires an actual origin and does not extend DWD dry evidence beyond 120 minutes',()=>{
  const a=dryRadar([1,2,3]);delete a.observedAt;
  expect(blend(a)).toBeNull();
  expect(blend(dryRadar([22,23,24]),120)?.mode).toBe('dry');
  expect(blend(dryRadar([23,24,25]),125)).toBeNull();
 });
 it('keeps qualified wet direct fusion rather than treating it as missing or dry',()=>{
  const a=dryRadar([1,2,3]);
  a.nowcastSeries=a.nowcastSeries!.map(f=>({...f,rate:1.2,amountMm:.1,hitClass:'site',siteSupport:1}));
  const result=blend(a);
  expect(result?.mode).toBe('direct');
  expect(result?.radarAmount).toBeCloseTo(.3,12);
  expect(result?.amount).toBeGreaterThan(.3);
  expect(result?.probability).toBeGreaterThan(80);
 });
 it('does not impose DWD five-minute geometry on another provider',()=>{
  const a=dryRadar([2]);a.source='opera';
  a.nowcastSeries![0]={...dryFrame(2),intervalStartAt:time(0),intervalEndAt:time(2)};
  expect(blend(a,10,10)?.mode).toBe('dry');
  a.nowcastSeries![0].rate=null as unknown as number;
  expect(blend(a,10,10)).toBeNull();
 });
 it('does not damp local amounts or reduce model PoP from partial nearby-only evidence',()=>{
  const a=dryRadar([2]);a.nowcastSeries![0]={...dryFrame(2),hitClass:'nearby',nearbyRate:1.2,nearestWetKm:2};
  const result=blend(a);
  expect(result?.mode).toBe('proximity');
  expect(result?.amount).toBe(1);
  expect(result?.probability).toBeGreaterThanOrEqual(80);
  expect(result?.radarWeight).toBe(0);
 });
 it('retains nearby damping with complete qualified local coverage',()=>{
  const a=dryRadar([1,2,3]);a.nowcastSeries![1]={...dryFrame(2),hitClass:'nearby',nearbyRate:1.2,nearestWetKm:2};
  const result=blend(a);
  expect(result?.mode).toBe('proximity');
  expect(result?.amount).toBeLessThan(1);
  expect(result?.radarWeight).toBeGreaterThan(0);
 });
});

describe('hourly and canonical quarter consumers share dry-window admission',()=>{
 it('does not admit the aggregate-only DWD dry shortcut without a target window',()=>{
  expect(dryRadarNowcastProbability(80,dryRadar([1,2,3]),15)).toBeNull();
 });
 it('checks original frames inside the actual aggregate target window',()=>{
  const window={startEpoch:BASE,endEpoch:BASE+900000},a=dryRadar([1,2,3]);
  expect(dryRadarNowcastProbability(80,a,15,window)?.probability).toBeCloseTo(11.066666666666668,10);
  a.nowcastSeries!.pop();
  expect(dryRadarNowcastProbability(80,a,15,window)).toBeNull();
  const b=dryRadar([1,2,3]);b.nowcastSeries![1]={...dryFrame(2),hitClass:'site',rate:1.2,amountMm:.1};
  expect(dryRadarNowcastProbability(80,b,15,window)).toBeNull();
 });
 it('preserves the original hourly array and row when dry aggregates hide a native gap',()=>{
  const clock=vi.spyOn(Date,'now').mockReturnValue(BASE);
  try{
   const hours=[modelHour()],partial=dryRadar([6]);
   const result=applyOperationalNowcastHours(hours,partial);
   expect(result).toBe(hours);
   expect(result[0]).toBe(hours[0]);
   expect(result[0].precipitation).toBe(.5);
   expect(result[0].probability).toBe(80);
  }finally{clock.mockRestore()}
 });
 it('retains established aggregate dry weighting when the full hour is evidenced',()=>{
  const clock=vi.spyOn(Date,'now').mockReturnValue(BASE);
  try{
   const hours=[modelHour()],complete=dryRadar(Array.from({length:12},(_,i)=>i+1));
   const result=applyOperationalNowcastHours(hours,complete);
   expect(result).not.toBe(hours);
   expect(result[0].precipitation).toBeCloseTo(.18666666666666665,10);
   expect(result[0].probability).toBeCloseTo(29.866666666666667,10);
  }finally{clock.mockRestore()}
 });
 it('preserves the model floor after hourly ground-layer and persistence refinement of partial nearby evidence',()=>{
  const clock=vi.spyOn(Date,'now').mockReturnValue(BASE);
  try{
   const regimes:Array<{name:string;state:Partial<Hour>}>= [
    {name:'dry',state:{temperature:20,dewPoint:-5,humidity:30,cloud:30,lowCloud:5}},
    {name:'normal',state:{temperature:10,dewPoint:6,humidity:76,cloud:60,lowCloud:40}},
    {name:'saturated',state:{temperature:10,dewPoint:9.8,humidity:99,cloud:100,lowCloud:95}},
    {name:'convective',state:{temperature:20,dewPoint:12,humidity:65,cloud:75,lowCloud:40,cape:1500,convectiveInhibition:5,rain:.1,showers:.9,code:81}}
   ];
   const partial=dryRadar([12]);
   partial.nowcastSeries![0]={...dryFrame(12),hitClass:'nearby',nearbyRate:1.2,nearestWetKm:2};
   for(const {name,state} of regimes)for(const probability of [40,80]){
    const hour={...modelHour(),precipitation:1,rain:1,...state,probability};
    const result=applyOperationalNowcastHours([hour],partial)[0];
    expect(result.precipitation,`${name} amount at model PoP ${probability}`).toBe(1);
    expect(result.probability,`${name} PoP floor ${probability}`).toBeGreaterThanOrEqual(probability);
    if(name==='saturated'&&probability===40)expect(result.probability).toBeGreaterThan(40);
   }
  }finally{clock.mockRestore()}
 });
 it('preserves a wet canonical quarter through a radar gap, with amount, phase and PoP coherent',()=>{
  const row:Minute15={time:time(3),epoch:BASE+900000,timezone:'UTC',precipitation:1,rain:1,showers:0,snowfall:0,probability:80,code:61,isDay:true};
  const baseline=finalizeForecastMinute15([row],[],[],{now:BASE});
  const partial=finalizeForecastMinute15([row],[],[],{now:BASE,radar:dryRadar([2])});
  expect(partial).toEqual(baseline);
  expect(partial[0].precipitation).toBe(1);
  expect(partial[0].rain).toBe(1);
  expect(partial[0].probability).toBe(80);
  const complete=finalizeForecastMinute15([row],[],[],{now:BASE,radar:dryRadar([1,2,3])});
  expect(complete[0].precipitation).toBe(0);
  expect(complete[0].rain).toBe(0);
  expect(complete[0].snowfall).toBe(0);
 });
});

describe('shared DWD window evidence retains native periods and ownership',()=>{
 it('returns each exact native frame once in chronological order without mutating evidence',()=>{
  const a=dryRadar([3,1,2]),original=a.nowcastSeries!.slice();a.nowcastSeries!.push({...dryFrame(2)});
  const result=dwdRadarWindowEvidence(a,{startEpoch:BASE,endEpoch:BASE+900000});
  expect(result?.map(f=>f.time)).toEqual([time(1),time(2),time(3)]);
  expect(result?.[0]).toBe(original[1]);
  expect(a.nowcastSeries!.slice(0,3)).toEqual(original);
  expect(a.nowcastSeries).toHaveLength(4);
 });
 it('requires every original edge period even when only part of it intersects the window',()=>{
  const window={startEpoch:BASE+120000,endEpoch:BASE+1020000};
  expect(dwdRadarWindowEvidence(dryRadar([1,2,3,4]),window)?.map(f=>f.time)).toEqual([time(1),time(2),time(3),time(4)]);
  expect(dwdRadarWindowEvidence(dryRadar([2,3,4]),window)).toBeNull();
  expect(dwdRadarWindowEvidence(dryRadar([1,2,3]),window)).toBeNull();
 });
 it('keeps observed and forecast phases distinct across the actual run origin',()=>{
  const window={startEpoch:BASE-600000,endEpoch:BASE+300000},a=dryRadar([-1,0,1]);
  expect(dwdRadarWindowEvidence(a,window)?.map(f=>f.future)).toEqual([false,false,true]);
  a.nowcastSeries![0].future=true;
  expect(dwdRadarWindowEvidence(a,window)).toBeNull();
 });
 it('uses the original offset grid instead of rounding the provider origin to the clock',()=>{
  const a=dryRadar([1,2,3]),offset=60000;
  a.observedAt=new Date(BASE+offset).toISOString();
  a.nowcastSeries=a.nowcastSeries!.map(f=>({...f,time:new Date(Date.parse(f.time)+offset).toISOString(),intervalStartAt:new Date(Date.parse(f.intervalStartAt!)+offset).toISOString(),intervalEndAt:new Date(Date.parse(f.intervalEndAt!)+offset).toISOString()}));
  const window={startEpoch:BASE+offset,endEpoch:BASE+offset+900000};
  expect(dwdRadarWindowEvidence(a,window)).toHaveLength(3);
  a.nowcastSeries![1]=dryFrame(2);
  expect(dwdRadarWindowEvidence(a,window)).toBeNull();
 });
 it('rejects invalid, reversed, oversized and beyond-product windows',()=>{
  const a=dryRadar(Array.from({length:24},(_,i)=>i+1));
  for(const window of [
   {startEpoch:BASE,endEpoch:BASE},{startEpoch:BASE+300000,endEpoch:BASE},
   {startEpoch:NaN,endEpoch:BASE+300000},{startEpoch:BASE,endEpoch:Infinity},
   {startEpoch:BASE+.5,endEpoch:BASE+300000},{startEpoch:Number.MIN_SAFE_INTEGER,endEpoch:BASE+300000},
   {startEpoch:BASE,endEpoch:BASE+7200001}
  ])expect(dwdRadarWindowEvidence(a,window)).toBeNull();
  expect(dwdRadarWindowEvidence(a,{startEpoch:BASE,endEpoch:BASE+7200000})).toHaveLength(24);
 });
 it('does not invent origin or use non-DWD evidence for a native DWD contract',()=>{
  const window={startEpoch:BASE,endEpoch:BASE+900000},a=dryRadar([1,2,3]);delete a.observedAt;
  expect(dwdRadarWindowEvidence(a,window)).toBeNull();
  expect(dwdRadarWindowEvidence({...dryRadar([1,2,3]),coverage:false},window)).toBeNull();
  expect(dwdRadarWindowEvidence({...dryRadar([1,2,3]),source:'opera'},window)).toBeNull();
 });
});
