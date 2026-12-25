import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {PeriodChart,periodBand,periodLine,periodRuns} from '../../src/design-recoding/PeriodChart';
import {EvidenceValues} from '../../src/design-recoding/Evidence';

const x=(index:number)=>index*10,y=(value:number)=>value;
describe('period chart',()=>{
 it('ends every run at a gap and keeps a measured zero',()=>{
  const values=[1,0,null,3,4];
  expect(periodRuns(5,index=>values[index]!==null)).toEqual([[0,1],[3,4]]);
  expect(periodLine(values,x,y)).toBe('M 0 1 L 10 0 M 30 3 L 40 4');
 });
 it('never bridges missing, non-finite or inverted ranges',()=>{
  expect(periodBand([1,Number.NaN,1,5],[2,3,2,1],x,y)).toBe('M 0 1 L 0 2 M 20 1 L 20 2');
 });
 it('names missing periods for assistive technology instead of showing zero',()=>{
  const html=renderToStaticMarkup(createElement(PeriodChart,{label:'Test',periods:[{id:'2026-11-01',label:'Nov. 26'},{id:'2026-12-01',label:'Dez. 26'}],series:[{id:'t',label:'Mittel',color:'red',format:(value:number)=>`${value} K`,points:[{mean:0},{mean:null}]}],scale:{low:-1,high:1,ticks:[1,0,-1]},tickLabel:String,zeroLine:true}));
  expect(html).toContain('Nov. 26: Werte anzeigen');expect(html).toContain('Dez. 26: keine Daten, Datenlücke');
  expect(html.match(/<circle/g)).toHaveLength(1);
 });
 it('offers reading aids without hover',()=>{
  const html=renderToStaticMarkup(createElement(EvidenceValues,{items:[{id:'a',label:'Brier',value:'0,1',hint:'Niedriger ist besser.'}]}));
  expect(html).toContain('<summary>Einordnung</summary>');expect(html).not.toContain('title=');
 });
});
