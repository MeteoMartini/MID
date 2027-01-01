import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import fixture from './fixtures/mountain-forecast-v1.json';

const H=3600000,calls:{mode:string;params:Record<string,unknown>}[]=[];let answer:(params:any)=>unknown;
vi.mock('../../src/workerClient',()=>({fetchWorkerJson:async(mode:string,params:Record<string,unknown>)=>{if(mode!=='mountain-forecast')throw new Error('nicht Teil der Probe');calls.push({mode,params});return answer(params)}}));
vi.mock('../../src/openMeteoGuard',()=>({guardedOpenMeteoJson:async()=>{throw new Error('offline')},guardedOpenMeteoFetch:async(url:string)=>{
 const query=new URL(url).searchParams;if(query.get('models')!=='best_match'||!query.get('past_hours'))throw new Error('offline');
 const list=(key:string)=>query.get(key)!.split(',').map(Number),start=Math.floor(fixture.now/H)*H-72*H,count=240;
 const values:Record<string,number>={temperature_2m:-4,wind_speed_10m:5,wind_gusts_10m:12,wind_direction_10m:90,precipitation:0,rain:0,showers:0,snowfall:0,weather_code:1,cloud_cover:10,cloud_cover_low:0,sunshine_duration:0,is_day:1,snow_depth:1};
 const units:Record<string,string>={temperature_2m:'°C',wind_speed_10m:'kn',wind_gusts_10m:'kn',wind_direction_10m:'°',precipitation:'mm',rain:'mm',showers:'mm',snowfall:'cm',weather_code:'wmo code',cloud_cover:'%',cloud_cover_low:'%',sunshine_duration:'s',snow_depth:'m'};
 return new Response(JSON.stringify(list('latitude').map((latitude,index)=>({latitude,longitude:list('longitude')[index],elevation:list('elevation')[index],timezone:'Europe/Vienna',utc_offset_seconds:3600,hourly_units:units,current_units:units,current:{},
  hourly:{time:Array.from({length:count},(_,i)=>new Date(start+i*H+H).toISOString().slice(0,16)),...Object.fromEntries(Object.entries(values).map(([key,value])=>[key,Array(count).fill(value)]))}}))));
}}));
import {defaultMountainConfig,mountainDayAccumulation,mountainSportsForecast,mountainTimeEpoch,type MountainConfig,type MountainForecastUpdate} from '../../src/mountainSports';
import {mountainForecastProductApplies,mountainWeatherFromProduct} from '../../src/mountainForecastProduct';

const point={latitude:46.925689,longitude:10.929659,elevation:3340},place=(params:{lat:number;lon:number;elevation:number})=>({...fixture.product,point:{lat:params.lat,lon:params.lon,elevation:params.elevation}});
const location=(country_code:string)=>({name:'Testort',latitude:46.9667,longitude:11.01,elevation:1368,country_code}) as never;
const profile=(country:string,shift=0):MountainConfig=>({...defaultMountainConfig(location(country)),enabled:true,season:'winter',valleyElevation:1368+shift,summitElevation:3340,valleyLatitude:46.9667,valleyLongitude:11.01,summitLatitude:point.latitude,summitLongitude:point.longitude});
async function load(country:string,shift=0){
 const updates:MountainForecastUpdate[]=[],first=await mountainSportsForecast(location(country),profile(country,shift),undefined,update=>updates.push(update));
 const last=()=>updates.findLast(update=>update.type==='enrichment'&&update.enrichment==='regional-forecast'&&update.status!=='loading') as Extract<MountainForecastUpdate,{type:'enrichment'}>|undefined;
 await vi.waitFor(()=>expect(last()).toBeTruthy());return{first,update:last()!};
}
beforeEach(()=>{vi.useFakeTimers({now:fixture.now,toFake:['Date']});calls.length=0;answer=place});
afterEach(()=>vi.useRealTimers());

describe('gemeinsames Bergwetter-Produkt in der Höhenprognose',()=>{
 it('shows the same new snow, wind and precipitation as every other consumer of the product',async()=>{
  const {first,update}=await load('AT');expect(update.status).toBe('ready');
  const summit=update.forecast!.levels.at(-1)!,epochs=summit.weather.hourly.time.map(time=>mountainTimeEpoch(summit.weather,time)),index=epochs.indexOf(fixture.expected.hour.epoch),value=(key:string)=>summit.weather.hourly[key][index];
  for(const day of fixture.expected.snowDays)expect(mountainDayAccumulation(summit.weather,day.date,fixture.now).snow).toBeCloseTo(day.cm,6);
  expect(summit.newSnow24Cm).toBeCloseTo(fixture.expected.snowNext24,6);expect(summit.newSnow48Cm).toBeCloseTo(fixture.expected.snowNext48,6);
  expect([value('wind_speed_10m'),value('wind_gusts_10m'),value('wind_direction_10m'),value('precipitation'),value('snowfall'),value('weather_code')]).toEqual([fixture.expected.hour.wind,fixture.expected.hour.gust,fixture.expected.hour.direction,fixture.expected.hour.precipitation,fixture.expected.hour.snowfall,fixture.expected.hour.code]);
  expect(summit.regionalContribution?.label).toBe('MID-Fusion');expect(value('temperature_2m')).toBe(-4);
  expect(first.levels.at(-1)!.newSnow24Cm).toBe(0);expect(calls.map(call=>call.params.elevation)).toEqual([1368,3340]);expect(calls[0].params.country).toBe('AT');
 });
 it('keeps the complete basic forecast when one height level is missing',async()=>{
  answer=params=>params.elevation===3340?{schema:'mid.mountain-forecast.v1',status:'unavailable'}:place(params);
  expect((await load('AT',20)).update).toEqual({type:'enrichment',enrichment:'regional-forecast',status:'unavailable'});
 });
 it('leaves countries with an own regional model unchanged',async()=>{await load('IT');expect(calls).toHaveLength(0)});
 it('covers only complete profiles inside the short-range domain',()=>{
  expect(mountainForecastProductApplies([point])).toBe(true);expect(mountainForecastProductApplies([point,{latitude:61,longitude:10}])).toBe(false);expect(mountainForecastProductApplies([])).toBe(false);
 });
 it('rejects stale, foreign, degraded and differently measured answers and never turns missing into zero',()=>{
  const good=fixture.product as Record<string,any>,parse=(change:Record<string,unknown>)=>mountainWeatherFromProduct({...good,...change},point,fixture.now);
  expect(parse({})).not.toBeNull();
  for(const change of [{schema:'mid.mountain-forecast.v2'},{status:'degraded'},{validUntil:new Date(fixture.now).toISOString()},{generatedAt:new Date(fixture.now+H).toISOString()},{point:{...good.point,elevation:2970}},{point:{...good.point,lat:46.93}},{units:{...good.units,gust:'km/h'}},{hours:[good.hours[1],good.hours[0]]},{hours:[]}])expect(parse(change),JSON.stringify(change).slice(0,60)).toBeNull();
  const hours=good.hours.map((hour:object,index:number)=>index===20?{...hour,snowfall:null}:index===21?{...hour,complete:false}:hour),weather=parse({hours})!;
  expect(weather.hourly.snowfall[20]).toBeNull();expect(weather.hourly.wind_gusts_10m[21]).toBeNull();
 });
});
