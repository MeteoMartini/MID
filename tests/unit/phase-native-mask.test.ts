import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';

const source=readFileSync('worker-src/00-core-observations.js','utf8'),from=source.indexOf('async function dwdRucStaticPhaseGrid('),code=source.slice(from,source.indexOf('\n}',from)+2);
const record=(value:number)=>{const bytes=new Uint8Array(4);new DataView(bytes.buffer).setUint32(0,value,true);return bytes};
function grid(lookup:Record<number,number|null>){
 const spec={fields:['rain','snowfall_water_equivalent','graupel_water_equivalent'].map(name=>({name,unit:'mm',scale:.1})),times:['2026-12-26T09:00Z','2026-12-26T09:15Z']},meta={run:'2026-12-26T09:00Z',pointCount:10,lookup:{},rapid:{phase15:spec}};
 const names=['dwdRucStaticLatest','dwdRucRapidPhaseTimeIndex','dwdRucMetaTimestamp','dwdRucLookupOffset','dwdRucPhaseBoundedMap','dwdRucStaticLookupCache','dwdRucStaticRecord','dwdRucDecodeI16Record'];
 const run=Function(...names,`${code};return dwdRucStaticPhaseGrid`)(async()=>({base:'',meta}),()=>({index:0,stamp:Date.parse(spec.times[0])}),(value:{run:string})=>Date.parse(value.run),(_:unknown,__:number,lon:number)=>lon>90?null:lon*4,async(items:number[],map:(item:number)=>unknown)=>Promise.all(items.map(map)),new Map(),
  async(_:unknown,target:unknown,index:number)=>target===spec?new Uint8Array(1):lookup[index]===null?null:record(lookup[index]!),()=>({rain:[.4],snowfall_water_equivalent:[0],graupel_water_equivalent:[0]}));
 return run([50],[...new Set([...Object.keys(lookup).map(Number),99])],0,{},null) as Promise<{outside:boolean[];rain:number[];valid:number}|null>;
}

// RUC and ICON-D2 share one native grid. Asking the provider for D2 cells outside it used up its limit
// (Budapest and Warsaw, 2026-12-26) before ICON-EU could answer.
describe('native ICON-D2 mask for the precipitation type',()=>{
 it('separates confirmed outside cells from unknown ones',async()=>{
  const result=await grid({1:5,2:0xffffffff,3:null});
  expect(result!.outside).toEqual([false,true,false,true]);expect(result!.valid).toBe(1);expect(result!.rain.map(Number.isFinite)).toEqual([true,false,false,false]);
 });
 it('treats missing grid data as unknown',async()=>expect(await grid({99:null})).toBeNull());
 it('still reports the mask when no cell lies inside and never turns unknown into outside',async()=>{
  expect((await grid({2:0xffffffff}))!.outside).toEqual([true,true]);
 });
});
