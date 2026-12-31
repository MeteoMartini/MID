import {describe,it,expect,vi} from 'vitest';
import * as weather from '../../src/weather';
import {readFileSync} from 'node:fs';
import {applyEc46Week,gefsCorroboration,loadTravelForecastFusion} from '../../src/travelForecastFusion';
import {daysBetween,dateRange,type TravelClimateDataset,type TravelClimateDay} from '../../src/travelPlanner';
import {aggregateGefsUtcDays,consecutiveUtcWeek,ec46DailyApplicability,nativeFinite,seasonalTemperatureScenario,ec46DailyTemperatureScenario,isNativeDailyForecastSource,NATIVE_DAILY_FORECAST_SOURCE} from '../../src/travelForecastPeriodEvidence';

const HOUR=3600000;
const first=Date.parse('2026-11-01T00:00:00Z');
const units={temperature_2m:'°C',precipitation:'mm'};
function fixture(n=49){
 return{
  time:Array.from({length:n},(_,i)=>new Date(first+i*HOUR).toISOString().slice(0,16)),
  temperature_2m:Array<number|null>(n).fill(9),
  precipitation:Array<number|null>(n).fill(0)
 };
}
function findDay(data:ReturnType<typeof fixture>,date='2026-11-01'){
 return aggregateGefsUtcDays(data,units,0).find(row=>row.date===date);
}
describe('MID Audit 1.4 · native GEFS daily coverage and full EC46 weeks',()=>{
 it('does not interpret untyped or Boolean source values as actual meteorological zero',()=>{
  expect(nativeFinite(0)).toBe(0);
  expect(nativeFinite(-2.5)).toBe(-2.5);
  expect(nativeFinite('0')).toBeUndefined();
  expect(nativeFinite(false)).toBeUndefined();
  expect(nativeFinite(null)).toBeUndefined();
  expect(nativeFinite(undefined)).toBeUndefined();
  expect(nativeFinite(NaN)).toBeUndefined();
  expect(nativeFinite(Infinity)).toBeUndefined();
 });
 it('keeps a genuine 24-hour zero amount distinct from missing',()=>{
  const d=findDay(fixture());
  expect(d?.precipitation).toBe(0);expect(d?.precipitationComplete).toBe(true);
  expect(d?.precipitationHours).toBe(24);
 });
 it('attributes 00:00Z preceding-hour accumulation to the former date',()=>{
  const f=fixture();f.precipitation[24]=17;
  expect(findDay(f,'2026-11-01')?.precipitation).toBe(17);
  expect(findDay(f,'2026-11-02')?.precipitation).toBe(0);
 });
 it('rejects a 23h rain day rather than claiming 0mm',()=>{
  const d=findDay(fixture(48),'2026-11-02');
  expect(d?.precipitation).toBeNull();expect(d?.precipitationComplete).toBe(false);
 });
 it('retains temperature when one rain sample is null',()=>{
  const f=fixture();f.precipitation[20]=null;
  const d=findDay(f);
  expect(d?.precipitation).toBeNull();expect(d?.temperatureComplete).toBe(true);expect(d?.min).toBe(9);
 });
 it('retains valid rain when one temperature sample is missing',()=>{
  const f=fixture();f.temperature_2m[20]=null;
  const d=findDay(f);
  expect(d?.temperatureComplete).toBe(false);expect(d?.precipitation).toBe(0);
 });
 it('computes GEFS native 24-hour daily mean rather than (Tmax+Tmin)/2 proxy',()=>{
  const f=fixture();f.temperature_2m.fill(0);f.temperature_2m[12]=24;
  const d=findDay(f);
  expect(d?.temperatureComplete).toBe(true);
  expect(d?.mean).toBe(1);
  expect((Number(d?.max)+Number(d?.min))/2).toBe(12);
  expect(d?.mean).not.toBe((Number(d?.max)+Number(d?.min))/2);
  const source=readFileSync(new URL('../../src/travelForecastFusion.ts',import.meta.url),'utf8');
  expect(source).toContain('const gefsTemp=modelMean-climateMean;');
  expect(source).toContain('climate.map(row=>row?.nativeMean2mClimatology)');
  expect(source).toContain('!Number.isFinite(row.nativeMean2mClimatology)');
  expect(source).not.toContain('climate.map(row=>row?.meanMean)');
  expect(source).not.toContain('const gefsTemp=((modelMax-climateMax)');
 });
 it('does not clip a high original amount and marks a source review',()=>{
  const f=fixture();f.precipitation[20]=450;
  const d=findDay(f);expect(d?.precipitation).toBe(450);expect(d?.precipitationExtreme).toBe(true);
 });
 it('rejects negative sentinel precipitation',()=>{
  const f=fixture();f.precipitation[20]=-999;expect(findDay(f)?.precipitation).toBeNull();
 });
 it('requires native precip unit mm independent of temperature unit',()=>{
  const d=aggregateGefsUtcDays(fixture(),{...units,precipitation:'inch'},0).find(x=>x.date==='2026-11-01');
  expect(d?.precipitation).toBeNull();expect(d?.temperatureComplete).toBe(true);
 });
 it('does not claim complete temperature without native celsius units',()=>{
  const d=aggregateGefsUtcDays(fixture(),{precipitation:'mm'},0).find(x=>x.date==='2026-11-01');
  expect(d?.temperatureComplete).toBe(false);expect(d?.precipitation).toBe(0);
 });
 it('fails closed if an upstream timezone offset differs from UTC',()=>expect(aggregateGefsUtcDays(fixture(),units,3600)).toEqual([]));
 it('fails closed when the UTC offset is missing, not silently defaulted to zero',()=>expect(aggregateGefsUtcDays(fixture(),units,undefined)).toEqual([]));
 it('fails closed on duplicate source timestamps',()=>{
  const f=fixture();f.time[18]=f.time[17];
  expect(aggregateGefsUtcDays(f,units,0)).toEqual([]);
 });
 it('fails closed on out-of-order source timestamps',()=>{
  const f=fixture();[f.time[17],f.time[18]]=[f.time[18],f.time[17]];
  expect(aggregateGefsUtcDays(f,units,0)).toEqual([]);
 });
 it('fails closed on non-existent Gregorian calendar dates',()=>{
  const f=fixture();
  const feb27=Date.parse('2026-02-27T00:00:00Z');
  f.time=Array.from({length:48},(_,i)=>new Date(feb27+i*HOUR).toISOString().slice(0,16)).concat('2026-02-29T00:00');
  // Invalid final token is later than all previous valid tokens: ordering alone cannot reject it.
  expect(aggregateGefsUtcDays(f,units,0)).toEqual([]);
 });
 it('fails closed when source arrays have differing lengths',()=>{
  const f=fixture();f.precipitation.pop();
  expect(aggregateGefsUtcDays(f,units,0)).toEqual([]);
 });
 it('accepts seven authentic consecutive UTC calendar dates over New Year',()=>{
  const days=Array.from({length:7},(_,i)=>new Date(Date.parse('2026-12-29T00:00:00Z')+i*24*HOUR).toISOString().slice(0,10));
  expect(consecutiveUtcWeek(days)).toBe(true);
 });
 it('rejects a six-day partial source window',()=>{
  const days=Array.from({length:6},(_,i)=>new Date(first+i*24*HOUR).toISOString().slice(0,10));
  expect(consecutiveUtcWeek(days)).toBe(false);
 });
 it('rejects calendar gaps and duplicates',()=>expect(consecutiveUtcWeek(['2026-11-01','2026-11-02','2026-11-03','2026-11-03','2026-11-05','2026-11-06','2026-11-07'])).toBe(false));
 it('wires the new native validator and forbids old window-scaled wet probabilities',()=>{
  const source=readFileSync(new URL('../../src/travelForecastFusion.ts',import.meta.url),'utf8');
  expect(source).toContain('aggregateGefsUtcDays(payload.hourly,payload.hourly_units,payload.utc_offset_seconds)');
  expect(source).not.toContain('utc_offset_seconds??0');
  expect(source).toContain('consecutiveUtcWeek(dates)');
  expect(source).toContain('const lead=mean(dates.map(date=>daysBetween(utcToday,date)))');
  expect(source).not.toContain('scalePositiveRows(');
  expect(source).not.toContain('probabilityFactor=base');
  expect(source).toContain('if(maxFamilies>1){sourceLabels.add');
 });
 it('counts real zero anomaly as native evidence without turning null into zero',()=>{
  const day={meanMean:5,maxMean:10,minMean:1,maxP25:8,maxP75:12,minP25:0,minP75:3,cloudMean:65};
  expect(ec46DailyApplicability({tempMeanAnomaly:0},day).temperature).toBe(true);
  expect(ec46DailyApplicability({tempMeanAnomaly:null},day).temperature).toBe(false);
  expect(ec46DailyApplicability({tempMeanAnomaly:'0'},day).temperature).toBe(false);
  expect(ec46DailyApplicability({},day)).toEqual({temperature:false,wind:false,cloud:false,snowDepth:false});
  expect(ec46DailyApplicability({snowDepthAnomalyCm:4},{snowDepthMean:20}).snowDepth).toBe(false);
 });
 it('never maps the native EC46 six-hour Tmax/Tmin anomaly to daily extrema',()=>{
  const base={maxMean:12,minMean:3,meanMean:7,maxP25:10,maxP75:14,minP25:1,minP75:5,precipitationMean:9,wetProbability:60};
  const extremesOnly={tempMaxAnomaly:30,tempMinAnomaly:-40};
  expect(ec46DailyTemperatureScenario(base,extremesOnly,.5)).toBeUndefined();
  expect(ec46DailyTemperatureScenario(base,{...extremesOnly,tempMeanAnomaly:0},.5)).toEqual(base);
  const shifted=ec46DailyTemperatureScenario(base,{...extremesOnly,tempMeanAnomaly:2},.5);
  expect(shifted?.maxMean).toBe(13);
  expect(shifted?.minMean).toBe(4);
  expect(shifted?.precipitationMean).toBe(9);
  expect(shifted?.wetProbability).toBe(60);
  expect(base.maxMean).toBe(12,'source climate must remain immutable');
  const source=readFileSync(new URL('../../src/travelForecastFusion.ts',import.meta.url),'utf8');
  expect(source).toContain('ec46DailyTemperatureScenario(day,week,share)');
  expect(source).not.toContain('maxDelta=week.tempMaxAnomaly');
  expect(source).toContain('const ecTemp=week.tempMeanAnomaly;');
  expect(source).not.toContain('mean([week.tempMeanAnomaly,week.tempMaxAnomaly,week.tempMinAnomaly])');
  expect(source).not.toContain('minDelta=week.tempMinAnomaly');
  expect(source).toContain("day.forecastSource='EC46-Wochenanomalie + ERA5-Tagesklima'");
 });
 it('does not count wind-only week unless a real mean-wind climate base exists',()=>{
  expect(ec46DailyApplicability({windAnomalyKn:3},{maxMean:10,meanMean:5}).wind).toBe(false);
  expect(ec46DailyApplicability({windAnomalyKn:3},{windMean:0}).wind).toBe(true);
 });
 it('cannot convert monthly precipitation percentage to a daily rain probability',()=>{
  const source=readFileSync(new URL('../../src/travelForecastFusion.ts',import.meta.url),'utf8');
  expect(source).not.toContain('day.wetProbability*Math.sqrt(factor)');
  expect(source).not.toContain('day.precipitationMean*factor');
  expect(source).toContain('if(signalRow.temperatureAnomaly===undefined)continue;');
 });
 it('counts only actually numeric seasonal temperature model families',()=>{
  const source=readFileSync(new URL('../../src/travelForecastFusion.ts',import.meta.url),'utf8');
  expect(source).toContain('tempRows=modelRows.filter(row=>finite(row.month?.temperatureAnomaly)!==undefined)');
  expect(source).toContain('familyIds:tempRows.map(row=>row.model.independenceKey||row.model.family)');
  expect(source).toContain('actualSeasonalFamilies.forEach(id=>families.add(id))');
  expect(source).toContain('dwdUsed:Boolean(dwdTemp?.value!==undefined)');
  expect(source).not.toContain('seasonal.pointModels.forEach(model=>families.add');
 });
 it('keeps daily precipitation and probability untouched by original monthly temperature anomalies',()=>{
  const base={maxMean:20,minMean:10,meanMean:14,maxP25:18,maxP75:22,minP25:8,minP75:12,precipitationMean:14.5,wetProbability:62,sunshineMeanHours:6,forecastSource:'Nur Klimatologie'};
  const changed=seasonalTemperatureScenario(base,4,0.25);
  expect(changed?.maxMean).toBe(21);
  expect(changed?.minMean).toBe(11);
  expect(changed?.precipitationMean).toBe(14.5);
  expect(changed?.wetProbability).toBe(62);
  expect(changed?.sunshineMeanHours).toBe(6);
  expect(changed?.forecastSource).toBe('Nur Klimatologie','provenance is assigned only after a verified temperature signal is applied by the caller');
  expect(seasonalTemperatureScenario(base,null,0.25)).toBeUndefined();
  expect(seasonalTemperatureScenario(base,4,NaN)).toBeUndefined();
  expect(base.maxMean).toBe(20,'the original climate reference remains unchanged');
  const source=readFileSync(new URL('../../src/travelForecastFusion.ts',import.meta.url),'utf8');
  expect(source).toContain('day=seasonalTemperatureScenario(base,signalRow.temperatureAnomaly,share);if(!day)continue;');
 });
 it('does not label a season-only rain amount as a daily model day',()=>{
  const source=readFileSync(new URL('../../src/travelForecastFusion.ts',import.meta.url),'utf8');
  expect(source).toContain("const day={...base}");
  expect(source).toContain("day.forecastSource='Saisonales Monatsmittel + ERA5-Tagesklima'");
 });
 it('honors field-level original provenance and never counts a phantom EC46 week',()=>{
  const source=readFileSync(new URL('../../src/travelForecastFusion.ts',import.meta.url),'utf8');
  expect(source).toContain('ec46DailyApplicability(week,base)');
  expect(source).toContain('if(!eligibility.temperature&&!eligibility.cloud&&!eligibility.snowDepth)continue;');
  expect(source).toContain('shareTotal+=day.forecastShare;');
  expect(source).toContain('return{covered:applied,shareTotal,familyCount:applied?(temperatureApplied?corroboration.familyCount:1):0}');
 });
 it('labels every long-range travel card as climatological context, not daily weather',()=>{
  const panel=readFileSync(new URL('../../src/TravelPlannerPanel.tsx',import.meta.url),'utf8');
  expect(panel).toContain("const renderToday=localToday(),initialStart=addDays(renderToday,30)");
  expect(panel).toContain("const longRange=!isNativeDailyForecastSource(point.forecastSource)");
  expect(isNativeDailyForecastSource(NATIVE_DAILY_FORECAST_SOURCE)).toBe(true);
  expect(NATIVE_DAILY_FORECAST_SOURCE).toBe('Operationelle Tagesprognose + Klimareferenz');
  const fusionSource=readFileSync(new URL('../../src/travelForecastFusion.ts',import.meta.url),'utf8');
  expect(fusionSource).toContain('result.forecastSource=NATIVE_DAILY_FORECAST_SOURCE;');
  expect(isNativeDailyForecastSource('EC46-Wochenanomalie + ERA5-Tagesklima')).toBe(false);
  expect(isNativeDailyForecastSource('Saisonales Monatsmittel + ERA5-Tagesklima')).toBe(false);
  expect(isNativeDailyForecastSource(undefined)).toBe(false);
  expect(panel).not.toContain("const longRange=daysBetween(renderToday,point.date)>=14");
  expect(panel).not.toContain('daysBetween(localToday(),point.date)');
  expect(panel).toContain("point.forecastSource?'Trend + Klima':'Nur Klima'");
  expect(panel).toContain("'PROGNOSE UND KLIMA'");
  expect(panel).toContain('<CalendarRange size={18}');
 });

});

