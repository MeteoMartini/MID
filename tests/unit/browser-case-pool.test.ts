import {expect,it} from 'vitest';
// @ts-expect-error plain script module
import {browserCaseLimit,browserCases,runBrowserCases} from '../../scripts/lib/browserCasePool.mjs';

it('covers the full product in order',()=>{
 expect(browserCases([1,2],['a','b'])).toEqual([[1,'a'],[1,'b'],[2,'a'],[2,'b']]);
});
it('runs every case exactly once and never more than the limit at a time',async()=>{
 let active=0,peak=0;const seen:number[]=[];
 await runBrowserCases([1,2,3,4,5],async(value:number)=>{peak=Math.max(peak,++active);await new Promise(resolve=>setTimeout(resolve,5));seen.push(value);active--},2);
 expect(seen.sort()).toEqual([1,2,3,4,5]);expect(peak).toBe(2);
});
it('fails with the original error and starts nothing afterwards',async()=>{
 const started:number[]=[],error=new Error('case 2');
 await expect(runBrowserCases([1,2,3,4,5,6],async(value:number)=>{started.push(value);await new Promise(resolve=>setTimeout(resolve,value===2?1:10));if(value===2)throw error},2)).rejects.toBe(error);
 expect(started).toEqual([1,2]);
});
it('fails even when the thrown value is falsy',async()=>{
 await expect(runBrowserCases([1],async()=>{throw undefined})).rejects.toBeUndefined();
});
it('bounds concurrency by the machine',()=>{expect([1,2,4,16].map(cpus=>browserCaseLimit(cpus,NaN))).toEqual([2,2,3,3]);expect(browserCaseLimit(2,3)).toBe(3)});
