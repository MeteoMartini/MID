import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {twinArchiveEvidence as evidence,twinLearningPresentation as presentation} from '../../src/twinHealthPresentation';
import {applyLocalTwinHours,applyLocalTwinForecastFromReport,localTemperatureShift,operationalTemperatureCapture,operationalTemperatureEvidence,hasOperationalTemperatureContributors} from '../../src/forecastVerification';
import {dwdDewPointFromHumidity,dwdHumidityFromDewPoint} from '../../src/currentMoistureConsistency';
import {utciFromOutdoorState} from '../../src/utci';
import type {Day,Hour} from '../../src/weather';
import {readFileSync} from 'node:fs';

const row=(date:string,kind='measured',label='DWD')=>({date,kind,sources:[{label}]});
const independent=(r:ReturnType<typeof row>)=>r.kind==='measured'||r.kind==='private-sensor';
const today='2026-11-26';

describe('Audit 1.5: independent archive evidence is not forecast skill',()=>{
 it('fails closed without data',()=>expect(evidence([],today,independent)).toEqual({independentDays:0,latestDate:undefined,sources:[]}));
 it('excludes reanalysis and model fallback from independent source chips',()=>expect(evidence([row('2026-11-25','reanalysis','ERA5'),row('2026-11-24','model-fallback','Best Match')],today,independent).sources).toEqual([]));
 it('excludes today, future and impossible calendar dates',()=>expect(evidence([row(today),row('2026-11-27'),row('2026-02-30'),row('2026-2-02')],today,independent).independentDays).toBe(0));
 it('counts distinct days and finds latest independently of input order',()=>expect(evidence([row('2026-11-25'),row('2026-11-20'),row('2026-11-25','private-sensor','Sensor')],today,independent)).toEqual({independentDays:2,latestDate:'2026-11-25',sources:['DWD','Sensor']}));
 it('never refreshes an old independent date with a new fallback',()=>expect(evidence([row('2026-11-10'),row('2026-11-25','reanalysis')],today,independent).latestDate).toBe('2026-11-10'));
 it('bounds chips at six and trims labels',()=>{const result=evidence(Array.from({length:10},(_,i)=>row('2026-11-25','measured',' Station '+i+' ')),today,independent);expect(result.sources).toHaveLength(6);expect(result.sources[0]).toBe('Station 0')});
 it('rejects invalid current date',()=>expect(evidence([row('2026-11-25')],'2026-11-31',independent).independentDays).toBe(0));
 it('does not claim complete readiness with an open issue',()=>expect(presentation('ready',1,5).status).toBe('learning'));
 it('labels complete readiness without claiming accuracy',()=>expect(presentation('ready',0,5).label).toBe('Lernvoraussetzungen erfüllt'));
 it('formats zero, singular and unavailable comparison counts',()=>{expect(presentation('limited',4,0).comparisonText).toBe('0 unabhängige Vergleichstage');expect(presentation('learning',1,1).comparisonText).toBe('1 unabhängiger Vergleichstag');expect(presentation('ready',0,NaN).comparisonText).toBe('Vergleichstage nicht verfügbar')});
 it('does not crash on a malformed legacy source label',()=>expect(evidence([{date:'2026-11-25',kind:'measured',sources:[{label:null as unknown as string}]}],today,independent).sources).toEqual([]));
});

