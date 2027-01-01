import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {altitudeCorrectedUvi,dayEffectiveUvMax,knownOriginalUvi,mapHours,type Day,type Hour,type Weather} from '../../src/weather';
import {utciFromOutdoorState,vaporPressureKpa} from '../../src/utci';

const repoUrl=new URL('../../',import.meta.url);
const mapping=readFileSync(new URL('src/weather-src/20-mapping-day-character.tsfrag',repoUrl),'utf8');
const companion=readFileSync(new URL('src/weather-src/10-observations-specialized.tsfrag',repoUrl),'utf8');
const mirror=readFileSync(new URL('src/weather.ts',repoUrl),'utf8');

function fixture(uv:(number|null)[]):Weather {
 const times=['2026-06-21T22:00','2026-06-21T23:00','2026-06-22T00:00'];
 const all=(value:number)=>times.map(()=>value);
 return {
  latitude:50.98,longitude:7.05,elevation:50,timezone:'Europe/Berlin',utc_offset_seconds:7200,
  current:{},
  hourly:{
   time:times,is_day:all(0),weather_code:all(1),temperature_2m:all(17),
   dew_point_2m:all(10),cloud_cover:all(15),relative_humidity_2m:all(70),
   wind_speed_10m:all(10),wind_gusts_10m:all(14),apparent_temperature:all(16),
   wind_direction_10m:all(180),precipitation:all(0),rain:all(0),showers:all(0),
   snowfall:all(0),precipitation_probability:all(0),uv_index:uv
  },
  daily:{}
 } as Weather;
}

describe('MID Audit 1.4 · original UVI end-of-hour and NoData (QA-only)',()=>{
 it('accepts original finite zero as true zero and positive extremes without arbitrary clipping',()=>{
  expect(knownOriginalUvi(0)).toBe(0);
  expect(knownOriginalUvi(1.2)).toBe(1.2);
  expect(knownOriginalUvi(19)).toBe(19);
  expect(altitudeCorrectedUvi(knownOriginalUvi(2.4),50)).toBe(2.4);
 });
 it('rejects absent, nonsensical and coerced provider observations',()=>{
  for(const value of [null,undefined,NaN,Infinity,-Infinity,-999,-0.1,'0','3.1',{},true]){
   expect(knownOriginalUvi(value)).toBeNaN();
  }
 });
 it('retains a positive preceding-hour mean even when the end stamp is after sunset',()=>{
  const hours=mapHours(fixture([0.8,0,1.3]));
  expect(hours).toHaveLength(3);
  expect(hours[0].isDay).toBe(false);
  // Sonnenstandskorrektur: kleiner, aber nicht durch isDay auf 0 gesetzt.
  expect(hours.map(hour=>hour.thermalUv)).toEqual([0.8,0,1.3]);
  expect(hours.map(hour=>hour.uvIndex)).toEqual([0.2,0,0.3]);
 });
 it('keeps unknown hourly UVI unknown and uses the provider apparent fallback, not invented UTCI UV=0',()=>{
  const hours=mapHours(fixture([null,0,1.3]));
  expect(hours[0].uvIndex).toBeNaN();
  expect(hours[0].apparentKind).toBe('provider-fallback');
  expect(hours[0].apparent).toBe(16);
  expect(hours[1].uvIndex).toBe(0);
 });
 it('never synthesizes a zero maximum from missing hourly and daily observations',()=>{
  const day={uvMax:NaN} as Day;
  expect(dayEffectiveUvMax(day,[])).toBeNaN();
  expect(dayEffectiveUvMax({...day,uvMax:-999},[])).toBeNaN();
  expect(dayEffectiveUvMax({...day,uvMax:0},[])).toBe(0);
  expect(dayEffectiveUvMax(day,[{uvIndex:NaN},{uvIndex:0},{uvIndex:8}] as Hour[])).toBe(8);
  expect(dayEffectiveUvMax(day,[{uvIndex:-999}] as Hour[])).toBeNaN();
 });
 it('keeps canonical source and both checked-in weather-source fragments in lockstep',()=>{
  for(const snippet of [
   "export function knownOriginalUvi(value:unknown){return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:NaN}",
   'uvIndex=knownOriginalUvi(w.hourly.uv_index?.[i])',
   'displayUv=correctedForecastUvi(uvIndex,epoch,w),thermalUv=altitudeCorrectedUvi(uvIndex,w.elevation)',
   'function hourlyUtciFromKnownState(',
   'utci=hourlyUtciFromKnownState(',
   'uvMax:forecastDayUvMax(w,date,w.daily.uv_index_max?.[i])'
  ]){expect(mapping).toContain(snippet);expect(mirror).toContain(snippet);}
  expect(mapping).not.toContain('displayUv=Number.isFinite(uvIndex)&&isDay?');
  expect(mapping).not.toContain('uvMax:altitudeCorrectedUvi(n(w.daily.uv_index_max[i],0)');
  const helper="return vals.length?Math.max(...vals):(Number.isFinite(day.uvMax)&&day.uvMax>=0?Number(day.uvMax):NaN)";
  expect(companion).toContain(helper);expect(mirror).toContain(helper);
 });
});


