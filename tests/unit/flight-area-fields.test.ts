import {describe,expect,it} from 'vitest';
import {COLOUR_STATES,FOG,SEVERITIES,ceilingText,colourState,conditionCells,flightCell,flightPeriods,flightPixels,hazardAt,hazardCells,hazardField,hazardLabels,hazardSeverity,loadedTerms,strongestHazard,termGaps,thunderLabels,weatherText,type FlightHour,type FlightIcing,type FlightTurbulence} from '../../src/flightAreaFields';

const HOUR=3_600_000,run='2026-12-24T12:00:00+00:00',at=(hour:number)=>new Date(Date.parse(run)+hour*HOUR).toISOString().replace('.000Z','+00:00');
const ref=(hour:number,prefix='fa')=>({hour,time:at(hour),file:`icon-d2-${prefix}-${String(hour).padStart(3,'0')}.bin`,bytes:10,decodedBytes:20,encoding:'gzip-json',sha256:'a'.repeat(64)});
const range=(from:number,to:number,step=1)=>Array.from({length:Math.floor((to-from)/step)+1},(_,i)=>from+i*step);
const model=(extra={})=>({run,flightFrames:range(1,27).map(h=>ref(h)),flightIcingFrames:range(3,27,3).map(h=>ref(h,'fi')),...extra}) as never;
const hour=(ceiling:(number|null)[],weather:(number|null)[],gust:(number|null)[]=ceiling.map(()=>0))=>({ceiling,weather,gust}) as FlightHour;
const ice=(water:(number|null)[],base:(number|null)[]=water.map(()=>null),top:(number|null)[]=water.map(()=>null))=>({water,base,top}) as FlightIcing;

const rough=(turbulence:(number|null)[],cat=turbulence.map(():number|null=>0),shear=turbulence.map(():number|null=>0),extra={})=>({turbulence,turbulenceBase:turbulence.map(()=>20),turbulenceTop:turbulence.map(()=>65),cat,catBase:cat.map(()=>240),catTop:cat.map(()=>340),shear,...extra}) as FlightTurbulence;

