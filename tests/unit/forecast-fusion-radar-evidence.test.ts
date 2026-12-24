import {radarDryRemainder,radarRainEndedText} from '../../src/radarRainEnd';
import {readFileSync} from 'node:fs';
import {transformSync} from 'esbuild';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {applyOperationalNowcastHours,blendRadarAtTarget,dryRadarNowcastProbability,finalizeForecastMinute15} from '../../src/forecastFusion';
import {radarIntervalEvidence} from '../../src/radarCoverage';
import type {Hour,Minute15,RadarNowcast} from '../../src/weather';

const now=Date.UTC(2026,11,20,11),step=300_000,iso=(n:number)=>new Date(n).toISOString();
function radar(rate=0):RadarNowcast{
 return{source:'dwd',provider:'DWD RV',quality:'high',coverage:true,observedAt:iso(now),
  currentRate:rate,peakRate:rate,radarProbability:rate?95:0,summary:'Native original-slot fixture',
  nowcastSeries:Array.from({length:37},(_,i)=>({time:iso(now+(i-12)*step),intervalStartAt:iso(now+(i-13)*step),intervalEndAt:iso(now+(i-12)*step),rate,amountMm:rate/12,nearbyRate:rate,dataAvailable:true,hitClass:rate?'site':'dry',siteSupport:rate?1:0,future:i>12})),
 };
}
const blend=(r:RadarNowcast,extra:Partial<Parameters<typeof blendRadarAtTarget>[0]>={})=>blendRadarAtTarget({radar:r,targetEpoch:now+3*step,intervalMinutes:15,modelAmount:1.2,modelProbability:40,now,...extra});
const dryQuarter=()=>{const r=radar();r.nowcastSeries=r.nowcastSeries!.filter(f=>Date.parse(f.time)>now&&Date.parse(f.time)<=now+3*step);return r};
const target={epoch:now+3*step,time:iso(now+3*step),temperature:12,humidity:60,precipitation:1.2,rain:1.2,showers:0,snowfall:0,probability:40,code:61,cloud:80,isDay:true,sunshineDuration:0} as Minute15;
afterEach(()=>vi.useRealTimers());

