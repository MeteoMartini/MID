export const MAP_BROWSER_WIDTHS=Object.freeze([320,390,412,844,1024,1440]);
/** Whole viewports per group: light and dark share one browser. The app has only the `next`
 * design (test-mid-18-2-2-mandatory-design-098575); the retired `classic` twin of every case ran
 * without any matching CSS. Costs per pair, 25 Dec 2026: 62/77/90/123/~150/~265 s. */
const MAP_BROWSER_GROUPS=Object.freeze({320:3,390:2,412:1,844:1,1024:2,1440:3});
export function mapBrowserCases(shard=''){
 const cases=MAP_BROWSER_WIDTHS.flatMap(width=>['light','dark'].map(theme=>({width,theme,design:'next'})));
 if(!shard)return cases;
 const match=/^([1-3])\/3$/.exec(shard);if(!match)throw Error('Invalid map browser shard: '+shard);
 return cases.filter(row=>MAP_BROWSER_GROUPS[row.width]===Number(match[1]));
}
/** Software-GPU browser fixtures are memory/renderer intensive.
 * Never run four mobile MapLibre contexts in a single process. Every case remains mandatory. */
export function mapBrowserCaseConcurrency(width){
 if(!Number.isInteger(width)||width<=0)throw new RangeError('Invalid map browser width: '+width);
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
