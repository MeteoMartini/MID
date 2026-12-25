export const MAP_BROWSER_WIDTHS=Object.freeze([320,390,412,844,1024,1440]);
/** Partition complete cases, keeping expensive desktop themes within the fixed job budget. */
export function mapBrowserCases(shard=''){
 const cases=MAP_BROWSER_WIDTHS.flatMap(width=>['light','dark'].flatMap(theme=>['next','classic'].map(design=>({width,theme,design}))));
 if(!shard)return cases;
 const match=/^([1-3])\/3$/.exec(shard);if(!match)throw Error('Invalid map browser shard: '+shard);
 const group=Number(match[1]);
 // Keep every 6x2x2 browser case; measured CI runtimes require balanced heavy shards.
 const caseGroup=row=>{
  // Source50506867763/1: 2/3 reached the unchanged780s step cap;
  // 1/3 and3/3 completed in about660s and440s. Exchange the complete
  // 1024/dark pair (126.4+135.3s, serial) with the390/dark pair
  // (~60.7s, existing concurrency2). Historical allocation:8/8/8.
  // Source50552294192/1:3/3 exceeded780s while1/3 completed in~479s.
  // Historical move1440/dark/next from3 to1 produced9/8/7.
  // Source50553942834/1:1/3 timed out in its full memory probe.
  // Move that full desktop case1→2 (150.3s);2/3 completed in~460s.
  // Allocation8/9/7 retains the full20-cycle probe on1/3.
  // Additive projection only (~638/465/630s), no measured net-gain claim.
  // Preserve all24 cases, eight surroundings, the separate20-cycle probe,
  // GPU concurrency, three groups and every existing assertion/deadline.
  if(row.width===844)return row.theme==='dark'?2:3;
  if(row.width===390&&row.theme==='dark')return 2;
  // 25 Dec 2026: over ten source runs 3/3 took a median of about 740 s (up to the 780 s cap),
  // 1/3 about 500 s. 3/3 held four of eight desktop cases. Move only 1024/dark/next 3->1, where it
  // shares a browser with 1024/light/classic. Allocation 9/8/7; every case and deadline unchanged.
  if(row.width===1024)return row.design==='classic'?(row.theme==='dark'?3:1):(row.theme==='dark'?1:2);
  if(row.width===412&&row.theme==='dark')return 1;
  // Source50791328781/1: 2/3 hits780s at1440/dark/classic;
  // 1/3 finishes in450.6s including its unchanged20-cycle probe.
  // That historical transfer produced9/8/7. Installer50875951403/1
  // now reaches its unchanged900s cap on1/3;2/3 and3/3 pass in517.6/498.5s.
  // Move only1440/dark/classic1->3, preserving its full assertions.
  // Current allocation8/8/8; unchanged20-cycle probe stays on1/3.
  // Source/Installer requalification remains mandatory; no measured-gain claim.
  if(row.width===1440)return row.theme==='dark'?(row.design==='classic'?3:2):row.design==='classic'?1:3;
  return MAP_BROWSER_WIDTHS.indexOf(row.width)%3+1;
 };
 return cases.filter(row=>caseGroup(row)===group);
}
/** Software-GPU browser fixtures are memory/renderer intensive.
 * Never run four mobile MapLibre contexts in a single process. Every case remains mandatory. */
export function mapBrowserCaseConcurrency(width){
 if(!Number.isInteger(width)||width<=0)throw new RangeError('Invalid map browser width: '+width);
 // Source51622328445/1: 3/3 reached the unchanged 780 s cap on a slow runner while its last case
 // was still running; seven cases had passed. The two 1024 px cases now share one browser like the
 // 844 px pair. Local 2-core check: 98.8 instead of 131.5 s.
 // 24 Dec 2026: 3/3 reached the cap in 3 of 15 source runs, 1/3 and 2/3 never. Only 3/3 has two
 // 1440 px cases; they share one browser now (265 instead of 303 s in the same local check).
 return 2;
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

/** Checks without a viewport/theme case: mandatory once per complete plan, on the group with the
 * most headroom. They ran on all three before (about 28 s each, local). */
export function mapBrowserSingleChecks(shard=''){
 mapBrowserCases(shard); // reject unknown groups before selecting any work
 return shard===''||shard==='2/3';
}

/** Surroundings uses the next design at every assigned mobile/tablet width. */
export function mapBrowserSurroundingsCases(cases){
 return cases.filter(row=>row.design==='next'&&row.width<1024);
}

// 25 Dec 2026: 9/8/7 complete cases; no extra shard, setup or browser run.
// Allocation follows current same-run timings, not historical case counts.
// Native requalification and comparable timings are required for a net gain.
