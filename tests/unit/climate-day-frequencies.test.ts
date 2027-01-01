import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {climateDayFrequenciesValid,selectClimateDayFrequencies} from '../../src/climateDayFrequencies';
import {aggregateTravelClimate} from '../../src/travelPlanner';

/** 30 reference years in which overcast south-westerly and clear north-easterly days alternate. */
function payload(drop=0){
 const time:string[]=[],cloud:(number|null)[]=[],direction:(number|null)[]=[],wind:number[]=[],gust:number[]=[];
 for(let day=Date.UTC(1991,0,1);day<=Date.UTC(2020,11,31);day+=86_400_000){
  const date=new Date(day),grey=(Math.round(day/86_400_000)+date.getUTCFullYear())%2===0,missing=drop>0&&date.getUTCFullYear()<1991+drop;
  time.push(date.toISOString().slice(0,10));cloud.push(missing?null:grey?100:0);direction.push(missing?null:grey?225:45);wind.push(grey?12:4);gust.push(grey?32:12);
 }
 const fill=(value:number)=>time.map(()=>value);
 return{latitude:50.7,longitude:7.1,timezone:'Europe/Berlin',utc_offset_seconds:3600,daily_units:{time:'iso8601',wind_speed_10m_mean:'kn',wind_direction_10m_dominant:'°'},daily:{time,weather_code:fill(3),temperature_2m_max:fill(10),temperature_2m_min:fill(5),precipitation_sum:fill(1),sunshine_duration:fill(3600),daylight_duration:fill(36000),wind_speed_10m_max:fill(15),wind_speed_10m_mean:wind,wind_direction_10m_dominant:direction,wind_gusts_10m_max:gust,cloud_cover_mean:cloud,snowfall_sum:fill(0)}};
}
describe('climate shares count real days instead of averaged calendar days',()=>{
 const data=aggregateTravelClimate(payload() as never);
 it('shows half clear and half overcast although every calendar-day mean is cloudy',()=>{
  expect(Object.values(data.days).every(day=>day.cloudMean>40&&day.cloudMean<60)).toBe(true);
  const january=selectClimateDayFrequencies(data.dayFrequencies,[1]);
  expect(january.cloud.total).toBe(930);
  expect(january.cloud.counts[0]/930).toBeCloseTo(.5,1);expect(january.cloud.counts[4]/930).toBeCloseTo(.5,1);expect(january.cloud.counts[2]).toBe(0);
 });
 it('keeps both real wind directions with their own speed classes',()=>{
  const {wind,gust}=selectClimateDayFrequencies(data.dayFrequencies,[1]);
  expect(wind.sectors[1][0]).toBeGreaterThan(400);expect(wind.sectors[5][2]).toBeGreaterThan(400);
  expect(wind.sectors.flat().reduce((a,b)=>a+b,0)).toBe(930);expect(gust.sectors[5][3]).toBeGreaterThan(400);
 });
 it('counts leap days once and combines selected months',()=>{
  expect(selectClimateDayFrequencies(data.dayFrequencies,[2]).cloud.expected).toBe(848);
  expect(selectClimateDayFrequencies(data.dayFrequencies,[12,1,2]).cloud.total).toBe(930+930+848);
 });
 it('makes no statement below 80 % coverage and never counts missing as clear',()=>{
  const sparse=selectClimateDayFrequencies(aggregateTravelClimate(payload(7) as never).dayFrequencies,[1]);
  expect(sparse.cloud.complete).toBe(false);expect(sparse.cloud.total).toBe(713);
  expect(selectClimateDayFrequencies(undefined,[1]).cloud).toMatchObject({complete:false,total:0});
 });
 it('validates cached frequencies',()=>{
  expect(climateDayFrequenciesValid(JSON.parse(JSON.stringify(data.dayFrequencies)))).toBe(true);
  expect(climateDayFrequenciesValid(undefined)).toBe(false);expect(climateDayFrequenciesValid({...data.dayFrequencies,1:{cloud:[1],wind:[],gust:[]}})).toBe(false);
 });
});
it('the panel uses day frequencies',()=>{const panel=readFileSync('src/ClimatePanel.tsx','utf8');expect(panel).toContain('selectClimateDayFrequencies(');expect(panel).not.toContain('cloudCoverClassIndex(day.cloudMean)')});
