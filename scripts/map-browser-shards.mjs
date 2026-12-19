export const MAP_BROWSER_WIDTHS=Object.freeze([320,390,412,844,1024,1440]);
/** Partition complete cases, keeping expensive desktop themes within the fixed job budget. */
export function mapBrowserCases(shard=''){
 const cases=MAP_BROWSER_WIDTHS.flatMap(width=>['light','dark'].flatMap(theme=>['next','classic'].map(design=>({width,theme,design}))));
 if(!shard)return cases;
 const match=/^([1-3])\/3$/.exec(shard);if(!match)throw Error('Invalid map browser shard: '+shard);
 const group=Number(match[1]);
 // Keep every 6x2x2 browser case; measured CI runtimes require balanced heavy shards.
 const caseGroup=row=>{
  // Source50333893552/1: 3/3 reached the unchanged780s step cap
  // after eight regular cases; 1440/dark/classic was unfinished.
  // 2/3 completed all seven cases by16:13:31Z (~460s including setup).
  // Move that complete serial desktop case to2/3:8/8/8, not fewer tests.
  // Preserve all24 cases, eight surroundings, the separate20-cycle probe,
  // GPU concurrency, three groups and every existing assertion/deadline.
  if(row.width===844)return row.theme==='dark'?2:3;
  if(row.width===390&&row.theme==='dark')return 3;
  if(row.width===1024)return row.theme==='light'&&row.design==='classic'?1:2;
  if(row.width===412&&row.theme==='dark')return 1;
  if(row.width===1440)return row.design==='classic'?(row.theme==='light'?1:2):3;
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

// 18 Dec2026:8/8/8 complete cases; no extra shard, setup or browser run.
// Do not return any 1024px case to former overloaded 3/3.
// Native requalification and comparable timings are required for a net gain.
