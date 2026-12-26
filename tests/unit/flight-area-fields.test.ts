import {describe,expect,it} from 'vitest';
import {CEILING_CLASSES,FOG,FREEZING_COLOR,GUST_CLASSES,ICING_CLASSES,THUNDER_COLOR,ceilingText,conditionCells,flightCell,flightPeriods,flightPixels,gustText,hazardCells,icingText,weatherText,type FlightHour,type FlightIcing} from '../../src/flightAreaFields';

const HOUR=3_600_000,run='2026-12-24T12:00:00+00:00',at=(hour:number)=>new Date(Date.parse(run)+hour*HOUR).toISOString().replace('.000Z','+00:00');
const ref=(hour:number,prefix='fa')=>({hour,time:at(hour),file:`icon-d2-${prefix}-${String(hour).padStart(3,'0')}.bin`,bytes:10,decodedBytes:20,encoding:'gzip-json',sha256:'a'.repeat(64)});
const range=(from:number,to:number,step=1)=>Array.from({length:Math.floor((to-from)/step)+1},(_,i)=>from+i*step);
const model=(extra={})=>({run,flightFrames:range(1,27).map(h=>ref(h)),flightIcingFrames:range(3,27,3).map(h=>ref(h,'fi')),...extra}) as never;
const hour=(ceiling:(number|null)[],weather:(number|null)[],gust:(number|null)[]=ceiling.map(()=>0))=>({ceiling,weather,gust}) as FlightHour;
const ice=(water:(number|null)[],base:(number|null)[]=water.map(()=>null),top:(number|null)[]=water.map(()=>null))=>({water,base,top}) as FlightIcing;

describe('Fluggebietskarten: Zeitraum',()=>{
 it('covers the next nine hours and the nine after, each hour once',()=>{
  const [near,later]=flightPeriods(model(),Date.parse(at(4))+17*60_000);
  expect(near.hours.map(f=>f.hour)).toEqual(range(5,13));expect(later.hours.map(f=>f.hour)).toEqual(range(14,22));
  // Every single hour has an icing term at most one hour away.
  for(const p of [near,later])for(const h of p.hours)expect(p.icing.some(f=>Math.abs(f.hour-h.hour)<=1)).toBe(true);
 });
 it('leaves gaps visible instead of filling them and refuses a foreign catalogue',()=>{
  expect(flightPeriods(model(),Date.parse(at(12)))[1].hours.map(f=>f.hour)).toEqual(range(22,27));
  for(const bad of [{hour:28},{file:'icon-d2-fa-1.bin'},{time:at(9)},{sha256:'x'}])expect(flightPeriods(model({flightFrames:[{...ref(5),...bad}]}),Date.parse(at(4)))[0].hours).toEqual([]);
  expect(flightPeriods(undefined,0)).toEqual([]);expect(flightPeriods(model({flightFrames:undefined}),Date.parse(at(4)))[0].hours).toEqual([]);
 });
});
describe('Fluggebietskarten: Einstufung',()=>{
 it('shows the lowest ceiling of all hours at the exact limits, and fog above all',()=>{
  const color=(c:number|null)=>conditionCells([hour([c],[3])])[0];
  expect([0,4,5,9,10,19,20,49,50,100,101].map(color)).toEqual([0,0,1,1,2,2,3,3,4,4,4].map(i=>CEILING_CLASSES[i].color));
  expect(conditionCells([hour([60,101,60],[3,3,45]),hour([8,101,3],[61,3,3])])).toEqual([CEILING_CLASSES[1].color,CEILING_CLASSES[4].color,FOG.color]);
 });
 it('keeps missing data apart from "nothing"',()=>{
  expect(conditionCells([hour([null],[null])])).toEqual([null]);
  expect(hazardCells([hour([1,1],[null,3],[null,5])],[ice([null,0])],'all')).toEqual([null,'']);
  expect(hazardCells([hour([1],[3],[5])],[],'icing')).toEqual([null]);
 });
 it('uses the DWD gust steps and puts thunder and freezing rain first',()=>{
  const gust=(v:number)=>hazardCells([hour([1],[3],[v])],[],'gust')[0];
  expect([27,28,33,34,47,48,55,56].map(gust)).toEqual(['',...[0,0,1,1,2,2,3].map(i=>GUST_CLASSES[i].color)]);
  expect(hazardCells([hour([1,1,1,1],[95,66,3,3],[60,60,30,50])],[ice([90,90,20,20])],'all')).toEqual([THUNDER_COLOR,FREEZING_COLOR,ICING_CLASSES[1].color,GUST_CLASSES[2].color]);
  expect(hazardCells([hour([1],[95],[60])],[ice([4])],'icing')).toEqual(['']);
 });
});
describe('Fluggebietskarten: Punktwerte und Bild',()=>{
 it('writes heights, weather and icing layers plainly',()=>{
  expect([0,15,98,100,101,null].map(ceilingText)).toEqual(['unter 100 ft','1.500 ft','9.800 ft','≥ 10.000 ft','keine','–']);
  expect([45,3,66,null].map(weatherText)).toEqual(['Nebel','ohne',expect.stringContaining('Gefrierend'),'–']);expect([gustText(28),gustText(null)]).toEqual(['28','–']);
  const field=ice([20,0,null,50],[0,null,null,31],[45,null,null,120]);expect([0,1,2,3].map(i=>icingText(field,i))).toEqual(['Boden–4.500','keine','–','3.100–12.000']);expect(icingText(undefined,0)).toBe('–');
 });
 it('maps cells north up, hatches missing ones and finds the nearest point',()=>{
  const grid={lats:[45,46,47],lons:[5,6]},p=flightPixels(['#010203','','',null,'#040506','#040506'],grid),pixel=(x:number,y:number)=>[...p.data.slice((y*p.width+x)*4,(y*p.width+x)*4+4)];
  expect(p.bounds).toEqual([[44.5,4.5],[47.5,6.5]]);expect(pixel(0,0)).toEqual([4,5,6,255]);expect(pixel(0,p.height-1)).toEqual([1,2,3,255]);expect(pixel(1,p.height-1)[3]).toBe(0);
  expect([flightCell(grid,46.4,5.6),flightCell(grid,48,5),flightCell(grid,45,4)]).toEqual([3,-1,-1]);
 });
});
