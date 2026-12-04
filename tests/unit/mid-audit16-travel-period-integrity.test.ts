import {describe,expect,it} from 'vitest';
import {travelFieldStats,travelStrictBlend} from '../../src/travelPeriodIntegrity';
import {mediumDay} from '../../src/travelForecastFusion';
import type {Day,EnsembleDay} from '../../src/weather';
import {assertTravelHistoricalPayload,aggregateTravelClimate,snowDepthReference,snowDepthEvidenceValid,travelReferenceCoverageValid,travelReferenceCoverageText,summarizeTravelPeriod,travelSummaryComplete,travelSummaryCoverageValid,travelClimateForDate,travelNarrative,bestTravelWindows,type TravelClimateDay,type TravelDatePoint,type TravelClimateDataset} from '../../src/travelPlanner';
const base:TravelClimateDay={key:'01-01',maxMean:20,minMean:10,meanMean:15,maxP25:15,maxP75:25,minP25:8,minP75:12,precipitationMean:2,wetProbability:80,sunshineMeanHours:6,daylightMeanHours:10,windMaxMean:8,snowfallMean:0,cloudMean:40,weatherCode:3,years:30};
const point=(day:number,overrides:Partial<TravelClimateDay>={}):TravelDatePoint=>({...base,...overrides,date:'2027-01-'+String(day).padStart(2,'0')});
describe('Audit 1.6 travel interval integrity',()=>{
 for(const n of [2,14,42]){
  it('rejects missing without discarding unrelated fields, '+n+' days',()=>{
   const p=Array.from({length:n},(_,i)=>point(i+1));
   for(const value of [null,undefined,NaN,'0',false,Infinity,-1]){
    const rows=p.map(x=>({...x}));rows[0].precipitationMean=value as number;
    const summary=summarizeTravelPeriod(rows);
    expect(summary.coverage?.precipitationTotal).toEqual({valid:n-1,total:n});
    expect(summary.precipitationTotal).toBeNaN();expect(summary.avgMax).toBe(20);
   }
  });
 }
 it('does not convert cached JSON null or a missing baseline into zero',()=>{
  const rows=JSON.parse(JSON.stringify([point(1,{precipitationMean:NaN}),point(2,{precipitationMean:0})]));
  expect(summarizeTravelPeriod(rows).precipitationTotal).toBeNaN();
  expect(travelStrictBlend(null as unknown as number,10,.5)).toBeNaN();
  expect(travelStrictBlend(0,10,.5)).toBe(5);
 });
 it('retains real dry zeros, negative temperatures and extremes',()=>{
  const rows=[point(1,{precipitationMean:2000,maxMean:-40}),point(2,{precipitationMean:0,maxMean:0})];
  expect(summarizeTravelPeriod(rows).precipitationTotal).toBe(2000);
  expect(summarizeTravelPeriod(rows).avgMax).toBe(-20);
  expect(travelFieldStats([{rain:0},{rain:0}],'rain','nonnegative').sum).toBe(0);
 });
 it('omits unsupported narrative and invalid probability, preserves unaffected fields',()=>{
  const summary=summarizeTravelPeriod([point(1,{wetProbability:101,precipitationMean:NaN}),point(2,{wetProbability:0,precipitationMean:0})]);
  expect(summary.wetDaysExpected).toBeNaN();
  expect(travelNarrative(summary,'dry',false)).not.toMatch(/trocken|NaN/);
  expect(travelNarrative(summary,'dry',false)).toContain('Niederschlag');
 });
 it('does not rank an unassessable preference or active constraint',()=>{
  const dataset:TravelClimateDataset={createdAt:0,latitude:0,longitude:0,timezone:'UTC',source:'fixture',referencePeriod:'1991–2020',snowDepthIncluded:false,days:{'01-01':{...base,key:'01-01',precipitationMean:NaN},'01-02':{...base,key:'01-02',wetProbability:NaN}}};
  expect(bestTravelWindows(dataset,'2027-01-01','2027-01-02',2,'dry')).toEqual([]);
  expect(bestTravelWindows(dataset,'2027-01-01','2027-01-02',2,'warm',{maxWetDays:2})).toEqual([]);
 });
 it('rounds expected wet days only in presentation and retains the continuous expectation',()=>{
  const summary=summarizeTravelPeriod([point(1,{wetProbability:30}),point(2,{wetProbability:30})]);
  expect(summary.wetDaysExpected).toBeCloseTo(.6);
  expect(travelNarrative(summary,'dry',false)).toContain('rund 1 Niederschlagstage');
  const absent=summarizeTravelPeriod([point(1,{wetProbability:NaN}),point(2,{wetProbability:0})]);
  expect(travelNarrative(absent,'dry',false)).not.toMatch(/rund (?:NaN|0) Niederschlagstage/);
 });
 it('ranks real zero snow and excludes incomplete snow evidence instead of fabricating a score',()=>{
  const dataset:TravelClimateDataset={createdAt:0,latitude:0,longitude:0,timezone:'UTC',source:'fixture',referencePeriod:'1991–2020',snowDepthIncluded:true,days:{
   '01-01':{...base,key:'01-01',snowDepthMean:0,snowCoverProbability:0,snowfallMean:2000},
   '01-02':{...base,key:'01-02',snowDepthMean:0,snowCoverProbability:0,snowfallMean:2000},
   '01-03':{...base,key:'01-03',snowDepthMean:40,snowCoverProbability:100},
   '01-04':{...base,key:'01-04',snowDepthMean:40,snowCoverProbability:100}
  }};
  const results=bestTravelWindows(dataset,'2027-01-01','2027-01-04',2,'snow',{},3);
  expect(results[0]?.start).toBe('2027-01-03');
  expect(results.find(x=>x.start==='2027-01-01')?.score).toBe(0);
  dataset.days['01-03'].snowCoverProbability=NaN;
  expect(bestTravelWindows(dataset,'2027-01-03','2027-01-04',2,'snow')).toEqual([]);
  expect(travelNarrative(summarizeTravelPeriod([point(1,{snowfallMean:NaN}),point(2)]),'snow',true)).not.toMatch(/NaN|zusätzlich rund 0 cm Schnee/);
 });
 it('retains the >=1 mm climate event when operational probability thresholds differ',()=>{
  const climate={...base,wetProbability:50,precipitationMean:2};
  for(const pop of [0,12.5,75,100]){
   const ensemble={precipitationMean:8,precipitationProbability:pop,precipitationProbabilitySignificant:12.5} as EnsembleDay;
   const best={precipitation:7,probability:100,code:61} as Day;
   const result=mediumDay(climate,ensemble,best,0).day;
   expect(result.wetProbability).toBe(50);
   expect(result.precipitationMean).toBeCloseTo(7.64);
   expect(mediumDay(climate,undefined,best,0).day.wetProbability).toBe(50);
  }
  expect(climate.wetProbability).toBe(50);
  expect(mediumDay({...climate,wetProbability:0},undefined,{probability:100,code:61} as Day,0).day.wetProbability).toBe(0);
  expect(mediumDay({...climate,wetProbability:NaN},undefined,{probability:100,code:61} as Day,0).day.wetProbability).toBeNaN();
 });
 it('keeps climate expected counts distinct from probability of any event and marks stored evidence',()=>{
  const summary=summarizeTravelPeriod([point(1,{wetProbability:50}),point(2,{wetProbability:50})]);
  expect(summary.wetDaysExpected).toBe(1);
  expect(summary.wetDayBasis).toBe('climatology-ge1mm');
  const narrative=travelNarrative(summary,'dry',false,'Modellprognose + Klima');
  expect(narrative).toContain('Klimatologisch werden im Mittel rund 1 Niederschlagstage');
  expect(narrative).not.toContain('überwiegend trocken');
  const restored=JSON.parse(JSON.stringify(summary));
  expect(restored.wetDayBasis).toBe('climatology-ge1mm');
 });
 it('empty and overflowing aggregates are not physical zero',()=>{
  expect(summarizeTravelPeriod([]).precipitationTotal).toBeNaN();
  expect(travelFieldStats([{t:Number.MAX_VALUE},{t:Number.MAX_VALUE}],'t').sum).toBeNaN();
 });
 it('requires complete overview evidence including optional snow when selected',()=>{
  const full=summarizeTravelPeriod([point(1),point(2)]);
  expect(travelSummaryComplete(full)).toBe(true);
  expect(travelSummaryComplete(full,true)).toBe(false);
  expect(travelSummaryComplete({...full,coverage:undefined})).toBe(false);
  const partial=summarizeTravelPeriod([point(1),point(2,{precipitationMean:NaN})]);
  expect(travelSummaryComplete(partial)).toBe(false);
  expect(travelSummaryComplete({...full,coverage:{}})).toBe(false);
 });
 it('keeps a leap-day field missing when either interpolation endpoint is missing',()=>{
  for(const missing of ['02-28','03-01']){
   const days={'02-28':{...base,key:'02-28'},'03-01':{...base,key:'03-01'}};
   days[missing as keyof typeof days].precipitationMean=NaN;
   const dataset:TravelClimateDataset={createdAt:0,latitude:0,longitude:0,timezone:'UTC',source:'fixture',referencePeriod:'1991–2020',snowDepthIncluded:false,days};
   const leap=travelClimateForDate(dataset,'2028-02-29')!;
   expect(leap.precipitationMean).toBeNaN();
   expect(leap.maxMean).toBe(20);
   expect(summarizeTravelPeriod([leap]).coverage?.precipitationTotal.valid).toBe(0);
  }
 });

 it('rejects empty or malformed saved coverage but admits honestly partial evidence',()=>{
  const full=summarizeTravelPeriod([point(1),point(2)]);
  expect(travelSummaryCoverageValid(full)).toBe(true);
  const partial=summarizeTravelPeriod([point(1),point(2,{precipitationMean:NaN})]);
  expect(travelSummaryCoverageValid(partial)).toBe(true);
  expect(travelSummaryComplete(partial)).toBe(false);
  for(const coverage of [{},{...full.coverage,avgMax:{valid:3,total:2}},{...full.coverage,avgMax:{valid:-1,total:2}},{...full.coverage,avgMax:{valid:1.5,total:2}},{...full.coverage,avgMax:{valid:2,total:3}},{...full.coverage,avgMax:null}]){
   expect(travelSummaryCoverageValid({...full,coverage} as typeof full)).toBe(false);
  }
  expect(travelSummaryCoverageValid({...full,days:1.5})).toBe(false);
  expect(travelSummaryCoverageValid({...full,wetDayBasis:undefined})).toBe(false);
  expect(travelSummaryCoverageValid(full,true)).toBe(true);
 });

 it('rejects absent and non-object cached summaries without throwing',()=>{
  for(const value of [null,undefined,false,true,0,1,NaN,'', 'cached',[],[{}]]){
   const summary=value as unknown as ReturnType<typeof summarizeTravelPeriod>;
   expect(travelSummaryCoverageValid(summary)).toBe(false);
   expect(travelSummaryComplete(summary)).toBe(false);
   expect(travelSummaryCoverageValid(summary,true)).toBe(false);
  }
 });

 it('marks overflowing complete aggregates incomplete while preserving ordinary partial n/N',()=>{
  for(const [input,outputs] of [
   ['precipitationMean',['precipitationTotal']],
   ['sunshineMeanHours',['sunshinePerDay','sunshineTotal']],
   ['maxMean',['avgMax']],
   ['snowfallMean',['snowfallTotal']],
   ['snowDepthMean',['snowDepthMean']]
  ] as const){
   const summary=summarizeTravelPeriod([point(1,{[input]:Number.MAX_VALUE}),point(2,{[input]:Number.MAX_VALUE})]);
   for(const field of outputs){
    expect(summary.coverage?.[field]).toEqual({valid:0,total:2});
    expect(Number.isFinite(summary[field as keyof typeof summary])).toBe(false);
   }
   expect(travelSummaryComplete(summary,true)).toBe(false);
   expect(Object.values(summary.coverage??{}).some(row=>row.valid<row.total)).toBe(true);
  }
  const partial=summarizeTravelPeriod([point(1,{precipitationMean:NaN}),point(2,{precipitationMean:2})]);
  expect(partial.coverage?.precipitationTotal).toEqual({valid:1,total:2});
 });

});

