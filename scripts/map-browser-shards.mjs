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
  // Installer50118043766/1 and Source50124935576/1 (all three map jobs passed):
  // 1/3 and 2/3 are the longer arms; 3/3 has measurable headroom.
  // Move two COMPLETE mobile/tablet theme pairs, not individual assertions.
  // Keep the existing desktop placement, memory probe and GPU concurrency.
  if(row.width===844)return row.theme==='dark'?2:3;
  if(row.width===390&&row.theme==='dark')return 3;
  // Source49987051364/1: 3/3 hit the unchanged780s cap during its
  // final complete desktop case; 2/3 completed in456s. Move the entire
  // 1024 light/next case (134.2s there) back to2/3. All1024 profiles
  // now share one rule. Keep every assertion, all24 cases, concurrency,
  // the20-cycle memory probe and all existing budgets unchanged.
  // Source50157415163/1: 2/3 completed all tests at 779.9s and hit the
  // 780s workflow deadline. A/B50151281686/1 B3 also reached710.9s.
  // First pass moved two cases to1/3; A/B50167539313/1 A1/B1 took694.9/834.4s.
  // Return complete1440 dark/classic to3/3 (A3/B3 375.8/384.2s);
  // keep1024 light/classic in1/3 to avoid former overloaded2/3.
  if(row.width===1024)return row.theme==='light'&&row.design==='classic'?1:2;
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

/** Exactly one existing20-cycle memory probe, always on1/3. */
export function mapBrowserMemoryProbe(shard=''){
 mapBrowserCases(shard); // reject unknown groups before selecting any work
 return shard===''||shard==='1/3';
}

/** Surroundings uses the next design at every assigned mobile/tablet width. */
export function mapBrowserSurroundingsCases(cases){
 return cases.filter(row=>row.design==='next'&&row.width<1024);
}

// 17 Dec2026:8/7/9 complete cases; no extra shard, setup or browser run.
// Do not return any 1024px case to former overloaded 3/3.
// Native requalification and comparable timings are required for a net gain.