describe('GEFS native climate period and field-specific corroboration',()=>{
 const dates=Array.from({length:7},(_,i)=>'2026-12-'+String(i+20));
 const week={start:dates[0],end:dates[6],tempMeanAnomaly:2,windAnomalyKn:2,cloudAnomalyPct:10};
 function setup(offset=0){
  const timezone=offset===0?'GMT':'Europe/Berlin';
  const days=Object.fromEntries(dates.map(date=>[date.slice(5),{key:date.slice(5),maxMean:10,minMean:0,meanMean:5,nativeMean2mClimatology:4,maxP25:8,maxP75:12,minP25:-2,minP75:2,precipitationMean:2,wetProbability:40,sunshineMeanHours:3,daylightMeanHours:8,windMaxMean:10,windMean:5,snowfallMean:0,cloudMean:40,weatherCode:3,years:30,referenceCoverage:{expectedYears:30,minimumYears:24,duplicateYears:0,valid:{nativeMean2m:30}}} satisfies TravelClimateDay]));
  const dataset:TravelClimateDataset={createdAt:0,latitude:0,longitude:0,timezone,source:'fixture',referencePeriod:'1991–2020',dailyReferenceSchema:'mid-reference-years-v1',dailyTimeBasis:{convention:'fixed-offset-iso8601-v1',timezone,utcOffsetSeconds:offset},days,snowDepthIncluded:false};
  const gefs=dates.map(date=>({date,min:0,max:10,mean:6,precipitation:null,temperatureComplete:true,precipitationComplete:false,temperatureHours:24,precipitationHours:0,precipitationExtreme:false}));
  return {dataset,gefs};
 }
 it('rejects native local-day means, missing time basis and insufficient reference years',()=>{
  const local=setup(3600);expect(gefsCorroboration(week,local.gefs,local.dataset)).toEqual({factor:1,familyCount:1});
  const utc=setup();expect(gefsCorroboration(week,utc.gefs,utc.dataset)).toEqual({factor:1.08,familyCount:2});
  const missing={...utc.dataset,dailyTimeBasis:undefined};expect(gefsCorroboration(week,utc.gefs,missing)).toEqual({factor:1,familyCount:1});
  utc.dataset.days['12-20'].referenceCoverage!.valid.nativeMean2m=23;
  expect(gefsCorroboration(week,utc.gefs,utc.dataset)).toEqual({factor:1,familyCount:1});
 });
 it('does not apply temperature confirmation to wind/cloud or count a phantom GEFS family',()=>{
  const {dataset,gefs}=setup(),a=structuredClone(dataset.days),b=structuredClone(dataset.days);
  const x=applyEc46Week(a,dataset,week,week.start,week.end,gefs,'2026-12-01');
  const y=applyEc46Week(b,dataset,week,week.start,week.end,[],'2026-12-01');
  expect(x.familyCount).toBe(2);expect(y.familyCount).toBe(1);
  expect(a['12-20'].maxMean).toBeGreaterThan(b['12-20'].maxMean);
  expect(a['12-20'].cloudMean).toBe(b['12-20'].cloudMean);
  expect(a['12-20'].windMean).toBe(b['12-20'].windMean);
  const cloudOnly=structuredClone(dataset.days);for(const d of Object.values(cloudOnly))d.maxMean=NaN;
  const z=applyEc46Week(cloudOnly,dataset,week,week.start,week.end,gefs,'2026-12-01');
  expect(z.familyCount).toBe(1);expect(z.covered).toBe(7);expect(cloudOnly['12-20'].forecastShare).toBe(b['12-20'].forecastShare);
 });
});