describe('Audit 1.6 historical daily reference admission',()=>{
 const fixture=(n:number,monthDay='07-01')=>{
  const time=Array.from({length:30},(_,i)=>`${1991+i}-${monthDay}`);
  const daily={time,temperature_2m_max:time.map(()=>20),temperature_2m_min:time.map(()=>10),precipitation_sum:time.map((_,i)=>i<n?(i%2?2:0):null),cloud_cover_mean:time.map(()=>50),sunshine_duration:time.map(()=>21600),daylight_duration:time.map(()=>43200),wind_speed_10m_max:time.map(()=>8),snowfall_sum:time.map(()=>0),weather_code:time.map(()=>3)};
  return daily;
 };
 const windUnits={time:'iso8601',wind_speed_10m_mean:'kn',wind_direction_10m_dominant:'°'};
 it('distinguishes numerically cancelling directions from genuine north and retains field coverage',()=>{
  const daily={...fixture(30),wind_speed_10m_mean:Array(30).fill(5)};
  for(const [a,b] of [[0,180],[90,270]]){
   const d=aggregateTravelClimate({daily_units:windUnits,daily:{...daily,wind_direction_10m_dominant:daily.time.map((_,i)=>i<15?a:b)}}).days['07-01'];
   expect(d.referenceCoverage?.valid.windDirection).toBe(30);
   expect(d.windDirection).toBeNaN();expect(d.maxMean).toBe(20);
  }
  for(const [a,b] of [[355,5],[0,360]]){
   const d=aggregateTravelClimate({daily_units:windUnits,daily:{...daily,wind_direction_10m_dominant:daily.time.map((_,i)=>i<15?a:b)}}).days['07-01'];
   expect(d.windDirection).toBeCloseTo(0,8);
  }
  const missing=aggregateTravelClimate({daily_units:windUnits,daily:{...daily,wind_direction_10m_dominant:daily.time.map((_,i)=>i<23?0:361)}}).days['07-01'];
  expect(missing.referenceCoverage?.valid.windDirection).toBe(23);expect(missing.windDirection).toBeNaN();
 });
 it('admits only same-day direction and positive mean-wind pairs with verified units',()=>{
  const daily={...fixture(30),wind_direction_10m_dominant:Array(30).fill(0),wind_speed_10m_mean:Array.from({length:30},(_,i)=>i<24?5:i===24?0:i===25?null:i===26?-1:i===27?'5':i===28?null:Infinity)};
  const payload={daily,daily_units:windUnits};
  const good=aggregateTravelClimate(payload).days['07-01'];
  expect(good.referenceCoverage?.valid.windDirection).toBe(24);expect(good.windDirection).toBe(0);expect(good.maxMean).toBe(20);
  const fewer=aggregateTravelClimate({...payload,daily:{...daily,wind_speed_10m_mean:daily.wind_speed_10m_mean.map((v,i)=>i===0?0:v)}}).days['07-01'];
  expect(fewer.referenceCoverage?.valid.windDirection).toBe(23);expect(fewer.windDirection).toBeNaN();
  for(const units of [undefined,{...windUnits,wind_speed_10m_mean:'km/h'},{...windUnits,wind_direction_10m_dominant:'rad'},{...windUnits,time:'unixtime'}]){
   const d=aggregateTravelClimate({...payload,daily_units:units}).days['07-01'];expect(d.referenceCoverage?.valid.windDirection).toBe(0);expect(d.windDirection).toBeNaN();expect(d.maxMean).toBe(20);
  }
  const absent=aggregateTravelClimate({...payload,daily:{...daily,wind_speed_10m_mean:[]}}).days['07-01'];expect(absent.referenceCoverage?.valid.windDirection).toBe(0);expect(absent.windDirection).toBeNaN();
  const calm=aggregateTravelClimate({...payload,daily:{...daily,wind_speed_10m_mean:Array(30).fill(0)}}).days['07-01'];expect(calm.windMean).toBe(0);expect(calm.windDirection).toBeNaN();
 });
 it('uses the same 24 independent reference years for rainfall amount and frequency',()=>{
  const d=aggregateTravelClimate({daily:fixture(24)}).days['07-01'];
  expect(d.referenceCoverage?.valid.precipitation).toBe(24);
  expect(d.referenceCoverage?.expectedYears).toBe(30);
  expect(d.precipitationMean).toBe(1);expect(d.wetProbability).toBe(50);
 });
 it('keeps independent temperature and rejects a 23-year rain field',()=>{
  const d=aggregateTravelClimate({daily:fixture(23)}).days['07-01'];
  expect(d.precipitationMean).toBeNaN();expect(d.wetProbability).toBeNaN();expect(d.maxMean).toBe(20);
 });
 it('excludes identical duplicate days, including the first copy',()=>{
  const daily=fixture(24);daily.time.push(daily.time[0]);daily.precipitation_sum.push(0);
  const d=aggregateTravelClimate({daily}).days['07-01'];
  expect(d.referenceCoverage?.duplicateYears).toBe(1);expect(d.referenceCoverage?.valid.precipitation).toBe(23);expect(d.precipitationMean).toBeNaN();
 });
 it('uses only true leap-day samples and no adjacent fallback for new data',()=>{
  const daily=fixture(30,'02-29');const d=aggregateTravelClimate({daily});
  expect(d.days['02-29'].referenceCoverage?.expectedYears).toBe(8);
  expect(d.days['02-29'].referenceCoverage?.valid.precipitation).toBe(8);
  const missing=aggregateTravelClimate({daily:fixture(30,'02-28')});
  expect(travelClimateForDate(missing,'2028-02-29')).toBeUndefined();
 });
});

