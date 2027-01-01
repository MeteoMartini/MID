import {describe,expect,it} from 'vitest';
import {classifyVisibilityPhenomenon,forecastVisibility} from '../../src/visibilityPhenomena';
import {formatForecastVisibility} from '../../src/weatherValueFormat';
import {shortTermFogNote,shortTermFogRisk} from '../../src/shortTermFogRisk';
import {applyForecastFusionHours,applyHyperlocalForecastHours,finalizeForecastHours} from '../../src/forecastFusion';
import {forecastLocalAnchorFromCurrent} from '../../src/forecastLocalAnchor';
import {mapHours,type Hour,type Weather} from '../../src/weather';

const v=(humidity:number,precipitation=0,snowfall=0,provider:unknown=24140)=>forecastVisibility({humidity,precipitation,snowfall,provider});
describe('Sichtweite der Vorhersage aus Feuchte und Niederschlag (Prüfung an 195 DWD-Stationen)',()=>{
 it('trifft die gemessenen Größenordnungen',()=>{
  expect(v(60)).toBeGreaterThan(40000);            // gemessen im Median 53 km
  expect(v(92)).toBeGreaterThan(10000);expect(v(92)).toBeLessThan(25000);   // 18 km
  expect(v(97)).toBeGreaterThan(2500);expect(v(97)).toBeLessThan(8000);     // 7 km
  expect(v(100)).toBeLessThan(1000);               // Nebel
 });
 it('fällt mit Schnee und starkem Regen, nicht durch Nieselmengen in trockener Luft',()=>{
  expect(v(93,1,.7)).toBeGreaterThan(1000);expect(v(93,1,.7)).toBeLessThan(4000);
  expect(v(93,1,.35)).toBeGreaterThan(v(93,1,.7));expect(v(93,1,.35)).toBeLessThan(v(93));
  expect(v(85,20)).toBeLessThan(2000);expect(v(75,.1)).toBeGreaterThan(20000);
 });
 it('übernimmt Nebel des Anbieters nur bei trockener Stunde und fast gesättigter Luft',()=>{
  expect(v(98,0,0,80)).toBe(900);expect(v(70,0,0,80)).toBeGreaterThan(20000);expect(v(98,1,.7,80)).not.toBe(900);
 });
 it('vertraut dem Nebel des Anbieters ab 900 m Höhe auch bei Schnee und geringerer Feuchte (7 Bergstationen)',()=>{
  const at=(elevation:number)=>forecastVisibility({humidity:85,precipitation:1,snowfall:.7,provider:140,elevation});
  expect(at(899)).toBeGreaterThan(1000);expect(at(900)).toBe(900);
  expect(forecastVisibility({humidity:85,precipitation:0,snowfall:0,provider:20000,elevation:1500})).toBeGreaterThan(10000);
 });
 it('erfindet ohne Feuchte oder Menge nichts und lässt Fehlendes fehlen',()=>{
  expect(forecastVisibility({humidity:undefined,precipitation:0,provider:6000})).toBe(6000);
  expect(forecastVisibility({humidity:90,precipitation:Number.NaN,provider:null})).toBeNaN();
  expect(forecastVisibility({temperature:5,dewPoint:5,precipitation:0})).toBeLessThan(1000);
 });
 it('zeigt Klassen statt scheinbar genauer Kilometer',()=>{
  expect([900,1000,3999,4000,9999,10000,19999,20000,50000].map(formatForecastVisibility)).toEqual(['unter 1 km','1–4 km','1–4 km','4–10 km','4–10 km','10–20 km','10–20 km','über 20 km','über 20 km']);
  expect([NaN,null,-1].map(formatForecastVisibility)).toEqual(['–','–','–']);
 });
});
const base=Date.UTC(2027,0,1,12),HOUR=3600000;
const weather=(extra:Record<string,number[]>={})=>{const time=Array.from({length:6},(_,i)=>new Date(base+i*HOUR).toISOString().slice(0,16)),all=(x:number)=>time.map(()=>x);return{latitude:50.4,longitude:6.4,elevation:600,timezone:'UTC',utc_offset_seconds:0,current:{},daily:{},hourly:{time,is_day:all(1),weather_code:all(3),temperature_2m:all(1),dew_point_2m:all(-2),relative_humidity_2m:all(80),cloud_cover:all(100),wind_speed_10m:all(5),wind_gusts_10m:all(9),apparent_temperature:all(0),wind_direction_10m:all(180),precipitation:all(0),rain:all(0),showers:all(0),snowfall:all(0),precipitation_probability:all(0),visibility:all(24140),...extra}} as unknown as Weather};
describe('Sichtweite, Wetterzustand und Messung passen zusammen',()=>{
 it('meldet keinen Nebel allein wegen einer zu niedrigen Anbietersicht',()=>{
  const hour=mapHours(weather({visibility:Array(6).fill(60),weather_code:Array(6).fill(45)}))[0];
  expect(hour.visibility).toBeGreaterThan(20000);expect(hour.code).toBe(3);expect(hour.providerVisibility).toBe(60);
 });
 it('reicht die Ortshöhe durch',()=>{
  const high=mapHours({...weather({visibility:Array(6).fill(140)}),elevation:1500} as Weather)[0];
  expect(high.visibility).toBe(900);expect(high.code).toBe(45);expect(finalizeForecastHours([high],[],{}).hours[0].visibility).toBe(900);
 });
 it('folgt nach der Fusion der endgültigen Feuchte und Menge',()=>{
  const hours=mapHours(weather()),changed=hours.map(hour=>({...hour,humidity:100,dewPoint:hour.temperature}));
  const final=finalizeForecastHours(changed,[],{}).hours;
  expect(final[0].visibility).toBeLessThan(1000);expect(final[0].code).toBe(45);
  expect(applyForecastFusionHours(hours,[],[],null)).toBe(hours);
 });
 it('zieht eine gemessene Sicht im Verhältnis heran und rutscht nie in Scheinnebel',()=>{
  const hours=mapHours(weather({relative_humidity_2m:[60,80,92,92,92,92],dew_point_2m:[-6,-2,-.2,-.2,-.2,-.2]})),anchor={active:true,sourceLabel:'Test',observed:{visibility:true},visibility:8000} as never;
  const local=applyHyperlocalForecastHours(hours,anchor,base);
  expect(local[0].visibility).toBeCloseTo(8000,-2);
  expect(local[1].visibility).toBeGreaterThan(8000);expect(local[1].visibility).toBeLessThan(hours[1].visibility);
  expect(Math.min(...local.map(hour=>hour.visibility))).toBeGreaterThan(5000);
 });
});
describe('Hinweis neben der Sichtweite',()=>{
 const point={code:3,visibility:30000,temperature:1,dewPoint:-4,humidity:70,wind:8,cloud:50,lowCloud:20,isDay:true,epoch:base,precipitation:0};
 const note=(extra:object)=>shortTermFogNote(shortTermFogRisk({...point,...extra}),{...point,...extra});
 it('schweigt ohne Befund und nennt sonst nur die Ursache',()=>{
  expect(note({})).toBe('');
  expect(note({visibility:3000,humidity:96,dewPoint:.5})).toBe('feuchter Dunst');
  expect(note({visibility:2000,humidity:96,dewPoint:.5,precipitation:1,code:73})).toBe('durch Schneefall');
  expect(note({visibility:2000,humidity:96,dewPoint:.5,precipitation:12,code:65})).toBe('durch Niederschlag');
  expect(note({visibility:400,humidity:100,dewPoint:1,code:45})).toBe('Nebel');
  expect(note({isDay:false,humidity:98,dewPoint:.8,wind:2})).toMatch(/^Nebelrisiko (gering|erhöht|hoch)$/);
 });
 it('verdeckt ein Nebelrisiko nicht durch feuchten Dunst derselben Feuchte',()=>{
  const night={...point,isDay:false,humidity:98,dewPoint:.7,wind:2};
  expect(shortTermFogRisk({...night,visibility:v(98)})).toEqual(shortTermFogRisk({...night,visibility:24000}));
  expect(shortTermFogRisk({...night,wind:12,visibility:v(98)}).kind).toBe('mist');
 });
 it('bleibt beim WMO-Vertrag für gemeldeten Dunst',()=>expect(classifyVisibilityPhenomenon({visibility:3000,humidity:90}).kind).toBe('mist'));
});
describe('Aktuelle Sichtweite ohne Messung',()=>{
 const current={interval:900,relative_humidity_2m:70,temperature_2m:3,dew_point_2m:-2,precipitation:0,snowfall:0,visibility:300} as never;
 it('folgt Feuchte und Niederschlagsrate statt der Anbietersicht',()=>{
  const at=(extra:object)=>forecastLocalAnchorFromCurrent(null,{...(current as object),...extra} as never).visibility;
  expect(at({})).toBeGreaterThan(20000);expect(at({relative_humidity_2m:100})).toBeLessThan(1000);
  expect(at({relative_humidity_2m:93,temperature_2m:0,precipitation:.25,snowfall:.175})).toBeCloseTo(v(93,1,.7),5);
 });
 it('folgt ohne Sichtmessung der gemessenen Feuchte',()=>{
  const hours=mapHours(weather()),anchor={active:true,sourceLabel:'Test',observed:{humidity:true},humidity:98} as never;
  const local=applyHyperlocalForecastHours(hours,anchor,base);
  expect(hours[0].visibility).toBeGreaterThan(20000);expect(local[0].visibility).toBeLessThan(10000);
 });
 it('hält einen Nebelcode des Modells in gesättigter Luft fest und verwirft ihn in trockener',()=>{
  const at=(humidity:number)=>mapHours(weather({visibility:Array(6).fill(5000),weather_code:Array(6).fill(45),relative_humidity_2m:Array(6).fill(humidity)}))[0];
  expect(at(98.5).code).toBe(45);expect(at(75).code).toBe(3);
 });
});