describe('Twin thermal adjustment preserves one coherent forecast state (#509)',()=>{
 const now=Date.UTC(2026,11,28),epoch=now+36*3600000,date='2026-12-29';
 const hour=(extra:Partial<Hour>={})=>({time:date+'T12:00',epoch,timezone:'UTC',temperature:6,dewPoint:5.5,humidity:95,apparent:4,apparentKind:'utci',wind:5,gust:8,cloud:50,uvIndex:1,solarSine:.3,isDay:true,elevation:0,code:2,precipitation:0,rain:0,showers:0,snowfall:0,probability:20,...extra} as Hour);
 const raw=[{date,max:10,min:5,gust:8,wind:5} as Day];
 const fullDay=(h:Hour)=>Array.from({length:24},(_,i)=>i===12?h:hour({epoch:now+(24+i)*3600000,time:date+'T'+String(i).padStart(2,'0')+':00',temperature:h.temperature+(i===0?-1:4)}));
 const adjust=(h:Hour,shift=-2,gust=8)=>applyLocalTwinHours('test',fullDay(h),raw,[{...raw[0],max:h.temperature+4+shift,min:h.temperature-1+shift,gust}])[12];
 beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(now);vi.stubGlobal('localStorage',{getItem:()=>JSON.stringify({enabled:true,useAsMainForecast:true})});});
 afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();});
 it('cools 6 to 4 C with Td 5.5 to saturation without mutating raw evidence or weather phase',()=>{
  const h=hour(),before=structuredClone(h),out=adjust(h);
  expect(out.temperature).toBe(4);expect(out.dewPoint).toBe(4);expect(out.humidity).toBe(100);
  for(const key of ['code','precipitation','rain','showers','snowfall','probability'] as const)expect(out[key]).toBe(h[key]);
  expect(h).toEqual(before);
 });
 it('carries vapor pressure when warming and recomputes apparent temperature from the final state',()=>{
  const out=adjust(hour(),2),expected=utciFromOutdoorState({temperatureC:8,humidityPercent:dwdHumidityFromDewPoint(8,5.5)!,windKnots:5,cloudPercent:50,solarSine:.3,elevationM:0});
  expect(out.temperature).toBe(8);expect(out.dewPoint).toBe(5.5);expect(out.humidity).toBeCloseTo(dwdHumidityFromDewPoint(8,5.5)!,10);
  expect(expected).not.toBeNull();expect(out.apparent).toBeCloseTo(expected!.utci,10);expect(out.apparentKind).toBe('utci');
 });
 it('derives vapor pressure from the original T/RH when Td is missing',()=>{
  const h=hour({dewPoint:NaN,humidity:70}),out=adjust(h,2),td=dwdDewPointFromHumidity(6,70)!;
  expect(out.dewPoint).toBeCloseTo(td,10);expect(out.humidity).toBeCloseTo(dwdHumidityFromDewPoint(8,td)!,10);
 });
 it('does not turn absent or malformed moisture into saturation or retain stale UTCI',()=>{
  for(const bad of [NaN,undefined,null,'',false,'0',Infinity] as unknown as number[]){
   const out=adjust(hour({dewPoint:bad,humidity:bad}));
   expect(out.dewPoint).toBeNaN();expect(out.humidity).toBeNaN();expect(out.apparent).toBeNaN();expect(out.apparentKind).toBeUndefined();
  }
 });
 it('preserves a real zero humidity without manufacturing a finite dew point',()=>{
  const out=adjust(hour({dewPoint:NaN,humidity:0}),2);expect(out.humidity).toBe(0);expect(out.dewPoint).toBeNaN();
 });
 it('preserves exact zero-temperature saturation and valid subzero moisture',()=>{
  const saturated=adjust(hour({temperature:2,dewPoint:2,humidity:100}));expect(saturated.temperature).toBe(0);expect(saturated.dewPoint).toBe(0);expect(saturated.humidity).toBe(100);
  const out=adjust(hour({temperature:-2,dewPoint:-8,humidity:60}));expect(out.dewPoint).toBe(-8);expect(out.humidity).toBeCloseTo(dwdHumidityFromDewPoint(-4,-8)!,10);
 });
 it('uses valid RH instead of carrying a physically impossible original Td',()=>{
  const out=adjust(hour({dewPoint:10,humidity:50}),2),td=dwdDewPointFromHumidity(6,50)!;
  expect(out.dewPoint).toBeCloseTo(td,10);expect(out.humidity).toBeCloseTo(dwdHumidityFromDewPoint(8,td)!,10);
 });
 it('does not turn a conflicting but individually valid T/Td/RH triple into saturation',()=>{
  const out=adjust(hour({dewPoint:5.5,humidity:50})),td=dwdDewPointFromHumidity(6,50)!;
  expect(out.dewPoint).toBeCloseTo(td,10);expect(out.humidity).toBeCloseTo(dwdHumidityFromDewPoint(4,td)!,10);
  expect(out.humidity).toBeLessThan(60);
 });
 it('retains actual dry zero humidity even when the original finite Td conflicts',()=>{
  const out=adjust(hour({dewPoint:5.5,humidity:0}));expect(out.dewPoint).toBeNaN();expect(out.humidity).toBe(0);
 });
 it('keeps a genuine missing gust missing and a known gust independent of missing mean wind',()=>{
  expect(adjust(hour({gust:NaN})).gust).toBeNaN();expect(adjust(hour({wind:NaN}),0,12).gust).toBe(8);
 });
 it('preserves an unchanged hour object and never applies to current/past observations',()=>{
  const h=hour();expect(adjust(h,0)).toBe(h);
  const observed=hour({epoch:now});expect(adjust(observed)).toBe(observed);
  expect(applyLocalTwinHours('test',[h],raw,raw)[0]).toBe(h);
 });
 it('leaves unavailable temperature unavailable and never introduces a gust correction',()=>{
  const h=hour({temperature:NaN}),out=adjust(h,-2,12);expect(out.temperature).toBeNaN();expect(out.dewPoint).toBe(h.dewPoint);expect(out.humidity).toBe(h.humidity);expect(out.gust).toBe(8);
 });
 it('records an event correction only when the actual Twin stage changes its hour series',()=>{
  const source=readFileSync(new URL('../../src/eventWeatherEngine.ts',import.meta.url),'utf8'),start=source.indexOf('if(twinEligible){'),end=source.indexOf('\n',start);
  expect(start).toBeGreaterThan(0);expect(end).toBeGreaterThan(start);
  // Execute the actual event stage, with the real Twin function and no network.
  const stage=new Function('applyLocalTwinHours','hours','fusedDays','localTwinDays',`const locationKey='test',twinEligible=true;let finalHours=hours,weatherTwinApplied=false;${source.slice(start,end)};return{finalHours,weatherTwinApplied};`);
  const hours=fullDay(hour()),otherDay=[hour({time:'2026-12-30T12:00',epoch:now+60*3600000})],changedDays=[{...raw[0],max:8,min:3}],unchanged=stage(applyLocalTwinHours,otherDay,raw,changedDays),changed=stage(applyLocalTwinHours,hours,raw,changedDays);
  expect(unchanged.finalHours).toBe(otherDay);expect(unchanged.weatherTwinApplied).toBe(false);
  expect(changed.finalHours[12].temperature).toBe(4);expect(changed.weatherTwinApplied).toBe(true);
 });
});

