import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {mergeConnectedStation} from '../../src/connectedStation';

const line=(file:string,start:string)=>{const found=readFileSync(new URL(`../../${file}`,import.meta.url),'utf8').split('\n').find(row=>row.startsWith(start));if(!found)throw new Error(`fehlt: ${start}`);return found};
const observe=new Function([
 line('worker-src/00-core-observations.js','function number('),
 line('worker-src/30-push-events.js','function netatmoModuleKind('),
 line('worker-src/30-push-events.js','function netatmoObservation('),
 'return netatmoObservation'
].join('\n'))() as (payload:unknown,deviceId?:string,moduleId?:string,now?:number)=>any;

const NOW=Date.UTC(2027,0,1,12,0),at=(minutesAgo:number)=>NOW/1000-minutesAgo*60;
const station=(modules:any[],main:any={time_utc:at(5),Pressure:1018,Temperature:21.5,Humidity:40})=>({body:{devices:[{_id:'d',station_name:'Dach',place:{location:[11,47],altitude:1300},dashboard_data:main,modules}]}});
const outdoor=(age:number,extra:any={})=>({_id:'o',type:'NAModule1',dashboard_data:{time_utc:at(age),Temperature:-4,Humidity:80},...extra});
const rain=(age:number,data:any)=>({_id:'r',type:'NAModule3',dashboard_data:{time_utc:at(age),...data}});

describe('Netatmo: nur frische Außenmessungen',()=>{
 it('übernimmt keine Stunden alte Außentemperatur, nur weil die Basis frisch meldet',()=>{
  const result=observe(station([outdoor(300)]),'d',undefined,NOW);
  expect(result.temperature).toBeUndefined();
  expect(result.humidity).toBeUndefined();
  expect(result.pressure).toBe(1018);
 });
 it('verwirft nicht erreichbare Module',()=>{
  expect(observe(station([outdoor(5,{reachable:false})]),'d',undefined,NOW).temperature).toBeUndefined();
 });
 it('liefert ohne frisches Modul und ohne frische Basis keine Beobachtung und erfindet keine Zeit',()=>{
  expect(observe(station([outdoor(300)],{time_utc:at(300),Pressure:1018}),'d',undefined,NOW)).toBeNull();
 });
 it('nimmt nie die Innenraummessung als Außenwert',()=>{
  const indoor={_id:'i',type:'NAModule4',dashboard_data:{time_utc:at(5),Temperature:22,Humidity:45,CO2:600}};
  expect(observe(station([indoor]),'d','i',NOW).temperature).toBeUndefined();
 });
 it('führt Regen als Summe der letzten Stunde statt des letzten 5-Minuten-Werts',()=>{
  const result=observe(station([outdoor(5),rain(5,{Rain:0.1,sum_rain_1:2.4})]),'d',undefined,NOW);
  expect(result.precipitation).toBe(2.4);
  expect(result.precipitationMinutes).toBe(60);
 });
 it('lässt Regen ohne Stundensumme fehlen',()=>{
  const result=observe(station([outdoor(5),rain(5,{Rain:0.1})]),'d',undefined,NOW);
  expect(result.precipitation).toBeUndefined();
  expect(result.precipitationMinutes).toBeUndefined();
 });
 it('nennt je Feld die Zeit seines Moduls',()=>{
  const result=observe(station([outdoor(20),rain(5,{sum_rain_1:0})]),'d',undefined,NOW);
  expect(result.fieldObservedAt.temperature).toBe(new Date(at(20)*1000).toISOString());
  expect(result.fieldObservedAt.precipitation).toBe(new Date(at(5)*1000).toISOString());
 });
});

describe('Eigene Station über amtlicher Analyse',()=>{
 const official:any={name:'Analyse',timestamp:'2027-01-01T11:20:00.000Z',temperature:-2,humidity:70,dewPoint:-6.8,pressure:1022,pressureReference:'QFF',windSpeed:18,windGust:30,windDirection:270,windUnit:'kmh',precipitation:0.2,precipitationMinutes:10,temporalResolutionMinutes:10,
  fieldObservedAt:{temperature:'2027-01-01T11:20:00.000Z',pressure:'2027-01-01T11:20:00.000Z'},fieldTemporalResolutionMinutes:{precipitation:10},fieldSources:{temperature:[{provider:'DWD'}],pressure:[{provider:'DWD'}]}};
 const own:any={name:'Dach',timestamp:'2027-01-01T11:55:00.000Z',temperature:-4,humidity:80,precipitation:2.4,precipitationMinutes:60,windUnit:'kt',fieldObservedAt:{temperature:'2027-01-01T11:55:00.000Z'}};
 const merged:any=mergeConnectedStation(official,own);
 it('hängt eigenen Werten keine amtlichen Zeiten, Quellen oder Intervalle an',()=>{
  expect(merged.fieldObservedAt.temperature).toBe('2027-01-01T11:55:00.000Z');
  expect(merged.fieldSources.temperature).toBeUndefined();
  expect(merged.fieldTemporalResolutionMinutes.precipitation).toBeUndefined();
  expect(merged.precipitationMinutes).toBe(60);
 });
 it('lässt verbliebene amtliche Werte mit ihrer eigenen Zeit, Einheit und Druckreferenz',()=>{
  expect(merged.fieldObservedAt.pressure).toBe('2027-01-01T11:20:00.000Z');
  expect(merged.fieldObservedAt.windSpeed).toBe('2027-01-01T11:20:00.000Z');
  expect(merged.fieldSources.pressure).toEqual([{provider:'DWD'}]);
  expect([merged.windSpeed,merged.windUnit]).toEqual([18,'kmh']);
 });
 it('mischt keinen amtlichen Taupunkt zu eigener Temperatur',()=>expect(merged.dewPoint).toBeUndefined());
 it('ersetzt keinen MSL-bezogenen Druck durch einen ohne Bezug',()=>{
  expect(mergeConnectedStation(official,{...own,pressure:1018,pressureReference:'station'} as any).pressure).toBe(1022);
 });
 it('nimmt eigenen Wind vollständig samt Einheit',()=>{
  const windy:any=mergeConnectedStation(official,{...own,windSpeed:5} as any);
  expect([windy.windSpeed,windy.windGust,windy.windDirection,windy.windUnit]).toEqual([5,undefined,undefined,'kt']);
 });
 it('gibt die eigene Station unverändert zurück, wenn es keine amtliche gibt',()=>expect(mergeConnectedStation(null,own)).toBe(own));
});
