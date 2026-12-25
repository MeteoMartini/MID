import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {WindDirectionArrow,windDirectionDescription} from '../../src/ForecastDisplayPrimitives';
import {formatRouteWind} from '../../src/routeWeather';
import {localFrontCandidate} from '../../src/synoptic';
import {mapDays,mapHours,type Hour,type Location,type Weather} from '../../src/weather';

function weather(daily:Record<string,unknown>={},hourly:Record<string,unknown>={}):Weather{
 return {latitude:52.5,longitude:13.4,elevation:40,timezone:'UTC',utc_offset_seconds:0,current:{},daily_units:{},hourly_units:{},
  daily:{time:['2026-12-25'],weather_code:[3],temperature_2m_max:[5],temperature_2m_min:[1],precipitation_sum:[0],precipitation_probability_max:[0],wind_speed_10m_max:[12],wind_gusts_10m_max:[25],wind_direction_10m_dominant:[270],...daily},
  hourly:{time:['2026-12-25T12:00'],is_day:[1],weather_code:[3],temperature_2m:[4],precipitation:[0],precipitation_probability:[0],rain:[0],showers:[0],snowfall:[0],wind_speed_10m:[12],wind_gusts_10m:[25],wind_direction_10m:[270],...hourly}} as unknown as Weather;
}

describe('missing wind is never calm or north',()=>{
 it('keeps complete daily values and genuine zeros',()=>{
  expect(mapDays(weather())[0]).toMatchObject({wind:12,gust:25,direction:270});
  expect(mapDays(weather({wind_speed_10m_max:[0],wind_gusts_10m_max:[0],wind_direction_10m_dominant:[0]}))[0]).toMatchObject({wind:0,gust:0,direction:0});
 });
 it.each([null,undefined,NaN,-1])('keeps missing or invalid daily values (%s) unavailable',value=>{
  const day=mapDays(weather({wind_speed_10m_max:[value],wind_gusts_10m_max:[value],wind_direction_10m_dominant:[value]}))[0];
  expect([day.wind,day.gust,day.direction]).toEqual([NaN,NaN,NaN]);
 });
 it('does not invent a gust from the mean wind or the reverse',()=>{
  expect(mapDays(weather({wind_gusts_10m_max:[null]}))[0]).toMatchObject({wind:12,gust:NaN,gustAdjusted:false});
  expect(mapDays(weather({wind_speed_10m_max:[null]}))[0]).toMatchObject({wind:NaN,gust:25});
 });
 it('survives daily and hourly wind series that are absent altogether',()=>{
  const missing=weather({wind_speed_10m_max:undefined,wind_gusts_10m_max:undefined,wind_direction_10m_dominant:undefined},{wind_direction_10m:undefined});
  expect(mapDays(missing)[0].direction).toBeNaN();expect(mapHours(missing)[0].direction).toBeNaN();
 });
 it('keeps a missing hourly direction unavailable',()=>{
  expect(mapHours(weather({}, {wind_direction_10m:[null]}))[0].direction).toBeNaN();
  expect(mapHours(weather())[0].direction).toBe(270);
 });
 it('names a missing direction instead of drawing an arrow',()=>{
  const missing=renderToStaticMarkup(createElement(WindDirectionArrow,{direction:NaN,gust:20}));
  expect(missing).toContain('Windrichtung nicht verfügbar');expect(missing).not.toContain('↑');expect(missing).not.toContain('NaN');
  expect(windDirectionDescription(NaN)).toBe('Windrichtung nicht verfügbar');
  expect(renderToStaticMarkup(createElement(WindDirectionArrow,{direction:0}))).toContain('rotate(180.0deg)');
  expect(formatRouteWind(NaN,12,20)).toBe('Richtung unbekannt · 12 kt · Böen 20 kt');
  expect(formatRouteWind(270,12,20)).toBe('270° W · 12 kt · Böen 20 kt');
 });
 it('derives no front from a passage without wind direction',()=>{
  const start=Date.now(),hours=(direction:number)=>Array.from({length:12},(_,index)=>({epoch:start+index*3600000,time:new Date(start+index*3600000).toISOString(),temperature:index<6?12:4,dewPoint:index<6?10:1,pressure:1010-Math.min(index,11-index),direction:index<6?210:direction,wind:15,gust:index<6?20:40,precipitation:index===6?3:0,probability:80,cloud:90})) as unknown as Hour[],place={latitude:52,longitude:13} as Location;
  expect(localFrontCandidate(hours(310),place)).not.toBeNull();
  expect(localFrontCandidate(hours(NaN),place)).toBeNull();
 });
});

describe('missing weather code follows the known cloud cover',()=>{
 it.each([[0,0],[30,1],[70,2],[95,3]])('hour: %s %% cloud is code %s',(cloud,code)=>{
  expect(mapHours(weather({}, {weather_code:[null],cloud_cover:[cloud]}))[0].code).toBe(code);
 });
 it('day: uses the cloud cover of its own hours only',()=>{
  expect(mapDays(weather({weather_code:[null]},{cloud_cover:[5]}))[0].code).toBe(0);
  expect(mapDays(weather({weather_code:[null]},{time:['2026-12-26T12:00'],cloud_cover:[5]}))[0].code).toBe(3);
 });
 it('keeps delivered codes and forecast rain',()=>{
  expect(mapHours(weather({}, {weather_code:[45],cloud_cover:[5]}))[0].code).toBe(45);
  expect(mapHours(weather({}, {weather_code:[null],cloud_cover:[100],precipitation:[2],rain:[2],precipitation_probability:[90]}))[0]).toMatchObject({code:3,precipitation:2,rain:2});
 });
});