describe('Audit 1.6 saved reference evidence',()=>{
 const fields=['max','min','pairedMean','precipitation','sunshine','daylight','wind','windMean','gust','windDirection','snowfall','cloud','weatherCode'];
 const row=(key:string,valid:number,expectedYears=30)=>({...base,key,referenceCoverage:{expectedYears,minimumYears:Math.ceil(expectedYears*.8),duplicateYears:0,valid:Object.fromEntries(fields.map(field=>[field,valid]))}});
 it('requires well-formed reference counts for stored evidence and separates ordinary and leap days',()=>{
  const points=[row('02-28',24),row('02-29',7,8),row('03-01',29)];
  expect(travelReferenceCoverageValid(points)).toBe(true);
  expect(travelReferenceCoverageText(points,'precipitation')).toBe('24/30 · 7/8');
  expect(travelReferenceCoverageValid([base])).toBe(false);
  expect(travelReferenceCoverageValid([])).toBe(false);
  expect(travelReferenceCoverageValid([row('02-29',24)])).toBe(false);
  expect(travelReferenceCoverageValid([row('02-30',24)])).toBe(false);
  expect(travelReferenceCoverageValid([row('03-01',31)])).toBe(false);
  expect(travelReferenceCoverageValid([row('03-01',-1)])).toBe(false);
  expect(travelReferenceCoverageValid([row('03-01',23.5)])).toBe(false);
  expect(travelReferenceCoverageValid([row('03-01',23)])).toBe(true);
  expect(travelReferenceCoverageValid([null])).toBe(false);
  expect(travelReferenceCoverageValid(JSON.parse(JSON.stringify(points)))).toBe(true);
 });
});

