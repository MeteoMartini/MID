import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {aboveGround,impliedFreezingRain,layerTurbulence,profileIcing,wmoTropopause} from '../../src/verticalProfileDiagnostics';

const level=(pressure:number,height:number,temperature:number,windSpeed:number,humidity=30)=>({pressure,height,temperature,windSpeed,windDirection:270,humidity});
describe('gradient Richardson number uses potential temperature',()=>{
 // 300 hPa, 2 km layer: theta 301.9 K below, 317.0 K above, mid-level theta 314.0 K at T 222.6 K.
 const lower=level(400,7200,-41,20),mid=level(300,9200,-50.5,0),upper=level(250,10200,-59.8,0);
 it('divides stability by theta, not by the 40 % smaller temperature',()=>{
  const result=layerTurbulence(lower,mid,{...upper,windSpeed:80});
  const theta=(t:number,p:number)=>(t+273.15)*(1000/p)**.286,shear=60*.514444/3000,n2=9.81/theta(-50.5,300)*(theta(-59.8,250)-theta(-41,400))/3000;
  expect(result?.richardson).toBeCloseTo(n2/shear**2,3);
 });
 it('classifies strong shear as strong and dry upper layers as clear-air turbulence',()=>{
  expect(layerTurbulence(lower,mid,{...upper,windSpeed:140})).toMatchObject({risk:2,clearAir:true});
  expect(layerTurbulence(lower,{...mid,humidity:95},{...upper,windSpeed:140})).toMatchObject({risk:2,clearAir:false});
 });
 it('stays silent for weak shear in stable air and for missing data',()=>{
  expect(layerTurbulence(lower,mid,{...upper,windSpeed:30})?.risk).toBe(0);
  expect(layerTurbulence(lower,mid,{...upper,temperature:null})).toBeNull();
 });
 it('makes no statement where the layers are not stacked upwards',()=>{
  for(const broken of [{...upper,height:7200},{...upper,height:6000}])expect(layerTurbulence(lower,mid,{...broken,windSpeed:140})).toBeNull();
  for(const height of [null,7000,10300])expect(layerTurbulence(lower,{...mid,height},{...upper,windSpeed:140})).toBeNull();
 });
});
it('ignores pressure levels below the terrain',()=>expect(aboveGround([{height:110},{height:760},{height:1460},{height:null}],1368)).toEqual([{height:1460}]));
describe('tropopause follows the WMO lapse-rate definition',()=>{
 it('finds a low winter tropopause near 400 hPa',()=>expect(wmoTropopause([level(500,5200,-35,0),level(400,6700,-47,0),level(300,8600,-48,0),level(250,9800,-47,0),level(200,11300,-48,0)])?.pressure).toBe(400));
 it('rejects a shallow stable layer when the next 2 km cool faster',()=>expect(wmoTropopause([level(400,7200,-25,0),level(300,8900,-28.5,0),level(250,10100,-40,0),level(200,11800,-55,0),level(150,13600,-56,0),level(100,16100,-57,0)])?.pressure).toBe(200));
 it('returns nothing without evidence instead of the coldest level',()=>expect(wmoTropopause([level(300,9200,-30,0),level(250,10400,-42,0),level(200,11800,-55,0)])).toBeNull());
});
describe('implied freezing rain',()=>{
 const base={temperature:-1,temperature850:3,precipitation:1,rain:1,snowfall:0,code:61};
 it('flags liquid rain into frost below a warm layer',()=>expect(impliedFreezingRain(base)).toBe(true));
 it('respects the snow phase of the model',()=>{expect(impliedFreezingRain({...base,rain:0,snowfall:.7,code:73})).toBe(false);expect(impliedFreezingRain({...base,rain:0,snowfall:.7,code:3})).toBe(false)});
 it('does not call rain above 0 °C freezing',()=>expect(impliedFreezingRain({...base,temperature:.4})).toBe(false));
});
it('both views share the diagnostics',()=>{for(const file of ['src/MeteogramPanel.tsx','src/eventAviation.ts'])expect(readFileSync(file,'utf8')).toContain('layerTurbulence(')});

describe('icing at one level of the meteogram',()=>{
 it('keeps the former grades',()=>expect([[-8,95,0],[-8,85,0],[-8,70,93],[-18,95,0],[-8,70,null],[1,99,99],[-23,99,99]].map(([t,rh,c])=>profileIcing(t,rh,c))).toEqual([2,1,2,1,0,0,0]));
 it('tells missing values from no icing',()=>{expect([profileIcing(null,95,90),profileIcing(-8,null,90),profileIcing(-8,null,null)]).toEqual([null,null,null]);expect(profileIcing(5,null,null)).toBe(0)});
});
