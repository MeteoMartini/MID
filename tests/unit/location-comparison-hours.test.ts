import {describe,expect,it} from 'vitest';
import {comparePlace,comparisonHours,type PlaceForecast} from '../../src/locationComparison';
import type {Location,Weather} from '../../src/weather';

const HOUR=3600000,start=Date.parse('2026-10-12T10:00Z'),origin:Location={id:1,name:'A',latitude:50,longitude:7,timezone:'UTC'};
/** Rohdaten wie vom Anbieter: Menge und Wahrscheinlichkeit gelten für die Stunde vor dem Zeitstempel. */
function place(change:Record<string,(number|null)[]>={},length=8):PlaceForecast{
 const time=Array.from({length},(_,i)=>new Date(start+i*HOUR).toISOString().slice(0,16)),fill=(value:number)=>Array(length).fill(value);
 const hourly={time,temperature_2m:fill(18),wind_gusts_10m:fill(12),wind_speed_10m:fill(6),precipitation:fill(0),precipitation_probability:fill(20),relative_humidity_2m:fill(60),...Object.fromEntries(['is_day','weather_code','cloud_cover','uv_index','dew_point_2m','apparent_temperature','rain','showers','snowfall','wind_direction_10m'].map(key=>[key,fill(0)])),...change};
 return{id:'a',label:'A',location:origin,weather:{latitude:50,longitude:7,elevation:40,timezone:'UTC',current:{},daily:{},hourly} as unknown as Weather};
}
const series=(at:number,value:number|null,base:number)=>Array.from({length:8},(_,i)=>i===at?value:base);

describe('Ortsvergleich: Niederschlag gehört zur Stunde vor dem Zeitstempel',()=>{
 it('ends the dry window when the rain begins, not one hour later',()=>{
  // Regen 13–14 Uhr, vom Anbieter mit 14 Uhr gestempelt.
  const row=comparePlace(place({precipitation:series(4,2,0),rain:series(4,2,0),precipitation_probability:series(4,90,20)}),origin,start,6);
  expect(row).toMatchObject({complete:true,dryHours:3,dryStart:start,rain:2,probability:90});
 });
 it('does not count rain that fell before the window',()=>{
  const row=comparePlace(place({precipitation:series(0,5,0),rain:series(0,5,0),precipitation_probability:series(0,95,20)}),origin,start,6);
  expect(row).toMatchObject({complete:true,dryHours:6,rain:0,probability:20});
 });
 it('counts the rain of the last hour in the window',()=>{
  expect(comparePlace(place({precipitation:series(6,3,0),rain:series(6,3,0)}),origin,start,6).rain).toBe(3);
 });
 it('stays incomplete when the amount of the last hour is unknown',()=>{
  const row=comparePlace(place({},6),origin,start,6);
  expect(row).toMatchObject({complete:false,coverage:5,rain:null});
 });
 it('keeps later values in place after an hour without temperature',()=>{
  const weather=place({temperature_2m:series(2,null,18),precipitation:series(5,null,0),wind_gusts_10m:series(6,null,12)}).weather!;
  const at=(hour:number)=>comparisonHours(weather).find(row=>row.epoch===start+hour*HOUR);
  expect([at(3)!.precipitation,at(4)!.precipitation,at(5)!.precipitation]).toEqual([0,NaN,0]);
  expect([at(5)!.gust,at(6)!.gust,at(7)!.gust]).toEqual([12,NaN,12]);
  expect(at(1)!.precipitation).toBeNaN();
 });
});
