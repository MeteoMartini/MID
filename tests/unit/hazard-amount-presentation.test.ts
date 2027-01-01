import {afterEach,describe,expect,it,vi} from 'vitest';
import {officialAlertMetric} from '../../src/ForecastDisplayPrimitives';
import {seaStateLabel} from '../../src/seaState';
import {hazards,type Hour,type OfficialAlert} from '../../src/weather';

const metric=(event:string,description:string)=>officialAlertMetric({id:'x',event,headline:`Amtliche WARNUNG vor ${event}`,description} as unknown as OfficialAlert,'kn');
describe('official warning amounts',()=>{
 it.each([
  ['Es tritt Dauerregen auf. Dabei werden Niederschlagsmengen zwischen 40 l/m² und 60 l/m² erwartet. In Staulagen werden Mengen bis 80 l/m² erreicht.','40–60 mm · örtlich bis 80 mm'],
  ['Es werden Niederschlagsmengen zwischen 45 l/m² und 60 l/m² erwartet.','45–60 mm'],
  ['Es werden Mengen bis 50 l/m² erwartet.','bis 50 mm'],
  ['Nach bisher beobachteten Niederschlagsmengen von 35 bis 90 l/m² werden nochmals Mengen zwischen 40 l/m² und 60 l/m² erwartet.','40–60 mm'],
  ['Es fallen 30 bis 40 mm Regen.','30–40 mm'],
  ['Es tritt Dauerregen auf.',''],
 ])('reads DWD rain amounts: %s',(text,label)=>expect(metric('DAUERREGEN',text)).toBe(label));
 it.each([
  ['Es tritt leichter Schneefall mit Mengen zwischen 1 cm und 5 cm auf. In Staulagen werden Mengen bis 10 cm erreicht.','1–5 cm · örtlich bis 10 cm'],
  ['Es fallen 5 bis 10 cm Schnee, örtlich bis 15 cm.','5–10 cm · örtlich bis 15 cm'],
  ['Verbreitet wird es glatt. Örtlich fallen 1 cm bis 3 cm Neuschnee.','1–3 cm'],
 ])('separates widespread and local snowfall: %s',(text,label)=>expect(metric('SCHNEEFALL',text)).toBe(label));
 it('keeps decimals and thousands of the instruction out of the sentence split',()=>expect(metric('SCHNEEFALL','Es fallen 0,5 cm bis 2,5 cm Neuschnee.')).toBe('0,5–2,5 cm'));
});

describe('further official wording',()=>{
 it.each([
  ['SCHNEEFALL','Es tritt oberhalb 1000 m Schneefall mit Mengen zwischen 10 cm und 20 cm auf. In Staulagen werden Mengen über 20 cm erreicht.','10–20 cm · örtlich über 20 cm'],
  ['LEICHTER SCHNEEFALL','Es tritt oberhalb 1000 m leichter Schneefall mit Mengen zwischen 1 cm und 5 cm auf. In Staulagen werden Mengen über 10 cm erreicht.','1–5 cm · örtlich über 10 cm'],
  ['STURMBÖEN','Es treten oberhalb 1500 m Sturmböen mit Geschwindigkeiten zwischen 70 km/h (20 m/s, 38 kn, Bft 8) und 85 km/h (24 m/s, 47 kn, Bft 9) auf.','38–47 kt'],
  ['WINDBÖEN','Es treten Windböen mit Geschwindigkeiten bis 60 km/h (17 m/s, 33 kn, Bft 7) auf. In Schauernähe sowie in exponierten Lagen muss mit Sturmböen bis 70 km/h (20 m/s, 38 kn, Bft 8) gerechnet werden.','bis 33 kt · örtlich bis 38 kt'],
  ['NEBEL','Es tritt gebietsweise Nebel mit Sichtweiten unter 150 Metern auf.','Sicht ≤ 150 m'],
 ])('%s: %s',(event,text,label)=>expect(metric(event,text)).toBe(label));
 it('uses km/h of the official text directly',()=>expect(officialAlertMetric({event:'STURMBÖEN',headline:'',description:'Böen zwischen 70 km/h (20 m/s, 38 kn, Bft 8) und 85 km/h (24 m/s, 47 kn, Bft 9).'} as unknown as OfficialAlert,'kmh')).toBe('70–85 km/h'));
 it('keeps an English single gust value',()=>expect(officialAlertMetric({event:'Wind',headline:'',description:'Gusts 90 km/h.'} as unknown as OfficialAlert,'kmh')).toBe('bis 90 km/h'));
});

describe('automatic hazard values',()=>{
 afterEach(()=>vi.useRealTimers());
 const now=Date.UTC(2027,6,1,6),rows=(extra:(i:number)=>Partial<Hour>)=>Array.from({length:60},(_,i)=>({epoch:now+i*3_600_000,time:new Date(now+i*3_600_000).toISOString().slice(0,16),temperature:12,apparent:12,dewPoint:8,humidity:80,pressure:1015,wind:3,gust:5,direction:200,precipitation:0,rain:0,showers:0,snowfall:0,probability:0,code:3,cloud:80,lowCloud:20,visibility:20000,cape:0,isDay:true,uv:0,...extra(i)}) as unknown as Hour);
 const find=(kind:string,extra:(i:number)=>Partial<Hour>)=>{vi.useFakeTimers();vi.setSystemTime(now);return hazards(rows(extra)).find(item=>(item as {kind?:string}).kind===kind) as unknown as {displayMetric?:string;displayText?:string}|undefined};
 it('uses the DWD fog threshold of 150 m',()=>{
  const item=find('fog',i=>i>3&&i<9?{visibility:100,humidity:100,code:45}:{});
  expect(item?.displayMetric).toBe('Sicht unter 150 m');expect(item?.displayText).toContain('unter 150 m');
 });
 it('states frost in whole degrees without a hidden margin',()=>expect(find('frost',i=>i>3&&i<9?{temperature:-6.4}:{temperature:2})?.displayMetric).toBe('örtlich bis -7 °C'));
});

describe('WMO sea state code 3700',()=>it.each([[NaN,'–'],[.05,'glatt'],[.3,'ruhig'],[1,'leicht bewegt'],[2,'mäßig'],[3,'grob'],[4,'sehr grob'],[5.9,'sehr grob'],[6,'hoch'],[9,'sehr hoch'],[14.1,'außergewöhnlich schwer']])('%s m is %s',(height,label)=>expect(seaStateLabel(height as number)).toBe(label)));
