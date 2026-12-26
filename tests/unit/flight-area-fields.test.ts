import {describe,expect,it} from 'vitest';
import {COLOUR_STATES,FOG,SEVERITIES,ceilingText,colourState,conditionCells,flightCell,flightPeriods,flightPixels,gustText,hazardCells,hazardField,hazardLabels,hazardSeverity,icingText,weatherText,type FlightHour,type FlightIcing} from '../../src/flightAreaFields';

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
 it('follows the military colour state limits for the ceiling, and rates fog as RED',()=>{
  const code=(c:number|null,w:number|null=3)=>colourState(c,w)?.code;
  // Limits of the Bundeswehr colour state: 200, 300, 700, 1500 and 2500 ft; each limit belongs to the better state.
  expect([0,1,2,3,6,7,14,15,24,25,100,101].map(c=>code(c))).toEqual(['RED','RED','AMB','YLO','YLO','GRN','GRN','WHT','WHT','BLU','BLU','BLU']);
  expect([code(60,45),code(null,48),code(null),code(null,null),code(30,null)]).toEqual(['RED','RED',undefined,undefined,'BLU']);
 });
 it('shows the worst state of all hours and keeps fog recognisable',()=>{
  const color=(code:string)=>COLOUR_STATES.find(s=>s.code===code)!.color;
  expect(conditionCells([hour([60,101,60],[3,3,45]),hour([5,101,1],[61,3,3])])).toEqual([color('YLO'),color('BLU'),FOG.cell]);
  const grid={lats:[45,46],lons:[5,6,7,8,9,10]},p=flightPixels(Array(12).fill(FOG.cell),grid),seen=new Set(Array.from({length:p.width*p.height},(_,i)=>`${p.data[i*4]},${p.data[i*4+1]},${p.data[i*4+2]},${p.data[i*4+3]}`));
  expect(seen.size).toBe(2);
  // The hatching belongs to fog alone, never to another field of the same colour.
  const plain=flightPixels(Array(12).fill(FOG.color),grid);expect(new Set(Array.from({length:plain.width*plain.height},(_,i)=>plain.data[i*4])).size).toBe(1);
 });
 it('uses distinct colours and the same scale for gusts',()=>{
  expect(new Set([...COLOUR_STATES.map(s=>s.color),FOG.color]).size).toBe(7);
  // LGT green, MOD yellow, SEV red: the colours of DWD's own icing charts, taken from the same scale.
  expect(SEVERITIES.map(s=>[s.code,s.color])).toEqual([['LGT','GRN'],['MOD','YLO'],['SEV','RED']].map(([level,code])=>[level,COLOUR_STATES.find(s=>s.code===code)!.color]));
 });
 it('keeps missing data apart from "nothing"',()=>{
  expect(conditionCells([hour([null],[null])])).toEqual([null]);
  expect(hazardCells([hour([1,1],[null,3],[null,5])],[ice([null,0])],'all')).toEqual([null,'']);
  expect(hazardCells([hour([1],[3],[5])],[],'icing')).toEqual([null]);
 });
 it('grades every hazard as LGT, MOD or SEV at the documented limits',()=>{
  const code=(kind:'gust'|'icing'|'thunder'|'freezing',v:number|null)=>hazardSeverity(kind,v)?.code;
  expect([27,28,33,34,47,48,90].map(v=>code('gust',v))).toEqual([undefined,'LGT','LGT','MOD','MOD','SEV','SEV']);
  expect([5,9,10,59,60,119,120,184].map(v=>code('icing',v))).toEqual([undefined,undefined,'LGT','LGT','MOD','MOD','SEV','SEV']);
  // Every thunderstorm implies severe icing and turbulence; freezing rain is always severe icing.
  expect([17,95,96,99,3,null].map(v=>code('thunder',v))).toEqual(['SEV','SEV','SEV','SEV',undefined,undefined]);
  expect([66,67,57,56,61].map(v=>code('freezing',v))).toEqual(['SEV','SEV','SEV','MOD',undefined]);
 });
 it('shows the strongest severity in the overview and only the chosen hazard otherwise',()=>{
  const [LGT,MOD,SEV]=SEVERITIES.map(s=>s.color),hours=[hour([1,1,1,1,1],[95,56,3,3,3],[60,30,30,50,5])],layers=[ice([90,90,70,20,4])];
  expect(hazardCells(hours,layers,'all')).toEqual([SEV,MOD,MOD,SEV,'']);
  expect(hazardCells(hours,layers,'gust')).toEqual([SEV,LGT,LGT,SEV,'']);
  expect(hazardCells(hours,layers,'icing')).toEqual([MOD,MOD,MOD,LGT,'']);
  expect(hazardCells([hour([1],[95],[60])],[ice([4])],'icing')).toEqual(['']);
 });
 it('names large hazard areas on the map and leaves small or weak ones out',()=>{
  const lats=Array.from({length:60},(_,i)=>45+i*.04),lons=Array.from({length:60},(_,i)=>5+i*.06),grid={lats,lons},size=3600;
  const west=(value:number)=>Array.from({length:size},(_,i)=>i%60<30?value:0),h=hour(west(1),Array(size).fill(3),west(50)),spot=hour(west(1),Array.from({length:size},(_,i)=>i===5?95:3),Array(size).fill(0));
  const labels=hazardLabels(hazardField([h],[],'all'),grid);
  expect(labels.map(l=>l.text)).toEqual(['SEV GUST']);expect(labels[0].lon).toBeLessThan(6.8);
  expect(hazardLabels(hazardField([spot],[],'all'),grid)).toEqual([]);
  expect(hazardLabels(hazardField([hour(west(1),Array(size).fill(3),west(30))],[],'all'),grid)).toEqual([]);
  // Two hazards of equal severity in one area share one name; a weaker one is not mentioned.
  const both=(water:number)=>hazardLabels(hazardField([h],[ice(west(water))],'all'),grid).map(l=>l.text);
  expect(both(130)).toEqual(['SEV ICE + GUST']);expect(both(70)).toEqual(['SEV GUST']);
 });
});
describe('Fluggebietskarten: Punktwerte und Bild',()=>{
 it('writes heights, weather and icing layers plainly',()=>{
  expect([0,15,98,100,101,null].map(ceilingText)).toEqual(['unter 100 ft','1.500 ft','9.800 ft','≥ 10.000 ft','keine','–']);
  expect([45,3,66,null].map(weatherText)).toEqual(['Nebel','ohne',expect.stringContaining('Gefrierend'),'–']);expect([gustText(28),gustText(null)]).toEqual(['28','–']);
  const field=ice([20,0,null,50,7],[0,null,null,31,20],[45,null,null,120,30]);expect([0,1,2,3,4].map(i=>icingText(field,i))).toEqual(['Boden–4.500','keine','–','3.100–12.000','Spuren']);expect(icingText(undefined,0)).toBe('–');
 });
 it('maps cells north up, hatches missing ones and finds the nearest point',()=>{
  const grid={lats:[45,46,47],lons:[5,6]},p=flightPixels(['#010203','','',null,'#040506','#040506'],grid),pixel=(x:number,y:number)=>[...p.data.slice((y*p.width+x)*4,(y*p.width+x)*4+4)];
  expect(p.bounds).toEqual([[44.5,4.5],[47.5,6.5]]);expect(pixel(0,0)).toEqual([4,5,6,255]);expect(pixel(0,p.height-1)).toEqual([1,2,3,255]);expect(pixel(1,p.height-1)[3]).toBe(0);
  expect([flightCell(grid,46.4,5.6),flightCell(grid,48,5),flightCell(grid,45,4)]).toEqual([3,-1,-1]);
 });
});