describe('Fluggebietskarten: Zeitraum',()=>{
 it('covers the next nine hours and the nine after, each hour once',()=>{
  const [near,later]=flightPeriods(model(),Date.parse(at(4))+17*60_000);
  expect(near.hours.map(f=>f.hour)).toEqual(range(5,13));expect(near.turbulence).toEqual([]);
  expect(flightPeriods(model({flightTurbulenceFrames:range(3,27,3).map(h=>ref(h,'ft'))}),Date.parse(at(4)))[0].turbulence.map(f=>f.hour)).toEqual([6,9,12]);expect(later.hours.map(f=>f.hour)).toEqual(range(14,22));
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
  expect(hazardCells([hour([1,1],[null,3],[null,5])],[ice([null,0])],'all',[rough([null,0],[null,0],[null,0])])).toEqual([null,'']);
  // One hazard without a value at this point: nothing found is not the same as nothing there.
  expect(hazardCells([hour([1],[3],[5])],[ice([null])],'all',[rough([0])])).toEqual([null]);
  // A hazard without any term is named beside the map instead.
  expect(hazardCells([hour([1],[3],[5])],[],'all')).toEqual(['']);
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
 it('grades turbulence by EDR and low-level shear by the ICAO scale',()=>{
  const code=(kind:'turbulence'|'cat'|'shear',v:number|null)=>hazardSeverity(kind,v)?.code;
  for(const kind of ['turbulence','cat'] as const)expect([9,10,19,20,44,45,null].map(v=>code(kind,v))).toEqual([undefined,'LGT','LGT','MOD','MOD','SEV',undefined]);
  expect([29,30,49,50,89,90].map(v=>code('shear',v))).toEqual([undefined,'LGT','LGT','MOD','MOD','SEV']);
  const [LGT,MOD,SEV]=SEVERITIES.map(s=>s.color),calm=[hour([1,1,1],[3,3,3],[0,0,0])],data=[rough([50,5,null],[0,25,null],[0,0,30])];
  expect(hazardCells(calm,[],'turbulence',data)).toEqual([SEV,'',null]);expect(hazardCells(calm,[],'cat',data)).toEqual(['',MOD,null]);expect(hazardCells(calm,[],'shear',data)).toEqual(['','',LGT]);
  expect(hazardCells(calm,[],'all',data).slice(0,2)).toEqual([SEV,MOD]);
  // Published runs without the new fields: no data, never calm air.
  expect(hazardCells(calm,[],'turbulence')).toEqual([null,null,null]);
 });
 it('draws LGT faintly in the overview only, so that MOD and SEV stand out',()=>{
  const cells=hazardCells([hour([1,1,1,1],[3,3,3,3],[30,30,30,30])],[],'all');expect(cells[0]).toMatch(new RegExp('^'+SEVERITIES[0].color+'[0-9a-f]{2}$'));
  const p=flightPixels(cells,{lats:[45,46],lons:[5,6]});expect(p.data[3]).toBeLessThan(200);
 });
 it('names thunderstorm areas with coverage and echo top as on a significant weather chart',()=>{
  const lats=Array.from({length:60},(_,i)=>45+i*.04),lons=Array.from({length:60},(_,i)=>5+i*.06),grid={lats,lons},size=3600;
  const area=(share:number,top:number|null=250)=>({...hour(Array(size).fill(1),Array.from({length:size},(_,i)=>i%60<20&&i<1200&&i%10<share*10?95:3)),echoTop:Array(size).fill(top)}) as FlightHour;
  expect([.3,.6,.9].map(v=>thunderLabels([area(v)],grid).map(l=>l.text))).toEqual([['SEV CB ISOL · Echo FL250'],['SEV CB OCNL · Echo FL250'],['SEV CB FRQ · Echo FL250']]);
  // Coverage is that of the worst hour, not of all hours together; without an echo top the name stays short.
  expect(thunderLabels([area(.3,null),area(.3,null)],grid).map(l=>l.text)).toEqual(['SEV CB ISOL']);expect(thunderLabels([hour([1],[3])],{lats:[45,46],lons:[5,6]})).toEqual([]);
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
describe('Fluggebietskarten: Lücken innerhalb des Zeitraums',()=>{
 const color=(code:string)=>COLOUR_STATES.find(s=>s.code===code)!.color;
 it('never calls a cell free when one of the hours has no value there',()=>{
  const [LGT]=SEVERITIES.map(s=>s.color);
  expect(hazardCells([hour([1,1,1],[3,3,3],[5,30,5]),hour([1,1,1],[3,3,3],[null,null,6])],[],'gust')).toEqual([null,LGT,'']);
  // A known restriction stays as the least that is to be expected; the best state needs every hour.
  expect(conditionCells([hour([60,5,20],[3,3,3]),hour([null,null,60],[3,3,3])])).toEqual([null,color('YLO'),color('WHT')]);
  expect(conditionCells([hour([60,60],[3,45]),hour([60,null],[null,null])])).toEqual([null,FOG.cell]);
 });
 it('says at the point that the data are incomplete, and keeps what was found',()=>{
  const data={hours:[hour([1,1],[3,95],[5,5]),hour([1,1],[null,null],[5,5])],icing:[],turbulence:[]},at=(kind:Parameters<typeof hazardAt>[0],cell:number,extra={})=>{const h=hazardAt(kind,{...data,...extra},cell);return [h.level,h.partial]};
  expect([at('thunder',0),at('thunder',1),at('gust',0)]).toEqual([[0,true],[3,true],[0,false]]);
  // Whole hours without a file count as well, each for its own source.
  expect(at('gust',0,{gaps:{hours:2,icing:0,turbulence:0}})).toEqual([0,true]);expect(at('gust',0,{gaps:{hours:0,icing:6,turbulence:9}})).toEqual([0,false]);
  expect(strongestHazard({hours:[hour([1],[3],[5])],icing:[ice([0])],turbulence:[rough([0])]},0)).toEqual({level:0,missing:false});
  expect(strongestHazard({hours:[hour([1],[3],[5])],icing:[ice([0])],turbulence:[rough([0])],gaps:{hours:0,icing:6,turbulence:0}},0)).toEqual({level:0,missing:true});
 });
 it('counts the hours without a term at most one hour away',()=>{
  const start=Date.parse(at(0)),times=range(1,9).map(h=>start+h*HOUR),term=(h:number)=>({time:at(h)});
  const gaps=(hours:number[],layers:number[])=>termGaps({hours:hours.map(term),icing:layers.map(term),turbulence:[]} as never,times);
  expect(gaps(range(1,9),[0,3,6,9])).toEqual({hours:0,icing:0,turbulence:9});expect(gaps([1,2,3],[6])).toEqual({hours:6,icing:6,turbulence:9});
 });
 it('uses every field that arrives and reports the others',async()=>{
  const load=(n:number)=>n===2?Promise.reject(new Error('Prüfsumme ungültig')):Promise.resolve(n*10);
  expect(await loadedTerms([1,2,3],load)).toEqual({values:[10,30],errors:['Prüfsumme ungültig']});expect(await loadedTerms([],load)).toEqual({values:[],errors:[]});
 });
 it('names the coverage of thunderstorms only where missing cells cannot change it',()=>{
  const lats=Array.from({length:60},(_,i)=>45+i*.04),lons=Array.from({length:60},(_,i)=>5+i*.06),grid={lats,lons},size=3600;
  const area=(share:number,unknown:number)=>hour(Array(size).fill(1),Array.from({length:size},(_,i)=>{const n=i%10/10;return i%60<20&&i<1200?n<share?95:n<share+unknown?null:3:3})),names=(share:number,unknown:number)=>thunderLabels([area(share,unknown)],grid).map(l=>l.text);
  expect([names(.4,.4),names(.4,0),names(.2,.2),names(.5,.1),names(.8,.2)]).toEqual([['SEV CB'],['SEV CB ISOL'],['SEV CB ISOL'],['SEV CB OCNL'],['SEV CB FRQ']]);
 });
 it('knows every WMO code for a thunderstorm at the time of observation',()=>{expect([17,29,91,94,95,96,97,98,99].filter(c=>hazardSeverity('thunder',c))).toEqual([17,95,96,97,98,99])});
});
describe('Fluggebietskarten: Punktwerte und Bild',()=>{
 it('writes heights, weather and icing layers plainly',()=>{
  expect([0,15,98,100,101,null].map(ceilingText)).toEqual(['unter 100 ft','1.500 ft','9.800 ft','≥ 10.000 ft','keine','–']);
  expect([45,3,66,null].map(weatherText)).toEqual(['Nebel','ohne',expect.stringContaining('Gefrierend'),'–']);
  const text=(field?:FlightIcing)=>[0,1,2,3,4].map(i=>{const h=hazardAt('icing',{hours:[],icing:field?[field]:[],turbulence:[]},i);return `${h.level} ${h.value} ${h.where}`});
  expect(text(ice([20,0,null,150,7],[0,null,null,31,20],[45,null,null,120,30]))).toEqual(['1 0,20 g/m³ Boden–4.500 ft','0 keine ','-1 – ','3 1,50 g/m³ 3.100–12.000 ft','0 Spuren ']);expect(text()[0]).toBe('-1 – ');
 });
 it('gives severity, value and height of every hazard at one point',()=>{
  const data={hours:[{...hour([1,1],[95,3],[36,null]),echoTop:[250,0]} as FlightHour],icing:[],turbulence:[rough([24,4],[21,3],[52,null])]},at=(kind:Parameters<typeof hazardAt>[0],cell=0)=>{const h=hazardAt(kind,data,cell);return [h.severity?.code,h.value,h.where]};
  expect(at('turbulence')).toEqual(['MOD','EDR 0,24','2.000–6.500 ft']);expect(at('turbulence',1)).toEqual([undefined,'EDR 0,04','']);
  expect(at('cat')).toEqual(['MOD','EDR 0,21','FL240–340']);expect(at('shear')).toEqual(['MOD','5,2 kt/100 ft','bis 2.000 ft']);expect(at('shear',1)).toEqual([undefined,'–','']);
  expect(at('thunder')).toEqual(['SEV','Gewitter','Echo bis FL250']);expect(at('gust')).toEqual(['MOD','36 kt','']);
  // The strongest term of several counts, with its own height.
  const later=rough([46]);later.turbulenceTop=[90];expect(hazardAt('turbulence',{hours:[],icing:[],turbulence:[rough([24]),later]},0).where).toBe('2.000–9.000 ft');
  expect(strongestHazard(data,0)).toEqual({level:3,missing:true});expect(strongestHazard({hours:[],icing:[],turbulence:[]},0)).toEqual({level:-1,missing:true});
 });
 it('maps cells north up, hatches missing ones and finds the nearest point',()=>{
  const grid={lats:[45,46,47],lons:[5,6]},p=flightPixels(['#010203','','',null,'#040506','#040506'],grid),pixel=(x:number,y:number)=>[...p.data.slice((y*p.width+x)*4,(y*p.width+x)*4+4)];
  expect(p.bounds).toEqual([[44.5,4.5],[47.5,6.5]]);expect(pixel(0,0)).toEqual([4,5,6,255]);expect(pixel(0,p.height-1)).toEqual([1,2,3,255]);expect(pixel(1,p.height-1)[3]).toBe(0);
  expect([flightCell(grid,46.4,5.6),flightCell(grid,48,5),flightCell(grid,45,4)]).toEqual([3,-1,-1]);
 });
});
