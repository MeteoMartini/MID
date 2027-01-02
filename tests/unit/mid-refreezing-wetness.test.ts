import {describe,expect,it} from 'vitest';
import {formatDwdWarningDetail,summarizeDwdWarnings,summarizeDwdWarningsForDay,type DwdWarningSample} from '../../src/dwdWarnings';

const hour=(index:number,temperature:number,precipitation=0,extra:Partial<DwdWarningSample>={}):DwdWarningSample=>({epoch:Date.UTC(2027,0,2,index),time:`2027-01-02T${String(index).padStart(2,'0')}:00`,temperature,precipitation,rain:precipitation,showers:0,snowfall:0,code:precipitation>0?61:1,gust:5,...extra});
const ice=(rows:DwdWarningSample[],history:DwdWarningSample[]=[])=>summarizeDwdWarnings(rows,200,rows.length,history).filter(signal=>signal.kind==='ice');

describe('Glätte durch überfrierende Nässe',()=>{
 it('meldet Frost kurz nach Regen',()=>{
  const signals=ice([hour(0,2,0.6),hour(1,1),hour(2,-1),hour(3,-2)]);
  expect(signals).toHaveLength(1);
  expect(signals[0]!.level).toBe(1);
  expect(signals[0]!.validFrom).toBe(new Date(Date.UTC(2027,0,2,2)).toISOString());
  expect(signals[0]!.validTo).toBe(new Date(Date.UTC(2027,0,2,4)).toISOString());
  expect(formatDwdWarningDetail(signals[0]!)).toMatch(/überfrierende Nässe/);
 });
 it('nutzt die Stunden vor Beginn des Warnfensters',()=>{
  expect(ice([hour(2,-1)],[hour(0,2,0.6),hour(1,1)])).toHaveLength(1);
 });
 it('bleibt bei trockenem Frost still',()=>{
  expect(ice([hour(0,2),hour(1,-1),hour(2,-3)])).toHaveLength(0);
 });
 it('bleibt still, wenn der Regen lange vor dem Frost endete',()=>{
  expect(ice([hour(0,3,0.6),hour(1,3),hour(2,3),hour(3,2),hour(4,1),hour(5,-1)])).toHaveLength(0);
 });
 it('hält an, solange der Frost ununterbrochen bleibt',()=>{
  const rows=[hour(0,2,0.6),...[1,2,3,4,5,6,7].map(index=>hour(index,-1))];
  expect(ice(rows)[0]!.validTo).toBe(new Date(Date.UTC(2027,0,2,8)).toISOString());
 });
 it('behauptet nichts bei unbekanntem Niederschlag oder Zeitlücke',()=>{
  expect(ice([hour(0,2,Number.NaN),hour(1,-1)])).toHaveLength(0);
  expect(ice([hour(0,2,0.6),hour(9,-1)])).toHaveLength(0);
 });
 it('gilt auch in der Tagesbewertung für Regen vom Vorabend',()=>{
  const evening={...hour(23,2,0.8),epoch:Date.UTC(2027,0,1,23),time:'2027-01-01T23:00'};
  expect(summarizeDwdWarningsForDay([evening,hour(0,-1),hour(1,-2)],'2027-01-02',200).some(signal=>signal.kind==='ice')).toBe(true);
 });
});