describe('shared radar admission reaches canonical forecast consumers (#1045)',()=>{
 it('does not interpret one native dry slot as a whole dry quarter',()=>{
  const r=dryQuarter();r.nowcastSeries=r.nowcastSeries!.slice(0,1);expect(blend(r)).toBeNull();
  expect(finalizeForecastMinute15([target],[],[],{radar:r,now})[0].precipitation).toBeGreaterThan(0);
 });
 it('does not infer full coverage from a larger apparent sample cadence across a hole',()=>{
  const r=dryQuarter();r.nowcastSeries!.splice(1,1);expect(blend(r)).toBeNull();
 });
 it.each([null,undefined,NaN,Infinity,-1,false,'0'])('does not turn a missing/coercible slot rate %s into dryness',rate=>{
  const r=dryQuarter();r.nowcastSeries![1].rate=rate as number;expect(blend(r)).toBeNull();
 });
 it.each([null,NaN,-1,false,'0'])('does not turn explicit missing/coercible slot amount %s into dryness',amount=>{
  const r=dryQuarter();r.nowcastSeries![1].amountMm=amount as number;expect(blend(r)).toBeNull();
 });
 it('keeps an explicitly unavailable native slot unknown',()=>{
  const r=dryQuarter();r.nowcastSeries![1].dataAvailable=false;expect(blend(r)).toBeNull();
 });
 it('rejects a conflicting duplicate in either arrival order',()=>{
  const r=dryQuarter(),bad={...r.nowcastSeries![1],rate:2.4,amountMm:.2,hitClass:'site' as const};
  for(const rows of [[...r.nowcastSeries!,bad],[bad,...r.nowcastSeries!]]){
   const result=blend({...r,nowcastSeries:rows});
   expect(result?.amount??1.2).toBe(1.2);expect(result?.probability??40).toBeGreaterThanOrEqual(40);
  }
 });
 it('does not count identical native evidence twice',()=>{
  const r=radar(2.4),expected=blend(r);r.nowcastSeries!.push({...r.nowcastSeries!.find(f=>f.time===iso(now+step))!});
  expect(blend(r)).toEqual(expected);
 });
 it('preserves canonical amount for partial wet evidence and only strengthens PoP',()=>{
  const r=radar(2.4);r.nowcastSeries=r.nowcastSeries!.filter(f=>f.time===iso(now+step));
  const result=blend(r)!;expect(result.amount).toBe(1.2);expect(result.radarWeight).toBe(0);
  expect(result.radarAmount).toBeUndefined();expect(result.probability).toBeGreaterThanOrEqual(40);
 });
 it('never lowers an already high model PoP from partial wet evidence',()=>{
  const r=radar(2.4);r.nowcastSeries=r.nowcastSeries!.filter(f=>f.time===iso(now+step));
  expect(blend(r,{modelProbability:100})!.probability).toBe(100);
 });
 it('does not infer local dryness from incomplete nearby-only echoes',()=>{
  const r=dryQuarter();r.nowcastSeries=r.nowcastSeries!.slice(0,1).map(f=>({...f,hitClass:'nearby',nearbyRate:2.4}));
  const result=blend(r)!;expect(result.amount).toBe(1.2);expect(result.probability).toBeGreaterThanOrEqual(40);
 });
 it('uses the exact following interval and does not include an outside extreme',()=>{
  const r=dryQuarter(),expected=blend(r);r.nowcastSeries!.push({...r.nowcastSeries![0],time:iso(now+4*step),intervalStartAt:iso(now+3*step),intervalEndAt:iso(now+4*step),rate:1200,amountMm:100,hitClass:'site'});
  expect(blend(r)).toEqual(expected);
 });
 it('retains a complete real dry-zero quarter as negative evidence',()=>{
  const r=dryQuarter(),before=structuredClone(r),result=blend(r)!;expect(result.mode).toBe('dry');expect(result.amount).toBeLessThan(1.2);expect(result.probability).toBeLessThan(40);expect(r).toEqual(before);
  const output=finalizeForecastMinute15([target],[],[],{radar:r,now})[0];expect(output.precipitation).toBe(0);
 });
 it('keeps the existing quantitative blend for a complete wet quarter including original extremes',()=>{
  const r=radar(1200),result=blend(r)!;expect(result.mode).toBe('direct');expect(result.radarAmount).toBe(300);expect(result.amount).toBeGreaterThan(200);
 });
 it('rejects incompatible native bounds instead of stretching them',()=>{
  const r=dryQuarter();r.nowcastSeries![1].intervalStartAt=iso(now-step);expect(blend(r)).toBeNull();
 });
 it('does not fill an off-grid target window with nearest slots',()=>{
  expect(blend(dryQuarter(),{targetEpoch:now+3*step+60_000})).toBeNull();
 });
 it('does not fabricate an observation origin from wall-clock time',()=>{
  const r=dryQuarter();delete r.observedAt;expect(blend(r)).toBeNull();
 });
 it('does not use observed history as future forecast evidence',()=>{
  const r=dryQuarter();r.nowcastSeries![1].future=false;expect(blend(r)).toBeNull();
 });
 it('does not admit an invalid native observation origin',()=>{
  const r=dryQuarter();r.observedAt='not-a-source-time';expect(blend(r)).toBeNull();
 });
 it('does not let the aggregate dry shortcut bypass missing original slots',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);const r=radar();delete r.nowcastSeries;
  expect(dryRadarNowcastProbability(40,r,0)).toBeNull();
  const h={...target,epoch:now+12*step,time:iso(now+12*step),wind:5,gust:10,apparent:11,dewPoint:3,pressure:1010,direction:0,lowCloud:40,uvIndex:0} as Hour;
  const input=[h];expect(applyOperationalNowcastHours(input,r)).toBe(input);
 });
 it('does not use the aggregate shortcut when the target hour is only partly covered',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);const r=dryQuarter();expect(dryRadarNowcastProbability(40,r,60)).toBeNull();
 });
 it('retains the aggregate shortcut for a fully evidenced dry target hour',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);expect(dryRadarNowcastProbability(40,radar(),60)?.probability).toBeLessThan(40);
 });
 it('keeps malformed-bound duplicate evidence unavailable in either order',()=>{
  const r=dryQuarter(),bad={...r.nowcastSeries![1],intervalStartAt:'not-a-native-time'};
  for(const rows of [[...r.nowcastSeries!,bad],[bad,...r.nowcastSeries!]])expect(blend({...r,nowcastSeries:rows})).toBeNull();
 });
 it.each(['2026-12-20T11:10:00','2026-02-30T11:10:00Z','2026-12-20T11:10:00+15:00'])('rejects nonabsolute or invalid calendar slot time %s',time=>{
  const r=dryQuarter();r.nowcastSeries![1].time=time;expect(blend(r)).toBeNull();
 });
 it('admits equivalent explicit UTC offsets without inventing a timezone',()=>{
  const r=dryQuarter();r.nowcastSeries![1].time='2026-12-20T12:10:00+01:00';expect(blend(r)?.mode).toBe('dry');
 });
 it.each(['rate','amountMm'] as const)('does not let a dry class override original positive %s',field=>{
  vi.useFakeTimers();vi.setSystemTime(now);const r=radar();r.nowcastSeries!.forEach(frame=>{frame[field]=2.4});
  expect(blend(r)).toBeNull();expect(dryRadarNowcastProbability(40,r,60)).toBeNull();
 });
 it('does not trust an aggregate zero over original positive slots',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);const r=radar(2.4);r.currentRate=0;r.peakRate=0;r.radarProbability=0;
  expect(dryRadarNowcastProbability(40,r,60)).toBeNull();
 });
 it('uses the exact explicit hour endpoint even when the clock is off grid',()=>{
  vi.useFakeTimers();vi.setSystemTime(now+1234);expect(dryRadarNowcastProbability(40,radar(),60,now+12*step,60)).not.toBeNull();
 });
 it('does not weaken high model PoP downstream from partial convective wet evidence',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);const r=radar(2.4);r.nowcastSeries=r.nowcastSeries!.filter(f=>f.time===iso(now+step));
  const h={...target,epoch:now+12*step,time:iso(now+12*step),probability:100,showers:1.2,rain:0,cape:1000,humidity:30,lowCloud:0,cloud:20,wind:5,gust:10,apparent:11,dewPoint:0,pressure:1010,direction:0,uvIndex:0} as Hour;
  const result=applyOperationalNowcastHours([h],r)[0];expect(result.precipitation).toBe(h.precipitation);expect(result.probability).toBe(100);
 });
 it.each([0,-5,1,181,NaN,Infinity])('rejects invalid/non-native duration %s without filling a window',minutes=>{
  expect(radarIntervalEvidence(radar(),now+3*step,minutes).complete).toBe(false);
 });

});

