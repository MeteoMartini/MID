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
 it('beginnt bei Schnee, Schneeregen und einem möglichen Wechsel früher',()=>{
  expect(dwd.word(.9,'Schnee · gemessen')).toBe('leicht');expect(dwd.word(1,'Schnee · gemessen')).toBe('mäßig');expect(dwd.word(5,'Regen/Schnee · gemessen')).toBe('stark');
  expect(dwd.word(1,'Wechsel zu Schnee möglich (Modell)')).toBe('mäßig');expect(dwd.word(1,'Wechsel zu Regen möglich (Modell)')).toBe('mäßig');
  for(const phase of ['Regen · gemessen','gefrierender Regen möglich (Modell)','Graupel/Hagel · gemessen','nicht bestimmt'])expect(dwd.word(5,phase)).toBe('mäßig');
 });
 const HOUR=3600000,draw=(max:number,texts?:Map<number,string>)=>renderToStaticMarkup(createElement(dwd.Levels,{max,texts,start:0,end:3*HOUR}));
 it('zeichnet im Diagramm nur Stufen, die in die Achse passen, und lässt Platz für ihre Namen',()=>{
  expect(draw(1)).toBe('');
  expect(draw(5)).toContain('mäßig');expect(draw(5)).not.toContain('stark');
  expect(draw(20)).toContain('mäßig');expect(draw(20)).toContain('>stark<');
  expect(draw(100)).toContain('sehr stark');expect(draw(100)).not.toContain('mäßig');
 });
 it('stuft die Linien beim Wechsel der Niederschlagsart ab und benennt jede Stufe einmal',()=>{
  const html=draw(5,new Map([[0,'Regen · gemessen'],[HOUR,'Regen · fortgeschrieben'],[1.5*HOUR,'Schnee · fortgeschrieben']]));
  expect(html).toContain('bottom:56px;left:0%;right:50%');          // Regen: mäßig ab 2,5 bis zur Hälfte
  expect(html).toContain('bottom:41.6px;left:50%;right:0%');        // Schnee: mäßig ab 1 danach
  expect(html).toContain('bottom:80px;left:50%;right:0%');          // Schnee: stark ab 5
  expect(html.match(/>mäßig</g)).toHaveLength(1);expect(html.match(/>stark</g)).toHaveLength(1);
 });
 it('führt den Namen nach rechts, wenn nur ein früherer Abschnitt die Stufe erreicht',()=>{
  expect(draw(2,new Map([[0,'Schnee · gemessen'],[2*HOUR,'Regen · fortgeschrieben']]))).toMatch(/leader" style="bottom:56px;left:66\.66+\d*%"><b>mäßig/);
 });
 it('zeigt in der Legende je vorhandener Art eine eigene Skala',()=>{
  const legend=(...texts:string[])=>renderToStaticMarkup(createElement(dwd.Legend,{texts:texts.length?new Map(texts.map((text,index)=>[index,text])):undefined}));
  for(const text of ['leicht','mäßig','ab 2,5','stark','ab 10','sehr stark','ab 50','mm/h'])expect(legend()).toContain(text);
  expect(legend()).not.toContain('Schnee');
  const snow=legend('Schnee · gemessen','Regen/Schnee · fortgeschrieben');
  expect(snow).toContain('ab 1<');expect(snow).toContain('ab 5<');expect(snow).not.toContain('sehr stark');
  const both=legend('Schnee · gemessen','Regen · gemessen');
  expect(both.match(/role="img"/g)).toHaveLength(2);expect(both).toContain('Regen in mm/h: leicht, mäßig ab 2,5');expect(both).toContain('Schnee in mm/h: leicht, mäßig ab 1, stark ab 5');
 });
});
