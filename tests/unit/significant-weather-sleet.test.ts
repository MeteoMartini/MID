import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {cloudWeatherAt,cloudWeatherPixel,cloudWeatherText,significantWeatherStyle,sleetWeatherCode,synopticCloudWeather,validateCloudWeatherField,withSleet} from '../../src/cloudWeatherData';
import {WMO_PRECIP_TYPE} from '../../src/precipitation';
import {verifiedModelPrecipGlyph} from '../../src/synopModelPlot';
import {weatherPictogramKind} from '../../src/WeatherPictogram';

const axis=(start:number)=>Array.from({length:10},(_,i)=>start+i);
const codes=(first:(number|null)[])=>[...first,...Array(100-first.length).fill(3)];
const base={run:'2026-12-24T09:00:00+00:00',time:'2026-12-24T10:00:00+00:00',lats:axis(45),lons:axis(5)};
const field=(weather:(number|null)[],sleet?:unknown)=>({schema:'mid.cloud-weather.field.v1',model:'icon-d2',...base,resolutionKm:4.4,cloudUnit:'%',weatherUnit:'WMO 4677',cloudScale:.1,cloud:Array(100).fill(1000),weather,...(sleet===undefined?{}:{sleet})});
const load=(raw:object)=>validateCloudWeatherField(raw,'icon-d2',{run:base.run} as never,{time:base.time} as never);

describe('Schneeregen in den SigWx-Karten',()=>{
 it('keeps character and strength and never touches freezing rain, hail or thunder',()=>{
  expect([61,63,65,71,73,75,53,77,80,81,82,85,86].map(sleetWeatherCode)).toEqual([68,69,69,68,69,69,69,68,83,84,84,83,84]);
  for(const code of [0,3,45,56,57,66,67,68,87,89,95,96,97,99,null])expect(sleetWeatherCode(code)).toBeNull();
 });
 it('decodes the published cells and names the origin at a point',()=>{
  const data=load(field(codes([61,71,86,95]),[0,2]));
  expect(data.weather.slice(0,4)).toEqual([68,71,84,95]);expect(data.modelWeather!.slice(0,4)).toEqual([61,71,86,95]);
  expect(cloudWeatherText(cloudWeatherAt(data,45,5)!)).toBe('100 % Wolken · Schneeregen · leicht (aus DWD-Mengen, Modellcode 61)');
  expect(cloudWeatherAt(data,45,6)).toEqual({cloud:100,weather:71});
  expect(cloudWeatherPixel(0,data.weather[0]).slice(0,3)).toEqual([255,201,145]);
 });
 it('reads old files unchanged and rejects cells that cannot be a mixture',()=>{
  const old=load(field(codes([61])));expect(old.weather[0]).toBe(61);expect(old.modelWeather).toBeUndefined();
  for(const sleet of [[1],[0,0],[-1],[100],[.5],{},null])expect(()=>load(field(codes([61]),sleet))).toThrow('Schneeregen');
 });
 it('uses the same decoder for ICON-D2-RUC',()=>{
  const cloud=Array(100).fill(500),ruc=synopticCloudWeather({model:'icon-d2-ruc',...base,resolutionKm:2.2,cloudWeather:{cloudUnit:'%',weatherUnit:'WMO 4677',cloudScale:.1,cloud,weather:codes([73]),sleet:[0]}} as never);
  expect(ruc.weather[0]).toBe(69);
 });
 it('does not alter the source array',()=>{const weather=codes([61]);withSleet({model:'icon',run:'',time:'',lats:[],lons:[],cloud:[],weather},[0]);expect(weather[0]).toBe(61)});
});

describe('Ein Wettercode, eine Bedeutung',()=>{
 const phase=(code:number)=>/Schneeregen/.test(significantWeatherStyle(code)!.label)?'mixed':/Gefrierend/.test(significantWeatherStyle(code)!.label)?'freezing':'';
 it('names sleet and freezing rain alike in map, forecast, symbol and glyph',()=>{
  for(const code of [68,69,83,84]){expect(phase(code)).toBe('mixed');expect(WMO_PRECIP_TYPE[code]).toMatch(/^sleet/);expect(weatherPictogramKind(code)).toMatch(/^sleet/);expect(verifiedModelPrecipGlyph(code)!.group).toBe('mixed')}
  for(const code of [56,57,66,67]){expect(phase(code)).toBe('freezing');expect(WMO_PRECIP_TYPE[code]).toMatch(/^freezing/);expect(verifiedModelPrecipGlyph(code)!.group).toBe('freezing')}
 });
 it('gives every precipitation code of the forecast a map colour',()=>{for(let code=50;code<100;code++)if(WMO_PRECIP_TYPE[code])expect(significantWeatherStyle(code),String(code)).toBeDefined()});
 it('calls sleet and freezing rain by name in the push message',()=>{
  const source=readFileSync('worker-src/30-push-events.js','utf8').match(/function pushPrecipitationKind[^\n]+/)![0],kind=new Function('FORECAST_SHOWER_CODES',source+';return pushPrecipitationKind')(new Set([80,81,82,83,84,85,86,95])) as (signal:object)=>string;
  expect([[68,.1],[84,.1],[66,0],[73,.3],[80,0],[61,0]].map(([code,snowfall])=>kind({code,snowfall,showers:0}))).toEqual(['Schneeregen','Schneeregen','Gefrierender Regen','Schnee','Schauer','Regen']);
 });
});
