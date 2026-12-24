import {beforeAll,describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';

let field:(stations:unknown[],target:{cloudCover?:number},elevation:number,urban:string)=>{value?:number};
beforeAll(async()=>{
 const source=readFileSync(new URL('../../src/weather.ts',import.meta.url),'utf8');
 const built=buildSync({stdin:{contents:`${source}\nexport {stationCloudField};`,resolveDir:fileURLToPath(new URL('../../src',import.meta.url)),loader:'ts'},bundle:true,format:'esm',platform:'node',write:false,logLevel:'error',define:{'import.meta.env':'{}'}});
 field=(await import(/* @vite-ignore */`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`)).stationCloudField;
});
const station=(distanceKm:number,cloudCover:number|undefined,minutes=20)=>({name:`S${distanceKm}`,stationId:String(distanceKm),provider:'DWD Open Data',networkClass:'official',distance:distanceKm*1000,height:100,cloudCover,trustFactor:99,timestamp:new Date(Date.now()-minutes*60000).toISOString()});
const at=(stations:unknown[],cloudCover?:number)=>field(stations,{cloudCover},100,'unknown').value;

describe('station cloud cover (#1045)',()=>{
 it('follows nearby reports instead of the model',()=>expect(at([station(6,100),station(12,87.5)],10)).toBeGreaterThan(80));
 it('fades to the model with distance and age',()=>{
  const near=at([station(8,100)],0)!,far=at([station(35,100)],0)!,remote=at([station(55,100)],0)!,old=at([station(8,100,74)],0)!;
  expect(near).toBeGreaterThan(far);expect(far).toBeGreaterThan(remote);expect(remote).toBeLessThan(10);expect(old).toBeLessThan(near);
 });
 it('keeps an observed clear sky as zero',()=>expect(at([station(5,0),station(9,0)],90)).toBeLessThan(20));
 it('never treats a missing report as clear',()=>{
  expect(at([station(5,undefined)],90)).toBeUndefined();
  expect(at([station(5,undefined),station(9,100)],90)).toBeGreaterThan(90);
 });
 it('uses the reports alone when the model value is missing',()=>expect(at([station(5,75)],undefined)).toBe(75));
});
