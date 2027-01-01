import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {SNOWFALL_CM_PER_MM} from '../../src/precipitationUnits';
import {precipitationIntensityDescriptor,precipitationLevels,precipitationParts,type PrecipType} from '../../src/precipitation';

const WORDS=['leicht','mäßig','stark','sehr stark'];
/** DWD-Wetterlexikon „Niederschlagsintensität", gelesen am 01.01.2027: Beginn jeder Stufe. */
const HOURLY:[PrecipType,number[]][]=[['drizzle',[.1,.5]],['freezingDrizzle',[.1,.5]],['snowGrains',[.1,.5]],['rain',[2.5,10,50]],['freezingRain',[2.5,10,50]],['snow',[1,5]],['sleet',[1,5]],['icePellets',[1,5]]];
const TEN_MINUTES:[PrecipType,number[]][]=[['showers',[.5,1.7,8.3]],['graupelShowers',[.5,1.7,8.3]],['hailShowers',[.5,1.7,8.3]],['snowShowers',[.2,.9]],['sleetShowers',[.2,.9]]];
describe('Intensitätsstufen je Niederschlagsart',()=>{
 it.each([...HOURLY.map(([type,levels])=>[type,levels,3600] as const),...TEN_MINUTES.map(([type,levels])=>[type,levels,600] as const)])('%s beginnt bei %j (je %i s)',(type,levels,seconds)=>{
  expect(precipitationIntensityDescriptor(type,levels[0]-.01,0,seconds)?.label).toBe('leicht');
  levels.forEach((level,index)=>expect(precipitationIntensityDescriptor(type,level,0,seconds)?.label).toBe(WORDS[index+1]));
 });
 it('gibt dieselben Grenzen als Rate für den Nowcast heraus',()=>{
  expect(precipitationLevels('snow')).toEqual([1,5]);expect(precipitationLevels('freezingRain')).toEqual([2.5,10,50]);expect(precipitationLevels('drizzle')).toEqual([.1,.5]);
 });
 it('nutzt den Schneezuwachs, wenn die Wassermenge fehlt oder kleiner ist als der Schneeanteil (0,7 cm je mm)',()=>{
  expect(readFileSync('src/precipitation.ts','utf8')).toContain(`SNOW_CM_PER_MM=${String(SNOWFALL_CM_PER_MM).replace('0.','.')};`);
  expect(precipitationIntensityDescriptor('snow',0,.6)?.label).toBe('leicht');expect(precipitationIntensityDescriptor('snow',0,.7)?.label).toBe('mäßig');
  expect(precipitationIntensityDescriptor('snow',.9,.63)?.label).toBe('leicht');expect(precipitationIntensityDescriptor('snow',.5,.8)?.label).toBe('mäßig');
 });
 it('behält gemeldete Stufen bei Graupel und Hagel und leitet aus dem Code allein kein stark ab',()=>{
  expect(precipitationIntensityDescriptor('hailShowers',0,0,3600,89)?.label).toBe('leicht');expect(precipitationIntensityDescriptor('hailShowers',0,0,3600,90)?.label).toBe('mäßig');
  expect(precipitationIntensityDescriptor('graupelShowers',0,0,3600,88)?.label).toBe('mäßig');expect(precipitationIntensityDescriptor('hailShowers',2,0,600,90)?.label).toBe('stark');
 });
 it('benennt dieselbe Menge je nach Art verschieden',()=>{
  const base={rain:0,showers:0,probability:90,humidity:95,cloud:100,lowCloud:100,isDay:true};
  expect(precipitationParts({...base,precipitation:1.5,rain:1.5,snowfall:0,code:61,temperature:8,dewPoint:7} as never).weatherLabel).toBe('leichter Regen');
  expect(precipitationParts({...base,precipitation:1.5,snowfall:1.05,code:73,temperature:-3,dewPoint:-4} as never).weatherLabel).toBe('mäßiger Schneefall');
 });
});