describe('partner analysis day and native UTC validity',()=>{
 it('preserves Gregorian year boundaries and rejects normalized invalid dates',()=>{
  expect(daysBetween('0099-12-31','0100-01-01')).toBe(1);
  expect(dateRange('0099-12-31','0100-01-01')).toEqual(['0099-12-31','0100-01-01']);
  expect(dateRange('2024-02-28','2024-03-01')).toEqual(['2024-02-28','2024-02-29','2024-03-01']);
  expect(daysBetween('2026-02-29','2026-03-02')).toBeNaN();
  expect(dateRange('2026-02-29','2026-03-02')).toEqual([]);
 });
 const dates=dateRange('2026-02-09','2026-02-15');
 const week={start:dates[0],end:dates[6],tempMeanAnomaly:2};
 function setup(){
  const days=Object.fromEntries(dates.map(date=>[date.slice(5),{key:date.slice(5),maxMean:10,minMean:0,meanMean:5,maxP25:8,maxP75:12,minP25:-2,minP75:2,precipitationMean:2,wetProbability:40,sunshineMeanHours:3,daylightMeanHours:8,windMaxMean:10,windMean:5,snowfallMean:0,cloudMean:40,weatherCode:3,years:30} satisfies TravelClimateDay]));
  const dataset:TravelClimateDataset={createdAt:0,latitude:0,longitude:0,timezone:'America/Los_Angeles',source:'fixture',referencePeriod:'1991–2020',snowDepthIncluded:false,days};
  return dataset;
 }
 it('keeps the native UTC week but clips its locally ineligible final day',()=>{
  const dataset=setup(),days=structuredClone(dataset.days);
  expect(applyEc46Week(days,dataset,week,week.start,week.end,[],'2025-12-31','2026-01-01').covered).toBe(6);
  expect(days['02-14'].meanMean).toBeGreaterThan(5);
  expect(days['02-15'].meanMean).toBe(5);
  expect(days['02-14'].precipitationMean).toBe(2);
 });
 it('does not use a week beyond the native UTC horizon',()=>{
  const dataset=setup(),days=structuredClone(dataset.days);
  expect(applyEc46Week(days,dataset,week,week.start,week.end,[],'2026-01-01','2025-12-31').covered).toBe(0);
  expect(days).toEqual(dataset.days);
 });
 it('keeps the legacy single-day reference behavior',()=>{
  const dataset=setup(),days=structuredClone(dataset.days);
  expect(applyEc46Week(days,dataset,week,week.start,week.end,[],'2026-01-01').covered).toBe(7);
 });
 it('rejects invalid explicit timezone before any source can be requested',async()=>{
  const location={latitude:0,longitude:0,timezone:'Not/AZone'} as Parameters<typeof loadTravelForecastFusion>[0];
  await expect(loadTravelForecastFusion(location,setup(),week.start,week.end,new AbortController().signal,false,Date.parse('2026-01-01T00:30:00Z'))).rejects.toBeInstanceOf(RangeError);
 });
});

