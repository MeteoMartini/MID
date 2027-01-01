import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {radarNowcastScale} from '../../src/radarNowcastScale';
import {precipitationIntensityDescriptor} from '../../src/precipitation';
import {radarRateColor} from '../../src/radarColorTables';

const dwd=radarNowcastScale('dwd');
describe('Farben des Radar-Nowcasts',()=>{
 it('nutzt für DWD die Farbtabelle des DWD-Radarbilds (WMS-Stil radar_rv_product_1x1km_ger, 01.01.2027)',()=>{
  expect([.1,.2,.4,1,2,3,5,7.5,10,15,30,45,75,100,150].map(dwd.color)).toEqual(['#33ffff','#1acc9a','#019934','#4db31b','#99cc01','#cce601','#ffff01','#ffc401','#ff8901','#ff4501','#fe0000','#e5004c','#cc0098','#6600cb','#0000fe']);
  expect(dwd.color(9.99)).toBe('#ffc401');expect(dwd.color(.06)).toBe('#33ffff');expect(dwd.color(400)).toBe('#0000fe');
 });
 it('nutzt für OPERA dieselben Farben wie das OPERA-Bild der Karte',()=>{
  const scale=radarNowcastScale('opera');
  for(const rate of [.1,.5,2.5,7,20,60]){const [r,g,b]=radarRateColor(rate);expect(scale.color(rate)).toBe(`#${[r,g,b].map(part=>part.toString(16).padStart(2,'0')).join('')}`)}
 });
});
describe('Beginn der Stufen',()=>{
 it('folgt dem DWD-Wetterlexikon und stimmt appweit überein',()=>{
  for(const [rate,word] of [[2.49,'leicht'],[2.5,'mäßig'],[9.99,'mäßig'],[10,'stark'],[49.9,'stark'],[50,'sehr stark']] as const){
   expect(dwd.word(rate)).toBe(word);expect(precipitationIntensityDescriptor('rain',rate,0)?.label).toBe(word);
  }
 });
 it('beginnt bei Schnee und Schneeregen früher',()=>{
  expect(dwd.word(.9,'Schnee · gemessen')).toBe('leicht');expect(dwd.word(1,'Schnee · gemessen')).toBe('mäßig');expect(dwd.word(5,'Regen/Schnee · gemessen')).toBe('stark');
  expect(dwd.word(5,'Regen · gemessen')).toBe('mäßig');expect(dwd.word(5,'gefrierender Regen · Modell')).toBe('mäßig');
  expect(precipitationIntensityDescriptor('sleet',1,0)?.label).toBe('mäßig');
 });
 it('zeichnet im Diagramm nur Stufen, die in die Achse passen, und lässt Platz für ihre Namen',()=>{
  const lines=(max:number)=>renderToStaticMarkup(createElement(dwd.Levels,{max}));
  expect(lines(1)).toBe('');
  expect(lines(5)).toContain('mäßig');expect(lines(5)).not.toContain('stark');
  expect(lines(20)).toContain('mäßig');expect(lines(20)).toContain('>stark<');
  expect(lines(100)).toContain('sehr stark');expect(lines(100)).not.toContain('mäßig');
 });
 it('nennt in der Legende Farben, Beginn jeder Stufe und die Schneeregel nur bei Bedarf',()=>{
  const html=renderToStaticMarkup(createElement(dwd.Legend,{texts:undefined}));
  for(const text of ['leicht','mäßig','ab 2,5','stark','ab 10','sehr stark','ab 50','mm/h'])expect(html).toContain(text);
  expect(html).not.toContain('Schnee');
  expect(renderToStaticMarkup(createElement(dwd.Legend,{texts:new Map([[1,'Schnee · gemessen'],[2,'Regen · gemessen']])}))).toContain('mäßig ab 1, stark ab 5 mm/h');
 });
 it('verlegt Linien und Skala bei durchgehendem Schnee auf die Schneegrenzen',()=>{
  const texts=new Map([[1,'Schnee · gemessen'],[2,'Regen/Schnee · fortgeschrieben']]),legend=renderToStaticMarkup(createElement(dwd.Legend,{texts})),lines=renderToStaticMarkup(createElement(dwd.Levels,{max:2,texts}));
  expect(legend).toContain('ab 1<');expect(legend).toContain('ab 5<');expect(legend).not.toContain('sehr stark');
  expect(lines).toContain('mäßig');expect(renderToStaticMarkup(createElement(dwd.Levels,{max:2}))).toBe('');
 });
});