describe('Audit 1.7 snowfall and gust reference admission',()=>{
 const fixture=(n:number,events=0,leap=false)=>{
  const years=Array.from({length:30},(_,i)=>1991+i).filter(y=>!leap||y%4===0).slice(0,n);
  const time=years.map(y=>`${y}-${leap?'02-29':'01-01'}`);
  const snowfall_sum:(number|null)[]=years.map((_,i)=>i<events?.1:0);
  return{daily:{time,snowfall_sum,wind_gusts_10m_max:years.map((_,i)=>i===0?123:5),precipitation_sum:years.map(()=>0)},latitude:50,longitude:7};
 };
 for(const [n,events,leap] of [[23,0,false],[24,0,false],[24,6,false],[6,0,true],[7,2,true]] as const){
  it('qualifies snowfall and gust separately at '+n+' reference years; leap='+leap+', events='+events,()=>{
   const d=aggregateTravelClimate(fixture(n,events,leap)).days[leap?'02-29':'01-01'];
   expect(d.referenceCoverage?.valid.snowfall).toBe(n);
   expect(d.referenceCoverage?.valid.gust).toBe(n);
   if(n<(leap?7:24)){expect(d.snowProbability).toBeNaN();expect(d.gustRecordMax).toBeUndefined();expect(d.gustMaxMean).toBeUndefined();}
   else{expect(d.snowProbability).toBeCloseTo(events/n*100);expect(d.gustRecordMax).toBe(123);expect(d.gustMaxMean).toBeCloseTo((123+5*(n-1))/n);}
  });
 }
 it('does not count duplicate dates or JSON null as dry snowfall years',()=>{
  const a=fixture(24,6);a.daily.time.push(a.daily.time[0]);a.daily.snowfall_sum.push(.1);
  const d=aggregateTravelClimate(a).days['01-01'];
  expect(d.referenceCoverage?.valid.snowfall).toBe(23);expect(d.snowProbability).toBeNaN();
  const b=fixture(24);b.daily.snowfall_sum[0]=null;
  const z=aggregateTravelClimate(b).days['01-01'];
  expect(z.referenceCoverage?.valid.snowfall).toBe(23);expect(z.snowProbability).toBeNaN();
 });
});

