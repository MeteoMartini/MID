import {describe,expect,it} from 'vitest';
import {mountainResortLinks} from '../../src/mountainResortLinks';
const at=(latitude:number,longitude:number,elevation=1400)=>({latitude,longitude,elevation});
describe('Links zum Skigebiet',()=>{
 it('ordnet Tal und nächstes Skigebiet zu, auch wenn der Berg näher am Nachbarn liegt',()=>{
  expect(mountainResortLinks([at(46.9,11.02,3000),at(46.967,11.007,1368)])?.name).toBe('Sölden');
  expect(mountainResortLinks([at(46.87,11.027,1907)])?.name).toBe('Gurgl');
 });
 it('zeigt anderswo nichts',()=>{
  expect(mountainResortLinks([at(47.49,11.1,708)])).toBeUndefined();
  expect(mountainResortLinks([at(NaN,NaN)])).toBeUndefined();
  expect(mountainResortLinks([])).toBeUndefined();
 });
 it('verweist nur verschlüsselt auf die Betreiberseiten',()=>{
  const links=mountainResortLinks([at(46.966,11.008)])!.links;
  expect(links.map(link=>link.label)).toEqual(['Lifte und Pisten','Schneebericht','Webcams']);
  for(const link of links)expect(new URL(link.url).origin).toBe('https://www.soelden.com');
 });
});