// The real Best-Match request must retain the target dimensions, including
// zero and negative elevations; absent height must not become sea level.
describe('travel Best-Match request dimensions',()=>{
 const day='2026-01-13';
 const dayClimate={key:'01-13',maxMean:10,minMean:0,meanMean:5,maxP25:8,maxP75:12,minP25:-2,minP75:2,precipitationMean:2,wetProbability:40,sunshineMeanHours:3,daylightMeanHours:8,windMaxMean:10,windMean:5,snowfallMean:0,cloudMean:40,weatherCode:3,years:30} satisfies TravelClimateDay;
 const cases:[string,number|undefined|null,string|null][]=[['Europe/Berlin',1500,'1500'],['UTC',0,'0'],['Pacific/Auckland',-32,'-32'],['America/Los_Angeles',undefined,null],['Europe/Berlin',null,null]];
 it.each(cases)('passes timezone %s and elevation %s to the actual Forecast-Core request',async(timezone,elevation,wantHeight)=>{
  const requests:URL[]=[];
  // The ensemble provider is intentionally unavailable for this boundary test;
  // keep forecast(), workerClient and mapDays real, and stub only external I/O.
  const ensemble=vi.spyOn(weather,'ensembles').mockRejectedValue(new Error('controlled ensemble outage'));
  vi.stubEnv('VITE_WORKER_SAME_ORIGIN_PATH','https://mid.test/');
  vi.stubGlobal('fetch',async(input:RequestInfo|URL)=>{
   const url=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url);
   requests.push(url);
   if(url.searchParams.get('mode')!=='forecast-core')throw new Error('unexpected network route');
   return Response.json({latitude:50,longitude:7,elevation:0,timezone:'Europe/Berlin',utc_offset_seconds:3600,current:{},hourly:{time:[]},daily:{time:[day],temperature_2m_max:[18],temperature_2m_min:[8],weather_code:[3],precipitation_sum:[1],precipitation_probability_max:[30],wind_speed_10m_max:[12],wind_gusts_10m_max:[18],sunrise:[day+'T08:00'],sunset:[day+'T17:00']},_mid_core_proxy:{fallback:false,ageMs:0,provider:'Open-Meteo'}});
  });
  try{
   const location={id:1,name:'Fixture',latitude:50,longitude:7,timezone,elevation} as weather.Location;
   const climate:TravelClimateDataset={createdAt:0,latitude:50,longitude:7,timezone,source:'fixture',referencePeriod:'1991–2020',snowDepthIncluded:false,days:{'01-13':{...dayClimate}}};
   const result=await loadTravelForecastFusion(location,climate,day,day,new AbortController().signal,true,Date.parse('2026-01-01T10:00:00Z'));
   const core=requests.find(url=>url.searchParams.get('mode')==='forecast-core');
   expect(result.sourceStatuses.find(row=>row.id==='medium-ensemble')?.state).toBe('used');
   expect(core).toBeDefined();
   expect(core?.searchParams.get('timezone')).toBe(timezone);
   expect(core?.searchParams.get('elevation')).toBe(wantHeight);
   expect(result.dataset.days['01-13'].wetProbability).toBe(40);
  }finally{ensemble.mockRestore();vi.unstubAllEnvs();vi.unstubAllGlobals()}
 });
});