describe('Audit 1.7 snow-depth fixed calendar and complete samples',()=>{
 const basis={convention:'fixed-offset-iso8601-v1' as const,timezone:'Europe/Berlin',utcOffsetSeconds:3600};
 const fixture=(n:number,leap=false)=>{
  const years=Array.from({length:30},(_,i)=>1991+i).filter(y=>!leap||y%4===0).slice(0,n);
  const time=years.flatMap(y=>Array.from({length:24},(_,h)=>String(y)+(leap?'-02-29':'-01-01')+'T'+String(h).padStart(2,'0')+':00'));
  return{timezone:basis.timezone,utc_offset_seconds:basis.utcOffsetSeconds,hourly_units:{time:'iso8601',snow_depth:'m'},hourly:{time,snow_depth:time.map(()=>0) as (number|null)[]}};
 };
 it('admits real zero, independent years, and a late daily maximum in centimetres',()=>{
  const data=fixture(24);data.hourly.snow_depth[23]=.24;
  const row=snowDepthReference(data,basis)!['01-01'];
  expect(row.years).toBe(24);expect(row.mean).toBe(1);expect(row.probability).toBeCloseTo(100/24);
  expect(snowDepthEvidenceValid(row,'01-01')).toBe(true);
  expect(snowDepthReference(fixture(23),basis)!['01-01'].mean).toBeNull();
 });
 it('rejects duplicate, missing, invalid and negative hourly samples, not the unrelated calendar bins',()=>{
  for(const value of [null,-1,Infinity,Number.MAX_VALUE,'0',false]){
   const data=fixture(24);data.hourly.snow_depth[23]=value as number;
   const row=snowDepthReference(data,basis)!['01-01'];
   expect(row.years).toBe(23);expect(row.mean).toBeNull();
  }
  const duplicate=fixture(24);duplicate.hourly.time.push(duplicate.hourly.time[0]);duplicate.hourly.snow_depth.push(0);
  expect(snowDepthReference(duplicate,basis)!['01-01'].invalidDays).toBe(1);
  const missing=fixture(24);missing.hourly.time.pop();missing.hourly.snow_depth.pop();
  expect(snowDepthReference(missing,basis)!['01-01'].years).toBe(23);
 });
 it('uses the seven-of-eight leap-day minimum and a 1 cm inclusive threshold',()=>{
  const data=fixture(7,true);data.hourly.snow_depth[0]=.01;
  const row=snowDepthReference(data,basis)!['02-29'];
  expect(row.years).toBe(7);expect(row.expectedYears).toBe(8);expect(row.probability).toBeCloseTo(100/7);
  expect(snowDepthReference(fixture(6,true),basis)!['02-29'].mean).toBeNull();
 });
 it('requires identical provider time basis, metres and calendar structure',()=>{
  const data=fixture(24);
  expect(snowDepthReference(data,undefined)).toBeNull();
  expect(snowDepthReference({...data,utc_offset_seconds:7200},basis)).toBeNull();
  expect(snowDepthReference({...data,hourly_units:{time:'iso8601',snow_depth:'cm'}},basis)).toBeNull();
  const invalid=fixture(24);invalid.hourly.time[0]='1991-02-29T00:00';
  expect(snowDepthReference(invalid,basis)).toBeNull();
  const offHour=fixture(24);offHour.hourly.time[0]='1991-01-01T00:30';
  expect(snowDepthReference(offHour,basis)).toBeNull();
 });
 it('rejects malformed or legacy snow evidence while preserving unrelated reference counts',()=>{
  const daily={time:Array.from({length:30},(_,i)=>String(1991+i)+'-01-01')};
  const day=aggregateTravelClimate({daily}).days['01-01'];
  expect(travelReferenceCoverageValid([day])).toBe(true);
  expect(travelReferenceCoverageValid([day],true)).toBe(false);
  const row=snowDepthReference(fixture(24),basis)!['01-01'];
  const snow={...day,snowDepthMean:row.mean!,snowCoverProbability:row.probability!,snowDepthEvidence:row};
  expect(travelReferenceCoverageValid([snow],true)).toBe(true);
  expect(travelReferenceCoverageValid([{...snow,snowDepthMean:1}],true)).toBe(false);
  expect(snowDepthEvidenceValid({...row,absentDays:0},'01-01')).toBe(false);
  expect(travelReferenceCoverageText([snow],'snowDepth')).toBe('24/30');
 });
});