// Exercise the public provider-to-Hour boundary. Later consumer guards cannot
// distinguish a real zero from a default already created by this mapper.
const invalidHourlyNumbers:unknown[]=[undefined,null,NaN,Infinity,-Infinity,'',' ','0','3.1',false,true,{},[]];
function rawHour(field:string,value:unknown,uv:number|null=2){
 const weather=fixture([uv,2,2]);
 weather.hourly[field]=[value,...(weather.hourly[field]?.slice(1)??[value,value])];
 return mapHours(weather)[0];
}
function expectProviderFallback(hour:Hour){expect(hour.apparent).toBe(16);expect(hour.apparentKind).toBe('provider-fallback')}
function expectDerivedUtci(hour:Hour){expect(hour.apparentKind).toBe('utci');expect(Number.isFinite(hour.apparent)).toBe(true)}

describe('MID #1045 · original hourly thermal fields retain Missing and real zeros',()=>{
 it('rejects coercible and missing temperature without creating a synthetic zero-temperature hour',()=>{
  for(const value of invalidHourlyNumbers){
   const weather=fixture([2,2,2]);weather.hourly.temperature_2m[0]=value;
   const hours=mapHours(weather);
   expect(hours,`temperature=${String(value)}`).toHaveLength(2);
   expect(hours.some(hour=>hour.sourceTime===weather.hourly.time[0])).toBe(false);
   expect(hours.map(hour=>hour.temperature)).toEqual([17,17]);
  }
 });
 it('preserves independent dew-point Missing without blocking a complete UTCI state',()=>{
  for(const value of invalidHourlyNumbers){
   const hour=rawHour('dew_point_2m',value);
   expect(hour.dewPoint,`dew point=${String(value)}`).toBeNaN();
   expect(hour.temperature).toBe(17);expect(hour.humidity).toBe(70);
   expectDerivedUtci(hour);
  }
 });
 it('retains real numeric zero temperature and dew point',()=>{
  for(const [field,key] of [['temperature_2m','temperature'],['dew_point_2m','dewPoint']] as const){
   const hour=rawHour(field,0);expect(hour[key]).toBe(0);expectDerivedUtci(hour);
  }
 });
 it('requires an actual numeric provider fallback and clears its kind when no fallback exists',()=>{
  for(const value of invalidHourlyNumbers){
   const hour=rawHour('apparent_temperature',value,null);
   expect(hour.apparent,`provider apparent=${String(value)}`).toBeNaN();
   expect(hour.apparentKind).toBeUndefined();
  }
 });
 it.each([0,-15,28])('retains the original provider apparent value %s when UTCI is unavailable',value=>{
  const hour=rawHour('apparent_temperature',value,null);
  expect(hour.apparent).toBe(value);expect(hour.apparentKind).toBe('provider-fallback');
 });
 const percentages=[
  ['relative_humidity_2m','humidity',true],['cloud_cover','cloud',true],
  ['cloud_cover_low','lowCloud',false],['cloud_cover_mid','midCloud',false],['cloud_cover_high','highCloud',false]
 ] as const;
 it.each(percentages)('rejects invalid raw %s without filling a percent value',(field,key,required)=>{
  for(const value of [...invalidHourlyNumbers,-.01,100.01]){
   const hour=rawHour(field,value);
   expect(hour[key],`${field}=${String(value)}`).toBeNaN();
   expect(hour.temperature).toBe(17);expect(hour.wind).toBe(10);expect(hour.gust).toBe(14);
   if(required)expectProviderFallback(hour);else expectDerivedUtci(hour);
  }
 });
 it.each(percentages)('preserves inclusive real zero and 100 percent for %s',(field,key)=>{
  for(const value of [0,100]){const hour=rawHour(field,value);expect(hour[key]).toBe(value);expectDerivedUtci(hour)}
 });
 it.each([['wind_speed_10m','wind',true],['wind_gusts_10m','gust',false]] as const)('rejects invalid raw %s independently of its known companion',(field,key,required)=>{
  for(const value of [...invalidHourlyNumbers,-.01]){
   const hour=rawHour(field,value);
   expect(hour[key],`${field}=${String(value)}`).toBeNaN();
   expect(hour[required?'gust':'wind']).toBe(required?14:10);
   expect(hour.gustAdjusted).not.toBe(true);
   if(required)expectProviderFallback(hour);else expectDerivedUtci(hour);
  }
 });
 it('retains both missing wind fields without inventing calm or a gust correction',()=>{
  const weather=fixture([2,2,2]);weather.hourly.wind_speed_10m[0]=null;weather.hourly.wind_gusts_10m[0]=null;
  const hour=mapHours(weather)[0];expect(hour.wind).toBeNaN();expect(hour.gust).toBeNaN();
  expect(hour.gustAdjusted).not.toBe(true);expectProviderFallback(hour);
 });
 it('retains real calm wind when gust is absent; gust is not a UTCI prerequisite',()=>{
  const weather=fixture([2,2,2]);weather.hourly.wind_speed_10m[0]=0;weather.hourly.wind_gusts_10m[0]=null;
  const hour=mapHours(weather)[0];expect(hour.wind).toBe(0);expect(hour.gust).toBeNaN();expectDerivedUtci(hour);
 });
 it('retains a real zero gust independently when mean wind is absent',()=>{
  const weather=fixture([2,2,2]);weather.hourly.wind_speed_10m[0]=null;weather.hourly.wind_gusts_10m[0]=0;
  const hour=mapHours(weather)[0];expect(hour.wind).toBeNaN();expect(hour.gust).toBe(0);expectProviderFallback(hour);
 });
 it.each([[5,3,5,true],[12,20,20,false],[0,0,0,false]] as const)('retains the existing same-time correction for known wind %s and gust %s',(wind,gust,expectedGust,adjusted)=>{
  const weather=fixture([2,2,2]);weather.hourly.wind_speed_10m[0]=wind;weather.hourly.wind_gusts_10m[0]=gust;
  const hour=mapHours(weather)[0];expect(hour.wind).toBe(wind);expect(hour.gust).toBe(expectedGust);expect(hour.gustAdjusted).toBe(adjusted);
  expectDerivedUtci(hour);
 });
});