// Real archive chain: provider requests, bounded memory/storage and shared
// promises must use the same normalized x/y/z support, including snow.
describe('travel climatology cache support identity',()=>{
 const time=Array.from({length:10958},(_,i)=>new Date(Date.UTC(1991,0,1)+i*86400000).toISOString().slice(0,10));
 const snowTime=Array.from({length:30*24},(_,i)=>String(1991+Math.floor(i/24))+'-01-01T'+String(i%24).padStart(2,'0')+':00');
 const dailyUnits={time:'iso8601',weather_code:'wmo code',temperature_2m_max:'°C',temperature_2m_min:'°C',precipitation_sum:'mm',sunshine_duration:'s',daylight_duration:'s',wind_speed_10m_max:'kn',snowfall_sum:'cm',wind_speed_10m_mean:'kn',wind_direction_10m_dominant:'°',cloud_cover_mean:'%',wind_gusts_10m_max:'kn'};
 const location=(elevation?:number)=>({latitude:50,longitude:7,elevation});
 const fresh=async()=>{vi.resetModules();return import('../../src/travelPlanner')};
 function fixture(){
  const storage=new Map<string,string>(),calls:[string,string|null][]=[];
  vi.stubGlobal('localStorage',{get length(){return storage.size},key:(i:number)=>[...storage.keys()][i]??null,getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,String(v)),removeItem:(k:string)=>storage.delete(k)});
  vi.stubGlobal('fetch',async(input:RequestInfo|URL)=>{
   const u=new URL(String(input)),h=u.searchParams.get('elevation'),elevation=h===null?581:Number(h),snow=u.searchParams.has('hourly');
   expect(u.hostname).toBe('archive-api.open-meteo.com');
   calls.push([snow?'snow':'daily',h]);
   return Response.json(snow?{timezone:'Europe/Berlin',utc_offset_seconds:3600,hourly_units:{time:'iso8601',snow_depth:'m'},hourly:{time:snowTime,snow_depth:snowTime.map(()=>elevation===0?0:0.25)}}:{
    latitude:50,longitude:7,elevation,timezone:'Europe/Berlin',utc_offset_seconds:3600,daily_units:dailyUnits,daily:{time,...Object.fromEntries(Object.entries({weather_code:3,temperature_2m_max:elevation===0?20:10,temperature_2m_min:5,precipitation_sum:0,sunshine_duration:3600,daylight_duration:28800,wind_speed_10m_max:10,snowfall_sum:0,wind_speed_10m_mean:5,wind_direction_10m_dominant:180,cloud_cover_mean:50,wind_gusts_10m_max:15}).map(([k,v])=>[k,time.map(()=>v)]))}
   });
  });
  return {storage,calls};
 }
 for(const mode of ['sequential','concurrent','reload'] as const)for(const pair of [[undefined,0],[0,undefined]]){
  it(mode+' separates '+String(pair[0])+' from '+String(pair[1])+' in both daily and snow caches',async()=>{
   const {calls}=fixture();
   try{
    const first=await fresh(),a=first.fetchTravelClimatology(location(pair[0]),true);
    let b:Promise<TravelClimateDataset>;
    if(mode==='concurrent')b=first.fetchTravelClimatology(location(pair[1]),true);
    else{await a;const second=mode==='reload'?await fresh():first;b=second.fetchTravelClimatology(location(pair[1]),true)}
    const results=await Promise.all([a,b]);
    expect(results.map(x=>[x.elevation,x.days['01-01'].maxMean,x.days['01-01'].snowDepthMean])).toEqual(pair.map(x=>x===0?[0,20,0]:[581,10,25]));
    expect(calls).toHaveLength(4);
    expect(calls.map(x=>x[1]).sort()).toEqual([null,null,'0','0'].sort());
   }finally{vi.unstubAllGlobals()}
  });
 }
 for(const pair of [[undefined,undefined],[0,0],[10,100],[undefined,500],[0,500]]){
  it('retains normalized grid deduplication for '+pair,async()=>{
   const {calls}=fixture();
   try{
    const mod=await fresh(),results=await Promise.all(pair.map(h=>mod.fetchTravelClimatology(location(h),false)));
    const expected=pair.map(x=>x===undefined?581:Math.round(x/250)*250);
    expect(results.map(x=>x.elevation)).toEqual(expected);
    expect(calls).toHaveLength(new Set(expected).size);
   }finally{vi.unstubAllGlobals()}
  });
 }
 it('does not reclassify ambiguous legacy daily/snow caches as sea-level measurements',async()=>{
  const {storage,calls}=fixture();
  try{
   const a=await fresh();await a.fetchTravelClimatology(location(undefined),true);
   const daily=[...storage].find(([k])=>k.startsWith('mid:travel-climate:'));
   const snow=[...storage].find(([k])=>k.startsWith('mid:travel-snow-depth:'));
   expect(daily).toBeDefined();expect(snow).toBeDefined();
   storage.clear();
   storage.set('mid:travel-climate:1991-2020:v10:50.0:7.0:0',daily![1]);
   storage.set('mid:travel-snow-depth:1991-2020:v4:50.0:7.0:0:Europe%2FBerlin:3600',snow![1]);calls.length=0;
   const b=await fresh(),result=await b.fetchTravelClimatology(location(0),true);
   expect([result.elevation,result.days['01-01'].maxMean,result.days['01-01'].snowDepthMean]).toEqual([0,20,0]);
   expect(calls).toEqual([['daily','0'],['snow','0']]);
  }finally{vi.unstubAllGlobals()}
 });
 it('retains finite provider elevation but does not coerce missing/null to sea level',async()=>{
  const {aggregateTravelClimate}=await fresh();
  for(const h of [null,undefined,'0',false,NaN])expect(aggregateTravelClimate({elevation:h as number}).elevation).toBeUndefined();
  for(const h of [0,-32,581])expect(aggregateTravelClimate({elevation:h}).elevation).toBe(h);
 });
});
