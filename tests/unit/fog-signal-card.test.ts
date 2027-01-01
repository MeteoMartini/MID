import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {buildShortTermForecast} from '../../src/ShortTermForecast';
import {shortTermFogGap,shortTermFogRisk,summarizeShortTermFogRisk} from '../../src/shortTermFogRisk';

const H=3_600_000,base=Date.parse('2027-01-01T00:00:00Z');
const hours=(count=72)=>Array.from({length:count},(_,i)=>({time:new Date(base+i*H).toISOString(),epoch:base+i*H,timezone:'UTC',temperature:5,humidity:70,dewPoint:0,wind:12,gust:20,direction:200,cloud:60,lowCloud:20,midCloud:20,highCloud:20,visibility:20000,pressure:1010,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:2,isDay:false,uvIndex:0,cape:0,apparent:3,elevation:60}));
const windowAt=(now:number,source=hours(),dropLast=0)=>summarizeShortTermFogRisk(buildShortTermForecast([],source as never,'UTC',now,{active:false}).map(point=>({point,risk:shortTermFogRisk(point,50)})).slice(0,dropLast?-dropLast:undefined),now,now+24*H);

describe('Kachel Sichttrübung',()=>{
 it('meldet bei lückenlosen Daten zu keiner Minute eine Datenlücke',()=>{
  for(let minute=0;minute<60;minute++){const now=base+21*H+minute*60_000;expect(shortTermFogGap(windowAt(now),now),`21:${minute}`).toBeUndefined()}
 });
 it('benennt eine echte Lücke weiterhin',()=>{
  const now=base+21*H+30*60_000;
  expect(shortTermFogGap(windowAt(now,hours(),3),now)).toBe('rest');
  const gap=hours();gap[30]={...gap[30],wind:Number.NaN};
  expect(shortTermFogGap(windowAt(now,gap),now)).toBe('all');
 });
 it('erscheint nur bei einem Signal',()=>{
  const source=readFileSync('src/ForecastCockpit.tsx','utf8');
  expect(source).toContain("maxFogRisk.score>=20?[{key:'fog',label:'Sichttrübung'");
  expect(source).not.toMatch(/kein Signal bis|Restzeit nicht beurteilbar/);
 });
});