describe('Operational thermal control is independent from model diagnostic scores',()=>{
 const day={date:'2026-12-29',max:12,min:2,gust:44,wind:14,precipitation:5,probability:70,code:61} as Day;
 const local={max:10,min:0,gust:8,precipitation:0,probability:0,code:0};
 const site='47.00000:11.00000@surface-v1:1850:msl';
 const control={schema:'mid-twin-temperature-shift.v2',biasCorrection:true,max:12,min:2,maxShift:-2,minShift:-2};
 const evaluations=(c:any=control,ref={max:10,min:0},days=6)=>Array.from({length:days},(_,index)=>({date:'2026-12-'+(10+index),horizon:24,regime:'wechselhaft',capture:{siteKey:site,timezone:"UTC",operationalTemperature:c,predictions:[{id:'mid_local_weighted',...local},{id:'best_match',...day}]},reference:ref})) as any;
 const evidence=(rows:any,regime='wechselhaft',horizon=24,bias=true)=>operationalTemperatureEvidence(rows,regime as any,horizon as any,bias,site,"UTC");
 it('rejects a surviving group above its cap and related variants without independent support',()=>{
  const pred=(id:string)=>({id,label:id,max:10,min:0,precipitation:0,probability:0});
  const w=(id:string,temperature:number)=>({id,weight:temperature,maxWeight:60,parameterWeights:{temperature},parameterCaps:{temperature:60}} as any);
  const a=pred('ecmwf_ifs'),b=pred('ecmwf_aifs'),c=pred('icon_global'),d=pred('gfs');
  expect(hasOperationalTemperatureContributors([a,b],[w(a.id,50),w(b.id,50)])).toBe(false);
  expect(hasOperationalTemperatureContributors([a,c],[w(a.id,55),w(c.id,10),w(d.id,35)])).toBe(false);
  expect(hasOperationalTemperatureContributors([a,c,d],[w(a.id,55),w(c.id,10),w(d.id,35)])).toBe(true);
 });
 it('rejects legacy diagnostic improvements and insufficient distinct control days',()=>{
  expect(evidence(evaluations(null)).days).toBe(0);
  expect(evidence(evaluations(control,undefined,5)).eligible).toBe(false);
  expect(evidence(Array(8).fill(evaluations()[0])).eligible).toBe(false);
 });
 it('requires the matching lead, regime and correction configuration',()=>{
  expect(evidence(evaluations()).eligible).toBe(true);
  expect(evidence(evaluations(),'sturm').eligible).toBe(false);
  expect(evidence(evaluations(),'wechselhaft',48).eligible).toBe(false);
  expect(evidence(evaluations(),'wechselhaft',24,false).eligible).toBe(false);
 });
 it('qualifies each extreme separately at the exact site, height and timezone',()=>{
  expect(evidence(evaluations(control,{max:10,min:2}))).toMatchObject({max:{eligible:true},min:{eligible:false}});
  expect(evidence(evaluations(control,{max:12,min:0}))).toMatchObject({max:{eligible:false},min:{eligible:true}});
  expect(evidence(evaluations({...control,maxShift:0,minShift:0})).eligible).toBe(false);
  const partial=evaluations();partial[0].capture.operationalTemperature={...control,minShift:0};
  expect(evidence(partial)).toMatchObject({min:{days:5,eligible:false},max:{days:6,eligible:true}});
  expect(evidence(evaluations({...control,maxShift:-3})).days).toBe(0);
  expect(evidence(evaluations({...control,min:null})).days).toBe(0);
  expect(evidence(evaluations({...control,schema:'mid-twin-temperature-shift.v1',shift:-2})).days).toBe(0);
  for(const key of [site.replace('1850','100'),site.replace('1850','unknown')]){
   const rows=evaluations();for(const row of rows)row.capture.siteKey=key;
   expect(evidence(rows).eligible).toBe(false);
   if(key.includes('unknown'))expect(operationalTemperatureEvidence(rows,'wechselhaft',24,true,key,'UTC').eligible).toBe(false);
  }
  expect(operationalTemperatureEvidence(evaluations(),'wechselhaft',24,true,site,'Europe/Berlin').eligible).toBe(false);
 });
 it('captures only a complete future day against actual hourly extrema',()=>{
  const start=Date.UTC(2026,11,29),rows=Array.from({length:24},(_,i)=>({epoch:start+i*3600000,temperature:i/2}) as Hour);
  const c=operationalTemperatureCapture(day,local,rows,'UTC',true,start-1);
  expect(c).toEqual({...control,max:11.5,min:0,maxShift:-1.5,minShift:0});
  expect(operationalTemperatureCapture(day,local,rows.slice(1),'UTC',true,start-1)).toBeUndefined();
  expect(operationalTemperatureCapture(day,local,rows,'UTC',true,start)).toBeUndefined();
  expect(operationalTemperatureCapture(day,local,rows.map((h,i)=>i===8?{...h,temperature:NaN}:h),'UTC',true,start-1)).toBeUndefined();
  expect(localTemperatureShift(2,20)).toBe(2.5);
  expect(localTemperatureShift(2,NaN)).toBe(0);
 });
 it.each([
  ['2026-03-29','Europe/Berlin','2026-03-28T23:00Z',23],
  ['2026-10-25','Europe/Berlin','2026-10-24T22:00Z',25],
  ['2026-12-29','Asia/Kathmandu','2026-12-28T18:15Z',24]
 ] as const)('uses the entire local day %s in %s',(date,zone,utc,count)=>{
  const start=Date.parse(utc),hours=Array.from({length:count},(_,i)=>({epoch:start+i*3600000,temperature:i/2}) as Hour);
  const capture=(rows:Hour[])=>operationalTemperatureCapture({...day,date},local,rows,zone,true,start-1);
  expect(capture(hours)?.max).toBe((count-1)/2);
  expect(capture(hours.slice(0,-1))).toBeUndefined();
  expect(capture(hours.map(h=>({...h,temperature:2})))).toBeUndefined();
 });
 it('does not apply the diagnostic mix, gust, or weather bundle; only the qualifying thermal offset',()=>{
  vi.stubGlobal('localStorage',{getItem:()=>JSON.stringify({enabled:true,useAsMainForecast:true})});
  try{
   const days=[day],row={date:day.date,ready:true,prediction:local};
   const report={mainForecastStatus:{eligible:true},currentForecasts:[row]} as any;
   expect(applyLocalTwinForecastFromReport(days,report,[],undefined)).toBe(days);
   report.currentForecasts=[{...row,operationalTemperature:evidence(evaluations(control,{max:10,min:2}))}];
   vi.useFakeTimers();vi.setSystemTime(Date.UTC(2035,11,28));
   const start=Date.UTC(2035,11,29),hours=Array.from({length:24},(_,i)=>({epoch:start+i*3600000,timezone:'UTC',time:'2035-12-29T'+String(i).padStart(2,'0')+':00',temperature:i===3?12:i===21?2:7}) as Hour);
   const future=[{...day,date:'2035-12-29'}];report.currentForecasts[0].date=future[0].date;
   expect(applyLocalTwinForecastFromReport(future,report,hours.slice(1),'UTC')).toBe(future);
   expect(applyLocalTwinForecastFromReport(future,report,[hours[0],...hours.slice(0,23)],'UTC')).toBe(future);
   const updated=applyLocalTwinForecastFromReport(future,report,hours,'UTC');
   expect(updated[0]).toEqual({...future[0],max:10,min:2});
   const result=applyLocalTwinHours(site,hours,future,updated);
   expect(result[3].temperature).toBe(10);
   expect(result[21].temperature).toBe(2);
   // No artificial bridge back to this morning's 03:00 high.
   expect(result[23]).toBe(hours[23]);
   const tomorrow={...future[0],date:'2035-12-30'};
   const next=hours.map(h=>({...h,time:h.time.replace('29T','30T'),epoch:h.epoch+86400000}));
   const joined=applyLocalTwinHours(site,[...hours,...next],[...future,tomorrow],[...updated,{...tomorrow,max:14}]);
   // Actual next maximum is six elapsed hours after the 21:00 minimum.
   expect(joined[23].temperature).toBeCloseTo(7+2*2/6,10);
   expect(joined[24].temperature).toBeCloseTo(8,10);
   expect(joined[27].temperature).toBe(14);
   expect(applyLocalTwinHours(site,[...hours,...next.slice(1)],[...future,tomorrow],[...updated,{...tomorrow,max:14}])[23]).toBe(hours[23]);
   expect(result[4].temperature).toBeLessThan(result[20].temperature);
   expect(result.every(h=>h.temperature>=2&&h.temperature<=10)).toBe(true);
  }finally{vi.useRealTimers();vi.unstubAllGlobals()}
 });
});
