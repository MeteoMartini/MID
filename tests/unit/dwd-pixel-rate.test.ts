import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';

const worker=readFileSync(new URL('../../worker.js',import.meta.url),'utf8');
const part=(from:string,to:string)=>worker.slice(worker.indexOf(from),worker.indexOf(to));
const {rate,label}=new Function(`${part('function radarRateLabel','function normaliseDwdRate')}${part('const DWD_RV_PIXEL_RATES','function precipitationCentroid')};return{rate:dwdPixelRate,label:radarRateLabel}`)() as {rate:(r:number,g:number,b:number,a:number)=>number;label:(rate:number)=>string};
// WMS-Legende des DWD für radar_rv_product_1x1km_ger und Niederschlagsradar, gelesen am 01.01.2027: Farbe, Klasse in mm/h.
const CLASSES:[string,number,number][]=[['33ffff',.1,.2],['1acc9a',.2,.4],['019934',.4,1],['4db31b',1,2],['99cc01',2,3],['cce601',3,5],['ffff01',5,7.5],['ffc401',7.5,10],['ff8901',10,15],['ff4501',15,30],['fe0000',30,45],['e5004c',45,75],['cc0098',75,100],['6600cb',100,150],['0000fe',150,Infinity]];
const rgb=(hex:string)=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)) as [number,number,number];

describe('DWD-Radarfarben im Worker',()=>{
 it.each(CLASSES)('liest #%s als Rate innerhalb ihrer Klasse',(hex,low,high)=>{
  const value=rate(...rgb(hex),255);expect(value).toBeGreaterThanOrEqual(low);expect(value).toBeLessThan(high);
 });
 it('hält die violette Abdeckungsgrenze, Flächen ohne Daten und Leerflächen nicht für Regen',()=>{
  for(const [hex,alpha] of [['fb00ff',255],['fc00ff',223],['d822db',157],['d22bd4',143],['7e7e7e',77],['ffffff',0]] as const)expect(rate(...rgb(hex),alpha),hex).toBe(0);
 });
 it('nennt die Stufen wie der Rest der App',()=>{
  expect([.05,.1,2.4,2.5,9.9,10,49,50].map(label)).toEqual(['kein messbarer Niederschlag','leicht','leicht','mäßig','mäßig','stark','stark','sehr stark']);
 });
});