describe('ERA5-Seamless original daily response unit and array admission',()=>{
 const required={weather_code:'wmo code',temperature_2m_max:'°C',temperature_2m_min:'°C',precipitation_sum:'mm',sunshine_duration:'s',daylight_duration:'s',wind_speed_10m_max:'kn',snowfall_sum:'cm'};
 const optional={wind_speed_10m_mean:'kn',wind_direction_10m_dominant:'°',cloud_cover_mean:'%',wind_gusts_10m_max:'kn'};
 const fixture=()=>{
  const time=Array.from({length:10958},(_,i)=>new Date(Date.UTC(1991,0,1+i)).toISOString().slice(0,10));
  const daily:Record<string,(string|number|null)[]>={time};
  for(const [field,value] of Object.entries({weather_code:3,temperature_2m_max:4,temperature_2m_min:-2,precipitation_sum:0,sunshine_duration:3600,daylight_duration:28800,wind_speed_10m_max:10,snowfall_sum:0,wind_speed_10m_mean:5,wind_direction_10m_dominant:0,cloud_cover_mean:0,wind_gusts_10m_max:123}))daily[field]=time.map(()=>value);
  return{timezone:'UTC',utc_offset_seconds:0,daily_units:{time:'iso8601',...required,...optional},daily};
 };
 it('admits verified units, preserves zero and negative temperature, and does not mutate input',()=>{
  const payload=fixture(),qualified=assertTravelHistoricalPayload(payload);
  expect(qualified.daily).toEqual(payload.daily);
  expect(qualified.daily).not.toBe(payload.daily);
  const day=aggregateTravelClimate(qualified).days['01-01'];
  expect(day.precipitationMean).toBe(0);expect(day.snowfallMean).toBe(0);expect(day.minMean).toBe(-2);
  expect(day.gustRecordMax).toBe(123);expect(day.sunshineMeanHours).toBe(1);expect(day.windDirection).toBe(0);
 });
 it('rejects wrong or absent required units, non-array or misaligned required data, and wrong time format',()=>{
  for(const field of Object.keys(required)){
   const wrong=fixture();(wrong.daily_units as Record<string,string>)[field]='invalid';expect(()=>assertTravelHistoricalPayload(wrong)).toThrow('Einheit nicht kompatibel');
   const missing=fixture();delete (missing.daily_units as Record<string,string>)[field];expect(()=>assertTravelHistoricalPayload(missing)).toThrow('Einheit nicht kompatibel');
   const truncated=fixture();truncated.daily[field].pop();expect(()=>assertTravelHistoricalPayload(truncated)).toThrow('unvollständig');
  }
  const time=fixture();time.daily_units.time='unixtime';expect(()=>assertTravelHistoricalPayload(time)).toThrow('Zeitachse');
  const malformed=fixture();(malformed.daily as Record<string,unknown>).precipitation_sum='0';expect(()=>assertTravelHistoricalPayload(malformed)).toThrow('unvollständig');
  expect(()=>assertTravelHistoricalPayload({...fixture(),daily_units:undefined})).toThrow('Zeitachse');
 });
 it('isolates malformed optional fields without inventing zeros or discarding valid mandatory data',()=>{
  const payload=fixture();
  payload.daily_units.wind_speed_10m_mean='km/h';payload.daily_units.cloud_cover_mean='fraction';payload.daily.wind_gusts_10m_max.pop();
  const qualified=assertTravelHistoricalPayload(payload),day=aggregateTravelClimate(qualified).days['01-01'];
  expect(payload.daily.wind_speed_10m_mean[0]).toBe(5);
  expect(day.precipitationMean).toBe(0);expect(day.windMaxMean).toBe(10);expect(day.windMean).toBeNaN();expect(day.windDirection).toBeNaN();expect(day.cloudMean).toBeNaN();expect(day.gustRecordMax).toBeUndefined();
  expect(day.referenceCoverage?.valid.windMean).toBe(0);expect(day.referenceCoverage?.valid.cloud).toBe(0);expect(day.referenceCoverage?.valid.gust).toBe(0);
 });
});