// Exercise the real UI combination function without importing React/application I/O.
// Only text formatting is supplied; both radar admission and dry fusion are real.
const appSource=readFileSync(new URL('../../src/App.tsx',import.meta.url),'utf8');
const combineSource=appSource.match(/function combineRadarAndModel[\s\S]*?\n\}/)![0];
const signals=['radarSiteThreshold','radarNearbyThreshold','radarSiteSignalDetected','radarNearbySignalDetected'].map(name=>appSource.split('\n').find(line=>line.startsWith('function '+name+'('))).join('\n');
const combine=new Function('radarIntervalEvidence','dryRadarNowcastProbability','radarSummary','radarClock','radarDryRemainder','radarRainEndedText','localTimeLabel',transformSync(signals+'\n'+combineSource+'\nreturn combineRadarAndModel;', {loader:'ts',target:'es2022'}).code)(radarIntervalEvidence,dryRadarNowcastProbability,()=>'',()=>'',radarDryRemainder,radarRainEndedText,(epoch:number)=>new Date(epoch).toISOString().slice(11,16));
const model={probability:40,summary:'Modell bleibt maßgeblich.',source:'15-Minuten-Kurzfristfusion',continuation:'Modell danach.',probabilityWindow:{startEpoch:now,endEpoch:now+3*step}};
describe('current precipitation probability uses original model window (#1045)',()=>{
 it('preserves the model and its time window when radar original slots are absent',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);const r=radar();delete r.nowcastSeries;
  const result=combine(model,r,false,'');expect(result.probability).toBe(40);expect(result.probabilityWindow).toEqual(model.probabilityWindow);expect(result.source).toContain('ohne vollständigen Trockenbeleg');
 });
 it('does not reintroduce a dry summary fallback over a missing native slot',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);const r=dryQuarter();r.nowcastSeries!.splice(1,1);
  expect(combine(model,r,false,'').probability).toBe(40);
 });
 it('retains a complete dry current quarter and carries the actual model window to the renderer',()=>{
  vi.useFakeTimers();vi.setSystemTime(now+1234);const result=combine(model,dryQuarter(),false,'');
  expect(result.probability).toBeLessThan(40);expect(result.probabilityWindow).toEqual(model.probabilityWindow);
 });
 it('never lowers high model PoP using a partial positive UI radar signal',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);const r=radar(2.4);r.nowcastSeries=r.nowcastSeries!.slice(12,14);
  expect(combine({...model,probability:100},r,false,'').probability).toBe(100);
 });
 it('keeps a model with no evidenced time window rather than guessing a radar interval',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);expect(combine({...model,probabilityWindow:undefined},radar(),false,'').probability).toBe(40);
 });
 it('drops earlier rain of the running hour from the statement for its dry rest',()=>{
  vi.useFakeTimers();vi.setSystemTime(now);const hour={...model,probability:85,probabilityWindow:{startEpoch:now-6*step,endEpoch:now+6*step}},r=radar();
  for(const f of r.nowcastSeries!)if(Date.parse(f.time)===now-3*step){f.rate=.12;f.hitClass='site'}
  const result=combine(hour,r,false,'');
  expect(result.probability).toBeLessThan(20);expect(result.probabilityWindow).toEqual({startEpoch:now,endEpoch:now+6*step});expect(result.summary).toContain('beendet');expect(result.source).toContain('Radar- und Modellabgleich');
  r.nowcastSeries=r.nowcastSeries!.filter(f=>Date.parse(f.time)!==now+4*step);
  const gap=combine(hour,r,false,'');expect(gap.probability).toBe(85);expect(gap.probabilityWindow).toEqual(hour.probabilityWindow);
 });
 it('preserves existing stale-radar rejection independently of interval coverage',()=>{
  vi.useFakeTimers();vi.setSystemTime(now+40*60000);const result=combine(model,radar(),false,'');expect(result.probability).toBe(40);expect(result.source).toContain('veraltet');
 });
});