describe('MID #1045 · UTCI admission does not truncate original hourly weather',()=>{
 it.each([['temperature_2m','temperature',55],['wind_speed_10m','wind',34]] as const)('retains original %s (%s)=%s while withholding an out-of-domain UTCI',(field,key,value)=>{
  const hour=rawHour(field,value);expect(hour[key]).toBe(value);expectProviderFallback(hour);
 });
 it.each([-50,50])('admits the inclusive UTCI air-temperature boundary %s with admissible humidity',temperature=>{
  const weather=fixture([2,2,2]);weather.hourly.temperature_2m[0]=temperature;weather.hourly.relative_humidity_2m[0]=1;
  const hour=mapHours(weather)[0];expect(hour.temperature).toBe(temperature);expectDerivedUtci(hour);
 });
 it('admits an actual 17 m/s wind but does not clip a higher original speed into the UTCI domain',()=>{
  const limitKnots=17*3600/1852,atLimit=rawHour('wind_speed_10m',limitKnots),above=rawHour('wind_speed_10m',limitKnots+.001);
  expect(atLimit.wind).toBe(limitKnots);expectDerivedUtci(atLimit);
  expect(above.wind).toBe(limitKnots+.001);expectProviderFallback(above);
 });
 it('gates 5 kPa vapor pressure without clipping or replacing the original humidity',()=>{
  const temperature=40,rhAtLimit=500/vaporPressureKpa(temperature,100);
  for(const [humidity,admitted] of [[rhAtLimit-.000001,true],[rhAtLimit+.000001,false]] as const){
   const weather=fixture([2,2,2]);weather.hourly.temperature_2m[0]=temperature;weather.hourly.relative_humidity_2m[0]=humidity;
   const hour=mapHours(weather)[0];expect(hour.temperature).toBe(temperature);expect(hour.humidity).toBe(humidity);
   if(admitted){expect(vaporPressureKpa(temperature,humidity)).toBeLessThan(5);expectDerivedUtci(hour)}
   else{expect(vaporPressureKpa(temperature,humidity)).toBeGreaterThan(5);expectProviderFallback(hour)}
  }
 });
 it('does not replace missing, coercible or unsupported elevation with sea level',()=>{
  for(const elevation of [...invalidHourlyNumbers,-500.01,9000.01]){
   const weather=fixture([2,2,2]);weather.elevation=elevation as number;
   expectProviderFallback(mapHours(weather)[0]);
  }
 });
 it.each([-500,0,9000])('retains actual supported elevation %s',elevation=>{
  const weather=fixture([2,2,2]);weather.elevation=elevation;
  const hour=mapHours(weather)[0];expect(hour.elevation).toBe(elevation);expectDerivedUtci(hour);
 });
 it.each([false,true])('keeps the existing radiation-proxy result inside its MRT domain (day=%s)',isDay=>{
  const weather=fixture([19,19,19]);weather.elevation=9000;
  weather.hourly.time=isDay?['2026-06-21T12:00','2026-06-21T13:00','2026-06-21T14:00']:['2026-06-21T22:00','2026-06-21T23:00','2026-06-22T00:00'];
  weather.hourly.is_day=[isDay?1:0,isDay?1:0,isDay?1:0];weather.hourly.cloud_cover[0]=0;
  const hour=mapHours(weather)[0];expect(hour.isDay).toBe(isDay);expectDerivedUtci(hour);
  const result=utciFromOutdoorState({temperatureC:hour.temperature,windKnots:hour.wind,humidityPercent:hour.humidity,cloudPercent:hour.cloud,uvIndex:hour.thermalUv!,isDay:hour.isDay,elevationM:hour.elevation});
  expect(result).not.toBeNull();expect(result!.tmrt-hour.temperature).toBeGreaterThanOrEqual(-30);expect(result!.tmrt-hour.temperature).toBeLessThanOrEqual(70);
  expect(hour.apparent).toBeCloseTo(result!.utci,10);
 });
});
