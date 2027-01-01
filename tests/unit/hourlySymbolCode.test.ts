import {describe,expect,it} from 'vitest';
import {mostSignificantHour} from '../../src/hourlySymbolCode';

const pick=(...codes:number[])=>mostSignificantHour(codes,code=>code);
describe('symbol of grouped hours',()=>{
 it.each([[66,80],[67,82],[56,81],[75,80],[65,80],[95,82],[95,86],[73,80],[45,3],[61,45]])('shows %i before %i in either order',(significant,other)=>{
  expect(pick(significant,other)).toBe(significant);
  expect(pick(other,significant)).toBe(significant);
 });
 it('keeps an unknown code from hiding a known one',()=>{
  expect(pick(Number.NaN,2)).toBe(2);
  expect(pick(200,66)).toBe(66);
 });
});
