import {availableParallelism} from 'node:os';

/**
 * Run independent browser cases with bounded concurrency. Every case keeps its own context,
 * assertions and time limits; the first failure stops new cases and is rethrown unchanged.
 */
export async function runBrowserCases(cases,run,limit=browserCaseLimit()){
 let next=0,failure;
 const worker=async()=>{while(!failure&&next<cases.length){const item=cases[next++];try{await run(item)}catch(error){failure??={error}}}};
 await Promise.all(Array.from({length:Math.min(limit,cases.length)},worker));
 if(failure)throw failure.error;
}
/** Cartesian product in declaration order. */
export const browserCases=(...axes)=>axes.reduce((rows,axis)=>rows.flatMap(row=>axis.map(value=>[...row,value])),[[]]);
/** Two cases on small machines, three where a core stays free for Vite. */
export function browserCaseLimit(cpus=availableParallelism(),override=Number(process.env.MID_BROWSER_CASE_LIMIT)){return Number.isInteger(override)&&override>0?override:cpus>=4?3:2}
