export const MAP_BROWSER_WIDTHS=Object.freeze([320,390,412,844,1024,1440]);
/** Partition complete cases, keeping expensive desktop themes within the fixed job budget. */
export function mapBrowserCases(shard=''){
 const cases=MAP_BROWSER_WIDTHS.flatMap(width=>['light','dark'].flatMap(theme=>['next','classic'].map(design=>({width,theme,design}))));
 if(!shard)return cases;
 const match=/^([1-3])\/3$/.exec(shard);if(!match)throw Error('Invalid map browser shard: '+shard);
 const group=Number(match[1]);
 // Keep every 6x2x2 browser case; measured CI runtimes require balanced heavy shards.
 const caseGroup=row=>{
  // Source49021160867: shard3 reached780s during its fourth desktop case;
  // shards1/2 completed565s/395s. Keep each mobile theme pair together and
  // distribute the complete desktop themes without changing any assertion.
  if(row.width===844)return row.theme==='dark'?2:1;
  // 49477802721, 49498151366 and 49500568344: swap exactly one
  // complete sequential desktop case in each direction. 3/3 was the
  // longest map job on all three original runs; no mobile pairs, memory
  // probe, surroundings, concurrency or test budgets change. Native A/B
  // of this new assignment is still required.
  if(row.width===1024)return row.theme==='light'&&row.design==='next'?3:2;
  if(row.width===412&&row.theme==='dark')return 1;
  if(row.width===1440)return row.theme==='light'&&row.design==='classic'?1:3;
  return MAP_BROWSER_WIDTHS.indexOf(row.width)%3+1;
 };
 return cases.filter(row=>caseGroup(row)===group);
}
/** Software-GPU browser fixtures are memory/renderer intensive.
 * Never run four mobile MapLibre contexts in a single process. Every case remains mandatory. */
export function mapBrowserCaseConcurrency(width){
 if(!Number.isInteger(width)||width<=0)throw new RangeError('Invalid map browser width: '+width);
 return width>=1024?1:2;
}
export function mapBrowserWidths(shard=''){return [...new Set(mapBrowserCases(shard).map(row=>row.width))]}

/** Unsharded revision keeps the full matrix through individually bounded existing shards. */
export function mapBrowserRunPlan(shard=''){
 const groups=shard?[shard]:['1/3','2/3','3/3'];
 const key=row=>`${row.width}/${row.theme}/${row.design}`;
 const assigned=groups.flatMap(mapBrowserCases).map(key),expected=mapBrowserCases(shard).map(key);
 if(assigned.length!==expected.length||new Set(assigned).size!==assigned.length||expected.some(k=>!assigned.includes(k)))throw Error('Map browser run plan must preserve every case exactly once');
 return groups;
}

/** Source #47391549368 attempts 1/2: 1/3 reached the 13m cap;
 * move 1024 dark/classic 1→2, 1024 light/classic 3→2 and
 * 1440 dark/classic 2→3. Preserve all 24 cases in 9/8/7 groups
 * and the original 20 memory cycles on 1/3. Native timing remains to be verified.
 * #47819061187 rebalance: desktop light/classic 2->3 gives 9/7/8 cases;
 * all assertions, engine, concurrency and step budgets stay unchanged.
 * #48094326570: 412 dark pair 3->1 and 1440 dark/classic 3->2;
 * 11/8/5 complete cases, unchanged 20-cycle memory probe and 780s limit.
 * No removed viewport, reduced assertions, changed browser timeout,
 * synthetic success, or removed release/installer gate. */
export function mapBrowserMemoryProbe(shard=''){
 mapBrowserCases(shard); // reject unknown groups before selecting any work
 return shard===''||shard==='1/3';
}

/** Surroundings uses the next design at every assigned mobile/tablet width. */
export function mapBrowserSurroundingsCases(cases){
 return cases.filter(row=>row.design==='next'&&row.width<1024);
}

// 12 Dec 2026: 10/10/4 complete cases, unchanged concurrency and780s step cap.

// 13 Dec 2026 Source49152831805/1: 2/3 passed nine cases then hit780s
// while1440 dark/classic was running. Group3 passed all four cases in409s.
// Move that entire final desktop case2->3:10/9/5 exact cases, same assertions,
// single desktop context,20 memory cycles on1/3 and unchanged780s step cap.

// 14 Dec 2026 Source49332000734/1: 1/3 completed all ten matrix cases,
// including1440 dark/next in179.3s, then reached780s during its mandatory
// isolated390px20-cycle memory probe. 3/3 completed its full five-case suite
// in416.0s. Move the entire1440 dark/next case1->3:9/9/6 exact cases,
// same assertions, desktop concurrency1, all20 memory cycles on1/3 and
// unchanged780s step/900000ms wrapper bounds. Native requalification required.
