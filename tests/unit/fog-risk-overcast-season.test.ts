import {describe,expect,it} from 'vitest';
import {shortTermFogRisk} from '../../src/shortTermFogRisk';

const night={code:3,visibility:12000,temperature:4,dewPoint:3.8,humidity:98,wind:2,cloud:10,lowCloud:0,isDay:false,epoch:Date.UTC(2026,10,10,2)};
const july=Date.UTC(2026,6,10,2),january=Date.UTC(2026,0,10,2);
const nearly={...night,temperature:5,dewPoint:4,humidity:95,wind:4};

describe('Nebelrisiko unter Wolken und je Halbkugel',()=>{
 it('meldet fast gesättigte, windstille Luft auch unter geschlossener Bewölkung als erhöht',()=>{
  expect(shortTermFogRisk({...night,cloud:100,lowCloud:100})).toMatchObject({label:'erhöht',kind:'fog-risk'});
  expect(shortTermFogRisk({...night,cloud:100})).toMatchObject({label:'erhöht'});
 });
 it('bleibt unter Wolken unter der klaren Nacht',()=>expect(shortTermFogRisk(night).label).toBe('hoch'));
 it('macht aus Stratus mit mehr Wind oder weniger Feuchte weiter kein erhöhtes Risiko',()=>{
  expect(shortTermFogRisk({...nearly,cloud:100,lowCloud:100}).label).toBe('gering');
  expect(shortTermFogRisk({...night,cloud:100,lowCloud:100,wind:9}).score).toBe(0);
 });
 it('lässt den Tag unter Wolken unverändert ohne signifikantes Risiko',()=>expect(shortTermFogRisk({...night,isDay:true,cloud:100}).score).toBeLessThan(20));
 it('wendet den Sommerabschlag auf der Nordhalbkugel von Mai bis September an',()=>{
  expect(shortTermFogRisk({...nearly,epoch:july},48).label).toBe('gering');
  expect(shortTermFogRisk({...nearly,epoch:january},48).label).toBe('erhöht');
  expect(shortTermFogRisk({...nearly,epoch:july}).label).toBe('gering');
 });
 it('verschiebt ihn auf der Südhalbkugel um ein halbes Jahr',()=>{
  expect(shortTermFogRisk({...nearly,epoch:july},-35).label).toBe('erhöht');
  expect(shortTermFogRisk({...nearly,epoch:january},-35).label).toBe('gering');
 });
});
