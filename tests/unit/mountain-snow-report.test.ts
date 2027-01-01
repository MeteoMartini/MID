import {describe,expect,it} from 'vitest';
import {currentMountainSnowReport,mountainSnowOutlook,mountainSnowPast,validMountainSnowReport,type MountainSnowStation} from '../../src/mountainSnowReport';
const H=3600000,now=Date.UTC(2026,11,25,20,20);
const station=(patch:Partial<MountainSnowStation>={}):MountainSnowStation=>({id:'T1',name:'Giggijoch',provider:'LWD',url:'https://lawinen.report',license:'CC BY 4.0',kind:'automatic',lat:47,lon:11,elevation:2500,distanceKm:1,series:[[now-7*24*H-3*H,60],[now-H,90]],...patch});
const hours=(temperature:number|((h:number)=>number),snowfall:number|((h:number)=>number|null),from=-72,to=167)=>Array.from({length:to-from+1},(_,i)=>{const h=from+i,at=(v:typeof temperature|typeof snowfall)=>typeof v==='function'?v(h):v;return{epoch:Math.floor(now/H)*H+h*H,temperature:at(temperature) as number,snowfall:(at(snowfall)??NaN) as number}});

describe('Entwicklung der gemessenen Schneehöhe',()=>{
 it('setzt sich ohne Neuschnee und Tauwetter nur langsam',()=>{
  const result=mountainSnowOutlook(station(),2500,hours(-8,0),now)!;
  expect(result.days[1].value).toBeCloseTo(90*(1-.012),0);
  expect(result.days[7].value).toBeCloseTo(90*(1-.012)**7,0);
  expect(result.days[7].high-result.days[7].low).toBeGreaterThan(result.days[1].high-result.days[1].low);
 });
 it('rechnet Neuschnee nicht voll auf die Schneehöhe an',()=>{
  const result=mountainSnowOutlook(station(),2500,hours(-8,h=>h>0&&h<=24?1:0),now)!;
  expect(result.days[1].value).toBeGreaterThan(90+.74*24-2);expect(result.days[1].value).toBeLessThan(90+24);
 });
 it('taut bei Plusgraden, wird aber nie negativ',()=>{
  const result=mountainSnowOutlook(station({series:[[now-H,5]]}),2500,hours(8,0),now)!;
  expect(result.days[3].value).toBe(0);expect(result.days[3].low).toBe(0);
 });
 it('rechnet die Temperatur auf die Höhe der Messstation um',()=>{
  const warm=mountainSnowOutlook(station({elevation:2200}),2500,hours(-1,0),now)!,cold=mountainSnowOutlook(station({elevation:2500}),2500,hours(-1,0),now)!;
  expect(warm.days[7].value).toBeLessThan(cold.days[7].value);
 });
 it('rechnet ab dem Messzeitpunkt und nicht erst ab jetzt',()=>{
  const snow=hours(-8,h=>h>-30&&h<=0?1:0),old=mountainSnowOutlook(station({series:[[now-38*H,40]]}),2500,snow,now)!;
  expect(old.days[1].value).toBeGreaterThan(55);
 });
 it('gibt bei Lücken und fehlendem Vorlauf keine Zahl aus',()=>{
  const gap=mountainSnowOutlook(station(),2500,hours(-8,h=>h===30?null:0),now)!;
  expect(gap.days[1]).toBeDefined();expect(gap.days[3]).toBeUndefined();expect(gap.days[7]).toBeUndefined();
  expect(mountainSnowOutlook(station({series:[]}),2500,hours(-8,0),now)).toBeUndefined();
  expect(mountainSnowOutlook(station({series:[[now-60*H,40]]}),2500,hours(-8,0,-24),now)).toBeUndefined();
 });
 it('nimmt für „vor 7 Tagen“ nur eine Messung nahe diesem Zeitpunkt',()=>{
  expect(mountainSnowPast(station(),now,7)).toBe(60);
  expect(mountainSnowPast(station({series:[[now-5*24*H,60],[now-H,90]]}),now,7)).toBeUndefined();
 });
});
describe('Prüfung der Worker-Antwort',()=>{
 const raw=()=>({schema:'mid-mountain-snow-v1',levels:[station(),null],nearby:[station({id:'T2'})],unavailable:[]});
 it('übernimmt gültige Stationen und fehlende Höhenstufen',()=>{
  const report=validMountainSnowReport(raw(),2)!;expect(report.levels[0]?.name).toBe('Giggijoch');expect(report.levels[1]).toBeNull();expect(report.nearby).toHaveLength(1);
 });
 it('verwirft falsches Schema, falsche Anzahl und unplausible Werte',()=>{
  expect(validMountainSnowReport({...raw(),schema:'x'},2)).toBeUndefined();expect(validMountainSnowReport(raw(),3)).toBeUndefined();
  expect(validMountainSnowReport({...raw(),levels:[station({series:[[now,-4]]}),null]},2)!.levels[0]).toBeNull();
  expect(validMountainSnowReport({...raw(),levels:[station({url:'javascript:alert(1)'}),null]},2)!.levels[0]).toBeNull();
 });
 it('prüft aktuelle Stationswerte einzeln und lässt ältere Antworten ohne sie zu',()=>{
  const place={name:'Giggijoch',elevation:2532,epoch:now},temperature={...place,value:1.7,humidity:30},wind={...place,value:12,gust:null};
  expect(validMountainSnowReport(raw(),2)!.conditions).toEqual([{},{}]);
  expect(validMountainSnowReport({...raw(),conditions:[{temperature,wind},{temperature:{...temperature,value:'x'}}]},2)!.conditions).toEqual([{temperature,wind:{...place,value:12}},{}]);
 });
});

describe('Alter der Messwerte bei der Anzeige',()=>{
 const place={name:'Giggijoch',elevation:2532},report=(ageH:number,maxAgeH:number)=>validMountainSnowReport({schema:'mid-mountain-snow-v1',levels:[station({maxAgeH,series:[[now-ageH*H,90]]}),null],nearby:[station({id:'T2',maxAgeH,series:[[now-ageH*H,0]]})],unavailable:[],conditions:[{temperature:{...place,epoch:now-2.9*H,value:-4},wind:{...place,epoch:now-H,value:12}}]},2)!;
 for(const maxAgeH of [6,36,60,72])it(`beendet einen Wert nach ${maxAgeH} h auch aus dem Zwischenspeicher`,()=>{
  const cached=report(maxAgeH-.1,maxAgeH);
  expect(currentMountainSnowReport(cached,now).levels[0]?.series.at(-1)?.[1]).toBe(90);expect(currentMountainSnowReport(cached,now).nearby).toHaveLength(1);
  const later=currentMountainSnowReport(cached,now+.2*H);expect(later.levels).toEqual([null,null]);expect(later.nearby).toHaveLength(0);
 });
 it('lässt nur die abgelaufene Temperatur weg und behält den gültigen Wind',()=>{
  expect(Object.keys(currentMountainSnowReport(report(1,6),now).conditions[0])).toEqual(['temperature','wind']);
  expect(Object.keys(currentMountainSnowReport(report(1,6),now+.2*H).conditions[0])).toEqual(['wind']);
 });
});
