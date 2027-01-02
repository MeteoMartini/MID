import {describe,expect,it} from 'vitest';
import {shortTermProfileHourlyPoints} from '../../src/ForecastCockpit';
import {buildShortTermForecast} from '../../src/ShortTermForecast';
import {shortTermSignificantBrief} from '../../src/shortTermSignificantBrief';

const MIN=60000,at=(clock:string)=>Date.parse(`2027-01-02T${clock}:00Z`);
const format={from:(epoch:number)=>`ab ${new Date(epoch).toISOString().slice(11,16)}`,at:(epoch:number)=>`um ${new Date(epoch).toISOString().slice(11,16)}`,gust:(knots:number)=>`${knots} kt`};
const slot=(hour:string,precipitation:number)=>({epoch:at(hour),precipitationIntervalStartEpoch:at(hour),precipitationIntervalEndEpoch:at(hour)+60*MIN,precipitation,gust:15,weatherLabel:'Leichter Regen'});
describe('Kopfzeile und Wetterprofil',()=>{
 it('nennen denselben Beginn: auch eine sichtbare Spurmenge zählt',()=>{
  const text=shortTermSignificantBrief([slot('11:00',0),slot('12:00',.03),slot('13:00',.08),slot('14:00',0)],at('10:26'),format);
  expect(text).toContain('ab 12:00');expect(text).not.toContain('13:00 ·');
 });
 it('behandeln eine Menge unter der Diagrammgrenze weiter als trocken',()=>expect(shortTermSignificantBrief([slot('12:00',.004),slot('13:00',.2)],at('10:26'),format)).toContain('ab 13:00'));
});

describe('Wahrscheinlichkeit des angebrochenen Viertelstundenfensters',()=>{
 const state={temperature:4,dewPoint:0,humidity:75,cloud:60,lowCloud:40,isDay:1,code:3,precipitation:0,rain:0,showers:0,snowfall:0,wind:8,gust:17,direction:230,pressure:1000};
 const hours:any[]=['09','10','11','12','13'].map(hour=>({...state,probability:20,epoch:at(`${hour}:00`),time:`2027-01-02T${hour}:00`}));
 // Viertelstunden sind endgestempelt: 10:30 beschreibt 10:15–10:30.
 const rows=(probabilities:Record<string,number>):any[]=>Object.entries(probabilities).map(([clock,probability])=>({...state,probability,epoch:at(clock),time:`2027-01-02T${clock}`}));
 const quarters=rows({'10:30':94,'10:45':4,'11:00':5,'11:15':4,'11:30':10,'11:45':22,'12:00':30});
 const build=(now:string,minutes15=quarters)=>buildShortTermForecast(minutes15,hours,'UTC',at(now));
 it('übernimmt nicht den Wert eines fast vergangenen Fensters, sondern den der folgenden Viertelstunde',()=>{
  const points=build('10:26');
  expect(points[0]!.probability).toBe(4);
  expect(shortTermProfileHourlyPoints(hours,points,'UTC',at('10:26'))[0]!.probability).toBe(5);
 });
 it('behält den eigenen Wert, solange noch mindestens die Hälfte bevorsteht',()=>expect(build('10:20')[0]!.probability).toBe(94));
 it('behält ihn auch ohne Folgewert',()=>expect(build('10:26',rows({'10:30':94}))[0]!.probability).toBe(94));
});
