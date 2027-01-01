import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {currentModelIntervalMinutes,currentPrecipitationComponents,dryRadarCurrentCode} from '../../src/currentPrecipitationInterval';
import {forecastLocalAnchorFromCurrent} from '../../src/forecastLocalAnchor';
import {precipitationIntensityDescriptor} from '../../src/precipitation';

const current={interval:900,precipitation:.6,rain:.6,showers:0,snowfall:0,weather_code:61,temperature_2m:8,relative_humidity_2m:90,cloud_cover:100,cloud_cover_low:80,is_day:1,time:'2026-12-25T12:00'};
describe('current model precipitation is a backward sum over current.interval',()=>{
 it('reads the provider interval and falls back to one hour only without evidence',()=>{
  expect(currentModelIntervalMinutes(900)).toBe(15);expect(currentModelIntervalMinutes(3600)).toBe(60);
  for(const value of [undefined,null,'',0,-900,NaN,86400])expect(currentModelIntervalMinutes(value)).toBe(60);
 });
 it('turns 0.6 mm in 15 minutes into 2.4 mm/h, just below moderate rain',()=>{
  const minutes=currentModelIntervalMinutes(current.interval),intensity=precipitationIntensityDescriptor('rain',.6,0,minutes*60,61);
  expect(intensity?.rateMmh).toBeCloseTo(2.4);expect(intensity?.label).toBe('leicht');
  expect(precipitationIntensityDescriptor('rain',.65,0,minutes*60,61)?.label).toBe('mäßig');
 });
 it('gives the forecast anchor the same interval',()=>{
  const anchor=forecastLocalAnchorFromCurrent(null,current as never,Date.UTC(2026,11,25,12));
  expect(anchor.precipitation).toBe(.6);expect(anchor.precipitationMinutes).toBe(15);
 });
});
describe('components follow the shown amount',()=>{
 it('scales 15-minute snow to an hourly radar rate',()=>{
  const parts=currentPrecipitationComponents({...current,precipitation:.5,rain:0,snowfall:.35},2,60);
  expect(parts.snowfall).toBeCloseTo(1.4);expect(parts.rain).toBe(0);
 });
 it('shows no snow when the measured amount is zero',()=>expect(currentPrecipitationComponents({...current,precipitation:.5,rain:0,snowfall:.35},0,10).snowfall).toBe(0));
 it('keeps model values unchanged on their own interval',()=>expect(currentPrecipitationComponents(current,.6,15)).toEqual({rain:.6,showers:0,snowfall:0}));
 it('scales by time when only components are available',()=>expect(currentPrecipitationComponents({interval:900,snowfall:.35},Number.NaN,60).snowfall).toBeCloseTo(1.4));
});
describe('a fresh dry radar value ends modelled rain now',()=>{
 it.each([[61,10,1],[80,50,2],[73,100,3],[95,0,0]])('code %s under %s %% cloud becomes sky code %s',(code,cloud,sky)=>expect(dryRadarCurrentCode(code,cloud,true)).toBe(sky));
 it.each([51,53,55,56,57,66,67])('keeps code %s, which radar can miss',code=>expect(dryRadarCurrentCode(code,100,true)).toBe(code));
 it('changes nothing without a dry radar value, without cloud evidence or for dry codes',()=>{expect(dryRadarCurrentCode(61,100,false)).toBe(61);expect(dryRadarCurrentCode(61,Number.NaN,true)).toBe(61);expect(dryRadarCurrentCode(45,100,true)).toBe(45)});
 it('is used by the current card',()=>expect(readFileSync('src/App.tsx','utf8')).toContain('dryRadarCurrentCode('));
});
it('the current card uses the shared interval contract',()=>{
 const app=readFileSync('src/App.tsx','utf8');
 expect(app).toContain('currentModelIntervalMinutes(c.interval)');
 expect(app).not.toMatch(/snowfall:reconciledCurrentPrecipIsDry\?0:Number\(c\.snowfall\)/);
});
