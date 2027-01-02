import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {buildShortTermForecast} from '../../src/ShortTermForecast';

const MIN=60000,now=Date.UTC(2027,0,2,9,0),iso=(epoch:number)=>new Date(epoch).toISOString();
const radar=(rate:number):any=>({source:'dwd',coverage:true,quality:'high',observedAt:iso(now),siteEchoThreshold:.05,currentRate:rate,peakRate:rate,radarProbability:95,nowcastSeries:Array.from({length:25},(_,i)=>{const end=now+i*5*MIN;return{time:iso(end),intervalStartAt:iso(end-5*MIN),intervalEndAt:iso(end),future:i>0,dataAvailable:true,rate,nearbyRate:rate,amountMm:rate/12,hitClass:'site',siteSupport:1}})});
const state=(temperature:number,dewPoint:number)=>({temperature,dewPoint,humidity:undefined as any,cloud:100,lowCloud:100,isDay:1,code:3,precipitation:0,rain:0,showers:0,snowfall:0,probability:20});
const hours=(temperature:number,dewPoint:number):any[]=>Array.from({length:6},(_,i)=>({...state(temperature,dewPoint),epoch:now+(i-1)*60*MIN,time:iso(now+(i-1)*60*MIN)}));

describe('Radar wirkt in der Kurzfrist genau einmal',()=>{
 it('ein zweites Verrechnen würde die Menge verändern',()=>{
  const h=hours(6,5).map(hour=>({...hour,precipitation:1,rain:1,code:61,probability:80}));
  const once=buildShortTermForecast([],h,'UTC',now),twice=buildShortTermForecast([],h,'UTC',now,{},radar(6));
  expect(twice[0]!.precipitation).not.toBeCloseTo(once[0]!.precipitation,2);
 });
 it('die Kurzfassung rechnet mit den fertigen Werten',()=>{
  const source=readFileSync(new URL('../../src/ForecastCockpit.tsx',import.meta.url),'utf8');
  expect(source).toContain('const shortPoints=useMemo(()=>buildShortTermForecast(minutes15,hours,timezone,Date.now(),shortTermAnchor),');
 });
});
