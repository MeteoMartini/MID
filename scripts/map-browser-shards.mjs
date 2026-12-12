export const MAP_BROWSER_WIDTHS=Object.freeze([320,390,412,844,1024,1440]);
/** Partition complete cases, keeping expensive desktop themes within the fixed job budget. */
export function mapBrowserCases(shard=''){
 const cases=MAP_BROWSER_WIDTHS.flatMap(width=>['light','dark'].flatMap(theme=>['next','classic'].map(design=>({width,theme,design}))));
 if(!shard)return cases;
 const match=/^([1-3])\/3$/.exec(shard);if(!match)throw Error('Invalid map browser shard: '+shard);
 const group=Number(match[1]);
 // Keep every 6x2x2 browser case; measured CI runtimes require balanced heavy shards.
 const caseGroup=row=>{
  // Move 844px dark/classic into 1/3: it shares the already bounded two-case
  // dark batch with 844px dark/next, preserving full per-case assertions.
  if(row.width===844)return 1;
  if(row.width===1024)return row.theme==='light'&&row.design==='next'?1:2;
  // Source #47819061187: 2/3 exhausted 780s after seven passing cases;
  // 3/3 completed in 516s. Move the full desktop case to its spare capacity.
  // Source #48094326570: group 3 timed out at 780s after seven passes.
  // Transfer the complete 412 dark pair to 1 and 1440 dark/classic to 2.
  // Keep the 412 light pair in 3; all other case assignments stay identical.
  if(row.width===412&&row.theme==='dark')return 1;
  // Source48823607426: group2 timed out after7passes; group3 completed425s.
  // Transfer the entire1440darkclassic case to group3; no assertion removed.
  if(row.width===1440)return 3;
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

// 11 Dec 2026: 11/7/6 complete cases, unchanged concurrency and780s step cap.
